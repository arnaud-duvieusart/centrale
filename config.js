// ============================================================
//  CENTRALE — CONFIGURATION DU JEU
//  Tout se règle ici. Les secrets sont stockés en hash djb2 :
//  utilise le générateur en bas de secours.html pour les changer.
// ============================================================

const CONFIG = {

  // ---- Habillage ----
  titre: "CENTRALE NATIONALE DE SURVEILLANCE",
  sousTitre: "Cellule Affaires Matrimoniales",
  dossier: "2026-EVJ-114",

  // ---- Authentification : schéma sur la carte ----
  // Bon schéma : Brest → Paris → Strasbourg → Pau → Nice  (indices 4-2-3-7-9)
  schemaHash: "67b8efe",

  // ---- Ordonnance du juge (déverrouille le répertoire d'empreintes) ----
  // Code actuel : 111 (« cent onze », acrostiche de l'ordonnance imprimable)
  ordonnanceHash: "b866cf4",

  // Les 9 bornes de surveillance (cadre 400x400). Les noms ne sont PAS affichés :
  // les points sont placés à leur position géographique réelle dans l'Hexagone,
  // c'est à Ariane de reconnaître les villes de l'itinéraire.
  // NB : pas de ville dans les couloirs du tracé (Clermont, Marseille, Toulouse
  // sont géographiquement SUR les diagonales du Z — ne pas les réintroduire).
  villes: [
    { nom: "Le Havre",   x: 161, y: 88  },  // 1
    { nom: "Paris",      x: 216, y: 118 },  // 2
    { nom: "Strasbourg", x: 349, y: 128 },  // 3
    { nom: "Brest",      x: 56,  y: 143 },  // 4
    { nom: "Bordeaux",   x: 144, y: 272 },  // 5
    { nom: "Lyon",       x: 283, y: 240 },  // 6
    { nom: "Pau",        x: 142, y: 330 },  // 7
    { nom: "Lille",      x: 233, y: 54  },  // 8
    { nom: "Nice",       x: 332, y: 308 },  // 9
  ],

  // ---- Fiches confidentielles ----
  // empreinte : "boucle" | "boucle-cicatrice" | "verticilles" | "arche" | "spirale"
  // Les "traits" sont les éléments retrouvés en PERQUISITION : des objets identiques
  // sont plantés dans les affaires des suspects (voir imprimables.html, bloc briefing).
  profils: [
    {
      code: "ALPHA",
      empreinte: "verticilles",
      traits: [
        "Un canard en plastique retrouvé sur la table de nuit",
        "Historique de visionnage : Titanic, 12 fois",
      ],
      note: "Perquisition effectuée le 12/11. L'individu a réclamé un avocat, puis des chips.",
    },
    {
      code: "BRAVO",
      empreinte: "arche",
      traits: [
        "Une médaille gravée « Champion régional de pétanque 2011 »",
        "Réfrigérateur sans kiwis (allergie documentée au dossier médical)",
      ],
      note: "Perquisition effectuée le 12/11. L'individu conteste la taille mentionnée au dossier.",
    },
    {
      code: "CHARLIE",
      empreinte: "boucle-cicatrice",
      traits: [
        "Un sachet de graines de pétunias",
        "Une page d'horoscope découpée et annotée",
        "Aucune trace de café dans le logement",
      ],
      note: "Perquisition effectuée le 13/11. Surveillance renforcée recommandée.",
    },
    {
      code: "DELTA",
      empreinte: "boucle",
      traits: [
        "Un sachet de graines de pétunias",
        "Une page d'horoscope découpée et annotée",
        "Aucune trace de café dans le logement",
      ],
      note: "Perquisition effectuée le 13/11. Similarité troublante avec le domicile de CHARLIE.",
    },
    {
      code: "ECHO",
      empreinte: "spirale",
      traits: [
        "Sept paires de chaussettes de nuit",
        "Un carnet « je t'aime » traduit en 7 langues",
      ],
      note: "Perquisition effectuée le 14/11. A tenté de corrompre un agent avec un gâteau.",
    },
  ],

  // ---- Sécurité intérieure (logs) ----
  // L'ENTRÉE RÉELLE : clé = hash de "AAAA-MM-JJ|HH:MM" (format des champs date/heure).
  // Valeur actuelle : 2026-12-05 à 03:12 — à changer via le générateur de secours.html.
  logsReels: {
    "c73ed863":
      "⚠ ALERTE — Individu non identifié aperçu près du local technique. " +
      "A déposé un coffret métallique verrouillé en marmonnant des chiffres : « 2... 5... 8... 0 ». " +
      "Une empreinte a été relevée sur place et transmise au laboratoire — voir SCELLÉ N°114.",
  },

  // Entrées spéciales par HEURE (quelle que soit la date) — fausses pistes & easter eggs
  logsHoraires: {
    "11:43": "Plainte du voisin du 3e : quelqu'un aurait piétiné ses pétunias. Le voisin est « hors de lui ». Aucun suspect identifié.",
    "03:33": "Grésillement inexpliqué sur la borne 5. Le technicien refuse d'y retourner.",
    "12:00": "Pause déjeuner de l'équipe de surveillance. Aucune garantie de service entre 12h00 et 14h30.",
    "18:18": "Un pigeon s'est posé sur la caméra 2. Il fixe l'objectif. La situation est suivie de près.",
  },

  // ---- Laboratoire ----
  // Scellés sensibles (clé = hash de la référence, chiffres uniquement)
  laboReels: {
    // 089 — la feuille blanche
    "b866994":
      "SCELLÉ N°089 — Feuille A4 standard, apparemment vierge.\n" +
      "Analyse chimique : imprégnation d'ACIDE CITRIQUE (jus de citron).\n" +
      "Propriété : l'acide citrique s'oxyde et BRUNIT SOUS L'EFFET DE LA CHALEUR.\n" +
      "Recommandation technique : exposer la pièce à une source de chaleur douce " +
      "(sèche-cheveux, radiateur, plaque tiède). NE PAS ENFLAMMER LA PIÈCE.",
    // 114 — l'empreinte de la scène
    "b866cf1":
      "SCELLÉ N°114 — Relevé d'empreinte digitale PARTIEL (scène du sabotage).\n" +
      "Type : boucle. Particularité : amorce de CICATRICE visible en bordure de relevé.\n" +
      "Qualité : exploitable.\n" +
      "Recommandation : comparaison avec le répertoire des individus fichés " +
      "(module FICHES CONFIDENTIELLES).\n" +
      "NB : le répertoire des empreintes est CLASSIFIÉ — sa consultation exige une " +
      "ORDONNANCE DU JUGE D'INSTRUCTION.",
  },

  // Scellés décoratifs / fausses pistes (en clair, sans enjeu)
  laboDecors: {
    "045": "SCELLÉ N°045 — Mégot retrouvé sur le palier. ADN non exploitable. Trace de rouge à lèvres : négatif (déception générale du laboratoire).",
    "101": "SCELLÉ N°101 — Plume de pigeon. Aucun lien établi avec l'affaire. Le pigeon reste présumé innocent.",
    "007": "SCELLÉ N°007 — Référence réservée. Vous n'avez pas l'accréditation nécessaire. N'insistez pas.",
    "092": "SCELLÉ N°092 — Relevé d'empreinte prélevé sur un verre lors d'un apéritif. Propriétaire présumée : individue « D.D. ». Résultat : NON EXPLOITABLE — relevé maculé de terreau. Analyse complémentaire : terreau pour pétunias.",
  },

  // ---- Avis de recherche ----
  // Date limite avant « classement sans suite » (la fin de ta soirée)
  deadline: "2026-12-05T23:59:00",
};
