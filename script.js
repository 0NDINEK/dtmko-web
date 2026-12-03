// Přepínač vzhledu (světlý / tmavý) a nabídka na telefonu. Bez knihoven, bez sledování.
(function () {
  var root = document.documentElement;

  function uloz(hodnota) { try { localStorage.setItem("dtmko-vzhled", hodnota); } catch (e) {} }
  function nacti() { try { return localStorage.getItem("dtmko-vzhled"); } catch (e) { return null; } }

  var ulozeny = nacti();
  if (ulozeny === "light" || ulozeny === "dark") root.setAttribute("data-theme", ulozeny);

  var tlacitko = document.getElementById("theme");
  if (tlacitko) {
    tlacitko.addEventListener("click", function () {
      var ted = root.getAttribute("data-theme") ||
        (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      var dalsi = ted === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", dalsi);
      uloz(dalsi);
    });
  }

  var menuTlacitko = document.getElementById("menu-btn");
  var nabidka = document.getElementById("nav");
  if (menuTlacitko && nabidka) {
    menuTlacitko.addEventListener("click", function () {
      var otevrena = nabidka.classList.toggle("open");
      menuTlacitko.setAttribute("aria-expanded", String(otevrena));
    });
    nabidka.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nabidka.classList.remove("open");
        menuTlacitko.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Ukázkové okno programu: přepínání záložek ZPS a Weby DTM (jen ukázka, žádné cizí stránky se nenačítají).
  var okno = document.getElementById("ukazka");
  if (okno) {
    var stavOkna = document.getElementById("app-stav");
    var nazev = document.getElementById("web-nazev");
    var popis = document.getElementById("web-popis");
    var vychoziPopis = popis.textContent;
    var otevreny = "";

    function vypisStav(pohled) {
      stavOkna.textContent = pohled === "weby" && otevreny ? otevreny + ": otevřeno v záložce Weby DTM." : "Připraveno";
    }

    function ukazWeb(tlacitkoWebu) {
      otevreny = tlacitkoWebu ? tlacitkoWebu.getAttribute("data-web") : "";
      okno.querySelectorAll("[data-web]").forEach(function (b) { b.classList.toggle("on", b === tlacitkoWebu); });
      okno.querySelectorAll("[data-akce]").forEach(function (b) { b.disabled = !tlacitkoWebu; });
      nazev.textContent = otevreny || "Weby DTM";
      popis.textContent = tlacitkoWebu ? tlacitkoWebu.getAttribute("data-popis") + ". V programu se stránka otevře přímo tady." : vychoziPopis;
      vypisStav("weby");
    }

    okno.addEventListener("click", function (e) {
      var t = e.target.closest("button");
      if (!t) return;
      var pohled = t.getAttribute("data-view");
      if (pohled) {
        okno.querySelectorAll("[data-view]").forEach(function (b) {
          b.classList.toggle("on", b === t);
          b.setAttribute("aria-pressed", String(b === t));
        });
        okno.querySelectorAll("[data-pohled]").forEach(function (v) { v.classList.toggle("off", v.getAttribute("data-pohled") !== pohled); });
        vypisStav(pohled);
      } else if (t.hasAttribute("data-web")) {
        ukazWeb(t);
      } else if (t.getAttribute("data-akce") === "zavrit") {
        ukazWeb(null);
      }
    });
  }
})();
