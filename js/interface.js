/* Gestion de l'affichage et du glisser-déposer (maintien appuyé) */
document.addEventListener('DOMContentLoaded', () => {
    const moteur = new MoteurEchecs();
    const elEchiquier = document.getElementById('echiquier');
    const elStatut = document.getElementById('message-statut');
    const elJournal = document.getElementById('journal-action');
    const elCapturesBlancs = document.getElementById('captures-par-blancs');
    const elCapturesNoirs = document.getElementById('captures-par-noirs');
    const btnReinitialiser = document.getElementById('btn-reinitialiser');
    const modalePromotion = document.getElementById('modale-promotion');
    const choixPromotion = document.getElementById('choix-promotion');

    let pieceEnMain = null;
    let caseOrigine = null;
    let caseSurvolee = null;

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
                    pieceDiv.addEventListener('pointerdown', (e) => debuterGlisser(e, l, c, pieceDiv, caseDiv));
                    caseDiv.appendChild(pieceDiv);
                }

                elEchiquier.appendChild(caseDiv);
            }
        }
        afficherCaptures();
    }

    function afficherCaptures() {
        elCapturesBlancs.innerHTML = moteur.capturesParBlancs
            .map(p => DessinsPieces.obtenirSvg(p.type, p.couleur))
            .join('');
        elCapturesNoirs.innerHTML = moteur.capturesParNoirs
            .map(p => DessinsPieces.obtenirSvg(p.type, p.couleur))
            .join('');
    }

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

    function nettoyerSurbrillance() {
        if (caseSurvolee) {
            caseSurvolee.classList.remove('selectionnee');
            caseSurvolee = null;
        }
        if (caseOrigine) {
            const caseDepart = elEchiquier.children[caseOrigine.l * 8 + caseOrigine.c];
            if (caseDepart) caseDepart.classList.remove('selectionnee');
        }
    }

    function debuterGlisser(evenement, l, c, pieceDiv, caseDiv) {
        if (moteur.partieTerminee) return;
        const piece = moteur.plateau[l][c];
        if (!piece || piece.couleur !== moteur.tour) return;

        evenement.preventDefault();
        pieceEnMain = pieceDiv;
        caseOrigine = { l, c };

        const rect = pieceDiv.getBoundingClientRect();
        pieceDiv.style.width = `${rect.width}px`;
        pieceDiv.style.height = `${rect.height}px`;
        pieceDiv.classList.add('en-deplacement');
        caseDiv.classList.add('selectionnee');

        deplacerPieceSousPointeur(evenement.clientX, evenement.clientY);

        window.addEventListener('pointermove', surMouvementPointeur, { passive: false });
        window.addEventListener('pointerup', surRelachementPointeur);
        window.addEventListener('pointercancel', surRelachementPointeur);
    }

    function deplacerPieceSousPointeur(x, y) {
        if (!pieceEnMain) return;
        pieceEnMain.style.left = `${x}px`;
        pieceEnMain.style.top = `${y}px`;

        if (caseSurvolee) {
            caseSurvolee.classList.remove('selectionnee');
            caseSurvolee = null;
        }

        const coords = obtenirCoordonneesCase(x, y);
        if (coords) {
            const cible = elEchiquier.children[coords.l * 8 + coords.c];
            if (cible) {
                cible.classList.add('selectionnee');
                caseSurvolee = cible;
            }
        }
    }

    function surMouvementPointeur(evenement) {
        evenement.preventDefault();
        deplacerPieceSousPointeur(evenement.clientX, evenement.clientY);
    }

    function surRelachementPointeur(evenement) {
        window.removeEventListener('pointermove', surMouvementPointeur);
        window.removeEventListener('pointerup', surRelachementPointeur);
        window.removeEventListener('pointercancel', surRelachementPointeur);

        if (!pieceEnMain || !caseOrigine) return;

        pieceEnMain.classList.remove('en-deplacement');
        pieceEnMain.style.width = '';
        pieceEnMain.style.height = '';
        pieceEnMain.style.left = '';
        pieceEnMain.style.top = '';
        nettoyerSurbrillance();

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
            actualiserAnnonces(resultat);
            afficherPlateau();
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
                actualiserAnnonces(resultat);
                afficherPlateau();
            });
            choixPromotion.appendChild(btn);
        });

        modalePromotion.classList.remove('cache');
    }

    function actualiserAnnonces(resultat) {
        if (!resultat) return;
        elStatut.textContent = resultat.statutMessage;
        elStatut.classList.toggle('alerte', resultat.estAlerte);
        elJournal.textContent = resultat.descriptionAction;
    }

    btnReinitialiser.addEventListener('click', () => {
        moteur.reinitialiser();
        elStatut.textContent = 'Tour des Blancs - Maintenez appuyé sur une pièce pour la déplacer';
        elStatut.classList.remove('alerte');
        elJournal.textContent = 'Nouvelle partie commencée';
        afficherPlateau();
    });

    afficherPlateau();
});
