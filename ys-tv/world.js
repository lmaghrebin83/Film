/* YS.TV MONDE — chaîne tierce : lecteurs officiels uniquement, aucun flux IPTV recopié. */
(()=>{'use strict';
const stations=[
  {
    "id": "monde-tf1",
    "title": "TF1",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.tf1.fr/tf1/direct",
    "embed": null,
    "note": "Compte gratuit possible · France",
    "description": "Site officiel"
  },
  {
    "id": "monde-france2",
    "title": "France 2",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.france.tv/france-2/direct.html",
    "embed": null,
    "note": "Compte gratuit possible · France",
    "description": "Site officiel"
  },
  {
    "id": "monde-france3",
    "title": "France 3",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.france.tv/france-3/direct.html",
    "embed": null,
    "note": "Compte gratuit possible · France",
    "description": "Site officiel"
  },
  {
    "id": "monde-france4",
    "title": "France 4",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.france.tv/france-4/direct.html",
    "embed": null,
    "note": "Compte gratuit possible · France",
    "description": "Site officiel"
  },
  {
    "id": "monde-france5",
    "title": "France 5",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.france.tv/france-5/direct.html",
    "embed": null,
    "note": "Compte gratuit possible · France",
    "description": "Site officiel"
  },
  {
    "id": "monde-franceinfo",
    "title": "franceinfo",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.france.tv/franceinfo/",
    "embed": null,
    "note": "Compte gratuit possible",
    "description": "Site officiel"
  },
  {
    "id": "monde-m6",
    "title": "M6",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.m6.fr/m6/direct",
    "embed": null,
    "note": "Compte gratuit possible · France",
    "description": "Site officiel"
  },
  {
    "id": "monde-w9",
    "title": "W9",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.m6.fr/w9/direct",
    "embed": null,
    "note": "Compte gratuit possible · France",
    "description": "Site officiel"
  },
  {
    "id": "monde-6ter",
    "title": "6ter",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.m6.fr/6ter/direct",
    "embed": null,
    "note": "Compte gratuit possible · France",
    "description": "Site officiel"
  },
  {
    "id": "monde-tmc",
    "title": "TMC",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.tf1.fr/tmc/direct",
    "embed": null,
    "note": "Compte gratuit possible · France",
    "description": "Site officiel"
  },
  {
    "id": "monde-tfx",
    "title": "TFX",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.tf1.fr/tfx/direct",
    "embed": null,
    "note": "Compte gratuit possible · France",
    "description": "Site officiel"
  },
  {
    "id": "monde-tf1-series",
    "title": "TF1 Séries Films",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.tf1.fr/tf1-series-films/direct",
    "embed": null,
    "note": "Compte gratuit possible · France",
    "description": "Site officiel"
  },
  {
    "id": "monde-arte",
    "title": "ARTE",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.arte.tv/fr/direct/",
    "embed": null,
    "note": "Disponibilité selon le pays et les droits du diffuseur",
    "description": "Site officiel"
  },
  {
    "id": "monde-bfmtv",
    "title": "BFMTV",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.bfmtv.com/en-direct/",
    "embed": null,
    "note": "Disponibilité selon le pays et les droits du diffuseur",
    "description": "Site officiel"
  },
  {
    "id": "monde-lci",
    "title": "LCI",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.tf1.fr/lci/direct",
    "embed": null,
    "note": "Compte gratuit possible",
    "description": "Site officiel"
  },
  {
    "id": "monde-lcp",
    "title": "LCP",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://lcp.fr/direct-lcp-5434",
    "embed": null,
    "note": "Disponibilité selon le pays et les droits du diffuseur",
    "description": "Site officiel"
  },
  {
    "id": "monde-public-senat",
    "title": "Public Sénat",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.publicsenat.fr/direct",
    "embed": null,
    "note": "Disponibilité selon le pays et les droits du diffuseur",
    "description": "Site officiel"
  },
  {
    "id": "monde-gulli",
    "title": "Gulli",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.m6.fr/gulli/direct",
    "embed": null,
    "note": "Compte gratuit possible · France",
    "description": "Site officiel"
  },
  {
    "id": "monde-t18",
    "title": "T18",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://t18.fr/direct",
    "embed": null,
    "note": "Disponibilité selon le pays et les droits du diffuseur",
    "description": "Site officiel"
  },
  {
    "id": "monde-novo19",
    "title": "NOVO19",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.tf1.fr/novo19/direct",
    "embed": null,
    "note": "Compte gratuit possible · France",
    "description": "Site officiel"
  },
  {
    "id": "monde-equipe",
    "title": "La chaîne L’Équipe",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.lequipe.fr/tv/en-direct/",
    "embed": null,
    "note": "Choisir la chaîne gratuite · certaines compétitions sont payantes",
    "description": "Site officiel"
  },
  {
    "id": "monde-rmc-story",
    "title": "RMC Story",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.rmcplus.fr/chaine/rmc-story",
    "embed": null,
    "note": "Choisir le direct · compte gratuit possible",
    "description": "Site officiel"
  },
  {
    "id": "monde-rmc-decouverte",
    "title": "RMC Découverte",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.rmcplus.fr/chaine/rmc-decouverte",
    "embed": null,
    "note": "Choisir le direct · compte gratuit possible",
    "description": "Site officiel"
  },
  {
    "id": "monde-rmc-life",
    "title": "RMC Life",
    "country": "France",
    "flag": "🇫🇷",
    "url": "https://www.rmcplus.fr/chaine/rmc-life",
    "embed": null,
    "note": "Choisir le direct · compte gratuit possible",
    "description": "Site officiel"
  },
  {
    "id": "monde-al-aoula",
    "title": "Al Aoula",
    "country": "Maroc",
    "flag": "🇲🇦",
    "url": "https://snrtlive.ma/fr/al-aoula",
    "embed": "https://snrt.player.easybroadcast.io/events/73_aloula_w1dqfwm",
    "note": "Français et arabe · selon la programmation",
    "description": "Lecteur officiel intégré"
  },
  {
    "id": "monde-2m",
    "title": "2M",
    "country": "Maroc",
    "flag": "🇲🇦",
    "url": "https://2m.ma/fr/",
    "embed": null,
    "note": "Français et arabe · direct sur my2M si nécessaire",
    "description": "Site officiel"
  },
  {
    "id": "monde-almaghribia",
    "title": "Al Maghribia",
    "country": "Maroc",
    "flag": "🇲🇦",
    "url": "https://snrtlive.ma/fr/almaghribia",
    "embed": "https://snrt.player.easybroadcast.io/events/73_almaghribia_83tz85q",
    "note": "Français et arabe · selon la programmation",
    "description": "Lecteur officiel intégré"
  },
  {
    "id": "monde-medi1-afrique",
    "title": "Medi1TV Afrique",
    "country": "Maroc",
    "flag": "🇲🇦",
    "url": "https://medi1tv.com/fr/live-medi1tv-afrique",
    "embed": "https://medi1tv.player.easybroadcast.io/events/83_medi1tv-afrique_tm7tu45",
    "note": "Disponibilité selon le pays et les droits du diffuseur",
    "description": "Lecteur officiel intégré"
  },
  {
    "id": "monde-medi1-maghreb",
    "title": "Medi1TV Maghreb",
    "country": "Maroc",
    "flag": "🇲🇦",
    "url": "https://medi1tv.com/fr/live-medi1tv-maghreb",
    "embed": "https://medi1tv.player.easybroadcast.io/events/83_medi1tv-maghreb_jnbspmg",
    "note": "Français et arabe · selon la programmation",
    "description": "Lecteur officiel intégré"
  },
  {
    "id": "monde-france24",
    "title": "France 24",
    "country": "International",
    "flag": "🌐",
    "url": "https://www.youtube.com/channel/UCCCPCZNChQdGa9EkATeye4g/live",
    "embed": "https://www.youtube.com/embed/a47ckXKZjxI",
    "note": "Disponibilité selon le pays et les droits du diffuseur",
    "description": "Lecteur officiel intégré"
  },
  {
    "id": "monde-tv5monde",
    "title": "TV5MONDE Europe",
    "country": "International",
    "flag": "🌐",
    "url": "https://europe.tv5monde.com/fr/direct",
    "embed": null,
    "note": "Disponibilité selon le pays et les droits du diffuseur",
    "description": "Site officiel"
  },
  {
    "id": "monde-euronews",
    "title": "Euronews français",
    "country": "International",
    "flag": "🌐",
    "url": "https://fr.euronews.com/live",
    "embed": "https://www.youtube.com/embed/4LCXpUp2TYY",
    "note": "Disponibilité selon le pays et les droits du diffuseur",
    "description": "Lecteur officiel intégré"
  },
  {
    "id": "monde-africanews",
    "title": "Africanews français",
    "country": "International",
    "flag": "🌐",
    "url": "https://fr.africanews.com/live/",
    "embed": "https://www.youtube.com/embed/4RRx6D6GNs0",
    "note": "Disponibilité selon le pays et les droits du diffuseur",
    "description": "Lecteur officiel intégré"
  },
  {
    "id": "monde-rtbf1",
    "title": "RTBF La Une",
    "country": "Belgique",
    "flag": "🇧🇪",
    "url": "https://auvio.rtbf.be/chaine/la-une-1",
    "embed": null,
    "note": "Compte gratuit · restrictions possibles",
    "description": "Site officiel"
  },
  {
    "id": "monde-rtbf2",
    "title": "RTBF Tipik",
    "country": "Belgique",
    "flag": "🇧🇪",
    "url": "https://auvio.rtbf.be/chaine/tipik-32",
    "embed": null,
    "note": "Compte gratuit · restrictions possibles",
    "description": "Site officiel"
  },
  {
    "id": "monde-rtbf3",
    "title": "RTBF La Trois",
    "country": "Belgique",
    "flag": "🇧🇪",
    "url": "https://auvio.rtbf.be/chaine/la-trois-3",
    "embed": null,
    "note": "Compte gratuit · restrictions possibles",
    "description": "Site officiel"
  },
  {
    "id": "monde-rts1",
    "title": "RTS 1",
    "country": "Suisse",
    "flag": "🇨🇭",
    "url": "https://www.rts.ch/play/tv",
    "embed": null,
    "note": "Choisir RTS 1 dans Directs · Suisse selon les droits",
    "description": "Site officiel"
  },
  {
    "id": "monde-rts2",
    "title": "RTS 2",
    "country": "Suisse",
    "flag": "🇨🇭",
    "url": "https://www.rts.ch/play/tv",
    "embed": null,
    "note": "Choisir RTS 2 dans Directs · Suisse selon les droits",
    "description": "Site officiel"
  },
  {
    "id": "monde-telequebec",
    "title": "Télé-Québec",
    "country": "Canada",
    "flag": "🇨🇦",
    "url": "https://telequebec.tv/en-direct/telequebec",
    "embed": null,
    "note": "Accessible au Canada uniquement",
    "description": "Site officiel"
  },
  {
    "id": "monde-ici-tele",
    "title": "ICI Télé",
    "country": "Canada",
    "flag": "🇨🇦",
    "url": "https://ici.tou.tv/",
    "embed": null,
    "note": "Choisir le direct ICI Télé · Canada selon les droits",
    "description": "Site officiel"
  },
  {
    "id": "monde-canal-algerie",
    "title": "Canal Algérie",
    "country": "Algérie",
    "flag": "🇩🇿",
    "url": "https://www.entv.dz/ar/tv2",
    "embed": null,
    "note": "Français et arabe · selon la programmation",
    "description": "Site officiel"
  },
  {
    "id": "monde-rts-senegal1",
    "title": "RTS 1 Sénégal",
    "country": "Sénégal",
    "flag": "🇸🇳",
    "url": "https://www.rts.sn/tv/rts-1?type=100",
    "embed": null,
    "note": "Français et langues nationales",
    "description": "Site officiel"
  },
  {
    "id": "monde-rts-senegal2",
    "title": "RTS 2 Sénégal",
    "country": "Sénégal",
    "flag": "🇸🇳",
    "url": "https://www.rts.sn/tv/rts-2",
    "embed": null,
    "note": "Français et langues nationales",
    "description": "Site officiel"
  },
  {
    "id": "monde-rti1",
    "title": "RTI 1",
    "country": "Côte d’Ivoire",
    "flag": "🇨🇮",
    "url": "https://rtiplay.ci/pages/homepage",
    "embed": null,
    "note": "Disponibilité selon le pays et les droits du diffuseur",
    "description": "Site officiel"
  },
  {
    "id": "monde-rti2",
    "title": "RTI 2",
    "country": "Côte d’Ivoire",
    "flag": "🇨🇮",
    "url": "https://rtiplay.ci/pages/homepage",
    "embed": null,
    "note": "Choisir RTI 2 dans les directs",
    "description": "Site officiel"
  },
  {
    "id": "monde-rti3",
    "title": "La 3",
    "country": "Côte d’Ivoire",
    "flag": "🇨🇮",
    "url": "https://rtiplay.ci/pages/homepage",
    "embed": null,
    "note": "Choisir La 3 dans les directs",
    "description": "Site officiel"
  },
  {
    "id": "monde-rti-bouake",
    "title": "RTI Bouaké",
    "country": "Côte d’Ivoire",
    "flag": "🇨🇮",
    "url": "https://rtiplay.ci/pages/homepage",
    "embed": null,
    "note": "Choisir RTI Bouaké dans les directs",
    "description": "Site officiel"
  }
];
window.YSTVWorld=Object.freeze({stations:Object.freeze(stations.map(Object.freeze)),byId:id=>stations.find(s=>s.id===id),defaultId:'monde-france24'});
})();
