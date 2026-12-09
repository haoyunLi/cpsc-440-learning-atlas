import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gradeAnswer, answerFeedback, practiceLocation, reviewLink} from '../assets/learning.mjs';

const questions = JSON.parse(readFileSync(new URL('../content/practice.json', import.meta.url), 'utf8'));
assert.ok(questions.length >= 40, 'The course bank must cover the planned problem families.');
assert.equal(new Set(questions.map(q => q.chapter)).size, 10);
assert.equal(new Set(questions.map(q => q.id)).size, questions.length);
for (const q of questions) {
  assert.ok(q.steps.length >= 3 && q.hint && q.pitfall && q.conclusion && q.rCode, q.id);
  assert.equal(gradeAnswer(q, String(q.answer)).correct, true, q.id);
  for (const invalid of ['', ' ', 'NaN', 'Infinity', '2abc', '2,4', null]) assert.equal(gradeAnswer(q, invalid).valid, false, `${q.id}: ${invalid}`);
  assert.equal(gradeAnswer(q, String(q.answer + (q.type === 'choice' ? 1 : 10 * (q.tolerance || .001)))).correct, false, q.id);
  if (q.type === 'choice') assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, q.id);
  else assert.ok(Number.isFinite(q.answer) && (q.tolerance > 0 || q.integer && q.tolerance === 0), q.id);
  assert.ok(!/Haoyun|haoyun|\/Users\//.test(JSON.stringify(q)), `Private identity in ${q.id}`);
  if (q.type === 'choice') {
    assert.equal(q.optionExplanations.length, q.options.length, q.id);
    q.optionExplanations.forEach((explanation, i) => {
      assert.ok(explanation.length > 15, q.id);
      assert.ok(answerFeedback(q, String(i)).includes(explanation), q.id);
    });
  }
  for (const mistake of q.commonMistakes || []) {
    assert.ok(Number.isFinite(mistake.value) && mistake.tolerance >= 0, q.id);
    assert.equal(gradeAnswer(q, String(mistake.value)).correct, false, `${q.id}: a common mistake must not be the correct answer`);
    assert.ok(answerFeedback(q, String(mistake.value)).includes(mistake.feedback), q.id);
  }
}
assert.ok(questions.filter(q => q.commonMistakes?.length).length >= 15);
assert.equal(gradeAnswer({type:'numeric',answer:-2,tolerance:.001}, '−2').correct, true);
assert.equal(gradeAnswer({type:'numeric',answer:.002,tolerance:.00001}, '2e-3').correct, true);
assert.equal(gradeAnswer({type:'numeric',answer:62,tolerance:.01,integer:true}, '61.995').correct, false);
const previousLocation = 'https://example.org/cpsc-440-learning-atlas/practice.html?chapter=07&q=variance&answer=16#p11-04';
assert.equal(practiceLocation(previousLocation, {mixed:true}), 'https://example.org/cpsc-440-learning-atlas/practice.html?mode=mixed');
assert.equal(practiceLocation(previousLocation), 'https://example.org/cpsc-440-learning-atlas/practice.html');
const filtered = new URL(practiceLocation(previousLocation, {chapter:'05', level:'综合', status:'review', query:' power '}));
assert.equal(filtered.searchParams.get('chapter'), '05');
assert.equal(filtered.searchParams.get('level'), '综合');
assert.equal(filtered.searchParams.get('status'), 'review');
assert.equal(filtered.searchParams.get('q'), 'power');
assert.equal(filtered.searchParams.has('answer'), false);
assert.equal(filtered.hash, '');
const revealed = new URL(practiceLocation(previousLocation, {chapter:'11', mixed:true, question:'p11-04'}));
assert.equal(revealed.searchParams.get('chapter'), '11');
assert.equal(revealed.searchParams.has('mode'), false);
assert.equal(revealed.hash, '#p11-04');
const practicePage = readFileSync(new URL('../practice.html', import.meta.url), 'utf8');
const grading = JSON.parse(practicePage.match(/id="practice-grading">([^<]+)<\/script>/)[1]);
const linkCases = [
  ['p08-01', '4.333', 'figure-08-worked', '1'],
  ['p08-01', '0.077', 'figure-08-worked', '3'],
  ['p08-09', '2', 'unbalanced-anova-worked', null],
  ['p15-01', '16', 'figure-15-efficiency', '1'],
  ['p15-02', '2', 'figure-15-efficiency', '2'],
  ['p11-02', '5.273', 'figure-11-prediction', '2'],
  ['p11-10', '0', 'figure-11-prediction', '3'],
  ['p11-10', '3', 'figure-11-prediction', '4'],
  ['p09-05', '3.92', 'figure-09-unequal-n-pairwise', '3'],
  ['p09-05', '6.75', 'figure-09-unequal-n-pairwise', '2'],
  ['p14-05', '17.97', 'figure-14-unbalanced-ss-hypotheses', '5'],
  ['p14-05', '7.26', 'figure-14-unbalanced-ss-hypotheses', '2'],
  ['p14-05', '41.61', 'figure-14-unbalanced-ss-hypotheses', '4'],
  ['p14-09', '3', 'figure-14-unbalanced-ss-hypotheses', '3'],
];
for (const [id, raw, target, point] of linkCases) {
  const link = reviewLink(grading[id], raw);
  const url = new URL(link.href, new URL('../practice.html', import.meta.url));
  assert.equal(url.hash, '#' + target, id);
  assert.equal(url.searchParams.get('point'), point, id);
  assert.equal(url.searchParams.get('retry'), id, id);
  const chapter = readFileSync(url, 'utf8');
  assert.ok(chapter.includes(`id="${target}"`), id);
  assert.ok(chapter.includes(`data-retry-question="${id}"`), id);
  assert.equal(reviewLink(grading[id], ''), null, id);
  assert.equal(reviewLink(grading[id], String(grading[id].answer)), null, id);
}
assert.equal(reviewLink(grading['p06-04'], '100'), null);
const routed = questions.filter(q => grading[q.id].reviewLinks);
assert.equal(new Set(routed.map(q => q.chapter)).size, 10);
for (const q of routed) {
  const {default: fallback, mistakes, options} = grading[q.id].reviewLinks;
  for (const value of [fallback, ...mistakes, ...Object.values(options)]) {
    const url = new URL(value.href, new URL('../practice.html', import.meta.url));
    const chapter = readFileSync(url, 'utf8');
    assert.ok(chapter.includes(`id="${url.hash.slice(1)}"`), q.id);
    assert.ok(chapter.includes(`data-retry-question="${q.id}"`), q.id);
  }
}
console.log(`${questions.length} practice records validated, including targeted review links, rounded wrong answers and invalid-answer handling.`);
