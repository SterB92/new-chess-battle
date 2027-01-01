/* Gestion du paquet de 25 cartes, pioche obligatoire et défausse */
class GestionnaireCartes {
    constructor() {
        this.reinitialiser();
    }

    reinitialiser() {
        const paquet = Array.from({ length: 25 }, (_, index) => CatalogueCartes.obtenirCarte(index + 1));
        for (let i = paquet.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [paquet[i], paquet[j]] = [paquet[j], paquet[i]];
        }
        this.pioche = paquet;
        this.mains = { blanc: [], noir: [] };
        this.carteDefaussee = null;
        this.aPiocheCeTour = false;
        this.aJoueCarteCeTour = false;
    }

    nouveauTour() {
        this.aPiocheCeTour = false;
        this.aJoueCarteCeTour = false;
    }

    doitPiocher(couleur) {
        return !this.aPiocheCeTour && !this.aJoueCarteCeTour && this.pioche.length > 0 && this.mains[couleur].length < 5;
    }

    peutPiocher(couleur) {
        return this.doitPiocher(couleur);
    }

    piocher(couleur) {
        if (!this.peutPiocher(couleur)) return null;
        const carte = this.pioche.pop();
        this.mains[couleur].push(carte);
        this.aPiocheCeTour = true;
        return carte;
    }

    peutJouerCarte(couleur) {
        return !this.aJoueCarteCeTour && this.mains[couleur].length === 5;
    }

    jouerCarte(couleur, numero) {
        if (!this.peutJouerCarte(couleur)) return null;
        const index = this.mains[couleur].findIndex(c => c.numero === numero);
        if (index === -1) return null;
        const [carte] = this.mains[couleur].splice(index, 1);
        this.carteDefaussee = carte;
        this.aJoueCarteCeTour = true;
        return carte;
    }

    volerCarteAdversaire(couleurJoueur) {
        const adversaire = couleurJoueur === 'blanc' ? 'noir' : 'blanc';
        const mainAdverse = this.mains[adversaire];
        const mainJoueur = this.mains[couleurJoueur];

        if (mainAdverse.length === 0) {
            return {
                carteVolee: null,
                message: "Aucune carte à voler dans la main de votre adversaire"
            };
        }

        if (mainJoueur.length >= 5) {
            return {
                carteVolee: null,
                message: "Votre main est déjà complète (5 cartes maximum)"
            };
        }

        const indexAleatoire = Math.floor(Math.random() * mainAdverse.length);
        const [carteVolee] = mainAdverse.splice(indexAleatoire, 1);
        mainJoueur.push(carteVolee);

        return {
            carteVolee,
            message: `Vous avez volé la carte ${carteVolee.numero} (${carteVolee.texteAction}) à votre adversaire`
        };
    }

    obtenirSvgDosCarte() {
        return `<svg viewBox="0 0 60 84" xmlns="http://www.w3.org/2000/svg">
            <rect x="2" y="2" width="56" height="80" rx="5" fill="#90caf9" stroke="#1565c0" stroke-width="2"/>
            <rect x="7" y="7" width="46" height="70" rx="3" fill="none" stroke="#1565c0" stroke-width="1" stroke-dasharray="3 2"/>
            <g transform="translate(14, 18)">
                <rect x="0" y="0" width="8" height="8" fill="#1565c0"/>
                <rect x="8" y="0" width="8" height="8" fill="#e3f2fd"/>
                <rect x="16" y="0" width="8" height="8" fill="#1565c0"/>
                <rect x="24" y="0" width="8" height="8" fill="#e3f2fd"/>
                <rect x="0" y="8" width="8" height="8" fill="#e3f2fd"/>
                <rect x="8" y="8" width="8" height="8" fill="#1565c0"/>
                <rect x="16" y="8" width="8" height="8" fill="#e3f2fd"/>
                <rect x="24" y="8" width="8" height="8" fill="#1565c0"/>
                <rect x="0" y="16" width="8" height="8" fill="#1565c0"/>
                <rect x="8" y="16" width="8" height="8" fill="#e3f2fd"/>
                <rect x="16" y="16" width="8" height="8" fill="#1565c0"/>
                <rect x="24" y="16" width="8" height="8" fill="#e3f2fd"/>
                <rect x="0" y="24" width="8" height="8" fill="#e3f2fd"/>
                <rect x="8" y="24" width="8" height="8" fill="#1565c0"/>
                <rect x="16" y="24" width="8" height="8" fill="#e3f2fd"/>
                <rect x="24" y="24" width="8" height="8" fill="#1565c0"/>
            </g>
            <path d="M23 68h14v-2H23v2zm2-2v-3h10v3H25zm-1-13v-4h3v2h2v-2h2v2h2v-2h3v4l-2 2v7l2 2v2H24v-2l2-2v-7l-2-2z" fill="#0d47a1"/>
        </svg>`;
    }
}
