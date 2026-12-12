import { M, PI, sin, cos, mix, rng, tint } from '../../math.js'
import { addCard, cardUV } from '../../inkAtlas.js'
import { beam } from './timber.js'
import { roofRise } from './tiles.js'

const key='q6/charred/wattle', W=144
// Each strip spans two crossings, then disappears under the next pair.
function weave(c){
  const random=rng(3712)
  c.fillStyle='#594831';c.fillRect(0,0,W,W)
  // Draw continuous weft first. Only the exposed runs of warp lie on top.
  const colour=()=>['#b79f75','#aa9164','#988056','#c3ab83','#b69569'][Math.floor(random(0,5))]
  for(let y=0;y<16;y++){
    c.fillStyle=colour()
    c.fillRect(0,9*y,W,random(8.1,9.05))
    for(let i=0;i<17;i++){
      c.fillStyle=i%2?'#ffdeb238':'#37271c39'
      c.fillRect(random(-18,W),9*y+random(0,8),random(14,76),random(.25,1.1))
    }
  }
  for(let x=0;x<16;x++){
    const w=random(8.3,9.2),tone=colour(),u=x*9
    const shift=x<8?x:16-x
    for(let y=-3;y<16;y++){
      if((y+shift+16)%4!==0)continue
      const v=y*9-.52
      c.fillStyle='#1c110e65';c.fillRect(u-.6,v-.4,w+1.2,19.8)
      c.fillStyle=tone;c.fillRect(u,v,w,19)
      const g=c.createLinearGradient(0,v,0,v+19)
      g.addColorStop(0,'#3922188a')
      g.addColorStop(.51,'#dec79410')
      g.addColorStop(1,'#2b1e1762')
      c.fillStyle=g;c.fillRect(u,v,w,19)
      for(let j=0;j<8;j++){
        c.fillStyle=j%2?'#ffdeb232':'#37271c42'
        c.fillRect(u+random(0,w),v+random(0,6),random(.3,1.16),random(6,14))
      }
    }
  }
}
const card={key,label:'竹篾',kind:'vector',w:1,h:1,widthPx:W,heightPx:W,paint:weave,bg:0x96825d,fg:0x45362a}
addCard(key,W,W,weave)

function wattle(f,l,r,b,t,z,random){
  const world=f.w
  let uv=cardUV(world.printed,key)
  if(!world.printed){
    let id=world.labels.indexOf(card)
    if(id<0) id=world.labels.push(card)-1
    uv=[id+.008,.008,.984,.984]
  }
  const n=Math.ceil((r-l)/.48),m=Math.ceil((t-b)/.52)
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const lo=mix(l,r,i/n),hi=mix(l,r,(i+1)/n)
    const y=mix(b,t,j/m),top=mix(b,t,(j+1)/m)
    const k=random(.76,.97)*(j===m-1?.84:1)
    f.panel((lo+hi)/2,(top+y)/2,z,hi-lo,top-y,M.sign,0xffffff,[k*.88,k*.84,k,k*.98],uv)
    if(i>0&&j===0) f.box(lo,(b+t)/2,z-.017,.052,t-b,.068,M.wood,0x5f4532,.92,7)
  }
  f.w.detail(1,()=>{
    for(let i=1;i<=2;i++)beam(f,l,r,mix(b,t,i/3),z-.031,.036,.043,0x846245)
  })
}

// A hinged casement has a front and return bead. The dark rebate and folds
// of the curtain remain behind it, in the thickness of the opening.
export function casement(f,x,y,z,w,h,n,open,random,green=false){
  const g=f.child(x,y,z)
  const colour=green?0x61766b:0x69503c
  const side=w*.5,high=h*.5
  g.panel(0,0,.016,w+.132,h+.13,M.wood,0x352c25)
  g.panel(0,0,.009,w+.026,h+.012,M.cloth,0x221e1a,.71)
  for(const i of [-1,1])g.box(i*(side+.026),0,-.024,.063,h+.086,.091,M.wood,colour,.95,7)
  beam(g,-side-.094,side+.094,-high-.037,-.116,.077,.149,green?0x88806e:0x72543c)
  beam(g,-side-.073,side+.073,high+.033,-.082,.077,.116,colour)
  const d=w/n
  for(let i=0;i<n;i++){
    const angled=i===open
    const angle=angled?.94:0
    const p=g.child(-side+(i+1)*d,0,-.035,-angle).child(-d*.5,0,0)
    const c=tint(colour,random(.87,1.11))
    const glow=!green&&open>=0&&i===0
    const paint=glow?0x9c815f:green?0x435152:0x414944
    p.panel(0,0,0,d-.004,h-.01,glow?M.night:M.glass,paint,[.69,.76,.86,.98])
    for(const s of [-1,1]){
      p.panel((d*.5-.022)*s,0,-.023,.041,h,M.wood,c)
      p.panel(0,(high-.032)*s,-.025,d-.006,.059,M.wood,c)
    }
    if(angled){
      for(const s of [-1,1]){
        p.box((d*.5-.021)*s,0,.002,.04,h,.045,M.wood,c,.91,6)
        p.panel(0,(high-.032)*s,.023,d-.006,.059,M.wood,c)
      }
      const left=-side+i*d
      g.w.detail(1,()=>{
        const t=k=>[left+.008+.019*(1+sin(k*.75))+k*d*.061,high-.018,.005-.018*(k%2)]
        const b=k=>[left+.023+k*d*.048,-high+.038+.023*cos(k*2),.003-.015*(k%2)]
        for(let k=0;k<8;k++)g.face(b(k),b(k+1),t(k+1),t(k),M.cloth,
          0xd6bc8b,k%2?.74:.99,[k*.037,0,.037,.74])
      })
    }
    g.w.detail(1,()=>{
      for(const ay of [-.16,.178]){
        p.panel(0,ay*h,-.022,d-.06,.029,M.wood,c)
        if(angled)p.panel(0,ay*h,.019,d-.071,.029,M.wood,c)
      }
      if(!angled){
        const m=random()<.27?1:0
        p.panel(0,-high+.19*h,-.004,d-.075,.279*h,m?M.cloth:M.glass,
          m?0x968b78:tint(paint,random(.72,1.14)),[.7,.77,1,.89])
      }
    })
  }
}

export function upstairs(f,axes,deck,peak,depth,seed){
  const random=rng(seed^0xad69)
  const [a,b,c,d]=axes
  const z=-.226,y=roofRise(z,peak,depth-.052)-.043
  const h=y-deck
  const g=f.child(0,0,z)
  g.panel(0,(deck+y)*.5,.046,d-a+.172,h+.016,M.plank,0x473729,.77)
  wattle(g,a+.032,b-.036,deck,y,.024,random)
  casement(g,a+.57,deck+1.47,0,.751,.925,2,-1,random)
  g.panel((b+c)/2,(deck+y)/2,0,c-b,h,M.plank,0x917153,[.69,.84,.7,.61])
  g.panel((c+d)/2,(deck+y)/2,.01,d-c,h,M.plank,0x634939,[.6,.73,.91,.69])
  casement(g,(c+d)/2-.025,deck+1.396,-.021,d-c-.37,1.222,4,2,random)
  const centre=(b+c)/2
  g.panel(centre,deck+1.662,-.014,c-b-.26,.719,M.wood,0x503626)
  g.panel(centre,deck+1.662,-.018,c-b-.389,.588,M.glass,0x343530)
  for(let j=-2;j<=2;j++)g.box(centre+j*.163,deck+1.662,-.025,.026,.64,.028,M.wood,0x74543a,1,7)
  beam(g,b+.084,c-.082,deck+1.312,-.097,.061,.124,0x715137)
  beam(g,a-.089,d+.089,deck,-.121,.171,.24,0x56402e)
  beam(g,a-.092,d+.092,y-.139,-.1,.151,.163,0x553f2d)
  for(const x of axes){
    g.box(x,(deck+y)/2,-.016,.136,h,.149,M.wood,0x543d2d,.96,7)
    g.box(x,deck-.02,-.111,.109,.158,.128,M.wood,0x84654c,.98,7)
  }
  g.w.detail(1,()=>{
    for(let i=0;i<10;i++){
      const x=mix(a,d,(i+.5)/10)
      g.box(x,deck-.119,.099,.105,.142,.527,M.wood,0x503c2c,.9,3)
    }
    // A field of split bamboo below the casement, held by uprights.
    g.panel((c+d)/2,deck+.43,-.004,d-c-.216,.598,M.plain,0x33291f)
    for(let j=0;j<17;j++){
      const by=deck+.146+.034*j
      g.face([c+.097,by,-.016],[d-.09,by+.005,-.018],[d-.09,by+.034,-.012],
        [c+.097,by+.029,-.01],M.wood,tint(0x846445,random(.76,1.1)),[.63,.77,1,.93],
        [j*.05,.12,j*.05,2.05,j*.05+.025,2.05,j*.05+.025,.12])
    }
    for(let i=1;i<5;i++)g.box(mix(c,d,i*.2),deck+.436,-.019,.048,.711,.057,M.wood,0x594131,.98,7)
    // Corrugated sheet hung vertically over the old boards. Its nails seat
    // in the horizontal rails behind, which remain visible at the edges.
    for(const v of [.209,1.085])beam(g,b+.043,c-.043,deck+v,-.059,.061,.083,0x7e5c3b)
    let p,q
    for(let i=0;i<=56;i++){
      const x=mix(b+.108,c-.117,i/56),k=-.068-.012*sin(i*PI/2)
      const u=[x,deck+.125+random(-.009,.006),k-.01],v=[x,deck+1.176+.016*cos(i*.069),k]
      if(i)g.face(p,u,v,q,M.metal,0x848375,[.57,.67,.86,.89])
      p=u;q=v
    }
    for(const i of [0,5,12])for(const v of [.209,1.085]){
      const x=mix(b+.108,c-.117,(i+.25)/14)
      g.bar([x,deck+v,-.05],[x,deck+v,-.097],.009,M.metal,0x73523a,5,.013,1)
    }
  })
}
