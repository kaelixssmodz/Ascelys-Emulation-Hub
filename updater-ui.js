(() => {
  const button = document.getElementById('updateButton');
  const label = document.getElementById('updateLabel');
  const progress = document.getElementById('updateProgress');
  const strings = {
    en: {idle:'Update', checking:'Checking…', current:'Up to date', available:'Update available', downloading:'Updating', ready:'Install update', manual:'Update available', installing:'Restarting…', error:'Retry update', development:'Update', devTitle:'Updates are enabled in the packaged Windows app', readyTitle:'Restart Ascelys to install', manualTitle:'Open GitHub to download the new portable version', errorTitle:'Update check or download failed. Click to retry.'},
    fr: {idle:'Mettre à jour', checking:'Recherche…', current:'À jour', available:'Mise à jour disponible', downloading:'Téléchargement', ready:'Installer la mise à jour', manual:'Mise à jour disponible', installing:'Redémarrage…', error:'Réessayer', development:'Mettre à jour', devTitle:'Les mises à jour sont activées dans l’application Windows compilée', readyTitle:'Redémarrer Ascelys pour installer', manualTitle:'Ouvrir GitHub pour télécharger la nouvelle version portable', errorTitle:'Échec de la recherche ou du téléchargement. Clique pour réessayer.'},
    es: {idle:'Actualizar', checking:'Buscando…', current:'Al día', available:'Actualización disponible', downloading:'Descargando', ready:'Instalar actualización', manual:'Actualización disponible', installing:'Reiniciando…', error:'Reintentar', development:'Actualizar', devTitle:'Las actualizaciones están habilitadas en la aplicación Windows compilada', readyTitle:'Reiniciar Ascelys para instalar', manualTitle:'Abrir GitHub para descargar la nueva versión portátil', errorTitle:'No se pudo buscar o descargar. Pulsa para reintentar.'}
  };
  let status = {phase:'idle'}, busy = false;
  function render() {
    const s = strings[document.documentElement.lang] || strings.en;
    const phase = status.phase;
    button.dataset.phase = phase;
    const notice = ['available','downloading','ready','manual'].includes(phase);
    button.classList.toggle('update-glow', notice);
    const pct = Math.max(0, Math.min(100, Number(status.progress)||0));
    label.textContent = s[phase] || s.idle;
    if (phase === 'downloading') label.textContent += ' '+pct+'%';
    progress.style.width = phase === 'downloading' ? pct+'%' : '0%';
    const title = ({development:s.devTitle,ready:s.readyTitle,manual:s.manualTitle,error:s.errorTitle})[phase] || label.textContent;
    button.title = title + (notice && status.version ? ' — v'+status.version : '');
    button.setAttribute('aria-label',button.title);
    button.disabled = busy || ['checking','available','downloading','installing'].includes(phase);
  }
  function receive(next) { status = next; render(); }
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  hub.onUpdateStatus(receive);
  hub.updateStatus().then(receive).catch(() => receive({phase:'error'}));
  button.onclick = async () => {
    busy = true; render();
    try { receive(await hub.updateAction()); }
    catch { receive({phase:'error'}); }
    finally { busy = false; render(); }
  };
  render();
})();
