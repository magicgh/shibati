import { PI, cos, sin, floor, max, min, rng, M } from './math.js'
import { lettering } from './handwriting.js'
import { scuff } from './signWear.js'

// The city's 牛皮癣: unlicensed small ads for locksmiths, drain clearing,
// forged certificates and back-street clinics. They are sprayed through a
// stencil or pressed with a rubber stamp, usually onto a block of paint
// where the street cleaners rolled out the last lot, and printed slips are
// pasted over both. A phone number is never whole. The roller, a scrape or
// the next slip has always taken some of the digits.

const sans='"Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif'
// Type is set to its own proportions and centred in the space it is given.
function print(c,s,x,y,w,h,col,weight=800){
  c.save()
  c.fillStyle=col
  c.font=weight+' 48px '+sans
  c.textBaseline='alphabetic'
  const natural=max(1,c.measureText(s).width),width=min(w,natural*h/48*1.12)
  c.translate(x+(w-width)/2,y)
  c.scale(width/natural,h/48)
  c.fillText(s,0,40)
  c.restore()
}

function layer(w,h){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  return canvas.getContext('2d')
}

const units=text=>Array.from(text).reduce((a,ch)=>a+(ch===' '?.42:/[0-9]/.test(ch)?.6:1),0)

// Block letters cut into a stencil, with the bridges that hold the islands.
function letters(g,text,x,y,cell,height,ink,seed,family='marker'){
  g.fillStyle=ink
  let at=x
  for(const [i,ch] of Array.from(text).entries()){
    const narrow=/[0-9]/.test(ch),space=ch===' '
    const step=cell*(space?.42:narrow?.6:1)
    if(!space){
      g.save()
      g.translate(at+step*.5,y+height*.5)
      g.rotate((((seed*7+i*13)%9)-4)*.006)
      if(!lettering(g,ch,'paint',step*.96,height,.004,family,seed+i*31)){
        g.font=height*.9+'px sans-serif';g.textAlign='center';g.textBaseline='middle'
        g.fillText(ch,0,0)
      }
      g.restore()
    }
    at+=step
  }
  return at-x
}

function bridges(g,x,y,w,h,step,r){
  g.save()
  g.globalCompositeOperation='destination-out'
  for(let u=x+step*r(.3,.5);u<x+w;u+=step*r(.42,.58)){
    g.fillRect(u,y,max(1,step*.07),h)
  }
  g.fillRect(x,y+h*r(.44,.56),w,max(1,h*.06))
  g.restore()
}

// Mist settles round each stroke, and a can held too close leaves drips.
function spray(c,W,H,s,{text,digits,ink},r,seed){
  const g=layer(W,H)
  g.scale(s,s)
  const big=H/s*.42,cell=min(big*1.04,W/s*.92/units(text))
  const width=letters(g,text,0,0,cell,big,ink,seed)
  const small=H/s*.27
  const line=letters(g,digits,0,big*1.12,min(small*.86,W/s*.92/units(digits)),small,ink,seed+977)
  const span=max(width,line)
  bridges(g,0,0,width,big,cell,r)
  // Centre the work on the patch, then spray it with a soft overspray.
  const ox=max(0,W/s-span)*r(.3,.62),oy=max(0,H/s-big-small*1.12)*r(.35,.6)
  c.save()
  c.shadowColor=ink+'b0'
  c.shadowBlur=4.5*s
  c.globalAlpha=.55
  c.drawImage(g.canvas,ox*s,oy*s)
  c.shadowBlur=1.4*s
  c.globalAlpha=.82
  c.drawImage(g.canvas,ox*s,oy*s)
  c.restore()
  // Mist lands thickest beside the strokes it escaped from.
  const mask=g.getImageData(0,0,W,H).data
  c.fillStyle=ink
  for(let i=0;i<2400;i++){
    const x=r(0,W),y=r(0,H)
    const near=mask[(floor(y)*W+floor(x))*4+3]>0
    if(!near&&r()<.86)continue
    const d=r(1,6)*s,a=r(0,PI*2)
    c.globalAlpha=r(.06,near?.34:.18)
    c.fillRect(x+cos(a)*d+ox*s,y+sin(a)*d+oy*s,r(.4,1.2)*s,r(.4,1.2)*s)
  }
  c.globalAlpha=.7
  for(let i=0;i<floor(r(0,3));i++){
    const x=(ox+r(.05,.9)*width)*s,y=(oy+big*r(.6,.95))*s
    c.fillRect(x,y,r(.6,1.3)*s,r(6,22)*s)
  }
  c.globalAlpha=1
}

// The rubber pressed unevenly, so one side and the middle of a word are thin.
function stamp(c,W,H,s,{lines,ink},r,seed){
  const g=layer(W,H)
  g.scale(s,s)
  const w=W/s*r(.66,.8),h=H/s*r(.58,.72)
  g.translate(W/s/2+r(-6,6),H/s/2+r(-4,4))
  g.rotate(r(-.09,.09))
  g.translate(-w/2,-h/2)
  g.strokeStyle=ink;g.lineWidth=2.2
  g.strokeRect(0,0,w,h)
  g.lineWidth=.9
  g.strokeRect(3.4,3.4,w-6.8,h-6.8)
  const top=h*.4,low=h*.24
  const a=units(lines[0]),b=units(lines[1])
  const first=min(top*1.02,(w-14)/a),second=min(low*.82,(w-14)/b)
  letters(g,lines[0],(w-first*a)/2,h*.1,first,min(top,first),ink,seed,'kai')
  letters(g,lines[1],(w-second*b)/2,h*.62,second,low,ink,seed+57,'marker')
  g.setTransform(1,0,0,1,0,0)
  g.globalCompositeOperation='destination-out'
  const fade=g.createLinearGradient(0,0,W,0),side=r()<.5
  fade.addColorStop(side?0:1,'rgba(0,0,0,.62)')
  fade.addColorStop(.5,'rgba(0,0,0,.08)')
  fade.addColorStop(side?1:0,'rgba(0,0,0,0)')
  g.fillStyle=fade
  g.fillRect(0,0,W,H)
  for(let i=0;i<700;i++){
    g.fillStyle=`rgba(0,0,0,${r(.2,.9)})`
    g.fillRect(r(0,W),r(0,H),r(.5,2.4)*s,r(.5,2)*s)
  }
  c.save()
  c.globalAlpha=.86
  c.drawImage(g.canvas,0,0)
  c.restore()
}

const patches=[
  {paint:'#8f8b82',ghost:'办证',top:{kind:'spray',text:'办证',digits:'138 2  6 91',ink:'#1b1a19'}},
  {paint:'#bcb19a',ghost:'疏通',top:{kind:'stamp',lines:['疏通下水道','电话 638  2'],ink:'#b3262a'}},
  {paint:'#cbc6ba',ghost:'开锁',top:null},
  {paint:'#8b9296',ghost:'刻章',top:{kind:'spray',text:'开锁',digits:'139  72 0',ink:'#9f1f1a'}},
  {paint:'#a9a395',ghost:'办证',top:{kind:'stamp',lines:['开锁换锁芯','136  89 4'],ink:'#2c4a9a'}},
  {paint:'#969084',ghost:'通下水道',top:{kind:'spray',text:'疏通下水道',digits:'637 4  0',ink:'#1d1b1b'}},
]
const slips=[
  {bg:'#e8e5d8',title:'办证',head:'#c3241d',lines:['各类证件','毕业证 驾驶证'],phone:'138  27 6',ink:'#1e1e1e'},
  {bg:'#e2cf78',title:'开锁',head:'#1e1e1e',lines:['修锁 换锁芯','公安备案'],phone:'638 1  5',ink:'#1e1e1e'},
  {bg:'#e1b3b6',title:'疏通下水道',head:'#1d3a86',lines:['马桶 地漏','化粪池'],phone:'139  4 2',ink:'#1d3a86'},
  {bg:'#e9e7df',title:'刻章',head:'#1e1e1e',lines:['公章 私章','当天取'],phone:'637  80',ink:'#c3241d'},
]
const clinics=[
  {title:'男科',head:'男科专家门诊',lines:['前列腺炎','尿频 尿急','当天看当天治'],foot:'较场口 二楼',colour:'#1f4b8f'},
  {title:'肛肠科',head:'肛肠专科门诊',lines:['痔疮 肛瘘 便血','无痛治疗','不开刀 不住院'],foot:'解放西路',colour:'#b3241f'},
]

function patchCard(i){
  const {paint,ghost,top}=patches[i]
  return {kind:'vector',label:ghost,key:'ads:patch-'+i,w:1,h:1,widthPx:256,heightPx:112,
    bg:parseInt(paint.slice(1),16),paint(c,W,H){
      const r=rng(6301+i*733),s=W/256
      c.fillStyle=paint
      c.fillRect(0,0,W,H)
      // The older ad shows through one thin coat.
      const g=layer(W,H)
      g.scale(s,s)
      letters(g,ghost,r(10,60),r(14,30),46,50,'#2a2622',i*91+5)
      letters(g,'13 8',r(40,120),74,20,24,'#2a2622',i*91+17)
      c.save();c.globalAlpha=.16;c.drawImage(g.canvas,0,0);c.restore()
      // Roller laps run across the block.
      for(let y=0;y<H;y+=r(4,11)*s){
        c.fillStyle=r()<.5?'#ffffff12':'#00000010'
        c.fillRect(0,y,W,r(2,7)*s)
      }
      for(let k=0;k<4;k++){
        c.fillStyle='#00000012'
        c.fillRect(0,k%2?0:H-r(2,6)*s,W,r(2,6)*s)
      }
      if(top?.kind==='spray')spray(c,W,H,s,top,r,i*1931+3)
      else if(top)stamp(c,W,H,s,top,r,i*1931+3)
      scuff(c,W,H,7183+i*17,'lime',.78)
    }}
}

function slipCard(i,old){
  const {bg,title,head,lines,phone,ink}=slips[i]
  return {kind:'vector',label:title+lines.join(''),key:'ads:slip-'+i+(old?'-old':''),w:1,h:1,widthPx:128,heightPx:96,
    bg:parseInt(bg.slice(1),16),paint(c,W,H){
      const r=rng(8831+i*311+(old?97:0)),s=W/128
      c.fillStyle=bg;c.fillRect(0,0,W,H)
      c.save();c.scale(s,s)
      print(c,title,8,5,112,title.length>3?30:38,head,900)
      print(c,lines[0],12,48,104,15,ink,600)
      print(c,lines[1],12,64,104,13,ink,600)
      print(c,'电话 '+phone,10,79,108,13,head,800)
      c.restore()
      if(old){
        // Someone tried to scrape it off. White pulp stays on the paste.
        c.fillStyle='#e7e0cfe6'
        for(let k=0;k<5;k++){
          const x=r(-.1,.8)*W,y=r(-.1,.8)*H,w=r(.15,.5)*W,h=r(.1,.35)*H
          c.beginPath()
          for(let a=0;a<10;a++){
            const t=a/10*PI*2
            c.lineTo(x+w/2+cos(t)*w/2*r(.6,1),y+h/2+sin(t)*h/2*r(.6,1))
          }
          c.fill()
        }
        c.fillStyle='#ffffff26';c.fillRect(0,0,W,H)
      }
      scuff(c,W,H,9241+i*13+(old?5:0),'paper',old?1.08:.86)
    }}
}

function clinicCard(i,old){
  const {title,head,lines,foot,colour}=clinics[i]
  return {kind:'vector',label:title+head,key:'ads:clinic-'+i+(old?'-old':''),w:1,h:1,widthPx:160,heightPx:224,
    bg:0xe6e2d6,paint(c,W,H){
      const r=rng(3511+i*197+(old?61:0)),s=W/160
      c.fillStyle='#e8e4d8';c.fillRect(0,0,W,H)
      c.save();c.scale(s,s)
      c.fillStyle=colour;c.fillRect(6,6,148,26)
      print(c,head,14,10,132,18,'#f2eee4',700)
      print(c,title,(160-title.length*44)/2,40,title.length*44,50,colour,900)
      c.fillStyle=colour;c.fillRect(10,96,140,2)
      lines.forEach((t,k)=>print(c,t,16,104+k*24,128,18,'#202020',700))
      c.fillStyle='#d8b23a';c.fillRect(6,180,148,20)
      print(c,'电话 6 38  7',22,182,116,15,'#202020',800)
      print(c,foot,40,204,80,13,colour,600)
      c.restore()
      if(old){
        c.fillStyle='#f1e7d6b3'
        c.fillRect(0,H*r(.55,.7),W,H)
        c.fillStyle='#e5dccbd9'
        for(let k=0;k<4;k++)c.fillRect(r(0,.7)*W,r(.4,.9)*H,r(.2,.5)*W,r(.05,.12)*H)
      }
      scuff(c,W,H,4421+i*5+(old?3:0),'paper',old?1.04:.9)
    }}
}

const cards=new Map()
function card(kind,i,old=false){
  const key=kind+i+old
  if(!cards.has(key))cards.set(key,kind==='patch'?patchCard(i):kind==='slip'?slipCard(i,old):clinicCard(i,old))
  return cards.get(key)
}
function slot(w,c){
  let id=w.labels.indexOf(c)
  if(id<0)id=w.labels.push(c)-1
  return id
}

// Wrapped round a tapered concrete pole, in the pole's own coordinates.
function wrap(p,c,at,y,width,height,lift,tilt){
  const id=slot(p.w,c),angle=-p.side*PI/2+at,radius=p.radius(y)
  const n=max(2,Math.ceil(width/.028))
  const vertex=(u,v)=>{
    const x=width*(u-.5),h=height*(v-.5)
    return p.point(angle+(x*cos(tilt)-h*sin(tilt))/radius,y+h*cos(tilt)+x*sin(tilt),lift)
  }
  for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n
    p.g.face(vertex(a,0),vertex(b,0),vertex(b,1),vertex(a,1),M.sticker,0xffffff,[.97,.97,1,1],
      [id+.002+.996*a,.002,.996*(b-a),.996])
  }
}

function flat(f,c,x,y,width,height,base,tilt){
  const id=slot(f.w,c),cs=cos(tilt),sn=sin(tilt)
  const at=(u,v)=>{
    const a=(u-.5)*width,b=(v-.5)*height
    return [x+a*cs-b*sn,y+a*sn+b*cs,-base]
  }
  f.face(at(0,0),at(1,0),at(1,1),at(0,1),M.sticker,0xffffff,[.96,.96,1,1],[id+.002,.002,.996,.996])
}

export function smallAds(p){
  const r=rng(p.seed^0x51ad0e)
  const front=r(-.9,.9)
  if(r()<.72){
    const tall=r()<.6
    wrap(p,card('patch',floor(r(0,patches.length))),front,tall?r(.62,1.02):r(1.72,1.98),r(.17,.21),r(.09,.12),.0006,r(-.04,.04))
  }
  if(r()<.62){
    const y=r(1.08,1.6),at=front+r(-.7,.7)
    wrap(p,card('slip',floor(r(0,slips.length)),true),at+r(-.2,.2),y+r(-.06,.06),.112,.084,.0016,r(-.12,.12))
    if(r()<.55)wrap(p,card('slip',floor(r(0,slips.length))),at,y+r(-.08,-.03),.104,.078,.0021,r(-.1,.1))
  }
  if(r()<.3)wrap(p,card('clinic',floor(r(0,clinics.length)),r()<.5),front+r(-.6,.6),r(1.26,1.58),.124,.174,.0018,r(-.06,.06))
}

// On a wall, below and beside the larger handbills at the same frame.
export function wallAds(f,width,height,seed){
  if(width<.8||height<1.2)return
  const r=rng(Math.imul(seed^0x6a09e6,0x2c1b3c6d))
  const x=()=>r(-.5,.5)*(width-.5)
  if(r()<.78){
    const w=r(.3,.44)
    flat(f,card('patch',floor(r(0,patches.length))),x(),r()<.7?r(.38,.78):min(height-.2,r(1.7,1.95)),w,w*r(.38,.48),.0021,r(-.03,.03))
  }
  if(r()<.4){
    const w=r(.24,.32)
    flat(f,card('patch',floor(r(0,patches.length))),x(),r(.3,.62),w,w*.44,.0026,r(-.04,.04))
  }
  if(r()<.5){
    const u=x(),v=r(.9,1.55)
    flat(f,card('slip',floor(r(0,slips.length)),true),u,v,.118,.088,.0031,r(-.14,.14))
    if(r()<.5)flat(f,card('slip',floor(r(0,slips.length))),u+r(-.06,.06),v+r(-.05,.02),.11,.082,.0036,r(-.1,.1))
  }
  if(r()<.28)flat(f,card('clinic',floor(r(0,clinics.length)),r()<.5),x(),r(1.1,1.5),.15,.21,.0041,r(-.06,.06))
}
