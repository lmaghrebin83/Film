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

## Mises à jour natives signées

Le module `update-common` vérifie au lancement et à la reprise le catalogue `android-stable/updates.json`, puis lance le téléchargement et le programme d'installation automatiquement, sans notification de l'application, seulement si l'identifiant, la signature et la version sont compatibles. Le téléchargement est vérifié (SHA-256, taille, identité de l'APK) et l'installation utilise le programme du système, qui peut demander une confirmation ou l'autorisation de source. En cas de refus, la même version n'est pas relancée avant 24 heures. Aucun accès aux données ni installation silencieuse. Les anciens APK qui n'ont pas ce module ou dont la clé de signature est différente restent incompatibles jusqu'à une migration autorisée.

Le workflow `android-stable-updates.yml` reste sans effet tant que les secrets privés `ANDROID_RELEASE_KEYSTORE_BASE64`, `ANDROID_RELEASE_STORE_PASSWORD`, `ANDROID_RELEASE_KEY_PASSWORD`, `ANDROID_RELEASE_KEY_ALIAS`, `ANDROID_RELEASE_CERT_SHA256` ne sont pas configurés par le propriétaire. Utiliser une clé conservée et sauvegardée hors dépôt ; conserver son certificat à vie. Aucune clé de test n'est un remplacement compatible garanti pour les anciennes versions. Ne distribuer comme mise à jour que les APK stables signés avec le certificat d'origine ou un canal validé. Installer une fois la version stable sur chaque appareil si le certificat d'origine est irrécupérable, sans supprimer une ancienne application avant sauvegarde/accord.

Un renommage doit conserver package et URL, modifier android:label et déclencher le workflow de release. Le workflow assigne une version croissante, refuse un changement de certificat et publie le catalogue après les fichiers vérifiés. Les applications PWA et leur nom dépendent aussi du navigateur. Les chaînes et flux Coran ne sont pas modifiés.
