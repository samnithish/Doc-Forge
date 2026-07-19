const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    frame: false,
    titleBarStyle: 'hidden',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // Load React app
  const isDev = !require('fs').existsSync(path.join(__dirname, '../build/index.html'));
  const startUrl = isDev
    ? 'http://localhost:3000'
    : `file://${path.join(__dirname, '../build/index.html')}`;
  mainWindow.loadURL(startUrl);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// ─── IPC HANDLERS ────────────────────────────────────────────────────────────

// Window controls
ipcMain.on('window-minimize', () => mainWindow?.minimize());
ipcMain.on('window-maximize', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow?.maximize();
  }
});
ipcMain.on('window-close', () => mainWindow?.close());

// Select output directory
ipcMain.handle('select-directory', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
  });
  if (result.canceled) return null;
  return result.filePaths[0];
});

// Select file (CSV/Excel)
ipcMain.handle('select-file', async (event, filters) => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: filters || [
      { name: 'Spreadsheets', extensions: ['csv', 'xlsx', 'xls'] },
    ],
  });
  if (result.canceled) return null;
  return { path: result.filePaths[0], content: fs.readFileSync(result.filePaths[0]) };
});

// Generate documents via PowerShell
ipcMain.handle('generate-document', async (event, { content, outputPath, fileName, format }) => {
  return new Promise((resolve, reject) => {
    const fullPath = path.join(outputPath, `${fileName}.${format}`);
    const dir = path.dirname(fullPath);

    // Ensure directory exists
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    if (format === 'docx') {
      // Content is already a Buffer from the docx library
      fs.writeFileSync(fullPath, Buffer.from(content));
      resolve({ success: true, path: fullPath });
    } else if (format === 'pdf') {
      // Content is already a Buffer from pdfmake
      fs.writeFileSync(fullPath, Buffer.from(content));
      resolve({ success: true, path: fullPath });
    } else {
      reject(new Error(`Unsupported format: ${format}`));
    }
  });
});

// PowerShell script execution for batch operations
ipcMain.handle('run-powershell', async (event, { script, args }) => {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(__dirname, '../scripts', script);
    const argsStr = args ? args.map(a => `"${a}"`).join(' ') : '';
    const command = `powershell -ExecutionPolicy Bypass -File "${scriptPath}" ${argsStr}`;

    exec(command, { maxBuffer: 1024 * 1024 * 10 }, (error, stdout, stderr) => {
      if (error) {
        reject({ error: error.message, stderr });
      } else {
        resolve({ stdout, stderr });
      }
    });
  });
});

// Open folder in explorer
ipcMain.handle('open-folder', async (event, folderPath) => {
  exec(`explorer "${folderPath}"`);
  return true;
});
