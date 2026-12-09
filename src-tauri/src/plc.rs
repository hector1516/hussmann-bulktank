use plctag::{RawTag, ValueExt};
use tauri::Emitter;
use rusqlite::Connection;
use serde_json::Value;
use std::time::Duration;

fn db_path() -> std::path::PathBuf {
    let base = std::env::var("APPDATA").map(std::path::PathBuf::from).unwrap_or_else(|_| std::path::PathBuf::from("."));
    base.join("HussmannBulkTank").join("app.db")
}

#[tauri::command]
pub fn plc_read_tag(gateway: String, tag_path: String, timeout_ms: Option<u32>) -> Result<String, String> {
    let timeout = timeout_ms.unwrap_or(1000);
    let path = format!("protocol=ab-eip&plc=controllogix&path=1,0&gateway={}&name={}&elem_count=1&elem_size=16", gateway, tag_path);
    let tag = RawTag::new(path, timeout).map_err(|e| e.to_string())?;
    let status = tag.read(timeout);
    if !status.is_ok() {
        return Err(format!("PLC read status: {}", status.decode()));
    }
    let v: u16 = tag.get_value(0).map_err(|e| e.to_string())?;
    Ok(v.to_string())
}

#[tauri::command]
pub fn plc_test(gateway: String) -> Result<String, String> {
    Ok(format!("Gateway {} configurado. Usa plc_read_tag para leer un tag.", gateway))
}

pub async fn run_worker(app: tauri::AppHandle) {
    loop {
        let settings_str = Connection::open(db_path()).ok().and_then(|c| c.query_row("SELECT value FROM config WHERE key='settings'", [], |r| r.get::<_, String>(0)).ok());
        let (gateway, tags, alarms, conn_str) = parse_settings(settings_str.as_deref());
        let mut values = Vec::new();
        for tag in &tags {
            let g = gateway.clone();
            let t = tag.clone();
            let v = tokio::task::spawn_blocking(move || {
                plc_read_tag(g, t, Some(500)).unwrap_or_else(|_| "ERR".to_string())
            }).await.unwrap_or_else(|_| "ERR".to_string());
            values.push(v);
        }
        let _ = app.emit("plc-values", values.clone());

        for (i, alarm) in alarms.iter().enumerate() {
            if i >= values.len() { break; }
            let val: f64 = values[i].parse().unwrap_or(0.0);
            let min: f64 = alarm.min.parse().unwrap_or(f64::MIN);
            let max: f64 = alarm.max.parse().unwrap_or(f64::MAX);
            if (min != f64::MIN && val < min) || (max != f64::MAX && val > max) {
                let msg = format!("Alarma {}: {} fuera de límite ({} < {} > {})", i + 1, alarm.desc, min, val, max);
                let _ = crate::mail::enqueue_mail("alarm@local".to_string(), format!("Alarma {}", i + 1), msg);
            }
        }

        if !conn_str.is_empty() {
            if crate::sql_sync::insert_log(&conn_str, &values).await.is_err() {
                let _ = crate::sql_sync::buffer_log(&serde_json::to_string(&values).unwrap_or_default());
            }
            let _ = crate::sql_sync::sync_buffer(&conn_str).await;
        }

        tokio::time::sleep(Duration::from_secs(1)).await;
    }
}

#[derive(Clone)]
struct AlarmCfg { min: String, max: String, desc: String }

fn parse_settings(json: Option<&str>) -> (String, Vec<String>, Vec<AlarmCfg>, String) {
    let mut gateway = "10.0.0.10".to_string();
    let mut tags = Vec::new();
    let mut alarms = Vec::new();
    let mut conn_str = String::new();
    if let Some(s) = json {
        if let Ok(v) = serde_json::from_str::<Value>(s) {
            if let Some(g) = v.get("plcIp").and_then(|x| x.as_str()) { if !g.is_empty() { gateway = g.to_string(); } }
            if let Some(t) = v.get("tags").and_then(|x| x.as_array()) {
                for item in t { if let Some(s) = item.as_str() { tags.push(s.to_string()); } }
            }
            if let Some(a) = v.get("alarms").and_then(|x| x.as_array()) {
                for item in a {
                    alarms.push(AlarmCfg {
                        min: item.get("min").and_then(|x| x.as_str()).unwrap_or("0").to_string(),
                        max: item.get("max").and_then(|x| x.as_str()).unwrap_or("100").to_string(),
                        desc: item.get("desc").and_then(|x| x.as_str()).unwrap_or("").to_string(),
                    });
                }
            }
            let server = v.get("sqlServer").and_then(|x| x.as_str()).unwrap_or("");
            let db = v.get("sqlDb").and_then(|x| x.as_str()).unwrap_or("");
            let user = v.get("sqlUser").and_then(|x| x.as_str()).unwrap_or("");
            let pass = v.get("sqlPass").and_then(|x| x.as_str()).unwrap_or("");
            if !server.is_empty() {
                conn_str = format!("Server={};Database={};User Id={};Password={};", server, db, user, pass);
            }
        }
    }
    (gateway, tags, alarms, conn_str)
}