(function () {
  "use strict";
  var S = window.SITE;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function brl(v) {
    if (v == null || v === "") return "Consulte";
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(v);
  }
  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; }
  }

  /* ---------- Medição (só com consentimento) ---------- */
  window.dataLayer = window.dataLayer || [];
  function track(evento, params) {
    params = params || {};
    try {
      window.dataLayer.push(Object.assign({ event: evento }, params));
      if (window.gtag) window.gtag("event", evento, params);
      if (window.fbq) {
        var mapa = { whatsapp_click: "Contact", lead_form_submit: "Lead", view_item: "ViewContent", search: "Search" };
        window.fbq("trackCustom", evento, params);
        if (mapa[evento]) window.fbq("track", mapa[evento], params);
      }
    } catch (e) {}
  }
  function carregarMedicao() {
    if (S.ga4) {
      var g = document.createElement("script");
      g.async = true; g.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(S.ga4);
      document.head.appendChild(g);
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date()); window.gtag("config", S.ga4);
    }
    if (S.metaPixel) {
      !function (f, b, e, v, n, t, s) {
        if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
        t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("init", S.metaPixel); window.fbq("track", "PageView");
    }
  }
  function iniciarCookies() {
    var temMedicao = !!(S.ga4 || S.metaPixel);
    var c = store("fe_cookies");
    var box = $("#cookies");
    if (!temMedicao) return;
    if (c === "sim") { carregarMedicao(); return; }
    if (c === "nao") return;
    box.hidden = false;
    $("#ck-sim").onclick = function () { store("fe_cookies", "sim"); box.hidden = true; carregarMedicao(); };
    $("#ck-nao").onclick = function () { store("fe_cookies", "nao"); box.hidden = true; };
  }

  /* ---------- WhatsApp ---------- */
  function corretor(assunto) {
    var lista = S.corretores;
    if (S.roteamento === "por_assunto") {
      var id = S.porAssunto[assunto] || S.porAssunto.geral;
      for (var i = 0; i < lista.length; i++) if (lista[i].id === id) return lista[i];
    }
    var guardado = store("fe_corretor");
    for (var j = 0; j < lista.length; j++) if (lista[j].id === guardado) return lista[j];
    var sorteado = lista[Math.floor(Math.random() * lista.length)];
    store("fe_corretor", sorteado.id);
    return sorteado;
  }
  function waUrl(assunto, texto) {
    return "https://wa.me/" + corretor(assunto).whatsapp + "?text=" + encodeURIComponent(texto);
  }
  function abrirWa(texto, origem) {
    var m = $("#m-wa");
    $("#wa-opcoes").innerHTML = S.corretores.map(function (c) {
      return '<a class="wa-op" target="_blank" rel="noopener" data-n="' + esc(c.id) + '" href="https://wa.me/' + esc(c.whatsapp) + "?text=" + encodeURIComponent(texto) + '">' +
        '<span class="wa-op-ic"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2z"/></svg></span>' +
        '<span class="wa-op-tx"><strong>' + esc(c.nome.split(" ")[0]) + '</strong><small>' + esc(c.telefone) + " · CRECI " + esc(c.creci) + "</small></span></a>";
    }).join("");
    $$(".wa-op", m).forEach(function (a) {
      a.onclick = function () { store("fe_corretor", a.getAttribute("data-n")); track("whatsapp_click", { origem: origem || "geral", corretor: a.getAttribute("data-n") }); fechar(m); };
    });
    m.hidden = false; document.body.style.overflow = "hidden";
  }
  var TEXTOS = {
    geral: "Olá! Vim pelo site da França e Escobar Imóveis e gostaria de atendimento.",
    anunciar: "Olá! Vim pelo site e quero anunciar meu imóvel com a França e Escobar Imóveis.",
    financiamento: "Olá! Vim pelo site e quero tirar dúvidas e simular um financiamento."
  };
  function ligarBotoesWa() {
    $$("[data-wa]").forEach(function (a) {
      var tipo = a.getAttribute("data-wa");
      a.href = waUrl(tipo, TEXTOS[tipo] || TEXTOS.geral);
      a.target = "_blank"; a.rel = "noopener";
      a.onclick = function (e) { e.preventDefault(); abrirWa(TEXTOS[tipo] || TEXTOS.geral, tipo); };
    });
  }

  /* ---------- Horário de atendimento ---------- */
  function agoraBR() {
    var p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    var dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { dia: dias[o.weekday], h: (parseInt(o.hour, 10) % 24) + parseInt(o.minute, 10) / 60 };
  }
  function atualizarStatus() {
    var el = $("#status-atend"), t = agoraBR(), h = S.horario[t.dia];
    var aberto = h && t.h >= h[0] && t.h < h[1];
    el.className = "status-atend" + (aberto ? " aberto" : "");
    el.textContent = aberto
      ? "Atendendo agora pelo WhatsApp"
      : "Fora do horário (seg a sex 9h às 17h, sáb 9h às 12h). Mande sua mensagem e respondemos assim que abrirmos.";
    var rs = $("#rod-status");
    if (rs) { rs.className = "rod-status" + (aberto ? " aberto" : ""); rs.textContent = aberto ? "Aberto agora" : "Fechado agora"; }
  }

  /* ---------- Dados e filtros ---------- */
  var imoveis = [], filtro = { fin: "", tipo: "", cidade: "", bairro: "", min: 0, max: 0, cod: "" };

  function carregar() {
    var demo = /[?&]demo=1/.test(location.search);
    return fetch(demo ? "data/imoveis.exemplo.json" : "data/imoveis.json", { cache: "no-cache" })
      .then(function (r) { return r.json(); })
      .catch(function () { return []; })
      .then(function (d) {
        imoveis = (d || []).filter(function (i) { return S.negociados === "mostrar" || i.status !== "negociado"; });
      });
  }
  function doFiltro(i) { return !filtro.fin || i.finalidade === filtro.fin; }
  function cidadeDe(i) { return i.cidade || "Araruama"; }
  function unir(fixos, achados) {
    var v = {}, r = [];
    (fixos || []).concat(achados).forEach(function (x) { if (x && !v[x]) { v[x] = 1; r.push(x); } });
    return r;
  }
  function achados(fn) { return imoveis.filter(doFiltro).map(fn); }
  function opts(lista, vazio) {
    return '<option value="">' + vazio + '</option>' + lista.map(function (x) { return "<option>" + esc(x) + "</option>"; }).join("");
  }
  function preencherSelects() {
    var t = $("#f-tipo"), c = $("#f-cidade"), b = $("#f-bairro"), cfg = S.bairros || {};
    t.innerHTML = opts(unir(S.tipos, achados(function (i) { return i.tipo; })), "Todos os tipos");
    c.innerHTML = opts(unir(S.cidades, achados(cidadeDe)), "Todas as cidades");
    var cids = filtro.cidade ? [filtro.cidade] : Object.keys(cfg).concat(achados(cidadeDe));
    var bs = [];
    cids.forEach(function (cd) {
      bs = bs.concat(cfg[cd] || [], achados(function (i) { return cidadeDe(i) === cd ? i.bairro : ""; }));
    });
    b.innerHTML = opts(unir([], bs).sort(function (x, y) { return x.localeCompare(y, "pt-BR"); }), "Todos os bairros");
    t.value = filtro.tipo; c.value = filtro.cidade; b.value = filtro.bairro;
  }
  function lista() {
    var l = imoveis.filter(function (i) {
      return doFiltro(i) && (!filtro.tipo || i.tipo === filtro.tipo) && (!filtro.cidade || cidadeDe(i) === filtro.cidade) && (!filtro.bairro || i.bairro === filtro.bairro) &&
        (!filtro.min || i.valor >= filtro.min) && (!filtro.max || i.valor <= filtro.max) &&
        (!filtro.cod || String(i.codigo).toLowerCase().indexOf(filtro.cod.toLowerCase()) > -1);
    });
    // disponíveis primeiro, destaque no topo, negociados no fim
    return l.sort(function (a, b) {
      var na = a.status === "negociado" ? 1 : 0, nb = b.status === "negociado" ? 1 : 0;
      if (na !== nb) return na - nb;
      return (b.destaque ? 1 : 0) - (a.destaque ? 1 : 0);
    });
  }
  /* favoritos (ficam só no aparelho) */
  function favs() { try { return JSON.parse(store("fe_fav") || "[]"); } catch (e) { return []; } }
  function ehFav(c) { return favs().indexOf(c) > -1; }
  function alternarFav(c) {
    var f = favs(), n = f.indexOf(c);
    if (n > -1) f.splice(n, 1); else f.push(c);
    store("fe_fav", JSON.stringify(f));
    track("favorito", { codigo: c });
  }
  var IC = {
    quarto: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M3 18v-6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v6h-2v-2H5v2zm3-9V6h12v3h-2V8H8v1z"/></svg>',
    banho: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M3 12h18v2a5 5 0 0 1-3 4.600V21h-2v-1.500H8V21H6v-2.400A5 5 0 0 1 3 14zm3-8a3 3 0 0 1 3 3H7a1 1 0 0 0-1-1 1 1 0 0 0-1 1v5H3V7a3 3 0 0 1 3-3z"/></svg>',
    vaga: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M5 11l1.500-4.500A2 2 0 0 1 8.400 5h7.200a2 2 0 0 1 1.900 1.500L19 11a2 2 0 0 1 2 2v5h-2v-2H5v2H3v-5a2 2 0 0 1 2-2zm2.100 0h9.800l-1-3H8.100z"/></svg>',
    area: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M3 3h8v2H5v6H3zm10 0h8v8h-2V5h-6zM3 13h2v6h6v2H3zm16 0h2v8h-8v-2h6z"/></svg>'
  };
  function cardHtml(i) {
    var foto = i.fotos && i.fotos[0];
    var neg = i.status === "negociado";
    var it = [];
    if (i.quartos) it.push(IC.quarto + "<b>" + i.quartos + "</b><small>" + (i.quartos > 1 ? "quartos" : "quarto") + "</small>");
    if (i.banheiros) it.push(IC.banho + "<b>" + i.banheiros + "</b><small>" + (i.banheiros > 1 ? "banheiros" : "banheiro") + "</small>");
    if (i.vagas) it.push(IC.vaga + "<b>" + i.vagas + "</b><small>" + (i.vagas > 1 ? "vagas" : "vaga") + "</small>");
    var area = i.area_construida || i.area_total;
    if (area) it.push(IC.area + "<b>" + String(area).replace(".", ",") + "</b><small>m²</small>");
    var tag = neg ? "Negociado" : (i.finalidade === "locacao" ? "Para alugar" : "À venda");
    return '<article class="card' + (neg ? " negociado" : "") + '" data-cod="' + esc(i.codigo) + '">' +
      '<div class="card-foto">' + (foto ? '<img loading="lazy" src="' + esc(foto) + '" alt="' + esc(i.titulo) + '">' : '<span class="sem-foto">Foto em breve</span>') +
      '<button type="button" class="coracao' + (ehFav(i.codigo) ? " on" : "") + '" data-fav="' + esc(i.codigo) + '" aria-label="Favoritar" aria-pressed="' + ehFav(i.codigo) + '"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 21 10.600 19.700C5.400 15 2 11.900 2 8.100 2 5 4.400 3 7.300 3c1.700 0 3.300.8 4.700 2.300C13.400 3.800 15 3 16.700 3 19.600 3 22 5 22 8.100c0 3.800-3.400 6.900-8.600 11.600z"/></svg></button>' +
      "</div>" +
      '<div class="card-corpo"><span class="tag' + (neg ? " neg" : "") + '">' + tag + '</span>' +
      '<h3 class="card-tit"><a href="#imovel=' + encodeURIComponent(i.codigo) + '" class="card-link">' + esc(i.titulo) + "</a></h3>" +
      '<p class="card-loc">' + (i.bairro ? esc(i.bairro) + " - " : "") + esc(cidadeDe(i)) + "/RJ</p>" +
      '<p class="card-cod">Cód. ' + esc(i.codigo) + " · " + esc(i.tipo) + "</p>" +
      (it.length ? '<div class="card-info">' + it.map(function (x) { return "<span>" + x + "</span>"; }).join("") + "</div>" : "") +
      '<p class="card-preco">' + brl(i.valor) + (i.finalidade === "locacao" ? " <small>/mês</small>" : "") + "</p></div></article>";
  }
  function ligarCards(raiz) {
    $$(".card", raiz).forEach(function (c) {
      c.onclick = function (e) {
        if (e.target.closest && e.target.closest("[data-fav]")) return;
        e.preventDefault(); abrirImovel(c.getAttribute("data-cod"), true);
      };
    });
    $$("[data-fav]", raiz).forEach(function (b) {
      b.onclick = function (e) {
        e.stopPropagation();
        alternarFav(b.getAttribute("data-fav"));
        var on = ehFav(b.getAttribute("data-fav"));
        b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
        if (raiz.id === "grade-fav") desenharFav();
      };
    });
  }
  function desenhar() {
    var l = lista();
    $("#grade").innerHTML = l.map(cardHtml).join("");
    $("#vazio").hidden = l.length > 0;
    $("#titulo-lista").textContent = filtro.fin === "venda" ? "Imóveis à venda" : filtro.fin === "locacao" ? "Imóveis para locação" : "Imóveis em destaque";
    $("#contagem").textContent = l.length ? l.length + (l.length > 1 ? " imóveis encontrados" : " imóvel encontrado") : "";
    ligarCards($("#grade"));
  }
  function desenharFav() {
    var f = favs(), l = imoveis.filter(function (i) { return f.indexOf(i.codigo) > -1; });
    var g = $("#grade-fav");
    g.innerHTML = l.length ? l.map(cardHtml).join("") : '<p class="muted">Você ainda não favoritou nenhum imóvel. Toque no coração de um imóvel para guardar aqui.</p>';
    ligarCards(g);
  }
  function capaFoto() {
    var d = imoveis.filter(function (i) { return i.fotos && i.fotos.length && i.status !== "negociado"; });
    d.sort(function (a, b) { return (b.destaque ? 1 : 0) - (a.destaque ? 1 : 0); });
    var fixo = d.filter(function (i) { return i.codigo === S.capaImovel; });
    if (fixo.length) d = fixo;
    if (d.length) { $("#capa-foto").style.backgroundImage = "url('" + d[0].fotos[0] + "')"; $("#busca").classList.add("com-foto"); }
  }
  function valorNum(t) { var n = parseInt(String(t || "").replace(/\D/g, ""), 10); return isNaN(n) ? 0 : n; }

  /* ---------- Detalhe do imóvel ---------- */
  function linkImovel(cod) { return location.origin + location.pathname + "#imovel=" + encodeURIComponent(cod); }
  function abrirImovel(cod, atualizaHash) {
    var i = null;
    imoveis.forEach(function (x) { if (x.codigo === cod) i = x; });
    if (!i) return;
    var neg = i.status === "negociado";
    var fotos = (i.fotos || []).map(function (f, n) { return '<div class="slide"><img class="slide-bg" loading="lazy" src="' + esc(f) + '" alt="" aria-hidden="true"><img class="slide-fg" loading="lazy" src="' + esc(f) + '" alt="' + esc(i.titulo) + " – foto " + (n + 1) + '"></div>'; }).join("");
    var chips = [];
    if (i.quartos) chips.push(i.quartos + " quarto(s)");
    if (i.suites) chips.push(i.suites + " suíte(s)");
    if (i.banheiros) chips.push(i.banheiros + " banheiro(s)");
    if (i.vagas) chips.push(i.vagas + " vaga(s)");
    if (i.area_construida) chips.push(String(i.area_construida).replace(".", ",") + " m² construídos");
    if (i.area_total) chips.push(String(i.area_total).replace(".", ",") + " m² de terreno");
    var extras = [];
    if (i.condominio) extras.push("Condomínio " + brl(i.condominio));
    if (i.iptu) extras.push("IPTU " + brl(i.iptu));
    var msg = "Olá! Tenho interesse no imóvel " + i.codigo + " – " + i.titulo + " – " + linkImovel(i.codigo);
    $("#m-conteudo").innerHTML =
      '<div class="galeria" id="galeria">' + (fotos || '<div class="sem-foto-g">Fotos em breve</div>') + "</div>" +
      '<div class="det"><span class="muted">' + esc(i.tipo) + " · " + (i.bairro ? esc(i.bairro) + ", " : "") + esc(i.cidade || "Araruama") + " · Cód. " + esc(i.codigo) + "</span>" +
      "<h2>" + esc(i.titulo) + "</h2>" +
      '<div class="det-preco">' + brl(i.valor) + (i.finalidade === "locacao" ? " <small>/mês</small>" : "") + "</div>" +
      (extras.length ? '<div class="muted">' + esc(extras.join(" · ")) + "</div>" : "") +
      '<div class="det-info">' + chips.map(function (c) { return '<span class="chip">' + esc(c) + "</span>"; }).join("") + "</div>" +
      (i.descricao ? '<p class="det-desc">' + esc(i.descricao) + "</p>" : "") +
      (i.caracteristicas && i.caracteristicas.length ? '<ul class="lista-car">' + i.caracteristicas.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>" : "") +
      '<div class="det-acoes">' +
      (neg ? '<p><strong>Este imóvel já foi negociado.</strong> Quer algo parecido?</p><a class="btn btn-prim btn-bloco" href="#procuro" data-fechar>Não achei o que procuro</a>'
        : '<a class="btn btn-wa btn-bloco" id="d-wa" target="_blank" rel="noopener" href="' + waUrl(i.finalidade, msg) + '">Tenho interesse – falar no WhatsApp</a>') +
      '<button type="button" class="btn btn-ghost btn-bloco" id="d-compartilhar">Compartilhar</button></div></div>';
    var m = $("#m-imovel"); m.hidden = false; document.body.style.overflow = "hidden";
    var g = $("#galeria"); if (g) g.scrollLeft = 0;
    var wa = $("#d-wa"); if (wa) wa.onclick = function (e) { e.preventDefault(); abrirWa(msg, "imovel:" + i.codigo); };
    $("#d-compartilhar").onclick = function () {
      var url = linkImovel(i.codigo);
      if (navigator.share) navigator.share({ title: i.titulo, url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { $("#d-compartilhar").textContent = "Link copiado!"; }).catch(function () {});
    };
    $$("[data-fechar]", m).forEach(function (b) { b.onclick = function () { fechar(m); }; });
    if (atualizaHash) { try { history.replaceState(null, "", "#imovel=" + encodeURIComponent(i.codigo)); } catch (e) {} }
    track("view_item", { codigo: i.codigo, finalidade: i.finalidade, bairro: i.bairro });
  }
  function fechar(m) {
    m.hidden = true; document.body.style.overflow = "";
    if (/^#imovel=/.test(location.hash)) { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }
  }
  function lerHash() {
    var m = /^#imovel=(.+)$/.exec(location.hash);
    if (m) abrirImovel(decodeURIComponent(m[1]), false);
  }

  /* ---------- Formulário de interesse ---------- */
  var FAIXAS = {
    comprar: ["Até R$ 200 mil", "R$ 200 a 500 mil", "R$ 500 a 800 mil", "Acima de R$ 800 mil"],
    alugar: ["Até R$ 1.000", "R$ 1.000 a 2.000", "R$ 2.000 a 3.500", "Acima de R$ 3.500"]
  };
  function ajustarForm() {
    var i = $("#l-interesse").value, v = $("#l-valor");
    var anuncia = i === "anunciar";
    $$('[data-so="busca"]').forEach(function (e) { e.hidden = anuncia; });
    $("#l-regiao-rot").textContent = anuncia ? "Bairro do seu imóvel" : "Região ou bairro de preferência";
    var f = FAIXAS[i] || [];
    v.innerHTML = '<option value="">Prefiro não informar</option>' + f.map(function (x) { return "<option>" + esc(x) + "</option>"; }).join("");
  }
  function pontuar(d) {
    if (d.interesse === "anunciar") return 4;
    var p = 0;
    p += { imediato: 3, curto: 2, medio: 1 }[d.prazo] || 0;
    p += { "À vista": 2, "FGTS": 2, "Financiamento": 1, "Permuta": 1 }[d.pgto] || 0;
    return p;
  }
  function classe(p) { return p >= 4 ? "QUENTE" : p >= 2 ? "MORNO" : "FRIO"; }
  function enviarLead(ev) {
    ev.preventDefault();
    var d = {
      nome: $("#l-nome").value.trim(), fone: $("#l-fone").value.trim(), interesse: $("#l-interesse").value,
      tipo: $("#l-tipo").value, regiao: $("#l-regiao").value.trim(), valor: $("#l-valor").value,
      pgto: $("#l-pgto").value, prazo: $("#l-prazo").value, lgpd: $("#l-lgpd").checked
    };
    var erro = $("#l-erro");
    var msgErro = "";
    if (!d.nome) msgErro = "Informe o seu nome.";
    else if (d.fone.replace(/\D/g, "").length < 10) msgErro = "Informe o WhatsApp com DDD.";
    else if (!d.lgpd) msgErro = "Para continuar, marque a caixa de concordância.";
    if (msgErro) { erro.textContent = msgErro; erro.hidden = false; return; }
    erro.hidden = true;
    var rotulos = { comprar: "Comprar", alugar: "Alugar", anunciar: "Anunciar meu imóvel" };
    var prazos = { imediato: "Até 30 dias", curto: "1 a 3 meses", medio: "3 a 6 meses", pesq: "Só pesquisando" };
    var cl = classe(pontuar(d));
    var linhas = ["Olá! Vim pelo site e gostaria de receber imóveis.", "",
      "Nome: " + d.nome, "WhatsApp: " + d.fone, "Interesse: " + rotulos[d.interesse]];
    if (d.tipo) linhas.push("Tipo: " + d.tipo);
    if (d.regiao) linhas.push((d.interesse === "anunciar" ? "Bairro do imóvel: " : "Região: ") + d.regiao);
    if (d.interesse !== "anunciar") {
      if (d.valor) linhas.push("Faixa de valor: " + d.valor);
      if (d.pgto) linhas.push("Pagamento: " + d.pgto);
      if (d.prazo) linhas.push("Prazo: " + prazos[d.prazo]);
    }
    linhas.push("", "Prioridade: " + cl);
    track("lead_form_submit", { interesse: d.interesse, prioridade: cl });
    var assunto = d.interesse === "anunciar" ? "anunciar" : d.interesse === "alugar" ? "locacao" : "venda";
    abrirWa(linhas.join("\n"), "formulario");
  }

  /* ---------- Início ---------- */
  function iniciar() {
    $("#ano").textContent = new Date().getFullYear();
    $("#rod-end").textContent = S.endereco.replace(/CEP (\d{5})-(\d{3})/, "CEP\u00a0$1\u2011$2");
    $("#rod-mapa").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(S.endereco);
    var IC_WA = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2z"/></svg>';
    var IC_TEL = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M6.600 10.800a15 15 0 0 0 6.600 6.600l2.200-2.200a1 1 0 0 1 1-.25 11.400 11.400 0 0 0 3.600.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1c0 1.250.2 2.450.57 3.600a1 1 0 0 1-.25 1z"/></svg>';
    $("#rod-fones").innerHTML = S.corretores.map(function (c) {
      return '<article class="rod-cartao"><h3>' + esc(c.nome) + '</h3><p class="rod-creci">CRECI ' + esc(c.creci) + '</p><p class="rod-fone">' + esc(c.telefone) + '</p>' +
        '<div class="rod-acoes"><a class="rod-acao" href="tel:+' + esc(c.whatsapp) + '">' + IC_TEL + ' Ligar</a>' +
        '<a class="rod-acao rod-acao-wa" data-rod-wa="' + esc(c.id) + '" target="_blank" rel="noopener" href="https://wa.me/' + esc(c.whatsapp) + '?text=' + encodeURIComponent(TEXTOS.geral) + '">' + IC_WA + ' WhatsApp</a></div></article>';
    }).join("");
    $$("[data-rod-wa]").forEach(function (a) { a.onclick = function () { store("fe_corretor", a.getAttribute("data-rod-wa")); track("whatsapp_click", { origem: "rodape", corretor: a.getAttribute("data-rod-wa") }); }; });
    if (S.instagram) $("#rod-insta").innerHTML = '<a class="rod-ig" href="' + esc(S.instagram) + '" target="_blank" rel="noopener" aria-label="Instagram da França e Escobar"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.5-1.5h.01"/></svg><span>Siga no Instagram</span></a>';
    if (S.instagram) { var ri = $("#rede-insta"); ri.href = S.instagram; ri.hidden = false; }
    ligarBotoesWa(); atualizarStatus(); setInterval(atualizarStatus, 60000);
    ajustarForm(); $("#l-interesse").onchange = ajustarForm;
    $("#form-lead").onsubmit = enviarLead;

    $("#f-fin").onchange = function () { filtro.fin = this.value; filtro.tipo = ""; filtro.cidade = ""; filtro.bairro = ""; preencherSelects(); desenhar(); };
    $("#f-cidade").onchange = function () { filtro.cidade = this.value; filtro.bairro = ""; filtro.tipo = $("#f-tipo").value; preencherSelects(); };
    $("#form-busca").onsubmit = function (e) {
      e.preventDefault();
      filtro.tipo = $("#f-tipo").value; filtro.cidade = $("#f-cidade").value; filtro.bairro = $("#f-bairro").value;
      filtro.min = valorNum($("#f-min").value); filtro.max = valorNum($("#f-max").value); filtro.cod = $("#f-cod").value.trim();
      desenhar(); track("search", { finalidade: filtro.fin, tipo: filtro.tipo, cidade: filtro.cidade, bairro: filtro.bairro });
      $("#imoveis").scrollIntoView({ behavior: "smooth" });
    };
    $("#b-inicio").onclick = function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); };
    $("#b-fav").onclick = function () { desenharFav(); $("#m-fav").hidden = false; document.body.style.overflow = "hidden"; };
    $("#b-menu").onclick = function () { $("#m-menu").hidden = false; document.body.style.overflow = "hidden"; };
    $$("[data-fechar-menu]").forEach(function (a) { a.onclick = function () { fechar($("#m-menu")); }; });
    $$("[data-abrir=privacidade]").forEach(function (a) {
      a.onclick = function (e) { e.preventDefault(); $("#m-menu").hidden = true; $("#m-privacidade").hidden = false; document.body.style.overflow = "hidden"; };
    });
    $$(".modal").forEach(function (m) {
      m.addEventListener("click", function (e) { if (e.target === m) fechar(m); });
      $$("[data-fechar]", m).forEach(function (b) { b.addEventListener("click", function () { fechar(m); }); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") $$(".modal").forEach(function (m) { if (!m.hidden) fechar(m); });
    });
    window.addEventListener("hashchange", lerHash);
    iniciarCookies();

    carregar().then(function () {
      preencherSelects(); desenhar(); capaFoto(); lerHash();
    });
  }
  iniciar();
})();
