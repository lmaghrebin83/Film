# Bouquet musical YST / YSR

Les 26 antennes musicales partagent music-genres.js et music-rotation.js. La généraliste sélectionne toutes les publications musicales autorisées, sans doublons ; chaque antenne spécialisée sélectionne sa catégorie et les métadonnées compatibles. Les stations YSR Info, Religion et Détente restent indépendantes.

## Enrichissement

- Publier avec la catégorie exacte via la régie, ou enregistrer un item dans music.json pour un fichier original ou dont la distribution est autorisée. Un fichier audio seul est également visible sur YST avec un écran illustré.
- category est la chaîne principale ; genre, musicChannels (liste de catégories supplémentaires) et artistCountry peuvent aider au classement. Ne pas déduire le genre d'un titre seul. Le champ ownerOriginal identifie les créations originales du projet. Les créations instrumentales YS Studio sont identifiées par generationSource.
- Utiliser des médias fournis par leur titulaire ou explicitement autorisés ; pas de copie de musique depuis des sites tiers. Les titres déjà présents sont conservés.
- La généraliste est la première antenne musicale ; les 16 nouvelles stations apparaissent après Jazz & Classique. Les numéros suivants sont décalés. La grille personnelle continue d'être normalisée sans supprimer les favoris.

Chaque jour, la rotation vise 200 titres distincts quand le catalogue est suffisamment fourni ; un fonds plus réduit tourne en boucle. Les titres classés dans plusieurs styles n'ont qu'une occurrence dans le catalogue généraliste. Les publicités partenaires suivent les règles existantes.

## Règle impérative — 29 décembre 2026

- Les morceaux instrumentaux (y compris les productions YS Studio, beats, karaokés et pistes sans voix) sont réservés exclusivement à YSR Instrumental. Ils sont interdits sur toutes les autres stations YSR et toutes les antennes YST, même généralistes, même en secours et même via la régie.
- Les nouveaux titres doivent déclarer explicitement `hasVocals: true` (ou `instrumental: false`, `vocalType: chant`) avant diffusion musicale hors Instrumental. Les fichiers historiques fournis par le propriétaire sont conservés par chemin exact ; un indice instrumental prévaut toujours. Un titre distant semblable ne vaut pas confirmation.
- Les 11 liens musicaux provisoires et les 4 anciennes ressources musicales ouvertes non documentées ont été retirés. Aucun enrichissement automatique ne doit les réintroduire. En absence de contenu compatible, utiliser l'écran de maintenance ou une publicité autorisée, jamais un instrumental.
