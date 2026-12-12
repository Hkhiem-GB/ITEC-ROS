import { BrowserWindow as e, app as t, ipcMain as n } from "electron";
import r from "node:path";
import { fileURLToPath as i } from "node:url";
// electron/main.ts
var a = r.dirname(i(import.meta.url));
process.env.APP_ROOT = r.join(a, "..");
var o = r.join(process.env.APP_ROOT, "dist-electron"), s = r.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = process.env.VITE_DEV_SERVER_URL ? r.join(process.env.APP_ROOT, "public") : s;
var c = null;
function l() {
	let e = process.env.VITE_PUBLIC || r.join(process.env.APP_ROOT || a, "public");
	return process.platform === "win32" ? r.join(e, "assets", "brand", "app-icon.ico") : r.join(e, "assets", "brand", "app-icon.png");
}
function u() {
	let t = l();
	c = new e({
		title: "ITECROS — Esports Team & Tournament Management System",
		icon: t,
		width: 1440,
		height: 900,
		minWidth: 1080,
		minHeight: 700,
		backgroundColor: "#0B0E14",
		titleBarStyle: "default",
		autoHideMenuBar: !0,
		webPreferences: {
			preload: r.join(a, "preload.mjs"),
			contextIsolation: !0,
			nodeIntegration: !1,
			sandbox: !0
		}
	}), n.on("window:minimize", () => {
		c?.minimize();
	}), n.on("window:maximize", () => {
		c?.isMaximized() ? c.unmaximize() : c?.maximize();
	}), n.on("window:close", () => {
		c?.close();
	}), n.handle("window:isMaximized", () => c?.isMaximized() ?? !1), n.on("window:setMode", (e, t) => {
		c && (t === "fullscreen" ? c.setFullScreen(!0) : t === "maximized" ? (c.isFullScreen() && c.setFullScreen(!1), c.isMaximized() || c.maximize()) : (c.isFullScreen() && c.setFullScreen(!1), c.isMaximized() && c.unmaximize(), c.setSize(1440, 900), c.center()));
	}), n.handle("window:getMode", () => c ? c.isFullScreen() ? "fullscreen" : c.isMaximized() ? "maximized" : "windowed" : "windowed"), process.env.VITE_DEV_SERVER_URL ? c.loadURL(process.env.VITE_DEV_SERVER_URL) : c.loadFile(r.join(s, "index.html"));
}
t.on("window-all-closed", () => {
	process.platform !== "darwin" && (t.quit(), c = null);
}), t.on("activate", () => {
	e.getAllWindows().length === 0 && u();
}), t.whenReady().then(u);
export { o as MAIN_DIST, s as RENDERER_DIST };
