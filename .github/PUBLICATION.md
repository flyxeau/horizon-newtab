# Publier Horizon

Dans [Vérification](https://github.com/flyxeau/horizon-newtab/actions/workflows/check.yml), « Run workflow » sur main construit et teste les archives sans contacter les boutiques. Les artefacts sont disponibles sur la page du résultat.

## Déclencher une mise à jour

1. Choisir un numéro supérieur aux versions des deux boutiques. Mettre à jour extension/manifest.json et exécuter `npm version 1.5.1 --no-git-tag-version` en remplaçant 1.5.1 par ce numéro.
2. Intégrer les changements sur main et vérifier le résultat de l’essai manuel.
3. Sur le commit vérifié, créer puis pousser un nouveau tag, par exemple `git tag v1.5.1` puis `git push origin v1.5.1`.

Le workflow vérifie le tag, les versions et l’appartenance à l’historique de main. Une fois les tests réussis, deux tâches indépendantes soumettent les archives aux boutiques. Firefox reçoit aussi les sources. Les boutiques valident et diffusent chacune à leur rythme. Les textes et captures des fiches restent gérés séparément.

Si une tâche échoue, vérifier d’abord le statut de la version dans la boutique concernée. Relancer uniquement la tâche en échec si la soumission n’a pas été reçue. Ne pas déplacer un tag existant.

## Accès

Réserver les environnements GitHub aux tags v* et limiter les droits de création de ces tags aux responsables de publication. Les personnes pouvant modifier les workflows et créer les tags peuvent publier une extension.

- Firefox utilise les secrets d’environnement AMO_JWT_ISSUER et AMO_JWT_SECRET de [Mozilla](https://addons.mozilla.org/developers/addon/api/key/).
- Chrome utilise les variables d’environnement CWS_PUBLISHER_ID, GCP_SERVICE_ACCOUNT et GCP_WORKLOAD_IDENTITY_PROVIDER. La [fédération Google](https://github.com/google-github-actions/auth) vérifie le dépôt et son propriétaire, le workflow, le tag, l’environnement et le type d’événement. Le [compte de service](https://developer.chrome.com/docs/webstore/service-accounts) doit être lié à l’éditeur. Aucune clé JSON à stocker.
