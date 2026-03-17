import { PhysicalPosition, PhysicalSize } from "@tauri-apps/api/dpi";
import { Menu, MenuItem } from "@tauri-apps/api/menu";
import { TrayIcon, TrayIconOptions } from "@tauri-apps/api/tray";
import { getCurrentWindow, primaryMonitor } from "@tauri-apps/api/window";
import { Image } from "@tauri-apps/api/image";
import { resolveResource } from "@tauri-apps/api/path";

function toAssetUrl(filePath: string): string {
  const normalizedPath = filePath.replace(/\\/g, "/");
  const encodedPath = normalizedPath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");

  return `http://asset.localhost/${encodedPath}`;
}

function getWallpaperHostElement(): HTMLIFrameElement {
  let host = document.getElementById(
    "wallpaper-host",
  ) as HTMLIFrameElement | null;

  if (!host) {
    host = document.createElement("iframe");
    host.id = "wallpaper-host";
    host.style.position = "fixed";
    host.style.left = "0";
    host.style.top = "0";
    host.style.width = "100vw";
    host.style.height = "100vh";
    host.style.border = "none";
    host.style.margin = "0";
    host.style.padding = "0";
    document.body.innerHTML = "";
    document.body.appendChild(host);
  }

  return host;
}

async function getWallpaperPathFromConfig(): Promise<string> {
  const response = await fetch("http://asset.localhost/config.json", {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Unable to read config.json (${response.status})`);
  }

  const config = (await response.json()) as { wallpaper?: string };
  const wallpaper = config.wallpaper?.trim();

  if (!wallpaper || !/^[a-zA-Z0-9._-]+$/.test(wallpaper)) {
    throw new Error("config.json has an invalid 'wallpaper' value");
  }

  return `wallpapers/${wallpaper}/index.html`;
}

async function loadWallpaper(reload = false): Promise<void> {
  const wallpaperPath = await getWallpaperPathFromConfig();
  const assetUrl = new URL(toAssetUrl(wallpaperPath));

  if (reload) {
    assetUrl.searchParams.set("__reload", Date.now().toString());
  }

  const host = getWallpaperHostElement();
  host.src = assetUrl.toString();
}

async function applyPrimaryMonitorBounds(): Promise<void> {
  const monitor = await primaryMonitor();
  if (!monitor) {
    return;
  }

  const appWindow = getCurrentWindow();
  await appWindow.setSize(
    new PhysicalSize(monitor.size.width, monitor.size.height),
  );
  await appWindow.setPosition(
    new PhysicalPosition(monitor.position.x, monitor.position.y),
  );
}

let trayIcon: TrayIcon | null = null;

async function setupTray(): Promise<void> {
  if (trayIcon) {
    await trayIcon.close();
  }

  const reloadItem = await MenuItem.new({
    id: "reload",
    text: "Reload Wallpaper",
    action: () => {
      void loadWallpaper(true);
    },
  });

  const quitItem = await MenuItem.new({
    id: "quit",
    text: "Quit",
    action: () => {
      void getCurrentWindow().close();
    },
  });

  const menu = await Menu.new({
    items: [reloadItem, quitItem],
  });

  const iconPath = await resolveResource("icons/32x32.png");
  const icon = await Image.fromPath(iconPath);
  const options: TrayIconOptions = {
    menu: menu,
    icon: icon,
    tooltip: "Web Wallpaper",
  };
  trayIcon = await TrayIcon.new(options);
}

async function bootstrap(): Promise<void> {
  await applyPrimaryMonitorBounds();
  await setupTray();
  await loadWallpaper();
}

bootstrap().catch((error) => {
  document.body.style.background = "#111";
  document.body.style.color = "#f5f5f5";
  document.body.style.fontFamily = "Segoe UI, sans-serif";
  document.body.style.padding = "16px";
  document.body.innerText = `Failed to start wallpaper host: ${String(error)}`;
  console.error(error);
});
