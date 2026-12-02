/* Formularios de la web de Verónica Salamanca.
 * Envío con Web3Forms: cada formulario llega al correo de Vero.
 * Fuera de veronicasalamanca.com (vista previa) no se envía nada: solo se muestra el siguiente paso. */
(function () {
  "use strict";
  var LIVE = /(^|\.)veronicasalamanca\.com$/.test(location.hostname);
  var WA = "https://wa.me/34655355826";

  /* MailerLite (cuenta de Vero): cada envío se guarda también allí y dispara su email automático */
  var ML = "https://assets.mailerlite.com/jsonp/2839061/forms/";
  var ML_FORMS = { compras: "205684910581614199", audio: "205687679568839822", avisos: "205687883410966032" };
  var CATALOG = {
    "vivelo-15": ["Vívelo por dentro", "15 €"],
    "vivelo-35": ["Vívelo por dentro, pase VIP", "35 €"],
    "calendario": ["Calendario de Adviento", "11 €"],
    "mentoria-mes": ["Mentoría Equilíbrate, pago mensual", "300 € (primer mes)"],
    "mentoria-unico": ["Mentoría Equilíbrate, pago único", "1.100 €"],
    "sesion": ["Sesión 1 a 1 con Verónica", "150 €"],
    "reiki": ["Sesión de reiki con Estefanía", "40 €"],
    "agenda-envio": ["Agenda Equilíbrate 2027 con envío", "52 € (45 € + 7 € de envío)"],
    "agenda-recogida": ["Agenda Equilíbrate 2027, recogida en Madrid", "45 €"]
  };
  function toMailerLite(form, data) {
    var kind = form.getAttribute("data-ml");
    if (!kind || !ML_FORMS[kind]) return;
    var key = form.getAttribute("data-product");
    var c = form.querySelector("input[name=opcion]:checked");
    if (c) key = c.value;
    var item = CATALOG[key];
    var fd = new FormData();
    fd.append("fields[email]", data.get("email") || "");
    fd.append("fields[name]", data.get("nombre") || "");
    fd.append("fields[whatsapp]", data.get("whatsapp") || "");
    fd.append("fields[novedades]", data.get("acepta_comunicaciones") ? "sí" : "no");
    if (kind !== "audio") fd.append("fields[producto]", item ? item[0] : (data.get("producto") || ""));
    if (kind === "compras") fd.append("fields[importe]", item ? item[1] : "");
    fd.append("ml-submit", "1");
    fd.append("anticsrf", "true");
    try { fetch(ML + ML_FORMS[kind] + "/subscribe", { method: "POST", body: fd, mode: "no-cors", keepalive: true }); } catch (e) {}
  }

  function setMsg(form, text, kind) {
    var box = form.querySelector(".form-msg");
    if (!box) return;
    box.className = "form-msg" + (kind ? " " + kind : "");
    box.innerHTML = text;
  }

  function next(form, data) {
    try { sessionStorage.setItem("vs-email", (data.get("email") || "").toString()); } catch (e) {}
    var url = form.getAttribute("data-next");
    var key = form.getAttribute("data-product");
    var choice = form.querySelector("input[name=opcion]:checked");
    if (choice) key = choice.value;
    var first = (data.get("nombre") || "").toString().trim().split(/\s+/)[0];
    var q = "?p=" + encodeURIComponent(key) + "&n=" + encodeURIComponent(first) + (LIVE ? "" : "&preview=1");
    location.href = url + q;
  }

  /* Evento para el píxel de Meta (solo si la persona aceptó las cookies) */
  var VALUES = { "vivelo-15": 15, "vivelo-35": 35, "calendario": 11, "mentoria-mes": 300, "mentoria-unico": 1100, "sesion": 150, "reiki": 40, "agenda-envio": 52, "agenda-recogida": 45 };
  function track(form) {
    if (typeof window.fbq !== "function") return;
    var key = form.getAttribute("data-product");
    var c = form.querySelector("input[name=opcion]:checked");
    if (c) key = c.value;
    if (form.getAttribute("data-next")) window.fbq("track", "InitiateCheckout", { content_name: key, value: VALUES[key] || 0, currency: "EUR" });
    else window.fbq("track", "Lead", { content_name: (form.querySelector("input[name=producto]") || {}).value || "formulario" });
  }

  function done(form, data) {
    track(form);
    if (form.getAttribute("data-next")) return next(form, data);
    var ok = form.getAttribute("data-ok") || "¡Recibido! Te escribo muy pronto.";
    setMsg(form, ok + (LIVE ? "" : " <em>(Vista previa: no se ha enviado nada.)</em>"), "ok");
    var reveal = document.getElementById(form.getAttribute("data-reveal") || "");
    if (reveal) reveal.hidden = false;
    form.querySelectorAll("input, select, textarea, button").forEach(function (el) { el.disabled = true; });
  }

  document.querySelectorAll("form[data-web3]").forEach(function (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        setMsg(form, "Revisa los campos marcados, por favor.", "error");
        return;
      }
      var btn = form.querySelector("button[type=submit]");
      var label = btn ? btn.textContent : "";
      var data = new FormData(form);
      var choice = form.querySelector("input[name=opcion]:checked");
      if (choice) data.set("opcion_elegida", choice.getAttribute("data-label") || choice.value);
      if (!LIVE) { done(form, data); return; }
      if (btn) { btn.disabled = true; btn.textContent = "Enviando…"; }
      setMsg(form, "", "");
      toMailerLite(form, data);
      fetch("https://api.web3forms.com/submit", { method: "POST", body: data, headers: { Accept: "application/json" } })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok && j.success, j: j }; }); })
        .then(function (res) {
          if (!res.ok) throw new Error("envio");
          done(form, data);
        })
        .catch(function () {
          if (btn) { btn.disabled = false; btn.textContent = label; }
          setMsg(form, 'No se ha podido enviar. Escríbeme por <a href="' + WA + '">WhatsApp al 655 355 826</a> y lo vemos.', "error");
        });
    });
  });

  /* Campos que solo se piden con una opción concreta (dirección de envío de la agenda) */
  document.querySelectorAll("[data-show-for]").forEach(function (field) {
    var form = field.closest("form");
    var input = field.querySelector("input, textarea, select");
    var sync = function () {
      var c = form.querySelector("input[name=opcion]:checked");
      var on = c && c.value === field.getAttribute("data-show-for");
      field.hidden = !on;
      if (input) input.required = !!on;
    };
    form.querySelectorAll("input[name=opcion]").forEach(function (r) { r.addEventListener("change", sync); });
    sync();
  });

  /* Bloques que solo se muestran en unas fechas (venta de la mentoría) */
  var now = new Date();
  document.querySelectorAll("[data-open-from]").forEach(function (el) {
    var from = new Date(el.getAttribute("data-open-from"));
    var to = new Date(el.getAttribute("data-open-to"));
    var open = now >= from && now <= to;
    if (new URLSearchParams(location.search).get("venta") === "abierta") open = true;
    el.querySelectorAll("[data-when=open]").forEach(function (x) { x.hidden = !open; });
    el.querySelectorAll("[data-when=closed]").forEach(function (x) { x.hidden = open; });
  });

  /* Botones de copiar */
  document.querySelectorAll("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var text = b.getAttribute("data-copy");
      var done = function () { var t = b.textContent; b.textContent = "Copiado"; setTimeout(function () { b.textContent = t; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () {});
    });
  });
})();
