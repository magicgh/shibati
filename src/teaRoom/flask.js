import { M, PI, TAU, cos, sin, rng, tint, unit } from '../math.js'
import { cylinder, turned, enamel } from '../interiorProps.js'
import { print, vacuumMark } from '../interiorTeaLabels.js'

const cases=[
  ['牡丹',0xa32e23,'#a32e23','#fcdbb4','#e3694a'],
  ['白兰',0x206462,'#206462','#f4e6ba','#ce9189'],
  ['秋菊',0x976138,'#976138','#f6d692','#bc4e30']
]
function transfer(ctx,w,h,variant){
  // Flowers screen-printed on the painted cylinder, including the small
  // losses of lacquer around the rolled edges and beneath the handle.
  const [,,body,ivory,pink]=cases[variant],r=rng(78143+variant*53)
  ctx.fillStyle=body;ctx.fillRect(0,0,w,h)
  ctx.lineCap='round'
  const petal=(x,y,a,l,b,colour)=>{
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(l,b)
    ctx.fillStyle=colour
    ctx.fill(new Path2D('M0 0 Q.4 -.89 .99 .04 C.69 .47 .15 .35 0 0'))
    ctx.restore()
  }
  function flower(x,y,size,kind){
    for(let j=0;j<3;j++){
      const n=(variant===1?6:variant===2?17:10)-j
      for(let i=0;i<n;i++){
        const a=i*TAU/n+j*.63+r(-.065,.065)
        const d=(2.8-j)*size*.12
        const b=size*(variant===0?.76:variant===1?.56:.26)*(1-j*.19)
        petal(x+d*cos(a),y+d*sin(a),a,size*(.87-j*.22)*r(.85,1.11),b,
          i%4===0||j===2||kind?pink:ivory)
      }
    }
    for(let j=0;j<12;j++){
      ctx.fillStyle=j%5?'#e7ac56':'#762e16'
      ctx.beginPath();ctx.arc(x+r(-2,2),y+r(-2,2),r(.4,1.1),0,TAU);ctx.fill()
    }
  }
  ctx.save();ctx.translate(w*.49,h*.63)
  ctx.rotate(variant===0?.11:variant===1?-.31:.25)
  const stem=variant===2?'#25493d':'#98a465'
  for(let i=-1;i<2;i++){
    const x=i*28,y=-29+14*i*i+r(-4,4)
    ctx.strokeStyle=stem
    ctx.lineWidth=1.3
    ctx.beginPath();ctx.moveTo(-9,41);ctx.bezierCurveTo(8,11,x-10,3,x,y);ctx.stroke()
    for(let j=0;j<5;j++){
      const sign=j%2===0?1:-1
      const u=j*.14+.12
      const length=variant===1?31:17
      petal(x*u-4,30-u*33,sign*.84-1.5,length*r(.83,1.25),
        variant===1?5:13,j%3?stem:'#c8bc7e')
    }
    flower(x,y,i?10:16,i===1)
  }
  ctx.restore()
  for(let j=0;j<8;j++){
    const x=r(0,w),y=r(h*.24,h*.94)
    ctx.strokeStyle=j%2?'#31211d70':'#eeddb067'
    ctx.lineWidth=r(.22,.82)
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+r(-9,11),y+r(-3,4));ctx.stroke()
  }
  for(let i=0;i<430;i++){
    const x=r(0,w),y=i%4?r(0,h):(i%8===0?h-r(0,5):r(0,4))
    ctx.fillStyle=i%4?(i%3?'#faebcb29':'#3a21192b'):(i%8?'#916c43':'#594636')
    ctx.fillRect(x,y,r(.24,2),r(.34,1.55))
  }
}

function flaskPrint(f,i){
  const [name,colour]=cases[i]
  return print(f,name,.207,.228,160,136,(ctx,w,h)=>transfer(ctx,w,h,i),colour,'铁皮')
}
export function registerFlasks(f){
  cases.forEach((_,i)=>flaskPrint(f,i))
}

const sides=24,step=TAU/sides
function stamp(f,xy){
  const p=(a,y)=>[sin(a)*.0795,y,-cos(a)*.0795]
  const half=.32
  for(const [a,b] of [[-half,-step],[-step,0],[0,step],[step,half]]){
    const tile=[xy[0]+xy[2]*(a+half)/(half*2),xy[1],xy[2]*(b-a)/(half*2),xy[3]]
    f.face(p(a,.209),p(b,.209),p(b,.233),p(a,.233),M.sticker,0xffffff,1,tile)
  }
}

// The loop is a separate wire hoop. It clears the cap as it turns, and
// hangs from the same pressed tabs on both sides of the bottle.
function hoop(g,kind){
  const t=g.child(0,0,0,kind?.24:0)
  for(const s of [-1,1]){
    t.bar([0,.258,s*.074],[0,.258,s*.084],.012,M.metal,0x715b46,8,.011,1)
    t.bar([0,.258,s*.083],[0,.258,s*.089],.005,M.glass,0xa49b85,7,.004,1)
  }
  let last
  for(let i=0;i<=16;i++){
    const a=PI*i/16
    const y=.255+.194*sin(a),p=[-.014*sin(a),y,.086*cos(a)]
    if(last)t.bar(last,p,.0029,M.glass,0x68635a,5)
    if(i>6&&i<=10)t.bar(last,p,.006,M.wood,kind?0x654433:0x4c3223,7,.006,1)
    last=p
  }
}

export function flaskBody(g,variant,hand,atlas){
  const [name,col]=cases[variant]
  const uv=atlas?.(name+'铁皮')??flaskPrint(g,variant)
  const band=variant===1?0xa58b55:0xbba577
  const y0=.029,y1=.269
  const p=(k,y)=>g.at(.079*sin(step*k),y,-.079*cos(step*k))
  const n=k=>g.dir([sin(step*k),0,-cos(step*k)])
  const light=(i,y)=>.93+.086*cos(i*.56)+.12*Math.max(0,cos(i*1.54))**6-.14*(1-y)
  for(let i=-sides/2;i<sides/2;i++){
    const painted=i>=-5&&i<5
    g.w.emit(p(i,y0),p(i+1,y0),p(i+1,y1),p(i,y1),painted?M.sticker:M.plain,
      painted?0xffffff:col,[light(i,0),light(i+1,0),light(i+1,1),light(i,1)],
      painted?uv((i+5)*.1,0,.1,1):[i*.02,0,.02,.2],[n(i),n(i+1),n(i+1),n(i)])
  }
  turned(g,0,0,0,[[0,.067,.54],[.007,.078,.71],[.017,.08,.83],[.023,.079,.92],[y0,.079]],col,M.plain,sides)
  turned(g,0,0,0,[[y1,.079],[.284,.078],[.304,.068],[.329,.045],[.334,.042]],col,M.plain,sides)
  for(const [y,h,r,colour] of [[.004,.007,.078,0x534830],[.022,.008,.08,band],
    [.269,.008,.08,band],[.279,.003,.079,0x625449],[.327,.01,.047,band]])
    cylinder(g,0,y,0,r,h,colour,M.metal,sides,r,false)
  cylinder(g,0,.336,0,.048,.014,0xa19b83,M.glass,sides,.048)
  const open=variant===0
  if(open){
    // A worn cork under the inverted tin drinking cup, removed for service.
    cylinder(g,0,.35,0,.036,.009,0x544635,M.metal,18,.039)
    cylinder(g,0,.359,0,.029,.026,0xc0955f,M.wood,18,.031)
    cylinder(g,0,.383,0,.031,.003,0xa67542,M.plain,18,.029)
  }else{
    turned(g,0,0,0,[[.349,.049,.85],[.354,.05,1],[.38,.046],[.389,.039]],enamel,M.plain,sides)
    cylinder(g,0,.387,0,.04,.004,enamel,M.plain,sides,.037)
    cylinder(g,0,.352,0,.05,.005,band,M.metal,sides,.05,false)
    cylinder(g,0,.386,0,.038,.008,0xb5ad93,M.plain,sides,.037,false)
  }
  g.w.detail(2,()=>{
    hoop(g,variant)
    // The stamped strap handle has an inner edge, front, and folded return.
    const profile=[[.071,.281],[.096,.272],[.112,.25],[.114,.15],[.104,.128],[.072,.121]]
    const fold=(i,s,t)=>{
      const a=profile[Math.max(0,i-1)],b=profile[Math.min(i+1,profile.length-1)]
      const [u,v]=unit([a[1]-b[1],b[0]-a[0],0])
      return [profile[i][0]+u*s*.004,profile[i][1]+v*s*.004,t*.012]
    }
    for(let i=0;i<profile.length-1;i++)for(const k of [-1,1]){
      g.face(fold(i,k,-1),fold(i,k,1),fold(i+1,k,1),fold(i+1,k,-1),M.plain,
        tint(col,k<0?.62:1.03))
      g.face(fold(i,-1,k),fold(i+1,-1,k),fold(i+1,1,k),fold(i,1,k),M.plain,tint(col,.84))
    }
    if(atlas)stamp(g,atlas('山城牌')())
    else vacuumMark({w:g.w,panel(...args){stamp(g,args.at(-1))}},hand)
  })
}
