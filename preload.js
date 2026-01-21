// Arquivo: preload.js (NOVO)
// (Deve ficar na pasta raiz, junto com o main.js)

const { contextBridge, ipcRenderer } = require('electron');

// Expõe o 'ipcRenderer' (que o login.js vai usar)
// para a janela (o frontend) de forma segura.
contextBridge.exposeInMainWorld(
  'electronAPI',
  {
    // Nós não estamos usando 'ipcRenderer' ainda, mas é assim que se faz.
    // (O app.js (T56) usa 'window.location.href' que é seguro)
    
    // Exemplo (se precisarmos no futuro):
    // send: (channel, data) => ipcRenderer.send(channel, data),
    // on: (channel, func) => ipcRenderer.on(channel, (event, ...args) => func(...args))
  }
);

console.log("[preload.js] Ponte de Contexto (electronAPI) criada.");
