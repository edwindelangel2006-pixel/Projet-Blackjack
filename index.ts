// Création des cartes
type Carte = number | string;

const cartes: Carte[] = [
    2, 3, 4, 5, 6, 7, 8, 9, 10, "J", "D", "K", "A"
];

const couleurs = ["Coeur", "Carreau", "Pique", "Trèfle"];

const paquet: Carte[] = [];

// Paramètres de la simulation
const capitalInitial = 100;
const miseMinimum = 2;
const nombreSimulations = 100;
const maximumParties = 100000;

let capital = capitalInitial;
let cartesUtilisees = 0;
let compteCourant = 0;
let limite = 0;

let simulationsGagnees = 0;
let simulationsPerdues = 0;
let simulationsInachevees = 0;
let totalParties = 0;

// Créer et mélanger les six paquets
function remelanger(): void {

    paquet.length = 0;

    for (let i = 0; i < 6; i++) {
        for (const couleur of couleurs) {
            for (const carte of cartes) {
                paquet.push(carte);
            }
        }
    }

    cartesUtilisees = 0;
    compteCourant = 0;

    limite = Math.floor(Math.random() * 21) + 280;
}

// Tirer une carte au hasard
function tirerCarte(): Carte {

    if (paquet.length === 0) {
        throw new Error("Le sabot est vide !");
    }

    const index = Math.floor(Math.random() * paquet.length);
    const carte = paquet.splice(index, 1)[0];

    cartesUtilisees++;

    // Comptage des cartes Hi-Lo
    if (
        typeof carte === "number" &&
        carte >= 2 &&
        carte <= 6
    ) {
        compteCourant++;
    } else if (
        carte === 10 ||
        typeof carte === "string"
    ) {
        compteCourant--;
    }

    return carte;
}

// Calculer les points
function calculerPoints(main: Carte[]): number {

    let points = 0;
    let as = 0;

    for (const carte of main) {

        if (typeof carte === "number") {
            points += carte;

        } else if (carte === "A") {
            points += 11;
            as++;

        } else {
            points += 10;
        }
    }

    // L'As vaut 1 si le total dépasse 21
    while (points > 21 && as > 0) {
        points -= 10;
        as--;
    }

    return points;
}

// Détecter un Blackjack naturel
function estBlackjack(main: Carte[]): boolean {

    return main.length === 2 &&
        calculerPoints(main) === 21;
}

// Conseiller une action au joueur
function conseillerAction(
    main: Carte[],
    carteCroupier: Carte,
    partageAutorise: boolean = true,
    doubleAutorise: boolean = true
): string {

    const points = calculerPoints(main);

    const valeurCroupier =
        calculerPoints([carteCroupier]);

    const estPaire =
        main.length === 2 &&
        calculerPoints([main[0]]) ===
        calculerPoints([main[1]]);

    const estSouple =
        main.includes("A") &&
        calculerPoints(
            main.map(carte => carte === "A" ? 1 : carte)
        ) + 10 === points;

    const peutDoubler =
        main.length === 2 && doubleAutorise;

    if (points > 21) {
        return "Perdu";
    }

    if (points === 21) {
        return "Rester";
    }

    // Stratégie des paires
    if (estPaire && partageAutorise) {

        // Paire d'As ou de 8
        if (main[0] === "A" || main[0] === 8) {
            return "Partager";
        }

        // Paire de 10
        if (calculerPoints([main[0]]) === 10) {
            return "Rester";
        }

        // Paire de 9
        if (main[0] === 9) {

            if (
                valeurCroupier <= 6 ||
                valeurCroupier === 8 ||
                valeurCroupier === 9
            ) {
                return "Partager";
            }

            return "Rester";
        }

        // Paires de 2, 3 et 7
        if (
            main[0] === 2 ||
            main[0] === 3 ||
            main[0] === 7
        ) {
            if (valeurCroupier <= 7) {
                return "Partager";
            }

            return "Tirer une carte";
        }

        // Paire de 6
        if (main[0] === 6) {

            if (valeurCroupier <= 6) {
                return "Partager";
            }

            return "Tirer une carte";
        }

        // Paire de 4
        if (main[0] === 4) {

            if (
                valeurCroupier === 5 ||
                valeurCroupier === 6
            ) {
                return "Partager";
            }

            return "Tirer une carte";
        }
    }

    // Stratégie des mains souples
    if (estSouple) {

        if (points >= 19) {
            return "Rester";
        }

        // A-7
        if (points === 18) {

            if (valeurCroupier <= 6 && peutDoubler) {
                return "Doubler";
            }

            if (valeurCroupier <= 8) {
                return "Rester";
            }

            return "Tirer une carte";
        }

        // A-6
        if (points === 17) {

            if (
                valeurCroupier >= 3 &&
                valeurCroupier <= 6 &&
                peutDoubler
            ) {
                return "Doubler";
            }

            return "Tirer une carte";
        }

        // A-4 et A-5
        if (points === 15 || points === 16) {

            if (
                valeurCroupier >= 4 &&
                valeurCroupier <= 6 &&
                peutDoubler
            ) {
                return "Doubler";
            }

            return "Tirer une carte";
        }

        // A-2 et A-3
        if (points === 13 || points === 14) {

            if (
                valeurCroupier >= 5 &&
                valeurCroupier <= 6 &&
                peutDoubler
            ) {
                return "Doubler";
            }

            return "Tirer une carte";
        }

        return "Tirer une carte";
    }

    // Stratégie des mains dures
    if (points >= 17) {
        return "Rester";
    }

    if (points >= 13 && points <= 16) {

        if (valeurCroupier <= 6) {
            return "Rester";
        }

        return "Tirer une carte";
    }

    if (points === 12) {

        if (
            valeurCroupier >= 4 &&
            valeurCroupier <= 6
        ) {
            return "Rester";
        }

        return "Tirer une carte";
    }

    if (points === 10 || points === 11) {

        if (valeurCroupier <= 9 && peutDoubler) {
            return "Doubler";
        }

        return "Tirer une carte";
    }

    if (points === 9) {

        if (
            valeurCroupier >= 3 &&
            valeurCroupier <= 6 &&
            peutDoubler
        ) {
            return "Doubler";
        }
    }

    return "Tirer une carte";
}

// Déterminer le gagnant
function determinerGagnant(
    pointsJoueur: number,
    pointsCroupier: number,
    blackjackJoueur: boolean,
    blackjackCroupier: boolean
): string {

    if (blackjackJoueur && blackjackCroupier) {
        return "Égalité : double Blackjack !";
    }

    if (blackjackJoueur) {
        return "Le joueur a gagné avec un Blackjack !";
    }

    if (blackjackCroupier) {
        return "Le croupier a gagné avec un Blackjack !";
    }

    if (pointsJoueur > 21) {
        return "Le joueur a perdu !";
    }

    if (pointsCroupier > 21) {
        return "Le joueur a gagné !";
    }

    if (pointsJoueur > pointsCroupier) {
        return "Le joueur a gagné !";
    }

    if (pointsJoueur < pointsCroupier) {
        return "Le croupier a gagné !";
    }

    return "Égalité !";
}

// Lancer les simulations
for (
    let simulation = 1;
    simulation <= nombreSimulations;
    simulation++
) {

    capital = capitalInitial;

    remelanger();

    let partie = 0;

    // Limiter le nombre de parties
    while (
        capital >= miseMinimum &&
        capital < capitalInitial * 2 &&
        partie < maximumParties
        ) {

        // Vérifier le nombre de cartes restantes
        if (
            cartesUtilisees >= limite ||
            paquet.length < 40
        ) {
            remelanger();
        }

        partie++;
        totalParties++;

        const mise = miseMinimum;

        capital -= mise;

        // Distribuer les cartes
        const joueur: Carte[] = [
            tirerCarte(),
            tirerCarte()
        ];

        const croupier: Carte[] = [
            tirerCarte()
        ];

        const mainsJoueur: Carte[][] = [joueur];
        const misesJoueur: number[] = [mise];

        let splitAs = false;

        // Séparer une paire
        if (
            conseillerAction(joueur, croupier[0]) ===
            "Partager" &&
            capital >= mise
        ) {

            const carte1 = joueur[0];
            const carte2 = joueur[1];

            splitAs = carte1 === "A" && carte2 === "A";

            mainsJoueur.length = 0;

            mainsJoueur.push([
                carte1,
                tirerCarte()
            ]);

            mainsJoueur.push([
                carte2,
                tirerCarte()
            ]);

            misesJoueur.push(mise);

            capital -= mise;
        }

        // Tour du joueur
        for (let i = 0; i < mainsJoueur.length; i++) {

            const main = mainsJoueur[i];

            // Après un split d'As,
            // une seule carte est autorisée
            if (splitAs) {
                continue;
            }

            while (calculerPoints(main) < 21) {

                const action = conseillerAction(
                    main,
                    croupier[0],
                    false,
                    capital >= misesJoueur[i]
                );

                if (action === "Tirer une carte") {

                    main.push(tirerCarte());

                } else if (action === "Doubler") {

                    capital -= misesJoueur[i];

                    misesJoueur[i] *= 2;

                    main.push(tirerCarte());

                    break;

                } else {

                    break;
                }
            }
        }

        // Deuxième carte du croupier
        croupier.push(tirerCarte());

        // Le croupier tire jusqu'à 17 points
        while (
            calculerPoints(croupier) < 17 &&
            mainsJoueur.some(
                main => calculerPoints(main) <= 21
            ) &&
            !(
                mainsJoueur.length === 1 &&
                estBlackjack(joueur)
            )
            ) {

            croupier.push(tirerCarte());
        }

        // Résultat de chaque main
        for (let i = 0; i < mainsJoueur.length; i++) {

            const main = mainsJoueur[i];

            const resultat = determinerGagnant(
                calculerPoints(main),
                calculerPoints(croupier),
                mainsJoueur.length === 1 &&
                estBlackjack(main),
                estBlackjack(croupier)
            );

            // Paiement des gains
            if (
                resultat ===
                "Le joueur a gagné avec un Blackjack !"
            ) {

                capital += misesJoueur[i] * 2.5;

            } else if (
                resultat === "Le joueur a gagné !"
            ) {

                capital += misesJoueur[i] * 2;

            } else if (
                resultat.startsWith("Égalité")
            ) {

                capital += misesJoueur[i];
            }
        }
    }

    // Résultat de la simulation
    let statut: string;

    if (capital >= capitalInitial * 2) {

        simulationsGagnees++;
        statut = "Gagnée";

    } else if (capital < miseMinimum) {

        simulationsPerdues++;
        statut = "Perdue";

    } else {

        simulationsInachevees++;
        statut = "Limite de parties atteinte";
    }

    // Afficher uniquement le résumé
    console.log(
        "Simulation", simulation,
        "| Parties :", partie,
        "| Capital final :", capital,
        "| Résultat :", statut
    );
}

// Rapport final
console.log("");
console.log("========== RAPPORT FINAL ==========");

console.log(
    "Nombre de simulations :",
    nombreSimulations
);

console.log(
    "Nombre total de parties :",
    totalParties
);

console.log(
    "Simulations gagnées :",
    simulationsGagnees
);

console.log(
    "Simulations perdues :",
    simulationsPerdues
);

console.log(
    "Simulations inachevées :",
    simulationsInachevees
);

console.log(
    "Taux de réussite :",
    (simulationsGagnees / nombreSimulations * 100)
        .toFixed(2) + "%"
);

console.log(
    "Ratio victoires / défaites :",
    simulationsPerdues === 0
        ? "Non défini"
        : (simulationsGagnees / simulationsPerdues)
            .toFixed(2)
);
console.log(
    "Nombre moyen de parties :",
    (totalParties / nombreSimulations).toFixed(2)
);

console.log(
    "Simulations terminées :",
    simulationsGagnees + simulationsPerdues
);

console.log(
    "Taux de simulations terminées :",
    (
        (simulationsGagnees + simulationsPerdues)
        / nombreSimulations * 100
    ).toFixed(2) + "%"
);
console.log("===================================");