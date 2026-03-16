const { app, BrowserWindow, shell, Menu } = require("electron");
const path = require("path");
const { spawn } = require("child_process");
const http = require("http");

let mainWindow = null;
let serverProcess = null;
const PORT = 3579; // Custom port to avoid conflicts

// ─── Start the Next.js standalone server ────────────────────────────────────
function startServer() {
  return new Promise((resolve, reject) => {
    const serverPath = path.join(__dirname, "../.next/standalone/server.js");
    const env = {
      ...process.env,
      PORT: String(PORT),
      HOSTNAME: "127.0.0.1",
      NODE_ENV: "production",
      DESKTOP_MODE: "true",
      // SQLite database stored in user data folder
      DATABASE_URL: `file:${path.join(app.getPath("userData"), "lifequest.db")}`,
      // Local auth secret — generated once at startup
      JWT_SECRET: "lifequest-desktop-secret-" + require("os").hostname(),
      NEXTAUTH_URL: `http://127.0.0.1:${PORT}`,
    };

    serverProcess = spawn(process.execPath, [serverPath], {
      env,
      cwd: path.join(__dirname, "../.next/standalone"),
    });

    serverProcess.stdout.on("data", (data) => {
      const msg = data.toString();
      if (msg.includes("Ready") || msg.includes("started server")) {
        resolve();
      }
    });

    serverProcess.stderr.on("data", (data) => {
      console.error("[server]", data.toString());
    });

    serverProcess.on("error", reject);

    // Fallback: poll until server responds
    const deadline = Date.now() + 30_000;
    const poll = setInterval(() => {
      http
        .get(`http://127.0.0.1:${PORT}/`, (res) => {
          if (res.statusCode < 500) {
            clearInterval(poll);
            resolve();
          }
        })
        .on("error", () => {
          if (Date.now() > deadline) {
            clearInterval(poll);
            reject(new Error("Server did not start in time"));
          }
        });
    }, 500);
  });
}

// ─── Create the browser window ───────────────────────────────────────────────
async function createWindow() {
  // Show splash while loading
  const splash = new BrowserWindow({
    width: 380,
    height: 240,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    webPreferences: { contextIsolation: true },
  });

  const splashHtml = `
    <html>
    <head><style>
      body { margin:0; background:#0A0A0F; display:flex; flex-direction:column;
             align-items:center; justify-content:center; height:100vh;
             font-family:'Segoe UI',sans-serif; color:#E2E8F0; }
      h1 { font-size:2.5rem; font-weight:900; letter-spacing:2px; margin:0; }
      .primary { color:#00F0FF; }
      .secondary { color:#A855F7; }
      p { color:#64748B; font-size:0.85rem; margin-top:8px; }
      .loader { width:160px; height:3px; background:#2A2A3E; border-radius:2px; margin-top:16px; overflow:hidden; }
      .bar { height:100%; background:linear-gradient(90deg,#00F0FF,#A855F7);
             animation:load 2s ease-in-out infinite; border-radius:2px; }
      @keyframes load { 0%{width:0%} 70%{width:100%} 100%{width:100%} }
    </style></head>
    <body>
      <h1><span class="primary">LIFE</span><span class="secondary">QUEST</span></h1>
      <p>Iniciando aventura...</p>
      <div class="loader"><div class="bar"></div></div>
    </body></html>
  `;
  splash.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(splashHtml)}`);

  try {
    await startServer();
  } catch (err) {
    console.error("Failed to start server:", err);
  }

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    show: false,
    titleBarStyle: "hiddenInset",
    backgroundColor: "#0A0A0F",
    icon: path.join(__dirname, "../public/icon.png"),
    webPreferences: {
      preload:         path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration:  false,
    },
    title: "LifeQuest",
  });

  // Custom menu (minimal)
  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      {
        label: "LifeQuest",
        submenu: [
          { label: "Inicio", click: () => mainWindow.loadURL(`http://127.0.0.1:${PORT}/game/dashboard`) },
          { type: "separator" },
          { label: "Salir", role: "quit" },
        ],
      },
      {
        label: "Ver",
        submenu: [
          { role: "reload" },
          { role: "toggleDevTools" },
          { type: "separator" },
          { role: "resetZoom" },
          { role: "zoomIn" },
          { role: "zoomOut" },
          { type: "separator" },
          { role: "togglefullscreen" },
        ],
      },
    ])
  );

  mainWindow.loadURL(`http://127.0.0.1:${PORT}/`);

  mainWindow.once("ready-to-show", () => {
    splash.destroy();
    mainWindow.show();
    mainWindow.focus();
  });

  // Open external links in the OS browser, not in Electron
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (!url.startsWith(`http://127.0.0.1:${PORT}`)) {
      shell.openExternal(url);
      return { action: "deny" };
    }
    return { action: "allow" };
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

// ─── App lifecycle ───────────────────────────────────────────────────────────
app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (serverProcess) serverProcess.kill();
  app.quit();
});

app.on("before-quit", () => {
  if (serverProcess) serverProcess.kill();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
