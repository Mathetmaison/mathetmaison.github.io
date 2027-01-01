"use strict";
// Figure GeoGebra d'une question : reçoit la figure de départ, renvoie ce que l'élève a construit.
(() => {
  const dire = (type, x) => parent.postMessage({ggb: type, ...x}, "*"); let D = null, api = null, depart = new Set(), tempo = 0, seq = 0;
  const charger = () => new Promise((ok, non) => { const s = document.createElement("script"); s.src = "https://www.geogebra.org/apps/deployggb.js"; s.onload = ok; s.onerror = non; document.head.append(s) });
  function etat() {
    const noms = api.getAllObjectNames(), R = {pts: {}, nouv: [], lignes: [], xml: ""}, rep = (D.attendu.droite || D.attendu.segment || []);
    for (const n of [...noms]) {
      if (/^zz/.test(n)) continue; const t = api.getObjectType(n);
      if (t === "point") { const p = [api.getXcoord(n), api.getYcoord(n)]; if (!p.every(Number.isFinite)) continue; R.pts[n] = p.map(v => Math.round(v * 1000) / 1000); if (!depart.has(n)) R.nouv.push(n) }
      else if ((t === "line" || t === "segment" || t === "ray") && !depart.has(n)) {
        const L = {t, d: [], p: null};
        rep.forEach(q => { api.evalCommand(`zzd=Distance((${q[0]},${q[1]}),${n})`); L.d.push(api.getValue("zzd")); api.deleteObject("zzd") });
        try { const c = api.getCommandString(n, false), m = /[\[(]\s*([^,\[\]()]+)\s*,\s*([^,\[\]()]+)\s*[\])]/.exec(c); if (m) { const a = m[1].trim(), b = m[2].trim(); if (api.exists(a) && api.exists(b) && api.getObjectType(a) === "point" && api.getObjectType(b) === "point") L.p = [a, b].map(k => [api.getXcoord(k), api.getYcoord(k)]) } } catch (e) { }
        R.lignes.push(L);
      }
    }
    R.depart = [...depart]; try { R.xml = api.getXML() } catch (e) { }
    return R;
  }
  let occupe = false;
  const change = n => { if (/^zz/.test(n) || (occupe && n == null)) return; clearTimeout(tempo); tempo = setTimeout(() => { occupe = true; try { dire("etat", {id: D.id, etat: etat()}) } finally { setTimeout(() => occupe = false, 0) } }, 150) };
  function monter(d) {
    D = d; const n = ++seq, w = innerWidth, h = innerHeight; document.getElementById("mot").hidden = true;
    const boite = document.createElement("div"); boite.id = "g" + n; document.getElementById("fig").replaceChildren(boite);
    const [x0, x1, y0, y1] = d.vue;
    new GGBApplet({
      id: "app" + n, appName: "classic", perspective: "G", width: w, height: h, language: "fr", showMenuBar: false, showAlgebraInput: false, showToolBar: d.outils.length > 1, customToolBar: d.outils.join(" | "),
      showToolBarHelp: false, showResetIcon: false, enableLabelDrags: false, enableShiftDragZoom: false, enableRightClick: false, showZoomButtons: false, showFullscreenButton: false, errorDialogsActive: false, useBrowserForJS: false, allowStyleBar: false, preventFocus: true, borderColor: "#ffffff",
      appletOnLoad(a) {
        api = a || window["app" + n]; const essai = f => { try { f() } catch (e) { } };
        essai(() => api.setPerspective("G"));
        if (d.etat && d.etat.xml) essai(() => api.setXML(d.etat.xml)); else d.init.forEach(c => api.evalCommand(c));
        // les objets de départ : ceux de l'énoncé, et les côtés créés par un polygone
        depart = new Set(d.etat && d.etat.depart ? d.etat.depart : api.getAllObjectNames());
        depart.forEach(k => { const mob = (d.mobiles || []).includes(k); essai(() => api.setFixed(k, !mob, mob || api.getObjectType(k) === "point")); if (api.getObjectType(k) === "point") { essai(() => api.setColor(k, ...(mob ? [179, 38, 30] : [28, 44, 102]))); essai(() => api.setPointSize(k, mob ? 6 : 4)); essai(() => api.setLabelVisible(k, true)) } else { essai(() => api.setColor(k, 28, 44, 102)); essai(() => api.setLabelVisible(k, false)) } });
        essai(() => api.setAxesVisible(!!d.axes, !!d.axes)); essai(() => api.setGridVisible(true));
        // même échelle sur les deux axes
        const cadrer = (w, h) => { const hv = h - (d.outils.length > 1 ? 54 : 0), u = Math.min(w / (x1 - x0), hv / (y1 - y0)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, lx = w / u / 2, ly = hv / u / 2; essai(() => api.setCoordSystem(cx - lx, cx + lx, cy - ly, cy + ly)) };
        cadrer(w, h); ajuster = () => { if (n !== seq) return; essai(() => api.setSize(innerWidth, innerHeight)); cadrer(innerWidth, innerHeight) };
        if (innerWidth !== w || innerHeight !== h) ajuster();
        essai(() => api.setPointCapture(1, 1));
        if (d.outils.length > 1) essai(() => api.setMode(+d.outils[0]));
        ["registerAddListener", "registerUpdateListener", "registerRemoveListener", "registerClearListener"].forEach(f => essai(() => api[f](change)));
        dire("pret", {id: d.id});
      }
    }, true).inject(boite.id);
  }
  // téléphone ou tablette que l'on tourne : la figure reprend toute la place
  let ajuster = null, tTour = 0; addEventListener("resize", () => { clearTimeout(tTour); tTour = setTimeout(() => ajuster && ajuster(), 200) });
  let pret = null;
  addEventListener("message", e => {
    if (e.source !== parent || !e.data || !e.data.figure) return;
    pret = pret || charger(); pret.then(() => monter(e.data.figure)).catch(() => { pret = null; dire("panne", {id: e.data.figure.id}) });
  });
  dire("ici");
})();
