// Mostra o número da última versão publicada (lançamento mais novo de manete2/manete2-atualizacoes). Sem resposta, nada aparece.
fetch('https://api.github.com/repos/manete2/manete2-atualizacoes/releases/latest')
  .then(r => r.ok ? r.json() : null)
  .then(r => { const v = r && /^v?(\d+)$/.exec(r.tag_name || ''); if (v) document.getElementById('versao').textContent = ' · versão ' + v[1]; })
  .catch(() => {});
