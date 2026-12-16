/* ============================================================
   CENTRALE — application
   ============================================================ */

"use strict";

/* ---------- hash djb2 (doit matcher secours.html et le script Python) ---------- */
function h(s) {
  let x = 5381;
  for (const c of s) x = ((x * 33) ^ c.codePointAt(0)) >>> 0;
  return x.toString(16);
}

/* ---------- PRNG déterministe pour les logs ---------- */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ============================================================
   EMPREINTES SVG stylisées
   ============================================================ */
function fpSvg(type, opts = {}) {
  const W = 96, H = 120, cx = 48, cy = 62;
  let ridges = "";

  if (type === "verticilles") {
    for (let r = 6; r <= 44; r += 6.5)
      ridges += `<circle class="ridge" cx="${cx}" cy="${cy}" r="${r}"/>`;
  } else if (type === "arche") {
    for (let i = 0; i < 7; i++) {
      const inset = i * 4, top = 108 - i * 13;
      ridges += `<path class="ridge" d="M ${8 + inset},110 Q ${cx},${top} ${88 - inset},110"/>`;
    }
  } else if (type === "spirale") {
    let d = "", pts = [];
    for (let t = 0; t < Math.PI * 9; t += 0.15) {
      const r = 1.6 * t;
      pts.push(`${(cx + r * Math.cos(t)).toFixed(1)},${(cy + r * Math.sin(t) * 1.15).toFixed(1)}`);
    }
    d = "M " + pts.join(" L ");
    ridges = `<path class="ridge" d="${d}"/>`;
  } else { /* boucle / boucle-cicatrice */
    for (let i = 1; i <= 7; i++) {
      const rx = 6 + i * 5.2, ry = 9 + i * 6.5;
      ridges += `<ellipse class="ridge" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"
        transform="rotate(24 ${cx} ${cy})"/>`;
    }
    // le "delta" de la boucle, en bas à gauche
    ridges += `<path class="ridge" d="M 6,112 Q 22,96 34,104"/>
               <path class="ridge" d="M 4,102 Q 20,86 30,92"/>`;
  }

  const scar = (type === "boucle-cicatrice")
    ? `<line class="scar" x1="18" y1="34" x2="86" y2="96"/>`
    : "";

  // Variante "relevé partiel" (le scellé 114) : on ne montre qu'un morceau déchiré,
  // cadré pour que l'amorce de la cicatrice reste visible au bord.
  let clip = "", bord = "";
  if (opts.partiel) {
    clip = `<clipPath id="dechire"><polygon points="30,4 92,4 92,116 42,116 30,78 38,46"/></clipPath>`;
    bord = `<polygon points="30,4 92,4 92,116 42,116 30,78 38,46" fill="none"
             stroke="#8a2f3b" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  }

  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
    ${clip}
    <rect class="cadre-fp" x="1" y="1" width="${W - 2}" height="${H - 2}" rx="4"/>
    <g ${opts.partiel ? 'clip-path="url(#dechire)"' : ""}>${ridges}${scar}</g>
    ${bord}
    <text class="legende" x="${cx}" y="${H - 6}" text-anchor="middle">${opts.legende || ""}</text>
  </svg>`;
}

/* ============================================================
   ÉCRAN DE VERROUILLAGE — schéma sur la carte
   ============================================================ */
const lockEl = document.getElementById("lock");
const dashEl = document.getElementById("dash");

function initLock() {
  const box = document.getElementById("patternBox");
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 400 400");

  // l'Hexagone — sommets : Dunkerque, Alsace, Côte d'Azur, Roussillon, Pays basque, Bretagne
  const france = document.createElementNS(NS, "path");
  france.setAttribute("class", "france");
  france.setAttribute("d", "M215,32 L366,112 L352,320 L198,376 L66,338 L28,142 Z");
  svg.appendChild(france);

  const trace = document.createElementNS(NS, "polyline");
  trace.setAttribute("class", "trace");
  svg.appendChild(trace);

  const points = [];
  CONFIG.villes.forEach((v, i) => {
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("class", "ville-point");
    c.setAttribute("cx", v.x); c.setAttribute("cy", v.y); c.setAttribute("r", 11);
    svg.appendChild(c);
    points.push({ i: i + 1, x: v.x, y: v.y, el: c });
  });

  box.appendChild(svg);

  let seq = [], drawing = false;
  const HIT = 18;

  function svgPos(ev) {
    const r = svg.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * 400 / r.width, y: (ev.clientY - r.top) * 400 / r.height };
  }
  function near(p) {
    return points.find(pt => !seq.includes(pt) && Math.hypot(pt.x - p.x, pt.y - p.y) < HIT);
  }
  function redraw(cur) {
    const pts = seq.map(p => `${p.x},${p.y}`);
    if (cur) pts.push(`${cur.x},${cur.y}`);
    trace.setAttribute("points", pts.join(" "));
  }
  function reset() {
    seq.forEach(p => p.el.classList.remove("on"));
    seq = []; redraw();
  }

  box.addEventListener("pointerdown", ev => {
    ev.preventDefault();
    box.setPointerCapture(ev.pointerId);
    reset(); drawing = true;
    const p = near(svgPos(ev));
    if (p) { seq.push(p); p.el.classList.add("on"); redraw(); }
  });
  box.addEventListener("pointermove", ev => {
    if (!drawing) return;
    const pos = svgPos(ev);
    const p = near(pos);
    if (p) { seq.push(p); p.el.classList.add("on"); }
    redraw(pos);
  });
  box.addEventListener("pointerup", () => {
    if (!drawing) return;
    drawing = false; redraw();
    const msg = document.getElementById("lockMsg");
    if (seq.length < 3) { reset(); return; }
    const code = seq.map(p => p.i).join("");
    if (h(code) === CONFIG.schemaHash) {
      msg.className = "ok";
      msg.textContent = "ACCÈS AUTORISÉ — BIENVENUE, ENQUÊTRICE";
      sessionStorage.setItem("centrale-auth", "1");
      setTimeout(ouvrirDash, 900);
    } else {
      msg.className = "err";
      msg.textContent = "ACCÈS REFUSÉ — TENTATIVE ENREGISTRÉE";
      box.classList.add("shake");
      setTimeout(() => { box.classList.remove("shake"); reset(); msg.textContent = ""; }, 800);
    }
  });
}

/* ============================================================
   TABLEAU DE BORD
   ============================================================ */
function ouvrirDash() {
  lockEl.classList.add("hidden");
  dashEl.classList.remove("hidden");
  montrerModule("avis");
}

function montrerModule(id) {
  document.querySelectorAll("section.module").forEach(s => s.classList.toggle("actif", s.id === "mod-" + id));
  document.querySelectorAll("nav.modules button").forEach(b => b.classList.toggle("actif", b.dataset.mod === id));
}

document.querySelectorAll("nav.modules button").forEach(b =>
  b.addEventListener("click", () => montrerModule(b.dataset.mod)));

/* ---------- module FICHES ---------- */
function niveau2() { return sessionStorage.getItem("centrale-ordonnance") === "1"; }

function initFiches() {
  const cont = document.getElementById("listeFiches");
  cont.innerHTML = "";
  const nomEmpreinte = {
    "verticilles": "verticilles", "arche": "arche", "spirale": "spirale",
    "boucle": "boucle — sans particularité", "boucle-cicatrice": "boucle — cicatrice",
  };
  const ok = niveau2();
  CONFIG.profils.forEach(p => {
    const blocEmpreinte = ok
      ? `<div class="fp">${fpSvg(p.empreinte, { legende: nomEmpreinte[p.empreinte] })}</div>`
      : `<div class="fp verrou">🔒<br><span>CLASSIFIÉ<br>Ordonnance<br>du juge<br>requise</span></div>`;
    const ligneEmpreinte = ok
      ? `<div class="meta">Empreinte de référence : ${nomEmpreinte[p.empreinte]}</div>`
      : `<div class="meta">Empreinte de référence : <span style="color:var(--err)">CLASSIFIÉ (art. 9)</span></div>`;
    const div = document.createElement("div");
    div.className = "carte";
    div.innerHTML = `
      <h3>INDIVIDU « ${p.code} »<span class="tag">FICHÉ·E</span></h3>
      <div class="fiche">
        ${blocEmpreinte}
        <div>
          ${ligneEmpreinte}
          <div class="meta">Éléments retrouvés en perquisition :</div>
          <ul>${p.traits.map(t => `<li>${t}</li>`).join("")}</ul>
          <div class="note">${p.note}</div>
        </div>
      </div>`;
    cont.appendChild(div);
  });
}

document.getElementById("btnOrd").addEventListener("click", () => {
  const val = document.getElementById("ordInput").value.replace(/[^0-9]/g, "");
  const msg = document.getElementById("ordMsg");
  if (h(val) === CONFIG.ordonnanceHash) {
    sessionStorage.setItem("centrale-ordonnance", "1");
    document.getElementById("blocOrdonnance").classList.add("hidden");
    msg.className = "resultat visible";
    msg.textContent = "Ordonnance validée. Répertoire des empreintes déverrouillé.";
    initFiches();
  } else {
    msg.className = "resultat visible alerte";
    msg.textContent = "Numéro d'ordonnance invalide. Toute falsification de décision de justice est un crime.";
  }
});

/* ---------- module SÉCURITÉ INTÉRIEURE ---------- */
const SUJETS = [
  "Individu en peignoir", "Livreur de pizza", "Un chat (non immatriculé)",
  "Groupe de trois personnes bruyantes", "Individu portant un carton suspect",
  "Le voisin du 3e", "Personne âgée très déterminée", "Joggeur (allure incohérente)",
  "Individu avec un parapluie, sans pluie", "Deux pigeons en formation serrée",
  "Un homme accompagné d'un chien réticent", "Individu chantonnant du Céline Dion",
];
const ACTIONS = [
  "a traversé le champ de la caméra 2", "a sonné à trois portes différentes",
  "a vérifié son reflet dans l'interphone pendant 4 minutes",
  "a déposé puis repris le même sac à deux reprises", "a salué la caméra",
  "a fait demi-tour sans explication", "a photographié la boîte aux lettres",
  "s'est caché derrière un lampadaire manifestement trop fin",
  "a parlé seul avec conviction", "a compté ses pas à voix haute",
  "a tenté d'ouvrir une porte qui tire (en poussant)", "a applaudi sans raison apparente",
];
const SUITES = [
  "Aucune suite donnée.", "Classé sans suite.", "Agent dépêché : n'a rien vu.",
  "Rapport transmis, perdu, retrouvé, reperdu.", "Surveillance maintenue par principe.",
  "L'intéressé a présenté ses excuses.", "Le superviseur a haussé les épaules.",
];

function entreeLog(dateStr, timeStr) {
  const cle = h(`${dateStr}|${timeStr}`);
  if (CONFIG.logsReels[cle]) return { texte: `${timeStr} — ${CONFIG.logsReels[cle]}`, alerte: true };
  if (CONFIG.logsHoraires[timeStr]) return { texte: `${timeStr} — ${CONFIG.logsHoraires[timeStr]}`, alerte: false };

  const rnd = mulberry32(parseInt(cle, 16));
  if (rnd() < 0.22) return { texte: `${timeStr} — Aucune activité notable. RAS.`, alerte: false };
  const s = SUJETS[Math.floor(rnd() * SUJETS.length)];
  const a = ACTIONS[Math.floor(rnd() * ACTIONS.length)];
  const f = SUITES[Math.floor(rnd() * SUITES.length)];
  return { texte: `${timeStr} — ${s} ${a}. ${f}`, alerte: false };
}

document.getElementById("btnLog").addEventListener("click", () => {
  const d = document.getElementById("logDate").value;
  const t = document.getElementById("logHeure").value;
  const out = document.getElementById("logOut");
  if (!d || !t) {
    out.className = "resultat visible alerte";
    out.textContent = "Paramètres incomplets. Date ET heure requises.";
    return;
  }
  const e = entreeLog(d, t);
  out.className = "resultat visible" + (e.alerte ? " alerte" : "");
  out.textContent = `JOURNAL DE SURVEILLANCE — ${d}\n\n${e.texte}`;
});

/* ---------- module LABO ---------- */
document.getElementById("btnLabo").addEventListener("click", () => {
  const brut = document.getElementById("laboRef").value.replace(/[^0-9]/g, "");
  const out = document.getElementById("laboOut");
  if (!brut) {
    out.className = "resultat visible alerte";
    out.textContent = "Saisir une référence de scellé (chiffres uniquement).";
    return;
  }
  const reel = CONFIG.laboReels[h(brut)];
  const deco = CONFIG.laboDecors[brut];
  out.className = "resultat visible" + (reel ? " alerte" : "");
  out.textContent = reel || deco ||
    `SCELLÉ N°${brut} — Référence inconnue au laboratoire.\nVérifiez le numéro inscrit sur la pièce.`;
});

/* ---------- module AVIS DE RECHERCHE ---------- */
function initCompte() {
  const cible = new Date(CONFIG.deadline).getTime();
  const el = document.getElementById("compte");
  function tick() {
    const diff = cible - Date.now();
    if (diff <= 0) { el.textContent = "AFFAIRE CLASSÉE SANS SUITE"; return; }
    const hh = Math.floor(diff / 3600000), mm = Math.floor(diff / 60000) % 60, ss = Math.floor(diff / 1000) % 60;
    el.textContent = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
    setTimeout(tick, 1000);
  }
  tick();
}

/* ---------- démarrage ---------- */
document.getElementById("titre").textContent = CONFIG.titre;
document.getElementById("sousTitre").textContent = CONFIG.sousTitre;
document.querySelectorAll(".numDossier").forEach(e => e.textContent = CONFIG.dossier);

initLock();
initFiches();
initCompte();
if (niveau2()) document.getElementById("blocOrdonnance").classList.add("hidden");

if (sessionStorage.getItem("centrale-auth") === "1") ouvrirDash();

console.log("%cOn ne triche pas, Ariane. La Centrale voit tout.",
  "color:#3ef08c;font-size:14px;font-family:monospace");
