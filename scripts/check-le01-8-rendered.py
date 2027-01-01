#!/usr/bin/env python3
"""Compare the actual LE01.8 build with the accepted LE01.7 render."""
import json
from pathlib import Path
import sys
import importlib.util
import re
from html import unescape
from html.parser import HTMLParser
spec=importlib.util.spec_from_file_location("withdrawal_export",Path(__file__).with_name("export-text-only.py"))
mod=importlib.util.module_from_spec(spec)
sys.modules[spec.name]=mod
spec.loader.exec_module(mod)
archive,candidate=map(Path,sys.argv[1:3])
record=json.loads(Path("sources/editorial/le01-8-regional-geography-identities-and-settlements.json").read_text())
def routes(root):
    return {p.relative_to(root).as_posix() for p in root.rglob("*.html")}
def doc(root,route):
    return mod.Document((root/route).read_text())
def blocks(d,cls):
    return [d.html[n.start:n.end] for n in d.root.walk() if cls in n.classes()]
def plain(raw):
    return " ".join(unescape(re.sub(r"<[^>]*>"," ",raw)).split())
# Extract phrase text without inventing whitespace at inline element boundaries.
# Keep plain() unchanged for strict comparison of historical rendered paragraphs.
class PhraseText(HTMLParser):
    blocks = frozenset(("article", "section", "div", "p", "br", "hr", "h1", "h2", "h3", "h4", "h5", "h6", "li", "ul", "ol", "table", "thead", "tbody", "tfoot", "tr", "td", "th", "blockquote", "pre", "dl", "dt", "dd"))
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []
    def handle_starttag(self, tag, attrs):
        if tag in self.blocks:
            self.parts.append(" ")
    def handle_endtag(self, tag):
        if tag in self.blocks:
            self.parts.append(" ")
    def handle_data(self, data):
        self.parts.append(data)
def phrase_plain(raw):
    parser = PhraseText()
    parser.feed(raw)
    parser.close()
    return " ".join("".join(parser.parts).split())
def route(id):
    return f"articles/{id}/index.html"
old,new=routes(archive),routes(candidate)
added={route(x["id"]) for x in record["newArticles"]}
revised={route(x["id"]) for x in record["revisions"]}
assert len(old)==533 and len(new)==536 and new-old==added and old<=new
unchanged=0
for r in sorted(old):
    if not r.startswith("articles/"):continue
    a,b=doc(archive,r),doc(candidate,r)
    if r not in revised:
        assert blocks(a,"prose")==blocks(b,"prose"), (r,"untouched article body changed")
        unchanged+=1
    else:
        # All original text-bearing paragraphs remain in the expanded body, in order.
        def paragraphs(d):
            return [plain(d.html[n.start:n.end]) for n in d.root.walk() if "prose" in n.classes() for n in n.walk() if n.tag=="p"]
        before,after=paragraphs(a),paragraphs(b)
        it=iter(after)
        assert all(any(p==q for q in it) for p in before),(r,"original rendered paragraphs changed")
    # Existing infoboxes, national exhibits, specialist guides and contextual artwork must render unchanged.
    for cls in ("article-side","national-exhibits-collection","contextual-artwork-collection",
                "loretician-specialist-guide","misan-specialist-guide","cradle-specialist-guide",
                "algonian-specialist-guide","league-specialist-guide","dwarven-specialist-guide",
                "mesomaic-specialist-guide","thalassian-specialist-guide"):
        assert blocks(a,cls)==blocks(b,cls),(r,cls,"accepted exhibit changed")
for item in record["newArticles"]:
    r=route(item["id"])
    d=doc(candidate,r)
    text=phrase_plain(" ".join(blocks(d,"prose")))
    assert text and len(text)>700,(r,"missing substantive article")
    for phrase in item["renderedPhrases"]:
        assert phrase in text,(r,phrase)
    for target in item["related"]:
        assert f'href="/Galatonia/articles/{target}/"' in " ".join(blocks(d,"prose")),(r,target,"missing related body link")
    assert not any(mod.visual(n) for n in d.root.walk()),(r,"new visual asset")
for item in record["revisions"]:
    d=doc(candidate,route(item["id"]))
    text=phrase_plain(" ".join(blocks(d,"prose")))
    for phrase in item["renderedPhrases"]:
        assert phrase in text,(item["id"], phrase)
    for target in item["related"]:
        assert f'href="/Galatonia/articles/{target}/"' in " ".join(blocks(d,"prose")),(item["id"],target,"missing reciprocal body link")
report={"oldRoutes":len(old),"candidateRoutes":len(new),"newCodices":len(added),
        "revisedCodices":len(revised),"unchangedArticleBodies":unchanged,
        "originalRenderedParagraphsPreserved":True,"acceptedPanelsPreserved":True,
        "newRoutes":sorted(added),"revisedRoutes":sorted(revised)}
out=Path("qa-text-only");out.mkdir(exist_ok=True)
(out/"le01-8-rendered.json").write_text(json.dumps(report,indent=2)+"\n")
print(report)
