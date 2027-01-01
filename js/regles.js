/* Contenu des règles officielles des échecs et de la variante cartes */
const ReglesJeu = (() => {
    const SECTIONS = [
        {
            titre: "1. Principe général et manipulation",
            points: [
                "NewChessBattle se joue à deux joueurs sur le même écran, sans horloge.",
                "Les Blancs commencent la partie.",
                "Pour déplacer une pièce d'échecs : maintenez appuyé sur votre pièce, faites-la glisser jusqu'à la case souhaitée puis relâchez.",
                "Les pièces capturées s'affichent automatiquement dans les deux blocs en haut de l'écran et chaque coup est décrit au-dessus de l'échiquier."
            ]
        },
        {
            titre: "2. Règles du jeu d'échecs",
            points: [
                "Pion : avance d'une case (ou de deux cases depuis sa position de départ) et capture en diagonale d'une case. Arrivé au bout de l'échiquier, il est promu en Dame, Tour, Fou ou Cavalier.",
                "Tour : se déplace horizontalement et verticalement d'autant de cases libres que souhaité.",
                "Cavalier : se déplace en L (deux cases dans une direction puis une case perpendiculaire) et saute par-dessus les autres pièces.",
                "Fou : se déplace en diagonale d'autant de cases libres que souhaité.",
                "Dame : combine les déplacements de la Tour et du Fou.",
                "Roi : se déplace d'une case dans toutes les directions sans jamais se mettre en échec.",
                "Coups spéciaux : le petit roque et le grand roque sont autorisés si ni le Roi ni la Tour n'ont bougé, si les cases intermédiaires sont vides et non attaquées, et si le Roi n'est pas en échec (glissez le Roi de 2 cases vers la Tour ou directement sur la Tour). La prise en passant est également gérée.",
                "Fin de partie : la partie s'achève immédiatement sur un Échec et mat (victoire du joueur attaquant) ou un Pat (partie nulle si le joueur n'a aucun coup légal et n'est pas en échec)."
            ]
        },
        {
            titre: "3. Règles des cartes (paquet de 25 cartes)",
            points: [
                "Pioche obligatoire en début de tour : tant que vous avez moins de 5 cartes en main et que la pioche n'est pas vide, vous devez piocher 1 carte avant de pouvoir déplacer une pièce d'échecs.",
                "Maximum 5 cartes : chaque joueur peut détenir au maximum 5 cartes face visible devant lui sous l'échiquier.",
                "Lire une carte : maintenez appuyé sur n'importe quelle carte pour afficher son action en grand au centre de l'échiquier.",
                "Quand jouer une carte : vous devez obligatoirement posséder 5 cartes en main pour avoir le droit d'en jouer une.",
                "Comment jouer une carte : avant de déplacer votre pièce d'échecs, glissez l'une de vos 5 cartes vers l'emplacement « Carte jouée » à gauche de l'échiquier. Vous ne piochez pas après avoir joué une carte : vous déplacez directement votre pièce, et vous piocherez au tour suivant pour compléter votre main.",
                "Cartes Croix rouge — Suppression (cartes 1, 4, 7, 10, 13, 16, 19, 22) : lorsque vous jouez l'une de ces cartes, une pièce adverse présente sur l'échiquier (hors Roi) est choisie au hasard, retirée immédiatement du plateau et ajoutée à vos pièces capturées avant que vous ne jouiez votre coup.",
                "Cartes Flèche bleue circulaire — Rejouer (cartes 2, 8, 14, 20, 23) : lorsque vous jouez l'une de ces cartes, vous pouvez jouer deux coups consécutifs durant votre tour (sauf si votre premier coup met l'adversaire échec et mat).",
                "Cartes Zombie — Résurrection (cartes 3, 9, 15, 18, 24) : lorsque vous jouez l'une de ces cartes, l'une de vos pièces capturées est choisie au hasard et replacée sur sa case d'origine (ou sur la case libre la plus proche à gauche ou à droite sur sa ligne de départ).",
                "Cartes Téléportation violette — Téléportation (cartes 11, 17, 25) : lorsque vous jouez l'une de ces cartes, une pièce adverse présente sur l'échiquier (hors Roi) est choisie au hasard et téléportée immédiatement sur une case libre aléatoire du plateau.",
                "Cartes Flèches inversées orange — Échange de position (cartes 5, 6, 21) : lorsque vous jouez l'une de ces cartes, deux de vos pièces présentes sur l'échiquier (hors Roi) sont choisies au hasard et échangent immédiatement leurs cases.",
                "Carte Masque vert — Vol de carte (carte 12) : lorsque vous jouez cette carte, vous volez au hasard une carte dans la main de votre adversaire pour l'ajouter à la vôtre."
            ]
        }
    ];

    function obtenirHtmlRegles() {
        return SECTIONS.map(section => {
            const liste = section.points.map(p => `<li>${p}</li>`).join('');
            return `<section><h3>${section.titre}</h3><ul>${liste}</ul></section>`;
        }).join('');
    }

    return { obtenirHtmlRegles };
})();
