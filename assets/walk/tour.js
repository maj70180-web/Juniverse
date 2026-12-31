window.JunTour=(()=>{
 const {ico}=JunShow;
 const arrow='<span class="back-orbit" aria-hidden="true">'+ico('chevron-left')+'</span>';
 const back=(href,label)=>'<a class="orbit-back" href="#'+href+'" data-back>'+arrow+'返回'+label+'</a>';
 function gate(i){
  if(i!==7&&i!==32)return '';
  const campus=i===7;
  return `<section class="walk-gate">
   <div><h2>${campus?'到山财走一圈':'走进四人宿舍'}</h2>
   <p>${campus?'从东门出发，穿过操场，沿镜月湖散步。可漫游室外区域。':'从门边的共享屏走到生活阳台。切到夜灯，看看晚归时脚下能看清多少。'}</p></div>
   <div class="trip-choice"><button type="button" data-tour="${i}" data-guide>${ico('play')} 自动导览</button><button type="button" data-tour="${i}">${ico('box')} 自由漫游</button>${campus?'<a href="#space">校园地图</a>':''}<a href="#photo">虚拟摄影 ${ico('chevron-right')}</a></div>
    </section>`
 }
 let closeCurrent;
 async function open(id,guided,stop=0){
  if(closeCurrent)return;
  document.querySelector('[data-spin="auto"][aria-label="暂停旋转"]')?.click();
  document.querySelectorAll('video').forEach(v=>v.pause());
  const panel=document.createElement('dialog');
  panel.className='walk-view';
  panel.setAttribute('aria-label',id===7?'山财校园漫游':'四人宿舍漫游');
  panel.innerHTML=`<canvas class="walk-scene" tabindex="0" aria-label="三维场景，WASD 移动，拖动转向，F 飞行，E 上升，Q 下降，R 复位"></canvas>
   <div class="walk-north"><button class="leave-tour">${arrow}退出漫游</button><span class="walk-tag"></span>
   <div class="walk-modes">
    <button class="lock" title="锁定鼠标，Esc 释放">${ico('maximize')}<span>锁定鼠标</span></button>
    <button class="recenter" title="回到最近的地点 (R)">${ico('rotate-ccw')}<span>复位</span></button>
    ${id===32?'<button class="dorm-night" aria-pressed="false" title="切换日光和夜灯">夜灯</button>':''}
    <button class="sprint" aria-pressed="false" title="加速 (Shift)">加速</button>
    <button class="fly" aria-pressed="false" title="切换飞行 (F)">飞行</button>
   </div></div>
   <canvas width="200" height="200" aria-label="当前位置和朝向" class="walk-map"></canvas>
   <div class="walk-tip" role="status" hidden></div>
   <div class="walk-stick" role="presentation"><i></i></div>
   <div class="height-pair" hidden><button aria-label="上升" data-vertical="KeyE">${ico('arrow-up')}</button><button aria-label="下降" data-vertical="KeyQ">${ico('arrow-down')}</button></div>
   <nav class="walk-links" aria-label="选择出发地点"></nav>
   ${id===7?'<a class="walk-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>':''}
   <p class="walk-load" role="status">准备三维场景…</p>`;
  document.body.append(panel);
  const release=window.junLayer('tour',()=>leave());
  panel.dataset.guide=String(guided);
  const nav=document.createElement('div');nav.className='guide-controls';
  nav.innerHTML=`<button class="guide-toggle">自动导览</button>${id===32?'<button data-look="3">书桌理线</button><button data-look="4">晚归脚灯</button>':''}`;
  panel.append(nav);
  let dispose,closed=false;
  function leave(fast=false,after){
   if(closed)return;
   closed=true;dispose?.();panel.classList.add('leaving');
   const done=()=>{panel.close();panel.remove();closeCurrent=null};
   // Remove the overlay, then leave its history entry before opening another route.
   if(after){done();release(after);return}
   release();
   if(fast||matchMedia('(prefers-reduced-motion:reduce)').matches)done();else setTimeout(done,190);
  }
  closeCurrent=leave;
  panel.querySelector('.leave-tour').onclick=()=>leave();
  panel.addEventListener('cancel',e=>{e.preventDefault();leave()});
  panel.showModal();panel.querySelector('canvas').focus({preventScroll:true});
  const hint=panel.querySelector('.walk-load');
  function showFailure(message,retry){
   if(closed)return;
   hint.hidden=false;hint.textContent=message;
   if(retry){
    const again=document.createElement('button');again.type='button';again.textContent='重新加载';again.onclick=retry;hint.append(again)
   }
   const alternate=document.createElement('button');alternate.type='button';
   alternate.textContent=id===7?'打开高清环视':'观看宿舍短片';
   alternate.onclick=()=>leave(true,()=>window.junOpenExhibit(id));
   hint.append(alternate)
  }
  async function start(retry=false){
   hint.hidden=false;hint.textContent='准备三维场景…';
   try{
    const {enter}=await import('./world.js?v=fallback1'+(retry?'&retry='+Date.now():''));
    if(closed)return;
    dispose=enter(panel,id,stop,showFailure);
   }catch(err){
    if(closed)return;
    showFailure(location.protocol==='file:'?'请通过 JunSpace 网站或作品管理里的本地预览打开漫游。':'当前无法启动 3D 漫游，请检查浏览器图形加速与网络。',()=>start(true));
    console.warn(err.message)
   }
  }
  start()
 }
 document.addEventListener('click',e=>{const b=e.target.closest('[data-tour]');if(b)open(+b.dataset.tour,b.hasAttribute("data-guide"),Number(b.dataset.stopId||0))});
 addEventListener('hashchange',()=>closeCurrent?.(true));
 return {gate,back}
})();
