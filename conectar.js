// 25/12/2026 · página de autorização do conector (função "conector" do servidor). O segredo do pedido fica só nesta aba.
(function () {
  "use strict";
  var API = "https://csphspprxyzikbdufrno.supabase.co/functions/v1/conector", CHAVE = "manete2-conector";
  var el = function (id) { return document.getElementById(id); };
  function mostrar(id) { ["espera", "login", "permitir", "erro"].forEach(function (x) { el(x).hidden = x !== id; }); }
  var ERROS = {
    vencido: ["Este pedido venceu", "Volte ao aplicativo e comece a conexão de novo."],
    login: ["O login não foi concluído", "Volte ao aplicativo e comece a conexão de novo."],
    "sem-conta": ["Este login não tem conta no Manete 2", "Use o mesmo login que você usa no Manete 2 do computador."],
    "nao-liberada": ["O conector ainda está em teste", "Por enquanto ele só funciona em contas escolhidas para o teste."],
    bloqueado: ["Este aplicativo está bloqueado", "O Manete 2 não aceita mais pedidos dele. Nada foi compartilhado."],
    aplicativo: ["Não reconheci este aplicativo", "O pedido chegou incompleto ou de um aplicativo que não se identificou. Nada foi compartilhado."],
    volta: ["Este pedido não é seguro", "O endereço de volta não é o que o aplicativo registrou. Nada foi compartilhado."],
    limite: ["Muitos pedidos hoje", "Tente de novo amanhã."],
    rede: ["Não consegui falar com o Manete 2", "Confira a internet e tente de novo."]
  };
  function erro(e) { var t = ERROS[e] || ERROS.rede; el("erroTitulo").textContent = t[0]; el("erroTexto").textContent = t[1]; mostrar("erro"); }
  if (window.top !== window.self) { erro("volta"); return; } // dentro de outra página não funciona: evita clique enganado
  function app(nome) { document.querySelectorAll(".app").forEach(function (x) { x.textContent = nome; }); }
  function guardado() { try { return JSON.parse(sessionStorage.getItem(CHAVE)) || null; } catch (e) { return null; } }
  function guardar(o) { if (o) sessionStorage.setItem(CHAVE, JSON.stringify(o)); else sessionStorage.removeItem(CHAVE); }
  function chamar(rota, o) {
    return fetch(API + rota, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(o) })
      .then(function (r) { return r.json(); }).then(function (j) { if (j.erro || j.error) throw { erro: j.erro || "rede" }; return j; });
  }
  function falhou(e) { erro(e && e.erro); }
  function sair(u) { // só http(s): o endereço já foi conferido no servidor
    if (!/^https?:\/\//.test(u)) return erro("volta");
    guardar(null); location.replace(u);
  }

  var h = new URLSearchParams(location.hash.slice(1)), q = new URLSearchParams(location.search);
  if (location.hash) history.replaceState(null, "", location.pathname);
  if (h.get("erro")) { guardar(null); return erro(h.get("erro")); }

  if (h.get("volta")) { // voltou do login
    var g = guardado();
    if (!g || g.pedido !== h.get("pedido")) return erro("vencido");
    var meu = { pedido: g.pedido, segredo: g.segredo, volta: h.get("volta") };
    chamar("/quem", meu).then(function (r) {
      app(r.app); el("nome").textContent = r.nome || (r.provedor === "google" ? "sua conta do Google" : "sua conta da Steam");
      el("destino").textContent = g.destino; el("dep").hidden = !r.dependentes;
      document.querySelectorAll("[data-escopo]").forEach(function (x) { x.hidden = r.escopos.indexOf(x.dataset.escopo) < 0; }); el("local").hidden = !g.local;
      var decidir = function (aceitar) {
        el("sim").disabled = el("nao").disabled = true;
        meu.aceitar = aceitar; meu.dependentes = !!r.dependentes && el("depSim").checked; chamar("/decidir", meu).then(function (d) { sair(d.ir); }).catch(falhou);
      };
      el("sim").onclick = function () { decidir(true); };
      el("nao").onclick = function () { decidir(false); };
      mostrar("permitir");
    }).catch(falhou);
    return;
  }

  if (!q.get("client_id")) return erro("aplicativo");
  var p = {}; q.forEach(function (v, k) { p[k] = v; });
  chamar("/pedido", p).then(function (r) {
    if (r.ir) return sair(r.ir);
    app(r.app); el("google").hidden = !r.google;
    var entrar = function (com) {
      el("steam").disabled = el("google").disabled = true;
      var segredo = Array.from(crypto.getRandomValues(new Uint8Array(32)), function (x) { return x.toString(16).padStart(2, "0"); }).join("");
      crypto.subtle.digest("SHA-256", new TextEncoder().encode(segredo)).then(function (d) {
        var hx = Array.from(new Uint8Array(d), function (x) { return x.toString(16).padStart(2, "0"); }).join("");
        guardar({ pedido: r.pedido, segredo: segredo, destino: r.destino, local: r.local });
        location.href = API + "/entrar?" + new URLSearchParams({ pedido: r.pedido, p: com, d: hx });
      }).catch(falhou);
    };
    el("steam").onclick = function () { entrar("steam"); };
    el("google").onclick = function () { entrar("google"); };
    mostrar("login");
  }).catch(falhou);
})();
