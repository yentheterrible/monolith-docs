import json
import tempfile
import unittest
from pathlib import Path
from runpy import run_path

check = run_path(str(Path(__file__).resolve().parents[1] / "tools" / "check-links.py"))["check"]


class LinkCheckTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name) / "public"
        self.write("assets/search.json", json.dumps([{"url": "/docs/"}]))
        self.write("docs/index.html", '<h1 id="start">Start</h1>')

    def write(self, path, content):
        target = self.root / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding="utf-8")

    def test_valid_internal_links(self):
        self.write("assets/example image.svg", "<svg/>")
        self.write("docs/guide/index.html", """
            <a href="/docs/#start">Root link</a>
            <a href="../#start">Relative link</a>
            <a href="#here">Local anchor</a>
            <img src="/assets/example%20image.svg?v=1">
            <a href="https://example.com/external">External link</a>
            <h2 id="here">Here</h2>
        """)
        errors, pages = check(self.root)
        self.assertEqual(errors, [])
        self.assertEqual(pages, 2)

    def test_missing_assets_and_pages(self):
        self.write("docs/index.html", '<img src="/assets/missing.svg"><a href="/missing/">Missing</a>')
        errors, _ = check(self.root)
        self.assertEqual(errors, [
            "docs/index.html: missing /assets/missing.svg",
            "docs/index.html: missing /missing/",
        ])

    def test_missing_anchor(self):
        self.write("docs/index.html", '<a href="#gone">Missing anchor</a>')
        errors, _ = check(self.root)
        self.assertEqual(errors, ["docs/index.html: missing anchor #gone"])

    def test_rejects_link_outside_public(self):
        self.write("docs/index.html", '<a href="../../secret.html">Outside</a>')
        errors, _ = check(self.root)
        self.assertEqual(errors, ["docs/index.html: ../../secret.html points outside public"])

    def test_missing_search_target(self):
        self.write("assets/search.json", json.dumps([{"url": "/docs/missing/"}]))
        errors, _ = check(self.root)
        self.assertEqual(errors, ["assets/search.json: missing /docs/missing/"])


if __name__ == "__main__":
    unittest.main()
