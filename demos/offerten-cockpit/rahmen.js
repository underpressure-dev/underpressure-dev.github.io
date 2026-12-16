/* Rahmen der Demoseite: Tabs, Zurücksetzen, Hell und Dunkel. */
(function () {
  'use strict';
  var UP = window.UP, app = document.getElementById('app');
  UP.initTheme(app);
  document.getElementById('aktionen').appendChild(UP.themeButton(app, 'p-theme'));
  UP.init(function () {
    ["demo-offerten-cockpit-v1"].forEach(function (k) { try { window.localStorage.removeItem(k); } catch (e) { /* ohne Speicher */ } });
    window.location.href = window.location.pathname;
  });
})();
