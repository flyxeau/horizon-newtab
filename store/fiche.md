# Horizon · Nouvel onglet

Horloge, recherche web et raccourcis personnalisables sur fond de paysage animé.

## Description

À chaque nouvel onglet, retrouve tes raccourcis devant un paysage en pixel art qui évolue du lever du soleil à la nuit étoilée.

• Choisis entre quatre palettes de couleurs et personnalise ton profil, tes icônes et ton horloge.
• Ajoute et réorganise tes sites préférés. La barre de recherche utilise le moteur par défaut de ton navigateur.
• Choisis une ville, des heures fixes ou ta position pour faire évoluer le ciel au fil des saisons.
• Active la météo locale ou essaie les effets de pluie, de brume et de neige en mode simulation.
• Exporte un thème en JSON pour le partager. Ton profil et tes raccourcis sont exclus par défaut.

Le paysage est dessiné directement dans le navigateur. Les animations se mettent en pause lorsque tu changes d’onglet et suivent le réglage de réduction des mouvements.

Horizon fonctionne sans compte. La météo en direct est désactivée par défaut. Si tu l’actives, les coordonnées arrondies de la ville ou de ta position sont envoyées à Open-Meteo. Tu peux couper la météo et la géolocalisation indépendamment.

## Informations pour les boutiques

- Langue principale — français
- Usage unique — personnaliser la page de nouvel onglet avec ses raccourcis, sa recherche et un paysage animé.
- Site du projet — https://github.com/flyxeau/horizon-newtab
- Confidentialité — https://github.com/flyxeau/horizon-newtab/blob/main/PRIVACY.md
- Assistance — https://github.com/flyxeau/horizon-newtab/issues

## Notes for reviewers

The extension replaces the new tab page with a locally rendered landscape and user-configurable shortcuts. No account is needed. Use the gear to change time and weather settings. Geolocation is used only when the user selects automatic location to calculate sunrise and sunset locally and optionally display local weather. Live weather is off by default. When enabled with consent, rounded coordinates are sent to Open-Meteo. The search permission forwards submitted queries to the browser’s default provider. No remote executable code is loaded. The palette button opens customization and local JSON import and export.
