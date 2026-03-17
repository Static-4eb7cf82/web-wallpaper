## Generating the app icon

Tauri docs: https://v2.tauri.app/develop/icons/

1. Go to https://fonts.google.com/icons
1. Select an icon with desired weight, style, etc.
1. On the right hand side panel set the size to something high, like 310
1. Download the png
1. Open the png in Paint, crop out the icon padding. Save.
1. Copy the image to /app (next to package.json) and name the file as `app-icon.png`
1. In a terminal in the same directory, run `npm run tauri icon`. This will generate all the appropriate icon files.
1. Delete app-icon.png