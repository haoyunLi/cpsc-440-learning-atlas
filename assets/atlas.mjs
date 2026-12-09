import * as M from './math.mjs';
import { parseSample } from './sample.mjs';
import { mountSearch } from './search.mjs?v=query-location-1';
import { mountLatinDesigner } from './latin.mjs';
import { boxplotAnalysis, drawBoxplot, boxplotRCode } from './boxplot.mjs';
import { mountCLT } from './clt.mjs';
import { mountBinomial, chapterProbabilityLabel as binomialProbabilityLabel, binomialTailSummary as summarizeBinomialTail } from './binomial.mjs?v=mobile-axis-1';
import { mountFactorial } from './factorial.mjs?v=simple-effect-arrows-1';
import { mountPaired } from './paired.mjs?v=readout-1';
import { mountAnova } from './anova.mjs?v=learning-route-1';
import { mountRegression } from './regression.mjs?v=variance-parts-1';
import { equationHTML } from './formulas.mjs';
const readingChapterIds = ['01', '04', '05', '06', '07', '08', '09', '14', '15', '11'];
export function normalizeReadingProgress(value) {
  return Array.isArray(value) ? [...new Set(value.filter(id => typeof id === 'string' && readingChapterIds.includes(id)))] : [];
}
const $=(s,r=document)=>r.querySelector(s);const fmt=(x,d=3)=>Number.isFinite(x)?x.toFixed(d):'—';const ns='http://www.w3.org/2000/svg';
function svg(label){return `<svg viewBox="0 0 680 320" role="img" aria-label="${label}"></svg>`}
function tag(type,attrs={},text=''){const n=document.createElementNS(ns,type);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(text)n.textContent=text;return n}
function add(s,type,a,t){const n=tag(type,a,t);s.append(n);return n}
function axes(s,xlabel,ylabel,xmin,xmax,ymin=0,ymax=1,xTickFormat=v=>fmt(v,1),yTickFormat=null){s.replaceChildren();const x=v=>85+(v-xmin)/(xmax-xmin)*550,y=v=>265-(v-ymin)/(ymax-ymin)*220;add(s,'line',{x1:85,y1:265,x2:635,y2:265,class:'plot-axis'});add(s,'line',{x1:85,y1:45,x2:85,y2:265,class:'plot-axis'});for(let i=0;i<=4;i++){const xx=xmin+(xmax-xmin)*i/4,yy=ymin+(ymax-ymin)*i/4;add(s,'text',{x:x(xx),y:288,'text-anchor':'middle',class:'plot-muted'},xTickFormat(xx));add(s,'line',{x1:80,x2:85,y1:y(yy),y2:y(yy),class:'plot-axis'});add(s,'text',{x:75,y:y(yy)+5,'text-anchor':'end',class:'plot-muted'},yTickFormat?yTickFormat(yy,(ymax-ymin)/4):fmt(yy,ymax-ymin<1?2:1))}add(s,'text',{x:350,y:316,'text-anchor':'middle',class:'plot-label'},xlabel);add(s,'text',{x:85,y:22,class:'plot-label'},ylabel);return {x,y}}
function curve(s,fn,xmin,xmax,map,cl='plot-line'){let d='';for(let i=0;i<=180;i++){const v=xmin+(xmax-xmin)*i/180;d+=(i?' L':'M')+map.x(v)+','+map.y(fn(v))}add(s,'path',{d,class:cl})}
function area(s,fn,a,b,map,color='#b9d9cc'){if(b<=a)return;let d=`M${map.x(a)},${map.y(0)}`;for(let i=0;i<=90;i++){const v=a+(b-a)*i/90;d+=` L${map.x(v)},${map.y(fn(v))}`}d+=` L${map.x(b)},${map.y(0)} Z`;add(s,'path',{d,fill:color,opacity:.7})}
function range(id,label,min,max,step,value){return `<label for="${id}">${label} <output id="${id}-v">${value}</output><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`}
// Keep nested modules out of this lab's output updates.
function setup(el,html,fn){el.innerHTML=html;const ownedRanges=[...el.querySelectorAll('input[type=range]')];const update=()=>{ownedRanges.forEach(i=>{$('#'+i.id+'-v',el).textContent=i.value});fn()};el.querySelectorAll('input,select,textarea').forEach(i=>i.addEventListener('input',update));update();return update}
function val(id,el){return Number($('#'+id,el).value)}
export function chapterProbabilityLabel(value, complement = 1 - value, digits = 6) {
  return binomialProbabilityLabel(value, complement, digits);
}
export function binomialTailSummary(n, p, k) {
  return summarizeBinomialTail(n, p, k);
}
export function formatSummaryNumber(value, spread = Math.abs(value)) {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  if (!(spread > 0)) return String(value);
  // Do not present cancellation noise (for example a theoretically zero fence)
  // as eight trustworthy significant digits. Exact zero remains distinct.
  if (Math.abs(value) < 16 * Number.EPSILON * spread) return '≈0';
  const digits = Math.min(17, Math.max(8, Math.floor(Math.log10(Math.abs(value))) - Math.floor(Math.log10(spread)) + 6));
  return Number(value.toPrecision(digits)).toString();
}
export function formatSummaryTick(value, span) {
  return Math.abs(value) < Math.abs(span) * 1e-12 ? '0' : Number(value.toPrecision(5)).toString();
}
function summaryMomentText(value, log10) {
  if (value === 0 && Number.isFinite(log10)) {
    const exponent = Math.floor(log10);
    return `${formatSummaryNumber(10 ** (log10 - exponent))}e${exponent}`;
  }
  return formatSummaryNumber(value);
}
export function summaryAnalysis(values, bins = 7) {
  if (values.length < 2 || values.length > 500 || values.some(v => !Number.isFinite(v) || Math.abs(v) > 1e10) || !Number.isInteger(bins) || bins < 3 || bins > 20) throw Error('请输入 2–500 个有效观测与 3–20 个 bins。');
  const min = Math.min(...values), max = Math.max(...values), spread = max - min;
  // Center and scale before taking moments. Identical decimals then have
  // exactly zero variance, while small changes around a large offset survive.
  const scaled = spread ? values.map(v => (v - min) / spread) : values.map(() => 0);
  const center = M.mean(scaled), scaledVariance = scaled.reduce((s, v) => s + (v - center) ** 2, 0) / (values.length - 1);
  const mean = spread ? min + center * spread : min, sd = Math.sqrt(scaledVariance) * spread, variance = sd * sd;
  const logVariance = spread && scaledVariance ? Math.log10(scaledVariance) + 2 * Math.log10(spread) : -Infinity;
  const q1 = M.quantile(values, .25), q3 = M.quantile(values, .75), iqr = q3 - q1;
  const padding = spread ? 0 : Math.max(Math.abs(min) * .1, min === 0 ? 1 : Number.MIN_VALUE);
  const lo = min - padding, hi = max + padding, span = hi - lo;
  const counts = Array(bins).fill(0);
  values.forEach(v => counts[Math.max(0, Math.min(bins - 1, Math.floor((v - lo) / span * bins)))]++);
  const offset = Math.abs(lo) / span >= 1000 ? lo : 0;
  const magnitude = Math.max(Math.abs(lo - offset), Math.abs(hi - offset));
  const exponent = magnitude >= 1e5 || magnitude < 1 ? Math.max(-323, Math.floor(Math.log10(magnitude))) : 0;
  const unit = 10 ** exponent, start = (lo - offset) / unit, end = (hi - offset) / unit;
  const axis = { start, end, offset, exponent, label: offset ? 'Y 的局部刻度（见图下基准）' : exponent ? `Y（刻度 × 1e${exponent}）` : 'Y（测量值）' };
  const scaleNote = offset ? `横轴实际测量值 Y = ${String(offset)} + 刻度${exponent ? ` × 1e${exponent}` : ''}。基准平移只用于显示，统计量仍使用原始数据。` : exponent ? `横轴刻度需乘以 1e${exponent}，才是原始测量值；数据与统计量没有改变单位。` : '';
  return { n: values.length, mean, median: M.median(values), variance, sd, iqr, fences: [q1 - 1.5 * iqr, q3 + 1.5 * iqr], spread, counts, axis, scaleNote,
    meanPosition: start + (mean - lo) / span * (end - start), varianceText: summaryMomentText(variance, logVariance), sdText: summaryMomentText(sd, logVariance / 2) };
}
export function inferenceProbabilities({ n, sigma, delta, alpha, tail }) {
  if (![n, sigma, delta, alpha].every(Number.isFinite) || n < 1 || sigma <= 0 || alpha <= 0 || alpha >= .5 || !['right', 'left', 'two'].includes(tail)) throw Error('无效的 z 检验设置。');
  const se = sigma / Math.sqrt(n), z = M.normalQuantile(1 - alpha / (tail === 'two' ? 2 : 1));
  const lower = tail === 'right' ? -Infinity : -z * se, upper = tail === 'left' ? Infinity : z * se;
  const nonRejection = M.normalCDF((upper - delta) / se) - M.normalCDF((lower - delta) / se), rejection = 1 - nonRejection;
  const inAlternative = tail === 'right' ? delta > 0 : tail === 'left' ? delta < 0 : delta !== 0;
  const classification = inAlternative ? 'alternative' : delta === 0 ? 'boundary' : 'null';
  return { se, lower, upper, nonRejection, rejection, classification, beta: inAlternative ? nonRejection : null, power: inAlternative ? rejection : null };
}
const instructions={summary:['只改一个数，数据图会怎么变？','先比较均值与中位数，再看同一组数据如何进入直方图和箱线图。'],probability:['Binomial 与 CLT 实验室','每一根柱是某个 count 的 probability；再亲自反复抽样观察 mean 的分布。'],inference:['Type I、Type II 与 power 实验室','先固定 rejection rule，再看指定真实均值下的拒绝与不拒绝概率。'],paired:['Pairing 的信息在哪里？','保留观测身份，比较整行排序与单列重排，追踪 difference、covariance 与 SE。'],variance:['χ² 与 variance CI 实验室','df 改变 reference distribution，并改变 variance interval 的不对称性。'],anova:['九株苗怎样变成一张 ANOVA 表？','改变组间距离或组内散布，再追踪一株苗对计算的贡献。'],multiple:['一百次研究里，会有几次误报？','改变每次研究的比较数，看看至少误报一次的风险会涨多快。'],factorial:['Interaction 与不同权重的 marginal means','先改变 cell means，再保持它们不变只改样本数，区分条件效应与样本构成。'],design:['Blocking 与 Latin square 实验室','沿光照梯度，比较各 treatment 在每个 block 中均出现的结构。'],regression:['同一个 x₀，两种不同的预测问题','在同一尺度上比较总体 mean 的 CI 与新个体的 PI；逐项追踪 h₀、variance、SE 与临界值。']};
function labSummary(el) {
  const examples = { near: [2, 3, 3, 4, 5], far: [2, 3, 3, 4, 18] };
  const update=setup(el, `<p>五个人的零花钱里，只有最后一个人的钱从 5 元变成 18 元。如果全体平分，每人分到的钱会变多少？排在中间的那个人会变吗？</p>
    <div class="lab-actions experiment-choices" role="group" aria-label="切换第五个人的零花钱"><button type="button" class="secondary" data-summary-example="near" aria-pressed="false">第五个人有 5 元</button><button type="button" class="secondary" data-summary-example="far" aria-pressed="true">第五个人有 18 元</button></div>
    <figure class="experiment-figure" data-summary-demo><svg viewBox="0 0 680 235" role="img"></svg><figcaption>棕色点是第五个人。切换时数轴保持 0 到 20 元，所以能看到只有这个点移动。</figcaption>
      <div class="equation typeset-equation" data-summary-mean tabindex="0" role="region" aria-label="五个人平分零花钱的算式，可横向滚动"></div>
      <p>把所有钱加起来再平分，就是均值。按钱数从小到大排，第 3 个始终是 3 元，所以中位数留在原处。</p>
    </figure>
    <details><summary>换成自己的测量数据</summary><label for="data-values">逗号或空格分隔，至少 2 个数，最多 500 个</label><textarea id="data-values">2, 3, 3, 4, 18</textarea></details>
    <h3>换一种看法，把观测放进直方图的格子</h3>
    <div class="controls">${range('bins','分组数',3,20,1,7)}</div><p class="error" role="alert"></p><div data-summary-histogram>${svg('当前数据的直方图')}</div><p class="caption" data-summary-scale></p><div class="readout" aria-live="polite"></div><p class="caption">柱高是区间内的观测数。试着改变分组数，观察柱子怎么变，再核对上面的均值和中位数。所有观测相同时，SD 与方差为 0，图上会留出横轴空间显示这一根柱。≈0 表示结果接近这组数据尺度下的浮点舍入精度。</p>
    <h3>同一组数据：箱体、须和围栏分别在哪里？</h3><p>箱体两端是下、上四分位数。试着切换规则，看远端的点有没有越过围栏。直方图与箱线图各自缩放，读图时请对照各自的刻度。</p>
    <label for="box-rule">箱体规则<select id="box-rule"><option value="type7">R type 7（线性插值）</option><option value="hinges">Tukey hinges（R 箱线图）</option></select></label>
    <div class="lab-actions"><button type="button" id="box-example" class="secondary">载入规则差异例 [2,3,4,12]</button><button type="button" id="summary-reset" class="secondary">恢复初始数据</button></div>
    <div data-box-plot>${svg('同一组数据的箱线图、实际须端点、内围栏与原始观测；异常候选为空心点')}</div><p class="caption" data-box-scale></p><div data-box-result class="readout" aria-live="polite"></div>
    <p class="caption">实线短竖线是须端点；棕色虚线是 1.5×IQR 内围栏，围栏不一定是观测值。下方每点保留一条原始观测：实心点在围栏内，空心点为异常值候选；相同数值竖向错开，超过 5 个时仍会重叠，纵向位置不代表另一变量。恰好在围栏上的点仍在范围内。候选标签不是删除指令。</p>
    <details><summary>规则为何可能改变箱体和异常候选？</summary><p>Type 7 对 p 分位数取排序位置 h=1+(n−1)p，在相邻观测间线性插值。Tukey hinges 分别取排序数据下半部与上半部的中位数，奇数 n 时把总中位数包含在两半中；这是 R 的 boxplot 使用的规则。median 与原始数据并未因选择规则而改变。</p><p>先载入 [2,3,4,12]：type 7 的 Q1=2.75、Q3=6，上围栏=10.875，因此 12 被标出；Tukey 的下/上 hinge=2.5、8，上围栏=16.25，因此须可伸到 12。两种计算目标规则不同，不能只凭标记不同认定软件算错。课程或题目指定规则时，应按该规则报告。</p><p><a href="#boxplot">回到逐步箱线图讲解</a> · <a href="https://stat.ethz.ch/R-manual/R-devel/library/grDevices/html/boxplot.stats.html" target="_blank" rel="noopener noreferrer">R 官方：hinges 与 whiskers</a></p></details>
    <details><summary>用当前数据与规则在 R 中复算</summary><button type="button" id="box-copy" class="secondary">复制当前 R 代码</button><pre data-box-code></pre><p data-box-copy-status class="status" role="status"></p></details>`, () => {
    const err = $('.error',el), scaleNote = $('[data-summary-scale]',el), demo = $('[data-summary-demo]',el);
    let r, box, values;
    try { values=parseSample($('textarea',el).value, {maxAbs:1e10}); r=summaryAnalysis(values,val('bins',el)); box=boxplotAnalysis(values,$('#box-rule',el).value); }
    catch(error) { err.textContent=error.message; demo.hidden=true; el.querySelectorAll('[data-summary-histogram] svg,[data-box-plot] svg').forEach(s=>s.replaceChildren()); for(const button of el.querySelectorAll('[data-summary-example]'))button.setAttribute('aria-pressed','false'); $('.readout',el).textContent='等待有效数据'; scaleNote.textContent=''; $('[data-box-result]',el).textContent='等待有效数据'; $('[data-box-scale]',el).textContent=''; $('[data-box-code]',el).textContent=''; $('#box-copy',el).disabled=true; $('[data-box-copy-status]',el).textContent=''; return; }
    err.textContent=''; scaleNote.textContent=r.scaleNote;
    const example = Object.keys(examples).find(name => examples[name].join() === values.join());
    demo.hidden = !example;
    for (const button of el.querySelectorAll('[data-summary-example]')) button.setAttribute('aria-pressed', String(button.dataset.summaryExample === example));
    if (example) {
      const dots = $('svg',demo), x = value => 85 + value / 20 * 550;
      const mean = fmt(r.mean, 1).replace(/\.0$/, '');
      dots.replaceChildren();
      add(dots,'line',{x1:85,x2:635,y1:145,y2:145,class:'plot-axis'});
      for (const tick of [0,5,10,15,20]) add(dots,'text',{x:x(tick),y:174,'text-anchor':'middle',class:'plot-muted'},String(tick));
      add(dots,'line',{x1:x(3),x2:x(3),y1:63,y2:145,stroke:'#086f68','stroke-dasharray':'4 4'});
      add(dots,'text',{x:x(3),y:48,'text-anchor':'middle',class:'plot-label'},'中位数 3 元');
      values.forEach((value,i)=>add(dots,'circle',{cx:x(value),cy:i===2?94:114,r:7,fill:i===4?'#9a472e':'#086f68','data-summary-dot':i+1}));
      add(dots,'line',{x1:x(r.mean),x2:x(r.mean),y1:145,y2:192,stroke:'#9a472e','stroke-width':2});
      add(dots,'text',{x:x(r.mean),y:216,'text-anchor':'middle',class:'plot-label'},'均值 '+mean+' 元');
      dots.setAttribute('aria-label',`五个人的零花钱 ${values.join('、')} 元，均值 ${mean} 元，中位数 3 元；横轴 0 到 20 元。`);
      $('[data-summary-mean]',el).innerHTML=equationHTML(String.raw`\bar x=\frac{${values.join('+')}}{5}=${mean}`);
    }
    const s=$('[data-summary-histogram] svg',el), axis=r.axis, axisSpan=axis.end-axis.start;
    const countLimit = 4 * Math.ceil(Math.max(...r.counts) / 4);
    const map=axes(s,axis.label,'观测数',axis.start,axis.end,0,countLimit,v=>formatSummaryTick(v,axisSpan),String);
    r.counts.forEach((v,i)=>add(s,'rect',{x:map.x(axis.start+i*axisSpan/r.counts.length)+1,y:map.y(v),width:550/r.counts.length-2,height:map.y(0)-map.y(v),fill:'#086f68'}));
    add(s,'line',{x1:map.x(r.meanPosition),x2:map.x(r.meanPosition),y1:40,y2:265,stroke:'#9a472e','stroke-dasharray':'6 4'});
    add(s,'text',{x:map.x(r.meanPosition),y:36,'text-anchor':'middle',class:'plot-label'},'均值');
    const centerText=value=>formatSummaryNumber(value,r.spread);
    $('.readout',el).textContent=`n=${r.n} · mean=${centerText(r.mean)} · median=${centerText(box.median)} · s²=${r.varianceText} · SD=${r.sdText}`;
    drawBoxplot($('[data-box-plot] svg',el),box,formatSummaryTick);
    $('[data-box-scale]',el).textContent=box.scaleNote+' 本图包含全部观测和围栏；横轴范围可能与 histogram 不同。';
    $('[data-box-result]',el).textContent=`${box.convention==='type7'?'R type 7':'Tukey hinges'} · 下/上箱边=[${[box.q1,box.q3].map(centerText).join(', ')}] · median=${centerText(box.median)} · IQR=${formatSummaryNumber(box.iqr)} · 内围栏=[${box.fences.map(centerText).join(', ')}] · 实际须端点=[${box.whiskers.map(centerText).join(', ')}] · 异常候选 ${box.outliers.length}/${box.n}${box.outliers.length?`：${box.outliers.slice(0,12).map(centerText).join(', ')}${box.outliers.length>12?'…（仅列前12个）':''}`:'。'}`;
    $('[data-box-code]',el).textContent=boxplotRCode(values,box.convention); $('#box-copy',el).disabled=false; $('[data-box-copy-status]',el).textContent='';
  });
  for (const button of el.querySelectorAll('[data-summary-example]')) button.addEventListener('click', () => {
    $('textarea',el).value = examples[button.dataset.summaryExample].join(', '); update();
  });
  $('#box-example',el).onclick=()=>{$('textarea',el).value='2, 3, 4, 12';$('#box-rule',el).value='type7';update();};
  $('#summary-reset',el).onclick=()=>{$('textarea',el).value='2, 3, 3, 4, 18';$('#box-rule',el).value='type7';$('#bins',el).value='7';update();};
  $('#box-copy',el).onclick=async()=>{try{await navigator.clipboard.writeText($('[data-box-code]',el).textContent);$('[data-box-copy-status]',el).textContent='已复制当前数据与规则的 R 代码。';}catch{$('[data-box-copy-status]',el).textContent='请选中上方完整代码复制。';}};
}
function labProbability(el) {
  el.innerHTML = '<div data-binomial></div><div data-clt></div>';
  mountBinomial(el.querySelector('[data-binomial]'));
  mountCLT(el.querySelector('[data-clt]'));
}
function labContinuity(el) {
  el.classList.add('lab');
  const sd = Math.sqrt(19.2);
  const density = value => M.normalPDF((value - 32) / sd) / sd;
  const probabilities = Array.from({length: 43}, (_, j) => M.binomialPMF(j, 80, .4));
  let corrected = true;
  const update = setup(el, `<h3>要把第 38 格整格算进去，线该画在哪？</h3>
    <p>80 个独立检测单元各有 40% 的成功概率。用均值为 32、方差为 19.2 的正态变量 Y 近似成功数。要算「成功数不超过 k」，绿色整数格包含 k。试试把截线画在这一格的中间，或移到它的右边。</p>
    <div class="controls">${range('continuity-k','最后一个要计入的整数 k',25,42,1,38)}</div>
    <div class="lab-actions experiment-choices" role="group" aria-label="选择连续近似的截线"><button type="button" class="secondary" data-continuity-cut="integer" aria-pressed="false">切在格子中间 k</button><button type="button" class="secondary" data-continuity-cut="edge" aria-pressed="true">切在右边界 k + 0.5</button></div>
    <figure class="experiment-figure">${svg('同一条数轴上的正态面积与整数格')}<figcaption>下排绿格是准确的整数事件，每格宽 1。上图的浅绿面积是当前正态近似；两图共用横轴。图只放大 20 到 45 附近，计算使用完整左尾。</figcaption></figure>
    <p class="readout" aria-live="polite"></p>
    <div class="equation typeset-equation" data-continuity-equation tabindex="0" role="region" aria-label="当前连续近似的算式，可横向滚动"></div>`, () => {
    const k = val('continuity-k', el), boundary = k + (corrected ? .5 : 0);
    const approximate = M.normalCDF((boundary - 32) / sd);
    const exact = probabilities.slice(0, k + 1).reduce((sum, value) => sum + value, 0);
    const s = $('svg', el), low = 19.5, high = 45.5;
    const map = {x: value => 85 + (value - low) / (high - low) * 550,
      y: value => 188 - value / density(32) * 133};
    s.replaceChildren();
    area(s, density, low, boundary, map);
    curve(s, density, low, high, map);
    add(s, 'line', {x1:85,x2:635,y1:188,y2:188,class:'plot-axis'});
    for (let j = 20; j <= 45; j++) {
      add(s, 'rect', {x:map.x(j-.5),y:213,width:550/(high-low),height:37,fill:j<=k?'#b9d9cc':'#f0f3ef',stroke:j===k?'#086f68':'#91a69b','stroke-width':j===k?2:1,'data-continuity-cell':j});
      if (j % 5 === 0) add(s,'text',{x:map.x(j),y:275,'text-anchor':'middle',class:'plot-muted'},String(j));
    }
    const cutX=map.x(boundary);
    add(s,'line',{x1:cutX,x2:cutX,y1:36,y2:252,stroke:'#9a472e','stroke-width':2,'stroke-dasharray':'5 4','data-continuity-line':boundary});
    add(s,'text',{x:cutX,y:26,'text-anchor':'middle',class:'plot-label'},'截线 '+boundary);
    add(s,'text',{x:85,y:26,class:'plot-label'},'正态近似');
    add(s,'text',{x:350,y:310,'text-anchor':'middle',class:'plot-label'},'成功次数');
    s.setAttribute('aria-label', `计数不超过 ${k}，整数格的右边界为 ${k+.5}，当前正态截线 ${boundary}。`);
    $('.readout',el).textContent = `精确二项概率约为 ${fmt(exact,6)}。当前正态近似约为 ${fmt(approximate,6)}。${corrected ? '截线包住了最后一整格。' : '截线穿过最后一格的中间。'}`;
    $('[data-continuity-equation]',el).innerHTML=equationHTML(String.raw`\begin{gathered}P(Y\leq ${boundary})=\Phi\left(\frac{${boundary}-32}{\sqrt{19.2}}\right)\\ \approx ${fmt(approximate,6)}\end{gathered}`);
    $('[data-continuity-cut="edge"]',el).setAttribute('aria-pressed',String(corrected));
    $('[data-continuity-cut="integer"]',el).setAttribute('aria-pressed',String(!corrected));
  });
  for(const button of el.querySelectorAll('[data-continuity-cut]')) button.addEventListener('click', () => {
    corrected = button.dataset.continuityCut === 'edge'; update();
  });
}
function labInference(el){const update=setup(el,`<div class="controls">${range('in','n',4,200,1,25)}${range('is','Known σ',1,20,.5,10)}${range('id','True μ−μ₀',-8,8,.25,4)}${range('ia','α',.01,.2,.01,.05)}<label for="tail">Alternative<select id="tail"><option value="right">Right-tail: μ&gt;0</option><option value="left">Left-tail: μ&lt;0</option><option value="two">Two-tail: μ≠0</option></select></label></div>${svg('Null 边界与指定真实均值的 sample-mean densities，标出拒绝与不拒绝区域')}<div class="readout" aria-live="polite"></div><p class="caption inference-caption"></p><h3>双侧已知 σ CI 的重复覆盖</h3><p>本段独立演示：从 Normal(0,σ²) 抽样，始终构造双侧区间 ȳ ± z₁₋α/₂σ/√n。真实均值固定为 0；区间使用上方 n、σ 与 α，但不随备择方向改变。每条横线是新 sample 的 CI；实线覆盖 μ=0，虚线未覆盖。图示最新 24 条区间，覆盖率按当前保留的最多 1000 条计算。横轴通常保持 ±5SE；需要时会扩展并留白，显示最新区间的完整端点。</p><p class="caption ci-relation">同一数据、模型与 α 下，双侧检验拒绝 H₀: μ=μ₀，对应双侧 CI 不含 μ₀。单侧检验应对照同置信度的单侧界限，不能直接对照这里的双侧区间。<a href="#testing">查看单侧与双侧检验的拒绝域 →</a></p><div class="lab-actions"><button id="ci-step">生成 1 个 interval</button><button id="ci-play" class="secondary">播放 50 个 intervals</button><button id="ci-reset" class="secondary">重置</button></div><div id="ci-plot">${svg('双侧已知σ置信区间的重复覆盖；纵线是固定的μ=0，不随上方备择方向改变')}</div><p id="ci-readout" class="readout" aria-live="polite">尚未生成 intervals</p>`,()=>{const n=val('in',el),sigma=val('is',el),delta=val('id',el),alpha=val('ia',el),tail=$('#tail',el).value,result=inferenceProbabilities({n,sigma,delta,alpha,tail}),{se,lower,upper}=result;const lo=Math.min(-4*se,delta-4*se),hi=Math.max(4*se,delta+4*se),s=$('svg',el),map=axes(s,'Sample mean ȳ（μ₀=0）','Density',lo,hi,0,.46/se);const nul=v=>M.normalPDF(v/se)/se,alt=v=>M.normalPDF((v-delta)/se)/se;if(lower!==-Infinity)area(s,nul,lo,lower,map);if(upper!==Infinity)area(s,nul,upper,hi,map);area(s,alt,Math.max(lo,lower),Math.min(hi,upper),map,'#dfbba9');curve(s,nul,lo,hi,map);curve(s,alt,lo,hi,map,'plot-alt');[lower,upper].filter(Number.isFinite).forEach(c=>add(s,'line',{x1:map.x(c),x2:map.x(c),y1:45,y2:265,stroke:'#50655f','stroke-dasharray':'3 3'}));const probabilityText=result.classification==='alternative'?`β(μₐ=${delta})=${fmt(result.beta,4)} · power=${fmt(result.power,4)}`:result.classification==='boundary'?`真值 μ=μ₀：P(拒绝 H₀)=α=${fmt(result.rejection,4)} · P(不拒绝 H₀)=${fmt(result.nonRejection,4)}`:`真值 μ=${delta} 属于 H₀：P(拒绝 H₀)=${fmt(result.rejection,4)} · P(不拒绝 H₀)=${fmt(result.nonRejection,4)}`;$('.readout',el).textContent=`SE=${fmt(se)} · critical ȳ=${tail==='right'?fmt(upper):tail==='left'?fmt(lower):`${fmt(lower)}, ${fmt(upper)}`} · ${probabilityText}`;$('.inference-caption',el).textContent=`实线为 null 边界 μ₀=0，绿色区域是该边界的拒绝概率 α；虚线为指定真值 μ=${delta}，brown 区域是该真值下不拒绝的概率。${result.classification==='alternative'?'该真值满足 Hₐ，因此 brown 面积称为 β，拒绝概率称为 power。':'该真值满足 H₀，不属于本次 Hₐ，因此不把 brown 面积标为 Type II error β；这里报告拒绝与不拒绝概率。'}Known σ 的 z model。`});let rng=M.seeded(440),records=[],timer=null;const play=$('#ci-play',el);function stop(){if(timer)clearInterval(timer);timer=null;play.textContent='播放 50 个 intervals'}function reset(){stop();records=[];rng=M.seeded(440);$('#ci-plot svg',el).replaceChildren();$('#ci-readout',el).textContent='尚未生成 intervals'}function step(){const se=val('is',el)/Math.sqrt(val('in',el)),z=M.normalQuantile(1-val('ia',el)/2),m=M.randomNormal(rng)*se;records.push({m,lo:m-z*se,hi:m+z*se,hit:Math.abs(m)<=z*se});if(records.length>1000)records.shift();const shown=records.slice(-24),padding=.25*se,xmin=Math.min(-5*se,...shown.map(r=>r.lo-padding)),xmax=Math.max(5*se,...shown.map(r=>r.hi+padding)),s=$('#ci-plot svg',el),map=axes(s,'双侧 CI endpoints（known σ）','最新 24 个 sample intervals',xmin,xmax,0,25);add(s,'line',{x1:map.x(0),x2:map.x(0),y1:40,y2:265,stroke:'#50655f'});shown.forEach((r,i)=>{add(s,'line',{x1:map.x(r.lo),x2:map.x(r.hi),y1:map.y(i+1),y2:map.y(i+1),stroke:r.hit?'#086f68':'#9a472e','stroke-width':2,'stroke-dasharray':r.hit?'':'4 3'});add(s,'circle',{cx:map.x(r.m),cy:map.y(i+1),r:2,fill:'#183a37'})});const hits=records.filter(r=>r.hit).length;$('#ci-readout',el).textContent=`${hits}/${records.length} intervals 覆盖 μ=0；observed coverage=${fmt(hits/records.length,3)}，双侧标称覆盖率=${fmt(1-val('ia',el),2)}。有限模拟不会总是恰好达到 nominal rate。`}
$('#ci-step',el).onclick=()=>{stop();step()};$('#ci-reset',el).onclick=reset;play.onclick=()=>{if(timer){stop();return}let left=50;play.textContent='暂停';timer=setInterval(()=>{step();if(--left===0)stop()},250)};el.querySelectorAll('.controls input').forEach(i=>i.addEventListener('input',reset));document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});window.addEventListener('pagehide',stop)}
function labPaired(el){mountPaired(el)}
function labVariance(el) {
  let active = 'B';
  const update = setup(el, `
    <p>从生产线抽几袋咖啡，测得一份样本方差。整条线的方差可能有多大？沿着 A、B 看两个参考值怎样变成区间端点。</p>
    <div class="controls">${range('vn','测量袋数 n',4,100,1,10)}${range('vs','样本方差 s²（克²）',.5,16,.5,4)}</div>
    <div class="lab-actions" role="group" aria-label="追踪一个参考点">
      <button type="button" class="secondary" id="vq-a" aria-pressed="false">追踪 A · 较小的除数</button>
      <button type="button" class="secondary" id="vq-b" aria-pressed="true">追踪 B · 较大的除数</button>
    </div>
    <figure><figcaption><b>1. 找出 χ² 图上夹住中间 95% 的两个点</b></figcaption>${svg('χ² 参考分布与中间 95% 概率')}</figure>
    <figure><figcaption><b>2. 用同一笔平方和分别除以 A 和 B</b></figcaption><svg data-variance-interval viewBox="0 0 680 145" role="img"></svg>
      <p class="caption">方差轴随区间范围缩放。菱形是样本方差，两端字母对应上图。</p></figure>
    <p data-variance-explanation></p>
    <div class="equation typeset-equation" data-variance-formula tabindex="0" role="region" aria-label="当前端点计算，可横向滚动"></div>
    <div class="readout" aria-live="polite"></div>
    <p class="caption">假定各袋是同一正态总体的独立观测。上图的横轴是 χ² 统计量，第二条轴才是总体方差的候选值，单位为克²。SD 回到克，只需对方差的两个端点分别开根号。</p>`, () => {
    const df = val('vn', el) - 1;
    const variance = val('vs', el);
    const sumSquares = df * variance;
    const a = M.chiQuantile(.025, df);
    const b = M.chiQuantile(.975, df);
    const lower = sumSquares / b;
    const upper = sumSquares / a;
    const q = active === 'A' ? a : b;
    const endpoint = active === 'A' ? '上限' : '下限';
    const density = x => M.chiPDF(x, df);
    const plot = $('svg', el);
    const xmax = M.chiQuantile(.999, df);
    const map = axes(plot, 'χ² 统计量 Q', '概率密度', 0, xmax, 0, density(df - 2) * 1.2, undefined,
      (value, step) => String(Number(value.toFixed(Math.max(0, 1 - Math.floor(Math.log10(step)))))));
    area(plot, density, a, b, map);
    curve(plot, density, 0, xmax, map);

    const interval = $('[data-variance-interval]', el);
    const axisStep = 10 ** Math.floor(Math.log10(upper)) / 2;
    const axisMax = Math.ceil(upper * 1.12 / axisStep) * axisStep;
    const x = value => 85 + value / axisMax * 550;
    interval.replaceChildren();
    add(interval, 'line', { x1: 85, x2: 635, y1: 82, y2: 82, class: 'plot-axis' });
    for (let i = 0; i <= 4; i++) {
      const tick = axisMax * i / 4;
      add(interval, 'text', { x: x(tick), y: 108, 'text-anchor': 'middle', class: 'plot-muted' }, String(Number(tick.toPrecision(4))));
    }
    add(interval, 'text', { x: 350, y: 138, 'text-anchor': 'middle', class: 'plot-label' }, '总体方差 σ²（克²）');
    add(interval, 'line', { x1: x(lower), x2: x(upper), y1: 82, y2: 82, stroke: '#086f68', 'stroke-width': 5 });
    const sampleX = x(variance);
    add(interval, 'path', { d: `M${sampleX},58 l7,7 -7,7 -7,-7 Z`, fill: '#183a37' });
    for (const [label, quantile, bound] of [['A', a, upper], ['B', b, lower]]) {
      const selected = label === active;
      const color = selected ? '#9a472e' : '#086f68';
      const qx = map.x(quantile);
      add(plot, 'line', { x1: qx, x2: qx, y1: 45, y2: 265, stroke: color, 'stroke-width': selected ? 3 : 1.5, 'stroke-dasharray': '5 4', 'data-variance-quantile': label });
      add(plot, 'text', { x: qx, y: 39, 'text-anchor': 'middle', class: 'plot-label' }, label);
      add(interval, 'circle', { cx: x(bound), cy: 82, r: selected ? 8 : 5, fill: color, 'data-variance-bound': label });
      add(interval, 'text', { x: x(bound), y: 48, 'text-anchor': 'middle', class: 'plot-label' }, label);
    }
    plot.setAttribute('aria-label', `χ² 参考分布，自由度 ${df}。A 在左侧 ${fmt(a)}，B 在右侧 ${fmt(b)}，两点之间概率为 95%。当前追踪 ${active}。`);
    interval.setAttribute('aria-label', `95% 方差区间从 B ${fmt(lower)} 到 A ${fmt(upper)} 克²。菱形表示样本方差 ${variance} 克²。当前追踪 ${active}。`);
    $('#vq-a', el).setAttribute('aria-pressed', String(active === 'A'));
    $('#vq-b', el).setAttribute('aria-pressed', String(active === 'B'));
    $('[data-variance-explanation]', el).textContent = active === 'A'
      ? 'A 在 χ² 图左边。相同的分子除以较小的数，结果较大，所以 A 换算后跑到了右边。'
      : 'B 在 χ² 图右边。相同的分子除以较大的数，结果较小，所以 B 换算后跑到了左边。';
    $('[data-variance-formula]', el).innerHTML = equationHTML(String.raw`\begin{gathered}\frac{(n-1)s^2}{q_${active}}\\ \approx\frac{${sumSquares}}{${fmt(q, 5)}}\approx ${fmt(sumSquares / q)}\end{gathered}`);
    $('.readout', el).textContent = `df=${df} · 95% σ² CI=[${fmt(lower)},${fmt(upper)}] 克² · σ CI=[${fmt(Math.sqrt(lower))},${fmt(Math.sqrt(upper))}] 克 · 当前算出${endpoint}`;
  });
  for (const label of ['A', 'B']) {
    $('#vq-' + label.toLowerCase(), el).addEventListener('click', () => { active = label; update(); });
  }
}
function labAnova(el){mountAnova(el)}
function labMultiple(el) {
  setup(el, `<p>假设所有比较都碰巧面对真实的零假设。单次研究只要有一个比较误报，就在研究记录上打一个记号。做的比较越多，一次研究被打上记号的机会会怎样变？</p>
    <div class="controls">${range('mm','每次研究做几个检验',1,100,1,20)}${range('ma','用来比较两种做法的 α',.01,.1,.005,.05)}</div>
    <p>每张图的 100 格代表 100 次研究。深色格是平均预计会出现至少一次误报的研究数，按最接近的整格显示。</p>
    <div class="multiple-grids">
      <figure><figcaption><b>每项各用一份 α</b></figcaption><p data-multiple-rate="raw"></p><div class="multiple-grid" data-multiple-grid="raw" aria-hidden="true"></div></figure>
      <figure><figcaption><b>整批平分一份 α</b></figcaption><p data-multiple-rate="adjusted"></p><div class="multiple-grid" data-multiple-grid="adjusted" aria-hidden="true"></div></figure>
    </div>
    <p class="readout" aria-live="polite"></p>
    <div class="equation typeset-equation" data-multiple-math tabindex="0" role="region" aria-label="整批误报概率与每个检验的阈值，可横向滚动"></div>
    <details><summary>看比较次数增加时，整批误报概率怎么变</summary>
      ${svg('独立检验的整批误报风险与 Bonferroni 目标上界')}
      <p class="caption">绿线是每个检验各用 α 时的整批误报概率，圆点是当前检验数。棕色虚线是 Bonferroni 的整批目标上界。</p>
    </details>
    <p class="caption">方格与绿线按独立检验且所有零假设都为真计算。实际两两比较常共享同一组数据，精确概率会随相关结构改变。Bonferroni 的整批上界来自各误报概率相加，在检验相关时也成立。</p>`, () => {
    const m = val('mm', el), alpha = val('ma', el), cutoff = alpha / m;
    const risk = (a, count) => -Math.expm1(count * Math.log1p(-a));
    const raw = risk(alpha, m), adjusted = risk(cutoff, m);
    const percent = probability => fmt(100 * probability, probability >= .99995 ? 3 : 2) + '%';
    const plot = $('svg', el);
    const map = axes(plot, '每次研究的检验数', '整批误报概率', 0, 100, 0, 1, String);
    curve(plot, count => risk(alpha, count), 0, 100, map);
    add(plot, 'line', { x1: map.x(0), x2: map.x(100), y1: map.y(alpha), y2: map.y(alpha), stroke: '#9a472e', 'stroke-dasharray': '6 4' });
    add(plot, 'circle', { cx: map.x(m), cy: map.y(raw), r: 6, fill: '#9a472e' });
    for (const [kind, probability] of [['raw', raw], ['adjusted', adjusted]]) {
      const filled = Math.round(100 * probability);
      $(`[data-multiple-rate="${kind}"]`, el).textContent = `约 ${filled} / 100 次研究 · ${percent(probability)}`;
      $(`[data-multiple-grid="${kind}"]`, el).innerHTML = '<span class="multiple-hit"></span>'.repeat(filled) + '<span></span>'.repeat(100 - filled);
    }
    $('.readout', el).textContent = `每批 ${m} 个检验。各用 ${fmt(100 * alpha, 1)}% 时，整批误报概率约为 ${percent(raw)}；平分给各个检验时约为 ${percent(adjusted)}。`;
    $('[data-multiple-math]', el).innerHTML = equationHTML(String.raw`\begin{aligned}
      \mathrm{FWER}_{\mathrm{raw}} &= 1-(1-${alpha})^{${m}}\\
      &\approx ${fmt(raw, raw >= .99995 ? 6 : 4)}\\
      \alpha_{\mathrm{per\ test}} &= \frac{${alpha}}{${m}}\approx ${fmt(cutoff, 6)}\\
      \mathrm{FWER}_{\mathrm{Bonf}} &= 1-\left(1-\frac{${alpha}}{${m}}\right)^{${m}}\\
        &\approx ${fmt(adjusted, 4)}
    \end{aligned}`);
  });
}
function labFactorial(el){mountFactorial(el)}
function labDesign(el){let seed=440;setup(el,`<div class="controls">${range('dg','Light-gradient strength',0,10,.5,5)}</div>${svg('RCBD 每个 block 包含三个 treatment，光照在 blocks 之间变化')}<div class="readout" aria-live="polite"></div><div class="lab-actions"><button id="randomize">重新 randomize（seed +1）</button></div><h3>自己构建一个 4×4 Latin square</h3><div id="latin"></div><p class="caption">上方 RCBD 图的 letters 是 treatments。其重新 randomize 按钮只在 block 内排列，保持 RCBD 的约束；Latin square 任务有自己独立的编辑与置换按钮。背景深浅编码光照；固定 residuals 在每个 treatment 和 block 内的和均为 0，因此 SSE 的变化可直接追踪到 block term。这是设计演示，不是实测数据。下方 one-way 数值是对同一 RCBD 汇总省略 block 后的分析，不能把既有抽签方案改成 CRD；真正的 CRD 在所有实验单位之间随机分配处理。</p>`,()=>draw());function draw(){const s=$('svg',el),gradient=val('dg',el),rng=M.seeded(seed);s.replaceChildren();let arrangements=[];for(let block=0;block<5;block++){const perm=[0,1,2];for(let i=2;i>0;i--){const j=Math.floor(rng()*(i+1));[perm[i],perm[j]]=[perm[j],perm[i]]}arrangements.push(perm);add(s,'rect',{x:48+block*115,y:46,width:110,height:204,fill:'#183a37',opacity:(gradient/10)*(4-block)/16});add(s,'text',{x:100+block*115,y:30,'text-anchor':'middle',class:'plot-label'},'Block '+(block+1));perm.forEach((t,row)=>{add(s,'rect',{x:55+block*115,y:60+row*62,width:95,height:50,fill:['#dcebe4','#c5ded3','#adcdbf'][t]});add(s,'text',{x:102+block*115,y:92+row*62,'text-anchor':'middle',class:'plot-label'},String.fromCharCode(65+t))})}add(s,'text',{x:55,y:278,class:'plot-label'},`More light → Less light；block effect range=${gradient}`);$('.readout',el).textContent=`加性演示模型 Y=20+2×treatment index+block effect+residual；block effects 从 +${fmt(gradient/2,2)} 到 −${fmt(gradient/2,2)}，每个 treatment 的平均 block effect=0。固定 residual SSE=10，RCBD MSE=10/8=1.250；同一数据忽略 block 的 one-way MSE=(10+1.875×gradient²)/12=${fmt((10+1.875*gradient*gradient)/12)}，MSE ratio=${fmt((10+1.875*gradient*gradient)/15)}。无梯度时 blocking 会损失 df；强梯度时可提高 precision。Seed=${seed}。`}draw();mountLatinDesigner($('#latin',el));$('#randomize',el).onclick=()=>{seed++;draw()}}
function labRegression(el){mountRegression(el)}
const builders={summary:labSummary,probability:labProbability,inference:labInference,paired:labPaired,variance:labVariance,anova:labAnova,multiple:labMultiple,factorial:labFactorial,design:labDesign,regression:labRegression};
if (typeof document !== 'undefined') {
for(const host of document.querySelectorAll('[data-continuity]')) labContinuity(host);
for (const host of document.querySelectorAll('[data-lab]')) {
  const kind = host.dataset.lab, [title, intro] = instructions[kind];
  const task = $('[data-lab-task]', host);
  host.innerHTML = `<h2>${title}</h2><p class="intro">${intro}</p><div class="lab-body"></div>`;
  const body = $('.lab-body', host);
  if (task) body.before(task);
  builders[kind](body);
  const route = host.nextElementSibling;
  if (route?.dataset.labPractice === kind) {
    const resultSelector = {
      summary: '[data-box-result]', probability: '[data-binom-result]', inference: '.readout',
      paired: '[data-pair-inference]', variance: '[data-variance-formula]',
      anova: '[data-anov-f-ratio]', design: '.readout', regression: '[data-reg-result]',
    }[kind];
    const result = resultSelector && $(resultSelector, body);
    if (result) result.after(route);
  }
}
const sidebar = $('.sidebar details');
if (sidebar) {
  const desktopNavigation = matchMedia('(min-width:701px)');
  const syncNavigation = () => { sidebar.open = desktopNavigation.matches; };
  syncNavigation();
  desktopNavigation.addEventListener('change', syncNavigation);
}
function getProgress(){try{return normalizeReadingProgress(JSON.parse(localStorage.getItem('cpsc440-progress')||'[]'))}catch{return []}}function setProgress(v){try{localStorage.setItem('cpsc440-progress',JSON.stringify(normalizeReadingProgress(v)));return true}catch{return false}}
const complete=$('#complete');if(complete){function refresh(){complete.setAttribute('aria-pressed',String(getProgress().includes(complete.dataset.chapter)));complete.textContent=getProgress().includes(complete.dataset.chapter)?'已标记完成 · 再点撤销':'标记本章已完成'}refresh();complete.onclick=()=>{let p=getProgress();const id=complete.dataset.chapter;p=p.includes(id)?p.filter(v=>v!==id):[...p,id];if(!setProgress(p)){$('#progress-error').textContent='浏览器未允许保存进度；正文与实验仍可使用。'}refresh()}}
const prog=$('#progress-count');if(prog)prog.textContent=`已标记 ${getProgress().length}/${readingChapterIds.length} 个单元。进度只保存在此浏览器。`;
const search=$('#search');
if(search) mountSearch({input:search,results:$('#search-results'),queryLocation:typeof window==='undefined'?undefined:window,fetchIndex:async()=>{
  const response=await fetch('./search.json');
  if(!response.ok)throw Error('Search index');
  return response.json();
}});

}
