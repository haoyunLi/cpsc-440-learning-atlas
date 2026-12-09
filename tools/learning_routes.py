"""Author the links once for chapter figures, experiments and practice feedback."""
from collections import defaultdict
import json
from urllib.parse import urlencode
from lesson_outline import collect_ids


def load_routes(root, chapters, figures, walks, notes, questions):
    routes = defaultdict(list)
    for cid, entries in json.loads((root / 'content/learning-routes.json').read_text()).items():
        routes[cid].extend(entries if isinstance(entries, list) else [entries])
    questions = {question['id']: question for question in questions}
    targets = {c['id']: {l['id']: None for l in c['lessons']} for c in chapters}
    for figure in figures:
        key = f'{figure["chapter"]}-{figure["lesson"]}'
        targets[figure['chapter']]['figure-' + key] = notes[key]
    for walk in walks:
        targets[walk['chapter']][walk['id']] = notes[walk['id']]
    labs = {chapter['id']: chapter['sim'] for chapter in chapters}
    review_links = {}
    retry_points = defaultdict(list)

    chapter_markup = {c['id']: ''.join(l['body'] for l in c['lessons']) for c in chapters}
    for cid, route in ((cid, route) for cid, group in routes.items() for route in group):
        if 'lab' in route:
            valid_lab = route['lab'] == labs[cid]
        else:
            valid_lab = route['experiment'] in collect_ids(chapter_markup[cid])
        if not valid_lab or any(not targets[cid][target] for target in route['figures']):
            raise ValueError(f'Invalid experiment route for chapter {cid}')
        for qid, source in route['questions'].items():
            question = questions[qid]
            if question['chapter'] != cid:
                raise ValueError(f'Question {qid} belongs to a different chapter')
            if qid in review_links:
                raise ValueError(f'Question {qid} appears on multiple routes')

            def link(entry):
                target, step, point, label = entry
                frames = targets[cid][target]
                params = {'retry': qid}
                if step is not None:
                    if not frames or not 1 <= step <= len(frames) or not 1 <= point <= len(frames[step - 1]['marks']):
                        raise ValueError(f'Invalid figure step/point in review for {qid}')
                    params.update(step=step, point=point)
                elif frames or point is not None:
                    raise ValueError(f'Missing figure step/point in review for {qid}')
                if qid not in retry_points[cid, target]:
                    retry_points[cid, target].append(qid)
                return {'href': f'chapters/{cid}.html?{urlencode(params)}#{target}', 'label': label}

            default = link(source['review'])
            mistakes = source.get('mistakes', [])
            if mistakes and len(mistakes) != len(question.get('commonMistakes', [])):
                raise ValueError(f'Numeric review links do not match the known errors for {qid}')
            options = source.get('options', {})
            if any(question['type'] != 'choice' or not 0 <= int(i) < len(question['options']) or
                   int(i) == question['answer'] for i in options):
                raise ValueError(f'Invalid choice review links for {qid}')
            review_links[qid] = {'default': default, 'mistakes': [link(entry) for entry in mistakes],
                                 'options': {i: link(entry) for i, entry in options.items()}}
    return routes, review_links, retry_points
