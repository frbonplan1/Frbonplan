/* =====================================================================
   CONCOURS 1 500 MEMBRES — RÉGLAGES (le SEUL fichier à modifier)
   ---------------------------------------------------------------------
   Ce fichier est lu par concours.html ET par index.html.
   Modifie uniquement les valeurs ci-dessous, puis push sur GitHub.
   ===================================================================== */

// 1) Nombre de membres : il se met à jour TOUT SEUL (fichier membres.json,
//    actualisé par GitHub toutes les 30 min). Le chiffre ci-dessous ne sert
//    que de secours si la mise à jour automatique ne répond pas.
const currentMembers = 1386;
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
