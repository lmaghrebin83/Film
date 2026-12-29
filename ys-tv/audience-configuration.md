# Mesure d'audience YST et YSR

- Google Analytics reste désactivé, aucun cookie ou identifiant d'audience individuel.
- Service approuvé par le propriétaire le 29 décembre 2026 : https://younivers-service.neighborlygem16.chatgpt.site
- Collecte: POST /v1/measure, corps JSON limité à surface (yst_android, ysr_android, yst_web, ysr_web), channel (identifiant d'antenne public), kind (open/presence). Aucun identifiant de session, adresse IP enregistrée à des fins d'audience, référent, URL, user-agent ou données publicitaires enregistrés par le code de mesure.
- Agrégation par minute dans D1. Présence web TV : page visible; radio : média en lecture, y compris service Android; une mesure par minute au maximum par lecteur. Ne pas interpréter comme personnes uniques ni comme nombres de spectateurs certifiés; la mesure publique peut être affectée par les rechargements, bots et restrictions réseau. Aucun historique antérieur à l'activation.
- Purge des agrégats de plus de 30 jours lors des mesures/consultations. Le service d'hébergement peut traiter des données techniques pour le fonctionnement réseau.
- Lecture des rapports et modification des antennes dans /admin, réservées au propriétaire authentifié côté serveur. Les réponses privées sont no-store. Les données d'audience ne sont jamais publiées dans GitHub Pages.
- L'accès anonyme à /admin/data retourne 403.
- Les changements d'antenne sont chargés depuis /v1/registry. Les masquages sont réversibles; aucun fichier média n'est supprimé. Les nouvelles antennes commencent en maintenance jusqu'à publication de leurs propres programmes. L'antenne générale reste accessible.
- La régie de programmation privée existante reste inchangée.

## YouTube (distinct)
Direct et replay emploient youtube-nocookie.com ; YS Monde normalise désormais les intégrations YouTube vers ce même domaine. L'API youtube.com/iframe_api est néanmoins chargée par le direct et le replay et un lecteur de métadonnées hors écran peut être créé avant la diffusion. Le mode confidentialité avancée ne constitue pas une garantie d'absence de traceurs. Les lecteurs tiers (notamment YS Monde) restent distincts. Il faut vérifier leur comportement dans un navigateur neuf (réseau, cookies et stockages), et bloquer avant accord les éventuels traceurs non exemptés, ou utiliser une source de diffusion sans ces traceurs. Le comportement des lecteurs n'a pas été modifié au-delà du domaine YS Monde afin de préserver la diffusion existante.
