/* Gestion du paquet de 25 cartes, du dos illustré, des mains et de la défausse */
class GestionnaireCartes {
    constructor() {
        this.reinitialiser();
    }

    reinitialiser() {
        this.pioche = this.creerPaquetMelange();
        this.mains = { blanc: [], noir: [] };
        this.carteDefaussee = null;
        this.aPiocheCeTour = false;
        this.aJoueCarteCeTour = false;
    }

    creerPaquetMelange() {
        const paquet = [];
        for (let i = 1; i <= 25; i++) {
            paquet.push({
                numero: i,
                texte: `Carte ${i}`
            });
        }
        for (let i = paquet.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [paquet[i], paquet[j]] = [paquet[j], paquet[i]];
        }
        return paquet;
    }

    peutPiocher(couleur) {
        if (this.aPiocheCeTour || this.aJoueCarteCeTour) return false;
        if (this.pioche.length === 0) return false;
        return this.mains[couleur].length < 5;
    }

    doitPiocher(couleur) {
        return this.peutPiocher(couleur);
    }

    piocher(couleur) {
        if (!this.peutPiocher(couleur)) return null;
        const carte = this.pioche.pop();
        this.mains[couleur].push(carte);
        this.aPiocheCeTour = true;
        return carte;
    }

    peutJouerCarte(couleur) {
        if (this.doitPiocher(couleur)) return false;
        return !this.aJoueCarteCeTour && this.mains[couleur].length > 0;
    }

    jouerCarte(couleur, numeroCarte) {
        if (!this.peutJouerCarte(couleur)) return null;
        const index = this.mains[couleur].findIndex(c => c.numero === numeroCarte);
        if (index === -1) return null;
        const [carte] = this.mains[couleur].splice(index, 1);
        this.carteDefaussee = carte;
        this.aJoueCarteCeTour = true;
        return carte;
    }

    nouveauTour() {
        this.aPiocheCeTour = false;
        this.aJoueCarteCeTour = false;
    }

    obtenirSvgDosCarte() {
        return `<svg viewBox="0 0 80 112" xmlns="http://www.w3.org/2000/svg">
            <rect x="2" y="2" width="76" height="108" rx="5" fill="var(--carte-dos-bleu-clair)" stroke="var(--carte-bordure)" stroke-width="2"/>
            <!-- Mini échiquier central -->
            <g transform="translate(16, 28)">
                <rect x="0" y="0" width="48" height="48" fill="#f0f8ff" stroke="var(--carte-bordure)" stroke-width="1.5"/>
                <rect x="12" y="0" width="12" height="12" fill="var(--carte-dos-bleu-fonce)"/>
                <rect x="36" y="0" width="12" height="12" fill="var(--carte-dos-bleu-fonce)"/>
                <rect x="0" y="12" width="12" height="12" fill="var(--carte-dos-bleu-fonce)"/>
                <rect x="24" y="12" width="12" height="12" fill="var(--carte-dos-bleu-fonce)"/>
                <rect x="12" y="24" width="12" height="12" fill="var(--carte-dos-bleu-fonce)"/>
                <rect x="36" y="24" width="12" height="12" fill="var(--carte-dos-bleu-fonce)"/>
                <rect x="0" y="36" width="12" height="12" fill="var(--carte-dos-bleu-fonce)"/>
                <rect x="24" y="36" width="12" height="12" fill="var(--carte-dos-bleu-fonce)"/>
            </g>
            <!-- Pièces stylisées en haut et en bas -->
            <path d="M40 9l-2 4h-3l1 3h8l1-3h-3l-2-4zm-5 8h10v2H35v-2z" fill="var(--carte-bordure)"/>
            <path d="M40 84c-2.5 0-4.5 2-4.5 4.5 0 1.6.8 3 2 3.8-2.5 1-4.5 3.8-4.5 7.7h14c0-3.9-2-6.7-4.5-7.7 1.2-.8 2-2.2 2-3.8 0-2.5-2-4.5-4.5-4.5z" fill="var(--carte-bordure)"/>
        </svg>`;
    }
}
