#!/usr/bin/env python3
"""Create the publication-only text edition from the verified archival build.

Source Markdown, image masters, asset catalogues, and historical QA remain
unchanged. This exporter never mutates dist. Every modification to public HTML
is an explicit removal of visual presentation or conversion of a graphical
reference to existing text. A fresh Pagefind index is made after export.
"""
from argparse import ArgumentParser
from collections import Counter
from dataclasses import dataclass, field
from hashlib import sha256
from html import escape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import unquote, urljoin, urlsplit

BASE = "/Galatonia/"
MEDIA = re.compile(r"\.(?:png|jpe?g|webp|avif|svgz?|gif|ico|bmp|tiff?|heic|heif|apng|mp4|webm|mov)(?:$|[?#])", re.I)
VOID = set("area base br col embed hr img input link meta param source track wbr".split())
IMAGE_TAGS = {"img", "picture", "svg", "canvas", "object", "embed", "video"}
# Graphic group classes only. Text, relationships, order and hyperlinks remain.
GRAPH_CLASSES = set("""
exhibit-government exhibit-chain exhibit-node exhibit-edge exhibit-judiciary
misan-government-chain misan-government-offices cradle-deliberation cradle-blocs
algonian-city-structure algonian-kingdom algonian-cities league-structure
league-assembly league-princes league-origin league-turning-point league-outcomes
dwarven-institution-list dwarven-exhibit-list dwarven-traditions dwarven-technology
dwarven-geography mesomaic-hierarchy mesomaic-exhibit-list mesomaic-succession
mesomaic-territories mesomaic-society mesomaic-technology
thalassian-exhibit-list thalassian-institutions thalassian-succession
thalassian-territories thalassian-society thalassian-technology
""".split())


@dataclass
class Node:
    tag: str
    attrs: dict
    start: int
    open_end: int
    end: int
    children: list = field(default_factory=list)

    def classes(self):
        return set((self.attrs.get("class") or "").split())

    def walk(self):
        yield self
        for child in self.children:
            yield from child.walk()


class Document(HTMLParser):
    def __init__(self, html):
        super().__init__(convert_charrefs=False)
        self.html = html
        self.offsets = [0]
        for match in re.finditer("\n", html):
            self.offsets.append(match.end())
        self.root = Node("#document", {}, 0, 0, len(html))
        self.stack = [self.root]
        self.feed(html)
        self.close()
        for n in self.stack[1:]:
            n.end = len(html)

    def position(self):
        line, col = self.getpos()
        return self.offsets[line - 1] + col

    def start(self, tag, attrs, selfclosed):
        pos = self.position()
        end = pos + len(self.get_starttag_text())
        n = Node(tag, dict(attrs), pos, end, end)
        self.stack[-1].children.append(n)
        if not selfclosed and tag not in VOID:
            self.stack.append(n)

    def handle_starttag(self, tag, attrs):
        self.start(tag, attrs, False)

    def handle_startendtag(self, tag, attrs):
        self.start(tag, attrs, True)

    def handle_endtag(self, tag):
        pos = self.position()
        end = self.html.index(">", pos) + 1
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                for n in self.stack[i + 1:]:
                    n.end = pos
                self.stack[i].end = end
                del self.stack[i:]
                break


def media_url(value):
    value = (value or "").strip()
    return bool(re.match(r"data:(?:image|video)/", value, re.I) or MEDIA.search(unquote(value)))


def visual(n):
    return n.tag in IMAGE_TAGS


def image_figure(n):
    return n.tag == "figure" and any(visual(c) for c in n.walk() if c is not n)


def figure_only_infobox(n):
    return n.tag == "aside" and "article-side" in n.classes() and any(image_figure(c) for c in n.children) and all(
        c.tag == "h2" or image_figure(c) for c in n.children
    )


def anchor_bookmarks(n):
    # Retain fragment compatibility, but never render a blank figure or frame.
    return "".join(f'<span id="{escape(c.attrs["id"], quote=True)}" hidden></span>'
                   for c in n.walk() if c.attrs.get("id"))


def open_tag(n, attrs):
    return "<" + n.tag + "".join(
        " " + k if v is None else " " + k + '="' + escape(v, quote=True) + '"'
        for k, v in attrs.items()
    ) + ">"


def transform(raw):
    doc = Document(raw)
    counts = Counter()
    counts["captioned_placements"] = sum(image_figure(n) for n in doc.root.walk())
    edits = []

    def visit(n, in_graph=False):
        cls = n.classes()
        category = None
        if "contextual-artwork-collection" in cls:
            category = "contextual_collections"
        elif "gallery" in cls and any(image_figure(c) for c in n.walk()):
            category = "image_galleries"
        elif figure_only_infobox(n):
            category = "figure_only_infoboxes"
        elif image_figure(n):
            category = "figures"
        elif visual(n) or n.tag == "source" and media_url(n.attrs.get("src")):
            category = "bare_media"
        elif "exhibit-chart" in cls:
            category = "duplicate_charts"
        elif "map-tools" in cls or n.attrs.get("id") == "atlas-instructions":
            category = "map_controls"
        elif n.tag in {"a", "link"} and media_url(n.attrs.get("href")):
            category = "direct_media_links"
        elif n.tag == "meta" and media_url(n.attrs.get("content")):
            category = "media_metadata"
        elif ("exhibit-edge" in cls or in_graph and n.tag == "span") and n.attrs.get("aria-hidden") == "true" and re.sub("<[^>]*>", "", raw[n.open_end:n.end]).strip() in {"↓", "→", "↔", "←"}:
            # Only decorative arrows; text-bearing relationship labels remain.
            assert re.sub("<[^>]*>", "", raw[n.open_end:n.end]).strip() in {"↓", "→", "↔", "←"}, "unexpected hidden relationship text"
            category = "decorative_arrows"
        if category:
            assert n.end >= n.open_end, "malformed visual element"
            counts[category] += 1
            edits.append((n.start, n.end, anchor_bookmarks(n)))
            return

        attrs = dict(n.attrs)
        changed = False
        if cls & GRAPH_CLASSES:
            classes = [c for c in (attrs.get("class") or "").split() if c not in GRAPH_CLASSES]
            if classes:
                attrs["class"] = " ".join(classes)
            else:
                attrs.pop("class", None)
            counts["textual_graph_elements"] += 1
            changed = True
        if n.tag == "article" and "with-side" in cls and any(figure_only_infobox(c) for c in n.children):
            attrs["class"] = " ".join(c for c in attrs["class"].split() if c != "with-side")
            changed = True
        if changed:
            edits.append((n.start, n.open_end, open_tag(n, attrs)))
        for c in n.children:
            visit(c, in_graph or bool(cls & GRAPH_CLASSES))

    for n in doc.root.children:
        visit(n)
    out = raw
    right = len(raw)
    for start, end, replacement in sorted(edits, reverse=True):
        assert end <= right, "overlapping edits"
        out = out[:start] + replacement + out[end:]
        right = start
    return out, counts


def digest(data):
    return sha256(data).hexdigest()


def roster(root):
    return {p.relative_to(root).as_posix(): p for p in root.rglob("*") if p.is_file()}


def check_public(root):
    files = roster(root)
    html = {k: Document(p.read_text(encoding="utf8")) for k, p in files.items() if k.endswith(".html")}
    assert len(html) == 510, f"expected 510 pages, found {len(html)}"
    assert sum(k.startswith("articles/") for k in html) == 498
    ids = {}
    for name, d in html.items():
        ids[name] = {n.attrs["id"] for n in d.root.walk() if n.attrs.get("id")}
    links = fragments = 0
    for name, d in html.items():
        here = "https://chekovzgun.github.io" + BASE + name.removesuffix("index.html")
        for n in d.root.walk():
            assert not visual(n), (name, n.tag, "visual markup remains")
            assert not n.classes() & GRAPH_CLASSES, (name, n.classes(), "diagram remains")
            assert "exhibit-chart" not in n.classes(), (name, "graph remains")
            for key in ("href", "src", "data", "poster", "content"):
                assert not media_url(n.attrs.get(key)), (name, key, n.attrs.get(key))
            assert not n.attrs.get("srcset"), (name, "srcset remains")
            if n.tag not in {"a", "link", "script"}:
                continue
            value = n.attrs.get("href") or n.attrs.get("src")
            if not value or value.startswith(("mailto:", "tel:", "javascript:")):
                continue
            url = urlsplit(urljoin(here, value))
            if url.netloc != "chekovzgun.github.io" or not url.path.startswith(BASE):
                continue
            target = unquote(url.path[len(BASE):]) or "index.html"
            if target.endswith("/"):
                target += "index.html"
            elif target not in files and target + "/index.html" in files:
                target += "/index.html"
            assert target in files, (name, "unresolved publication link", value)
            links += 1
            if url.fragment and target in ids:
                assert unquote(url.fragment) in ids[target], (name, "missing fragment", value)
                fragments += 1
    for name, path in files.items():
        assert not MEDIA.search(name), ("published visual asset", name)
        if name.endswith((".css", ".html", ".js", ".mjs")):
            # Background gradients and navigation glyphs are interface styling,
            # not artwork. Image/video data URIs and media URLs are forbidden.
            content = path.read_text(encoding="utf8", errors="strict")
            if name.endswith(".css") and not name.startswith("pagefind/"):
                for value in re.findall(r"url\(\s*['\"]?([^)'\"]+)", content, re.I):
                    assert not media_url(value), (name, value)
    return {"routes": len(html), "codices": 498, "localLinks": links, "fragmentTargets": fragments,
            "visualAssets": 0, "visualMarkup": 0}


def export(src, dst, evidence):
    assert src.is_dir() and not dst.exists(), "output must be a new directory"
    assert src.resolve() != dst.resolve()
    dst.mkdir(parents=True)
    evidence.mkdir(parents=True, exist_ok=True)
    original = roster(src)
    totals = Counter()
    routes = {}
    removed = {}
    for name, path in sorted(original.items()):
        if name.startswith("pagefind/"):
            continue  # Regenerate the search index from the actual edition.
        data = path.read_bytes()
        if MEDIA.search(name):
            removed[name] = digest(data)
            continue
        output = dst / name
        output.parent.mkdir(parents=True, exist_ok=True)
        if name.endswith(".html"):
            transformed, counts = transform(data.decode("utf8"))
            newdata = transformed.encode("utf8")
            totals.update(counts)
            routes[name] = {"archiveSHA256": digest(data), "publicSHA256": digest(newdata),
                            "removals": dict(counts)}
            output.write_bytes(newdata)
        else:
            output.write_bytes(data)
    assert len(routes) == 510
    assert totals["captioned_placements"] == 148, totals
    assert len(removed) > 0
    assert set(roster(src)) == set(original), "archival build changed"
    record = {"mode": "text-only-publication", "archivalCaptionedPlacements": 148,
              "archivalApprovedArtworkPlacements": 147, "archivalDistinctVisuals": 78,
              "publicCaptionedVisualPlacements": 0, "removedPublicBinaryFiles": removed,
              "totals": dict(totals), "routes": routes}
    (evidence / "withdrawal-manifest.json").write_text(json.dumps(record, indent=2) + "\n")
    print("Exported", len(routes), "routes; withdrew", totals["captioned_placements"],
          "visual placements and", len(removed), "media files; archival build unchanged.")


def main():
    ap = ArgumentParser()
    ap.add_argument("--source", type=Path, default=Path("dist"))
    ap.add_argument("--destination", type=Path, default=Path("dist-public"))
    ap.add_argument("--evidence", type=Path, default=Path("qa-text-only"))
    ap.add_argument("--verify", action="store_true")
    args = ap.parse_args()
    if args.verify:
        result = check_public(args.destination)
        (args.evidence / "public-validation.json").write_text(json.dumps(result, indent=2) + "\n")
        print(result)
    else:
        export(args.source, args.destination, args.evidence)


if __name__ == "__main__":
    main()
