// Mostra o nome da última versão publicada: o título do lançamento mais novo de manete2/manete2-atualizacoes
// ("Manete 2 · Pequi 0.41" → "· Pequi 0.41", em destaque roxo: prévia aprovada em 08/12/2026). Sem resposta, nada aparece.
// 08/12/2026: as marcas dos lançamentos passaram a ser o nome (pequi-0.41); a página lê o título, nunca um número.
fetch('https://api.github.com/repos/manete2/manete2-atualizacoes/releases/latest')
  .then(r => r.ok ? r.json() : null)
  .then(r => { const m = r && /·\s*(.+)$/.exec(r.name || ''); if (m) document.getElementById('versao').textContent = '· ' + m[1].trim(); })
  .catch(() => {});
