# YOU Space & YS.TV
Portail et chaîne de télévision de l’univers fictif YOU Space. Hébergement statique gratuit GitHub Pages, sans Lovable.
 
## Publication
Settings > Pages > Source : Deploy from a branch > main > /(root).
 
- YOU Space : https://lmaghrebin83.github.io/Film/
- YS.TV : https://lmaghrebin83.github.io/Film/ys-tv/
 
## Gestion propriétaire
Le compte GitHub propriétaire contrôle les modifications. Aucun mot de passe ni clé ne doit être placé dans ce dépôt public.
Pour publier des émissions, modifier [ys-tv/content.json](https://github.com/lmaghrebin83/Film/edit/main/ys-tv/content.json) et enregistrer (Commit changes). Le catalogue et le lecteur intégré partagent ce fichier.
Exemple de vidéo :
```json
{"title":"YS.TV Info","category":"info","description":"Le journal","url":"https://www.youtube.com/watch?v=XXXXXXXXXXX"}
```
Remplacer XXXXXXXXXXX par l’identifiant réel de la vidéo YouTube. Catégories : info, sciences, documentaires, archives. Les vidéos MP4 accessibles par HTTPS sont aussi compatibles. Ajouter les vidéos à videos, les émissions programmées à programmes (date, title). Pour un flux, renseigner settings.live_video_url.
 
Le catalogue initial ne contient aucune vidéo. Les médias originaux ne sont pas encore importés. Les sites sont statiques ; il n’y a pas de connexion administrateur interne. La gestion se fait via GitHub.
