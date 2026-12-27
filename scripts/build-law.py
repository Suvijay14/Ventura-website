"""Turns the official consolidated AI Act page into passages for the admin chatbot.

Usage: python3 scripts/build-law.py <page.html> <YYYYMMDD of the consolidated version>
Get the page with:
  curl -L -H "Accept: application/xhtml+xml" -H "Accept-Language: eng" \
    http://publications.europa.eu/resource/celex/02024R1689-<YYYYMMDD>
"""
import json, re, sys
from html.parser import HTMLParser
from pathlib import Path

SIZE = 1800
VOID = {"br", "img", "hr", "col", "meta", "link", "input"}

class Reader(HTMLParser):
    """Collects each article and annex. Editor marks such as the amendment arrows are left out."""
    def __init__(self):
        super().__init__(); self.stack = []; self.parts = {}; self.order = []; self.now = None; self.field = "text"; self.mute = 0
    def handle_starttag(self, tag, attrs):
        a = dict(attrs); cls = a.get("class") or ""; ident = a.get("id") or ""
        opened = None
        if re.fullmatch(r"(art_\d+[a-z]*|anx_[IVXLC]+[a-z]*)", ident):
            self.now = ident; self.field = "text"
            if ident not in self.parts: self.parts[ident] = {"name": "", "title": "", "text": ""}; self.order.append(ident)
            opened = "part"
        elif self.now and cls in {"title-article-norm", "title-annex-1"}: self.field = "name"; opened = "field"
        elif self.now and cls in {"stitle-article-norm", "title-annex-2"}: self.field = "title"; opened = "field"
        elif cls in {"modref", "arrow", "footnote", "superscript", "disclaimer"} or tag in {"script", "style"}: self.mute += 1; opened = "mute"
        elif self.now and tag in {"p", "div", "li", "tr"} and "inline-element" not in cls and "grid-list-column-2" not in cls: self.parts[self.now]["text"] += "\n"
        if tag not in VOID: self.stack.append((tag, opened))
    def handle_endtag(self, tag):
        if tag in VOID: return  # "<br/>" also reports an end tag, and it was never put on the stack.
        while self.stack:
            name, opened = self.stack.pop()
            if opened == "field": self.field = "text"
            elif opened == "mute": self.mute -= 1
            elif opened == "part": self.now = None
            if name == tag: break
    def handle_data(self, data):
        if self.now and not self.mute: self.parts[self.now][self.field] += re.sub(r"\s+", " ", data)

page, version = Path(sys.argv[1]).read_text(encoding="utf-8"), sys.argv[2]
reader = Reader(); reader.feed(page)
passages = []
for ident in reader.order:
    part = reader.parts[ident]
    name = " ".join(part["name"].split()).title()
    if ident.startswith("anx_"): name = "Annex " + ident[4:]
    title = f"AI Act, {name}: {' '.join(part['title'].split())}".rstrip(": '")
    lines = [" ".join(line.split()) for line in part["text"].split("\n")]
    current = ""
    for line in filter(None, lines):
        if len(current) + len(line) > SIZE and current:
            passages.append({"title": title, "text": current}); current = ""
        current = f"{current}\n{line}".strip()
    if current: passages.append({"title": title, "text": current})
out = Path(__file__).resolve().parent.parent / "lib/assistant/law.json"
out.write_text(json.dumps({"version": f"{version[:4]}-{version[4:6]}-{version[6:]}", "passages": passages}, ensure_ascii=False) + "\n", encoding="utf-8")
print(len(reader.order), "articles and annexes,", len(passages), "passages,", out.stat().st_size // 1024, "KB")
