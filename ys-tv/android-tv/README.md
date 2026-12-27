# YS.TV Android TV — prototype gratuit
Application TV de test (APK), interface web et régie actuelles inchangées. Android TV OS 6+ ; chargement HTTPS du site public uniquement. Aucun abonnement ni Google Play requis pour le test manuel sur un appareil qui accepte les APK.
- Télécommande : flèches + OK, Menu pour les chaînes, P+/P− (si disponibles), Retour pour fermer les bouquets/quitter, bouton Son / Lecture pour démarrer ou activer le son.
- Les programmes et chaînes proviennent du site existant. Les restrictions YouTube restent applicables.
- Le premier APK est signé avec une clé de test générée pour ce build ; ne pas réutiliser cette méthode pour les mises à jour régulières. Une clé de signature durable, conservée hors dépôt par le propriétaire, sera requise avant une distribution stable.
- Tests sur téléviseur physique à réaliser : navigation, son, vidéos autorisées, zapping, reprise au même instant, reconnexion. Ne jamais présenter ce prototype comme certifié Google Play.
- Pour compiler avec Android SDK et JDK installés : `bash ys-tv/android-tv/build.sh` (depuis la racine du dépôt).