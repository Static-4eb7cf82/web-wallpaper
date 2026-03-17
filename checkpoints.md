## Implementation Checkpoints

Organized implementation checkpoints:

1. Initialize Tauri project
   - TypeScript setup, basic window, dev tooling.
1. Create system tray
   - Add tray icon and menu items: Reload Wallpaper, Quit.
1. Implement first as a borderless, full-screen window for now (implement WorkerW later on)
   - Minimal Rust/TS code for window sizing and styling.
1. Load wallpaper from config.json
   - Implement dynamic path loading: wallpapers/{wallpaper}/index.html.
1. Add sample particle wallpaper
   - Use existing particle JS/TS example canvas wallpaper.
1. Add Reload Wallpaper tray menu action
   - Hot reload wallpaper HTML, CSS, and JS.
1. Implement webview navigation restriction
   - Only allow local wallpaper folder access.
1. Add support for metadata.json per wallpaper
   - Read name/author/version, display in tray tooltip.
1. Refactor to support cross-platform platform layer
   - Add stubs for Linux (linux.rs) and macOS (macos.rs).
1. Implement WorkerW attachment (Windows)
   - Reparent Tauri window to WorkerW behind desktop icons.
1. Implement visibility pause
   - Use document.visibilitychange to pause/resume rendering.
1. Implement fullscreen pause detection
   - Win32 API polling, Tauri events, animation pause/resume.
1. Testing and optimization
   - Verify CPU/GPU usage is minimal.
   - Ensure reload, pause, and visibility behaviors work.
1. Add developer notes
   - Document folder structure, config options, and how to add new wallpapers.