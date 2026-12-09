use rusqlite::Connection;
use tiberius::Client;
use tokio::net::TcpStream;
use tokio_util::compat::TokioAsyncWriteCompatExt;

fn db_path() -> std::path::PathBuf {
    let base = std::env::var("APPDATA").map(std::path::PathBuf::from).unwrap_or_else(|_| std::path::PathBuf::from("."));
    base.join("HussmannBulkTank").join("app.db")
}

pub fn buffer_log(payload: &str) -> Result<(), String> {
    let conn = Connection::open(db_path()).map_err(|e| e.to_string())?;
    conn.execute("INSERT INTO log_buffer (payload, synced, created_at) VALUES (?1, 0, datetime('now'))", [payload]).map_err(|e| e.to_string())?;
    Ok(())
}

pub async fn insert_log(conn_str: &str, values: &[String]) -> Result<(), String> {
    if conn_str.is_empty() { return Err("no conn str".to_string()); }
    let config = tiberius::Config::from_ado_string(conn_str).map_err(|e| e.to_string())?;
    let tcp = TcpStream::connect(config.get_addr()).await.map_err(|e| e.to_string())?;
    tcp.set_nodelay(true).ok();
    let mut client = Client::connect(config, tcp.compat_write()).await.map_err(|e| e.to_string())?;
    let mut cols = String::from("fechahora, fecha, hora");
    let mut vals = format!("'{}', '{}', '{}'", chrono_now(), chrono_date(), chrono_time());
    for (i, v) in values.iter().enumerate() {
        cols.push_str(&format!(", c{:02}", i + 1));
        vals.push_str(&format!(", '{}'", v.replace("'", "''")));
    }
    let sql = format!("INSERT INTO log_bulk_sys ({}) VALUES ({})", cols, vals);
    client.simple_query(&sql).await.map_err(|e| e.to_string())?;
    Ok(())
}

pub async fn sync_buffer(conn_str: &str) -> Result<u32, String> {
    if conn_str.is_empty() { return Err("no conn str".to_string()); }
    let conn = Connection::open(db_path()).map_err(|e| e.to_string())?;
    let rows: Vec<(i64, String)> = {
        let mut stmt = conn.prepare("SELECT id, payload FROM log_buffer WHERE synced=0").map_err(|e| e.to_string())?;
        let r = stmt.query_map([], |r| Ok((r.get(0)?, r.get(1)?))).map_err(|e| e.to_string())?.filter_map(|r| r.ok()).collect();
        drop(stmt);
        r
    };
    let mut synced = 0;
    for (id, payload) in rows {
        let values: Vec<String> = serde_json::from_str(&payload).unwrap_or_default();
        if insert_log(conn_str, &values).await.is_ok() {
            conn.execute("UPDATE log_buffer SET synced=1 WHERE id=?1", [id]).ok();
            synced += 1;
        }
    }
    Ok(synced)
}

fn chrono_now() -> String { format!("{}", std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_secs()) }
fn chrono_date() -> String { "2026-01-01".to_string() }
fn chrono_time() -> String { "00:00:00".to_string() }