/* Catalogue des 25 cartes : icônes, descriptions et codes d'action faciles à modifier */
const CatalogueCartes = (() => {
    const ICONES = {
        croixRouge: `<svg viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
            <path d="M7 7L29 29M29 7L7 29" stroke="#d32f2f" stroke-width="6.5" stroke-linecap="round"/>
        </svg>`,
        flecheRejouer: `<svg viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
            <path d="M27.5 13A11 11 0 1 0 28.5 21.5" fill="none" stroke="#1565c0" stroke-width="4.5" stroke-linecap="round"/>
            <path d="M28.5 6.5V14.5H20.5" fill="none" stroke="#1565c0" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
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
        }
    };

    /* Correspondance simple entre chaque numéro de carte (1 à 25) et son action */
    const DEFINITIONS_CARTES = {
        1:  { action: 'suppressionAleatoire' },
        2:  { action: 'rejouerCoup' },
        3:  { action: null },
        4:  { action: 'suppressionAleatoire' },
        5:  { action: null },
        6:  { action: null },
        7:  { action: 'suppressionAleatoire' },
        8:  { action: null },
        9:  { action: null },
        10: { action: 'suppressionAleatoire' },
        11: { action: null },
        12: { action: null },
        13: { action: 'suppressionAleatoire' },
        14: { action: 'rejouerCoup' },
        15: { action: null },
        16: { action: 'suppressionAleatoire' },
        17: { action: null },
        18: { action: null },
        19: { action: 'suppressionAleatoire' },
        20: { action: null },
        21: { action: null },
        22: { action: 'suppressionAleatoire' },
        23: { action: 'rejouerCoup' },
        24: { action: null },
        25: { action: null }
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
