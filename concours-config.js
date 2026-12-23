/* =====================================================================
   CONCOURS 1 500 MEMBRES — RÉGLAGES (le SEUL fichier à modifier)
   ---------------------------------------------------------------------
   Ce fichier est lu par concours.html ET par index.html.
   Modifie uniquement les valeurs ci-dessous, puis push sur GitHub.
   ===================================================================== */

// 1) Nombre de membres : il se met à jour TOUT SEUL (fichier membres.json,
//    actualisé par GitHub toutes les 30 min). Le chiffre ci-dessous ne sert
//    que de secours si la mise à jour automatique ne répond pas.
const currentMembers = 1402;
const targetMembers = 1500;

// 2) État de la page concours :
//    "EN_COURS"        -> compteur + conditions + boutons de participation
//    "TIRAGE_OUVERT"   -> la roue de tirage apparaît sur la page
//    "GAGNANT_DESIGNE" -> bannière officielle avec le gagnant ci-dessous
const drawState = "EN_COURS";

// 3) Pseudo du gagnant officiel (utilisé seulement en "GAGNANT_DESIGNE")
const officialWinner = "@...";

// 4) Liste des participants VALIDÉS (tickets : 1, 2, 15 ou 25)
//    Une ligne par personne, entre les crochets. Garde bien la virgule à la fin.
//    Modèle à copier :   { pseudo: "@pseudo", tickets: 15 },
const participants = [

];

// 5) Lien de ton DM Telegram (pour l'envoi des captures et la réclamation du lot)
//    Remplace par ton lien perso, ex. "https://t.me/TonPseudo"
const telegramDM = "https://t.me/Frbonplan26";

// 6) Lien de ton formulaire d'inscription (Google Forms, Tally…)
//    Laisse "" tant que le formulaire n'existe pas : le bouton sera masqué.
const formulaireInscription = "https://forms.gle/C7dHkeRghzk8jYL89";

// Liens fixes (normalement rien à changer)
const telegramChannel = "https://t.me/promohacoo";
const tiktokProfile = "https://www.tiktok.com/@frbonplan";

/* =====================================================================
   FORMATION — RÉGLAGES DE L'OFFRE (utilisés par toutes les pages)
   ---------------------------------------------------------------------
   Les prix ici doivent TOUJOURS être les mêmes que sur Payhip.
   Avant la date de fin : le site affiche le prix de lancement, un compte
   à rebours, et le bouton applique le code automatiquement.
   Après la date de fin : le site affiche le prix normal, sans code.
   ===================================================================== */
const formationPrixNormal = 49.99;   // prix du produit sur Payhip (€)
const formationPrixLancement = 49.99; // prix promo avec code (€) : mets le même que le prix normal = pas de promo
const formationCode = "PREMIUM2027";  // code promo Payhip
const formationFinOffre = "2026-12-24T23:59:00+01:00"; // fin de l'offre promo (ignorée s'il n'y a pas de promo)
const formationLien = "https://payhip.com/b/TSkIH";
