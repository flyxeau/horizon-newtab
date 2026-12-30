<div align="center">
  <img src="assets/horizon.png" width="100%" alt="Horizon • Un paysage à chaque nouvel onglet" />
  <br><br>
  <a href="https://addons.mozilla.org/fr/firefox/addon/horizon-newtab-flyxeau/"><img src="https://img.shields.io/badge/Installer_sur_Firefox-5930A6?style=for-the-badge&amp;logo=firefoxbrowser&amp;logoColor=white" alt="Installer sur Firefox" /></a> &nbsp;
  <a href="https://chromewebstore.google.com/detail/ljognebedhcbceamknfhkjdopieopgcl"><img src="https://img.shields.io/badge/Installer_sur_Chrome-2457B8?style=for-the-badge&amp;logo=googlechrome&amp;logoColor=white" alt="Installer sur Chrome" /></a>
  <br><br>
  <a href="#installation"><b>Installation</b></a> &nbsp; · &nbsp;
  <a href="#personnalisation"><b>Personnalisation</b></a> &nbsp; · &nbsp;
  <a href="PRIVACY.md"><b>Confidentialité</b></a> &nbsp; · &nbsp;
  <a href="BUILD.md"><b>Développement</b></a>
</div>

<br>

**Horizon** remplace le nouvel onglet de Firefox et Chrome par un paysage en pixel art. Le soleil traverse les montagnes au fil des heures. Le soir, les étoiles apparaissent au-dessus des sapins.

L’horloge, les raccourcis et les animations fonctionnent hors ligne. La barre de recherche utilise le moteur par défaut du navigateur.

## Horizon 1.6

![Accueil en hiver avec cadran analogique, heure de Tokyo et dossier Homelab](assets/accueil.png)

**Compose ton nouvel onglet.** Dans le Studio, essaie une horloge, une couleur d’accent ou une saison. Dans la bibliothèque, épingle les applications que tu veux garder à portée de clic et regroupe les autres par dossier.

| Studio · Couleurs et apparence | Horloge · Cadran et deuxième fuseau |
| :---: | :---: |
| ![Studio avec la palette Lilas et un accent ambre](assets/studio.png) | ![Choix du cadran analogique et du fuseau de Tokyo](assets/cadran.png) |
| **Applications · Bibliothèque et épingles** | **Pomodoro · Travail et pauses** |
| ![Bibliothèque des applications](assets/bibliotheque.png) | ![Cycle de concentration en cours](assets/pomodoro.png) |

**Garde le fil de ta session.** Clique sur l’horloge pour lancer un Pomodoro, puis passe aux notes. Le décompte reste visible dans le carnet.

![Carnet avec recherche, note épinglée et minuteur actif](assets/carnet.png)

## Du matin au soir

<table>
<tr><td width="50%"><img src="assets/matin.png" alt="Horizon à l’aube en mode clair"></td><td width="50%"><img src="assets/nuit.png" alt="Horizon sous un ciel étoilé en mode sombre"></td></tr>
<tr><td align="center"><b>07 h 12</b> · Lever du soleil</td><td align="center"><b>22 h 35</b> · Nuit étoilée</td></tr>
</table>

## Les quatre palettes

À 23 h 15, le même paysage prend quatre teintes. La palette colore aussi les nuages, la pluie et les fenêtres de réglages. En mode clair, le ciel nocturne se fond progressivement derrière les raccourcis.

| Alpin · Bleu glacier | Forêt · Vert sapin |
| :---: | :---: |
| ![Alpin sous les étoiles](assets/alpin.png) | ![Forêt sous les nuages](assets/foret.png) |
| **Lilas · Lavande** | **Argile · Terre cuite** |
| ![Lilas sous la pluie](assets/lilas.png) | ![Argile au clair de lune](assets/argile.png) |

Le panorama garde ses proportions quand tu ajoutes une deuxième rangée de raccourcis. La météo s’affiche en haut à droite pour laisser la date centrée sous l’horloge.

## Le paysage suit la journée

Choisis une ville dans les réglages ou autorise ta position pour suivre les horaires du soleil au fil des saisons. Tu peux aussi garder des horaires fixes. Les thèmes clair et sombre suivent le navigateur, indépendamment de la lumière du ciel.

Le vent déplace les nuages, les flocons dérivent et la brume se glisse entre les crêtes. Les animations se mettent en pause quand l’onglet est masqué et respectent la préférence de réduction des mouvements.

![Aperçus des nuages, de la pluie, du brouillard, de la neige, de l’orage et du ciel dégagé](assets/meteo.png)

> La météo en direct est facultative. Une fois activée, elle utilise [Open-Meteo](https://open-meteo.com/) avec des coordonnées arrondies. Les six ambiances ci-dessus sont des simulations locales.

## Installation

**Chrome** · Ouvre la [fiche d’Horizon sur le Chrome Web Store](https://chromewebstore.google.com/detail/ljognebedhcbceamknfhkjdopieopgcl), clique sur **Ajouter à Google Chrome** et confirme l’installation. Ouvre ensuite un nouvel onglet.

**Firefox** · Sur ordinateur, ouvre la [fiche d’Horizon sur Firefox Add-ons](https://addons.mozilla.org/fr/firefox/addon/horizon-newtab-flyxeau/), clique sur **Ajouter à Firefox** et confirme l’installation. Ouvre ensuite un nouvel onglet.

### Versions de développement

Télécharge l’archive de ton navigateur dans [Releases](https://github.com/flyxeau/horizon-newtab/releases).

| Navigateur | Essayer la version de développement |
| --- | --- |
| **Firefox** | Ouvre `about:debugging#/runtime/this-firefox`, choisis **Charger un module complémentaire temporaire** et sélectionne `horizon-firefox.xpi`. Firefox retire cette version non signée au redémarrage. |
| **Chrome** | Décompresse `horizon-chrome.zip`. Dans `chrome://extensions`, active le **Mode développeur**, choisis **Charger l’extension non empaquetée** et sélectionne le dossier décompressé. |

## Personnalisation

| Mon espace | Réglages |
| :---: | :---: |
| ![Personnalisation du profil et des couleurs](assets/style.png) | ![Horloge, horaires du soleil et météo avec la palette Forêt](assets/reglages.png) |

**Palette** · Choisis un avatar, un pseudo et une forme d’icônes. Les quatre palettes Alpin, Forêt, Lilas et Argile changent les couleurs du paysage et de l’interface.

**Raccourcis** · Ajoute tes sites avec le bouton **+**. Clique sur **Gérer** pour modifier leur adresse, leur icône ou leur ordre.

**Thèmes** · Exporte ton style en JSON pour le partager. Le profil et les raccourcis restent exclus par défaut. Vérifie les liens si tu choisis de les joindre.

### Studio et outils

**Réglages → Langue** permet de suivre le navigateur ou de choisir le français, l’anglais, l’espagnol ou l’allemand. Ce choix reste sur l’appareil.

**Horloge** propose quatre styles, un cadran à index ou à chiffres, un mode épuré et une horloge secondaire. Le fuseau secondaire ne change ni les heures solaires ni la météo.

**Apparence** permet de choisir une couleur d’accent et de masquer le profil, les notes ou la recherche. **Apps** permet d’activer les épingles, de modifier la taille et la forme des icônes et de choisir de quatre à huit colonnes sur grand écran. **Paysage** permet de masquer les étoiles ou de passer à un fond uni.

**Pomodoro et notes** s’ouvre en cliquant sur l’horloge. Quand la page a le focus, utilise `P` pour le minuteur, `N` pour les notes et `Échap` pour revenir à l’accueil. Le bouton **+** ouvre une nouvelle note. La recherche couvre les titres et le texte. Épingle tes notes favorites pour les garder en haut de la liste. Horizon enregistre automatiquement chaque note sur cet appareil et reprend ton ancienne note à la première ouverture.

Chaque session de 25 minutes démarre une pause automatique de 5 minutes, ou 15 minutes après la quatrième session. La prochaine session attend ton signal. Le décompte se base sur l’heure de fin, même quand les onglets sont fermés. Il n’y a pas d’alarme système. Tu peux masquer cet espace dans **Studio → Apparence**.

Choisis Alpin, Forêt, Lilas ou Argile. La saison **Classique** conserve les couleurs de la 1.5. Le mode **Automatique** suit les saisons météorologiques par mois et utilise l’hémisphère du lieu choisi, par défaut celui de Paris. Les effets de saison sont décoratifs. La météo reste indépendante.

Choisis une horloge, une couleur d’accent et un affichage dans **Studio**. Ferme avec Échap pour annuler l’aperçu ou enregistre pour retrouver le résultat dans les prochains onglets. En mode minimaliste, la touche `/` révèle la recherche.

Le bouton **Applications** ouvre la bibliothèque. Épingle les apps que tu veux retrouver sur ta page d’accueil. Une app désépinglée reste disponible dans la bibliothèque et les suggestions. **Découvrir** propose des modèles à compléter avec tes adresses. L’option **Une seule rangée** répartit les épingles sur plusieurs pages.

Dans **Gérer**, déplace les raccourcis par glisser-déposer ou avec les flèches de leur fiche. Attribue le même nom de dossier à plusieurs raccourcis pour les regrouper. Efface le nom du dossier pour en sortir un raccourci.

Les préfixes `!yt`, `!gh` et `!wiki` suivis d’une espace et de ta requête ouvrent YouTube, GitHub ou Wikipédia.

### Au clavier

| Touche | Action |
| --- | --- |
| <kbd>N</kbd> | Ouvrir le carnet |
| <kbd>P</kbd> | Ouvrir le Pomodoro |
| <kbd>/</kbd> | Placer le curseur dans la recherche quand la page a le focus |
| <kbd>↑</kbd> <kbd>↓</kbd> | Parcourir les raccourcis suggérés |
| <kbd>Entrée</kbd> | Ouvrir la sélection, visiter une adresse ou lancer une recherche |
| <kbd>Échap</kbd> | Fermer les suggestions, quitter les réglages ou revenir à l’accueil depuis le carnet et le minuteur |

## Sous le capot

Le panorama est dessiné dans Canvas avec JavaScript. Les montagnes sont mises en cache et le ciel évolue à huit images par seconde. Aucun compte Horizon ni serveur personnel n’est nécessaire.

- [Compiler et tester les deux extensions](BUILD.md)
- [Consulter les données utilisées](PRIVACY.md)
- [Voir les bibliothèques et les crédits](CREDITS.md)
- [Signaler un problème](https://github.com/flyxeau/horizon-newtab/issues)

---

<div align="center">Créé par <a href="https://flyxo.pro/"><b>Axel Drelon</b></a> · <a href="https://github.com/flyxeau">@flyxeau</a></div>

[Publier une mise à jour avec GitHub Actions](.github/PUBLICATION.md)
