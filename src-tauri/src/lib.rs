use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec![]),
        ))
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            // Show kiosk on secondary monitor if available
            if let Some(kiosk) = app.get_webview_window("kiosk") {
                if let Ok(monitors) = kiosk.available_monitors() {
                    if monitors.len() > 1 {
                        let m = &monitors[1];
                        let size = m.size();
                        let pos = m.position();
                        let _ = kiosk.set_position(tauri::PhysicalPosition::new(pos.x, pos.y));
                        let _ = kiosk.set_size(tauri::PhysicalSize::new(size.width, size.height));
                    }
                }
                let _ = kiosk.show();
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}