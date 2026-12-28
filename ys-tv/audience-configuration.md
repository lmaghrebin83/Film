# Mesure d'audience YS.TV — état de configuration

- GA4 retiré : ni chargement de gtag, ni cookie ou identifiant d'audience créé, ni événement envoyé.
- Collecte centralisée : **non active**. GitHub Pages sert des fichiers statiques ; le dépôt public ne doit contenir ni identifiants techniques secrets ni données d'audience privées.
- La page regie.html est une page de préparation publique (noindex n'est pas une authentification). Toute lecture des statistiques devra s'effectuer dans la vraie régie authentifiée, côté serveur, sans publier un fichier JSON dans Pages.

## Conditions avant activation
Un service de collecte autorisé doit agréger immédiatement des compteurs horaires/journaliers par chaîne et type d'événement (ouverture, échantillon de présence). Ne transmettre ni identifiant persistant, ni IP enregistrée à des fins d'audience, ni URL complète/référent, ni informations sur l'appareil, ni données publicitaires. Ne pas conserver d'événements bruts ; contrôler les journaux d'accès du serveur et les sous-traitants, limiter la conservation et documenter la confidentialité. Ne présenter que des statistiques suffisamment agrégées. Ne pas dédupliquer ni prétendre compter des personnes uniques : une estimation des lecteurs actifs par fenêtre de temps n'est pas un nombre exact de personnes. Sécuriser l'accès aux rapports côté serveur et tester l'absence de requêtes tierces de mesure.

Références : https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience ; https://docs.github.com/fr/pages/getting-started-with-github-pages/creating-a-github-pages-site

## YouTube (distinct)
Direct et replay emploient youtube-nocookie.com ; YS Monde normalise désormais les intégrations YouTube vers ce même domaine. L'API youtube.com/iframe_api est néanmoins chargée par le direct et le replay et un lecteur de métadonnées hors écran peut être créé avant la diffusion. Le mode confidentialité avancée ne constitue pas une garantie d'absence de traceurs. Les lecteurs tiers (notamment YS Monde) restent distincts. Il faut vérifier leur comportement dans un navigateur neuf (réseau, cookies et stockages), et bloquer avant accord les éventuels traceurs non exemptés, ou utiliser une source de diffusion sans ces traceurs. Le comportement des lecteurs n'a pas été modifié au-delà du domaine YS Monde afin de préserver la diffusion existante.
