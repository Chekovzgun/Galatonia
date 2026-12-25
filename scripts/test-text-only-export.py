"""Regression tests for the publication exporter; no third-party dependency."""
import importlib.util
from pathlib import Path
import sys
import tempfile
import unittest

spec = importlib.util.spec_from_file_location("text_only", Path(__file__).with_name("export-text-only.py"))
mod = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = mod
spec.loader.exec_module(mod)


class WithdrawalTests(unittest.TestCase):
    def test_visuals_removed_but_readable_canon_survives(self):
        html = '''<!doctype html><html><body><main><h1>Preserved</h1><article class="article-layout with-side"><aside class="infobox article-side"><h2 id="article-facts">Title</h2><figure><img src="/Galatonia/a.png"><figcaption>Artwork caption</figcaption></figure></aside><div class="prose"><figure id="old-flag"><a href="/Galatonia/a.svg"><img src="/Galatonia/a.svg"></a><figcaption>Flag</figcaption></figure><figure class="historical-quotation"><blockquote>Canonical quotation.</blockquote><figcaption>Attribution</figcaption></figure><p>Exact source text.</p></div><section class="national-exhibit"><div class="exhibit-chart">Duplicate chart.</div><table><tr><td>95</td></tr></table><div class="misan-government-chain"><div class="exhibit-node">Authority</div><div class="exhibit-edge">Elects</div><div class="exhibit-node">Parliament</div><div class="exhibit-edge" aria-hidden="true">↓</div></div></section><div class="contextual-artwork-collection"><figure><img src="/Galatonia/em06/a.webp"></figure></div></article></main></body></html>'''
        out, counts = mod.transform(html)
        self.assertEqual(counts["captioned_placements"], 3)
        for text in ("Canonical quotation.", "Attribution", "Exact source text.", "<table>",
                     "Authority", "Elects", "Parliament", 'id="old-flag"', 'id="article-facts"'):
            self.assertIn(text, out)
        for text in ("<img", "Artwork caption", "Flag</figcaption>", "with-side",
                     "exhibit-node", "exhibit-chart", "contextual-artwork-collection",
                     "↓", "Duplicate chart."):
            self.assertNotIn(text, out)
        self.assertEqual(mod.transform(out)[0], out)

    def test_retains_infobox_facts_and_nonvisual_page_bytes(self):
        html = '<article class="article-layout with-side"><aside class="article-side"><h2>Nation</h2><figure><img src="flag.png"></figure><dl><dt>Capital</dt><dd>Algion</dd></dl></aside></article>'
        out, counts = mod.transform(html)
        self.assertIn('with-side', out)
        self.assertIn('<dt>Capital</dt><dd>Algion</dd>', out)
        self.assertNotIn('<figure>', out)
        text = '<!DOCTYPE html><main><h1 id="title">Title</h1><p>Literal &amp; untouched text.</p></main>'
        self.assertEqual(mod.transform(text)[0], text)

    def test_council_chart_only_exact_allowlist(self):
        chart = '<div class="exhibit-chart" aria-label="Constitutional allocation"><div class="exhibit-bar-row">Humans 36</div></div>'
        approved = '<section id="exhibit-as-iv01" data-exhibit-id="AS-IV01">' + chart + '<table><tr><td>36</td></tr></table></section>'
        raw = approved + '<figure><img src="council.jpg"></figure>' + '<section data-exhibit-id="AS-IV02">' + chart + '</section>'
        out, counts = mod.transform(raw, mod.COUNCIL_ROUTE)
        self.assertIn(approved, out)
        self.assertEqual(counts["retained_data_charts"], 1)
        self.assertEqual(counts["duplicate_charts"], 1)
        self.assertEqual(out.count('class="exhibit-chart"'), 1)
        self.assertNotIn('council.jpg', out)
        self.assertNotIn('exhibit-chart', mod.transform(raw, 'articles/other/index.html')[0])
        self.assertEqual(mod.transform(out, mod.COUNCIL_ROUTE)[0], out)

    def test_media_variants(self):
        for url in ['a.webp?x=1', '/Galatonia/a.SVG#part', 'data:image/png;base64,AAAA', 'a%2Epng']:
            self.assertTrue(mod.media_url(url), url)
        for url in ['/Galatonia/articles/atlas-of-the-known-world/', '#timeline', 'site.css', 'script.js']:
            self.assertFalse(mod.media_url(url), url)


if __name__ == '__main__':
    unittest.main()
