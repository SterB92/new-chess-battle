/* Gestion de l'affichage, du glisser-déposer des pièces et des cartes */
document.addEventListener('DOMContentLoaded', () => {
    const moteur = new MoteurEchecs();
    const cartes = new GestionnaireCartes();

    const elEchiquier = document.getElementById('echiquier');
    const elStatut = document.getElementById('message-statut');
    const elJournal = document.getElementById('journal-action');
    const elCapturesBlancs = document.getElementById('captures-par-blancs');
    const elCapturesNoirs = document.getElementById('captures-par-noirs');
    const btnReinitialiser = document.getElementById('btn-reinitialiser');
    const modalePromotion = document.getElementById('modale-promotion');
    const choixPromotion = document.getElementById('choix-promotion');

    const btnRegles = document.getElementById('btn-regles');
    const modaleRegles = document.getElementById('modale-regles');
    const btnFermerRegles = document.getElementById('btn-fermer-regles');
    const elCorpsRegles = document.getElementById('corps-regles');

    const btnPioche = document.getElementById('btn-pioche');
    const elCompteurPioche = document.getElementById('compteur-pioche');
    const elInfoPioche = document.getElementById('info-pioche');
    const elZoneDefausse = document.getElementById('zone-defausse');
    const elMainBlanc = document.getElementById('main-blanc');
    const elMainNoir = document.getElementById('main-noir');
    const elBlocMainBlanc = document.getElementById('bloc-main-blanc');
    const elBlocMainNoir = document.getElementById('bloc-main-noir');
    const elCompteurBlanc = document.getElementById('compteur-cartes-blanc');
    const elCompteurNoir = document.getElementById('compteur-cartes-noir');
    const elApercuCarte = document.getElementById('apercu-carte');
    const elApercuCarteTitre = elApercuCarte.querySelector('.apercu-carte-titre');
    const elApercuCarteTexte = document.getElementById('apercu-carte-texte');

    let pieceEnMain = null;
    let caseOrigine = null;
    let caseSurvolee = null;

    let carteEnMain = null;
    let numeroCarteGlissee = null;
    let minuteurMessageCentre = null;

    elCorpsRegles.innerHTML = ReglesJeu.obtenirHtmlRegles();

    btnRegles.addEventListener('click', () => {
        modaleRegles.classList.remove('cache');
    });

    btnFermerRegles.addEventListener('click', () => {
        modaleRegles.classList.add('cache');
    });

    modaleRegles.addEventListener('click', (evenement) => {
        if (evenement.target === modaleRegles) {
            modaleRegles.classList.add('cache');
        }
    });

    function afficherTout() {
        afficherPlateau();
        afficherZoneCartes();
    }

    function afficherPlateau() {
        elEchiquier.innerHTML = '';
        for (let l = 0; l < 8; l++) {
            for (let c = 0; c < 8; c++) {
                const caseDiv = document.createElement('div');
                const estClaire = (l + c) % 2 === 0;
                caseDiv.className = `case ${estClaire ? 'case-claire' : 'case-foncee'}`;

                if (moteur.dernierCoup) {
                    const { orig, dest } = moteur.dernierCoup;
                    if ((orig.l === l && orig.c === c) || (dest.l === l && dest.c === c)) {
                        caseDiv.classList.add('dernier-coup');
                    }
                }

                const piece = moteur.plateau[l][c];
                if (piece) {
                    const pieceDiv = document.createElement('div');
                    pieceDiv.className = 'piece';
                    pieceDiv.innerHTML = DessinsPieces.obtenirSvg(piece.type, piece.couleur);
                    pieceDiv.addEventListener('pointerdown', (e) => debuterGlisserPiece(e, l, c, pieceDiv, caseDiv));
                    caseDiv.appendChild(pieceDiv);
                }

                elEchiquier.appendChild(caseDiv);
            }
        }
        elCapturesBlancs.innerHTML = moteur.capturesParBlancs
            .map(p => DessinsPieces.obtenirSvg(p.type, p.couleur))
            .join('');
        elCapturesNoirs.innerHTML = moteur.capturesParNoirs
            .map(p => DessinsPieces.obtenirSvg(p.type, p.couleur))
            .join('');
    }

    function creerElementCarteFace(carte, estJouable) {
        const carteDiv = document.createElement('div');
        carteDiv.className = `carte-face ${estJouable ? '' : 'verrouillee'}`;
        const visuelPrincipal = carte.iconeSvg
            ? `<div class="carte-icone">${carte.iconeSvg}</div>`
            : `<span class="carte-numero">${carte.numero}</span>`;
        carteDiv.innerHTML = `
            ${visuelPrincipal}
            <span class="carte-libelle">${carte.libelleCourt}</span>
        `;
        return carteDiv;
    }

    function afficherZoneCartes() {
        elCompteurPioche.textContent = cartes.pioche.length;
        btnPioche.innerHTML = cartes.pioche.length > 0 ? cartes.obtenirSvgDosCarte() : '';
        const autorisePioche = !moteur.partieTerminee && cartes.peutPiocher(moteur.tour);
        btnPioche.disabled = !autorisePioche;

        if (moteur.partieTerminee) {
            elInfoPioche.textContent = 'Partie terminée';
        } else if (cartes.aJoueCarteCeTour) {
            elInfoPioche.textContent = 'Déplacez une pièce';
        } else if (cartes.pioche.length === 0) {
            elInfoPioche.textContent = 'Pioche vide';
        } else if (cartes.mains[moteur.tour].length >= 5) {
            elInfoPioche.textContent = 'Maximum 5 cartes';
        } else if (cartes.aPiocheCeTour) {
            elInfoPioche.textContent = 'Pioche effectuée';
        } else {
            elInfoPioche.textContent = 'Pioche obligatoire';
        }

        elBlocMainBlanc.classList.toggle('actif', moteur.tour === 'blanc');
        elBlocMainNoir.classList.toggle('actif', moteur.tour === 'noir');
        elCompteurBlanc.textContent = cartes.mains.blanc.length;
        elCompteurNoir.textContent = cartes.mains.noir.length;

        remplirMain(elMainBlanc, cartes.mains.blanc, 'blanc');
        remplirMain(elMainNoir, cartes.mains.noir, 'noir');

        if (cartes.carteDefaussee) {
            const defausseDiv = creerElementCarteFace(cartes.carteDefaussee, false);
            defausseDiv.addEventListener('pointerdown', (e) => afficherApercuSeul(e, cartes.carteDefaussee));
            elZoneDefausse.innerHTML = '';
            elZoneDefausse.appendChild(defausseDiv);
        } else {
            elZoneDefausse.innerHTML = '<span class="indice-defausse">Glissez une carte ici</span>';
        }
    }

    function remplirMain(conteneur, listeCartes, couleur) {
        conteneur.innerHTML = '';
        const estTourJoueur = !moteur.partieTerminee && moteur.tour === couleur && cartes.peutJouerCarte(couleur);

        listeCartes.forEach(carte => {
            const carteDiv = creerElementCarteFace(carte, estTourJoueur);
            if (estTourJoueur) {
                carteDiv.addEventListener('pointerdown', (e) => debuterGlisserCarte(e, carte, carteDiv));
            } else {
                carteDiv.addEventListener('pointerdown', (e) => afficherApercuSeul(e, carte));
            }
            conteneur.appendChild(carteDiv);
        });
    }

    /* Affichage de la fenêtre centrée sur l'échiquier (aperçu ou confirmation d'action) */
    function annulerMinuteurCentre() {
        if (minuteurMessageCentre) {
            clearTimeout(minuteurMessageCentre);
            minuteurMessageCentre = null;
        }
    }

    function afficherFenetreCentre(titre, texte, dureeMs = 0) {
        annulerMinuteurCentre();
        elApercuCarteTitre.textContent = titre;
        elApercuCarteTexte.textContent = texte;
        elApercuCarte.classList.remove('cache');

        if (dureeMs > 0) {
            minuteurMessageCentre = setTimeout(() => {
                elApercuCarte.classList.add('cache');
                minuteurMessageCentre = null;
            }, dureeMs);
        }
    }

    function ouvrirApercuCarte(carte) {
        afficherFenetreCentre('Action de la carte', carte.texteAction, 0);
    }

    function fermerApercuCarte() {
        annulerMinuteurCentre();
        elApercuCarte.classList.add('cache');
        window.removeEventListener('pointerup', fermerApercuCarte);
        window.removeEventListener('pointercancel', fermerApercuCarte);
    }

    function afficherApercuSeul(evenement, carte) {
        evenement.preventDefault();
        ouvrirApercuCarte(carte);
        window.addEventListener('pointerup', fermerApercuCarte);
        window.addEventListener('pointercancel', fermerApercuCarte);
    }

    /* Application de l'effet spécial d'une carte jouée */
    function appliquerEffetCarte(carteJouee) {
        const actionsPlateau = {
            suppressionAleatoire: () => moteur.supprimerPieceAdverseAleatoire(moteur.tour),
            ressusciterPiece: () => moteur.ressusciterPieceAleatoire(moteur.tour),
            teleportationAdverse: () => moteur.teleporterPieceAdverseAleatoire(moteur.tour),
            echangePosition: () => moteur.echangerPiecesJoueurAleatoire(moteur.tour)
        };

        if (actionsPlateau[carteJouee.action]) {
            const resultat = actionsPlateau[carteJouee.action]();
            if (resultat) {
                elJournal.textContent = resultat.descriptionAction;
                elStatut.textContent = resultat.statutMessage;
                elStatut.classList.toggle('alerte', resultat.estAlerte);
                afficherTout();
                afficherFenetreCentre('Action effectuée', resultat.messageCentre, 3500);
            }
            return;
        }

        if (carteJouee.action === 'volCarte') {
            const resultatVol = cartes.volerCarteAdversaire(moteur.tour);
            const reponse = moteur.construireReponseEffetCarte(moteur.tour, resultatVol.message);
            elJournal.textContent = reponse.descriptionAction;
            elStatut.textContent = reponse.statutMessage;
            elStatut.classList.toggle('alerte', reponse.estAlerte);
            afficherZoneCartes();
            afficherFenetreCentre('Action effectuée', reponse.messageCentre, 3500);
            return;
        }

        if (carteJouee.action === 'rejouerCoup') {
            moteur.activerRejouerCoup();
            elJournal.textContent = carteJouee.texteAction;
            if (!moteur.estEnEchec(moteur.plateau, moteur.tour)) {
                const nomJoueur = moteur.tour === 'blanc' ? 'Blancs' : 'Noirs';
                elStatut.textContent = `Tour des ${nomJoueur} - Jouez votre 1er coup (vous pourrez rejouer)`;
            }
            afficherZoneCartes();
            afficherFenetreCentre('Action de la carte', carteJouee.texteAction, 3000);
            return;
        }

        elJournal.textContent = carteJouee.texteAction;
        if (!moteur.estEnEchec(moteur.plateau, moteur.tour)) {
            const nomJoueur = moteur.tour === 'blanc' ? 'Blancs' : 'Noirs';
            elStatut.textContent = `Tour des ${nomJoueur} - Déplacez maintenant une pièce d'échecs`;
        }
        afficherZoneCartes();
        afficherFenetreCentre('Action effectuée', carteJouee.texteAction, 3000);
    }

    /* Gestion du glisser-déposer des cartes */
    function debuterGlisserCarte(evenement, carte, carteDiv) {
        evenement.preventDefault();
        ouvrirApercuCarte(carte);
        carteEnMain = carteDiv;
        numeroCarteGlissee = carte.numero;

        const rect = carteDiv.getBoundingClientRect();
        carteDiv.style.width = `${rect.width}px`;
        carteDiv.style.height = `${rect.height}px`;
        carteDiv.classList.add('en-deplacement');

        deplacerElementSousPointeur(carteEnMain, evenement.clientX, evenement.clientY);

        window.addEventListener('pointermove', surMouvementCarte, { passive: false });
        window.addEventListener('pointerup', surRelachementCarte);
        window.addEventListener('pointercancel', surRelachementCarte);
    }

    function estDansZoneDefausse(x, y) {
        const rect = elZoneDefausse.getBoundingClientRect();
        return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    }

    function surMouvementCarte(evenement) {
        evenement.preventDefault();
        if (!carteEnMain) return;
        deplacerElementSousPointeur(carteEnMain, evenement.clientX, evenement.clientY);
        elZoneDefausse.classList.toggle('survolee', estDansZoneDefausse(evenement.clientX, evenement.clientY));
    }

    function surRelachementCarte(evenement) {
        window.removeEventListener('pointermove', surMouvementCarte);
        window.removeEventListener('pointerup', surRelachementCarte);
        window.removeEventListener('pointercancel', surRelachementCarte);
        fermerApercuCarte();

        if (!carteEnMain) return;

        carteEnMain.classList.remove('en-deplacement');
        carteEnMain.style.width = '';
        carteEnMain.style.height = '';
        carteEnMain.style.left = '';
        carteEnMain.style.top = '';
        elZoneDefausse.classList.remove('survolee');

        const dansDefausse = estDansZoneDefausse(evenement.clientX, evenement.clientY);
        const numero = numeroCarteGlissee;

        carteEnMain = null;
        numeroCarteGlissee = null;

        if (dansDefausse) {
            const carteJouee = cartes.jouerCarte(moteur.tour, numero);
            if (carteJouee) {
                appliquerEffetCarte(carteJouee);
            }
        }
    }

    /* Gestion du glisser-déposer des pièces d'échecs */
    function obtenirCoordonneesCase(clientX, clientY) {
        const rect = elEchiquier.getBoundingClientRect();
        if (
            clientX < rect.left ||
            clientX > rect.right ||
            clientY < rect.top ||
            clientY > rect.bottom
        ) {
            return null;
        }
        const tailleCase = rect.width / 8;
        const c = Math.floor((clientX - rect.left) / tailleCase);
        const l = Math.floor((clientY - rect.top) / tailleCase);
        return (l >= 0 && l < 8 && c >= 0 && c < 8) ? { l, c } : null;
    }

    function deplacerElementSousPointeur(element, x, y) {
        element.style.left = `${x}px`;
        element.style.top = `${y}px`;
    }

    function nettoyerSurbrillanceCase() {
        if (caseSurvolee) {
            caseSurvolee.classList.remove('selectionnee');
            caseSurvolee = null;
        }
        if (caseOrigine) {
            const caseDepart = elEchiquier.children[caseOrigine.l * 8 + caseOrigine.c];
            if (caseDepart) caseDepart.classList.remove('selectionnee');
        }
    }

    function debuterGlisserPiece(evenement, l, c, pieceDiv, caseDiv) {
        if (moteur.partieTerminee) return;
        const piece = moteur.plateau[l][c];
        if (!piece || piece.couleur !== moteur.tour) return;

        if (cartes.doitPiocher(moteur.tour)) {
            const nomJoueur = moteur.tour === 'blanc' ? 'Les Blancs doivent' : 'Les Noirs doivent';
            elJournal.textContent = `${nomJoueur} d'abord piocher une carte !`;
            return;
        }

        fermerApercuCarte();
        evenement.preventDefault();
        pieceEnMain = pieceDiv;
        caseOrigine = { l, c };

        const rect = pieceDiv.getBoundingClientRect();
        pieceDiv.style.width = `${rect.width}px`;
        pieceDiv.style.height = `${rect.height}px`;
        pieceDiv.classList.add('en-deplacement');
        caseDiv.classList.add('selectionnee');

        deplacerElementSousPointeur(pieceEnMain, evenement.clientX, evenement.clientY);

        window.addEventListener('pointermove', surMouvementPiece, { passive: false });
        window.addEventListener('pointerup', surRelachementPiece);
        window.addEventListener('pointercancel', surRelachementPiece);
    }

    function surMouvementPiece(evenement) {
        evenement.preventDefault();
        if (!pieceEnMain) return;
        deplacerElementSousPointeur(pieceEnMain, evenement.clientX, evenement.clientY);

        if (caseSurvolee) {
            caseSurvolee.classList.remove('selectionnee');
            caseSurvolee = null;
        }

        const coords = obtenirCoordonneesCase(evenement.clientX, evenement.clientY);
        if (coords) {
            const cible = elEchiquier.children[coords.l * 8 + coords.c];
            if (cible) {
                cible.classList.add('selectionnee');
                caseSurvolee = cible;
            }
        }
    }

    function surRelachementPiece(evenement) {
        window.removeEventListener('pointermove', surMouvementPiece);
        window.removeEventListener('pointerup', surRelachementPiece);
        window.removeEventListener('pointercancel', surRelachementPiece);

        if (!pieceEnMain || !caseOrigine) return;

        pieceEnMain.classList.remove('en-deplacement');
        pieceEnMain.style.width = '';
        pieceEnMain.style.height = '';
        pieceEnMain.style.left = '';
        pieceEnMain.style.top = '';
        nettoyerSurbrillanceCase();

        const coordsCible = obtenirCoordonneesCase(evenement.clientX, evenement.clientY);
        const lOrig = caseOrigine.l;
        const cOrig = caseOrigine.c;

        pieceEnMain = null;
        caseOrigine = null;

        if (!coordsCible) return;

        const coups = moteur.obtenirCoupsLegaux(lOrig, cOrig);
        const coupValide = coups.find(cp => cp.l === coordsCible.l && cp.c === coordsCible.c);

        if (!coupValide) return;

        if (coupValide.special === 'promotion') {
            demanderPromotion(lOrig, cOrig, coordsCible.l, coordsCible.c);
        } else {
            const resultat = moteur.executerCoup(lOrig, cOrig, coordsCible.l, coordsCible.c);
            terminerTourJoueur(resultat);
        }
    }

    function demanderPromotion(lOrig, cOrig, lDest, cDest) {
        const couleur = moteur.tour;
        const options = ['dame', 'tour', 'fou', 'cavalier'];
        choixPromotion.innerHTML = '';

        options.forEach(type => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.innerHTML = DessinsPieces.obtenirSvg(type, couleur);
            btn.addEventListener('click', () => {
                modalePromotion.classList.add('cache');
                const resultat = moteur.executerCoup(lOrig, cOrig, lDest, cDest, type);
                terminerTourJoueur(resultat);
            });
            choixPromotion.appendChild(btn);
        });

        modalePromotion.classList.remove('cache');
    }

    function terminerTourJoueur(resultat) {
        if (!resultat) return;
        if (resultat.tourConserve) {
            elStatut.textContent = resultat.statutMessage;
            elStatut.classList.toggle('alerte', resultat.estAlerte);
            elJournal.textContent = resultat.descriptionAction;
            afficherTout();
            return;
        }

        cartes.nouveauTour();
        const nomAdversaire = moteur.tour === 'blanc' ? 'Blancs' : 'Noirs';
        if (!moteur.partieTerminee && !resultat.estAlerte && cartes.doitPiocher(moteur.tour)) {
            elStatut.textContent = `Tour des ${nomAdversaire} - Piochez obligatoirement une carte`;
        } else {
            elStatut.textContent = resultat.statutMessage;
        }
        elStatut.classList.toggle('alerte', resultat.estAlerte);
        elJournal.textContent = resultat.descriptionAction;
        afficherTout();
    }

    btnPioche.addEventListener('click', () => {
        if (moteur.partieTerminee) return;
        const cartePiochee = cartes.piocher(moteur.tour);
        if (cartePiochee) {
            const nomJoueur = moteur.tour === 'blanc' ? 'Les Blancs' : 'Les Noirs';
            elJournal.textContent = `${nomJoueur} piochent une carte`;
            if (!moteur.estEnEchec(moteur.plateau, moteur.tour)) {
                elStatut.textContent = `Tour des ${moteur.tour === 'blanc' ? 'Blancs' : 'Noirs'} - Jouez une carte ou déplacez une pièce`;
            }
            afficherZoneCartes();
        }
    });

    btnReinitialiser.addEventListener('click', () => {
        fermerApercuCarte();
        moteur.reinitialiser();
        cartes.reinitialiser();
        elStatut.textContent = 'Tour des Blancs - Piochez obligatoirement une carte';
        elStatut.classList.remove('alerte');
        elJournal.textContent = 'Nouvelle partie commencée';
        afficherTout();
    });

    afficherTout();
});
