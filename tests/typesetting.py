"""Check real static math, local assets, source bindings and readable fallbacks."""
import json
from html.parser import HTMLParser
from pathlib import Path
import re
import sys

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))
from math_typesetting import FIGURE_NOTES, RECORDS, WALKS, PRACTICE, PATTERN, INLINE_PATTERN, validate_sources

chapters=sum([json.loads((ROOT/f'content/part{i}.json').read_text()) for i in range(1,4)],[])
for lesson in json.loads((ROOT/'content/deepening.json').read_text()):
    next(c for c in chapters if c['id']==lesson['chapter'])['lessons'].append(lesson)
validate_sources(chapters)
figures = json.loads((ROOT / 'content/figures.json').read_text())
figure_svgs = {f'{f["chapter"]}-{f["lesson"]}': [f['svg']] for f in figures}
figure_svgs.update({w['id']: [f['svg'] for f in w['frames']] for w in WALKS})
assert set(FIGURE_NOTES) == set(figure_svgs)
for key, svgs in figure_svgs.items():
    for svg, step in zip(svgs, FIGURE_NOTES[key], strict=True):
        x0, y0, width, height = map(float, re.search(r'viewBox="([^"]+)"', svg)[1].split())
        assert step['marks']
        for mark in step['marks']:
            x, y = mark['at']
            assert x0 < x < x0 + width and y0 < y < y0 + height, (key, mark)
            assert all(mark[field].strip() for field in ['title', 'data', 'latex', 'why'])

class Inspect(HTMLParser):
    def __init__(self):
        super().__init__();self.maths=0;self.tex=[];self.stories=0;self.scripts=[];self.ids=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='math':self.maths+=1
        if 'data-intuition' in a:self.stories+=1
        if tag=='script' and 'src' in a:self.scripts.append(a['src'])
        if 'id' in a:self.ids.append(a['id'])

assert len(RECORDS)==129
assert len(WALKS)==10 and sum(len(w['frames']) for w in WALKS)==40
for c in chapters:
    source=(ROOT/f'chapters/{c["id"]}.html').read_text();doc=Inspect();doc.feed(source)
    assert doc.stories==1
    assert len(doc.ids)==len(set(doc.ids)),c['id']
    walks=[w for w in WALKS if w['chapter']==c['id']]
    expected=sum(r['chapter']==c['id'] for r in RECORDS)+1+sum(1+len(w['frames']) for w in walks)
    annotated = [w['id'] for w in walks] + [key for key in figure_svgs if key.startswith(c['id']+'-')]
    expected += sum(len(step['marks']) for key in annotated for step in FIGURE_NOTES[key])
    assert source.count('data-figure-config') == len(annotated), c['id']
    inline = sum(len(INLINE_PATTERN.findall(lesson['body'])) for lesson in c['lessons'])
    assert source.count('class="inline-equation"') == inline, c['id']
    assert 'data-tex=' not in source, c['id']
    assert doc.maths == expected + inline, (c['id'], doc.maths, expected + inline)
    assert not PATTERN.search(source),c['id']
    for w in walks:
        assert w['id'] in doc.ids
        assert 'class="walk-stages"' in source
        for f in w['frames']:
            assert f['title'] in source
    assert 'data-story-plot' in source and 'data-story-summary' in source
    assert 'data-story-config' in source and 'story-input-'+c['id'] in source
    assert 'katex-error' not in source
    assert any('intuition.mjs' in s for s in doc.scripts)
    assert '#intuition' in source
for name, expected in [('handbook.html', 1), ('case-study.html', 4)]:
    source = (ROOT / name).read_text()
    doc = Inspect()
    doc.feed(source)
    content_name = 'study-case.html' if name == 'case-study.html' else name
    authored = (ROOT / 'content' / content_name).read_text()
    inline = len(INLINE_PATTERN.findall(authored))
    assert source.count('class="inline-equation"') == inline, name
    assert 'data-tex=' not in source, name
    assert doc.maths == expected + inline, (name, doc.maths, expected + inline)
    assert not PATTERN.search(source), name
    assert 'katex-error' not in source, name
css=ROOT/'assets/vendor/katex/katex.min.css'
for ref in re.findall(r'url\(([^)]+)\)',css.read_text()):assert (css.parent/ref.strip('"\'')).is_file(),ref
assert (css.parent/'LICENSE').is_file()
assert '0.16.22' in (css.parent/'VERSION').read_text()

practice=(ROOT/'practice.html').read_text();doc=Inspect();doc.feed(practice)
assert practice.count('class="exercise-translation"') == len(PRACTICE)
solution_formulas = sum('latex' in s for q in PRACTICE for s in q['steps'])
assert doc.maths == solution_formulas + sum('promptLatex' in q for q in PRACTICE)
for q in PRACTICE:
    assert 'readQuestion' in q
print(f'134 chapter and auxiliary bindings, 40 staged formulas, {len(figure_svgs)} annotated figures, {solution_formulas} solution formulas, inline MathML and local math fonts passed.')
