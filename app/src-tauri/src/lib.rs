use std::path::PathBuf;
use tauri::{
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    Manager,
};

fn resolve_wallpaper_path(_app: &tauri::AppHandle) -> Result<PathBuf, String> {
    #[cfg(debug_assertions)]
    let base = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    #[cfg(not(debug_assertions))]
    let base = _app
        .path()
        .resource_dir()
        .map_err(|e| e.to_string())?;

    let config_path = base.join("config.json");
    let config_str = std::fs::read_to_string(&config_path)
        .map_err(|e| format!("Failed to read config.json: {e}"))?;
    let config: serde_json::Value = serde_json::from_str(&config_str)
        .map_err(|e| format!("Failed to parse config.json: {e}"))?;
    let wallpaper = config["wallpaper"]
        .as_str()
        .ok_or_else(|| "config.json missing 'wallpaper' field".to_string())?;

    let path = base
        .join("wallpapers")
        .join(wallpaper)
        .join("index.html");

    if !path.exists() {
        return Err(format!("Wallpaper not found: {}", path.display()));
    }
    Ok(path)
}

#[tauri::command]
fn get_wallpaper_path(app: tauri::AppHandle) -> Result<String, String> {
    resolve_wallpaper_path(&app).map(|p| {
        p.canonicalize()
            .unwrap_or(p)
            .to_string_lossy()
            .replace('\\', "/")
    })
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            // System tray
            let quit = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let reload =
                MenuItem::with_id(app, "reload", "Reload Wallpaper", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&reload, &quit])?;

            TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .menu(&menu)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "quit" => app.exit(0),
                    "reload" => { /* TODO: implement in checkpoint 6 */ }
                    _ => {}
                })
                .build(app)?;

            // Size window to the primary monitor dimensions
            let window = app.get_webview_window("main").unwrap();
            if let Ok(Some(monitor)) = window.primary_monitor() {
                let size = monitor.size();
                let pos = monitor.position();
                window.set_size(tauri::PhysicalSize::new(size.width, size.height))?;
                window.set_position(tauri::PhysicalPosition::new(pos.x, pos.y))?;
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![get_wallpaper_path])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
