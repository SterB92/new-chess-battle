/* Catalogue des 25 cartes : icônes, descriptions et codes d'action faciles à modifier */
const CatalogueCartes = (() => {
    const ICONES = {
        croixRouge: `<svg viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
            <path d="M7 7L29 29M29 7L7 29" stroke="#d32f2f" stroke-width="6.5" stroke-linecap="round"/>
        </svg>`,
        flecheRejouer: `<svg viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
            <path d="M27.5 13A11 11 0 1 0 28.5 21.5" fill="none" stroke="#1565c0" stroke-width="4.5" stroke-linecap="round"/>
            <path d="M28.5 6.5V14.5H20.5" fill="none" stroke="#1565c0" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
        zombie: `<svg viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
            <rect x="9" y="5" width="18" height="17" rx="4" fill="#689f38" stroke="#2e4d14" stroke-width="1.8"/>
            <circle cx="14.5" cy="12.5" r="2.2" fill="#fff"/>
            <circle cx="14.5" cy="12.5" r="1" fill="#1b1b1b"/>
            <circle cx="21.5" cy="12.5" r="2.4" fill="#fff"/>
            <circle cx="22" cy="12.5" r="1" fill="#1b1b1b"/>
            <path d="M13 18h10M15 16.5v3M18 16.5v3M21 16.5v3" stroke="#2e4d14" stroke-width="1.5" stroke-linecap="round"/>
            <path d="M12 22v10h12V22" fill="#5d4037" stroke="#2e1d18" stroke-width="1.6"/>
            <path d="M12 24H5v3h7M24 24h7v3h-7" fill="#689f38" stroke="#2e4d14" stroke-width="1.5" stroke-linejoin="round"/>
        </svg>`,
        teleportation: `<svg viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
            <circle cx="18" cy="18" r="13" fill="none" stroke="#7b1fa2" stroke-width="3" stroke-dasharray="5 3"/>
            <path d="M11 23L25 11M25 11H17M25 11V19" fill="none" stroke="#7b1fa2" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
        echangePosition: `<svg viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
            <path d="M7 13H29M29 13L23 7M29 13L23 19" fill="none" stroke="#ef6c00" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M29 24H7M7 24L13 18M7 24L13 30" fill="none" stroke="#ef6c00" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
        masqueVert: `<svg viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
            <path d="M5 13C10 10 26 10 31 13L29 22C25 25 21 23 18 20C15 23 11 25 7 22L5 13Z" fill="#2e7d32" stroke="#1b5e20" stroke-width="1.8" stroke-linejoin="round"/>
            <ellipse cx="12.5" cy="17" rx="3" ry="1.8" fill="#f5f0e1"/>
            <ellipse cx="23.5" cy="17" rx="3" ry="1.8" fill="#f5f0e1"/>
        </svg>`
    };

    const ACTIONS = {
        suppressionAleatoire: {
            icone: 'croixRouge',
            description: "Suppression aléatoire d’une pièce de votre adversaire"
        },
        rejouerCoup: {
            icone: 'flecheRejouer',
            description: "Vous pouvez rejouer"
        },
        ressusciterPiece: {
            icone: 'zombie',
            description: "Résurrection aléatoire d’une de vos pièces déjà prises"
        },
        teleportationAdverse: {
            icone: 'teleportation',
            description: "Téléporte aléatoirement une pièce de l'adversaire sur une autre case de l'échiquier"
        },
        echangePosition: {
            icone: 'echangePosition',
            description: "Échange aléatoirement la position de deux de vos pièces sur l'échiquier"
        },
        volCarte: {
            icone: 'masqueVert',
            description: "Vole aléatoirement une carte dans la main de votre adversaire"
        }
    };

    /* Correspondance simple entre chaque numéro de carte (1 à 25) et son action */
    const DEFINITIONS_CARTES = {
        1:  { action: 'suppressionAleatoire' },
        2:  { action: 'rejouerCoup' },
        3:  { action: 'ressusciterPiece' },
        4:  { action: 'suppressionAleatoire' },
        5:  { action: 'echangePosition' },
        6:  { action: 'echangePosition' },
        7:  { action: 'suppressionAleatoire' },
        8:  { action: 'rejouerCoup' },
        9:  { action: 'ressusciterPiece' },
        10: { action: 'suppressionAleatoire' },
        11: { action: 'teleportationAdverse' },
        12: { action: 'volCarte' },
        13: { action: 'suppressionAleatoire' },
        14: { action: 'rejouerCoup' },
        15: { action: 'ressusciterPiece' },
        16: { action: 'suppressionAleatoire' },
        17: { action: 'teleportationAdverse' },
        18: { action: 'ressusciterPiece' },
        19: { action: 'suppressionAleatoire' },
        20: { action: 'rejouerCoup' },
        21: { action: 'echangePosition' },
        22: { action: 'suppressionAleatoire' },
        23: { action: 'rejouerCoup' },
        24: { action: 'ressusciterPiece' },
        25: { action: 'teleportationAdverse' }
    };

    function obtenirCarte(numero) {
        const def = DEFINITIONS_CARTES[numero] || { action: null };
        const infoAction = def.action ? ACTIONS[def.action] : null;
        return {
            numero,
            action: def.action,
            libelleCourt: `Carte ${numero}`,
            iconeSvg: infoAction ? ICONES[infoAction.icone] : null,
            texteAction: infoAction ? infoAction.description : `Numéro de la carte ${numero}`
        };
    }

    return { obtenirCarte };
})();
