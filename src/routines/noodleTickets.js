import { M, PI, sin, cos, rng } from '../math.js'
import { jot } from '../handwriting.js'
import { addCard, cardUV } from '../inkAtlas.js'

// One shared tile holds four small pieces of paper. Orders are changed by
// choosing a quadrant of that tile; the handwriting is never painted again.
const key='cq5/noodles/tickets'
const width=148,height=103
const slips=[
  ['收摊记得','关水 关气','#e7cc84','#7d241a'],
  ['小面二两','加个蛋','#eee1b7','#243958'],
  ['豌杂二两','干溜少辣','#dcdfc3','#293658'],
  ['牛肉三两','不要葱','#e8cabc','#343455']
]
addCard(key,width*2,height*2,ctx=>{
  for(const [i,[order,note,paper,ink]] of slips.entries()){
    const r=rng(37113+i*917)
    ctx.save()
    ctx.translate(width*(i%2),height*(i>>1))
    ctx.beginPath();ctx.rect(0,0,width,height);ctx.clip()
    ctx.fillStyle=paper;ctx.fillRect(0,0,width,height)
    ctx.fillStyle='#69563616'
    for(let k=0;k<115;k++){
      ctx.beginPath()
      ctx.ellipse(r(0,width),r(0,height),r(.21,1.52),r(.2,1.24),r(0,PI),0,PI*2)
      ctx.fill()
    }
    if(i){
      ctx.strokeStyle='#99524091'
      ctx.lineWidth=.73
      ctx.stroke(new Path2D('M2 14H146M2 52H146M2 90H146M11 4V98'))
    }else{
      ctx.strokeStyle='#9b2c1b9c'
      ctx.lineWidth=2.3
      ctx.stroke(new Path2D('M11 89Q75 93 136 85M22 92L64 91'))
    }
    jot(ctx,order,i?14:11,16+i%2,123,31,ink,'pen',1332+i*1029,.007)
    jot(ctx,note,i?19:8,52,i>0?112:130,33,i===0?'#352a23':ink,'pen',36124+i*703,.008)
    if(i){
      ctx.strokeStyle='#8948213b'
      ctx.lineWidth=.9
      ctx.stroke(new Path2D('M109 90Q134 85 144 103'))
      ctx.fillStyle='#92441d35'
      for(let j=0;j<6;j++){
        ctx.beginPath()
        ctx.arc(r(125,146),r(74,103),r(.8,2.3),0,PI*2)
        ctx.fill()
      }
    }
    ctx.restore()
  }
})

// The top is held flat by tape/clip. The lower edge follows a diagonal
// fold, leaving a thin dark underside visible at a glancing angle.
function slip(q,uv,index,w,h,tilt,curl){
  const pos=(u,v,back=0)=>[
    w*u*cos(tilt)+v*h*sin(tilt),
    -v*h*cos(tilt)+w*u*sin(tilt),
    -curl*v*v*(.68+.57*u)-.0003+back
  ]
  const [x,y,du,dv]=uv
  const map=(u,v)=>[
    x+du*((index%2+.5)*width+u*(width-5))/(2*width-1),
    y+dv*((1-(index>>1))*height+2+(1-v)*(height-5))/(2*height-1)
  ]
  for(let i=0;i<3;i++){
    const a=i/3,b=(i+1)/3
    const corners=[[-.5,b],[.5,b],[.5,a],[-.5,a]]
    q.face(...corners.map(t=>pos(...t)),M.sign,0xffffff,[.918,.937,1,1],
      corners.flatMap(t=>map(...t)))
    for(const side of [-.5,.5])q.face(pos(side,b),pos(side,b,.0003),
      pos(side,a,.0003),pos(side,a),M.cloth,0xae956a)
  }
  q.face(pos(-.5,1),pos(.5,1),pos(.5,1,.0003),pos(-.5,1,.0003),M.cloth,0x967546)
}

function clip(q,slender){
  q.box(0,.002,-.0022,.023,.018,.0044,M.metal,0x534230)
  q.box(0,-.001,-.0056,.022,.011,.0032,M.glass,0x88785d)
  q.bar([-.012,.004,-.008],[.012,.004,-.008],.0022,M.glass,0xb2a180,5,.0022,true)
  for(const side of [-1,1]){
    q.bar([.007*side,.003,-.008],[.005*side,.013,-.014],
      .0011,M.metal,slender?0x635331:0x97886c,4)
  }
  q.bar([-.005,.013,-.014],[.005,.013,-.014],.00096,M.metal,0x877965,4)
}

export function ticketRail(f,shelf,a,plan,signs){
  const uv=cardUV(signs,key)
  if(!uv)return
  // Cabinet side lies exactly at x=-.3755. Its existing specifications
  // occupy y=1.279..1.459, leaving the space above the label free.
  const edge=f.child(a.half-.542,0,a.depth-.316)
  const fridge=edge.child(-.3759,1.688,-.073,PI*.5)
  slip(fridge,uv,0,.178,.126,-.063,.006)
  for(const side of [-1,1]){
    const p=fridge.child(.052*side,-.052*side*.064,-.0015)
    const a=side*.284
    const at=(x,y)=>[x*cos(a)-y*sin(a),y*cos(a)+x*sin(a),-.0006]
    p.face(at(-.023,-.008),at(.023,-.01),at(.023,.008),at(-.022,.01),M.cloth,0xbea66b,[.73,.92,.96,.87])
  }
  // The folded lower lip ends at y=1.202. Tuck each clip underneath. Leave the
  // clips on the rail when the last order has been taken down.
  const live=plan.open&&!plan.prep&&!plan.finish
  const orders=!live?[]:plan.breakfast?[1,2]:plan.lunch?[3,2]:plan.evening?[1]:[]
  for(let i=0;i<2;i++){
    const p=shelf.child(i?-.138:-.318,1.1879,-.2221)
    clip(p,i)
    if(i<orders.length)slip(p,uv,orders[i],i?.126:.137,i?.094:.101,
      (i?-.058:.041)+.029*sin(plan.seed+i*7),i?.0144:.0092)
  }
}
