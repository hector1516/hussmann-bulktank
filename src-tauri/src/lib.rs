mod mail;
mod plc;
mod remote_sql;
mod sql_sync;
mod storage;

use std::sync::Mutex;
use tauri::{Manager, WebviewUrl, WebviewWindowBuilder};

#[tauri::command]
fn get_config(state: tauri::State<'_, Mutex<rusqlite::Connection>>, key: String) -> Option<String> {
    let conn = state.lock().unwrap();
    storage::get_config(&conn, &key)
}

#[tauri::command]
fn set_config(state: tauri::State<'_, Mutex<rusqlite::Connection>>, key: String, value: String) -> Result<(), String> {
    let conn = state.lock().unwrap();
    storage::set_config(&conn, &key, &value).map_err(|e| e.to_string())
}

#[tauri::command]
async fn test_sql(conn_str: String) -> Result<String, String> {
    remote_sql::test_connection(&conn_str).await
}

#[tauri::command]
async fn ensure_tables(conn_str: String) -> Result<String, String> {
    remote_sql::ensure_tables(&conn_str).await
}
#[tauri::command]
fn save_settings(state: tauri::State<'_, Mutex<rusqlite::Connection>>, json: String) -> Result<(), String> {
    let conn = state.lock().unwrap();
    storage::save_settings(&conn, &json).map_err(|e| e.to_string())
}

#[tauri::command]
fn load_settings(state: tauri::State<'_, Mutex<rusqlite::Connection>>) -> Option<String> {
    let conn = state.lock().unwrap();
    storage::load_settings(&conn)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let conn = storage::init().expect("failed to init sqlite");
    tauri::Builder::default()
        .manage(Mutex::new(conn))
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec![]),
        ))
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .setup(|app| {
            let handle = app.handle().clone();
            std::thread::spawn(move || {
                std::thread::sleep(std::time::Duration::from_secs(1));
                let handle_clone = handle.clone();
                let _ = handle.run_on_main_thread(move || {
                    let main = handle_clone.get_webview_window("main");
                    let mut builder = WebviewWindowBuilder::new(&handle_clone, "kiosk", WebviewUrl::App("index.html?window=kiosk".into()))
                        .title("Hussmann BulkTank - Kiosk")
                        .decorations(false)
                        .fullscreen(true)
                        .always_on_top(true)
                        .skip_taskbar(true);
                    if let Some(m) = main {
                        if let Ok(monitors) = m.available_monitors() {
                            if monitors.len() > 1 {
                                let mon = &monitors[1];
                                let pos = mon.position();
                                builder = builder.position(pos.x as f64, pos.y as f64);
                            }
                        }
                    }
                    let _ = builder.build();
                });
            });
            tauri::async_runtime::spawn(plc::run_worker(app.handle().clone()));
            tauri::async_runtime::spawn(mail::run_worker());
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![get_config, set_config, save_settings, load_settings, test_sql, ensure_tables, plc::plc_read_tag, plc::plc_test, mail::enqueue_mail, mail::process_mail_queue])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}