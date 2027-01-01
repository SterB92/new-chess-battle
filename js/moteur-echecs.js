/* Règles officielles des échecs, effets des cartes et annonces en français */
class MoteurEchecs {
    constructor() {
        this.reinitialiser();
    }

    reinitialiser() {
        this.plateau = this.creerPlateauInitial();
        this.tour = 'blanc';
        this.droitsRoque = {
            blanc: { petit: true, grand: true },
            noir: { petit: true, grand: true }
        };
        this.cibleEnPassant = null;
        this.capturesParBlancs = [];
        this.capturesParNoirs = [];
        this.partieTerminee = false;
        this.dernierCoup = null;
        this.coupSupplementaire = false;
    }

    creerPlateauInitial() {
        const ordre = ['tour', 'cavalier', 'fou', 'dame', 'roi', 'fou', 'cavalier', 'tour'];
        const grille = Array.from({ length: 8 }, () => Array(8).fill(null));
        for (let col = 0; col < 8; col++) {
            grille[0][col] = { type: ordre[col], couleur: 'noir', colOrigine: col };
            grille[1][col] = { type: 'pion', couleur: 'noir', colOrigine: col };
            grille[6][col] = { type: 'pion', couleur: 'blanc', colOrigine: col };
            grille[7][col] = { type: ordre[col], couleur: 'blanc', colOrigine: col };
        }
        return grille;
    }

    estDansPlateau(l, c) {
        return l >= 0 && l < 8 && c >= 0 && c < 8;
    }

    formaterCaseMajuscule(ligne, colonne) {
        return `${String.fromCharCode(65 + colonne)}${8 - ligne}`;
    }

    clonerPlateau(plateau) {
        return plateau.map(ligne => ligne.map(p => (p ? { ...p } : null)));
    }

    trouverRoi(plateau, couleur) {
        for (let l = 0; l < 8; l++) {
            for (let c = 0; c < 8; c++) {
                const p = plateau[l][c];
                if (p && p.type === 'roi' && p.couleur === couleur) {
                    return { l, c };
                }
            }
        }
        return null;
    }

    estCaseAttaquee(plateau, lCible, cCible, parCouleur) {
        const dirPion = parCouleur === 'blanc' ? -1 : 1;
        for (const dc of [-1, 1]) {
            const lp = lCible - dirPion;
            const cp = cCible + dc;
            if (this.estDansPlateau(lp, cp)) {
                const p = plateau[lp][cp];
                if (p && p.couleur === parCouleur && p.type === 'pion') return true;
            }
        }

        const sautsCavalier = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
        for (const [dl, dc] of sautsCavalier) {
            const l = lCible + dl;
            const c = cCible + dc;
            if (this.estDansPlateau(l, c)) {
                const p = plateau[l][c];
                if (p && p.couleur === parCouleur && p.type === 'cavalier') return true;
            }
        }

        for (let dl = -1; dl <= 1; dl++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dl === 0 && dc === 0) continue;
                const l = lCible + dl;
                const c = cCible + dc;
                if (this.estDansPlateau(l, c)) {
                    const p = plateau[l][c];
                    if (p && p.couleur === parCouleur && p.type === 'roi') return true;
                }
            }
        }

        const axesGlissants = [
            { dirs: [[-1, 0], [1, 0], [0, -1], [0, 1]], types: ['tour', 'dame'] },
            { dirs: [[-1, -1], [-1, 1], [1, -1], [1, 1]], types: ['fou', 'dame'] }
        ];
        for (const groupe of axesGlissants) {
            for (const [dl, dc] of groupe.dirs) {
                let l = lCible + dl;
                let c = cCible + dc;
                while (this.estDansPlateau(l, c)) {
                    const p = plateau[l][c];
                    if (p) {
                        if (p.couleur === parCouleur && groupe.types.includes(p.type)) return true;
                        break;
                    }
                    l += dl;
                    c += dc;
                }
            }
        }

        return false;
    }

    estEnEchec(plateau, couleur) {
        const roi = this.trouverRoi(plateau, couleur);
        if (!roi) return false;
        const adversaire = couleur === 'blanc' ? 'noir' : 'blanc';
        return this.estCaseAttaquee(plateau, roi.l, roi.c, adversaire);
    }

    obtenirCoupsPseudoLegaux(plateau, l, c) {
        const piece = plateau[l][c];
        if (!piece) return [];
        const coups = [];
        const couleur = piece.couleur;
        const adversaire = couleur === 'blanc' ? 'noir' : 'blanc';

        const ajouterSiValide = (nl, nc, special = null) => {
            if (!this.estDansPlateau(nl, nc)) return false;
            const cible = plateau[nl][nc];
            if (!cible) {
                coups.push({ l: nl, c: nc, special });
                return true;
            }
            if (cible.couleur === adversaire) {
                coups.push({ l: nl, c: nc, special });
            }
            return false;
        };

        if (piece.type === 'pion') {
            const dir = couleur === 'blanc' ? -1 : 1;
            const ligneDepart = couleur === 'blanc' ? 6 : 1;
            const lignePromo = couleur === 'blanc' ? 0 : 7;

            if (this.estDansPlateau(l + dir, c) && !plateau[l + dir][c]) {
                const spec = (l + dir === lignePromo) ? 'promotion' : null;
                coups.push({ l: l + dir, c, special: spec });
                if (l === ligneDepart && !plateau[l + 2 * dir][c]) {
                    coups.push({ l: l + 2 * dir, c, special: 'double-pas' });
                }
            }

            for (const dc of [-1, 1]) {
                const nl = l + dir;
                const nc = c + dc;
                if (!this.estDansPlateau(nl, nc)) continue;
                const cible = plateau[nl][nc];
                if (cible && cible.couleur === adversaire) {
                    const spec = (nl === lignePromo) ? 'promotion' : null;
                    coups.push({ l: nl, c: nc, special: spec });
                }
                if (this.cibleEnPassant && this.cibleEnPassant.l === nl && this.cibleEnPassant.c === nc) {
                    coups.push({ l: nl, c: nc, special: 'en-passant' });
                }
            }
        } else if (piece.type === 'cavalier') {
            const sauts = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
            for (const [dl, dc] of sauts) ajouterSiValide(l + dl, c + dc);
        } else if (piece.type === 'roi') {
            for (let dl = -1; dl <= 1; dl++) {
                for (let dc = -1; dc <= 1; dc++) {
                    if (dl !== 0 || dc !== 0) ajouterSiValide(l + dl, c + dc);
                }
            }
            const ligneRoi = couleur === 'blanc' ? 7 : 0;
            if (l === ligneRoi && c === 4 && !this.estEnEchec(plateau, couleur)) {
                if (this.droitsRoque[couleur].petit && !plateau[ligneRoi][5] && !plateau[ligneRoi][6]) {
                    if (!this.estCaseAttaquee(plateau, ligneRoi, 5, adversaire) &&
                        !this.estCaseAttaquee(plateau, ligneRoi, 6, adversaire)) {
                        coups.push({ l: ligneRoi, c: 6, special: 'petit-roque' });
                        if (plateau[ligneRoi][7] && plateau[ligneRoi][7].type === 'tour' && plateau[ligneRoi][7].couleur === couleur) {
                            coups.push({ l: ligneRoi, c: 7, special: 'petit-roque', destRoiC: 6 });
                        }
                    }
                }
                if (this.droitsRoque[couleur].grand && !plateau[ligneRoi][3] && !plateau[ligneRoi][2] && !plateau[ligneRoi][1]) {
                    if (!this.estCaseAttaquee(plateau, ligneRoi, 3, adversaire) &&
                        !this.estCaseAttaquee(plateau, ligneRoi, 2, adversaire)) {
                        coups.push({ l: ligneRoi, c: 2, special: 'grand-roque' });
                        if (plateau[ligneRoi][0] && plateau[ligneRoi][0].type === 'tour' && plateau[ligneRoi][0].couleur === couleur) {
                            coups.push({ l: ligneRoi, c: 0, special: 'grand-roque', destRoiC: 2 });
                        }
                    }
                }
            }
        } else {
            const directions = [];
            if (piece.type === 'tour' || piece.type === 'dame') {
                directions.push([-1, 0], [1, 0], [0, -1], [0, 1]);
            }
            if (piece.type === 'fou' || piece.type === 'dame') {
                directions.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
            }
            for (const [dl, dc] of directions) {
                let nl = l + dl;
                let nc = c + dc;
                while (ajouterSiValide(nl, nc)) {
                    nl += dl;
                    nc += dc;
                }
            }
        }
        return coups;
    }

    appliquerMouvementSurGrille(grille, lOrig, cOrig, coup) {
        const piece = grille[lOrig][cOrig];
        let capture = grille[coup.l][coup.c];

        if (coup.special === 'en-passant') {
            capture = grille[lOrig][coup.c];
            grille[lOrig][coup.c] = null;
        }

        if (coup.special === 'petit-roque') {
            const tour = grille[coup.l][7];
            grille[lOrig][cOrig] = null;
            grille[coup.l][7] = null;
            grille[coup.l][6] = piece;
            grille[coup.l][5] = tour;
            return { capture: null, cFinal: 6 };
        }

        if (coup.special === 'grand-roque') {
            const tour = grille[coup.l][0];
            grille[lOrig][cOrig] = null;
            grille[coup.l][0] = null;
            grille[coup.l][2] = piece;
            grille[coup.l][3] = tour;
            return { capture: null, cFinal: 2 };
        }

        grille[coup.l][coup.c] = piece;
        grille[lOrig][cOrig] = null;
        return { capture, cFinal: coup.c };
    }

    obtenirCoupsLegaux(l, c) {
        const piece = this.plateau[l][c];
        if (!piece || piece.couleur !== this.tour) return [];
        const pseudo = this.obtenirCoupsPseudoLegaux(this.plateau, l, c);
        return pseudo.filter(coup => {
            const copie = this.clonerPlateau(this.plateau);
            this.appliquerMouvementSurGrille(copie, l, c, coup);
            return !this.estEnEchec(copie, piece.couleur);
        });
    }

    aUnCoupLegal(couleur) {
        const sauvegardeTour = this.tour;
        this.tour = couleur;
        for (let l = 0; l < 8; l++) {
            for (let c = 0; c < 8; c++) {
                const p = this.plateau[l][c];
                if (p && p.couleur === couleur && this.obtenirCoupsLegaux(l, c).length > 0) {
                    this.tour = sauvegardeTour;
                    return true;
                }
            }
        }
        this.tour = sauvegardeTour;
        return false;
    }

    nomPieceFrancais(type, couleur, avecMajuscule = false) {
        const noms = {
            pion: { m: 'pion', f: false },
            tour: { m: 'tour', f: true },
            cavalier: { m: 'cavalier', f: false },
            fou: { m: 'fou', f: false },
            dame: { m: 'dame', f: true },
            roi: { m: 'roi', f: false }
        };
        const info = noms[type];
        const adj = couleur === 'blanc' ? (info.f ? 'blanche' : 'blanc') : (info.f ? 'noire' : 'noir');
        const texte = `${info.m} ${adj}`;
        return avecMajuscule ? texte.charAt(0).toUpperCase() + texte.slice(1) : texte;
    }

    retirerDroitsRoqueTour(couleur, ligne, colonne) {
        const ligneBase = couleur === 'blanc' ? 7 : 0;
        if (ligne !== ligneBase) return;
        if (colonne === 0) this.droitsRoque[couleur].grand = false;
        if (colonne === 7) this.droitsRoque[couleur].petit = false;
    }

    activerRejouerCoup() {
        this.coupSupplementaire = true;
    }

    evaluerEtatApresAction(couleurActuelle, descriptionAction, conserveTour = false) {
        const adversaire = couleurActuelle === 'blanc' ? 'noir' : 'blanc';
        const nomJoueurPl = couleurActuelle === 'blanc' ? 'les Blancs' : 'les Noirs';
        const nomAdversairePl = adversaire === 'blanc' ? 'les Blancs' : 'les Noirs';

        const enEchecAdversaire = this.estEnEchec(this.plateau, adversaire);
        const peutJouerAdversaire = this.aUnCoupLegal(adversaire);

        if (enEchecAdversaire && !peutJouerAdversaire) {
            this.partieTerminee = true;
            return {
                statutMessage: `Échec et mat ! Victoire pour ${nomJoueurPl}`,
                estAlerte: true,
                descriptionAction,
                tourConserve: false
            };
        }

        if (!conserveTour && !enEchecAdversaire && !peutJouerAdversaire) {
            this.partieTerminee = true;
            return {
                statutMessage: `Pat ! Partie nulle`,
                estAlerte: true,
                descriptionAction,
                tourConserve: false
            };
        }

        if (conserveTour) {
            const enEchecJoueur = this.estEnEchec(this.plateau, couleurActuelle);
            const peutJouerJoueur = this.aUnCoupLegal(couleurActuelle);
            if (!peutJouerJoueur) {
                this.tour = adversaire;
                return this.evaluerEtatApresAction(couleurActuelle, descriptionAction, false);
            }
            const nomJoueurMaj = couleurActuelle === 'blanc' ? 'Blancs' : 'Noirs';
            return {
                statutMessage: enEchecJoueur
                    ? `Échec au roi pour ${nomJoueurPl} ! Jouez votre 2e coup`
                    : `Second coup pour les ${nomJoueurMaj} - Déplacez une pièce d'échecs`,
                estAlerte: enEchecJoueur,
                descriptionAction,
                tourConserve: true
            };
        }

        return {
            statutMessage: enEchecAdversaire
                ? `Échec au roi pour ${nomAdversairePl} !`
                : `Tour des ${adversaire === 'blanc' ? 'Blancs' : 'Noirs'}`,
            estAlerte: enEchecAdversaire,
            descriptionAction,
            tourConserve: false
        };
    }

    supprimerPieceAdverseAleatoire(couleurJoueur) {
        if (this.partieTerminee) return null;
        const adversaire = couleurJoueur === 'blanc' ? 'noir' : 'blanc';
        const cibles = [];

        for (let l = 0; l < 8; l++) {
            for (let c = 0; c < 8; c++) {
                const p = this.plateau[l][c];
                if (p && p.couleur === adversaire && p.type !== 'roi') {
                    cibles.push({ l, c, piece: p });
                }
            }
        }

        if (cibles.length === 0) {
            const msgVide = "Aucune pièce adverse supprimable sur le plateau";
            return {
                pieceSupprimee: null,
                messageCentre: msgVide,
                descriptionAction: msgVide,
                estAlerte: this.estEnEchec(this.plateau, couleurJoueur),
                statutMessage: `Tour des ${couleurJoueur === 'blanc' ? 'Blancs' : 'Noirs'} - Déplacez maintenant une pièce d'échecs`
            };
        }

        const choix = cibles[Math.floor(Math.random() * cibles.length)];
        this.plateau[choix.l][choix.c] = null;

        if (choix.piece.type === 'tour') {
            this.retirerDroitsRoqueTour(adversaire, choix.l, choix.c);
        }

        if (couleurJoueur === 'blanc') {
            this.capturesParBlancs.push(choix.piece);
        } else {
            this.capturesParNoirs.push(choix.piece);
        }

        const nomsTypes = {
            pion: 'pion',
            tour: 'tour',
            cavalier: 'cavalier',
            fou: 'fou',
            dame: 'dame',
            roi: 'roi'
        };
        const nomType = nomsTypes[choix.piece.type];
        const couleurAdverseTexte = adversaire === 'blanc' ? 'blanc' : 'noir';
        const caseCoord = this.formaterCaseMajuscule(choix.l, choix.c);
        const messageCentre = `La pièce ${nomType} de couleur ${couleurAdverseTexte} sur la case ${caseCoord} a été enlevée`;

        const enEchecJoueur = this.estEnEchec(this.plateau, couleurJoueur);
        const nomJoueurPl = couleurJoueur === 'blanc' ? 'les Blancs' : 'les Noirs';

        return {
            pieceSupprimee: choix.piece,
            messageCentre,
            descriptionAction: messageCentre,
            estAlerte: enEchecJoueur,
            statutMessage: enEchecJoueur
                ? `Échec au roi pour ${nomJoueurPl} !`
                : `Tour des ${couleurJoueur === 'blanc' ? 'Blancs' : 'Noirs'} - Déplacez maintenant une pièce d'échecs`
        };
    }

    teleporterPieceAdverseAleatoire(couleurJoueur) {
        if (this.partieTerminee) return null;
        const adversaire = couleurJoueur === 'blanc' ? 'noir' : 'blanc';
        const nomJoueurMaj = couleurJoueur === 'blanc' ? 'Blancs' : 'Noirs';
        const nomJoueurPl = couleurJoueur === 'blanc' ? 'les Blancs' : 'les Noirs';

        const piecesAdverses = [];
        const casesVides = [];

        for (let l = 0; l < 8; l++) {
            for (let c = 0; c < 8; c++) {
                const p = this.plateau[l][c];
                if (!p) {
                    casesVides.push({ l, c });
                } else if (p.couleur === adversaire && p.type !== 'roi') {
                    piecesAdverses.push({ l, c, piece: p });
                }
            }
        }

        if (piecesAdverses.length === 0 || casesVides.length === 0) {
            const msgImpossible = "Aucune téléportation possible sur le plateau";
            const enEchec = this.estEnEchec(this.plateau, couleurJoueur);
            return {
                pieceTeleportee: null,
                messageCentre: msgImpossible,
                descriptionAction: msgImpossible,
                estAlerte: enEchec,
                statutMessage: enEchec
                    ? `Échec au roi pour ${nomJoueurPl} !`
                    : `Tour des ${nomJoueurMaj} - Déplacez maintenant une pièce d'échecs`
            };
        }

        const choixPiece = piecesAdverses[Math.floor(Math.random() * piecesAdverses.length)];
        const choixCase = casesVides[Math.floor(Math.random() * casesVides.length)];

        if (choixPiece.piece.type === 'pion') {
            const lignePromotion = adversaire === 'blanc' ? 0 : 7;
            if (choixCase.l === lignePromotion) {
                const autresCases = casesVides.filter(cs => cs.l !== lignePromotion);
                if (autresCases.length > 0) {
                    const remplacement = autresCases[Math.floor(Math.random() * autresCases.length)];
                    choixCase.l = remplacement.l;
                    choixCase.c = remplacement.c;
                }
            }
        }

        this.plateau[choixPiece.l][choixPiece.c] = null;
        this.plateau[choixCase.l][choixCase.c] = choixPiece.piece;

        if (choixPiece.piece.type === 'tour') {
            this.retirerDroitsRoqueTour(adversaire, choixPiece.l, choixPiece.c);
        }

        const nomsTypes = {
            pion: 'pion',
            tour: 'tour',
            cavalier: 'cavalier',
            fou: 'fou',
            dame: 'dame',
            roi: 'roi'
        };
        const nomType = nomsTypes[choixPiece.piece.type];
        const caseDepart = this.formaterCaseMajuscule(choixPiece.l, choixPiece.c);
        const caseArrivee = this.formaterCaseMajuscule(choixCase.l, choixCase.c);
        const messageCentre = `La pièce ${nomType} a été téléportée de la case ${caseDepart} à la case ${caseArrivee}`;

        const enEchecJoueur = this.estEnEchec(this.plateau, couleurJoueur);

        return {
            pieceTeleportee: choixPiece.piece,
            messageCentre,
            descriptionAction: messageCentre,
            estAlerte: enEchecJoueur,
            statutMessage: enEchecJoueur
                ? `Échec au roi pour ${nomJoueurPl} !`
                : `Tour des ${nomJoueurMaj} - Déplacez maintenant une pièce d'échecs`
        };
    }

    trouverColonneOrigineParDefaut(type, couleur) {
        const colonnesParType = {
            pion: [0, 1, 2, 3, 4, 5, 6, 7],
            tour: [0, 7],
            cavalier: [1, 6],
            fou: [2, 5],
            dame: [3],
            roi: [4]
        };
        const candidats = colonnesParType[type] || [3];
        const ligne = type === 'pion'
            ? (couleur === 'blanc' ? 6 : 1)
            : (couleur === 'blanc' ? 7 : 0);

        for (const col of candidats) {
            if (!this.plateau[ligne][col]) return col;
        }
        return candidats[0];
    }

    ressusciterPieceAleatoire(couleurJoueur) {
        if (this.partieTerminee) return null;
        const listeCaptures = couleurJoueur === 'blanc' ? this.capturesParNoirs : this.capturesParBlancs;
        const nomJoueurMaj = couleurJoueur === 'blanc' ? 'Blancs' : 'Noirs';
        const nomJoueurPl = couleurJoueur === 'blanc' ? 'les Blancs' : 'les Noirs';

        if (listeCaptures.length === 0) {
            const msgVide = "Aucune pièce prise à ressusciter";
            const enEchec = this.estEnEchec(this.plateau, couleurJoueur);
            return {
                pieceRessuscitee: null,
                messageCentre: msgVide,
                descriptionAction: msgVide,
                estAlerte: enEchec,
                statutMessage: enEchec
                    ? `Échec au roi pour ${nomJoueurPl} !`
                    : `Tour des ${nomJoueurMaj} - Déplacez maintenant une pièce d'échecs`
            };
        }

        const indexAleatoire = Math.floor(Math.random() * listeCaptures.length);
        const piece = listeCaptures[indexAleatoire];
        const ligne = piece.type === 'pion'
            ? (couleurJoueur === 'blanc' ? 6 : 1)
            : (couleurJoueur === 'blanc' ? 7 : 0);
        const colDepart = (typeof piece.colOrigine === 'number')
            ? piece.colOrigine
            : this.trouverColonneOrigineParDefaut(piece.type, couleurJoueur);

        let colLibre = -1;
        if (!this.plateau[ligne][colDepart]) {
            colLibre = colDepart;
        } else {
            for (let decalage = 1; decalage < 8; decalage++) {
                const colGauche = colDepart - decalage;
                if (colGauche >= 0 && !this.plateau[ligne][colGauche]) {
                    colLibre = colGauche;
                    break;
                }
                const colDroite = colDepart + decalage;
                if (colDroite < 8 && !this.plateau[ligne][colDroite]) {
                    colLibre = colDroite;
                    break;
                }
            }
        }

        if (colLibre === -1) {
            const msgLignePleine = "Impossible de ressusciter : la ligne d'origine est complète";
            const enEchec = this.estEnEchec(this.plateau, couleurJoueur);
            return {
                pieceRessuscitee: null,
                messageCentre: msgLignePleine,
                descriptionAction: msgLignePleine,
                estAlerte: enEchec,
                statutMessage: enEchec
                    ? `Échec au roi pour ${nomJoueurPl} !`
                    : `Tour des ${nomJoueurMaj} - Déplacez maintenant une pièce d'échecs`
            };
        }

        listeCaptures.splice(indexAleatoire, 1);
        this.plateau[ligne][colLibre] = piece;

        const nomsTypes = {
            pion: 'pion',
            tour: 'tour',
            cavalier: 'cavalier',
            fou: 'fou',
            dame: 'dame',
            roi: 'roi'
        };
        const nomType = nomsTypes[piece.type];
        const caseCoord = this.formaterCaseMajuscule(ligne, colLibre);
        const messageCentre = `La pièce ${nomType} a été ressuscitée et a été remise sur l'échiquier en case ${caseCoord}`;

        const enEchecJoueur = this.estEnEchec(this.plateau, couleurJoueur);

        return {
            pieceRessuscitee: piece,
            messageCentre,
            descriptionAction: messageCentre,
            estAlerte: enEchecJoueur,
            statutMessage: enEchecJoueur
                ? `Échec au roi pour ${nomJoueurPl} !`
                : `Tour des ${nomJoueurMaj} - Déplacez maintenant une pièce d'échecs`
        };
    }

    executerCoup(lOrig, cOrig, lDest, cDest, typePromotion = 'dame') {
        if (this.partieTerminee) return null;
        const legaux = this.obtenirCoupsLegaux(lOrig, cOrig);
        const coup = legaux.find(cp => cp.l === lDest && cp.c === cDest);
        if (!coup) return null;

        const piece = this.plateau[lOrig][cOrig];
        const couleurActuelle = this.tour;
        const adversaire = couleurActuelle === 'blanc' ? 'noir' : 'blanc';
        const nomJoueurPl = couleurActuelle === 'blanc' ? 'les Blancs' : 'les Noirs';

        const { capture: pieceCapturee, cFinal } = this.appliquerMouvementSurGrille(this.plateau, lOrig, cOrig, coup);

        let descriptionAction = '';
        if (pieceCapturee) {
            if (couleurActuelle === 'blanc') {
                this.capturesParBlancs.push(pieceCapturee);
            } else {
                this.capturesParNoirs.push(pieceCapturee);
            }
            descriptionAction = `${this.nomPieceFrancais(piece.type, couleurActuelle, true)} prend ${this.nomPieceFrancais(pieceCapturee.type, adversaire)}`;
        } else if (coup.special === 'petit-roque') {
            descriptionAction = `Petit roque effectué par ${nomJoueurPl}`;
        } else if (coup.special === 'grand-roque') {
            descriptionAction = `Grand roque effectué par ${nomJoueurPl}`;
        } else {
            const coord = `${String.fromCharCode(97 + cFinal)}${8 - coup.l}`;
            descriptionAction = `${this.nomPieceFrancais(piece.type, couleurActuelle, true)} se déplace en ${coord}`;
        }

        if (coup.special === 'promotion') {
            piece.type = typePromotion;
            descriptionAction += ` et se promeut en ${this.nomPieceFrancais(typePromotion, couleurActuelle)}`;
        }

        if (piece.type === 'roi') {
            this.droitsRoque[couleurActuelle].petit = false;
            this.droitsRoque[couleurActuelle].grand = false;
        }
        if (piece.type === 'tour') {
            this.retirerDroitsRoqueTour(couleurActuelle, lOrig, cOrig);
        }
        if (pieceCapturee && pieceCapturee.type === 'tour') {
            this.retirerDroitsRoqueTour(adversaire, coup.l, coup.c);
        }

        if (coup.special === 'double-pas') {
            const dir = couleurActuelle === 'blanc' ? -1 : 1;
            this.cibleEnPassant = { l: lOrig + dir, c: cOrig };
        } else {
            this.cibleEnPassant = null;
        }

        this.dernierCoup = { orig: { l: lOrig, c: cOrig }, dest: { l: coup.l, c: cFinal } };

        const conserveTour = this.coupSupplementaire;
        this.coupSupplementaire = false;
        this.tour = conserveTour ? couleurActuelle : adversaire;

        return this.evaluerEtatApresAction(couleurActuelle, descriptionAction, conserveTour);
    }
}
