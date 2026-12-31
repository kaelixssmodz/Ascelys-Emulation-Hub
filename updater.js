'use strict';

const REPO = 'kaelixssmodz/Ascelys-Emulation-Hub';
const RELEASE_PAGE = 'https://github.com/' + REPO + '/releases';
const RELEASE_API = 'https://api.github.com/repos/' + REPO + '/releases';

// Compare SemVer, including prerelease identifiers, without allowing downgrades.
function compareVersions(a,b) {
  const parse = v => {
    const m = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/.exec(v);
    if (!m) return null;
    const pre = m[4]?.split('.') || [];
    if (pre.some(x=>/^0\d+$/.test(x))) return null;
    return {core:m.slice(1,4).map(BigInt),pre};
  };
  const x=parse(a),y=parse(b); if(!x||!y)return null;
  for(let i=0;i<3;i++)if(x.core[i]!==y.core[i])return x.core[i]>y.core[i]?1:-1;
  if(!x.pre.length||!y.pre.length)return Math.sign(y.pre.length-x.pre.length);
  for(let i=0;i<Math.max(x.pre.length,y.pre.length);i++){
    const u=x.pre[i],v=y.pre[i]; if(u===v)continue;
    if(u===undefined)return -1;if(v===undefined)return 1;
    const n=/^\d+$/.test(u),m=/^\d+$/.test(v);
    if(n&&m)return BigInt(u)>BigInt(v)?1:-1;
    if(n!==m)return n?-1:1;return u>v?1:-1;
  }return 0;
}
function newerStableVersion(tag,current){return compareVersions(tag,current)===1;}

function createUpdater({app, ipcMain, shell, dialog, getWindow, allowQuit, isPlaying,
  getLanguage, fetcher = globalThis.fetch, updaterFactory = () => require('electron-updater').autoUpdater,
  platform = process.platform, portable = Boolean(process.env.PORTABLE_EXECUTABLE_FILE),
  setIntervalFn = setInterval, setTimeoutFn = setTimeout}) {
  const currentVersion = app.getVersion();
  const mode = !app.isPackaged ? 'development' : platform !== 'win32' || portable ? 'manual' : 'installer';
  let state = {phase: 'idle', mode, currentVersion, version: null, progress: 0};
  let manualPage = RELEASE_PAGE;
  let updater, inFlight = null, installPending = false;
  const snapshot = () => ({...state});
  function publish(patch) {
    state = {...state, ...patch};
    const window = getWindow();
    if (window && !window.isDestroyed() && !window.webContents.isDestroyed()) {
      window.webContents.send('update-status', snapshot());
    }
  }
  function failed(error) {
    console.warn('[Ascelys updater]', error?.message || error);
    if (state.phase === 'installing') allowQuit(false);
    publish({phase: 'error', progress: 0});
  }
  function init() {
    if (mode !== 'installer') return;
    updater = updaterFactory();
    updater.autoDownload = false;
    updater.autoInstallOnAppQuit = false;
    updater.allowPrerelease = true;
    updater.allowDowngrade = false;
    updater.on('checking-for-update', () => publish({phase:'checking', version:null, progress:0}));
    updater.on('update-available', info => publish({phase:'available', version:info.version, progress:0}));
    updater.on('update-not-available', () => publish({phase:'current', version:null, progress:0}));
    updater.on('download-progress', info => publish({phase:'downloading', progress:Math.max(0, Math.min(100, Math.round(info.percent || 0)))}));
    updater.on('update-downloaded', info => publish({phase:'ready', version:info.version, progress:100}));
    updater.on('error', failed);
  }
  async function check() {
    if (inFlight || ['ready','downloading','available','installing'].includes(state.phase)) return snapshot();
    if (mode === 'development') {
      publish({phase:'development'});
      return snapshot();
    }
    publish({phase:'checking', version:null, progress:0});
    inFlight = (async () => {
      try {
        if (mode === 'installer') {
          if (!updater) init();
          const result = await updater.checkForUpdates();
          if (!result && state.phase === 'checking') publish({phase:'current'});
          if (state.phase === 'available') {
            publish({phase:'downloading',progress:0});
            await updater.downloadUpdate();
          }
        } else {
          const response = await fetcher(RELEASE_API + "?per_page=100", {headers:{Accept:'application/vnd.github+json','User-Agent':'Ascelys-Emulation-Hub'},signal:AbortSignal.timeout(15000)});
          if (response.status === 404) { publish({phase:'current'}); return; }
          if (!response.ok) throw Error('GitHub HTTP ' + response.status);
          const releases = await response.json();
          if (!Array.isArray(releases)) throw Error('Invalid GitHub release list');
          const release = releases.filter(r=>!r.draft && newerStableVersion(r.tag_name,currentVersion)).sort((a,b)=>compareVersions(b.tag_name,a.tag_name))[0];
          if (release) {
            manualPage = RELEASE_PAGE + '/tag/' + encodeURIComponent(release.tag_name);
            publish({phase:'manual',version:release.tag_name.replace(/^v/,'')});
          } else publish({phase:'current'});
        }
      } catch (error) { failed(error); }
    })();
    try { await inFlight; } finally { inFlight = null; }
    return snapshot();
  }
  const texts = {
    en: ['Install update?', 'Ascelys will restart. Your library and settings will be kept.', 'Restart and install', 'Later', 'Close the running games or emulators before updating.', 'Update unavailable'],
    fr: ['Installer la mise à jour ?', 'Ascelys va redémarrer. Ta bibliothèque et tes paramètres seront conservés.', 'Redémarrer et installer', 'Plus tard', 'Ferme les jeux ou émulateurs en cours avant la mise à jour.', 'Mise à jour indisponible'],
    es: ['¿Instalar la actualización?', 'Ascelys se reiniciará. Se conservarán la biblioteca y los ajustes.', 'Reiniciar e instalar', 'Más tarde', 'Cierra los juegos o emuladores en ejecución antes de actualizar.', 'Actualización no disponible']
  };
  async function action() {
    if (installPending) return snapshot();
    if (state.phase === 'manual') {
      await shell.openExternal(manualPage);
      return snapshot();
    }
    if (state.phase !== 'ready') return check();
    const [title, detail, install, later, playing, unavailable] = texts[getLanguage()] || texts.en;
    installPending = true;
    try {
      if (isPlaying()) {
        await dialog.showMessageBox(getWindow(), {type:'warning', message:unavailable, detail:playing});
        return snapshot();
      }
      const result = await dialog.showMessageBox(getWindow(), {
        type:'info', title, message:title, detail, buttons:[install,later], defaultId:0, cancelId:1, noLink:true
      });
      if (result.response !== 0 || state.phase !== 'ready') return snapshot();
      if (isPlaying()) {
        await dialog.showMessageBox(getWindow(), {type:'warning', message:unavailable, detail:playing});
        return snapshot();
      }
      publish({phase:'installing'});
      allowQuit(true);
      try { updater.quitAndInstall(false,true); }
      catch (error) { allowQuit(false); failed(error); }
    } finally { installPending = false; }
    return snapshot();
  }
  function verifySender(event) {
    const window = getWindow();
    if (!window || event.sender !== window.webContents || event.senderFrame !== window.webContents.mainFrame) {
      throw Error('Unauthorized update request');
    }
  }
  ipcMain.handle('update-status', event => { verifySender(event); return snapshot(); });
  ipcMain.handle('update-action', event => { verifySender(event); return action(); });
  if (mode !== 'development') {
    setTimeoutFn(() => { void check(); }, 6000);
    setIntervalFn(() => { void check(); }, 30 * 60 * 1000).unref?.();
  }
  return {check, action, snapshot};
}

module.exports = {createUpdater, newerStableVersion, RELEASE_PAGE};
