import { M, TAU, sin, cos, rng, tint } from '../math.js'
import { cylinder, turned, pipe } from '../interiorProps.js'
import { wornEdge } from '../interiorWear.js'
import { addCard, cardUV } from '../inkAtlas.js'
import { line, wear } from './ink.js'

const paperKey='parlor/daily'
const wood=0x8d6038
const at=(f,a,d)=>f.child(1.029-a,.466,d-.332)

// A folded local morning paper. The two-colour half-tone is an original
// small drawing of a cable car above the river, repeated nowhere else.
addCard(paperKey,320,235,(c,w,h)=>{
  const r=rng(8269)
  c.fillStyle='#d6ccb0';c.fillRect(0,0,w,h)
  c.fillStyle='#923a27';c.fillRect(6,45,307,2)
  line(c,'重庆晨报',9,4,151,38,'#9b2b1a','brush',47,.018)
  line(c,'重庆',241,7,47,23,'#363533','pen',312,.018)
  line(c,'山城新景',8,51,122,29,'#433b34','paint',392,.012)
  c.fillStyle='#526459';c.fillRect(8,85,145,84)
  c.fillStyle='#aaac93';c.fillRect(8,85,145,39)
  c.fillStyle='#838f80';c.fillRect(8,148,145,21)
  for(let j=0;j<31;j++){
    const x=r(9,145),y=r(102,135)
    c.fillStyle=j%2?'#606c60':'#877d67';c.fillRect(x,y,r(3,9),145-y)
    c.fillStyle='#c5b899'
    for(let t=y+3;t<144;t+=4)c.fillRect(x+1,t,2,1)
  }
  c.strokeStyle='#343832';c.lineWidth=1.7
  c.beginPath();c.moveTo(10,133);c.lineTo(151,88);c.stroke()
  c.fillStyle='#333930';c.fillRect(93,105,4,12)
  c.fillStyle='#883e29';c.fillRect(80,113,34,28)
  for(let j=0;j<4;j++){c.fillStyle='#cad6bd';c.fillRect(82+8*j,116,6,13)}
  c.fillStyle='#343835'
  for(let j=0;j<4;j++){
    for(let y=j<2?175:55;y<225;y+=4.4){
      const x=9+j*77
      for(let k=0;k<(r()<.1?11:17);k++){
        c.fillRect(x+k*4,y,r(1.7,3.3),r(1.4,3.4))
      }
    }
  }
  for(let j=0;j<3;j++)c.fillRect(161,51+57*j,149,2)
  for(let i=0;i<37;i++)c.fillRect(r(168,222),r(10,36),r(1,11),1.2)
  wear(c,w,h,772)
})

function plantPot(p){
  cylinder(p,0,0,0,.117,.018,0x6b4129,M.plain,15,.124)
  turned(p,0,.012,0,[[0,.079,.56],[.021,.085],[.151,.107],[.16,.114],[.179,.116]],0xa9613d,M.render,15)
  cylinder(p,0,.18,0,.115,.01,0xb37549,M.render,15,.116,1)
  cylinder(p,0,.19,0,.105,.001,0x3a2718,M.plain,15)
  for(let i=0;i<17;i++){
    const x=.077*cos(i*2.41),z=.085*sin(i*2.41)
    p.floor(x,.192,z,.011+.004*sin(i),.006,M.plain,i%3?0x553b21:0x916840)
  }
}

function clivia(p,c){
  const dormant=c.temp<13
  const r=rng(82113),wax=dormant?0x536040:0x486638
  for(let j=0;j<17;j++){
    const g=p.child(r(-.019,.019),.181,r(-.026,.026),TAU*j*.381966)
    const reach=r(.184,.245)*(1-.032*j)
    const up=r(.127,.219)+j*.007
    const width=r(.019,.03)
    const v=(i,s)=>{
      const t=i/7
      const breadth=width*(.17+.9*sin(t*2.82))*(i===7?.17:1)
      return [reach*t*t+.006*s*t,up*t+reach*2.15*t*(1-t)-Math.abs(s)*breadth*.43,
        s*breadth+.023*sin(j*2.1+t*3)*t]
    }
    const col=tint(wax,r(.78,1.27))
    for(let i=0;i<7;i++)for(let side of [-1,0]){
      g.face(v(i,side),v(i+1,side),v(i+1,side+1),v(i,side+1),M.plain,col,
        [.63+.046*i,.83+.051*i,1.01+.043*i,.88+.043*i])
    }
    for(let i=0;i<6;i++){
      const a=v(i,0),b=v(i+1,0),q=[b[0],b[1],b[2]+.0018]
      g.face(a,b,q,[a[0],a[1],a[2]+.0022],M.plain,tint(col,1.45))
    }
  }
  if(c.index<62||c.index>128)return
  cylinder(p,0,.184,0,.005,.313,0x768348,M.plain,5)
  for(let j=0;j<7;j++){
    const g=p.child(0,.489,0,j*2.4)
    const lift=.01+.021*cos(4*j)
    g.bar([0,0,0],[.049,lift,0],.002,M.plain,0x9a843f,4,.003)
    for(let k=0;k<6;k++){
      const v=(i,t)=>{
        const a=i*TAU/6
        return [.045+.034*t,lift+t*(.017+.019*cos(a)),t*.019*sin(a)]
      }
      g.face(v(k,0),v(k+1,.88),v(k+.5,1),v(k,.88),M.plain,j%2?0xd46d25:0xdc5a1b,[1.31,1,.94,.9])
    }
  }
}

function glasses(p){
  const wire=0x5b4231
  for(let t of [-1,1]){
    const lens=p.child(t*.032,.016,0)
    const v=i=>[.027*cos(TAU*i/16),.009*sin(TAU*i/16),.016*sin(TAU*i/16)]
    for(let j=0;j<16;j++)lens.bar(v(j),v(j+1),.00136,M.metal,wire,3)
    pipe(lens,[[.026*t,0,0],[.03*t,.004,.006],[.017*t,.009,.013],[-.059*t,.009,.013],[-.083*t,.004,.01]],.0012,wire,M.metal,3)
    lens.bar([-.056*t,.009,.013],[-.084*t,.004,.01],.0022,M.plain,0x34241b,4)
  }
  p.bar([-.007,.017,0],[.007,.017,0],.0017,M.metal,wire,4)
  for(let x of [-.009,.009])p.bar([x,.016,0],[x,.007,.001],.002,M.plain,0xb79e6b,4,.0024,true)
}

function paper(f,signs,leaf){
  const uv=cardUV(signs,paperKey)
  for(let i=0;i<4;i++){
    const g=f.child(.003*cos(i*5),.0025+i*.003,.004*sin(i*4),i*.006)
    g.box(0,0,0,.324,.0031,.235,M.cloth,i%2?0xc4b69e:0x998e79)
  }
  if(uv){
    const [u,v,w,h]=uv
    const point=(i,k)=>{
      const x=i/12
      return [x*.323-.1615,.013+.008*Math.exp(-Math.abs(x-.5)*18)+.0018*sin(x*9),k*.234-.117]
    }
    for(let i=0;i<12;i++){
      f.face(point(i,0),point(i+1,0),point(i+1,1),point(i,1),M.sign,0xffffff,i===6?.82:.97,
        [u+i*w/12,v,w/12,h])
    }
  }
  if(leaf)glasses(f.child(.03,.008,-.028,.214))
}

export function bench(f,a,d){
  const p=at(f,a,d)
  p.barrier(0,0,1.782,.568)
  for(let i=-2;i<=2;i++)p.box(0,-.02,.102*i,1.775,.04,.099,M.wood,tint(wood,1+.061*cos(i*3)))
  p.box(0,-.064,-.234,1.749,.054,.036,M.wood,tint(wood,.72))
  p.box(0,-.064,.231,1.749,.054,.036,M.wood,tint(wood,.77))
  for(let t of [-1,1]){
    const x=t*.737
    p.box(x,-.063,0,.058,.057,.49,M.wood,wood)
    for(let s of [-1,1]){
      p.box(x,-.259,s*.182,.054,.397,.053,M.wood,tint(wood,.69))
      p.box(x,-.43,s*.182,.058,.052,.058,M.wood,tint(wood,.45))
    }
    p.box(x,-.294,0,.028,.041,.367,M.wood,tint(wood,.72))
    p.bar([x,-.221,0],[x*.81,-.076,0],.026,M.wood,0x73452a,4)
  }
  p.box(0,-.292,0,1.483,.044,.031,M.wood,0x563822)
  plantPot(p.child(-.58,0,0))
  p.w.detail(3,()=>{
    wornEdge(p,0,0,-.254,1.751,wood)
    for(let s of [-1,1])for(let t of [-1,1]){
      p.bar([s*.737,0,t*.19],[s*.737,.001,t*.19],.005,M.metal,0x413222,6,.005,1)
    }
  })
}

export function benchDay(f,a,d,c,open,signs){
  const p=at(f,a,d)
  clivia(p.child(-.58,0,0),c)
  if(open&&c.hour>=8.5&&c.hour<20){
    const x=c.hour<12.5?.237:.53
    paper(p.child(x,0,-.019,.071+.137*sin(c.index)),signs,c.hour>9&&c.hour<18.5)
  }
}
