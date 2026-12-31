"""Check local links, assets, fragments, and search results in the static site."""
import json
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.links = []
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.ids.add(attrs["id"])
        self.links.extend(attrs[key] for key in ("href", "src") if attrs.get(key))


def check(root):
    pages = {path.resolve(): Page(path) for path in root.rglob("*.html")}
    errors = []

    def check_link(source, link):
        url = urlsplit(link)
        if url.scheme or url.netloc:
            return
        path = unquote(url.path)
        if path.startswith("/"):
            target = root / path.lstrip("/")
        else:
            target = source.parent / path if path else source
        target = target.resolve()
        if not target.is_relative_to(root):
            errors.append(f"{source.relative_to(root)}: {link} points outside public")
            return
        if target.is_dir():
            target /= "index.html"
        if not target.is_file():
            errors.append(f"{source.relative_to(root)}: missing {link}")
        elif url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
            errors.append(f"{source.relative_to(root)}: missing anchor {link}")

    for path, page in pages.items():
        for link in page.links:
            check_link(path, link)

    search = root / "assets" / "search.json"
    for entry in json.loads(search.read_text(encoding="utf-8")):
        check_link(search, entry["url"])

    return errors, len(pages)


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1] / "public"
    errors, count = check(root)
    if errors:
        print("\n".join(errors), file=sys.stderr)
        sys.exit(1)
    print(f"Checked {count} HTML pages and the search index.")
