import { TAU, M, cos, sin, rng, tint, unit } from '../math.js'
import { addCard } from '../inkAtlas.js'
import { painted } from '../routines/teaGlaze.js'

const blues=[0x315776,0x344e79,0x475981]
const whites=[0xece8d8,0xe3e4db,0xece4d3]
export const divisions=20

// Three cobalt transfers. The clay is continuous from rim to heel. The
// illustration shares the cup's vertices, including the flare at the lip.
function paint(ctx,W,H,id){
  const r=rng(8129+id*319),ink='#'+blues[id].toString(16)
  ctx.fillStyle='#'+whites[id].toString(16);ctx.fillRect(0,0,W,H)
  const shade=ctx.createLinearGradient(0,0,0,H)
  shade.addColorStop(0,'#ad804036');shade.addColorStop(.19,'#fffcf014')
  shade.addColorStop(.81,'#8893980b');shade.addColorStop(1,'#74583753')
  ctx.fillStyle=shade;ctx.fillRect(0,0,W,H)
  ctx.fillStyle=ink;ctx.strokeStyle=ink;ctx.lineCap='round'
  const brush=(x,y,a,len,width,alpha=.84)=>{
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(len,width)
    ctx.fillStyle=ink;ctx.globalAlpha=alpha
    ctx.fill(new Path2D('M0 0 C.21 -.12 .34 -.67 .67 -.3 Q.84 -.08 1 -.17 Q.63 .37 .33 .21Z'))
    ctx.restore()
  }
  const twig=(d,weight)=>{
    ctx.lineWidth=weight;ctx.stroke(new Path2D(d))
  }
  if(id===0){
    // A loose orchid spray.
    twig('M33 63Q48 25 92 29M54 37Q56 27 60 21M102 65Q111 50 126 43',1.5)
    for(let i=0;i<8;i++)brush(33,62,r(-1.65,-.21),r(18,53),r(3,8),r(.41,.85))
    for(const [x,y] of [[92,29],[126,43],[60,21]]){
      for(let i=0;i<5;i++)brush(x,y,i*TAU/5+.42,r(8,18),r(4,9),r(.53,1))
    }
  }else if(id===1){
    // Faded bamboo leaves, with dark ink at the nodes.
    twig('M35 72Q63 42 66 15M63 30Q85 21 111 32M56 44Q43 30 19 33M55 45Q84 31 118 54',2.4)
    for(const [x,y,a] of [[40,33,2.56],[29,32,-2.7],[68,24,-1.04],[77,26,-.41],
      [93,26,-.31],[94,27,.91],[108,31,.5],[83,42,1.31],[102,45,1.03],[113,51,.24]])
      brush(x,y,a,r(21,36),r(7,12))
    twig('M53 40L61 45M60 27L68 31M39 56L46 62',2)
  }else{
    twig('M24 65Q53 37 79 40Q102 44 131 22M48 48Q42 25 24 26M95 40Q113 42 125 56',2.1)
    for(const [x,y] of [[30,27],[76,39],[127,21],[119,52]]){
      for(let i=0;i<6;i++){
        const a=i*TAU/6+r(-.16,.16)
        brush(x,y,a,r(9,15),r(10,16),r(.54,.96))
      }
      ctx.fillStyle='#283957'
      ctx.beginPath();ctx.arc(x,y,2.4,0,TAU);ctx.fill()
    }
    for(let i=0;i<6;i++)brush(46+10*i,45-10*sin(i*.54),i%2?-1.93:1.03,r(10,19),7)
  }
  for(let i=0;i<390;i++){
    ctx.fillStyle=i%3?'#fffbec47':'#63482c18'
    ctx.fillRect(r(0,W),r(0,H),r(.2,1.15),r(.3,1.7))
  }
  ctx.strokeStyle='#7d491c59'
  for(let i=0;i<3;i++){
    ctx.lineWidth=r(.4,1)
    let x=r(10,W-10)
    ctx.beginPath();ctx.moveTo(x,0)
    for(let j=1;j<6;j++){x+=r(-4,4);ctx.lineTo(x,j*2.5)}
    ctx.stroke()
  }
}

const keys=['orchid','bamboo','plum'].map(id=>'tea/bowl/'+id)
keys.forEach((key,i)=>addCard(key,160,80,(ctx,w,h)=>paint(ctx,w,h,i)))

// Shared inner profile means the meniscus never intersects the glaze as
// the cup empties. Linear interpolation agrees with the mesh exactly.
const inner=[[.022,.026],[.029,.036],[.047,.044],[.068,.053],[.0793,.0607]]
export function wetRadius(y){
  for(let i=1;i<inner.length;i++)if(y<=inner[i][0]){
    const [a,r]=inner[i-1],[b,t]=inner[i]
    return r+(t-r)*(y-a)/(b-a)
  }
  return inner.at(-1)[1]
}

function ceramic(q,profile,white,ink,pattern,n=divisions){
  let last
  for(let j=0;j<profile.length;j++){
    const [h,r,light=1,colour]=profile[j]
    const a=profile[Math.max(0,j-1)],b=profile[Math.min(profile.length-1,j+1)]
    const slope=b[0]-a[0],dr=b[1]-a[1]
    const ring=[]
    for(let i=0;i<n;i++){
      const t=TAU*i/n,c=cos(t),s=sin(t)
      const p=q.at(r*c,h,r*s)
      const normal=q.dir(unit([c*slope,-dr,s*slope]))
      const sheen=.965+.05*cos(3*t+.45)+.12*Math.max(0,cos(5*t-1.17))**6
      ring.push({p,normal,light:light*sheen})
    }
    if(last)for(let i=0;i<n;i++){
      const k=(i+1)%n,v=[last[i],last[k],ring[k],ring[i]]
      const usePrint=pattern&&a[0]>=.031&&h<=.074&&h>a[0]
      const uv=usePrint?[pattern[0]+pattern[2]*(i%5)/5,pattern[1]+pattern[3]*((a[0]-.031)/.043),
        pattern[2]/5,pattern[3]*((h-a[0])/.043)]:[i*.02,h,.02,.012]
      const blue=colour===1
      q.w.emit(...v.map(t=>t.p),usePrint?M.sticker:M.plain,usePrint?0xffffff:blue?ink:white,
        v.map(t=>t.light),uv,v.map(t=>t.normal))
    }
    last=ring
  }
}

export function porcelain(q,cup,signs){
  const id=cup.glaze%3,white=whites[id],ink=blues[id]
  const pattern=signs?.cards?.get(keys[id])
  // The dish rests on the wood at y=0. The ring in its well carries the
  // bowl at .012. Neither the foot of the bowl nor the print floats.
  ceramic(q,[[0,.031,.68],[.005,.033,.8],[.011,.059,.91],[.019,.077,.94],
    [.020,.079],[.022,.079,1,1]],white,ink)
  painted(q,signs,'glaze'+(cup.glaze%2),[[.022,.079],[.015,.058,.99],[.012,.026,.67]],divisions,white,cup.yaw*2.2)
  const rim=[[.012,.026,.62],[.016,.027,.68],[.019,.031,.76],[.027,.039,.81],
    [.029,.04,.91,1],[.031,.041],[.049,.048],[.068,.056],[.074,.060,.97],
    [.077,.063,1.06],[.079,.064,1.01],[.0805,.0638,.91,1],[.0807,.062,1.14],
    [.0793,.0607,1.05]]
  if(cup.off)for(let i=inner.length-2;i>=0;i--)rim.push([...inner[i],.71+.069*i])
  else rim.push([.068,.053,.81])
  ceramic(q,rim,white,ink,pattern)
}

export function lid(q,cup,signs){
  const id=cup.glaze%3,white=whites[id],ink=blues[id]
  // A nearly hollow thumb button, with a second cobalt line inside.
  ceramic(q,[[0,.059,.79],[.0018,.06,.92,1],[.0036,.06,.96],[.004,.059,1,1]],white,ink)
  painted(q,signs,'glaze'+(cup.glaze%2),[[.004,.059],[.01,.049],[.016,.028],[.017,.012,.81]],divisions,white,cup.yaw*1.7)
  ceramic(q,[[.017,.012,.8],[.021,.012,.93],[.029,.019],[.031,.019,1,1],
    [.031,.016,1.1],[.022,.009,.84],[.021,0,.68]],tint(white,1.01),ink,null,12)
}
