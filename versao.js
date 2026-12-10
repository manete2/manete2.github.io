// Mostra o nome da última versão publicada ("· Pequi 0.41", em destaque roxo: prévia aprovada em 08/12/2026).
// 10/12/2026: o nome vem do próprio site (versao.json, gravado a cada publicação por tools\atualizador\gravar-no-site.ps1).
// Antes vinha só da consulta ao GitHub, que responde 60 vezes por hora para cada endereço de internet: estourado o limite,
// o nome sumia. A consulta ao GitHub fica só de reserva (título do lançamento, "Manete 2 · Pequi 0.41"). Sem resposta, nada aparece.
(function () {
  var mostrar = function (nome) { if (nome) document.getElementById('versao').textContent = '· ' + String(nome).trim(); return !!nome; };
  var reserva = function () {
    return fetch('https://api.github.com/repos/manete2/manete2-atualizacoes/releases/latest')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (r) { var m = r && /·\s*(.+)$/.exec(r.name || ''); if (m) mostrar(m[1]); });
  };
  fetch('versao.json?t=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (r) { if (!mostrar(r && r.nome)) return reserva(); })
    .catch(function () { return reserva().catch(function () {}); });
})();
