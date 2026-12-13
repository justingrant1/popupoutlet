"""SEO smoke test for a locally served production build.

    python seo/check.py http://localhost:3000                # www policy (approved), url-map.www.csv
    python seo/check.py http://localhost:3000 --baseline     # original apex baseline, for comparison

Derived from the supplied new/seo/check.py (left untouched). Differences:
  * default map is url-map.www.csv - the approved primary host is https://www.popupoutlet.com;
    url-map.apex-baseline.csv is the original, unmodified baseline used with --baseline (canonicals
    are then expected on popupoutlet.com, so a www build is EXPECTED to fail only on the host).
  * also verifies: exactly one canonical, og:url == canonical, no apex-host URLs left in the HTML,
    JSON-LD parses, no noindex, exactly one H1, no links into the reference preview.
  * new indexable pages and noindex utility pages are checked, plus robots.txt and the sitemap
    index with its child sitemaps (no priority/changefreq, no auto-stamped lastmod).
"""
import csv
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urlsplit
from urllib.request import build_opener, HTTPRedirectHandler

PRIMARY = "https://www.popupoutlet.com"
APEX = "https://popupoutlet.com"


class DirectOnly(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title = ""
        self.in_title = False
        self.canonicals = []
        self.description = ""
        self.robots = []
        self.h1 = 0
        self.og_url = []
        self.ld = []
        self._in_ld = False
        self._buf = ""
        self.links = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "title":
            self.in_title = True
        if tag == "h1":
            self.h1 += 1
        if tag == "a" and a.get("href"):
            self.links.append(a["href"])
        if tag == "link" and "canonical" in a.get("rel", "").lower().split():
            self.canonicals.append(a.get("href", "").rstrip("/"))
        if tag == "meta":
            name = a.get("name", "").lower()
            if name == "description":
                self.description = a.get("content", "")
            if name in ("robots", "googlebot"):
                self.robots.append(a.get("content", ""))
            if a.get("property") == "og:url":
                self.og_url.append(a.get("content", "").rstrip("/"))
        if tag == "script" and a.get("type") == "application/ld+json":
            self._in_ld = True
            self._buf = ""

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if tag == "script" and self._in_ld:
            self._in_ld = False
            self.ld.append(self._buf)

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self._in_ld:
            self._buf += data


def fetch(base, path):
    try:
        with build_opener(DirectOnly).open(base + path, timeout=30) as r:
            return r.status, r.headers, r.read().decode("utf-8")
    except HTTPError as e:
        return e.code, e.headers, e.read().decode("utf-8", "replace")


def parse(base, path):
    status, headers, body = fetch(base, path)
    page = Head()
    page.feed(body)
    page.robots.extend(headers.get_all("X-Robots-Tag", []) or [])
    return status, page, body


def check(row, base, host):
    path = urlsplit(row["live_url"]).path or "/"
    status, page, body = parse(base, path)
    want = row["canonical"].rstrip("/")
    checks = {
        "status": status == 200,
        "canonical": page.canonicals == [want],
        "title": page.title.strip() == row["title"],
        "description": page.description == row["description"],
        "H1 count": page.h1 == 1,
        "robots": all("noindex" not in r.lower() and "none" not in r.lower() for r in page.robots),
        "og:url": (not page.og_url) or page.og_url == [want],
    }
    if host == PRIMARY:
        checks["no apex URLs in HTML"] = not re.search(r"https?://popupoutlet\.com", body)
        ok = True
        for blob in page.ld:
            try:
                json.loads(blob)
            except Exception:
                ok = False
        checks["JSON-LD parses"] = ok
    checks["no preview/new links"] = not any(
        l.startswith("/new") or "/product/?model=" in l or "localhost:8090" in l for l in page.links
    )
    return [k for k, ok in checks.items() if not ok]


# Pages that are not in url-map.csv: (path, must_be_indexable)
EXTRA = [
    ("/buying-guide", True),
    ("/trade", True),
    ("/about", True),
    ("/collections/all", True),
    ("/cart", False),
    ("/saved", False),
    ("/checkout/success", False),
    ("/checkout/cancel", False),
]


def check_extra(path, indexable, base, host):
    status, page, body = parse(base, path)
    issues = []
    if status != 200:
        issues.append(f"status {status}")
    noindex = any("noindex" in r.lower() for r in page.robots)
    if indexable:
        if noindex:
            issues.append("unexpected noindex")
        if page.canonicals != [host + path]:
            issues.append(f"canonical {page.canonicals}")
        if not page.title.strip() or not page.description:
            issues.append("missing title/description")
    else:
        if not noindex:
            issues.append("missing noindex")
        if page.canonicals and page.canonicals[0].rstrip("/") == host:
            issues.append("homepage canonical on utility page")
    if page.h1 > 1:
        issues.append(f"{page.h1} H1s")
    return issues


def check_machine_files(base, rows, host):
    issues = []
    _, _, robots = fetch(base, "/robots.txt")
    if f"Sitemap: {host}/sitemap.xml" not in robots:
        issues.append("robots.txt sitemap line")
    if re.search(r"(?im)^disallow:\s*/checkout", robots):
        issues.append("robots.txt blocks /checkout (its noindex could not be read)")
    if "Disallow: /api/" not in robots:
        issues.append("robots.txt no longer blocks /api/")
    # /sitemap.xml must be a sitemap INDEX listing one child sitemap per template.
    _, _, index = fetch(base, "/sitemap.xml")
    if "<sitemapindex" not in index:
        issues.append("/sitemap.xml is not a sitemap index")
    children = [urlsplit(l).path for l in re.findall(r"<loc>([^<]+)</loc>", index)]
    for want in ("/sitemap-pages.xml", "/sitemap-collections.xml", "/sitemap-products.xml"):
        if want not in children:
            issues.append(f"sitemap index missing {want}")
    if f"Sitemap: {host}/sitemap.xml" not in robots:
        issues.append("robots.txt must list the sitemap index")
    locs = set()
    lastmods = []
    for child in children:
        status, headers, sm = fetch(base, child)
        if status != 200 or "<urlset" not in sm:
            issues.append(f"{child} status {status} / not a urlset")
            continue
        if re.search(r"<(priority|changefreq)>", sm):
            issues.append(f"{child} emits priority/changefreq (Google ignores them)")
        urls = re.findall(r"<loc>([^<]+)</loc>", sm)
        if len(urls) > 50000:
            issues.append(f"{child} over 50,000 URLs")
        locs.update(l.rstrip("/") for l in urls)
        lastmods.extend(re.findall(r"<lastmod>([^<]+)</lastmod>", sm))
    # A lastmod that carries a time-of-day is almost certainly `new Date()` stamped at build time.
    if any("T" in d for d in lastmods):
        issues.append("lastmod has a time component - looks auto-stamped, not a real content date")
    if lastmods and len(set(lastmods)) == 1 and len(lastmods) > 3:
        issues.append("every URL has the identical lastmod - verify it is a real content date")
    for need in ("/collections/all", "/about"):
        if host + need not in locs:
            issues.append(f"sitemaps missing {need}")
    expected = {r["canonical"].rstrip("/") for r in rows}
    missing = sorted(e for e in expected if e not in locs and e != host)
    if missing:
        issues.append(f"sitemap missing {len(missing)}: {missing[:3]}")
    if host not in locs and host + "/" not in locs:
        issues.append("sitemap missing homepage")
    if any(not l.startswith(host) for l in locs):
        issues.append("sitemap has other-host URLs")
    for bad in ("/cart", "/saved", "/checkout"):
        if any(urlsplit(l).path.startswith(bad) for l in locs):
            issues.append(f"sitemap lists {bad}")
    return issues


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    baseline = "--baseline" in sys.argv
    base = args[0].rstrip("/")
    here = Path(__file__).parent
    csv_name = "url-map.apex-baseline.csv" if baseline else "url-map.www.csv"
    host = APEX if baseline else PRIMARY
    failures = 0
    with (here / csv_name).open(encoding="utf-8-sig") as source:
        rows = list(csv.DictReader(source))
    for row in rows:
        try:
            issues = check(row, base, host)
        except Exception as error:
            issues = [str(error)]
        failures += bool(issues)
        print(row["live_url"], ", ".join(issues) if issues else "PASS")
    if not baseline:
        for path, indexable in EXTRA:
            try:
                issues = check_extra(path, indexable, base, host)
            except Exception as error:
                issues = [str(error)]
            failures += bool(issues)
            label = "indexable" if indexable else "noindex"
            print(f"{host}{path} ({label})", ", ".join(issues) if issues else "PASS")
        issues = check_machine_files(base, rows, host)
        failures += bool(issues)
        print("robots.txt + sitemap.xml", ", ".join(issues) if issues else "PASS")
    sys.exit(bool(failures))
