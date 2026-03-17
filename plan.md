# Web Wallpaper – Implementation Plan

## Project Overview

**Goal:**  
Create a lightweight desktop application, **Web Wallpaper**, that replaces the Windows desktop wallpaper with animated wallpapers implemented entirely in HTML, CSS, and TypeScript/JavaScript. The app should be lightweight, continuously running, and easy to extend with new wallpapers.

**Framework:** Tauri  
**Target OS (initially):** Windows  
**Architecture:** Modular, cross-platform-ready, with platform-specific window handling.
**Programming Languages:** Prefer TypeScript. Use Tauri TypeScript APIs as much as possible, only use Rust when needed or makes the most sense.

---

## Core Features

1. **Animated wallpaper rendering**  
   - Render wallpapers using HTML/CSS/JS/TypeScript.  
   - Use `requestAnimationFrame` for animations.  
   - Backgrounds pause automatically when the document is hidden.

2. **Background window behavior**  
   - Fullscreen size matching the desktop.  
   - No decorations, skip taskbar, not focusable, ignores mouse input.  
   - On Windows, attach the window to **WorkerW** to render behind icons.  
   - Linux and macOS support planned for the future.

3. **Wallpaper system**  
   - Wallpapers stored in separate folders: `wallpapers/{wallpaperName}/`.  
   - Each wallpaper is isolated with its own `index.html`, `style.css`, `script.js`, and `metadata.json`.  
   - `metadata.json` includes: `name`, `author`, `version`, optional `description`.

4. **Configuration**  
   - `config.json` specifies the currently active wallpaper.  
   - Optional flags (e.g., `pause_when_fullscreen`).  
   - Example:
     ```json
     {
       "wallpaper": "particles",
       "pause_when_fullscreen": true
     }
     ```

5. **System tray**  
   - Minimal presence in system tray.  
   - Menu items:  
     - **Reload Wallpaper** (hot reload current wallpaper)  
     - **Quit**

6. **Security**  
   - Restrict navigation in the webview to the `wallpapers/` folder.  
   - Block external URLs and attempts to access resources outside the wallpaper folder.

7. **Performance**  
   - Pause animations when the document is hidden or a fullscreen app is active.  
   - Minimize CPU/GPU usage when not visible.

---

## Cross-Platform Architecture

- **Core app** (renderer and wallpaper logic) is platform-agnostic.  
- **Platform layer** handles OS-specific window attachment:
  ```
  src-tauri/platform/
    windows.rs → WorkerW reparenting
    linux.rs → root window / X11 desktop
    macos.rs → desktop-level window
  ```
- Each platform exposes:
  ```rust
  fn attach_wallpaper_window(window: &Window);
  ```
- For now, **only implement Windows**.

---

## Directory Structure
```
/app
  /wallpapers
    /particles
      index.html
      style.css
      script.ts
      metadata.json
    /stars
      index.html
      style.css
      script.ts
      metadata.json

  config.json

  /src-tauri
    main.rs
    /platform
      windows.rs
      linux.rs
      macos.rs
```

---

## Wallpaper Folder Rules

- `index.html` is the entry point.
- All resources (CSS, JS, images) must be local to the folder.
- `metadata.json` example:
  ```json
  {
    "name": "Particles",
    "author": "Your Name",
    "version": "1.0",
    "description": "Floating particle field"
  }
  ```

---

## Additional Features

### Pause When Fullscreen App Is Active
- Detect if a fullscreen app is running using Win32 APIs:
  - `GetForegroundWindow()`
  - `GetWindowRect()`
  - `MonitorFromWindow()`
  - `GetMonitorInfo()`
- If fullscreen detected, send a Tauri event:
  - `"pause-background"` → pauses animation
  - `"resume-background"` → resumes animation
- Combine with Page Visibility API for maximum performance: pause when either hidden or fullscreen.
