"""RTY: append one expressly approved, non-religious TV item. No personal token."""
import json, os, re, sys, uuid, datetime
from pathlib import Path
from urllib.parse import urlparse, parse_qs

OWNER = 372467841
REPO = "lmaghrebin83/Film"
CATEGORIES = set(["film","serie","telefilm","shortcom","animation","documentaires","spectacles","evenements","archives","info","flash_info","edition_speciale","reportage","magazines","jeux","divertissement","telerealite","sports","service","cuisine","bricolage","mecanique","formats_courts","sciences","jeunesse","weekend","soutien_scolaire","infotainment","docufiction","publicite"])
UUID = re.compile(r"[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}")
MEDIA = re.compile(r"(?:regie-media|ads)/(?:[A-Za-z0-9][A-Za-z0-9_-]*/)?[A-Za-z0-9][A-Za-z0-9_.-]*\.mp4", re.I)
VIDEO = re.compile(r"[A-Za-z0-9_-]{11}")
FIELDS = {"operation", "id", "title", "category", "media", "durationSeconds", "ageRating", "scheduledAt", "includeYS1", "rightsConfirmed"}
CATALOG = Path("ys-tv/regie-programmes.json")
def ensure(condition, message):
    if not condition:
        raise ValueError(message)
def authorize(event):
    issue = event.get("issue", {})
    ensure(event.get("action") == "opened" and event.get("repository", {}).get("full_name") == REPO
           and event.get("sender", {}).get("id") == OWNER and issue.get("user", {}).get("id") == OWNER,
           "Publication réservée au propriétaire.")
    return issue
def source(media, root):
    ensure(isinstance(media, str) and len(media) <= 500, "Source invalide.")
    if MEDIA.fullmatch(media) and ".." not in media:
        p = root / "ys-tv" / media
        ensure(p.is_file() and not p.is_symlink() and (root / "ys-tv").resolve() in p.resolve().parents,
               "MP4 absent du dépôt.")
        return {"source": "mp4", "path": media}
    u = urlparse(media)
    ensure(u.scheme == "https" and u.hostname in {"youtube.com","www.youtube.com","m.youtube.com","youtu.be"}
           and not u.username and not u.password and not u.port, "Lien YouTube HTTPS ou MP4 du dépôt requis.")
    if u.hostname == "youtu.be":
        vid = u.path.removeprefix("/")
    elif u.path == "/watch":
        vid = parse_qs(u.query).get("v", [""])[0]
    else:
        m = re.fullmatch(r"/(?:shorts|embed)/([A-Za-z0-9_-]{11})",u.path)
        vid = m.group(1) if m else ""
    ensure(VIDEO.fullmatch(vid), "Identifiant vidéo invalide.")
    return {"source":"youtube","youtubeId":vid}
def build(payload, root):
    ensure(type(payload) is dict and set(payload) == FIELDS and payload["operation"] == "publish-tv", "Format invalide.")
    ensure(isinstance(payload["id"],str) and UUID.fullmatch(payload["id"]), "Identifiant invalide.")
    title = payload["title"]
    ensure(isinstance(title,str) and 1 <= len(title.strip()) <= 140 and not any(ord(c)<32 for c in title)
           and not re.search("coran|quran|qur.an|قرآن", title, re.I), "Titre invalide ou contenu Coran protégé.")
    cat = payload["category"]
    ensure(isinstance(cat,str) and cat in CATEGORIES, "Destination non autorisée.")
    n = payload["durationSeconds"]
    ensure(type(n) is int and 3<=n<=86400 and (cat!="publicite" or n<=60), "Durée invalide.")
    ensure(payload["ageRating"] in ("TP","10","12"), "Classification invalide.")
    ensure(payload["rightsConfirmed"] is True and type(payload["includeYS1"]) is bool, "Droits/validation requis.")
    item = {"id":"regie-"+payload["id"],"title":title.strip(),"category":cat,
            "published":True,"durationSeconds":n,"ageRating":payload["ageRating"],
            "includeYS1":payload["includeYS1"] and cat!="publicite","distributionAuthorized":True,
            **source(payload["media"],root),"regieMode":"loop"}
    at = payload["scheduledAt"]
    if at is not None:
        ensure(isinstance(at,str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z",at), "Date invalide.")
        datetime.datetime.fromisoformat(at.replace("Z","+00:00"))
        item.update(regieMode="slot",scheduledAt=at,recurrence="once")
    return item
def append(catalogue,item):
    ensure(type(catalogue) is dict and catalogue.get("schemaVersion")==1 and isinstance(catalogue.get("items"),list),"Catalogue invalide.")
    existing = [i for i in catalogue["items"] if i.get("id")==item["id"]]
    if existing:
        ensure(existing == [item],"Identifiant déjà publié avec un contenu différent.")
        return False
    catalogue["items"].append(item)
    return True
def run():
    event = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text())
    issue = authorize(event)
    body = issue.get("body") or ""
    ensure(len(body)<=4096,"Demande trop longue.")
    payload = json.loads(body)
    if issue["title"]=="RTY — Test de connexion":
        ensure(payload=={"operation":"test"},"Test invalide.")
        print("Test propriétaire validé : aucune modification du catalogue.")
        return
    ensure(issue["title"]=="RTY — Publication TV","Demande invalide.")
    item = build(payload,Path.cwd())
    catalogue = json.loads(CATALOG.read_text())
    if append(catalogue,item):
        CATALOG.write_text(json.dumps(catalogue,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("Catalogue TV validé.")
if __name__=="__main__":
    try:
        run()
    except (ValueError,TypeError,KeyError,OSError) as exc:
        print("Demande refusée : "+str(exc),file=sys.stderr)
        sys.exit(1)
