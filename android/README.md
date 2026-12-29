# Younivers — trois applications Android

- YST : application TV dédiée, WebView limitée au site officiel (et ouverture externe des autres liens).
- YSR : lecteur audio Android natif utilisant le catalogue publié sur GitHub Pages et un service de premier plan de type mediaPlayback / MediaSession, avec durée/horloge commune et rotation tous les 3 jours sans plafond de titres.
- YSG : application de régie, ouvre la gestion des antennes et les statistiques dans un navigateur authentifié. Raccourci Régie visible dans YST/YSR uniquement si YSG est installé; l'installation ne confère aucun droit.
- RTY : site existant et accès combiné, non modifié par ces projets.

Les applications ont trois identifiants distincts : fr.younivers.yst, fr.younivers.ysr et fr.younivers.ysg. Android 8 (API 26) minimum. Le lecteur YSR ne contient pas la télévision et ne dépend pas d'une WebView ; aucun téléchargement ni cache de titre protégé. Les sources audio natives sont les fichiers locaux publiés et autorisés des catalogues du propriétaire. Les annonces vocales religieuses et les sources musicales externes ne sont pas incluses dans cet aperçu natif.

## Construction

SDK Android 35, JDK 17, Gradle 8.9.
Depuis android : gradle :yst:assembleDebug :ysr:assembleDebug :ysg:assembleDebug

Les APK debug sont des aperçus d'installation, signés par la clé de debug du build. Ne pas les présenter comme des versions de production ; une signature de publication privée et stable est nécessaire pour les mises à jour ultérieures sans désinstallation. Tester sur Android réel le lancement, lecture, verrouillage, Bluetooth, changements de station, notification, perte de réseau, retour au direct et refus de notification. Aucun secret de signature ne doit être commité.
