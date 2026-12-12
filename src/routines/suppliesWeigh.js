// Keep the old 10 kg enamel scale and its housing, but separate the pointer
// from the painted dial. Zero is directly above the spindle. The clockwise
// displacement is the weight of what is actually laid on the pan.
import { M, PI, TAU, sin, cos, rng } from '../math.js'
import { card, panel, skin } from '../brands/print.js'
import { ledgerPatch } from './suppliesLedger.js'

const dial=card('routine/scale','双江牌台秤',252,252,(g,W,H)=>{
  g.translate(W/2,H/2)
  const arc=(r,col)=>{
    g.beginPath();g.arc(0,0,r,0,TAU);g.fillStyle=col;g.fill()
  }
  arc(125,'#645847');arc(121,'#eae0bb');arc(118,'#342b24');arc(117,'#e1d5ad')
  const dark='#3b3429',red='#9a3021'
  const print=(str,size,x,y,width,color)=>{
    g.textBaseline='middle';g.textAlign='center'
    g.font='bold '+size+'px "Noto Serif CJK SC",serif'
    g.fillStyle=color;g.fillText(str,x,y,width)
  }
  for(let j=0;j<100;j++){
    const angle=j*TAU/100
    g.save();g.rotate(angle)
    g.fillStyle=j%10===0?red:dark
    const weight=j%10===0?2.2:j%5?.88:1.45
    g.fillRect(-weight*.5,-114,weight,j%10===0?15:j%5?5:11)
    g.restore()
    if(j%10===0)print(String(j/10),22,83*sin(angle),-83*cos(angle),17,j?dark:red)
  }
  print('双江牌',18,0,-36,73,red)
  print('10公斤',13,0,37,62,dark)
  print('重庆衡器厂',10,0,54,78,dark)
  const r=rng(50069)
  for(let j=0;j<432;j++){
    const a=r(0,TAU),d=r(24,122)
    g.fillStyle=j%3?'#7942232c':'#fff8da82'
    g.fillRect(sin(a)*d,cos(a)*d,r(.4,1.6),r(.29,1.43))
  }
  const shade=g.createRadialGradient(2,4,68,0,0,120)
  shade.addColorStop(0,'#af6d1400');shade.addColorStop(.84,'#835e210d');shade.addColorStop(1,'#53371545')
  arc(121,shade)
},0x315757)

export function scaleFace(q){
  // Between the original dial mount and the deep rolled steel bezel.
  panel(q,dial,0,.174,-.11064,.293,.293,.988)
  q.bar([0,.174,-.1107],[0,.174,-.1129],.011,M.metal,0x514734,10,.009,1)
  q.bar([0,.174,-.1129],[0,.174,-.1168],.006,M.metal,0xa58b5f,10,.005,1)
  q.panel(0,.174,-.1171,.0078,.0013,M.plain,0x5e4632)
}
function pointer(q,grams){
  const t=TAU*grams/10000
  const pt=(x,y,z=-.11324)=>[x*cos(t)+y*sin(t),.174+y*cos(t)-x*sin(t),z]
  q.face(pt(-.0039,-.038),pt(.0039,-.038),pt(.003,.007),pt(-.003,.007),M.metal,0x853225)
  q.face(pt(-.003,.007),pt(.003,.007),pt(.00071,.132),pt(-.00071,.132),M.plain,0xac2920)
  q.face(pt(.00062,.009,-.1136),pt(.00242,.009,-.1136),pt(.00059,.121,-.1136),pt(.00031,.121,-.1136),M.plain,0xd46c42)
}

// A turned-down cloth protects the scale between trading days. A slightly
// gathered middle rests inside the dish. Pleats start where it goes over
// the metal rim and reach different lengths as the hem drops free.
function dustCloth(pan,index){
  const n=34,a=index*.023
  const rings=[[.092,.001],[.142,.015],[.181,.043],[.213,.056],[.218,.051],
    [.221,.021],[.224,-.058],[.225,-.064],[.224,-.068],[.224,-.077]]
  const point=(j,k)=>{
    const [radius,h]=rings[k],t=TAU*j/n
    const free=k>4?(k-4)/5:0
    const fold=sin(9*t+a)+.5*cos(17*t-a)+.42*sin(15*t-.22)
    const r=radius+(.014*fold+.013)*free+.002*cos(4*t)
    const height=h+.043*free*cos(t+a)+.015*free*cos(5*t-a)+.005*free*fold
    return [r*sin(t),height,-r*cos(t)]
  }
  for(let j=0;j<n;j++){
    const hub=[0,.005,0],a=point(j,0),b=point(j+1,0)
    pan.face(hub,a,b,b,M.cloth,0x8f9a88,.74)
    for(let k=1;k<rings.length;k++){
      const col=k===7?0xe3d1a7:k===9?0x62765c:0x768e7d
      const light=(k===3?1.11:k<3?.83:.934)+(k>3?.142:.049)*sin(j*2.03)
      pan.face(point(j,k-1),point(j,k),point(j+1,k),point(j+1,k-1),M.cloth,col,light)
    }
  }
}

// The central 2 mm boss is proud of the bottom of the pan. A thick doubled
// sheet rests on it, then falls onto the spun aluminium at either side.
function wrapping(pan,angle){
  const q=pan.child(0,0,0,angle)
  const n=17,center=[0,.00233,0]
  const point=(j,k)=>{
    const i=j%n,t=TAU*i/n
    const corner=Math.cos(4*t+.31)
    const r=[.102,.113,.141,.15][k]+(k===0?0:.0041*sin(i*3.33))-(k>1?.005*corner:0)
    const height=[.00233,.00151,.027,.038][k]+(k>1?.011*cos(t*3-.15)+.007*sin(i*5):0)
    const folded=.023+Math.max(0,r-.154)*.7
    return [r*sin(t),Math.max(height,k>1?folded:0),-r*cos(t)]
  }
  for(let i=0;i<n;i++){
    const p=point(i,0),r=point(i+1,0)
    q.face(center,p,r,r,M.cloth,0xb29a6d,[.64,.86,.84,.84])
    for(let k=1;k<4;k++){
      q.face(point(i,k-1),point(i,k),point(i+1,k),point(i+1,k-1),
        M.cloth,k===3?0xe0cc9c:0xc7b384,[.86,.96,1.07,.94])
    }
  }
  return q.child(0,.00233,0)
}

// Two hand-painted cross sections. The pressed sides show light puffed
// grains with pinholes between them. Sesame and nuts stay on the top crust.
const grain=card('routine/rice','散装炒米糖断面',176,172,g=>{
  const r=rng(7894)
  const ellipse=(x,y,a,b,t,c)=>{
    g.beginPath();g.ellipse(x,y,a,b,t,0,TAU);g.fillStyle=c;g.fill()
  }
  const shell=['#ebd9b7','#f9edd1','#fff3d5','#fff4df','#e6ccb0','#e6c68e','#ebddc5']
  for(let pass=0;pass<2;pass++){
    for(let j=-1;j<=24;j++)for(let k=-1;k<=24;k++){
      const x=k*7.64+r(-4,4)+j%2*2.6,y=j*7.55+r(-3.3,3.2)
      const a=r(4,8),b=r(2.8,4.9),t=r(-PI,PI),s=r()
      const c=s<.055?'#c4873d':shell[Math.floor(r(0,shell.length))]
      ellipse(x+.9,y+1.2,a+.41,b+.7,t,'#60452d99')
      ellipse(x,y,a,b,t,c)
      ellipse(x-.5,y-1,a*.83,b*.57,t,'#ffffed96')
      ellipse(x-.2,y-.25,a*.634,.5,t,'#866c4b53')
      if(s>.87)ellipse(x+1,y+1,a*.332,b*.49,t,'#9b816265')
    }
  }
  for(let i=0;i<386;i++){
    const x=r(-3,179),y=r(-1,99),t=r(-PI,PI)
    const light=r()<.34,a=r(2,4.05)
    ellipse(x+.5,y+.8,a+.4,2.05,t,'#785a3d72')
    ellipse(x,y,a,1.74,t,light?'#d5a755':i%2?'#422b1c':'#211c1b')
    ellipse(x-.36,y-.46,a*.72,.55,t,light?'#ffe6aa':'#8e6c58')
  }
},0xb18452)

// Narrow bars cut from one sheet of toasted puffed rice. The exposed grain
// is broken in places, with dark flecks of sesame and scattered syrup.
function ricePiece(f,r,bottom){
  const edge=[[-.024,-.019],[.024,-.019],[.027,-.016],[.027,.016],[.024,.019],[-.024,.019],[-.027,.016],[-.027,-.016]]
  const p=(k,h)=>[edge[k%8][0],h,edge[k%8][1]]
  const exposure=r(.93,1.07)
  for(let j=0;j<8;j++){
    const width=j%2?.071:j%4?.45:.64
    skin(f,grain,[p(j,0),p(j+1,0),p(j+1,.023),p(j,.023)],
      [.54,.57,1.09*exposure,.96*exposure],r(.02,.96-width),.017,width,.321)
    if(bottom){
      const edge=k=>{
        const [x,,z]=p(k,0)
        return [x*1.054,.00021,z*1.054]
      }
      f.face(edge(j),edge(j+1),p(j+1,.00021),p(j,.00021),M.cloth,0x9b8255,[.93,.94,.56,.53])
    }
  }
  const u=r(.024,.204),v=r(.423,.481)
  skin(f,grain,[p(0,.023),p(1,.023),p(4,.023),p(5,.023)],exposure,u,v,.758,.489)
  skin(f,grain,[p(1,.023),p(2,.023),p(3,.023),p(4,.023)],.89,u,v,.047,.489)
  skin(f,grain,[p(7,.023),p(0,.023),p(5,.023),p(6,.023)],.82,u+.19,v,.047,.489)
  const colors=[0xffe1ab,0xedc27f,0xc58d48,0xffefd0,0xffedbf,0x694026]
  for(let j=0;j<(bottom?13:19);j++){
    const face=j<10
    const x=r(-.021,.021),z=r(-.014,.014),h=r(.004,.019)
    const a=r(-PI,PI),rad=r(.00142,.00365),shell=j%8===6
    const sample=(l,v)=>{
      const dx=(l*cos(a)+v*.46*sin(a))*rad,dy=(v*.46*cos(a)-l*sin(a))*rad
      const bump=.00009+.00072*Math.abs(v)
      return face?[x+dx,h+dy,-.019-bump]:[x+dx,.023+bump,z+dy]
    }
    f.face(sample(-1,0),sample(0,-1),sample(1,0),sample(0,1),M.plain,shell?0x4f3822:colors[j%5],[.91,.89,1.06,1.17])
  }
}

function loose(q,r,count){
  for(let i=0;i<6;i++){
    const x=(i%3-1)*.0605+r(-.0011,.0011),z=(i<3?-.022:.022)+r(-.001,.001)
    const cell=q.child(x,0,z,r(-.061,.061))
    ricePiece(cell,r,true)
  }
  // Lay the next pieces across the seam of the two lower rows, the way
  // they settle when lifted from the paper-lined tin with one hand.
  const top=[[[.004,-.003,.37]],[[-.036,-.007,.194],[.036,.004,-.329]],
    [[-.068,.003,-.19],[.001,-.003,.128],[.068,.002,.241]]][count-7]
  for(const [x,z,t] of top)ricePiece(q.child(x,.023,z,t+r(-.018,.022)),r,false)
}

function parcel(q,r,fruit){
  const a=.077,b=.044,h=fruit?.063:.048
  const ink=fruit?0xceab74:0xc39a59
  q.box(0,h*.5,0,2*a,h,2*b,M.cloth,ink,.98,4)
  for(const side of [-1,1]){
    const end=q.child(a*side,0,0,-PI*side*.5)
    end.face([-b,h,-.0003],[0,h*.23,-.0007],[b,h,-.00031],[0,h,-.00033],M.cloth,0xe0bd85)
    end.face([-b,0,-.0003],[b,0,-.0003],[b,h*.17,-.0004],[0,h*.63,-.0009],M.cloth,0xcba464)
    const x=side*.055
    q.bar([x,.0006,-b-.0009],[x,h+.001,-b-.0009],.0009,M.cloth,0x8c3423,4)
    q.bar([x,.0006,b+.0009],[x,h+.001,b+.0009],.0009,M.cloth,0x9d3a28,4)
    q.bar([x,h+.001,-b-.001],[x,h+.001,b+.001],.0009,M.cloth,0xaa3b24,4)
  }
  q.floor(0,h+.00034,0,.153,.009,M.cloth,0x9a7349,.95)
  const at=(x,z)=>[x,h+.00074,z+x*.035]
  ledgerPatch(q,[at(-.044,-.017),at(.044,-.017),at(.044,.017),at(-.044,.017)],
    fruit?256:124,242,fruit?108:126,37)
}

export function scaleState(day,c){
  if(day.asleep||day.audit)return {mode:'cover',grams:0}
  if(day.prep||day.h>=20.5)return {mode:'clear',grams:0}
  const step=(Math.floor(day.h*2)+c.index)%6
  if(day.h===12||day.h===12.5||step===0||step===4){
    const n=7+(c.index+Math.floor(day.h*2))%3
    return {mode:'rice',n,grams:25*n}
  }
  if(step===1||step===5)return {mode:'tied',grams:c.index%2?250:500}
  return {mode:'clear',grams:0}
}

export function weigh(bench,day,c){
  const scale=bench.child(.078,0,-.027,-.109)
  const pan=scale.child(0,.361,.022)
  const state=scaleState(day,c)
  pointer(scale,state.grams)
  if(state.mode==='cover')dustCloth(pan,c.index)
  if(state.mode==='rice'||state.mode==='tied'){
    const r=rng(33391+c.index*929+Math.floor(day.h*2))
    const q=wrapping(pan,r(-.24,.21))
    if(state.mode==='rice')loose(q,r,state.n)
    else parcel(q,r,c.index%2===0)
  }
}
