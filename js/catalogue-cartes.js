/* Catalogue des 25 cartes : icônes, descriptions et codes d'action faciles à modifier */
const CatalogueCartes = (() => {
    const ICONES = {
        croixRouge: `<svg viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
            <path d="M7 7L29 29M29 7L7 29" stroke="#d32f2f" stroke-width="6.5" stroke-linecap="round"/>
        </svg>`
    };

    const ACTIONS = {
        suppressionAleatoire: {
            icone: 'croixRouge',
            description: "Suppression aléatoire d’une pièce de votre adversaire"
        }
    };

    /* Correspondance simple entre chaque numéro de carte (1 à 25) et son action */
    const DEFINITIONS_CARTES = {
        1:  { action: 'suppressionAleatoire' },
        2:  { action: null },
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
        14: { action: null },
        15: { action: null },
        16: { action: 'suppressionAleatoire' },
        17: { action: null },
        18: { action: null },
        19: { action: 'suppressionAleatoire' },
        20: { action: null },
        21: { action: null },
        22: { action: 'suppressionAleatoire' },
        23: { action: null },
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
