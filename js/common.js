/* Gemeinsame Logik: Theme, Vollbild, kleine Helfer */
(function () {
  var THEME_KEY = "spielesammlung-theme";

  function applyTheme(t) { document.documentElement.dataset.theme = t; }
  var saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
  applyTheme(saved || (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

  window.SG = {
    $: function (sel) { return document.querySelector(sel); },
    $$: function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); },

    toggleTheme: function () {
      var t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(t);
      try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
      SG.updateThemeIcon();
    },
    updateThemeIcon: function () {
      var b = document.getElementById("btn-theme");
      if (b) b.textContent = document.documentElement.dataset.theme === "dark" ? "☀️" : "🌙";
    },
    toggleFullscreen: function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen().catch(function () {});
    },

    /* Speicher-Helfer (JSON) */
    save: function (key, val) {
      try { localStorage.setItem("sg-" + key, JSON.stringify(val)); } catch (e) {}
    },
    load: function (key, def) {
      try {
        var v = localStorage.getItem("sg-" + key);
        return v === null ? def : JSON.parse(v);
      } catch (e) { return def; }
    },

    /* Segment-Buttons: Container mit .seg, Buttons mit data-value */
    seg: function (el, onChange) {
      el.addEventListener("click", function (e) {
        var b = e.target.closest("button");
        if (!b || !el.contains(b)) return;
        Array.prototype.forEach.call(el.children, function (c) { c.classList.remove("active"); });
        b.classList.add("active");
        if (onChange) onChange(b.dataset.value);
      });
    },
    segVal: function (el) {
      var a = el.querySelector(".active");
      return a ? a.dataset.value : null;
    },
    segSet: function (el, v) {
      Array.prototype.forEach.call(el.children, function (c) {
        c.classList.toggle("active", c.dataset.value == v);
      });
    },

    open: function (id) { document.getElementById(id).classList.add("open"); },
    close: function (id) { document.getElementById(id).classList.remove("open"); },

    /* mm:ss */
    fmtTime: function (s) {
      s = Math.max(0, Math.floor(s));
      var m = Math.floor(s / 60);
      return m + ":" + String(s % 60).padStart(2, "0");
    },
    shuffle: function (arr) {
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
      }
      return arr;
    }
  };

  document.addEventListener("DOMContentLoaded", function () {
    var t = document.getElementById("btn-theme");
    if (t) t.addEventListener("click", SG.toggleTheme);
    var f = document.getElementById("btn-fs");
    if (f) f.addEventListener("click", SG.toggleFullscreen);
    SG.updateThemeIcon();
    /* Overlays per Klick auf den Hintergrund schließen */
    SG.$$(".overlay[data-dismiss]").forEach(function (ov) {
      ov.addEventListener("click", function (e) { if (e.target === ov) ov.classList.remove("open"); });
    });
  });
})();
