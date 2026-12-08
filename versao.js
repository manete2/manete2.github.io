// Mostra o nome da última versão publicada (lançamento mais novo de manete2/manete2-atualizacoes). Sem resposta, nada aparece.
// 08/12/2026: as versões têm nome. 328 = Pequi 0.1; cada nome vai de 0.1 a 0.99 e passa para o próximo: Pequi → Capivara → Tucunaré → Pequi.
fetch('https://api.github.com/repos/manete2/manete2-atualizacoes/releases/latest')
  .then(r => r.ok ? r.json() : null)
  .then(r => { const v = r && /^v?(\d+)$/.exec(r.tag_name || ''); if (!v) return; const n = +v[1];
    const nome = n >= 328 ? ['Pequi', 'Capivara', 'Tucunaré'][Math.floor((n - 328) / 99) % 3] + ' 0.' + ((n - 328) % 99 + 1) : 'versão ' + n;
    document.getElementById('versao').textContent = ' · ' + nome; })
  .catch(() => {});
