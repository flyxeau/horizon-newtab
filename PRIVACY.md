# Confidentialité d’Horizon

Horizon est une extension de nouvel onglet créée par Axel Drelon. Son fonctionnement ne nécessite aucun compte Horizon. L’extension ne comporte ni publicité, ni outil de mesure d’audience. L’auteur ne reçoit, ne vend et ne partage aucune donnée personnelle des utilisateurs.

## Sur l’appareil

La langue, les notes, le minuteur, les réglages, le profil, l’avatar, les raccourcis et les préférences d’affichage restent dans le stockage local du navigateur. Chaque note peut être supprimée depuis le carnet. La recherche dans les notes fonctionne localement. Les suggestions de recherche sont calculées à partir des noms de raccourcis. Horizon ne consulte pas l’historique de navigation et ne conserve pas les recherches.

L’import et l’export des thèmes s’effectuent localement. Un fichier JSON peut contenir le profil et les adresses des raccourcis si tu coches ces options. Les notes, le minuteur, la langue, les données de géolocalisation et le cache météo ne font pas partie des exports. Les fichiers exportés restent sous ton contrôle.

## Localisation et météo

- Par défaut, les horaires du soleil sont fixes et la météo en direct est désactivée. Le choix d’une ville permet de calculer les heures solaires sur l’appareil.
- Si tu sélectionnes **Ma position**, l’extension demande la localisation au navigateur. Elle arrondit immédiatement les coordonnées à 0,1° et conserve localement cette valeur, l’heure du relevé et le fuseau horaire. Elle peut les actualiser après six heures ou un changement de fuseau. Le navigateur peut utiliser son propre fournisseur de localisation.
- Si tu actives **Météo locale en direct**, les coordonnées arrondies de la position ou de la ville indiquée sont envoyées par HTTPS à [Open-Meteo](https://open-meteo.com/en/terms) pour déterminer l’apparence du paysage et la température. Ce service reçoit également l’adresse IP de connexion. En mode horaires manuels, la ville météo proposée est Paris. La requête ne contient ni nom, ni avatar, ni raccourcis. Elle est normalement renouvelée toutes les quinze minutes quand la page est visible. En cas d’échec, une nouvelle tentative est possible après cinq minutes. Les résultats précédents peuvent rester affichés jusqu’à deux heures.
- Pour supprimer la position enregistrée, enregistre une ville ou des horaires manuels. Désactive la météo en direct pour effacer le cache et arrêter les requêtes météo. Tu peux aussi retirer les autorisations dans le navigateur.

## Navigation

Les recherches ordinaires sont confiées au moteur par défaut par l’API du navigateur. Les préfixes facultatifs `!yt`, `!gh` et `!wiki` ouvrent directement la recherche de YouTube, GitHub ou Wikipédia avec les termes saisis après le préfixe. Les adresses saisies et les raccourcis ouvrent le site demandé. Les sites visités appliquent leurs propres politiques. Une icône personnalisée hébergée sur un site externe est chargée depuis ce site à l’affichage du raccourci. Il reçoit donc une requête réseau et l’adresse IP de connexion. Les icônes fournies avec Horizon sont locales.

## Suppression et contact

Supprime les raccourcis dans **Gérer**, réinitialise ton profil dans **Personnaliser**, ou désinstalle l’extension et efface ses données locales pour repartir de zéro. Les fichiers JSON précédemment téléchargés doivent être supprimés séparément.

Pour toute question, contacte [Axel Drelon](https://flyxo.pro/). Ne joins pas de coordonnées ni de fichier de profil à un ticket public.
