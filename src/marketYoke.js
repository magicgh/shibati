import { M, TAU, cos, sin, tint } from './math.js'
import { cylinder, aluminium } from './interiorProps.js'
import { basketFruit } from './fruitTree.js'
import { paving } from './coldFood/paving.js'
import { hamper } from './marketWeave.js'
import { ticket } from './marketInk.js'
import { jot } from './handwriting.js'

const poleY=1.271,spread=.579
const wood=0x765432,green=0x35726a,rope=0xad8551

// A graduated brass spring scale. Draw its dial on one tile in the same
// static atlas as the paper slips, with a separate hand above the glass.
function dial(ctx,w,h){
  ctx.translate(w/2,h/2)
  ctx.fillStyle='#d6c58d'
  ctx.fillRect(-w/2,-h/2,w,h)
  ctx.fillStyle='#f1e4c0'
  ctx.beginPath();ctx.arc(0,0,112,0,TAU);ctx.fill()
  for(let i=0;i<100;i++){
    ctx.save()
    const a=TAU*i/100
    ctx.rotate(a)
    ctx.fillStyle=i%10?'#26261f':'#9b3018'
    ctx.fillRect(-.8,-108,i%5?1.3:2.8,i%10===0?15:i%5?12:7)
    ctx.restore()
    if(i%10===0)jot(ctx,String(i/10),78*sin(a)-10,-78*cos(a)-11,20,23,'#211b15','pen',7421+i,.026,'pen')
  }
  jot(ctx,'公斤',-23,-53,46,21,'#992214','pen',7234,.022,'pen')
  jot(ctx,'10',-15,33,30,21,'#342f21','pen',2701,.021,'pen')
}

function scale(f){
  const g=f.child(0,.536,-.113,-.061)
  for(const s of [-1,1])for(const t of [-1,1])g.box(s*.099,.017,t*.083,.043,.031,.038,M.plain,0x42392d)
  g.box(0,.04,0,.267,.042,.213,M.metal,0x2b514b)
  g.box(0,.059,0,.251,.024,.204,M.metal,green)
  g.box(0,.121,.025,.117,.155,.128,M.metal,green)
  const p=g.child(0,.159,-.095)
  p.bar([0,0,-.019],[0,0,.094],.12,M.metal,green,32,.103,true)
  p.bar([0,0,-.021],[0,0,-.029],.12,M.glass,0xbab39d,32,.113,1)
  const id=f.w.labels.push({label:'公斤',key:'market/scale',widthPx:230,heightPx:230,paint:dial,kind:'vector',w:.222,h:.222,bg:0xdcc893,fg:0x2c2115})-1
  const point=a=>[.108*cos(a),.108*sin(a),-.0296]
  for(let i=0;i<32;i++){
    const a=TAU*i/32,b=TAU*(i+1)/32
    const uv=[a,b].map(t=>[.5+.493*cos(t),.5+.493*sin(t)])
    p.face(point(a),point(b),[0,0,-.0296],[0,0,-.0296],M.sign,0xffffff,1,
      [id+uv[0][0],uv[0][1],id+uv[1][0],uv[1][1],id+.5,.5,id+.5,.5])
  }
  p.face([-.003,-.032,-.031],[.004,-.032,-.031],[.001,.097,-.031],[-.001,.097,-.031],M.plain,0xa62c1c)
  p.bar([0,0,-.03],[0,0,-.038],.011,M.metal,0x745236,9,.008,1)
  cylinder(g,0,.181,.02,.042,.086,green,M.metal,12,.036)
  cylinder(g,0,.244,.02,.031,.047,0xb0aa97,M.glass,14)
  aluminium(g.child(0,.29,.02),[[0,.058,.6],[.012,.098,.73],[.041,.174,.97],
    [.055,.185,1.12],[.056,.18,.96],[.043,.168,.86],[.016,.097,.78],[.014,.001,.88]],0xb2a996,24)
}

function shoulder(f,x,half=.806){
  const p=(u,k,d)=>{
    const t=u/half
    return [u,poleY-.094*t*t+.019*k+.003*cos(u*4)+.004*d,.119+.029*d+.013*t]
  }
  for(let i=0;i<32;i++){
    const a=half*(i/16-1),b=half*((i+1)/16-1)
    const col=i%9?0xb68f56:0x926233
    for(const t of [-1,1]){
      f.face(p(a,-1,t),p(b,-1,t),p(b,1,t),p(a,1,t),M.wood,col,[.71,.72,1.024,.98])
      f.face(p(a,t,-1),p(b,t,-1),p(b,t,1),p(a,t,1),M.wood,tint(col,t===1?1.173:.674))
    }
  }
  for(const s of [-1,1]){
    const u=half*s
    f.face(p(u,-1,-1),p(u,-1,1),p(u,1,1),p(u,1,-1),M.wood,0x87522c)
    for(let j=0;j<8;j++){
      const t=x*s+j*.006-.02
      const a=p(t,1.11,-1.06),b=p(t+.003,1.1,1.05),c=p(t+.003,-1.072,-1.04),d=p(t+.004,-1.11,1.04)
      for(const [u,v] of [[a,b],[a,c],[b,d],[c,d]])f.bar(u,v,.0035,M.cloth,j%3?rope:0x654221,4)
    }
    const [a,b,c]=p(x*s,-1.088,0)
    f.bar([a,b,c],[a,poleY-.156,c],.012,M.cloth,0x644323,7,.016,1)
  }
}

// A removable serving board lies across two separate loads. The bamboo
// rests in forked sticks at the ends, leaving the centre clear for ladling.
// Each sling runs down the outside of the board, then under its own basket.
export function carryingStand(f,width,depth,seat,seed,rise=1.38,offset=0){
  const touch=paving(f),half=width*.5-.012,end=half-.078
  const z0=.119+offset,leg=half-.022
  const y=rise-.094*(end/half)**2
  shoulder(f.child(0,rise-poleY,offset),end,half)
  for(const s of [-1,1]){
    const x=s*width*.251,hook=s*end,z=z0+.013*hook/half
    const r=Math.min(width*.217,depth*.407),base=r*(s>0?.803:.852)
    const height=Math.min(.393+.072*cos(seed+s),seat-.081),bottom=seat-height-.012
    const color=tint(s===1?0x996b3e:0xb38247,.91+.118*sin(seed+5*s))
    const twine=s>0?0x917248:0x775232
    // Two independent folding stools follow the eroded paving.
    for(const a of [-1,1]){
      const pz=a*base*.63
      for(const t of [-1,1]){
        const px=x+t*base*.78,ground=touch(px,pz,.023,.023)
        f.bar([px,ground+.014,pz],[x-t*base*.72,bottom-.012,pz+.022*t],.019,M.wood,wood,5)
        f.box(px,ground+.009,pz,.048,.027,.047,M.wood,0x47311e)
      }
      f.bar([x,bottom*.5,pz-.031],[x,bottom*.5,pz+.032],.009,M.metal,0x685544,6,.011,true)
    }
    f.box(x,bottom-.016,0,base*2+.024,.032,base*1.91,M.plank,0x805434)
    hamper(f.child(x,bottom,0,.215*s),r,height,base,seed+s,color,.021)
    cylinder(f,x,seat-.017,0,r+.01,.031,0x714829,M.wood,26)
    const post=s*leg
    f.bar([post,seat-.04,z],[hook,y+.004,z],.016,M.wood,0x89633d,7)
    f.bar([x+s*r*.78,seat-.046,z],[post,seat-.046,z],.023,M.wood,wood,5)
    for(const a of [-1,1]){
      f.bar([hook,y-.046,z],[hook,y+.035,z+a*.043],.009,M.wood,wood,5)
      const front=a*depth*.47
      const points=[[hook,rise-.156,z],[s*(half+.004),seat+.04,front],
        [x+s*r*.63,seat-.038,a*r*.81],[x+s*base*.57,bottom-.023,a*base*.86]]
      for(let j=1;j<points.length;j++)f.bar(points[j-1],points[j],.0065,M.cloth,twine,5)
      f.w.detail(1,()=>{
        for(let j=0;j<4;j++){
          const u=seat+.029+j*.006
          f.bar([s*(half-.016),u,front-.005],[s*(half+.011),u-.003,front+.007],.004,M.cloth,rope,4)
        }
      })
    }
    const u=x+s*base*.57
    f.bar([u,bottom-.024,-base*.86],[u,bottom-.024,base*.86],.0065,M.cloth,twine,5)
  }
}

function stage(f,x,h){
  // Two collapsible low supports prevent water and grit getting through
  // the bottoms of the panniers. The baskets themselves take the weight.
  const g=f.child(x,0,0,.062*x)
  for(const s of [-1,1]){
    const z=s*.167
    g.box(0,h-.022,z,.498,.044,.108,M.wood,0x90693f)
    for(const t of [-1,1]){
      g.bar([.214*t,.004,z],[.151*t,h-.022,z],.022,M.wood,wood,5)
      g.box(t*.182,.067,0,.029,.041,.365,M.wood,0x77543a)
    }
  }
}

export function yokeFrame(f,s){
  const h=s.height
  for(const side of [-1,1]){
    const x=side*spread
    stage(f,x,h)
    const g=f.child(x,h,0,side*.063)
    hamper(g,.33,.324,.257,19231+side,side>0?0x956137:0xaf844d)
    cylinder(g,0,.021,0,.249,.224,side>0?0x56422a:0x634931,M.cloth,28,.289)
    const apex=[x,poleY-.156,.119+.009*side]
    for(let i=0;i<3;i++){
      const a=TAU*i/3-.537
      const px=.331*cos(a),pz=.331*sin(a)
      const u=[x+px,h+.326,pz],v=[x+px*1.03,h+.442,pz*1.03]
      f.bar(u,v,.0066,M.cloth,0x85633b,5)
      f.bar(v,apex,.0054,M.cloth,rope,4)
      f.bar([x+px*.926,h+.248,pz*.926],u,.0096,M.cloth,0x765a31,5)
      f.bar([x+px*.891,h+.32,pz*.891],u,.013,M.cloth,0x85602b,5)
    }
  }
  // Rest the carrying pole on a notched central staff. The board below
  // the scale is narrow enough for the two baskets to clear it.
  for(const s of [-1,1]){
    const x=s*.153
    f.box(x,.255,.006,.041,.504,.392,M.wood,0x76604b)
    f.box(0,.393,s*.179,.312,.057,.047,M.wood,0x51412c)
  }
  f.box(0,.512,-.01,.367,.048,.452,M.wood,wood)
  f.box(0,.875,.144,.052,.749,.053,M.wood,0x684b32)
  f.box(0,1.231,.12,.091,.058,.129,M.wood,0x744e2e)
  for(const s of [-1,1])f.bar([0,.652,.149],[s*.155,.506,.148],.014,M.wood,wood,5)
  shoulder(f,spread)
  scale(f)
  for(const side of [-1,1])f.box(side*.133,.427,-.218,.024,.099,.057,M.wood,0x815532)
  ticket(f.child(0,.427,-.241),'sweet',.441,.127,-.037,.127,3792)
}

const harvest=[
  ['orange','apple'],['apple','orange'],['orange','apple'],['apple','orange'],
  ['plum','loquat'],['peach','plum'],['plum','peach'],['pear','peach'],
  ['apple','pear'],['persimmon','pomelo'],['mandarin','pomelo'],['mandarin','pomelo']
]

export function yokeStock(f,c,remaining,open){
  for(const side of [-1,1]){
    const g=f.child(side*spread,.245,0)
    if(open){
      const kind=harvest[c.month][side>0?1:0]
      const fill=remaining*(side>0?.9:1)
      g.w.detail(1,()=>basketFruit(g,kind,.299,fill,24531+137*c.index+side))
    }else{
      const n=23
      const p=i=>{
        const a=TAU*i/n
        return [.322*cos(a),.086+.0019*cos(i*2.732),.322*sin(a)]
      }
      for(let i=0;i<n;i++)g.face(p(i),p(i+1),[0,.069,0],[0,.069,0],
        M.cloth,i%5?0x68736c:0x7e836c,[.93,1.021,.723,.723])
    }
  }
}
