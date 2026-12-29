import * as T from '../vendor/three.module.min.js';

const places={
 dorm:{title:'四人宿舍',speed:1.65,far:118,stops:[
 ['进门',.13,-.84,0,4,-.11],['更衣板',.67,1.57,2.1,1.56,-.51],['洗漱台',-.13,2.21,-1.74,1.95,-.37],
 ['书桌',0,3.17,-1.77,4.44,-.22],['储物梯',0,4.7,1.42,5.58,-.23],['洗烘柜',.14,8.94,-1.69,9.09,-.32],['看全景',0,8.94,0,3,-.1]]},
 campus:{title:'章丘校区',speed:6,far:1280,stops:[
 ['东门',351,-372,308,-381,.06],['图书馆',-108,178,-108,284,.32],['七号楼',22,-376,18,-285,.16],['运动场',124,-51,200,50,.04],['镜月湖',-23,471,-95,284,.082],['北门',-134,592,-151,638,.19]]}
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const V=`
attribute vec4 tint;
varying vec4 vColor; varying vec3 vWorld;
void main(){
 vColor=tint;
 vec4 p=modelMatrix*vec4(position,1.);
 vWorld=p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;
}`;
const F=`
precision highp float;
varying vec4 vColor; varying vec3 vWorld;
uniform vec3 uSun;uniform float uType,uFog;uniform sampler2D uShadow;uniform mat4 uLight;
uniform float uDim,uNight;
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0)),f.x),mix(hash(i+vec2(0,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float shine(vec3 w,vec3 norm){
 vec4 lp=uLight*vec4(w+.015*norm,1.);
 vec3 q=lp.xyz/lp.w*.5+.5;
 if(q.x<=0.||q.y<=0.||q.x>=1.||q.y>=1.||q.z>=1.||q.z<=0.)return 1.;
 float sum=0.;float z=q.z-.00034-.00032*(1.-abs(dot(norm,uSun)));
 for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)sum+=step(z,texture2D(uShadow,q.xy+vec2(float(i),float(j))/uDim).r);
 return sum/9.;
}
vec3 sky(vec3 d){
 float h=max(.0,d.y);
 return mix(vec3(1.,.866,.73),vec3(.225,.48,.79),smoothstep(-.04,.58,h));
}
void main(){
 vec3 w=vWorld,n=normalize(cross(dFdx(w),dFdy(w)));
 vec3 eye=cameraPosition-w;float dist=length(eye);vec3 view=normalize(eye);
 vec3 c=vColor.rgb;float m=floor(vColor.w*255.+.5);
 bool campus=uType>1.5;bool room=uType<.5;
 vec2 uv=abs(n.y)>.6?w.xz:abs(n.z)>.6?w.xy:w.zy;
 float sun=max(0.,dot(uSun,n));
 float direct=shine(w,n)*sun;
 vec3 illumination=mix(vec3(.54,.50,.48),vec3(.73,.81,.93),n.y*.5+.5)+vec3(.42,.36,.244)*direct;
 if(room){
  float side=1.-smoothstep(1.4,2.31,abs(w.x));
  float windowLight=smoothstep(2.,9.,-w.z);
  illumination=vec3(.86,.81,.74)+vec3(.04,.12,.24)*windowLight+vec3(.07)*n.y;
  illumination*=.93+.12*side+.06*max(0.,dot(n,normalize(vec3(.55,.5,-.8))));
  illumination+=vec3(.28,.29,.27)*direct;
  float pool=0.;
  for(int k=0;k<2;k++)for(int j=0;j<2;j++){
   vec3 center=vec3(k==0?-1.95:1.95,1.48,j==0?-4.2:-6.67);vec3 off=w-center;
   pool+=exp(-3.5*dot(off,off));
  }
  illumination+=vec3(.42,.32,.16)*pool;
  illumination*=.83+.17*smoothstep(0.,.23,w.y);
  if(abs(n.y)>.9&&w.y<.045)illumination*=.72+.28*(1.-smoothstep(1.15,2.4,abs(w.x)));
 }else if(!campus&&abs(w.x)<24.&&abs(w.z)<8.2&&w.y<4.15){
  float lamps=length(mod(w.xz+1.45,2.9)-1.45);
  illumination+=vec3(.23,.16,.06)*exp(-lamps*lamps*.8);
 }
 if(m==1.){
  float u=uv.x*4.9;
  float grain=noise(vec2(uv.x*195.,uv.y*3.7+sin(uv.x*4.)*.35));
  c*=.939+.087*grain+.05*hash(vec2(floor(u),1.));
  if(abs(n.y)>.8&&w.y<.4)c*=.88+.12*smoothstep(0.,.025,abs(fract(u)-.5));
 }else if(m==5.){
  vec2 q=abs(fract(uv*(campus?.72:1.52))-.5);
  float edge=1.-smoothstep(.475,.5,max(q.x,q.y));
  c*=.99-.12*(1.-edge)*(1.-smoothstep(4.,campus?29.:10.,dist));
 }else if(m==6.)c*=.88+.16*noise(uv*1.24)+.08*noise(uv*36.);
 else if(m==7.) {
  vec3 r=reflect(-view,n);float a=noise(uv*vec2(1.85,12.));
  c=mix(vec3(.095,.31,.39),sky(r),.18+.44*pow(1.-abs(dot(view,n)),3.))+.08*a;
 }else if(m==8.)c*=.93+.09*noise(uv*266.);
 else if(m==10.)c*=.94+.08*noise(uv*46.);
 c*=illumination;
 float alpha=1.;
 if(m==2.||m==4.){
  vec3 r=reflect(-view,n);float f=1.-abs(dot(view,n));
  c=mix(c,sky(r)*vec3(.74,.84,.92),.36+.52*f*f);
  if(m==2.)alpha=.115+.38*f*f;
 }else if(m==3.)c=mix(vColor.rgb,vec3(1.,.88,.62),.32)*1.18;
 else if(m==9.){
  c=vec3(.10,.21,.30);
  vec2 b=fract(uv*vec2(4.,6.));
  if(b.y<.5&&b.x<.81)c=mix(vec3(.32,.55,.62),vec3(.95,.81,.52),b.x);
 }
 float fog=1.-exp(-pow(dist/uFog,1.62));
 c=mix(c,vec3(.84,.86,.91),clamp(fog,0.,.99));
 if(room&&uNight>0.){
  float path=0.;
  for(int j=0;j<4;j++){
   vec3 offset=w-vec3(0.,.10,float(j)*-2.24-1.18);
   path+=exp(-dot(offset*vec3(.8,1.7,1.18),offset*vec3(.8,1.7,1.18)));
  }
  vec3 atDesk=w-vec3(w.x<0.?-1.85:1.85,1.4,-4.18);
  float desk=exp(-dot(atDesk,atDesk)*1.5);
  vec3 dim=c*vec3(.30,.31,.42)+vec3(1.,.60,.26)*c*(.98*path+.90*desk);
  if(m==3.&&w.y<1.75)dim=vec3(1.,.76,.41);
  if(m==9.)dim=c*.79;
  c=mix(c,dim,uNight);
 }
 gl_FragColor=vec4(c,alpha);
}`;

const skyFrag=`
varying vec3 v;uniform vec3 uSun;uniform float uType,uNight;
float h(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1.,0)),f.x),mix(h(i+vec2(0,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
void main(){
 vec3 d=normalize(v);float h=max(d.y,0.);
 vec3 c=mix(vec3(.99,.89,.812),vec3(.18,.46,.80),smoothstep(-.04,.55,h));
 float sun=max(0.,dot(d,uSun));c+=vec3(1.,.86,.51)*(.56*pow(sun,36.)+1.1*pow(sun,2800.));
 vec2 p=d.xz/(.135+h)*1.1;
 float cloud=noise(p*1.6)*.6+.24*noise(p*4.4)+.12*noise(p*8.)+.06*noise(p*35.);
 c=mix(c,vec3(1.,.988,.97),smoothstep(.51,.78,cloud)*.76*smoothstep(.018,.17,h));
 if(uType>1.5){
  float a=atan(d.x,d.z);
  for(int i=0;i<3;i++){
   float k=float(i);
   float row=.006+.014*k+.05*noise(vec2(a*3.,k))+.017*noise(vec2(a*13.,k))+.005*noise(vec2(a*80.,k));
   c=mix(c,mix(vec3(.51,.61,.68),vec3(.83,.82,.81),k/2.),(1.-smoothstep(row-.002,row+.002,d.y))*(i==0?1.:.54));
  }
 }
 gl_FragColor=vec4(mix(c,c*vec3(.10,.16,.31),uNight),1.);
}`;
function trees(meta,group){
 const geo=new T.IcosahedronGeometry(1,0);
 const bark=new T.CylinderGeometry(.11,.21,1,5);
 const count=meta.trees.length;
 const crown=new T.InstancedMesh(geo,new T.MeshLambertMaterial({flatShading:true}),count*4);
 const branches=new T.InstancedMesh(bark,new T.MeshLambertMaterial({color:0x594332}),count);
 const a=new T.Object3D(),c=new T.Color();
 let seed=427;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 meta.trees.forEach(([x,y,z,ht,t],i)=>{
  const height=clamp(ht,1.2,13);
  a.position.set(x,z+height*.275,-y);a.rotation.set(0,0,0);a.scale.set(1,height*.55,1);a.updateMatrix();branches.setMatrixAt(i,a.matrix);
  const l=t===1?.91:t===2?.26:.28+rand()*.065;
  for(let k=0;k<4;k++){
   const r=height*(k===3?.267:.216+rand()*.046);let f=k*2.094;
   a.position.set(x+(k===3?0:height*.152*Math.cos(f)),z+height*(k===3?.76:.55+rand()*.07),-y+(k===3?0:height*.152*Math.sin(f)));
   a.rotation.set(rand(),rand()*6,rand());a.scale.set(r,r*(t===2?1.45:1.22),r*.97);a.updateMatrix();crown.setMatrixAt(i*4+k,a.matrix);
   c.setHSL(t===1?.099:l,.31+rand()*.24,(t===1?.41:.225)+rand()*.115+(k===3?.045:0));crown.setColorAt(i*4+k,c)
  }
 });
 group.add(crown,branches)
}
async function decode(name,signal){
 const response=await fetch(new URL(name+'.j3d',import.meta.url),{signal});
 if(!response.ok)throw Error('模型文件读取失败');
 const stream=response.body.pipeThrough(new DecompressionStream('gzip'));
 const buffer=await new Response(stream).arrayBuffer();
 let n=new DataView(buffer).getUint32(0,true);
 const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,n)));
 const verts=new Int32Array(buffer,4+n,meta.count*9);
 const colors=new Uint8Array(buffer,4+n+meta.count*36,meta.count*4);
 const cells=new Uint8Array(buffer,4+n+meta.count*40);
 return {meta,verts,colors,cells}
}
function build(world,name,data,renderer){
 const {meta,verts,colors}=data,zone=name==='dorm'?0:2;
 const sun=new T.Vector3(...(zone===0?[.26,.46,-1]:[-.52,.77,.65])).normalize();
 const isSmall=matchMedia('(pointer:coarse)').matches;
 const dim=Math.min(renderer.capabilities.maxTextureSize,isSmall?1024:2048);
 const shadow=new T.WebGLRenderTarget(dim,dim,{depthTexture:new T.DepthTexture(dim,dim,T.UnsignedIntType),depthBuffer:true,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 const lm=new T.Matrix4();
 const uniforms={uNight:{value:0},uType:{value:zone},uFog:{value:[114,193,500][zone]},uSun:{value:sun},uShadow:{value:shadow.depthTexture},uLight:{value:lm},uDim:{value:dim}};
 const solid=new T.ShaderMaterial({vertexShader:V,fragmentShader:F,uniforms,side:T.DoubleSide});
 const glass=new T.ShaderMaterial({vertexShader:V,fragmentShader:F,uniforms,side:T.DoubleSide,depthWrite:false,transparent:true,forceSinglePass:true});
 const model=new T.Group();world.add(model);
 const sectors=[];
 let offset=0;
 for(const [count,transparent] of meta.chunks){
  const positions=new Float32Array(count*9),tint=new Uint8Array(count*12);
  for(let i=0;i<positions.length;i++)positions[i]=verts[9*offset+i]/meta.scale;
  for(let i=0;i<count;i++){
   const p=4*(offset+i),j=12*i;
   for(let k=0;k<12;k++)tint[j+k]=colors[p+(k&3)]
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(positions,3));g.setAttribute('tint',new T.BufferAttribute(tint,4,true));
  g.computeBoundingSphere();const m=new T.Mesh(g,transparent?glass:solid);model.add(m);sectors.push(m);offset+=count;
 }
 if(zone===2)trees(meta,model);
 world.add(new T.HemisphereLight(0xf0f7ff,0xc2b499,1.85));
 const sunLamp=new T.DirectionalLight(0xffead0,1.82);sunLamp.position.copy(sun);world.add(sunLamp);
 const sky=new T.Mesh(new T.SphereGeometry(1,40,20),new T.ShaderMaterial({uniforms:{uNight:uniforms.uNight,uSun:{value:sun},uType:{value:zone}},side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:skyFrag}));
 sky.scale.setScalar(places[name].far*.92);sky.renderOrder=-100;world.add(sky);
 const span=[9,46,115][zone],lightCam=new T.OrthographicCamera(-span,span,span,-span,.1,span*6);
 const depthMat=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide});
 const lastTarget=new T.Vector3(9999,9999,9999);
 function update(pos){
  sky.position.copy(pos);
  if(zone===2)for(const m of sectors){
    const b=m.geometry.boundingSphere;
    m.visible=b.center.distanceTo(pos)-b.radius<(isSmall?345:565)
  }
  if(lastTarget.distanceTo(pos)<span*.37)return;
  lastTarget.copy(pos);
  const tgt=zone===0?new T.Vector3(0,1,-4.6):pos.clone();
  lightCam.position.copy(tgt).addScaledVector(sun,span*3);lightCam.lookAt(tgt);lightCam.updateMatrixWorld();
  lm.multiplyMatrices(lightCam.projectionMatrix,lightCam.matrixWorldInverse);
  sky.visible=false;world.overrideMaterial=depthMat;
  for(const m of sectors)if(m.material===glass)m.visible=false;
  renderer.setRenderTarget(shadow);renderer.render(world,lightCam);renderer.setRenderTarget(null);
  for(const m of sectors)if(m.material===glass)m.visible=true;
  sky.visible=true;world.overrideMaterial=null;
 }
 return {update,lighting:uniforms.uNight,dispose(){world.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material)m.material.dispose();if(m.isInstancedMesh)m.dispose()});world.clear();depthMat.dispose();shadow.dispose();solid.dispose();glass.dispose()}}
}
export function enter(panel,project,startIndex=0){
 const $=q=>panel.querySelector(q),canvas=$('canvas'),loading=$('.walk-load'),notice=$('.walk-tip'),bar=$('.walk-links'),night=$('.dorm-night');
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(67,1,.045,1200);
 const controller=new AbortController(),events={signal:controller.signal};
 const on=(target,type,fn)=>target.addEventListener(type,fn,events);
 const state={x:0,y:0,dir:0,pitch:0},keys=new Set();
 let current='',spec,engine,map,task=null,frame=0,last=0,active=0,destroyed=false,ground=0,tipTimer=0,fly=false,flyY=0,tread=0;
 const joystick=$('.walk-stick'),knob=$('.walk-stick i'),touch={x:0,y:0};
 const radar=$('.walk-map'),ctx=radar.getContext('2d');
 let drag=null,stickID=null,nightAim=0;
 const walkingSpeed=()=>spec.speed*(keys.has('ShiftLeft')||keys.has('ShiftRight')||$('.sprint').ariaPressed==='true'?2.35:1);
 const panelTitle=$('.walk-tag');
 const ranges={dorm:[-2.28,2.28,-1.38,9.7],campus:[-303,379,-509,663]};
 function announce(text,ms=4400){
  clearTimeout(tipTimer);notice.textContent=text;notice.hidden=false;tipTimer=setTimeout(()=>{notice.hidden=true},ms)
 }
 function free(x,y){
  const [minX,maxX,minY,maxY]=ranges[current];
  if(x<minX||x>maxX||y<minY||y>maxY)return false;
  if(fly)return true;
  if(current==='campus'&&Math.abs(x+103)<41&&y>243.4&&y<326)return false;
  const [x0,y0,w,h,step]=map.grid;
  const r=current==='campus'?.45:.15;
  const a=Math.floor((x-r-x0)/step),b=Math.floor((x+r-x0)/step);
  for(let k=Math.floor((y-r-y0)/step);k<=Math.floor((y+r-y0)/step);k++)for(let j=a;j<=b;j++)if(map.data[k*w+j])return false;
  return true;
 }
 function position(x,y){
  if(free(x,y))return [x,y];
  for(let r=.1;r<(current==='campus'?135:34);r+=.22)for(let i=0;i<24;i++){
   const u=x+r*Math.cos(i*.262),v=y+r*Math.sin(i*.262);if(free(u,v))return [u,v]
  }
  return spec.stops[0].slice(1,3)
 }
 function floorAt(x,y){
  if(current==='campus'){
   const dx=Math.abs(x+103);
   if(dx<26.6&&y>=208&&y<=244){
    let h=.65;
    for(const start of [211.8,223.6,235])h+=clamp((y-start)*.361,0,2.925);
    return h
   }
   if(dx<44&&y>148&&y<210)return .32;
   return .24+(Math.abs(x-146)<61&&Math.abs(y-5)<92?.16:0)
  }
  return .025
 }
 function setFly(enabled){
  fly=enabled;
  $('.fly').setAttribute('aria-pressed',String(fly));$('.height-pair').hidden=!fly;
  if(fly)flyY=ground+1.61;
  else {const [x,y]=position(state.x,state.y);state.x=x;state.y=y;ground=floorAt(x,y)}
 }
 function spawn(index){
  const [title,x,y,a,b,pitch]=spec.stops[index];
  fly=false;const point=position(x,y);
  Object.assign(state,{x:point[0],y:point[1],dir:Math.atan2(a-x,b-y),pitch});
  setFly(false);panelTitle.textContent=title;ground=floorAt(state.x,state.y);active=index;
  bar.querySelectorAll('[data-go]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.go===index&&el.dataset.zone===current)));
  const selected=bar.querySelector('[aria-pressed=true]');
  if(selected)bar.scrollTo({left:selected.offsetLeft-(bar.clientWidth-selected.offsetWidth)/2,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)canvas.animate([{opacity:.34,transform:'scale(1.018)'},{opacity:1,transform:'scale(1)'}],{duration:390,easing:'ease-out'});
  keys.clear();last=0;dirty()
 }
 // Hold a composed view at each stop, then ease the camera through a short pan.
 const guideButton=$('.guide-toggle'),route=project===7?[0,2,3,1,4,5]:[0,1,2,3,4,5,6];
 const calm=matchMedia('(prefers-reduced-motion:reduce)');
 let touring=false,stage=0,elapsed=0,heading=0;
 function toggleGuide(on){
  touring=on;guideButton.ariaPressed=String(on);
  guideButton.textContent=on?'自由探索':'自动导览';
  panel.classList.toggle('guiding',on);
  if(on){stage=Math.max(0,route.indexOf(active));nextView();dirty()}
  else {notice.hidden=true;dirty()}
 }
 function nextView(){
  const index=route[stage];
  spawn(index);heading=state.dir;elapsed=0;
  const captions=current==='dorm'?['门边的托盘留给钥匙和门卡','更衣板收起后贴着墙','四种颜色的漱口杯','桌后的理线槽让插头留在手边','台阶边的灯只照亮脚下','阳台的洗烘柜','从阳台回望整条过道']:['从东门进入校园','抬头看图书馆的幕墙','走过七号教学楼','在运动场边停一停','湖边的灯亮了','北门，导览的最后一站'];
  if(night){nightAim=stage>=4?1:0;night.ariaPressed=String(!!nightAim);night.textContent=nightAim?'日光':'夜灯'}
  announce((stage+1)+' / '+route.length+'　'+spec.stops[index][0]+' · '+captions[index],5600)
 }
 on(guideButton,'click',()=>{if(engine)toggleGuide(!touring)});
 on(panel,'pointerdown',e=>{if(touring&&!guideButton.contains(e.target))toggleGuide(false)});
 on(document,'keydown',e=>{if(touring&&e.code!=='Tab')toggleGuide(false)});
 for(const b of panel.querySelectorAll('[data-look]'))on(b,'click',()=>{
  if(!engine)return;
  const lamp=b.dataset.look==='4';spawn(+b.dataset.look);nightAim=lamp?1:0;
  night.ariaPressed=String(lamp);night.textContent=lamp?'日光':'夜灯';
  announce(lamp?'灯装在脚边，晚归时照清台阶，也避开床铺。':'理线槽藏在书桌背面，插头留在手边，线不会垂到腿上。',6200)
 });
 let counter=0;
 async function change(name,index=0){
  if(current===name&&engine){spawn(index);return}
  const revision=++counter;
  task?.abort();task=new AbortController();loading.hidden=false;loading.textContent='正在进入'+places[name].title+'…';
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  keys.clear();
  if(engine){engine.dispose();engine=null}
  try{
   const data=await decode(name,task.signal);
   if(destroyed||revision!==counter)return;
   current=name;spec=places[name];map={grid:data.meta.grid,data:data.cells};
   engine=build(scene,name,data,renderer);
   cam.far=spec.far;cam.near=name==='campus'?.23:.028;resize();
   bar.innerHTML=spec.stops.map(([t],n)=>'<button data-zone="'+name+'" data-go="'+n+'">'+t+'</button>').join('');
   spawn(index);loading.hidden=true;
   announce(matchMedia('(pointer:coarse)').matches?'左侧摇杆移动，右侧滑动看四周':'WASD 移动，按住鼠标拖动转向。按 Shift 加速，F 切换飞行',5200);
   if(panel.dataset.guide==='true')toggleGuide(true);
   dirty()
  }catch(err){if(err.name!=='AbortError'&&!destroyed){loading.textContent='没能载入场景。';
   const again=document.createElement('button');again.textContent='重新加载';again.onclick=()=>change(name,index);loading.append(again);
   console.warn(err.message)}}
 }
 let quality=1,slow=0;
 function resize(){
  const w=panel.clientWidth,h=panel.clientHeight;if(!w||!h)return;
  renderer.setPixelRatio(quality*Math.min(devicePixelRatio,1.6,Math.sqrt(2100000/(w*h))));
  renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?80:68;cam.updateProjectionMatrix();dirty()
 }
 function radarPaint(){
  const s=current==='campus'?.92:26;
  const [xx,yy,w,h,step]=map.grid;
  ctx.clearRect(0,0,200,200);ctx.fillStyle='#c9e3ff70';
  const px=Math.max(step*s,1.5);
  for(let i=0;i<200;i+=px)for(let j=0;j<200;j+=px){
   const q=Math.floor((state.x+(i-100)/s-xx)/step),k=Math.floor((state.y+(100-j)/s-yy)/step);
   if(k<0||q<0||q>=w||k>=h||map.data[k*w+q])ctx.fillRect(i,j,px+.3,px+.3)
  }
  ctx.save();ctx.translate(100,100);ctx.rotate(state.dir);
  ctx.fillStyle='#9ad7ff4d';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,70,-2.17,-.97);ctx.fill();
  ctx.fillStyle='white';ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(9,9);ctx.lineTo(0,5);ctx.lineTo(-9,9);ctx.fill();ctx.restore();
 }
 function draw(t){
  frame=0;if(!engine||destroyed)return;
  const dt=last?clamp((t-last)/1000,.001,.225):.016;last=t;
  if(touring){
   elapsed+=dt;
   if(elapsed>=5.8){
    if(++stage===route.length){toggleGuide(false);announce('导览结束，现在可以自由走动。')}
    else nextView()
   }
   if(!calm.matches)state.dir=heading-.24*Math.cos(Math.PI*elapsed/5.8);
  }
  if(dt>.05&&quality>.72){
   if(++slow>7){quality*=.82;slow=0;resize()}
  }else slow=0;
  const axis=(a,b,c,d)=>Number(keys.has(a)||keys.has(c))-Number(keys.has(b)||keys.has(d));
  const f=axis('KeyW','KeyS','ArrowUp','ArrowDown')-touch.y,r=axis('KeyD','KeyA')+touch.x;
  const lr=axis('ArrowRight','ArrowLeft'),up=axis('KeyE','KeyQ');
  state.dir+=lr*dt*1.83;
  const v=Math.hypot(f,r),speed=walkingSpeed();
  if(v>.04){
   const sin=Math.sin(state.dir),cos=Math.cos(state.dir);
   const n=Math.max(1,Math.ceil(speed*dt/(current==='campus'?.23:.067)));
   const delta=dt*speed/n/Math.max(1,v),dx=(sin*f+cos*r)*delta,dy=(cos*f-sin*r)*delta;
   for(let i=0;i<n;i++){
    if(free(state.x+dx,state.y)&&(fly||Math.abs(floorAt(state.x+dx,state.y)-floorAt(state.x,state.y))<.55))state.x+=dx;
    if(free(state.x,state.y+dy)&&(fly||Math.abs(floorAt(state.x,state.y+dy)-floorAt(state.x,state.y))<.55))state.y+=dy
   }
   tread+=dt*8;
  }
  if(fly)flyY=clamp(flyY+dt*up*speed*(current==='campus'?2.6:1),.36,current==='campus'?480:3.05);
  ground+=(floorAt(state.x,state.y)-ground)*Math.min(1,dt*13);
  const sway=v>.04&&!matchMedia('(prefers-reduced-motion:reduce)').matches?.019*Math.sin(tread):0;
  cam.position.set(state.x,fly?flyY:ground+1.61+sway,-state.y);cam.rotation.set(state.pitch,-state.dir,0,'YXZ');
  if(engine.lighting.value!==nightAim){
   const v=engine.lighting.value;
   engine.lighting.value=matchMedia('(prefers-reduced-motion:reduce)').matches||Math.abs(nightAim-v)<.015?nightAim:v+(nightAim-v)*Math.min(1,dt*7);
   if(engine.lighting.value!==nightAim)dirty()
  }
  engine.update(cam.position);renderer.render(scene,cam);
  let closest=0,best=Infinity;
  spec.stops.forEach(([,x,y],i)=>{const d=(x-state.x)**2+(y-state.y)**2;if(d<best){best=d;closest=i}});
  if(closest!==active){active=closest;panelTitle.textContent=spec.stops[closest][0];bar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.go===active&&b.dataset.zone===current)))}
  radarPaint();
  canvas.dataset.eye=[state.x,state.y,cam.position.y].map(n=>n.toFixed(2)).join(',');
  if(touring||keys.size||v>.04||Math.abs(ground-floorAt(state.x,state.y))>.01)dirty();else last=0;
 }
 function dirty(){if(!destroyed&&!frame)frame=requestAnimationFrame(draw)}
 function look(dx,dy){
  state.dir+=dx*(matchMedia('(pointer:coarse)').matches?.006:.0037);
  state.pitch=clamp(state.pitch-dy*.0039,-1.5,1.5);dirty()
 }
 function toggleFly(){
   if(!engine)return;
   setFly(!fly);announce(fly?(matchMedia('(pointer:coarse)').matches?'按住右侧箭头上升或下降':'飞行模式 · Q 下降、E 上升，可以越过建筑'):'已落地 · 沿着道路走走');dirty()
 }
 function stop(){keys.clear();touch.x=touch.y=0;stickID=null;drag=null;knob.style.transform='';dirty()}
 on(window,'blur',stop);
 on(document,'visibilitychange',stop);
 on(window,'resize',resize);
 on(canvas,'webglcontextlost',e=>{e.preventDefault();loading.hidden=false;loading.textContent='图形上下文丢失，请退出后重试。'});
 on(window,'keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey||!engine)return;
  if(e.code==='KeyF'&&!e.repeat)toggleFly();
  if(e.code==='KeyR'&&!e.repeat)spawn(active);
  if(/^(Key[WASDQE]|Arrow(Left|Right|Up|Down)|Shift(Left|Right))$/.test(e.code)){e.preventDefault();keys.add(e.code);dirty()}
 });
 on(window,'keyup',e=>keys.delete(e.code));
 on(canvas,'pointerdown',e=>{if(drag||!engine)return;canvas.focus({preventScroll:true});drag={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId);notice.hidden=true});
 on(canvas,'pointermove',e=>{
  if(document.pointerLockElement===canvas){look(e.movementX,e.movementY);return}
  if(!drag||drag.id!==e.pointerId)return;
  look(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY
 });
 on(canvas,'lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null});
 const stick=e=>{
  const b=joystick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,r=b.width*.32;
  const f=Math.max(r,Math.hypot(x,y));touch.x=x/f;touch.y=y/f;knob.style.transform='translate('+x*r/f+'px,'+y*r/f+'px)';dirty()
 };
 on(joystick,'pointerdown',e=>{stickID=e.pointerId;joystick.setPointerCapture(stickID);stick(e);notice.hidden=true});
 on(joystick,'pointermove',e=>{if(stickID===e.pointerId)stick(e)});
 on(joystick,'lostpointercapture',()=>{stickID=null;touch.x=touch.y=0;knob.style.transform='';dirty()});
 on(bar,'click',e=>{const b=e.target.closest('button');if(b)change(b.dataset.zone,+b.dataset.go)});
 if(night)on(night,'click',()=>{
  nightAim=1-nightAim;night.setAttribute('aria-pressed',String(!!nightAim));night.textContent=nightAim?'日光':'夜灯';
  announce(nightAim?'晚归模式 · 留一点光看清脚下':'日光模式',2200);dirty()
 });
 on($('.fly'),'click',toggleFly);
 on($('.sprint'),'click',e=>{const b=e.currentTarget;b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'))});
 on($('.recenter'),'click',()=>{if(engine)spawn(active)});
 on($('.lock'),'click',()=>{canvas.focus({preventScroll:true});if(!canvas.requestPointerLock){announce('按住鼠标拖动可转向');return}canvas.requestPointerLock()?.catch(()=>announce('可按住鼠标拖动转向'))});
 on(document,'pointerlockchange',()=>{dirty();if(document.pointerLockElement===canvas)announce('移动鼠标即可转向，按 Esc 释放鼠标')});
 for(const b of panel.querySelectorAll('[data-vertical]')){
  on(b,'pointerdown',e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.vertical);dirty()});
  on(b,'lostpointercapture',()=>keys.delete(b.dataset.vertical))
 }
 const initial=project===7?'campus':'dorm';
 change(initial,places[initial].stops[startIndex]?startIndex:0);
 return ()=>{
  destroyed=true;controller.abort();task?.abort();clearTimeout(tipTimer);cancelAnimationFrame(frame);
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  engine?.dispose();renderer.dispose();renderer.forceContextLoss()
 }
}
