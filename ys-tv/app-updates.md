# Mises à jour de l'interface YST/YSR/RTY

Les pages et fichiers de logique web sont revalidés sans cache; la lecture n'est jamais interrompue automatiquement. Quand une nouvelle interface est publiée, le navigateur compare sa révision à `app-version.json` au lancement, au retour au premier plan et toutes les cinq minutes visibles. Le téléspectateur peut reporter ou activer (rechargement de la page, sans effacement de favoris). Un message de réussite n'apparaît qu'après le chargement de la révision attendue.

Lors d'un changement d'interface ou de logique applicative, augmenter **monotoniquement** le numéro de l'antenne concernée dans `app-version.json` et dans l'attribut `data-version` de sa page d'entrée. Si le script d'avertissement change, augmenter aussi le paramètre de version de son URL. Publier ces fichiers ensemble. Ne jamais augmenter cette révision pour une simple météo, une rotation ou un ajout de média. L'identité des deux manifests et les favoris locaux restent inchangés.

Le mécanisme ne met pas à jour l'APK natif ni le nom du lanceur Android. Une mise à jour native exige l'identifiant et le certificat de signature compatibles, un versionCode croissant et un canal de livraison autorisé. Les builds debug existants n'offrent aucune garantie de migration. Ne publier aucun secret ni prétendre que le web a mis à jour l'APK.
