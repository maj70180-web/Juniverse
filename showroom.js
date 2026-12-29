Object.assign(window.JunShow,(function createExhibits(){
 window.JunShow.ready=true;
 const {icons,ico,$,gallery,screens,views,films,img,frame,cover,tile}=window.JunShow;
 const stories={
  0:['通知助手','消息整理','把通知里分散的时间、地点和事项拆开，再跟当天的课程排在一起。','桌面课表','后来把最常看的下一节课和近期日程做成桌面小组件。完整周课表留在应用里。'],
  6:['拾片','第一遍筛选','先按画面相似度分组，保留组内所有原片。程序给候选，最后的取舍留给人。','第二遍比较','并排模式可以固定一张，再切换另一张。选片状态单独记录，回到这一组时接着挑。'],
  7:['章丘入夜','从平面到体块','先把道路、楼群、操场和湖放到同一张底图上。远处要看得出布局，镜头靠近后还要认得出具体的楼。','走到图书馆前','我单独做了石材幕墙、退台和窗格。下面的短片从东门出发，穿过广场、操场和镜月湖，最后再回到门口。'],
  8:['期末计划','把计划拆小','每个科目拆到具体题号。在首页勾掉一段，下一次打开就知道从哪儿开始。','把日期放对位置','最近一场考试留在首页，完整安排点开再看。更新应用时保留之前的打卡记录。'],
  10:['随练','单科试验','最早的人工智能概论刷题册把答题、背诵和错题回看放在一起。英语手记保留整段上下文，用胶带遮词，再逐个揭开。','扩展到多门课','后来用开源项目 Shiroha Quiz 搭起本地题库。导入后先检查题目和答案有没有对齐，再按章节练习。'],
  12:['物理实验','场景拆解','把球的初始高度、竖直速度、重力和地面分开。相邻画面靠时间步进算出位置。','多弹几次','每次碰撞后速度反向，并损失一部分。试着调低回弹系数，观察小球多久停下来。'],
  23:['字幕整理','从时间轴开始','先读每段的起止时间，找出重叠和停留过短的句子。','批量调整','剪掉片头就整体提前，补了片头就整体延后。网页小样支持直接粘贴和导出 SRT，所有操作都在浏览器里完成。'],
  26:['链证','从表格到图','同一笔示例流水既保留时间和金额，也在图上连接起点和终点。','再回到表格','沿着某条线索逐笔核对记录，区分汇合、分散、中转和闭环。图里用的是演示数据。'],
  30:['光锥之外','先写窗口，再写宇宙','把桌面、对话框和观测仪器拆成独立图层，安排好观众先读哪句话，何时移开视线。','最后的十四封信','镜头从宿舍一路走到深空，最后又回到一台电脑前。最远和最近的两条消息，放在同一个屏幕上。'],
  32:['四人宿舍','把东西放回顺手的地方','门边留了一个小托盘，钥匙和门卡进屋就能放下。洗漱杯分成四个颜色，底下接水的托盘可以单独拆下来洗。','熄灯以后','我把镜头降到人眼的高度，从阳台往回看。过道和踏步的光只落在脚边，床帘后面还是暗的。'],
  33:['CampusRun','画出一圈','往地图上依次添加折点，把各段距离加在一起。','换个走法','闭合路线以后再设置圈数和步频，方便比较路线。预演只在应用里进行。'],
  35:['跟读录音','一句一句录','每次只呈现一个小段落。先读一遍，再回放刚才的录音。','留下合适的那一遍','重录之前能先试听，确认后再保存。录音留在本机，展示页只用示例句。']
 };
 function spin(id){
  return `<section class="spin" data-model="${id}" aria-label="模型环视">
  <div class="spin-head"><div class="switches" role="group" aria-label="选择视角">${views[id].map(([model,label],i)=>`<button type="button" data-view="${model}" aria-pressed="${!i}">${label}</button>`).join('')}</div><span class="az">0°</span></div>
  <div class="stage" tabindex="0" aria-label="左右拖动或按方向键旋转，按加减号缩放，按零复位">
   <img src="${cover(id)}" alt="${stories[id][0]}环视图" draggable="false">
   <span class="drag-tip">${ico('move-horizontal')} 左右拖动</span>
  </div>
  <div class="spin-foot">
   ${[['prev','chevron-left','向左旋转'],['auto','play','自动旋转'],['next','chevron-right','向右旋转'],['out','zoom-out','缩小'],['in','zoom-in','放大'],['reset','rotate-ccw','复位'],['full','maximize','放大展台']].map(([key,g,t])=>`<button type="button" data-spin="${key}" title="${t}" aria-label="${t}">${ico(g)}</button>`).join('')}
  </div></section>
  <p class="explain">每个角度系列由 48 张 Blender 渲染图组成。拖动旋转，双击放大，放大后拖动查看细节。</p>`;
 }
 function viewer(el){
  const area=$('.stage',el),image=$('img',area),id=+el.dataset.model,button=k=>$('[data-spin="'+k+'"]',el);
  let source=views[id][0][0],idx=0,scale=1,x=0,y=0,playing=0,points=new Map(),start=null,token=0;
  const cache=new Map(),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),mod=i=>(i%48+48)%48;
  const preload=i=>{const src=frame(source,mod(i));if(!cache.has(src)){const im=new Image();im.src=src;cache.set(src,im)}return cache.get(src)};
  function display(){
   const t=++token,im=preload(idx);
   const put=()=>{if(t!==token||!el.isConnected)return;image.src=im.src;$('.az',el).textContent=(idx*7.5)+'°';el.classList.remove('wait-frame')};
   if(im.complete&&im.naturalWidth)put();else{
    el.classList.add('wait-frame');
    im.onload=put;im.onerror=()=>{cache.delete(im.src);if(token===t){$('.az',el).textContent='点复位重试';el.classList.remove('wait-frame');stop()}};
   }
   for(const n of [-1,1,2])preload(idx+n);
  }
  function stop(){
   clearInterval(playing);playing=0;
   button('auto').innerHTML=ico('play');button('auto').title='自动旋转';button('auto').setAttribute('aria-label','自动旋转');
  }
  function zoom(z,ox=0,oy=0){
   const prev=scale;scale=clamp(z,1,3);
   const a=area.clientWidth*(scale-1)/2,b=area.clientHeight*(scale-1)/2;
   x=clamp(ox+(x-ox)*scale/prev,-a,a);y=clamp(oy+(y-oy)*scale/prev,-b,b);
   image.style.transform=`translate3d(${x}px,${y}px,0) scale(${scale})`;
   area.classList.toggle('magnified',scale>1);
   button('out').disabled=scale===1;button('in').disabled=scale===3
  }
  const turn=val=>{idx=mod(val);display()};
  const hideTip=()=>area.classList.add('engaged');
  function action(k){
   const playingBefore=playing;stop();hideTip();
   if(k==='auto'&&!playingBefore){
    button('auto').innerHTML=ico('pause');button('auto').title='暂停旋转';button('auto').setAttribute('aria-label','暂停旋转');
    playing=setInterval(()=>{if(!area.isConnected||document.hidden)return stop();
     const next=preload(idx+1);if(next.complete)turn(idx+1);
     preload(idx+2);preload(idx+3);
    },125)
   }else if(k==='next')turn(idx+1);else if(k==='prev')turn(idx-1);
   else if(k==='in')zoom(scale+.5);else if(k==='out')zoom(scale-.5);
   else if(k==='reset'){zoom(1);turn(0)}
   else if(k==='full'){
    if(document.fullscreenElement)document.exitFullscreen();else if(el.requestFullscreen)el.requestFullscreen().catch(()=>el.classList.toggle('expanded'));else el.classList.toggle('expanded')
   }
  }
  el.onclick=e=>{
   const ctl=e.target.closest('[data-spin]'),view=e.target.closest('[data-view]');
   if(ctl)action(ctl.dataset.spin);
   if(view&&source!==view.dataset.view){
    source=view.dataset.view;cache.clear();el.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b===view));
    action('reset');image.alt=stories[id][0]+' · '+view.textContent;
   }
  };
  el.onfullscreenchange=()=>{button('full').innerHTML=ico(document.fullscreenElement?'minimize':'maximize');zoom(1)};
  area.ondblclick=e=>{const r=area.getBoundingClientRect();stop();zoom(scale>1?1:2,e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)};
  area.onkeydown=e=>{const a={ArrowRight:'next',ArrowLeft:'prev','+':'in','=':'in','-':'out','0':'reset',' ':'auto'}[e.key];if(a){e.preventDefault();action(a)}};
  area.onwheel=e=>{if(!e.ctrlKey&&document.activeElement!==area)return;e.preventDefault();stop();zoom(scale+(e.deltaY<0?.25:-.25))};
  const gap=()=>{const [a,b]=points.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
  area.onpointerdown=e=>{
   if(e.button!==0)return;
   hideTip();stop();area.setPointerCapture(e.pointerId);points.set(e.pointerId,e);area.classList.add('grabbing');
   start={x:e.clientX,y:e.clientY,tx:x,ty:y,i:idx,s:scale,gap:points.size===2?gap():0};
  };
  area.onpointermove=e=>{
   if(!points.has(e.pointerId)||!start)return;points.set(e.pointerId,e);
   if(points.size===2&&start.gap){zoom(start.s*gap()/start.gap);return}
   const dx=e.clientX-start.x;
   if(scale>1){x=start.tx+dx;y=start.ty+e.clientY-start.y;zoom(scale)}
   else{const target=mod(start.i-Math.round(dx/area.clientWidth*34));if(idx!==target)turn(target)}
  };
  area.onpointerup=area.onpointercancel=area.onlostpointercapture=e=>{
   points.delete(e.pointerId);start=null;if(!points.size)area.classList.remove('grabbing');
  };
  zoom(1);display();return stop
 }
 function film(id){
   return (films[id]||[]).map(([key,title,duration,pic])=>`<section class="cinema"><h2>${title}<small>${duration} · 无声版</small></h2><video controls playsinline preload="none" aria-label="${title}" poster="${img(pic)}" src="assets/film/${key}.mp4"></video></section>`).join('');
 }
 function screen(id){
   const [f,t]=screens[id];return `<button type="button" class="still ${[0,8,33].includes(id)?'tall':''}" data-screen="${id}" aria-label="放大项目截图"><img src="assets/apps/${f}" alt="${t}"><span>${ico('expand')}</span></button><p class="explain">${t}</p>`
 }
 function photos(list,mini=false){
  return `<div class="prints ${mini?'compact':''}">${list.map(([k,t,where])=>`<button type="button" data-print="${k}" class="print"><span><img src="${img(k)}" loading="lazy" alt="${t}"></span><strong>${t}</strong><small>${where}</small></button>`).join('')}</div>`
 }
 const setFor=id=>gallery.filter(g=>g[3]===id);
 function develop(list){
  return `<div class="wall">${[7,32].filter(id=>list.includes(id)).map(id=>`<section><div class="sec-head"><h2>${id===7?'山财 · 章丘入夜':'四人宿舍 · 从白天到熄灯'}</h2><a class="more" href="#p-${id}">看模型 ${ico('box')}</a></div>${photos(setFor(id))}</section>`).join('')||'<p>展厅暂时休整。</p>'}</div>`
 }
 function addPlayback(viewer){
  let button,playing=false,timer;
  function reset(){
   clearTimeout(timer);
   if(playing&&!document.hidden)timer=setTimeout(()=>viewer.next(),4500)
  }
  function setPlay(on){
   playing=on;
   const label=on?'暂停播放':'自动播放相册';
   button.title=label;button.setAttribute('aria-label',label);button.innerHTML=ico(on?'pause':'play');
   reset()
  }
  viewer.on('uiRegister',()=>viewer.ui.registerElement({
   name:'slideshow',order:9,isButton:true,title:'自动播放相册',
   onInit:el=>{button=el;setPlay(false)},
   onClick:()=>setPlay(!playing)
  }));
  viewer.on('change',reset);
  viewer.on('pointerDown',e=>{if(playing&&!button.contains(e.originalEvent.target))setPlay(false)});
  viewer.on('zoomPanUpdate',()=>{
   const s=viewer.currSlide;
   if(playing&&s&&s.currZoomLevel>s.zoomLevels.initial+.001)setPlay(false)
  });
  const stop=()=>{playing=false;clearTimeout(timer);document.removeEventListener('visibilitychange',reset)};
  document.addEventListener('visibilitychange',reset);
  viewer.on('close',stop);viewer.on('destroy',stop)
 }
 let ps=null,dispose=null;
 function clear(){
  dispose?.();dispose=null;
  if(ps){ps.destroy();ps=null}
  document.querySelectorAll('.cinema video').forEach(v=>v.pause())
 }
 document.addEventListener('click',async e=>{
  const target=e.target.closest('[data-print],[data-screen],[data-preview]');
  if(!target)return;
  const screenId=target.dataset.screen;
  let dataSource,index=0;
  const preview=target.dataset.preview;
  if(preview){
    const album=window.JUN_SHELF.albums.find(a=>a.id===Number(preview));
    index=Number(target.dataset.index);
    dataSource=album.photos.map(item=>({src:item.src,width:item.w,height:item.h,msrc:item.thumb,alt:item.alt}))
  }else if(screenId){
    const im=$('img',target);dataSource=[{src:im.src,width:im.naturalWidth||1280,height:im.naturalHeight||800,alt:im.alt}]
  } else{
    const slides=[...(target.closest('.portraits')||document).querySelectorAll('.print')];index=slides.indexOf(target);
    dataSource=slides.map(el=>({src:el.dataset.full||img(el.dataset.print),width:Number(el.dataset.width)||1600,height:Number(el.dataset.height)||900,alt:$('img',el).alt}))
  }
  if(target.getAttribute('aria-busy')==='true')return;
  target.setAttribute('aria-busy','true');
  try{await window.loadLightbox()}catch{
   if(!target.isConnected)return;
   const hint=document.createElement('p');hint.className='retry';hint.role='status';
   hint.textContent='大图加载失败，请再次点击照片重试。';target.after(hint);
   setTimeout(()=>hint.remove(),3600);return
  }finally{target.removeAttribute('aria-busy')}
  if(ps||!target.isConnected)return;
  const tiles=screenId?[target]:[...(target.closest('.portraits')||document).querySelectorAll('.print')];
  if(preview)dataSource[index].element=target;
  else dataSource.forEach((s,j)=>{s.element=tiles[j];s.msrc=$('img',tiles[j])?.src});
  const quiet=matchMedia('(prefers-reduced-motion:reduce)').matches;
  ps=new window.PhotoSwipe({dataSource,index,bgOpacity:.96,showHideAnimationType:quiet?'none':'zoom',showAnimationDuration:350,hideAnimationDuration:300,closeTitle:'关闭',zoomTitle:'放大或缩小',arrowPrevTitle:'上一张',arrowNextTitle:'下一张',errorMsg:'大图暂时打不开，请关闭后重试',wheelToZoom:true});
  const current=ps,release=window.junLayer('photo',()=>current.close());
  ps.on('close',release);
  if((preview||target.closest('.portraits'))&&dataSource.length>1)addPlayback(ps);
  ps.on('destroy',()=>{ps=null;setTimeout(()=>document.dispatchEvent(new Event('jun-photo-closed')),50)});ps.init()
 });
 const body=id=>{
   const a=stories[id];if(!a)return '';
   return `<section class="process"><h2>制作手记</h2><div>${[1,3].map(n=>`<div><h3>${a[n]}</h3><p>${a[n+1]}</p></div>`).join('')}</div></section>
    ${views[id]||id===32?(id===32?'':film(id))+`<div class="sec-head"><h2>虚拟摄影</h2><a href="#photo" class="more">进入影展 ${ico('chevron-right')}</a></div>`+photos(setFor(id).slice(0,3),true):''}${id===23?screen(id):''}`
 };
 function lead(id){
  if(views[id])return spin(id);
  if(id===32)return film(id)+`<div class="dorm-cuts" aria-label="跳到短片中的设计细节">${[[5.1,'共享屏'],[11.1,'折叠更衣板'],[23.9,'抽拉衣篮'],[27.65,'桌面理线'],[41.92,'洗烘柜'],[51.3,'晚归脚灯']].map(([s,label])=>`<button data-seek="${s}"><small>0:${String(Math.floor(s)).padStart(2,'0')}</small> ${label}</button>`).join('')}</div>`;
  if(id===30)return film(id);
  if(id===23)return subtitleDemo();
  if(screens[id])return screen(id);
  return ''
 }
 function init(id){
  const el=$('.spin');if(el)dispose=viewer(el);
  if(id===32){
   const film=$('.cinema video'),marks=document.querySelectorAll('[data-seek]');
   if(film){
    for(const b of marks)b.onclick=()=>{film.currentTime=Number(b.dataset.seek);film.play().catch(()=>{})};
    film.ontimeupdate=()=>{for(const [idx,b] of marks.entries())b.setAttribute('aria-pressed',String(+b.dataset.seek<=film.currentTime&&(!marks[idx+1]||film.currentTime<+marks[idx+1].dataset.seek)))}
   }
  }
  if(id===23)wireSubtitles();
  if(id===12)wireBall();
  document.querySelectorAll('video').forEach(v=>v.addEventListener('play',()=>{dispose?.();document.querySelectorAll('video').forEach(w=>{if(w!==v)w.pause()})}))
 }
 function subtitleDemo(){
 return `<section class="srt-demo"><h2>给字幕挪个位置</h2><p>试用下面的例子，或粘贴自己的 SRT 字幕。文件内容只在此页处理。</p>
 <label>原字幕<textarea id="raw-srt" spellcheck="false" rows="8">1
00:00:01,200 --> 00:00:03,400
图书馆亮起了灯。

2
00:00:03,200 --> 00:00:05,500
沿着湖边走回宿舍。</textarea></label>
 <div class="shift"><label>偏移秒数 <input id="shift" type="number" min="-86400" max="86400" step="0.1" value="-0.5"></label><span>负数提前，正数延后</span></div>
 <div class="readout" role="status" id="srt-status"></div><pre id="out-srt"></pre>
 <div class="acts"><button type="button" class="btn solid" id="save-srt">导出 SRT</button><button type="button" class="btn ghost" id="restore-srt">还原示例</button></div></section>`
}
function wireSubtitles(){
 const raw=$('#raw-srt'),shift=$('#shift'),out=$('#out-srt'),status=$('#srt-status'),save=$('#save-srt'),sample=raw.value;
 const stamp=t=>{const [h,m,s,x]=t.split(/[:,.]/).map(Number);return ((h*60+m)*60+s)*1000+x};
 const pad=(n,len=2)=>String(n).padStart(len,'0');
 const fmt=t=>[Math.floor(t/3600000),Math.floor(t/60000)%60,Math.floor(t/1000)%60].map(n=>pad(n)).join(':')+','+pad(t%1000,3);
 function parse(){
  let last=0,over=0,short=0;
  try{
   if(!shift.value||!Number.isFinite(+shift.value)||Math.abs(+shift.value)>86400)throw Error('偏移秒数需要在一天之内。');
   const delta=Math.round(+shift.value*1000);
   if(raw.value.length>2000000)throw Error('请分段处理 200 万字符以内的字幕。');
   const blocks=raw.value.trim().replace(/\r/g,'').split(/\n[ \t]*\n+/);
   const result=blocks.map((part,i)=>{
    const lines=part.trim().split('\n');if(/^\d+$/.test(lines[0]?.trim()))lines.shift();
    const m=/^(\d{2,4}:[0-5]\d:[0-5]\d[,.]\d{3})\s*-->\s*(\d{2,4}:[0-5]\d:[0-5]\d[,.]\d{3})$/.exec(lines.shift()?.trim());
    if(!m||!lines.length)throw Error(`第 ${i+1} 段缺少文字或时间格式有误。`);
    const a=stamp(m[1])+delta,b=stamp(m[2])+delta;
    if(a<0)throw Error(`第 ${i+1} 段已超出片头，请减少提前量。`);
    if(b<=a)throw Error(`第 ${i+1} 段结束时间需要晚于开始时间。`);
    if(a<last)over++;if(b-a<800)short++;last=Math.max(last,b);
    return `${i+1}\n${fmt(a)} --> ${fmt(b)}\n${lines.join('\n')}`
   });
   status.textContent=`${blocks.length} 条字幕 · ${over} 处重叠 · ${short} 条短于 0.8 秒`;
   out.textContent=result.join('\n\n');save.disabled=false;
  }catch(err){status.textContent=err.message;out.textContent='';save.disabled=true}
 }
 raw.oninput=shift.oninput=parse;
 $('#restore-srt').onclick=()=>{raw.value=sample;shift.value='-0.5';parse()};
 save.onclick=()=>{parse();if(save.disabled)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([out.textContent.replace(/\n/g,'\r\n')+'\r\n'],{type:'text/plain;charset=utf-8'}));a.download='JunSpace.srt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)};
 parse();
}
function wireBall(){
 const ball=$('[data-ball]'),area=$('.detail .art');if(!ball||!area)return;
 const controls=document.createElement('div');controls.className='physics';
 controls.innerHTML=`<label>回弹系数 <input type="range" min="0" max="0.96" step=".01" value=".71"><output>0.71</output></label><button type="button" class="btn ghost">再落一次</button>`;
 area.after(controls);
 const input=$('input',controls);
 input.oninput=()=>{$('output',controls).textContent=Number(input.value).toFixed(2);area.dataset.bounce=input.value};
 input.onchange=()=>area.click();$('button',controls).onclick=()=>area.click();
}
 return {tile,body,lead,init,clear,develop,photos,gallery,icons,ico,active:()=>!!ps};
})());
