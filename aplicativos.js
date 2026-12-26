// 25/12/2026 · página "Aplicativos conectados" do conector: ver, tirar o acesso e apagar os dados. O segredo fica só nesta aba.
(function () {
  "use strict";
  var API = "https://csphspprxyzikbdufrno.supabase.co/functions/v1/conector", CHAVE = "manete2-aplicativos";
  var el = function (id) { return document.getElementById(id); };
  function mostrar(id) { ["espera", "login", "painel", "erro"].forEach(function (x) { el(x).hidden = x !== id; }); }
  var ERROS = {
    vencido: ["Sua entrada venceu", "Por segurança, ela vale 15 minutos. Entre de novo para continuar."],
    login: ["O login não foi concluído", "Entre de novo para continuar."],
    "sem-conta": ["Este login não tem conta no Manete 2", "Use o mesmo login que você usa no Manete 2 do computador."],
    limite: ["Muitos pedidos hoje", "Tente de novo amanhã."],
    rede: ["Não consegui falar com o Manete 2", "Confira a internet e tente de novo."]
  };
  var ESCOPOS = { "biblioteca:ler": "jogos e instalados", "atividade:ler": "partidas, horas, notas e zerados", "listas:ler": "favoritos, Quero jogar e lista de desejos", "perfis:ler": "nomes dos perfis" };
  function erro(e) { var t = ERROS[e] || ERROS.rede; el("erroTitulo").textContent = t[0]; el("erroTexto").textContent = t[1]; mostrar("erro"); }
  if (window.top !== window.self) { erro("rede"); return; }
  el("denovo").onclick = function () { sessionStorage.removeItem(CHAVE); location.replace(location.pathname); };
  function chamar(rota, o) {
    return fetch(API + rota, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(o || {}) })
      .then(function (r) { return r.json(); }).then(function (j) { if (j.erro || j.error) throw { erro: j.erro || "rede" }; return j; });
  }
  function falhou(e) { erro(e && e.erro); }
  function novo(tag, texto, pai) { var x = document.createElement(tag); x.textContent = texto; pai.appendChild(x); return x; }
  var quando = function (t) { return new Date(t).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }); };

  var h = new URLSearchParams(location.hash.slice(1)), g = null;
  if (location.hash) history.replaceState(null, "", location.pathname);
  if (h.get("erro")) return erro(h.get("erro"));
  try { g = JSON.parse(sessionStorage.getItem(CHAVE)); } catch (e) { g = null; }
  if (h.get("volta") && g && g.pedido === h.get("pedido")) { g.volta = h.get("volta"); sessionStorage.setItem(CHAVE, JSON.stringify(g)); }

  function avisar(t) { el("aviso").textContent = t; el("aviso").hidden = !t; }
  function desenhar(r) {
    el("nome").textContent = r.nome || "Manete 2";
    var l = el("lista"), c = el("consultas"); l.textContent = c.textContent = "";
    if (!r.acessos.length) novo("p", "Nenhum aplicativo tem acesso à sua conta.", l);
    r.acessos.forEach(function (a) {
      var d = document.createElement("div"); d.className = "ap"; l.appendChild(d);
      novo("b", a.app, d);
      novo("p", "Pode ver: " + a.escopos.map(function (x) { return ESCOPOS[x] || x; }).join("; ") + (a.dependentes ? ". Inclui os dependentes" : ""), d);
      novo("p", "Conectado em " + quando(a.criado), d);
      var b = novo("button", "Tirar o acesso", d); b.type = "button"; b.className = "dois"; b.setAttribute("aria-label", "Tirar o acesso de " + a.app);
      b.onclick = function () { b.disabled = true; chamar("/cortar", Object.assign({ id: a.id }, g)).then(function (n) { desenhar(n); avisar(a.app + " não tem mais acesso."); }).catch(falhou); };
    });
    if (!r.consultas.length) novo("li", "Nenhuma consulta ainda.", c);
    r.consultas.forEach(function (x) { var i = document.createElement("li"); c.appendChild(i); novo("span", x.app + ": " + x.consulta, i); novo("time", quando(x.quando), i); });
    mostrar("painel");
  }
  if (g && g.volta) {
    var confirmar = function (sim) { el("apagar1").hidden = sim; el("apagar2").hidden = !sim; };
    el("apagar").onclick = function () { confirmar(true); el("apagarNao").focus(); };
    el("apagarNao").onclick = function () { confirmar(false); };
    el("apagarSim").onclick = function () {
      el("apagarSim").disabled = true;
      chamar("/apagar-dados", g).then(function () { sessionStorage.removeItem(CHAVE); desenhar({ nome: el("nome").textContent, acessos: [], consultas: [] }); el("apagar1").hidden = el("apagar2").hidden = true; avisar("Pronto. Os dados do conector foram apagados."); }).catch(falhou);
    };
    chamar("/meus", g).then(desenhar).catch(function (e) { sessionStorage.removeItem(CHAVE); falhou(e); });
    return;
  }
  chamar("/gerenciar").then(function (r) {
    el("google").hidden = !r.google;
    var entrar = function (com) {
      el("steam").disabled = el("google").disabled = true;
      var hx = function (b) { return Array.from(new Uint8Array(b), function (x) { return x.toString(16).padStart(2, "0"); }).join(""); };
      var segredo = hx(crypto.getRandomValues(new Uint8Array(32)));
      crypto.subtle.digest("SHA-256", new TextEncoder().encode(segredo)).then(function (d) {
        sessionStorage.setItem(CHAVE, JSON.stringify({ pedido: r.pedido, segredo: segredo }));
        location.href = API + "/entrar?" + new URLSearchParams({ pedido: r.pedido, p: com, d: hx(d) });
      }).catch(falhou);
    };
    el("steam").onclick = function () { entrar("steam"); };
    el("google").onclick = function () { entrar("google"); };
    mostrar("login");
  }).catch(falhou);
})();
