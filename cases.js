window.JunCases=(()=>{
 const {ico}=JunShow;
 // Aggregates from the archived rolling-window study. No holdings or account records.
 const tests=['基准','费用翻倍','推迟成交','忽略分红','禁买黄金'];
 const study={
  12:[84,[[64,11.17],[64,11.30],[61,12.72],[64,11.24],[32,5.50]]],
  36:[60,[[54,12.81],[54,12.83],[57,12.99],[54,12.91],[19,8.01]]]
 };
 const headings={
  0:'让通知和课表见一面',1:'把一段语音拆成三步',6:'把喜欢的那张留在左边',8:'今天做到第几题',9:'把慢的那一段找出来',10:'先对答案，再做错题',
  13:'让两代人都能参与',14:'把能领什么写清楚',18:'只看当时能读到的公告',19:'在家就走局域网',20:'照片跟着课表走',21:'从本周课程里选',22:'按交材料的方式归档',
  23:'一次挪完整条时间轴',24:'记住一句话也能找',25:'筛选图表，保留整月预算',26:'沿着箭头找回原始记录',27:'从活动名查到规则',33:'把路上的弯也算进去',34:'同一条通知，两个截止时间',35:'把同一句的几遍录音放在一起'
 };
 const tab=(key,items)=>`<div class="experiment-tabs" role="group" aria-label="切换实验设置">${items.map(([v,t],j)=>`<button data-${key}="${v}" aria-pressed="${!j}">${t}</button>`).join('')}</div>`;
 function thumb(id){
  if(id===17)return `<svg viewBox="0 0 480 270" aria-hidden="true"><g transform="translate(35 43)" font-family="var(--lat)" font-size="14" fill="var(--ink)"><text y="12" font-size="16" font-weight="700">ETF　/　滚动回测</text><text x="410" y="12" text-anchor="end">12 个月</text>${study[12][1].map(([n],i)=>`<g transform="translate(0 ${43+32*i})"><text y="5">${tests[i]}</text><rect x="80" y="-6" width="266" height="12" rx="5" fill="var(--art-line)"/><rect x="80" y="-6" height="12" rx="5" width="${266*n/84}" fill="${i===4?'var(--accent)':'var(--logo)'}"/><text x="410" y="5" text-anchor="end">${n} / 84</text></g>`).join('')}</g></svg>`;
  if(id===12)return `<svg viewBox="0 0 480 270" aria-hidden="true">
   <defs><pattern id="plank-dots" patternUnits="userSpaceOnUse" width="18" height="18"><circle cx="2" cy="2" r=".9" fill="var(--art-dim)"/></pattern></defs>
   <rect width="480" height="270" fill="url(#plank-dots)"/>
   <g font-family="var(--lat)" fill="var(--ink)" font-weight="700"><text x="29" y="44" font-size="22">PhysLab</text><text x="450" y="44" font-size="15" text-anchor="end">0.80 s</text></g>
   <g stroke-linejoin="round"><path d="M58 177h312v29H58z" fill="#a96b43"/><path d="M370 177l47-22v27l-47 24z" fill="#78472c"/><path d="M58 177l47-22h312l-47 22z" fill="#f7cf9c"/>
   <path d="M149 166v-66h79v66z" fill="#e4b17f"/><path d="M228 166v-66l28-14v66z" fill="#925537"/><path d="M149 100l28-14h79l-28 14z" fill="#ffe0ab"/>
   <g stroke="var(--link)" fill="none" stroke-linecap="round" stroke-width="4"><path d="M260 119h96m-10-9 10 9-10 9"/><path d="M260 148h96m-10-9 10 9-10 9"/></g></g>
   <path d="M28 218h424" stroke="var(--mute)" stroke-width="1.4"/>
   <text x="240" y="246" font-size="15" fill="var(--mute)" text-anchor="middle">板块模型　·　首次共速</text></svg>`;
  return ''
 }
 function chart(){
  return `<section class="case-panel quant-case" style="view-transition-name:art-17">
  <div class="case-heading"><h2>晚一个月开始，结果还一样吗？</h2>${tab('months',[[12,'12 个月'],[36,'36 个月']])}</div>
  <p>我把同一个模型的起点每次往后挪一个月，数一数跑完以后，有多少段时间的净利润大于零。</p>
  <p class="scenario">选一个历史情景，再到表格下方切换对照组</p><div class="experiment-tabs scenarios" role="group" aria-label="研究情景">${tests.map((t,k)=>`<button data-test="${k}" aria-pressed="${k===4}">${t}</button>`).join('')}</div>
  <div class="study-table" role="table" aria-label="股金控波再入，历史回测">
  <div role="row"><span role="columnheader">情景</span><span role="columnheader">盈利窗口</span><span role="columnheader">最大回撤</span></div>
  ${tests.map((label,i)=>`<div role="row"><b role="rowheader">${label}</b><span role="cell"><i aria-hidden="true"></i><strong></strong></span><span role="cell"></span></div>`).join('')}</div>
  <div class="contrast-study"><label>和哪一组比 <select aria-label="对照情景">${tests.map((s,j)=>`<option value="${j}">${s}</option>`).join('')}</select></label><div class="delta" aria-live="polite"></div></div>
  <p class="finding" aria-live="polite"></p>
  <small>股金控波再入 · 2019.01.02 — 2026.11.30<br>禁买黄金只限制买入，信号生成方式保持不变。相邻窗口共享大部分行情，这个比例不能当成未来盈利的概率。</small></section>`
 }
 function wireChart(panel){
  const buttons=panel.querySelectorAll('[data-months]');
  let period=12,pick=4;
  const reference=panel.querySelector('.contrast-study select');
  reference.onchange=()=>show(period);
  function show(months){
   period=months;
   panel.querySelectorAll('[data-test]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===pick)));
   const [total,rows]=study[months];
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.months===months)));
   panel.querySelectorAll('.study-table [role=row]:not(:first-child)').forEach((el,i)=>{
    const [count,dd]=rows[i];
    el.classList.toggle('compare',i===pick);
    el.querySelector('i').style.setProperty('--value',count/total);
    el.querySelector('strong').textContent=count+' / '+total;
    el.lastElementChild.textContent=dd.toFixed(2)+'%';
   });
   const [profit,loss]=rows[pick],notes=[
    '起点每次往后移一个月，观察相同长度的区间，避免只看一个起点。',
    '同一批交易要付更多费用。窗口个数看不出每笔费用对净利润的影响，还得检查回撤。',
    '信号出现时不能按原时点成交，下一段行情可能已经变了。',
    '去掉分红，价格以外的这笔收入也被去掉。盈利窗口数相同，也可能有不同的回撤。',
    '只限制买入黄金，其他信号照常产生。候选资产变少了，收益和波动的来源也会变化。'
   ];
   const baseline=Number(reference.value),[refCount,refLoss]=rows[baseline];
   const diff=(v,d)=>Math.abs(v)<.0001?'持平':(v>0?'+':'−')+Math.abs(v).toFixed(d);
   const delta=panel.querySelector('.delta');
   delta.innerHTML=`<div>盈利窗口比例<strong>${(profit/total*100).toFixed(1)}%</strong><small>${diff((profit-refCount)/total*100,2)}${profit===refCount?'':' 个百分点'}</small></div>
    <div>最大回撤<strong>${loss.toFixed(2)}%</strong><small>${diff(loss-refLoss,2)}${loss===refLoss?'':' 个百分点'}</small></div>`;
   panel.querySelector('.finding').textContent=(pick===baseline?'当前两组相同。':(profit===refCount?tests[pick]+'和'+tests[baseline]+'的盈利窗口数相同。':tests[pick]+'比'+tests[baseline]+(profit>refCount?'多':'少')+Math.abs(profit-refCount)+' 个盈利窗口。'))+notes[pick];
  }
  panel.querySelectorAll('[data-test]').forEach(b=>b.onclick=()=>{pick=+b.dataset.test;show(period)});
  buttons.forEach(b=>b.onclick=()=>show(+b.dataset.months));show(12)
 }
 const quant=`<section class="field-notes"><h2>一条曲线背后的几轮试验</h2>
 <h3>先把未来藏起来</h3><p>我把每次做决定的那天当作一道分界线。训练时，一条样本要等它后面的结果已经揭晓才能用。逐年复核时，我把最后一个训练标签的日期和决策日期并排放，检查模型有没有提前知道答案。信号发出和模拟成交也分开记。</p>
 <h3>再把条件改坏一点</h3><p>这轮研究里有 15 套策略。我按 12 个月和 36 个月两种长度滚动回测，每套都跑了五种情景，留下 150 组汇总。上图挑的是其中一个候选模型。费用翻倍后，盈利窗口数没变。换成禁止买入黄金，结果就很不一样了。</p>
 <p>这让我多问了一句，曲线里有多少表现来自择时，又有多少只是赶上了某类资产的行情？光看终点的收益，分不清这两件事。</p>
 <h3>有些表现更好的版本，我也没换上去</h3><p>后来我又试了分批建仓、分散持仓和退出后重新进场。一次实验没过事先定好的标准，我把条件逐个去掉，反倒找到了一个历史表现更好的组合。可那时我已经看过结果了。它留在实验记录里，等新数据再检验。</p>
 <h3>模拟账户如何过一天</h3><p>短趋势、稳趋势和低波趋势分别记账。每天先核对两份行情。遇到价格冲突、交易日缺失，或以前用过的数据被修改，就停下来复核。错过的成交也不会事后补写。这样回头看一笔操作时，还能还原当天知道什么、做了什么。</p>
 <h3>下一步要验证什么</h3><p>先固定交易规则，再用这轮筛选没见过的新行情检验。还要分开看交易费用、成交延迟和资产范围，避免把几种影响混在一起。</p><small>项目展示仅使用历史模拟汇总。模拟账户不连接券商，回测结果不代表实际收益，不构成投资建议。</small></section>`;
 // Independent variation on a smooth floor. The original problems keep their own constants.
 function freeLab(){
  const params=[['mass','木块质量',1,6,.5,2,'kg'],['board','木板质量',1,10,.5,4,'kg'],['mu','动摩擦因数',.05,.6,.05,.2,''],['speed','初速度',1,8,.5,4,'m/s']];
  return `<div class="free-lab" hidden>
    <p>木块会先和木板同速，还是先滑到右端？改变质量、摩擦和速度，再拖动木块看过程。</p>
    <div class="desk">
     <svg viewBox="0 0 500 152" aria-label="向右滑动的木块和木板，水平箭头表示摩擦力">
      <defs><pattern id="measure" patternUnits="userSpaceOnUse" width="20" height="10"><path d="M0 0v6" stroke="#b4cffc" stroke-width="1.5"/></pattern></defs>
      <path d="M12 120H488" stroke="#a5c3f2"/><path fill="url(#measure)" d="M12 120H488v10H12z"/>
      <g data-body="board"><rect y="91" width="260" height="28" rx="5" fill="#6599f7"/><path class="push" fill="#fff6d1" d="M-2 103h29v-5l10 7-10 7v-5H-2z"/></g>
      <g data-body="block"><rect x="-19" y="53" width="38" height="38" rx="5" fill="#ffce74"/><path class="push" fill="#fff6d1" d="M-16 70h-30v-5l-10 7 10 7v-5h30z"/></g>
     </svg>
     <div class="speeds"></div>
    </div>
    <div class="scrub"><button type="button" class="run-block">播放</button>
     <input type="range" min="0" max="1000" value="0" aria-label="实验时间"><output></output></div>
    <div class="vary">${params.map(([id,name,min,max,step,start,unit])=>`<label><span>${name} <output></output></span><input type="range" data-var="${id}" min="${min}" max="${max}" step="${step}" value="${start}" data-unit="${unit}"></label>`).join('')}</div>
    <div class="free-result"><p aria-live="polite"></p><button type="button" class="reset-block">重置</button></div>
    <small>独立变式 · 光滑地面，木板长 4 m，木块视为质点，从左端滑入。取 g = 10 m/s²。图中仅标水平摩擦力，滑到右端即停止推演。</small>
   </div>`
 }
 function wireFree(box){
  const find=s=>box.querySelector(s),vars=[...box.querySelectorAll('[data-var]')];
  const svg=find('svg'),clock=find('.scrub input'),play=find('.run-block'),board=find('[data-body=board]'),block=find('[data-body=block]');
  let raf=0,last=0,duration=0,frac=0,compute,drag;
  function stop(){cancelAnimationFrame(raf);raf=last=0;play.textContent=frac>=1?'重播':'播放'}
  function set(f){
   frac=Math.max(0,Math.min(1,f));clock.value=Math.round(frac*1000);compute(frac*duration);
   if(!raf)play.textContent=frac>=1?'重播':'播放'
  }
  function reset(){
   stop();
   const [m,M,mu,v]=vars.map(v=>{
    v.parentElement.querySelector('output').textContent=(v.dataset.var==='mu'?(+v.value).toFixed(2):v.value)+' '+v.dataset.unit;
    return +v.value
   });
   const a=mu*10,b=a*m/M,rel=a+b,sync=v/rel,slip=v*sync/2;
   const falls=slip>4+1e-8,hit=falls?8/(v+Math.sqrt(v*v-8*rel)):sync;
   duration=hit*(falls?1:1.3);
   const travel=t=>b*Math.min(t,sync)**2/2+Math.max(0,t-sync)*b*sync;
   const scale=395/(travel(duration)+4);
   board.querySelector('rect').setAttribute('width',4*scale);
   board.querySelector('path').setAttribute('transform','translate('+2*scale+' 0)');
   find('.free-result p').textContent=falls?
    hit.toFixed(2)+' 秒到达右端，木块仍比木板快 '+(v-rel*hit).toFixed(2)+' m/s。':
    sync.toFixed(2)+' 秒后同速，木块在板上滑过 '+slip.toFixed(2)+' m，之后一起做匀速运动。';
   compute=t=>{
    const u=Math.min(sync,t),s=v*u-rel*u*u/2,pos=69+travel(t)*scale;
    const force=t>=sync?0:m*a;
    block.setAttribute('transform','translate('+(pos+s*scale)+' 0)');
    board.setAttribute('transform','translate('+pos+' 0)');
    for(const arrow of box.querySelectorAll('.push'))arrow.style.opacity=force?'1':'0';
    find('.speeds').textContent='木块 '+(v-a*u).toFixed(2)+' m/s　木板 '+(b*u).toFixed(2)+' m/s　摩擦力 '+Number(force.toFixed(2))+' N';
    find('.scrub output').textContent=t.toFixed(2)+' s';
    clock.setAttribute('aria-valuetext',t.toFixed(2)+' 秒')
   };
   set(0)
  }
  function frame(t){
   if(!box.isConnected||box.hidden||document.hidden){stop();return}
   if(last)set(frac+Math.min(65,t-last)/Math.max(1600,duration*1000));
   if(frac>=1){stop();return}
   last=t;raf=requestAnimationFrame(frame)
  }
  for(const input of vars)input.oninput=reset;
  clock.oninput=()=>{stop();set(clock.value/1000)};
  play.onclick=()=>{if(raf){stop();return}if(frac>=1)set(0);play.textContent='暂停';raf=requestAnimationFrame(frame)};
  find('.reset-block').onclick=()=>{for(const el of vars)el.value=el.defaultValue;reset()};
  svg.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary)return;stop();drag={x:e.clientX,frac,id:e.pointerId};
   svg.setPointerCapture(e.pointerId)
  };
  svg.onpointermove=e=>{if(e.pointerId===drag?.id)set(drag.frac+(e.clientX-drag.x)/(.65*svg.getBoundingClientRect().width))};
  svg.onlostpointercapture=()=>{drag=null};
  reset();return stop
 }
 function lab(bounce){
  return `<section class="case-panel lab-case">
  <div class="case-heading"><h2>把题目跑一遍</h2>${tab('sample',[['board','板块模型'],['free','自由实验'],['moon','环月轨道'],['drop','篮球反弹']])}</div>
  <div class="board-example">
   <p>第 3 题，木块以 4 m/s 滑上静止的木板。两者速度相同的那一刻，它们之间还有摩擦力吗？</p>
   <div class="experiment-tabs prediction"><button data-guess="yes">有摩擦力</button><button data-guess="no">没有摩擦力</button></div>
   <div class="board-mount"><div class="lab-bar"><span role="status">选择答案或打开实验台</span><button class="expand-lab">全屏实验 ${ico('maximize')}</button></div>
    <div class="simulation"></div>
    <div class="comparison" hidden><p role="status"></p><table><thead><tr><th>木块</th><th>共速前</th><th>共速后</th></tr></thead><tbody><tr><th>摩擦力</th><td>16 N · 滑动</td><td>8 N · 静摩擦</td></tr><tr><th>相对滑动</th><td>有</td><td>无</td></tr></tbody></table></div>
   </div>
   <button class="reload-lab" hidden>重新加载实验</button>
   <div class="board-link"><span>拖动时间轴，点选木块或木板看受力</span><a href="assets/physlab/planks.html" target="_blank" rel="noopener noreferrer">单独打开实验台 ${ico('maximize')}</a></div>
   <div class="board-results"><p><strong>第 3 题 · 左侧滑入</strong> 0.80 秒时，二者的速度都是 2.40 m/s。切换「变化前」和「变化后」，木块受到的摩擦力从向左 16 N 变为向左 8 N。共速后，正是这 8 N 的静摩擦力让木块跟着木板一起减速。</p>
   <p><strong>第 4 题 · 反向出发</strong> 这次从木板右端开始。先找木块掉头的时刻，再找第一次共速。二者之间隔了整整一秒。地面上量到的路程和木板上划过的距离，到底差在哪儿？</p></div>
   <small>实验以地面为参考系，取 g = 10 m/s²。木板长度按示意绘制，最大静摩擦力按滑动摩擦力大小处理。三维实验需要浏览器支持 WebGL 2。</small>
  </div>
  ${freeLab()}
  <div class="lunar" hidden><p>近月点和远月点，卫星在哪边飞得更快？沿轨道每隔相同时间做一个标记，看看哪些点离得更远。</p>
  <svg viewBox="0 0 620 396" class="orbit-diagram" role="img" aria-label="月球在椭圆焦点，白点是等时间间隔的卫星位置">
   <defs><radialGradient id="moon-lit" cx=".26" cy=".29" r=".8"><stop stop-color="#eef6ff"/><stop offset=".64" stop-color="#8eaacc"/><stop offset="1" stop-color="#3c557e"/></radialGradient>
   <pattern id="sky-dots" width="31" height="31" patternUnits="userSpaceOnUse"><circle r=".96" cx="2" cy="2" fill="#80a2db" opacity=".48"/></pattern></defs>
   <rect width="620" height="396" fill="url(#sky-dots)"/>
   <g stroke="#a7c9f6" stroke-width="1" stroke-dasharray="5 6" opacity=".55"><path d="M75 198H545 M310 8V388"/></g>
   <ellipse cx="310" cy="198" rx="176" ry="105.6" fill="#a6cbff08" stroke="#76a9fc" stroke-width="2"/>
   <g class="moon-body"><circle r="30.58" fill="url(#moon-lit)"/><g fill="#3d517f" opacity=".18"><circle r="9" cx="-9" cy="-9"/><circle r="5" cx="3" cy="18"/><circle r="4" cx="14" cy="-14"/><circle r="8" cx="18" cy="5"/></g></g>
   <g fill="#e0efff" class="stamps">${'<circle r="3"/>'.repeat(24)}</g>
   <path class="motion-ray" stroke="#ffbc7e" stroke-width="1.6"/>
   <g class="probe"><circle r="15" fill="#ffb16b" opacity=".24"/><circle r="6.2" fill="#ffc890" stroke="#ffe4af" stroke-width="2"/></g>
   <g fill="#d8e9ff" font-size="20" text-anchor="middle"><text x="72" y="204">近月点</text><text x="548" y="204">远月点</text></g>
  </svg>
  <div class="lab-bar"><button type="button" class="lab-play" aria-label="播放轨道演示">${ico('play')}</button>
  <label>偏心率 <input type="range" min="0" max="80" value="80" aria-label="轨道偏心率，百分之一为单位"><output>0.80</output></label>
  <strong class="speed-ratio"></strong></div>
  <small>取自「鹊桥二号」环月轨道题，初始近、远月点距月心约 2,000 和 18,000 千米。拖动滑杆改变椭圆形状，半长轴不变。按理想二体运动演示，播放时间已压缩。</small></div>
  <div class="ball-example" hidden>${bounce}<small>点击画面设置释放位置。试着把回弹系数设为 0.50，第一次反弹的理论高度只有原来的四分之一，因为重力势能与高度成正比，动能与速度的平方成正比。</small></div>
  </section>`
 }
 function wireLab(panel){
  let phase=.58,e=.8,playing=false,last=0,frame=0;
  const $=q=>panel.querySelector(q);
  const dots=panel.querySelectorAll('.stamps circle');
  const slider=$('input[type=range]'),play=$('.lab-play');
  // Solve Kepler's equation for equally spaced mean anomalies.
  function point(time){
   const mean=time*Math.PI*2;
   let E=mean;
   for(let i=0;i<9;i++)E-=(E-e*Math.sin(E)-mean)/(1-e*Math.cos(E));
   return [310-176*Math.cos(E),198-176*Math.sqrt(1-e*e)*Math.sin(E)]
  }
  function move(){
   const [x,y]=point(phase);
   $('.probe').setAttribute('transform',`translate(${x} ${y})`);
   $('.motion-ray').setAttribute('d',`M${310-176*e} 198L${x} ${y}`)
  }
  function update(){
   e=slider.valueAsNumber/100;
   panel.querySelector('.lab-bar output').value=e.toFixed(2);
   $('.orbit-diagram ellipse').setAttribute('ry',176*Math.sqrt(1-e*e));
   $('.moon-body').setAttribute('transform',`translate(${310-176*e} 198)`);
   $('.speed-ratio').textContent=e===0?'圆轨道 · 等速':'近月点速度是远月点的 '+((1+e)/(1-e)).toFixed(2)+' 倍';
   dots.forEach((dot,i)=>{const [x,y]=point(i/dots.length);dot.setAttribute('cx',x);dot.setAttribute('cy',y)});
   move()
  }
  function tick(t){
   if(!playing||!panel.isConnected)return;
   if(last)phase=(phase+Math.min(90,t-last)/12500)%1;
   last=t;move();frame=requestAnimationFrame(tick)
  }
  function run(v){
   playing=v;last=0;cancelAnimationFrame(frame);
   play.innerHTML=ico(v?'pause':'play');play.setAttribute('aria-label',v?'暂停轨道演示':'播放轨道演示');
   if(v)frame=requestAnimationFrame(tick)
  }
  slider.oninput=update;play.onclick=()=>run(!playing);
  const buttons=panel.querySelectorAll('[data-sample]');
  const mount=$('.board-mount'),link=$('.board-link a');
  const slot=$('.simulation'),info=$('.lab-bar span'),toggle=$('.expand-lab'),solution=$('.comparison'),retry=$('.reload-lab');
  let release=null,y=0,answer='',ready=false,pending=false,timeout=0;
  function expand(){
   y=scrollY;document.body.classList.add('lab-open');mount.classList.add('expanded');
   toggle.textContent='退出全屏';release=window.junLayer('lab',collapse)
  }
  function collapse(){
   if(!release)return;
   document.body.classList.remove('lab-open');mount.classList.remove('expanded');
   toggle.textContent='全屏实验';release();release=null;scrollTo(0,y)
  }
  toggle.onclick=()=>release?collapse():expand();
  function runToEvent(){
   if(!ready||!pending)return;
   pending=false;info.textContent='观察木块和木板的速度';slot.firstElementChild.contentWindow.postMessage('jun-demo','*')
  }
  function fail(){
   info.textContent='加载较慢，请检查网络或 WebGL 支持';retry.hidden=false;
   if(release)collapse()
  }
  function onmessage(e){
   if(e.source!==slot.firstElementChild?.contentWindow||e.data?.source!=='jun-planks')return;
   switch(e.data.type){
    case 'close':collapse();break;
    case 'ready':clearTimeout(timeout);ready=true;retry.hidden=true;info.textContent='可自由拖动时间轴';runToEvent();break;
    case 'failed':fail();break;
    case 'interrupted':info.textContent='已暂停，可重新选答案再看';break;
    case 'arrived':
     solution.hidden=false;info.textContent='第 3 题 · 0.80 秒共速';
     $('.comparison p').textContent=(answer==='yes'?'猜对了。':'速度相同，摩擦力仍在。')+'切换受力对象和变化前后，对比两侧的力。';
     break
   }
  }
  addEventListener('message',onmessage);
  const escape=e=>{if(e.key==='Escape')collapse()};addEventListener('keydown',escape);
  const stopFree=wireFree($('.free-lab'));
  panel.teardown=()=>{stopFree();run(false);clearTimeout(timeout);removeEventListener('message',onmessage);removeEventListener('keydown',escape);collapse()};
  function load(){
   ready=false;clearTimeout(timeout);retry.hidden=true;info.textContent='正在载入板块模型…';
   const frame=document.createElement('iframe');
   link.href='assets/physlab/planks.html?v=3'+(document.documentElement.dataset.sky==='day'?'':'&dark');
   frame.title='PhysLab 板块实验';frame.setAttribute('sandbox','allow-scripts');frame.src=link.href;slot.replaceChildren(frame);
   timeout=setTimeout(fail,19000)
  }
  retry.onclick=load;
  panel.querySelectorAll('[data-guess]').forEach(b=>b.onclick=()=>{
   answer=b.dataset.guess;pending=true;solution.hidden=true;
   panel.querySelectorAll('[data-guess]').forEach(t=>t.ariaPressed=String(t===b));
   if(!slot.childElementCount)load();
   if(matchMedia('(max-width:759px)').matches&&!release)expand();
   else mount.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
   runToEvent()
  });
  function show(which){
   for(const item of buttons)item.setAttribute('aria-pressed',String(item.dataset.sample===which));
   $('.lunar').hidden=which!=='moon';$('.ball-example').hidden=which!=='drop';$('.board-example').hidden=which!=='board';
   $('.free-lab').hidden=which!=='free';
   if(which!=='free')stopFree();
   if(which!=='moon')run(false);
   if(which==='board'){if(!slot.childElementCount)load()}
   else {clearTimeout(timeout);slot.replaceChildren();pending=false;ready=false;solution.hidden=true}
  }
  for(const b of buttons)b.onclick=()=>show(b.dataset.sample);
  update();show('board');
 }
 const physics=`<section class="field-notes"><h2>从一张题图到一段能检查的运动</h2>
 <h3>先读懂谁在动</h3><p>机器人站在木板上，走了几步又跳起来。题里一句话，到了程序里要分清楚，速度是相对木板还是相对地面？脚还踩在板上吗？离开以后，木板还该受多大的力？我做 PhysLab 时，很多时间都花在这些问题上。</p>
 <p>我把输入的题图和文字整理成物体、坐标、已知量、约束和待求量。读题和仿真分开做，这样出了错，可以先检查识别出来的场景，再看程序怎么算。</p>
 <h3>接触、分离和绳子绷紧的那一帧</h3><p>仿真器把运动拆成很短的时间步，一步步更新位置和速度。碰撞、脱离斜面、绳子拉紧，都会改变下一步能施加的力。遇到未知量，还可以换一组初值重跑，比较模拟结果离题目给的条件有多远。</p>
 <p>我在回放里看轨迹，也查能量收支、约束误差和关键事件。比如一根绳子只能拉，算出负拉力就值得回头查。把时间步减半再算一次，也能发现一些看起来平滑、结果却不稳定的运动。</p>
 <h3>一次自检通过的错题</h3><p>有次拿整卷题图盲测，程序把一道题里的金属液读成了固定方块。它一动不动，数值自检却能通过。我要的是液体压强，程序连研究对象都认错了。</p>
 <p>后来我把提示改成「数值自检（不核验题意）」，也加了静止场景检查。原来那道题离线重放时被拦了下来。能拦住这次错误，离自动解对这类题还有一段路。</p>
 <small>以上是本地实验平台的开发记录。网页提供板块实验台、环月轨道和篮球反弹演示。手工整理好的场景和直接输入题图的盲测分开评估。</small></section>`;
 function intro(id,body,paras){
  const parts=body.split(/\n{2,}/);
  if(headings[id]&&parts.length>1)return `<section class="tool-story"><div><h2>为什么做</h2>${paras(parts.shift())}</div><div><h2>${headings[id]}</h2>${paras(parts.join('\n\n'))}</div></section>`;
  return '<div class="prose">'+paras(body)+'</div>'
 }
 function lead(id,standard){
  if(id===17)return chart();
  if(id===12)return lab(standard);
  return standard
 }
 function more(id){
  if(id===17)return quant;
  if(id===12)return physics;
  if(headings[id]&&![10,23].includes(id))return '';
  return JunShow.body(id)
 }
 function init(id){
  if(id===17&&document.querySelector('.quant-case'))wireChart(document.querySelector('.quant-case'));
  if(id===12&&document.querySelector('.lab-case'))wireLab(document.querySelector('.lab-case'))
 }
 return {thumb,lead,intro,more,init}
})();
