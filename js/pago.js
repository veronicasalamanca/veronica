/* Página de pago: rellena el producto elegido a partir de ?p= */
(function () {
  "use strict";
  var P = {
    "vivelo-15": { n: "Vívelo por dentro", i: "15 €", w: "Vívelo" },
    "vivelo-35": { n: "Vívelo por dentro, pase VIP", i: "35 €", w: "VIP" },
    "vivelo-vip-upgrade": { n: "Pase VIP (ampliación)", i: "20 €", w: "VIP" },
    "calendario": { n: "Calendario de Adviento", i: "11 €", w: "Calendario" },
    "mentoria-mes": { n: "Mentoría Equilíbrate, pago mensual", i: "300 € (primer mes)", w: "Mentoría" },
    "mentoria-unico": { n: "Mentoría Equilíbrate, pago único", i: "1.100 €", w: "Mentoría" },
    "sesion": { n: "Sesión 1 a 1 con Verónica", i: "150 €", w: "Sesión", cal: "vero" },
    "reiki": { n: "Sesión de reiki con Estefanía", i: "40 €", w: "Reiki", cal: "reiki" },
    "agenda-envio": { n: "Agenda Equilíbrate 2027 con envío", i: "52 € (45 € + 7 € de envío)", w: "Agenda" },
    "agenda-recogida": { n: "Agenda Equilíbrate 2027, recogida en Madrid", i: "45 €", w: "Agenda" }
  };
  var q = new URLSearchParams(location.search);
  var item = P[q.get("p")] || null;
  var name = (q.get("n") || "").slice(0, 40);
  function set(sel, txt) { document.querySelectorAll(sel).forEach(function (el) { el.textContent = txt; }); }
  if (item) {
    set("[data-f=producto]", item.n);
    set("[data-f=importe]", item.i);
    set("[data-f=concepto]", "Tu nombre completo + " + item.w);
    var wa = document.getElementById("wa-justificante");
    if (wa) wa.href = "https://wa.me/34655355826?text=" + encodeURIComponent("Hola Vero, soy " + (name || "…") + ". He hecho la transferencia de " + item.n + " (" + item.i + "). Te envío el justificante.");
    document.querySelectorAll("[data-cal]").forEach(function (el) { el.hidden = !item.cal; });
    var cal = document.getElementById("cal-link");
    if (cal && item.cal) {
      var url = cal.getAttribute("data-cal-" + item.cal);
      if (url) { cal.href = url; }
      else {
        cal.href = "https://wa.me/34655355826?text=" + encodeURIComponent("Hola, soy " + (name || "…") + ". Quiero reservar una sesión de reiki con Estefanía. ¿Qué días hay disponibles?");
        cal.textContent = "Elegir día por WhatsApp";
        set("[data-f=caltxt]", "Escríbenos por WhatsApp y te proponemos día y hora con Estefanía.");
      }
    }
  }
  if (name) set("[data-f=nombre]", ", " + name);
  /* Botones de tarjeta y Bizum: llevan al firmador de pagos con el producto elegido */
  var email = ""; try { email = sessionStorage.getItem("vs-email") || ""; } catch (e) {}
  document.querySelectorAll("[data-pay]").forEach(function (a) {
    if (!item) { a.hidden = true; return; }
    a.href = a.getAttribute("href").split("?")[0] + "?p=" + encodeURIComponent(q.get("p")) + "&m=" + a.getAttribute("data-pay") + "&n=" + encodeURIComponent(name) + "&e=" + encodeURIComponent(email);
  });
  var retry = document.getElementById("retry");
  if (retry && q.get("p")) retry.href = retry.getAttribute("href") + "?p=" + encodeURIComponent(q.get("p")) + "&n=" + encodeURIComponent(name);
  if (q.get("preview")) { var pv = document.getElementById("preview-note"); if (pv) pv.hidden = false; }
})();
