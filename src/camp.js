// Transparent original cels. Coordinates include a small bleed for whiskers.
const poses=[[41,1,277,326],[386,111,335,212],[795,22,357,300],[1237,1,244,328],[21,348,350,306],[445,339,239,319],[795,420,319,222],[1185,347,324,306],[39,666,272,346],[382,737,384,260],[812,676,328,337],[1220,674,294,333]]
const pounce=[[84,75,317,330],[481,118,379,282],[925,141,379,260],[1333,33,406,353],[18,513,460,288],[512,529,402,301],[969,494,336,357],[1406,525,329,327]]
const litCels=new WeakMap()
function litCat(sheet,box,fromRight){
  if(!litCels.has(box))litCels.set(box,[])
  const pair=litCels.get(box),key=fromRight?1:0
  if(!pair[key]){
    const a=stage()
    a.width=box[2];a.height=box[3]
    const g=a.getContext('2d')
    g.drawImage(sheet,...box,0,0,a.width,a.height)
    g.globalCompositeOperation='source-atop'
    g.fillStyle=ramp(g,key?a.width:0,0,key?0:a.width,a.height*.58,'#ffc26e64','#c974260b','#3a284b4d','#1a18388c')
    g.fillRect(0,0,a.width,a.height)
    pair[key]=a
  }
  return pair[key]
}
function kitten(c,sheet,box,x,y,size,dir,lift=0,light=1){
  const [,,sw,sh]=box,s=size/330
  c.save();c.translate(x,y);c.scale(1,.24)
  glowShadow(c,sw*s*.89,light)
  c.restore()
  oval(c,x,y-2,sw*s*.34,4*s*3,'#120d1390')
  c.save();c.translate(x,y-lift);c.scale(dir*s,s)
  c.drawImage(litCat(sheet,box,dir*light>0),-sw/2,-sh,sw,sh)
  c.restore()
}
function glowShadow(c,width,light){
  const g=c.createRadialGradient(0,0,0,0,0,width)
  g.addColorStop(0,'#090919e0');g.addColorStop(1,'#09081900')
  oval(c,-width*.08*light,0,width,width,g)
}
function camp(c,t,p,u,b,w,[,sheet,hero,logs],mouse){
  const tight=mouse.chat||w<1240
  const side=Math.min(1,w/1490),x=w-(tight?149:348)*side,y=tight?761:799
  const power=.4+.8*p+.21*b
  glow(c,x,y-60,side*(145+150*p),1,.27+.07*sin(t*4))
  c.save();c.translate(x,y);c.scale(side,side*.28)
  glow(c,0,0,380,0,.63);c.restore()
  // Leave the middle clear while typing. In the gallery the group wraps the fire.
  const friends=tight?[
    [11,-75,946,122,1],[0,70,711,102,1],[1,194,670,84,1],[5,-253,733,96,1],
    [7,216,976,111,1],[3,-47,673,85,1],[6,-217,941,124,1],[8,227,758,78,-1],
    [9,86,969,105,1],[10,-246,838,77,1],[4,-157,482,92,-1],[2,-49,818,77,-1]
  ]:[
    [11,-146,883,152,1],[0,144,710,113,1],[1,261,680,97,1],[5,-493,768,126,1],
    [7,348,908,130,1],[3,-215,691,94,1],[6,-344,953,156,1],[8,-63,782,109,-1],
    [9,182,969,133,1],[10,-542,906,122,1],[4,417,722,101,-1],[2,-644,789,103,1]
  ]
  const drawCat=([k,X,Y,s,d])=>{
    const xx=(X<0?w:0)+X*side
    const lift=k===2?49*sin(PI*clamp((u-.24)*2.35)):0
    kitten(c,sheet,poses[k],xx,Y,s*side,d,lift,xx<x?1:-1)
  }
  // The bonfire sits on the ground at y: cats behind it stay behind, cats in front
  // cover the log pile and stones instead of being clipped by them.
  let fireDrawn=false
  const drawFire=()=>{
    c.save();c.translate(x,y)
    const scale=side*(tight?.83:1.24)
    c.scale(scale,scale)
    oval(c,0,17,105,16,'#1e101898')
    c.drawImage(logs,-100,-68,200,100)
    c.translate(0,-21)
    c.scale(.78+.2*power,power)
    c.globalCompositeOperation='lighter'
    glow(c,0,-47,126,0,.76)
    for(let i=0;i<10;i++) {
      const X=43*cos(i*7.13),H=(133-Math.abs(X)*1.6)*(1+.14*sin(7*t+i*3))
      const wind=14*sin(t*4+i)+6*sin(9*t),w=19+sin(i)*6
      c.save();c.translate(X,-10+8*cos(i));c.scale(w,-H)
      c.beginPath();c.moveTo(-1,0)
      c.bezierCurveTo(-1.6,.34,.33,.53,wind/w,1)
      c.bezierCurveTo(wind/w-.36,.52,1.44,.32,1,0)
      c.quadraticCurveTo(0,-.16,-1,0)
      c.fillStyle=ramp(c,0,0,0,1,'#ffba3ebd','#ff7b246c','#ff380950');c.fill()
      c.restore()
    }
    c.globalCompositeOperation='source-over'
    const r=rng(51)
    for(let i=0;i<9+67*p+65*b;i++){
      const q=(r()+t*(.29+r()*.29))%1,X=(r()-.5)*(72+96*p+130*b)+22*sin(i+q*4),Y=-q*(90+156*r()+76*b)
      glow(c,X,Y,10,0,1-q);line(c,X,Y,X+2,Y-5,'rgba(255,209,85,'+(1-q)+')',2)
    }
    c.restore()
    fireDrawn=true
  }
  for(const [k,X,Y,s,d] of friends.slice(0,1+Math.floor(p*11.001)).sort((a,b)=>a[2]-b[2])){
    if(!fireDrawn&&Y>y)drawFire()
    drawCat([k,X,Y,s,d])
  }
  if(!fireDrawn)drawFire()
  // Alternate the landing point. Feet remain planted after each pounce.
  const auto=(t+3)%18
  if(t-mouse.last>1.85&&(u<.05||t-mouse.at<.12||auto<.12))mouse.last=t
  const f=(t-mouse.last)/1.46
  if(f>1&&mouse.last>=0){mouse.facing*=-1;mouse.last=-5}
  const dir=mouse.facing
  const frame=f<.12?0:f<.24?1:f<.36?2:f<.47?3:f<.6?4:f<.7?5:f<.78?2:f<.87?6:f<1?7:0
  const jump=f>=1?0:clamp((f-.32)/.36),flight=4*jump*(1-jump)
  const span=tight?102:153,start=tight?77:98
  const xx=(start+span*(dir===1?jump:1-jump))*side
  const feet=tight?876:867
  glow(c,xx,feet-48,117*side,0,.49)
  kitten(c,hero,pounce[frame],xx,feet,(tight?114:140)*side,dir,flight*75)
  const z=ease(1-(t-mouse.at)/1.35)
  const flyX=(start+span/2+dir*(49+sin(t*1.48)*32+57*flight))*side
  const flyY=feet-115-25*sin(t*1.9)-64*flight
  const X=flyX+(mouse.x-flyX)*z,Y=flyY+(mouse.y-flyY)*z
  glow(c,X,Y,23,2,.95);oval(c,X,Y,3.1,3.1,'#fff7ad')
}
