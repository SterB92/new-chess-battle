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

    function afficherPlateau() {
        elEchiquier.innerHTML = '';
        for (let l = 0; l < 8; l++) {
            for (let c = 0; c < 8; c++) {
                const caseDiv = document.createElement('div');
                const estClaire = (l + c) % 2 === 0;
                caseDiv.className = `case ${estClaire ? 'case-claire' : 'case-foncee'}`;
                caseDiv.dataset.ligne = l;
                caseDiv.dataset.colonne = c;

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

        window.addEventListener('pointermove', surMouvementPointeur);
        window.addEventListener('pointerup', surRelachementPointeur);
    }

    function deplacerPieceSousPointeur(x, y) {
        if (!pieceEnMain) return;
        pieceEnMain.style.left = `${x}px`;
        pieceEnMain.style.top = `${y}px`;
    }

    function surMouvementPointeur(evenement) {
        deplacerPieceSousPointeur(evenement.clientX, evenement.clientY);
    }

    function surRelachementPointeur(evenement) {
        window.removeEventListener('pointermove', surMouvementPointeur);
        window.removeEventListener('pointerup', surRelachementPointeur);

        if (!pieceEnMain || !caseOrigine) return;

        pieceEnMain.classList.remove('en-deplacement');
        pieceEnMain.style.width = '';
        pieceEnMain.style.height = '';
        pieceEnMain.style.left = '';
        pieceEnMain.style.top = '';

        const elementSousPointeur = document.elementFromPoint(evenement.clientX, evenement.clientY);
        const caseCible = elementSousPointeur ? elementSousPointeur.closest('.case') : null;

        if (caseCible) {
            const lDest = parseInt(caseCible.dataset.ligne, 10);
            const cDest = parseInt(caseCible.dataset.colonne, 10);
            const coups = moteur.obtenirCoupsLegaux(caseOrigine.l, caseOrigine.c);
            const coupValide = coups.find(cp => cp.l === lDest && cp.c === cDest);

            if (coupValide && coupValide.special === 'promotion') {
                demanderPromotion(caseOrigine.l, caseOrigine.c, lDest, cDest);
            } else if (coupValide) {
                const resultat = moteur.executerCoup(caseOrigine.l, caseOrigine.c, lDest, cDest);
                actualiserAnnonces(resultat);
            }
        }

        pieceEnMain = null;
        caseOrigine = null;
        afficherPlateau();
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
