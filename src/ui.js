const sparkle='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"><path d="M10 3Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 3Z"/><path d="M19 1Q19.4 5 23 5.5Q19.4 6 19 10Q18.5 6 15 5.5Q18.5 5 19 1Z" fill="currentColor" stroke="none"/></svg>'
const panelCss=`
:host{display:inline-flex;pointer-events:auto;-webkit-app-region:no-drag;font:13px/1.5 "Microsoft YaHei UI",sans-serif}
*{box-sizing:border-box}
button{font:inherit;color:inherit;cursor:pointer;border:0;background:none;padding:0;transition:background .18s}
button:focus-visible,input:focus-visible{outline:2px solid #88c6ff;outline-offset:2px}
.open{display:grid;place-items:center;width:30px;height:30px;color:var(--dsw-alias-label-secondary,#8292a6);border-radius:8px}
.open:hover,.open[aria-expanded=true]{background:#839ac422;color:var(--dsw-alias-state-business-primary,#82b5ff)}
.panel{position:fixed;inset:auto;margin:0;width:min(360px,96vw);max-height:calc(100vh - 28px);overflow:auto;scrollbar-width:thin;padding:17px;color:#f3f4fd;background:#141925;border:1px solid #ffffff20;box-shadow:0 15px 56px #0005;border-radius:18px;user-select:none;color-scheme:dark}
.row{display:flex;align-items:center;gap:10px}
h3{font-size:16px;font-weight:600;letter-spacing:.3px;margin:0;flex:1}
.title svg{color:#ffcf85}
.tagline{color:#d4c3ac;font-size:12px;letter-spacing:.25px;margin:5px 0 0}
.goal{margin:6px 0 9px;display:flex;justify-content:space-between;align-items:baseline;gap:6px;color:#adb9cf;font-size:11px}
.goal strong{font-size:12px;font-variant-numeric:tabular-nums;color:#dfe9ff}
.meter{height:3px;border-radius:4px;background:#ffffff16;overflow:hidden;margin-bottom:12px}
.meter div{background:linear-gradient(90deg,#92bdff,#ffcf85);height:100%;transition:width .35s}
.toggle{border-radius:30px;width:34px;height:20px;background:#424858;position:relative}
.toggle:after{content:"";position:absolute;width:14px;height:14px;border-radius:50%;background:white;left:3px;top:3px;transition:transform .2s}
.toggle[aria-checked=true]{background:#628fe5}
.toggle[aria-checked=true]:after{transform:translateX(14px)}
.live{position:relative;aspect-ratio:1.8;overflow:hidden;border-radius:10px;margin:15px 0 10px;background:#0c1420}
canvas{position:absolute;inset:0;width:100%;height:100%}
.option{width:100%;text-align:left;padding:5px 7px;border-radius:10px;margin:1px 0;gap:12px;border:1px solid transparent}
.option:hover,.test:hover{background:#ffffff0e}
.option[aria-pressed=true]{background:#779ffd1b;border-color:#81abfc68}
.thumb{position:static;width:66px;height:40px;border-radius:6px;background-size:cover;flex-shrink:0}
strong{font-size:13px;font-weight:550}
small{display:block;color:#a1adbf;font-size:11px;margin-top:2px}
.option[aria-pressed=true]:after{content:"✓";margin-left:auto;margin-right:6px;color:#96c0ff}
label{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:13px 2px}
input{flex:1;min-width:40px;accent-color:#97bbff;height:4px;cursor:pointer}
output{font-variant-numeric:tabular-nums;color:#c5cfe0;width:36px;text-align:right}
.foot{border-top:1px solid #ffffff16;padding-top:12px;justify-content:space-between}
.test{background:#ffffff0a;border:1px solid #ffffff22;padding:5px 11px;border-radius:9px;font-size:12px}
.test:disabled{opacity:.45;cursor:default}
.open[data-sim]{width:auto;padding:0 6px;display:flex;gap:4px;color:#e7ae5b;background:#dca44219}
.open[data-sim]:after{content:attr(data-sim);font-size:11px;white-space:nowrap}
.mode{margin:6px 0 9px;padding:8px 10px;background:#ffffff08;border-radius:10px}
.mode label{margin:0;cursor:pointer;gap:8px}
.mode small{margin:0 0 0 auto;font-variant-numeric:tabular-nums}
.mode:has([aria-checked=true]){background:#e9b46412}
.mode [aria-checked=true],.choices [aria-pressed=true]{background:#e9b464;color:#1b1921}
.mode input{accent-color:#e9b464;width:100%;margin:14px 0;display:block}
.choices{display:flex;gap:3px}
.choices button{border-radius:6px;background:#ffffff0a;flex:1;padding:4px 0;font-size:12px}
.choices button:hover{box-shadow:inset 0 0 0 1px #e9b464}
.wide{position:absolute;z-index:1;bottom:8px;right:8px;background:#0c1324cc;border-radius:7px;padding:5px 10px;font-size:12px}
.wide:hover{background:#21314c}
@media(max-height:780px){.panel{padding:13px}.option{padding:4px 6px;margin:1px 0}.thumb{height:35px}label{margin:9px 2px}.live{margin:9px 0}.foot{padding-top:8px}}
`
function controls(el){
  const root=el.shadowRoot||el.attachShadow({mode:'open'})
  root.innerHTML='<style>'+panelCss+'</style><button class="open" aria-label="赛博喝彩" title="赛博喝彩 · 切换背景" aria-haspopup="dialog">'+sparkle+'</button>'
  const btn=root.querySelector('.open')
  const panel=document.createElement('section')
  panel.className='panel';panel.popover='auto';panel.role='dialog';panel.ariaLabel='赛博喝彩'
  panel.innerHTML=`<div class="row title">${sparkle}<h3>赛博喝彩</h3><button class="toggle enable" role="switch" aria-label="显示背景"></button></div>
    <div class="tagline">你燃烧的token，都会化作陪伴你的微光</div>
    <div class="live"><button class="wide">⛶　全景预览</button></div>
    <div class="goal"><strong class="limit"></strong><span class="source"></span></div>
    <div class="meter"><div></div></div>
    <div class="mode" ${preview?'hidden':''}>
      <label>模拟 Token<small class="amount"></small><button class="toggle simulate" role="switch" aria-label="模拟 Token"></button></label>
      <div class="scrub" hidden>
        <input class="level" aria-label="模拟积累程度" type="range" min="0" max="100" step="any">
        <div class="choices">${['起点','10万','100万','1000万','满景'].map((s,i)=>`<button data-preset="${i}">${s}</button>`).join('')}</div>
      </div>
    </div>
    ${scenes.map(([title,name,half,desc],i)=>`<button class="row option" data-scene="${i}"><canvas class="thumb" width="180" height="110"></canvas><span><strong>${title}</strong><small>${desc}</small></span></button>`).join('')}
    <label>背景浓度<input class="strength" aria-label="背景浓度" type="range" min="10" max="100" step="1"><output class="opacity"></output></label>
    <label ${preview?'style="display:none"':''}>覆盖高度<input class="coverage" aria-label="覆盖高度" type="range" min="25" max="100" step="1"><output class="height"></output></label>
    <label>动态效果<button class="toggle play" role="switch" aria-label="动态效果"></button></label>
    <div class="row foot"><small class="usage"></small><button class="test">预览喝彩</button></div>`
  root.append(panel)
  const $=s=>panel.querySelector(s)
  let sample,closeGallery
  $('.wide').onclick=()=>{panel.hidePopover();closeGallery=gallery(root,btn)}
  const off=watch(pulse=>{
    btn.setAttribute('aria-expanded',panel.matches(':popover-open'))
    const testing=simulation!==null
    const percent=shownLevel()>=1?100:Math.min(99,Math.round(shownLevel()*100))
    const number=n=>n.toLocaleString('zh-CN')
    $('.limit').textContent='满景 '+number(tokenMax())+' Token'
    $('.source').textContent=stats.goalSource==='recent'?'前 3 日均值 × 80%':stats.version?'默认值 · 历史不足':'正在连接 DSH…'
    $('.meter div').style.width=(shownLevel()*100)+'%'
    $('.meter').title=(testing?'模拟':'今日')+'进度 '+percent+'%'
    $('.goal').title=stats.goalSource==='recent'?'取此前三个完整自然日的日均用量 × 80%':'历史用量不足三天、为零或无法读取时，使用 5000 万 Token'
    if(testing)btn.dataset.sim='模拟 '+percent+'%'
    else delete btn.dataset.sim
    btn.title=testing?'模拟中 · 点击星光关闭模拟 Token':'赛博喝彩 · 切换背景'
    $('.enable').setAttribute('aria-checked',prefs.enabled||testing)
    $('.simulate').setAttribute('aria-checked',testing)
    $('.scrub').hidden=!testing
    $('.amount').textContent=testing?(simulation===1?'满景 100%':percent+'%')+' · 不计入用量':'今日 '+percent+'% · 试满景'
    if(testing){
      $('.level').value=simulation*100
      const steps=milestones()
      const labels=tokenMax()>10_000_000?['起点','10万','100万','1000万','满景']:['起点','25%','50%','75%','满景']
      for(const item of panel.querySelectorAll('[data-preset]')){
        const i=+item.dataset.preset
        item.textContent=labels[i];item.title=number(Math.round(steps[i]*tokenMax()))+' Token'
        item.setAttribute('aria-pressed',simulation===steps[i])
      }
    }
    $('.play').setAttribute('aria-checked',prefs.playing)
    $('.test').disabled=!prefs.playing
    $('.strength').value=prefs.strength;$('.opacity').textContent=prefs.strength+'%'
    $('.coverage').value=prefs.coverage;$('.height').textContent=prefs.coverage+'%'
    for(const opt of panel.querySelectorAll('.option'))opt.setAttribute('aria-pressed',+opt.dataset.scene===prefs.scene)
    $('.usage').textContent=preview?'体验模式 · 不计入用量':stats.version?'今日 '+stats.tokens.toLocaleString()+' Token · '+stats.turns+' 轮':'正在连接 DSH…'
    sample?.set(prefs.scene,shownLevel(),prefs.playing,testing||preview)
    if(pulse)sample?.pulse(pulse)
  })
  const position=()=>{
    const r=btn.getBoundingClientRect()
    panel.style.left=clamp(r.right-panel.offsetWidth,6,innerWidth-panel.offsetWidth-8)+'px'
    panel.style.top=Math.max(8,Math.min(r.bottom+8,innerHeight-panel.offsetHeight-12))+'px'
  }
  btn.onclick=()=>{panel.togglePopover({source:btn});position()}
  panel.ontoggle=()=>{
    const open=panel.matches(':popover-open')
    btn.setAttribute('aria-expanded',open)
    sample?.close();sample=null
    if(open){
      position()
      for(const [i,thumb] of [...panel.querySelectorAll('.thumb')].entries()){
        if(thumb.dataset.ready)continue
        const context=thumb.getContext('2d')
        getImage(scenes[i][1]).then(img=>{
          context.save();context.scale(.11,.11)
          if(i===4){
            venue(context,img,1636)
            concert(context,.73,1,1,0,1636)
          }else{
            scenery(context,img,1636)
            if(i===2){nightSky(context,1636,1);galaxy(context,.6,1,1,0,1636)}
            if(i===1)tree(context,.83,1,1,0,1636)
          }
          context.restore();thumb.dataset.ready='true'
        }).catch(()=>{})
      }
      sample=landscape($('.live'))
      sample.set(prefs.scene,shownLevel(),prefs.playing,simulation!==null||preview)
    }
  }
  panel.onclick=e=>{
    const preset=e.target.closest('[data-preset]')
    if(preset)simulate(milestones()[+preset.dataset.preset])
    const option=e.target.closest('[data-scene]')
    if(option)update({scene:+option.dataset.scene,enabled:true})
  }
  $('.simulate').onclick=()=>{
    simulate(simulation===null?1:null)
    position()
  }
  $('.level').oninput=e=>simulate(+e.target.value/100)
  $('.enable').onclick=()=>{
    const enabled=simulation===null&&!prefs.enabled
    simulation=null
    update({enabled})
  }
  $('.play').onclick=()=>update({playing:!prefs.playing})
  $('.strength').oninput=e=>update({strength:+e.target.value,enabled:true})
  $('.coverage').oninput=e=>update({coverage:+e.target.value,enabled:true})
  $('.test').onclick=()=>broadcast('done')
  window.addEventListener('resize',position)
  return ()=>{closeGallery?.();window.removeEventListener('resize',position);off();sample?.close();panel.ontoggle=null;root.replaceChildren()}
}
function gallery(root,returnTo){
  const dialog=document.createElement('dialog')
  dialog.style.cssText='margin:0;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;padding:0;background:#0b1120;color:#eef5ff;border:0;overflow:hidden;font:14px "Microsoft YaHei UI",sans-serif'
  const wrap=document.createElement('div')
  dialog.append(wrap)
  const shell=wrap.attachShadow({mode:'open'})
  shell.innerHTML=`<style>
    *{box-sizing:border-box}
    #view,canvas{position:absolute;inset:0;width:100%;height:100%}
    #view{animation:fade .36s ease}
    @keyframes fade{from{opacity:0}}
    button,input{cursor:pointer;accent-color:#ffcf84}
    button{border:0;color:#d1dbea;background:transparent;font:inherit;padding:9px 13px;border-radius:24px}
    button:hover{background:#ffffff16}
    button[aria-pressed=true],#cheer{background:#ffdda4;color:#292332}
    nav,footer,#exit,#hide{border:1px solid #ffffff24;background:#101723cf;box-shadow:0 4px 18px #0002;backdrop-filter:blur(16px);border-radius:28px;display:flex;align-items:center;gap:3px;padding:5px;position:absolute;left:50%;transform:translateX(-50%);max-width:94vw;white-space:nowrap}
    nav{top:22px}footer{bottom:28px}
    #exit,#hide{left:auto;right:20px;top:22px;transform:none;width:44px;height:44px;justify-content:center;font-size:21px}
    #exit{top:53px}
    nav,#exit,footer,#hide{-webkit-app-region:no-drag}
    #hide{top:auto;bottom:28px}
    input{width:min(24vw,295px)}
    output{min-width:49px;text-align:center;color:#ffdea7}
    #hint{position:absolute;bottom:91px;text-align:center;width:100%;color:#cedbe9;pointer-events:none;text-shadow:0 1px 5px #000;font-size:13px}
    .clean nav,.clean footer,.clean #hint,.clean #exit{display:none}
    .clean #hide{opacity:.34}.clean #hide:hover{opacity:1}
    @media(max-width:825px){nav,footer{max-width:calc(100vw - 85px);left:10px;transform:none;overflow:auto}button{font-size:12px;padding:8px}#hide,#exit{right:10px}input{width:100px}}
    </style><main><div id="view"></div>
    <nav>${scenes.map(([name],i)=>'<button data-id="'+i+'">'+name+'</button>').join('')}</nav>
    <div id="hint"></div><footer><button id="start">起点</button><input id="growth" aria-label="模拟积累程度" type="range" min="0" max="100" value="100"><output>100%</output><button id="max">满景</button><button id="play"></button><button id="cheer">预览喝彩</button></footer>
    <button id="hide" aria-label="隐藏或显示控件" title="隐藏或显示控件">⛶</button>
    ${preview?'':'<button id="exit" aria-label="退出预览">×</button>'}</main>`
  root.append(dialog);dialog.showModal()
  const $=s=>shell.querySelector(s)
  focusScene($('#view'))
  const view=landscape($('#view'))
  let scene=prefs.scene,playing=prefs.playing
  function refresh(){
    const p=+$('#growth').value/100
    view.set(scene,p,playing,true)
    $('output').textContent=Math.round(p*100)+'%'
    $('#play').textContent=playing?'暂停':'播放'
    $('#hint').textContent=scenes[scene][3]
    for(const b of shell.querySelectorAll('[data-id]'))b.setAttribute('aria-pressed',+b.dataset.id===scene)
  }
  $('nav').onclick=e=>{if(e.target.dataset.id!==undefined){scene=+e.target.dataset.id;refresh()}}
  $('#growth').oninput=refresh
  $('#start').onclick=()=>{$('#growth').value=0;refresh()}
  $('#max').onclick=()=>{$('#growth').value=100;refresh()}
  $('#play').onclick=()=>{playing=!playing;refresh()}
  $('#cheer').onclick=()=>{playing=true;refresh();view.pulse('done')}
  $('#hide').onclick=()=>$('main').classList.toggle('clean')
  const close=()=>{
    view.close();dialog.remove()
    if(galleryHost===$('#view'))focusScene(null)
    returnTo?.focus()
  }
  if(!preview)$('#exit').onclick=()=>dialog.close()
  else dialog.oncancel=e=>{e.preventDefault();$('main').classList.remove('clean')}
  dialog.onclose=close;refresh()
  return close
}
