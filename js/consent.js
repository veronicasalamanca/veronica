/* Píxel de Meta con consentimiento previo (LSSI art. 22.2 y guía de cookies de la AEPD).
 * El píxel solo se carga si la persona pulsa "Aceptar". El ID está en <meta name="vs-pixel">. */
(function () {
  "use strict";
  var meta = document.querySelector('meta[name="vs-pixel"]');
  var ID = meta && meta.content;
  if (!ID) return;
  var KEY = "vs-cookies";
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function put(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadPixel() {
    if (window.fbq) return;
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", ID);
    window.fbq("track", "PageView");
    var vc = document.body.getAttribute("data-view");
    if (vc) window.fbq("track", "ViewContent", { content_name: vc });
  }

  function banner() {
    var box = document.createElement("div");
    box.className = "consent";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Aviso de cookies");
    box.innerHTML = '<p>Usamos cookies de Meta para medir nuestros anuncios y mostrar los más útiles. Solo se activan si aceptas. <a href="' + (document.querySelector('a[href$="cookies/"]') || { getAttribute: function () { return "/cookies/"; } }).getAttribute("href") + '">Más información</a></p><div class="consent-actions"><button class="btn" type="button" data-c="no">Rechazar</button><button class="btn btn--primary" type="button" data-c="yes">Aceptar</button></div>';
    box.addEventListener("click", function (ev) {
      var c = ev.target.getAttribute("data-c");
      if (!c) return;
      put(c);
      box.remove();
      if (c === "yes") loadPixel();
    });
    document.body.appendChild(box);
  }

  var state = get();
  if (state === "yes") loadPixel();
  else if (state !== "no") banner();

  document.querySelectorAll("[data-consent-reset]").forEach(function (b) {
    b.addEventListener("click", function () { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); });
  });
})();
