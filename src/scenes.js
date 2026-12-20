const scenes=[
  ['万家灯火','city',0,'河岸灯火相连，孔明灯徐徐升空'],
  ['流萤之树','canopy',0,'垂叶随风，落叶在溪面漾开涟漪'],
  ['银河漫游','tide',0,'细星汇成银河，星鲸游过湖面'],
  ['猫咪营火','camp',0,'十三只猫陆续到齐，靠近小黑猫试试'],
  ['巨蛋之夜','encore',0,'彩色荧光棒挥动，人浪沿看台传开']
]
const {sin,cos,PI,pow}=Math
const clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x))
const stage=()=>document.createElement('canvas')
function rng(seed) {
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
const colors=['#ffb055','#ff7848','#ffffa0','#71ff99','#b8edff','#aa8cff','#ff93f5','#ffffff']
const sprites=colors.map(color=>{
  const s=document.createElement('canvas')
  s.width=s.height=96
  const c=s.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48)
  for(const [p,a] of [[0,'ff'],[.08,'b2'],[.23,'66'],[.53,'22'],[1,'00']])g.addColorStop(p,color+a)
  c.fillStyle=g;c.fillRect(0,0,96,96)
  return s
})
function glow(c,x,y,r,k=0,a=1) {
  c.globalAlpha=clamp(a); c.drawImage(sprites[k],x-r,y-r,2*r,2*r);c.globalAlpha=1
}
function oval(c,x,y,rx,ry,fill,angle=0) {
  c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,2*PI);c.fill()
}
function line(c,x,y,X,Y,color,w) {
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
function path(c,d,fill,stroke,w=1) {
  const p=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
}
function ramp(c,x,y,X,Y,...tones) {
  const g=c.createLinearGradient(x,y,X,Y)
  tones.forEach((color,i)=>g.addColorStop(i/(tones.length-1),color))
  return g
}
function star(c,x,y,r,k,a) {
  glow(c,x,y,r*7,k,a*.75)
  c.globalAlpha=clamp(a)
  oval(c,x,y,r,r,'#fffce8')
  if(r>1.65){
    oval(c,x,y,r*.26,r*3.6,'#ffffffce');oval(c,x,y,r*2.8,r*.26,'#ffffffce')
  }
  c.globalAlpha=1
}

const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
// Keep both painted edges fixed to the margins. Only the empty middle expands.
// On portrait frames two overlapping edge crops meet through a soft dissolve.
function scenery(c,img,w){
  const iw=img.width*1000/img.height
  const draw=(x)=>c.drawImage(img,x,0,iw,1000)
  if(w>=iw){
    const side=iw*.36
    for(let d=0;d<2;d++)c.drawImage(img,d*img.width*.64,0,img.width*.36,img.height,d*(w-side),0,side,1000)
    c.drawImage(img,img.width*.36,0,img.width*.28,img.height,side-.5,0,w-2*side+1,1000)
  }else{
    const temp=stage();temp.width=c.canvas.width;temp.height=c.canvas.height
    const g=temp.getContext('2d');g.setTransform(c.getTransform())
    g.drawImage(img,w-iw,0,iw,1000)
    g.globalCompositeOperation='destination-in'
    g.fillStyle=ramp(g,w*.38,0,w*.62,0,'#0000','#000');g.fillRect(0,0,w,1000)
    draw(0);c.drawImage(temp,0,0,w,1000)
  }
}

// A low-resolution growth map follows the trunk or tiers. Never scale a character.
function gradientMap(c,w,level,kind){
  const map=stage();map.width=384;map.height=240
  const g=map.getContext('2d'),pixels=g.createImageData(384,240)
  for(let j=0,i=3;j<240;j++)for(let k=0;k<384;k++,i+=4){
    const x=k/384,y=j/240
    let start
    if(kind===1){
      const along=Math.hypot((x-.06),.54*(y-.68))
      start=.84*along+.025*sin(27*x+23*y)+.025*sin(64*x-25*y)+.018*cos(78*y)
      // Low shoots, lateral branches, upper canopy, last trailing vines.
      start+=.12*clamp((y-.1)*3)*clamp((x-.18)*5)
      start=Math.min(.895,start)
    }else{
      const depth=y+.23*(2*x-1)**2
      const tier=depth<.49?2:depth<.61?1:0
      start=tier*.30+.28*(1-Math.abs(2*x-1))+.036*sin(45*x+12*y)+.012*cos(120*x)
      start+=.055*sin(y*40+6*x)
    }
    pixels.data[i]=255*ease((level*1.19-start-.05)/.17)
  }
  g.putImageData(pixels,0,0)
  c.globalCompositeOperation='destination-in'
  c.drawImage(map,0,0,w,1000)
  c.globalCompositeOperation='source-over'
}
function plate(c,images,id,p,w){
  c.clearRect(0,0,w,1000)
  if(id===4)venue(c,images[0],w)
  else scenery(c,images[0],w)
  if(id===2){nightSky(c,w,p);return}
  if(id===4||id===1){
    const layer=stage();layer.width=c.canvas.width;layer.height=c.canvas.height
    const g=layer.getContext('2d');g.setTransform(c.getTransform())
    if(id===1){
      g.filter='brightness(137%) saturate(136%)'
      scenery(g,images[1],w);g.filter='none'
    }else{
      g.drawImage(c.canvas,0,0,w,1000)
      c.fillStyle=ramp(c,0,0,0,520,'#0a122012','#061021c2','#060d1bf1')
      c.fillRect(0,0,w,1000)
    }
    gradientMap(g,w,id===4?.19+.81*p:.11+.89*p,id)
    c.drawImage(layer,0,0,w,1000)
    if(id===4)balcony(c,w,p)
  }
  c.fillStyle='rgba(6,12,24,'+[.16,.11,0,.26,0][id]+')';c.fillRect(0,0,w,1000)
  if(id===0)windows(c,w,p)
}

function leaf(c,x,y,s,a,k){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
  path(c,'M0 0 Q.13 -.48 1 0 Q.35 .49 0 0',k)
  path(c,'M0 0 Q.13 -.48 1 0 Q.45 -.09 0 0','#071f294f')
  line(c,0,0,.74,-.018,'#dfffc559',.027)
  c.restore()
}

// A cluster of small leaflets catches the same breeze. Each leaflet turns on its own stem.
const leafCels=['#8ffb77','#52d87c','#c2ff84','#42c99a'].map((tone,i)=>{
  const a=stage();a.width=84;a.height=56
  const c=a.getContext('2d');c.translate(20,28);c.scale(1.5,1.5)
  glow(c,15,-2,21,3,.23)
  path(c,'M0 0 Q6 -11 29 -4 Q15 10 0 0',ramp(c,0,0,29,-4,'#146447',tone,'#deffad'))
  path(c,'M0 0 Q17 0 29 -4 Q14 10 0 0','#07493f67')
  path(c,'M0 0 Q16 .1 28 -4 M8 0 L11 -4 M14 -1 L17 2',null,'#e1ffa98a',.5)
  return a
})
const boughs=[
  [.053,82,151],[.116,234,222],[.19,160,310],[.23,164,211],[.34,84,146],
  [.425,62,181],[.522,35,111],[.622,33,206],[.674,9,283],[.758,8,123],
  [.918,34,175],[.968,26,286],[.037,325,154],[.138,287,248],[.865,15,101]
].map(([x,y,length],j)=>{
  const r=rng(703+37*j)
  return {x,y,length,start:((j*7+4)%15)/17,leaves:Array.from({length:Math.ceil(length/16)},(_,i)=>({
    f:(i+.4+r()*.45)/Math.ceil(length/16),angle:r()*.5+.39,s:.53+r()*.69,k:Math.floor(4*r())
  }))}
})
function breeze(c,t,p,b,w){
  const wind=t*1.38
  for(let j=0;j<boughs.length;j++){
    const {x,y,length,start,leaves}=boughs[j],open=ease((.21+1.03*p-start)/.31)
    if(!open)continue
    const phase=wind-x*7+.3*sin(j),L=length*(.45+.55*open)
    const dx=f=>L*f*(.19*sin(phase-f*1.96)+.045*cos(phase*1.81+f*3)+.16*b)
    const dy=f=>L*f*(.969+.024*cos(phase*2-1.2*f))
    c.save();c.translate(w*x,y)
    c.beginPath();c.moveTo(0,0)
    for(let i=1;i<=14;i++)c.lineTo(dx(i/14),dy(i/14))
    c.strokeStyle='rgba(110,210,124,'+.52*open+')';c.lineWidth=1.3;c.stroke()
    for(let i=0;i<leaves.length;i++){
      const {f,s,k,angle}=leaves[i],turn=phase-2*f+i*.81
      const scale=s*(.5+.5*open)*(1.12-.37*f)
      c.save();c.translate(dx(f),dy(f))
      c.rotate(PI/2+(i%2?1:-1)*angle+.34*sin(turn))
      c.scale(scale,scale*(.65+.31*sin(2*turn)))
      c.globalAlpha=open*(.73+.23*cos(turn))
      c.drawImage(leafCels[k],-13.33,-18.66,56,37.33);c.restore()
    }
    glow(c,dx(1),dy(1),34,3,open*(.31+.24*sin(phase)+.2*b))
    c.restore()
  }
}
const driftLeaves=(()=>{
  const r=rng(121)
  return Array.from({length:39},(_,i)=>({f:r(),speed:.081+r()*.068,x:.043+.18*r(),s:.48+.96*r(),h:30+r()*250,water:895+86*r(),phase:r()*6.28}))
})()
function leafFall(c,t,p,w){
  for(let i=0;i<9+30*p;i++){
    const {f,speed,x,s,h,water,phase}=driftLeaves[i]
    const q=(f+t*speed)%1,v=clamp(q/.81),a=phase+v*10
    const X=w*(i%3===0?1-x:x)+s*(42*sin(a)+16*cos(1.8*a)),Y=h+v*(water-h)
    c.save();c.translate(X,Y)
    const visible=ease(v*7)*ease((1-q)*6)
    if(v===1){
      const e=(q-.81)/.19
      for(let j=0;j<2;j++){
        const size=clamp(e*1.42-.34*j)
        if(!size)continue
        c.beginPath();c.ellipse(0,0,65*size,11*size,0,0,2*PI)
        c.lineWidth=1.6;c.strokeStyle='rgba(138,255,197,'+.56*(1-size)+')';c.stroke()
      }
    }
    glow(c,0,0,34*s,3,.32*visible)
    c.rotate((1-ease((v-.87)/.13))*(a*1.32+sin(2*a)))
    c.scale(s,s*(v===1?.35:.66+.32*cos(a*2.6)))
    c.globalAlpha=visible;c.drawImage(leafCels[i%4],-27,-19,56,38);c.restore()
  }
}
// Scale only ambient motion. Growth, cheers and the display refresh keep their own clocks.
const quietMotionRate=.5
function tree(c,elapsed,p,u,b,w){
  const t=elapsed*quietMotionRate
  const r=rng(9931)
  const buds=[[.056,49],[.19,106],[.097,271],[.182,339],[.152,430],[.058,624],[.22,223],[.305,275],[.393,180],[.516,211],[.606,82],[.753,114],[.866,58],[.966,93]]
  for(const [x,y] of buds){
    const maturity=ease((p+.18-.6*Math.hypot(x-.06,(y-680)/1300))/.42)
    glow(c,x*w,y,127,3,maturity*(.3+.115*sin(14*x+1.5*t)+.28*b))
  }
  breeze(c,t,p,b,w)
  leafFall(c,t,p,w)
  for(let i=0;i<14+84*p;i++){
    const x=(i%2?w:0)+(i%2?-1:1)*Math.pow(r(),1.4)*w*.31+sin(t*.81+i)*29
    const y=185+r()*623+sin(t*.84+i*3)*32
    const a=.54+.41*sin(t*1.78+i*3),s=.95+1.81*r()
    glow(c,x,y,s*11,3,a*.87);c.globalAlpha=a;oval(c,x,y,s,s,'#e8ffad');c.globalAlpha=1
  }
  if(b)for(let j=0;j<112;j++){
    const q=clamp(u*1.46-r()*.46),x=70+q*q*w*.64+sin(j*13+q*6)*r()*120,y=730*(1-q)**3+67+sin(j*5+q*7)*r()*91
    const s=1+r()*2,a=sin(PI*q)
    glow(c,x,y,s*10,3,a*.81)
    c.globalAlpha=a;leaf(c,x,y,s*4,j+6*q,'#b0f790');c.globalAlpha=1
  }
  for(let i=0;i<2+Math.floor(4*p);i++){
    const phase=i*17+t*.78,x=(i%2?w:0)+(i%2?-1:1)*(w*(.094+.036*sin(phase))+27*sin(phase*2.21)),y=524+131*sin(phase*1.36)+39*sin(phase*2.8)-124*b
    glow(c,x,y,58,3,.54)
    c.save();c.translate(x,y);c.rotate(.32*cos(phase*2.2))
    c.scale(i<2?1.21:.74,i<2?1.21:.74)
    for(const d of [-1,1]){
      const s=(.53+.44*cos(t*12+i))*d
      c.save();c.scale(s,1)
      path(c,'M0 1 Q6 -15 17 -14 Q19 -3 8 1 Q16 7 8 9 Q1 9 0 1','#c2ffc8')
      path(c,'M1 0 L14 -11 L5 -1 L9 5','#65d887')
      c.restore()
    }
    oval(c,0,0,1.35,5,'#fffbc4');c.restore()
  }
}
// Dust is generated once. A separate animated layer handles the moving lights.
let dustBand
function milkyWay(){
  if(dustBand)return dustBand
  const a=stage();a.width=660;a.height=380
  const g=a.getContext('2d'),img=g.createImageData(a.width,a.height),out=img.data
  const rand=rng(23453),values=Float32Array.from({length:65536},()=>rand())
  function noise(x,y){
    const X=Math.floor(x),Y=Math.floor(y),dx=ease(x-X),dy=ease(y-Y)
    const idx=(X+Y*256)&65535
    return (values[idx]*(1-dx)+values[(idx+1)&65535]*dx)*(1-dy)+(values[(idx+256)&65535]*(1-dx)+values[(idx+257)&65535]*dx)*dy
  }
  for(let j=0,idx=0;j<a.height;j++)for(let i=0;i<a.width;i++,idx+=4){
    const x=i/a.width,y=j/a.height,X=x*13,Y=y*7
    const cloud=noise(X,Y)*.52+noise(X*2.6,Y*2.6)*.25+noise(X*6,Y*6)*.13+noise(X*16,Y*16)*.07+rand()*.03
    const d=y-.785+.802*x-.086*(cloud-.5)-.019*sin(14*x)
    const density=Math.exp(-((d/(.097+.068*cloud))**2))
    const gap=1-.89*Math.exp(-(((d+.016*sin(22*x)+.083*(noise(X*3,Y*3)-.5))/.026)**2))
    const k=clamp((cloud-.16)*1.84)
    const v=density*k*k*gap
    out[idx]=v*(76+72*noise(X,Y+19))
    out[idx+1]=v*(115+60*noise(X+83,Y))
    out[idx+2]=v*(198+48*noise(X+27,Y))
    out[idx+3]=255
  }
  g.putImageData(img,0,0);dustBand=a
  return a
}
function nightSky(c,w,p){
  const r=rng(1553)
  c.save()
  const skyAlpha=(x,y)=>{
    const trees=ease((y-184)/284)*ease((Math.min(.26*w,332)-x)/Math.min(.17*w,210))
    const ridge=735-25*sin(8*x/w)-11*sin(23*x/w)
    return (1-trees)*ease((ridge-y)/180)
  }
  const dust=stage();dust.width=660;dust.height=380
  const g=dust.getContext('2d')
  g.drawImage(milkyWay(),0,0)
  g.globalCompositeOperation='destination-in'
  g.fillStyle=ramp(g,0,171,0,272,'#000','#000b','#0000');g.fillRect(0,0,660,380)
  g.fillStyle=ramp(g,29,0,152,0,'#0000','#0009','#000');g.fillRect(0,0,660,380)
  c.globalCompositeOperation='screen';c.globalAlpha=.13+.75*p
  c.drawImage(dust,0,0,w,1000)
  c.globalCompositeOperation='source-over';c.globalAlpha=1
  for(let i=0;i<380+p*1540;i++){
    const f=r(),x=f*w,y=790-f*817+21*sin(15*f)+(r()+r()-1)*169
    glow(c,x,y,19+r()*96,i%3?4:5,(.009+.015*p)*skyAlpha(x,y))
  }
  const random=rng(6291)
  for(let i=0;i<970+24000*p;i++){
    const f=random(),x=f*w,spread=62+82*sin(12*f)**2
    const y=i<3000?random()*727:784-f*805+22*sin(15*f)+(random()+random()+random()-1.5)*spread*(1+1.8*random())
    const s=.51+random()**7*1.55
    c.globalAlpha=(.21+random()*.74)*(i<3000?.95:.75)*skyAlpha(x,y)
    c.fillStyle=['#9fbfff','#fff1ce','#afdcff','#b6c6ff'][i%4];c.fillRect(x,y,s,s)
  }
  c.restore()
}
function starWhale(c,t,p,b,w){
  const z=t*1.42,scale=Math.min(1,w/1480)*(.71+.29*p)
  const x=w-(166+38*sin(.66*z))*scale,y=209+38*sin(z*.77)+13*cos(z*1.31)-63*b
  // The pinpoints along the spine lead the flukes by half a beat.
  const tail=28*sin(z*1.4),fin=16*cos(z*1.4-.9)
  const pts=[[-108,2],[-93,-24],[-61,-40],[-19,-39],[24,-26],[64,-11+tail*.31],[87,-17+tail*.71],[107,-49+tail],[114,-22+tail],[102,-4+tail],[125,18+tail],[97,14+tail],[84,-1+tail*.65],[52,11+tail*.29],[14,32],[-41,40],[-85,28],[-108,2]]
  c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(.12*sin(z-1.5))
  c.beginPath();for(const [X,Y] of pts)c.lineTo(X,Y);c.closePath()
  c.fillStyle=ramp(c,0,-47,0,40,'#75c8ff38','#558dff0e','#a5eaff44')
  c.strokeStyle='#a7defdbb';c.lineWidth=1.25;c.fill();c.stroke()
  path(c,'M-32 19 Q-14 '+(61+fin)+' 26 '+(62+fin)+' L6 32 L-32 19','#81cfff2b','#abddffab',1.4)
  path(c,'M-106 8 Q-88 19 -72 10 M-91 25 Q-68 37 -43 32',null,'#b9e8ffc2',1.15)
  for(const [i,[X,Y]] of pts.entries())if(i<pts.length-1)star(c,X,Y,1.7+.56*sin(i+z*1.75),4,.84)
  star(c,-63,-2,2.85,4,1)
  glow(c,-27,-4,102,4,.12)
  const r=rng(540)
  for(let j=0;j<12+28*p;j++){
    const q=(r()+t*.31)%1
    star(c,111+112*q,tail*(1-q)+sin(11*q+j)*(10+q*24),.5+r(),j%2?4:5,sin(PI*q)*.7)
  }
  c.restore()
}
function shootingStar(c,x,y,f,s){
  if(f<=0||f>=1)return
  const a=sin(PI*f),X=x-365*f*s,Y=y+190*f*s
  c.save();c.translate(X,Y);c.rotate(-.48);c.scale(s,s)
  const fade=ramp(c,0,0,186,0,'#f1ffff','#a7dbff91','#7ca2ff26','#718aff00')
  c.globalAlpha=a;c.fillStyle=fade
  c.beginPath();c.moveTo(0,-1.68);c.lineTo(186,0);c.lineTo(0,1.68);c.fill()
  for(let j=0;j<12;j++)oval(c,12+j*9,4*sin(j*2+f*7),.68,.68,'#bacfff9d')
  star(c,0,0,2.4,4,a);c.restore()
}
function galaxy(c,elapsed,p,u,b,w){
  const t=elapsed*quietMotionRate
  const r=rng(150)
  const ripples=rng(802)
  for(let j=0;j<4+24*p;j++){
    const x=w*(.82+.119*ripples()),y=865-6*ripples()
    glow(c,x,y,9,0,.53)
    for(let k=0;k<7;k++){
      const H=875+38*ripples()+2*sin(t*1.6+j+k)
      line(c,x-3+ripples()*4,H,x+ripples()*5,H,'#ffbe7452',1)
    }
  }
  for(let i=0;i<62+165*p;i++){
    const x=w*r(),y=r()*699
    if(x<w*.14&&y>246)continue
    star(c,x,y,.5+r()**3*1.68,i%2?4:5,.56+.4*sin(i+t*1.96))
  }
  const sets=[[[.033,166],[.056,174],[.078,199],[.1,193],[.124,176],[.155,209],[.128,241],[.10,193]],
    [[.947,595],[.924,543],[.89,566],[.854,503],[.832,524]]]
  sets.forEach((set,i)=>{
    const q=clamp(p*2+.19-i)*(set.length-1)
    for(let j=0;j<q;j++){
      const [x,y]=set[j],[X,Y]=set[j+1],f=clamp(q-j)
      line(c,x*w,y,(x+(X-x)*f)*w,y+(Y-y)*f,'#acd4ff65',1.15)
      star(c,x*w,y,2.28,4,.9);if(f===1)star(c,X*w,Y,2.1,4,.92)
    }
    if(q>=1){
      const m=(t*.86)%(q),j=Math.floor(m),[x,y]=set[j],[X,Y]=set[j+1]
      star(c,w*(x+(X-x)*(m-j)),y+(Y-y)*(m-j),3.35,4,sin(m/q*PI))
    }
  })
  starWhale(c,t,p,b,w)
  for(let i=0;i<2+Math.floor(2*p);i++){
    const period=7.8+i*.45
    const time=t+.37+i*2.31
    const f=(time%period)/(1.62+i*.09),pass=Math.floor(time/period)
    const x=[.31,.99,.39,1.07][i]*w
    shootingStar(c,x,70+(pass*91+i*137)%332,f,.79+.16*cos(pass+i))
  }
  if(b)for(let i=0;i<10;i++)shootingStar(c,(.19+((i*7+5)%13)/14)*w,32+(i*151+31)%410,(u-i*.056)*2.4,1)
}
function windows(c,w,p){
  const r=rng(8412)
  for(const d of [1,-1]){
    const rows=d===1?[[8,478,3,34,61],[6,660,3,33,85],[174,708,2,20,43],[271,748,3,15,40],[333,769,4,13,27],[389,788,5,10,20]]:[[21,640,3,34,76],[176,759,2,16,29],[244,778,3,12,23],[315,791,5,11,19]]
    c.save();c.translate(d===1?0:w,0);c.scale(d,1)
    for(const [x,y,n,s,H] of rows)for(let j=0;j<n;j++){
      const a=ease((p-r()*.89)/.11),X=x+j*s,Y=y+j*s*(y<700?.24:.09)
      if(X>w*.45||a<=0)continue
      glow(c,X+s*.35,Y+H/2,H*1.75,0,a*.54)
      c.globalAlpha=.83*a
      c.fillStyle=ramp(c,X,Y,X,Y+H,'#994520','#ffd183','#e68033')
      c.fillRect(X,Y,s*.65,H)
      for(let k=1;k<4;k++)line(c,X+s*.16*k,Y,X+s*.16*k,Y+H,'#2e1513',s*.047)
      for(let k=1;k<=6;k++)line(c,X,Y+k*H/7,X+.65*s,Y+k*H/7,'#371d17',s*.043)
      c.globalAlpha=1
    }
    const a=rng(1234+d)
    for(let i=0;i<95*p;i++){
      const x=150+a()*Math.min(w*.39,570),y=839-34*x/600-24*a(),s=1+2*a()
      glow(c,x,y,7*s,0,.6);oval(c,x,y,s*.77,s,'#ffdc87')
      for(let j=1;j<10;j++){
        const Y=846+8200/x+a()*15000/x
        line(c,x-4+a()*5,Y,x+a()*5,Y,'#ffc46748',1)
      }
    }
    c.restore()
  }
}
// Cache the gradients, strokes and bloom. Each moving lantern costs a single blit.
const lanterns=[2,.5].map(scale=>{
    const a=stage();a.width=a.height=192*scale
    const c=a.getContext('2d')
    c.scale(scale,scale);c.translate(96,96)
    glow(c,0,0,96,1,.48);glow(c,0,5,48,0,.74)
    path(c,'M-13 14 L-20 -17 Q-19 -28 0 -26 Q20 -27 20 -18 L13 14 Q1 23 -13 14',ramp(c,0,-26,0,19,'#d44622','#ff9431','#ffe18c','#fff8bc'),'#ffa04b',1)
    path(c,'M-13 14 L-19 -17 L-10 -14 L-6 17','#a72c214d')
    path(c,'M-11 -23 L-9 -18 L-5 10 L-6 -19','#ffdc8366')
    oval(c,0,16,12,3.3,'#ac4226');oval(c,0,15,8,2.4,'#ffe4a1')
    glow(c,0,10,19,2,.81)
    return a
})
function city(c,t,p,u,b,w){
  const r=rng(400)
  for(let i=0;i<3+Math.floor(82*p);i++){
    const big=i%9===0,x=(i%2?w:0)+(i%2?-1:1)*w*(.044+Math.pow(r(),1.6)*(big?.107:.47))+sin(i+t*.32)*12
    const f=(r()+t*(.009+r()*.012))%1,y=813-f*830-57*b
    const s=(big?.64+.56*r():.09+.35*r())*clamp(Math.min(f*8,10-10*f))
    if(!s)continue
    c.save();c.translate(x,y);c.rotate(.14*sin(i+t*.7));c.scale(s,s)
    const sprite=lanterns[big?0:1]
    c.drawImage(sprite,-96,-96,192,192)
    c.restore()
  }
  if(b)for(let i=0;i<4;i++){
    const f=clamp((u-.135*i)*1.85),x=(i%2?.89:.11)*w,y=231+(i*132)%340
    if(!f||f===1)continue
    const sparks=rng(2741+i)
    for(let j=0;j<66;j++){
      const a=2*PI*j/66,v=(1-(1-f)**3)*(64+sparks()*66)
      const X=x+v*cos(a),Y=y+v*sin(a)+61*f*f
      c.globalAlpha=sin(PI*f)
      line(c,X,Y,X-14*cos(a),Y-14*sin(a)-9*f,i%2?'#ffd184aa':'#ff9966bb',1.6)
      star(c,X,Y,1.42,0,sin(PI*f))
    }
  }
}

// Palette groups retain a dominant colour but neighbours can carry different sticks.
const fanColors=['#58dcff','#ac91ff','#ff76bc','#5cf5c5','#ffbf65','#738bff']
const fanIndex=(id,f,row)=>((id*37%11<6?Math.floor(f*9)+row*2:Math.floor(id*2.618)+row)+12)%6
const fanLights=fanColors.map(tone=>{
  const a=stage();a.width=a.height=96
  const g=a.getContext('2d'),fade=g.createRadialGradient(48,48,0,48,48,48)
  for(const [f,opacity] of [[0,'ee'],[.17,'98'],[.46,'42'],[1,'00']])fade.addColorStop(f,tone+opacity)
  g.fillStyle=fade;g.fillRect(0,0,96,96)
  return a
})
function light(c,x,y,r,k,a){
  c.globalAlpha=clamp(a);c.drawImage(fanLights[k],x-r,y-r,r*2,r*2);c.globalAlpha=1
}
// Convert the baked amber crowd into a neutral luminance layer, then light each section.
const venueCache=new WeakMap()
function venue(g,original,w){
  let a=venueCache.get(original)
  if(!a){
    a=stage();a.width=original.width;a.height=original.height
    const c=a.getContext('2d')
    c.filter='grayscale(1) brightness(178%) contrast(108%)'
    c.drawImage(original,0,0);c.filter='none'
    c.globalCompositeOperation='multiply'
    const tint=c.createLinearGradient(0,0,a.width,0)
    for(const [x,k] of [[0,0],[.066,0],[.13,1],[.18,2],[.24,2],[.33,4],[.45,3],[.55,0],[.65,1],[.77,5],[.84,3],[.91,4],[.94,2],[1,1]])tint.addColorStop(x,fanColors[k])
    c.fillStyle=tint;c.fillRect(0,0,a.width,a.height)
    c.globalCompositeOperation='source-over'
    // The nearest two penlights are replaced with moving illuminated tubes below.
    for(const [x,y,rx,ry] of [[128,590,67,102],[1670,607,76,107]]){
      c.save();c.translate(x,y);c.scale(rx,ry)
      const dark=c.createRadialGradient(0,0,.55,0,0,1)
      dark.addColorStop(0,'#040816');dark.addColorStop(1,'#03061700')
      c.fillStyle=dark;c.fillRect(-1,-1,2,2);c.restore()
    }
    venueCache.set(original,a)
  }
  scenery(g,a,w)
}
const seats=(()=>{
  const r=rng(11079)
  return Array.from({length:1630},(_,i)=>{
    const f=r(),d=(2*f-1)**2,level=i%5
    const y=level===0?424-204*d+r()*48:level===1?535-157*d+42*r():644-97*d+r()*144
    const start=.34*(level===0?2:level===1?1:0)+.23*(1-Math.sqrt(d))+r()*.16
    return {f,y,start,speed:1.25+r(),s:.6+1.6*r()**2,k:fanIndex(i,f,level)}
  })
})()
const litSeats=fanColors.map((tone,k)=>{
  const a=stage();a.width=a.height=48
  const g=a.getContext('2d')
  light(g,24,24,24,k,.95)
  oval(g,24,24,4.8,9,tone)
  oval(g,24,23,1.9,7,'#ffffffd0')
  return a
})
// Shared textured tubes, painted once. Rotation pivots about the grip at the bottom.
const tubes=fanColors.map((tone,k)=>{
  const a=stage();a.width=108;a.height=194
  const g=a.getContext('2d')
  g.translate(54,151)
  for(let i=0;i<5;i++)light(g,0,-18-i*20,53,k,.42)
  g.lineCap='round'
  line(g,0,-4,0,-96,tone,21)
  line(g,0,-5,0,-95,ramp(g,-10,0,10,0,tone,'#ffffffce',tone,'#ffffffa6',tone),17)
  oval(g,0,-96,9,3,'#ffffffb0')
  line(g,0,-2,0,26,'#101429',23)
  line(g,-8,1,-8,17,tone+'73',2)
  return a
})
const smallTubes=tubes.map(img=>{
  const a=stage();a.width=32;a.height=58
  a.getContext('2d').drawImage(img,0,0,32,58)
  return a
})
const fans=(()=>{
  const r=rng(503)
  return Array.from({length:182},(_,i)=>{
    const f=r(),d=Math.abs(f-.5)*2,depth=r()
    return {f,y:765-69*d*d+98*depth,phase:r()*6.28,k:fanIndex(i,f,1),s:(.11+.32*d*d)*(.44+depth*.75),at:r()*.93}
  }).sort((a,b)=>a.y-b.y)
})()
function waveStick(c,x,y,s,a,k,opacity){
  c.save();c.globalAlpha=clamp(opacity);c.translate(x,y);c.rotate(a);c.scale(s,s)
  c.drawImage((s<.42?smallTubes:tubes)[k],-54,-151,108,194);c.restore()
}
// Paint most far-away bulbs just once per growth step. The wave relights them in sequence.
function balcony(c,w,p){
  c.save();c.globalCompositeOperation='lighter'
  for(let i=0;i<seats.length;i++){
    if(i%4===0)continue
    const seat=seats[i],a=ease((.2+1.04*p-seat.start)/.16)
    if(!a)continue
    const R=seat.s*5
    c.globalAlpha=(.53+.27*sin(i*4))*a
    c.drawImage(litSeats[seat.k],w*seat.f-R,seat.y-R,2*R,2*R)
  }
  c.restore()
}
function concert(c,t,p,u,b,w){
  const r=rng(11079),beat=t*2.48
  const sweep=(t*.132+.19)%1.46-.23
  const swell=f=>.74*Math.exp(-(((f-sweep)*8)**2))+b*Math.exp(-(((f-u*1.48+.24)*7)**2))
  c.save()
  c.globalCompositeOperation='lighter'
  for(const d of [-1,1]){
    for(let j=0;j<3;j++){
      const x=d===1?115:w-115,y=-28,X=x+d*w*(.25+.218*sin(t*.61+j*.64)+.18*b),Y=810
      const k=(d===1?[0,1,5]:[2,1,3])[j],tone=fanColors[k]
      c.globalAlpha=.095+.11*p+.13*b
      c.fillStyle=ramp(c,x,y,X,Y,tone,tone+'72',tone+'00')
      c.beginPath();c.moveTo(x,y);c.lineTo(X-92,Y);c.lineTo(X+92,Y);c.fill()
      light(c,x,y,165,k,.19+.24*p+.24*b)
    }
  }
  for(let i=0;i<seats.length;i++){
    const seat=seats[i]
    if(i%4&&Math.abs(seat.f-sweep)>.15&&(!b||Math.abs(seat.f-u*1.48+.24)>.17))continue
    const wave=swell(seat.f),on=ease((.2+1.04*p-seat.start)/.16)
    if(on<.035)continue
    const a=.63+.33*sin(i+t*seat.speed),s=seat.s+wave
    const X=w*seat.f+sin(i+beat)*s*1.69,Y=seat.y-22*wave,R=s*5
    c.globalAlpha=clamp((i%4?wave:a+wave)*on)
    c.drawImage(litSeats[seat.k],X-R,Y-R,2*R,2*R)
  }
  // Coloured washes travel along the curved stands and reflect off the apron.
  for(let i=0;i<16;i++){
    const f=(i+.5)/16,wave=swell(f)
    light(c,w*f,640-134*(2*f-1)**2-58*wave,162,i%6,(.03+.17*p+.24*wave))
    c.save();c.translate(w*f,980);c.scale(1,.34)
    light(c,0,0,159,i%6,.065+.13*p+.22*wave);c.restore()
  }
  c.restore()
  for(const fan of fans){
    const a=ease((.24+.88*p-fan.at)/.15)
    if(!a)continue
    const wave=swell(fan.f),s=fan.s*(1+.23*wave)
    const swing=beat-5.1*fan.f+.43*fan.phase
    waveStick(c,fan.f*w,fan.y-37*wave+6*sin(swing*2),s,.5*sin(swing)+.18*cos(fan.phase),fan.k,.89*a)
  }
  const scale=Math.min(1,w/1390)
  for(let i=0;i<10;i++){
    const right=i%2,rank=i>>1,edge=[121,37,217,302,371][rank]*scale
    if(edge>w*.28)continue
    const f=right?1-edge/w:edge/w,wave=swell(f)
    const rise=[722,824,807,839,783][rank]+(right?12:0)
    const k=[0,2,1,3,3,4,2,5,4,0][i]
    const size=[.99,.63,.54,.38,.32][rank]*scale
    const angle=(right?-1:1)*(.18+.42*sin(beat+1.7*i)+.065*cos(t*3+i))
    waveStick(c,f*w,rise-40*wave+9*sin(beat+i),size,angle,k,clamp(.65+p*.37+wave*.24))
  }
  if(b)for(let i=0;i<160;i++){
    const x=(i%2?w:0)+(i%2?-1:1)*w*(r()*.4*u+.02),y=916-u*(1640+r()*1190)+2080*u*u
    c.globalAlpha=b;line(c,x,y,x+8*sin(i+t*6),y+12*cos(i+t*5),fanColors[i%6],2.8)
  }
  c.globalAlpha=1
}
