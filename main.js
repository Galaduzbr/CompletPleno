// Arquivo: main.js (VERSÃO CORRIGIDA FINAL)

// 1. IMPORTS NO TOPO
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

let backendProcess; // Variável global para o processo

// 2. FUNÇÃO CREATE_WINDOW (CORRIGIDA)
function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false // (Corrigido para carregar file://)
    }
  });

  // VVVV --- CORREÇÃO APLICADA --- VVVV
  // (Baseado no seu feedback de que o arquivo é 'index.html')
  mainWindow.loadFile('frontend/tela_de_login/index.html'); 
  // ^^^^ ----------------------------- ^^^^
  
  // Abre o "Inspecionar Elemento"
  mainWindow.webContents.openDevTools(); 
}

// 3. FUNÇÃO START_BACKEND (Já correta)
function startBackend() {
    return new Promise((resolve, reject) => {
        let backendReady = false; 
        console.log('Iniciando servidor FastAPI...');
        
        const appResourcesDir = app.isPackaged ? path.join(__dirname, '..') : __dirname;
        const backendDir = path.join(appResourcesDir, 'backend');
        const userDataPath = app.getPath('userData');

        let pythonCmd = 'python3'; 
        let spawnArgs = ['-m', 'uvicorn', 'main:app', '--host', '127.0.0.1', '--port', '8000', '--app-dir', '.'];
        
        let spawnOptions = {
            cwd: backendDir, 
            stdio: 'pipe',
            env: { 
                ...process.env,
                'COMPLETPLENO_DB_PATH': userDataPath 
            } 
        };
        
        if (app.isPackaged) {
            console.log("[main.js] Modo 'dist' (AppImage) detectado.");
            pythonCmd = 'python3'; 
            const pythonDepsPath = path.join(backendDir, 'lib');

            if (!fs.existsSync(pythonDepsPath)) {
                const msg = `ERRO FATAL (dist): Pasta de dependências não encontrada: ${pythonDepsPath}. Você rodou o 'pip install --target' antes de construir o app?`;
                console.error(msg);
                return reject(new Error(msg));
            }

            console.log(`[Dist] Injetando PYTHONPATH: ${pythonDepsPath}`);
            spawnOptions.env['PYTHONPATH'] = pythonDepsPath;

        } else {
            console.log("[main.js] Modo 'npm start' (Dev) detectado.");
        }
        
        console.log(`Executando: ${pythonCmd} ${spawnArgs.join(' ')}`);
        backendProcess = spawn(pythonCmd, spawnArgs, spawnOptions);
        
        backendProcess.on('error', (err) => {
            console.error(`[Dist] ERRO FATAL: Falha ao executar spawn: ${pythonCmd}`, err);
            reject(err); 
        });

        backendProcess.stdout.on('data', (data) => console.log(`[FastAPI]: ${data.toString()}`));

        backendProcess.stderr.on('data', (data) => {
            const line = data.toString();
            console.error(`[FastAPI ERR]: ${line}`); 
            
            if (!backendReady && line.includes('Uvicorn running on')) {
                console.log('>>> Backend pronto! Resolvendo a Promise. <<<');
                backendReady = true; 
                resolve(); 
            }
        });

        backendProcess.on('close', (code) => {
            console.log(`Processo backend encerrado com código ${code}`);
            if (!backendReady && code !== 0) {
                const msg = `O backend falhou ao iniciar com o código ${code}. Verifique se 'python3' está no PATH (no modo dist) ou se o venv está ativado (no modo dev).`;
                console.error(msg);
                reject(new Error(msg));
            }
        });
    });
}


// 4. O CÓDIGO PRINCIPAL QUE EXECUTA O APP
app.whenReady().then(() => {
  console.log('App está pronto (whenReady). Iniciando backend...');
  
  startBackend()
    .then(() => {
      console.log('Backend iniciado com sucesso. Criando a janela...');
      createWindow();
    })
    .catch((err) => {
      console.error('Falha CRÍTICA ao iniciar o backend. Encerrando o app.', err);
      app.quit();
    });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// 5. EVENTOS DE FECHAMENTO
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  if (backendProcess) {
    console.log('Encerrando processo backend...');
    backendProcess.kill();
  }
});
