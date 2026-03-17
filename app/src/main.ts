import { invoke } from "@tauri-apps/api/core";

function toAssetUrl(filePath: string): string {
  const normalizedPath = filePath.replace(/\\/g, "/");
  const encodedPath = normalizedPath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  return `http://asset.localhost/${encodedPath}`;
}

async function loadWallpaper() {
  const wallpaperPath = await invoke<string>("get_wallpaper_path");
  const assetUrl = toAssetUrl(wallpaperPath);
  window.location.replace(assetUrl);
}

loadWallpaper().catch((error) => {
  document.body.style.background = "#111";
  document.body.style.color = "#f5f5f5";
  document.body.style.fontFamily = "Segoe UI, sans-serif";
  document.body.style.padding = "16px";
  document.body.innerText = `Failed to load wallpaper: ${String(error)}`;
  console.error(error);
});

