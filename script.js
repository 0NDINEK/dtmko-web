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

  // Ukázkový Katalog objektů ZPS: skutečné názvy z katalogu programu (katalog.js). Hvězdičky a výběr platí jen v ukázce.
  var kat = document.getElementById("katalog");
  var katTlacitka = okno ? [].slice.call(okno.querySelectorAll("[data-katalog]")) : [];
  var otevrel = katTlacitka[0];
  if (kat && katTlacitka.length && window.KATALOG_ZPS) {
    var seznam = document.getElementById("kat-seznam");
    var hledat = document.getElementById("kat-hledat");
    var napovedaKat = document.getElementById("kat-napoveda");
    var polozky = window.KATALOG_ZPS.map(function (p) { return { druh: p[0], nazev: p[1], skupina: p[2], poradi: p[3] || 0 }; });
    var oblibene = polozky.filter(function (p) { return p.poradi; }).sort(function (a, b) { return a.poradi - b.poradi; });
    var posledni = [];
    var karta = "oblibene";
    var vybrany = null;
    var ZNAKY = { l: "╱", b: "●", p: "▦" };

    function bezDiakritiky(t) { return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }

    function prvek(znacka, trida, text) {
      var e = document.createElement(znacka);
      if (trida) e.className = trida;
      if (text !== undefined) e.textContent = text;
      return e;
    }

    function polozkyKarty() {
      var out;
      if (karta === "oblibene") out = oblibene.concat(posledni.filter(function (p) { return oblibene.indexOf(p) < 0; }));
      else if (karta === "linie") out = polozky.filter(function (p) { return p.druh === "l"; });
      else if (karta === "znacky") out = polozky.filter(function (p) { return p.druh === "b"; });
      else if (karta === "plochy") out = polozky.filter(function (p) { return p.druh === "p"; });
      else out = polozky;
      var t = bezDiakritiky(hledat.value.trim());
      return t ? out.filter(function (p) { return bezDiakritiky(p.nazev + " " + p.skupina).indexOf(t) >= 0; }) : out;
    }

    function vykresli() {
      var posun = seznam.scrollTop;
      seznam.textContent = "";
      var out = polozkyKarty();
      out.forEach(function (p) {
        var li = prvek("li", p === vybrany ? "on" : "");
        var hv = prvek("button", "hv", oblibene.indexOf(p) >= 0 ? "★" : "☆");
        hv.type = "button";
        hv.setAttribute("aria-label", (oblibene.indexOf(p) >= 0 ? "Odebrat z oblíbených: " : "Přidat do oblíbených: ") + p.nazev);
        hv.addEventListener("click", function (e) {
          e.stopPropagation();
          var i = oblibene.indexOf(p);
          if (i >= 0) oblibene.splice(i, 1); else oblibene.push(p);
          vykresli();
        });
        var pol = prvek("button", "pol");
        pol.type = "button";
        pol.title = p.nazev + " · " + p.skupina;
        pol.appendChild(prvek("span", "z", ZNAKY[p.druh]));
        pol.appendChild(prvek("span", "n", p.nazev));
        pol.appendChild(prvek("span", "s", p.skupina));
        pol.addEventListener("click", function (e) {
          e.stopPropagation();
          vybrany = p;
          posledni = [p].concat(posledni.filter(function (q) { return q !== p; })).slice(0, 8);
          zavri();
          document.getElementById("app-stav").textContent = "Kreslíte: " + p.nazev;
          if (otevrel) otevrel.focus();
        });
        li.appendChild(hv);
        li.appendChild(pol);
        seznam.appendChild(li);
      });
      if (!out.length) seznam.appendChild(prvek("li", "nic", "Nic neodpovídá hledání."));
      seznam.scrollTop = posun;
    }

    function prepniKartu(k) {
      karta = k;
      kat.querySelectorAll("[data-karta]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-karta") === k); });
      napovedaKat.textContent = k === "plochy"
        ? "Plocha se do JVF zapisuje jako hraniční linie a definiční bod. Tady se vybírá definiční bod."
        : k === "oblibene"
          ? "Oblíbené typy a naposledy použité. Hvězdičkou si je přidáte nebo odeberete."
          : "Klik na ☆ přidá typ mezi oblíbené (karta ★), klik na název ho vybere.";
      seznam.scrollTop = 0;
      vykresli();
    }

    function zavri() {
      kat.hidden = true;
      katTlacitka.forEach(function (b) { b.classList.remove("on"); b.setAttribute("aria-expanded", "false"); });
    }

    katTlacitka.forEach(function (b) {
      b.addEventListener("click", function () {
        if (!kat.hidden) { zavri(); return; }
        otevrel = b;
        kat.hidden = false;
        b.classList.add("on");
        b.setAttribute("aria-expanded", "true");
        hledat.value = "";
        prepniKartu(karta);
      });
    });
    kat.querySelectorAll("[data-karta]").forEach(function (b) {
      b.addEventListener("click", function () { prepniKartu(b.getAttribute("data-karta")); });
    });
    hledat.addEventListener("input", function () { seznam.scrollTop = 0; vykresli(); });
    // zavření klávesou Esc, klikem mimo okno katalogu nebo přepnutím záložky
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !kat.hidden) { zavri(); if (otevrel) otevrel.focus(); } });
    document.addEventListener("click", function (e) {
      if (kat.hidden) return;
      var cesta = e.composedPath ? e.composedPath() : [];
      if (cesta.indexOf(kat) < 0 && !katTlacitka.some(function (b) { return cesta.indexOf(b) >= 0; })) zavri();
    });
  }

  // Přepínač vzhledu tlačítek (Jen tlačítka / RIBBON) a karty a nástroje RIBBON menu v ukázkovém okně.
  if (okno) {
    var prepinac = document.querySelector(".vz-prep");
    if (prepinac) {
      prepinac.addEventListener("click", function (e) {
        var t = e.target.closest("button[data-rezim]");
        if (!t) return;
        okno.setAttribute("data-vzhled", t.getAttribute("data-rezim"));
        prepinac.querySelectorAll("button").forEach(function (b) {
          b.classList.toggle("on", b === t);
          b.setAttribute("aria-checked", String(b === t));
        });
      });
    }
    okno.addEventListener("click", function (e) {
      var karta = e.target.closest("[data-rtab]");
      if (karta) {
        var klic = karta.getAttribute("data-rtab");
        okno.querySelectorAll("[data-rtab]").forEach(function (b) {
          b.classList.toggle("on", b === karta);
          b.setAttribute("aria-selected", String(b === karta));
        });
        okno.querySelectorAll("[data-rpanel]").forEach(function (p) { p.classList.toggle("off", p.getAttribute("data-rpanel") !== klic); });
        return;
      }
      var nastroj = e.target.closest("[data-nastroj]");
      if (nastroj) {
        var zapnuty = nastroj.classList.contains("on");
        okno.querySelectorAll("[data-nastroj].on").forEach(function (b) { b.classList.remove("on"); });
        if (!zapnuty) nastroj.classList.add("on");
        document.getElementById("app-stav").textContent = zapnuty ? "Připraveno" : "Nástroj: " + nastroj.getAttribute("data-nastroj");
      }
    });
  }

  // Ukázkové okno na stránce CAD: přepínání mezi výkresem a modelem terénu.
  var cadOkno = document.getElementById("ukazka-cad");
  if (cadOkno) {
    cadOkno.addEventListener("click", function (e) {
      var t = e.target.closest("button[data-cad]");
      if (!t) return;
      var klic = t.getAttribute("data-cad");
      cadOkno.querySelectorAll("button[data-cad]").forEach(function (b) {
        b.classList.toggle("on", b === t);
        b.setAttribute("aria-pressed", String(b === t));
      });
      cadOkno.querySelectorAll("[data-cadpohled]").forEach(function (v) { v.classList.toggle("off", v.getAttribute("data-cadpohled") !== klic); });
    });
  }
})();
