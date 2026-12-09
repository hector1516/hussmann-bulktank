mod remote_sql;
mod storage;

use std::sync::Mutex;
use tauri::Manager;
use tauri_plugin_autostart::ManagerExt;

#[tauri::command]
fn get_config(state: tauri::State<'_, Mutex<rusqlite::Connection>>, key: String) -> Option<String> {
    let conn = state.lock().unwrap();
    storage::get_config(&conn, &key)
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
fn set_config(state: tauri::State<'_, Mutex<rusqlite::Connection>>, key: String, value: String) -> Result<(), String> {
    let conn = state.lock().unwrap();
    storage::set_config(&conn, &key, &value).map_err(|e| e.to_string())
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
            let _ = app.autolaunch().enable();
            if let Some(kiosk) = app.get_webview_window("kiosk") {
                let _ = kiosk.show();
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![get_config, set_config, test_sql, ensure_tables])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}