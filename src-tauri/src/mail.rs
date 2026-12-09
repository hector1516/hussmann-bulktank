use lettre::transport::smtp::authentication::Credentials;
use lettre::{Message, SmtpTransport, Transport};
use lettre::message::header::ContentType;
use rusqlite::Connection;
use std::sync::Mutex;
use std::time::{Duration, Instant};

static RATE: Mutex<Option<RateState>> = Mutex::new(None);

struct RateState {
    minute_count: u32,
    hour_count: u32,
    day_count: u32,
    minute_start: Instant,
    hour_start: Instant,
    day_start: Instant,
}

fn check_rate() -> bool {
    let mut guard = RATE.lock().unwrap();
    let now = Instant::now();
    let state = guard.get_or_insert_with(|| RateState {
        minute_count: 0,
        hour_count: 0,
        day_count: 0,
        minute_start: now,
        hour_start: now,
        day_start: now,
    });
    if now.duration_since(state.minute_start) >= Duration::from_secs(60) {
        state.minute_count = 0;
        state.minute_start = now;
    }
    if now.duration_since(state.hour_start) >= Duration::from_secs(3600) {
        state.hour_count = 0;
        state.hour_start = now;
    }
    if now.duration_since(state.day_start) >= Duration::from_secs(86400) {
        state.day_count = 0;
        state.day_start = now;
    }
    if state.minute_count >= 20 || state.hour_count >= 200 || state.day_count >= 1000 {
        return false;
    }
    state.minute_count += 1;
    state.hour_count += 1;
    state.day_count += 1;
    true
}

fn db_path() -> std::path::PathBuf {
    let base = std::env::var("APPDATA").map(std::path::PathBuf::from).unwrap_or_else(|_| std::path::PathBuf::from("."));
    base.join("HussmannBulkTank").join("app.db")
}

#[tauri::command]
pub fn enqueue_mail(to: String, subject: String, body: String) -> Result<i64, String> {
    let conn = Connection::open(db_path()).map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO mail_queue (to_addr, subject, body, status, created_at) VALUES (?1, ?2, ?3, 'pending', datetime('now'))",
        [&to, &subject, &body],
    ).map_err(|e| e.to_string())?;
    Ok(conn.last_insert_rowid())
}

pub async fn run_worker() {
    loop {
        let _ = process_mail_queue();
        tokio::time::sleep(std::time::Duration::from_secs(60)).await;
    }
}

#[tauri::command]
pub fn process_mail_queue() -> Result<String, String> {
    let conn = Connection::open(db_path()).map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare("SELECT id, to_addr, subject, body FROM mail_queue WHERE status='pending' ORDER BY id LIMIT 5").map_err(|e| e.to_string())?;
    let rows: Vec<(i64, String, String, String)> = stmt.query_map([], |r| {
        Ok((r.get(0)?, r.get(1)?, r.get(2)?, r.get(3)?))
    }).map_err(|e| e.to_string())?
    .filter_map(|r| r.ok()).collect();

    drop(stmt);

    let mut sent = 0;
    for (id, to, subject, body) in rows {
        if !check_rate() {
            break;
        }
        // read smtp config from config table
        let host: String = conn.query_row("SELECT value FROM config WHERE key='smtp_host'", [], |r| r.get(0)).unwrap_or_default();
        let port: u16 = conn.query_row("SELECT value FROM config WHERE key='smtp_port'", [], |r| r.get::<_, String>(0)).ok().and_then(|s| s.parse().ok()).unwrap_or(587);
        let user: String = conn.query_row("SELECT value FROM config WHERE key='smtp_user'", [], |r| r.get(0)).unwrap_or_default();
        let pass: String = conn.query_row("SELECT value FROM config WHERE key='smtp_pass'", [], |r| r.get(0)).unwrap_or_default();
        let ssl: bool = conn.query_row("SELECT value FROM config WHERE key='smtp_ssl'", [], |r| r.get::<_, String>(0)).ok().map(|s| s == "true").unwrap_or(false);

        let result = if host.is_empty() {
            // Outlook via PowerShell
            send_outlook(&to, &subject, &body)
        } else {
            send_smtp(&host, port, &user, &pass, ssl, &to, &subject, &body)
        };

        match result {
            Ok(_) => {
                conn.execute("UPDATE mail_queue SET status='sent' WHERE id=?1", [id]).ok();
                sent += 1;
            }
            Err(e) => {
                conn.execute("UPDATE mail_queue SET status='failed', attempts=attempts+1 WHERE id=?1", [id]).ok();
                eprintln!("mail send failed: {}", e);
            }
        }
    }
    Ok(format!("Procesados. Enviados: {}", sent))
}

fn send_smtp(host: &str, port: u16, user: &str, pass: &str, ssl: bool, to: &str, subject: &str, body: &str) -> Result<(), String> {
    let email = Message::builder()
        .from(user.parse().map_err(|e| format!("{}", e))?)
        .to(to.parse().map_err(|e| format!("{}", e))?)
        .subject(subject)
        .header(ContentType::TEXT_PLAIN)
        .body(body.to_string())
        .map_err(|e| e.to_string())?;

    let creds = Credentials::new(user.to_string(), pass.to_string());
    let mailer = if ssl {
        SmtpTransport::relay(host).map_err(|e| e.to_string())?
            .credentials(creds).build()
    } else {
        SmtpTransport::starttls_relay(host).map_err(|e| e.to_string())?
            .credentials(creds).build()
    };
    let _ = port;
    mailer.send(&email).map_err(|e| e.to_string())?;
    Ok(())
}

fn send_outlook(to: &str, subject: &str, body: &str) -> Result<(), String> {
    let script = format!(
        "$o=New-Object -ComObject Outlook.Application; $m=$o.CreateItem(0); $m.To='{}'; $m.Subject='{}'; $m.Body='{}'; $m.Send()",
        to.replace("'", "''"), subject.replace("'", "''"), body.replace("'", "''")
    );
    let out = std::process::Command::new("powershell")
        .args(["-NoProfile", "-Command", &script])
        .output()
        .map_err(|e| e.to_string())?;
    if out.status.success() { Ok(()) } else { Err(String::from_utf8_lossy(&out.stderr).to_string()) }
}