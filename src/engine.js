const images=new Map()
// Paired paintings and cels share the installed host's existing PNG routes.
const atlas={
  bare:['forest',0,0,1585,992],canopy:['forest',0,992,1585,992],
  encore:['concert',0,0,1774,887],tide:['concert',0,887,1586,992],
  logs:['jump',0,887,600,300]
}
function getImage(name) {
  if(atlas[name]){
    if(!images.has(name)){
      const [file,...rect]=atlas[name]
      images.set(name,getImage(file).then(img=>createImageBitmap(img,...rect)).catch(e=>{images.delete(name);throw e}))
    }
    return images.get(name)
  }
  if (!images.has(name)) {
    const img=new Image()
    img.src=asset(name)
    images.set(name,img.decode().then(()=>img).catch(e=>{images.delete(name);throw e}))
  }
  return images.get(name)
}
// The modal covers the workspace. Suspend the canvases behind it entirely.
const renderers=new Set()
let galleryHost=null
function focusScene(host){
  galleryHost=host
  for(const draw of renderers)draw()
}
function landscape(host) {
  const base=stage(),live=stage(),ctx=live.getContext('2d')
  base.className='pt-ground';live.className='pt-motion';host.append(base,live)
  const mouse={at:-5,x:0,y:0,chat:host.classList.contains('pt-working'),last:-5,facing:1}
  let id=-1,level=-1,target=0,img,running=true,visible=true,frame,cheer=-10,kind,t=0,prev=0,gone=false,w=0,h=0
  let lastPaint=-1,snap=false,manual=false
  const region=host.closest('[data-conversation-content]')||host
  function chase(e){
    if(id!==3||!running||t-mouse.at<2)return
    const box=host.getBoundingClientRect(),x=(e.clientX-box.left)*w/box.width,y=(e.clientY-box.top)*1000/box.height
    if(x>0&&x<Math.min(395,w*.27)&&y>580&&y<965){
      mouse.x=x;mouse.y=y;mouse.at=t
    }
  }
  region.addEventListener('pointermove',chase,{passive:true})
  function draw(stamp){
    if(frame!=null){cancelAnimationFrame(frame);frame=null}
    if(gone||!img||document.hidden||!visible||!w||(galleryHost&&galleryHost!==host)){
      prev=0
      return
    }
    const now=typeof stamp==='number'?stamp:performance.now()
    if(running&&prev)t+=clamp((now-prev)/1000,0,.055)
    prev=running?now:0
    if(Math.abs(level-target)>.00001 && (snap||t-lastPaint>.17||!running||level<0)){
      level=snap||!running||level<0||Math.abs(level-target)<.004?target:level+(target-level)*.36
      plate(base.getContext('2d'),img,id,level,w)
      lastPaint=t
    }
    snap=false
    const u=clamp((t-cheer)/(kind==='send'?2.1:2.75)),b=u>=1?0:sin(u*PI)*(kind==='send'?.61:1)
    ctx.clearRect(0,0,w,1000)
    ;[city,tree,galaxy,camp,concert][id](ctx,t,level,u,b,w,img,mouse)
    if(running)frame=requestAnimationFrame(draw)
  }
  function sizeMotion(width,height,scale){
    const cap=id===4?1250:id===1?1350:1750
    const ratio=Math.min(scale,cap/width,cap*.64/height)
    const W=Math.round(width*ratio),H=Math.round(height*ratio)
    if(live.width!==W||live.height!==H){
      live.width=W;live.height=H
      ctx.setTransform(W/w,0,0,H/1000,0,0)
    }
  }
  function resize(force=false){
    const width=host.clientWidth,height=host.clientHeight
    if(!width||!height)return
    const scale=Math.min(devicePixelRatio,2100/width,1370/height)
    if(base.width===Math.round(width*scale)&&h===height&&w===1000*width/height){if(force===true)sizeMotion(width,height,scale);return}
    w=1000*width/height;h=height
    base.width=Math.round(width*scale);base.height=Math.round(height*scale)
    base.getContext('2d').setTransform(base.width/w,0,0,base.height/1000,0,0)
    sizeMotion(width,height,scale)
    level=-1;draw()
  }
  const ro=new ResizeObserver(resize)
  ro.observe(host);resize()
  const io=new IntersectionObserver(([item])=>{visible=item.isIntersecting;draw()})
  io.observe(host)
  renderers.add(draw)
  document.addEventListener('visibilitychange',draw)
  return {
    async set(i,p,play,testing=false){
      snap=testing||manual;manual=testing
      target=p;running=play
      if(!play)cheer=-10
      if(i!==id){
        id=i;img=null;prev=0;mouse.at=-5;mouse.last=-5;mouse.facing=1
        try{
          const names=i===3?['camp','kittens','jump','logs']:i===1?['bare','canopy']:[scenes[i][1]]
          const next=await Promise.all(names.map(getImage))
          if(i!==id||gone)return
          resize(true);img=next;level=-1;cheer=-10
        }catch(e){id=-1;console.warn('[赛博喝彩] 背景加载失败',e);return}
      }
      draw()
    },
    pulse(type){if(running){kind=type;cheer=t;draw()}},
    close(){
      gone=true;renderers.delete(draw);cancelAnimationFrame(frame);io.disconnect();ro.disconnect()
      region.removeEventListener('pointermove',chase)
      document.removeEventListener('visibilitychange',draw);base.remove();live.remove()
    }
  }
}
const tokenMax=()=>stats.tokenMax>0?stats.tokenMax:50_000_000
const progress=({tokens})=>clamp(tokens/tokenMax())
const memory='praise-token:v1'
let prefs={scene:0,enabled:true,playing:!matchMedia('(prefers-reduced-motion: reduce)').matches,strength:78,coverage:100,layout:2}
try {
  const o=JSON.parse(localStorage.getItem(memory))
  if(o && Number.isInteger(o.scene)&&scenes[o.scene])prefs={...prefs,...o,coverage:o.layout===2?o.coverage:100,layout:2}
}catch{}
let stats={tokens:0,turns:0}
// Never store the preview override in preferences or send it to the host.
let simulation=null
const shownLevel=()=>simulation??(preview?document.querySelector('#growth').value/100:progress(stats))
const milestones=()=>tokenMax()>10_000_000?[0,100000/tokenMax(),1000000/tokenMax(),10000000/tokenMax(),1]:[0,.25,.5,.75,1]
function simulate(level){
  simulation=level
  broadcast()
}
const listeners=new Set()
function broadcast(pulse){for(const f of listeners)f(pulse)}
function update(change){
  Object.assign(prefs,change)
  try{localStorage.setItem(memory,JSON.stringify(prefs))}catch{}
  broadcast()
}
let abort
async function connect(signal){
  let delay=1000
  while(!signal.aborted){
    try{
      const reply=await fetch('api/dsh-praise-token.today?after='+(stats.version||0),{signal,cache:'no-store'})
      if(!reply.ok)throw Error(reply.status)
      const data=await reply.json()
      if(signal.aborted)return
      const pulse=stats.version&&data.at>stats.at&&Date.now()-data.at<3500?data.effect:null
      if(stats.version!==data.version){stats=data;broadcast(simulation===null?pulse:null)}
      delay=1000
    }catch{
      if(signal.aborted)return
      await new Promise(r=>setTimeout(r,delay))
      delay=Math.min(delay*2,30000)
    }
  }
}
function watch(f){
  if(!listeners.size&&!preview){abort=new AbortController();connect(abort.signal)}
  listeners.add(f);f()
  return ()=>{listeners.delete(f);if(!listeners.size)abort?.abort()}
}
function mount(host,hero){
  let engine,flash
  const off=watch(pulse=>{
    if(!prefs.enabled&&simulation===null){
      flash?.cancel();engine?.close();engine=null;host.hidden=true;return
    }
    host.hidden=false
    host.style.setProperty('--pt-cover',prefs.coverage+'%')
    host.style.setProperty('--pt-edge',prefs.coverage===100?'linear-gradient(#000,#000)':'linear-gradient(to top,#000 45%,#000e 58%,#0008 74%,#0002 89%,transparent)')
    engine??=landscape(host)
    host.dataset.theme=prefs.scene
    host.style.opacity=prefs.strength/100*(hero?.91:.85)
    engine.set(prefs.scene,shownLevel(),prefs.playing,simulation!==null)
    if(pulse&&prefs.playing){
      engine.pulse(pulse)
      if(!hero) {
        flash?.cancel()
        const strength=+host.style.opacity
        flash=host.animate([{opacity:strength},{opacity:Math.min(1,strength*(pulse==='done'?1.32:1.14)),offset:.3},{opacity:strength}],
          {duration:pulse==='done'?2750:2100,easing:'ease-in-out'})
      }
    }else if(!prefs.playing)flash?.cancel()
  })
  return ()=>{off();flash?.cancel();engine?.close()}
}
