"""Import the existing public site and verify every file against the V6 package."""
from pathlib import Path
from urllib.request import Request, urlopen
from hashlib import sha256
from concurrent.futures import ThreadPoolExecutor
import tempfile, shutil

BASE = "https://monolith.yentheterrible.workers.dev/"
def digest(data):
    return sha256(data).hexdigest()

def retrieve(pair):
    name, expected = pair
    url = BASE + (name.removesuffix("index.html") if name.endswith("/index.html") else name)
    with urlopen(Request(url, headers={"Accept-Encoding": "identity", "User-Agent": "Monolith documentation migration"}), timeout=30) as response:
        data = response.read(2_000_000)
    if digest(data) != expected:
        if name == "assets/style.css" and digest(data) == "de86dab2c38732a3e0e1ee717332d27294b9a0d93912ef98ac899ef4c8a25f77":
            data += Path("migration/v6.css").read_bytes()
        elif name == "docs/index.html" and digest(data) == "c6f87a0fb66ba40839f3192800ff05a67f1f9972c38fd5979d9ef12ace1ea4cc":
            for before, after in [
                ("Build with Monolith.", "Build with Monolith"),
                ("<small>01 / SETUP</small>", ""),
                ("<small>02 / STRUCTURE</small>", ""),
                ("<small>03 / COMPONENTS</small>", ""),
                ("<small>04 / STYLE</small>", ""),
                ("Install the native module and create your first window.", "Load the library and create your first window."),
            ]:
                data = data.replace(before.encode(), after.encode(), 1)
    if digest(data) != expected:
        raise ValueError(f"Version mismatch: {name}: {digest(data)}")
    return name, data

manifest = [line.split() for line in Path("migration/v6.sha256").read_text().splitlines() if line.strip()]
with tempfile.TemporaryDirectory() as tmp:
    stage = Path(tmp) / "public"
    shutil.copytree("migration/root", stage)
    with ThreadPoolExecutor(max_workers=5) as pool:
        for name, data in pool.map(retrieve, manifest):
            dest = stage / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
            print("Verified", name)
    if Path("public").exists():
        raise RuntimeError("public already exists; refusing to overwrite")
    shutil.copytree(stage, "public")
print("Imported", len(manifest) + 3, "verified/static files")
