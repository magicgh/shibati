import { M, mix, tint, sin, cos } from '../../math.js'
import { beam } from './timber.js'

// Shade rises out of a rough waterline and collects in deep mortar joints.
// The crest is continuous around each return but picks up under downpipes.
function tide(f,l,r,k,random,clay){
  const n=75,b=.22
  let p=[l,b+.267,-.003]
  for(let i=1;i<=n;i++){
    const x=mix(l,r,i/n),s=(x-k)*2.08
    const y=.512+.117*sin(1.46*x)+.078*cos(3.67*x)+.38*Math.exp(-s*s)+random(-.061,.061)
    const q=[x,y,-.003]
    const c=clay?0x7e5c4c:0x988d72
    const uv=[p[0]/2.45,b/2.45,x/2.45,b/2.45,x/2.45,y/2.45,p[0]/2.45,p[1]/2.45]
    f.face([p[0],b,-.003],[x,b,-.003],q,p,clay?M.brick:M.render,c,
      [.49,.53,.75,.74],uv)
    p=q
  }
}

function runs(f,x,y,z,random,num){
  for(let i=0;i<num;i++){
    const u=x+random(-.096,.096),h=random(.108,.545)
    const width=random(.004,.026),k=z-i*.00048
    const off=random(-.027,.017)
    const c=tint(0x908067,random(.84,1.04))
    let p=[u-width*.3,y,k],q=[u+width,y,k]
    for(let j=1;j<=5;j++){
      const t=j/5,centre=u+off*t+random(-.007,.007),b=y-h*t
      const w=width*random(.3,.81)*(1-.83*t)
      const a=[centre-w,b,k],d=[centre+w,b,k]
      f.face(a,d,q,p,M.render,c,[.66+.26*t,.71+.21*t,.67+.23*t,.64+.24*t])
      p=a;q=d
    }
  }
}

// Thin mud and lime have pulled away from the bamboo ribs, retaining a
// broken edge. The strips fall behind the end studs on either side.
function exposed(f,x,y,a,b,r){
  let p=[x-.03,y,-.008],q=[x+.023,y,-.008]
  const n=Math.floor(b/.042)
  for(let i=1;i<=n;i++){
    const k=i/n,height=y+b*k
    const w=Math.sqrt(sin(k*Math.PI))*a*.46+.032
    const lo=[x-w*r(.76,1.17),height,-.008],hi=[x+w*r(.66,.98),height,-.008]
    f.face(p,q,hi,lo,M.render,0x503c2b,[.69,.72,.82,.68])
    f.face([p[0],p[1]+.006,-.013],[q[0],q[1]+.008,-.013],
      [hi[0],height-.004,-.014],[lo[0],height-.006,-.012],M.wood,
      tint(0x927455,r(.71,1.02)),[.42,.54,.93,.88],[k,0,k,w*2,k+.027,w*2,k+.027,0])
    f.face(p,lo,[lo[0]-.022,height,-.002],[p[0]-.008,p[1],-.002],M.render,
      0xb4a586,.93)
    p=lo;q=hi
  }
  for(const dx of [-.062,.082]){
    f.face([x+dx-.008,y+.071,-.017],[x+dx+.012,y+.073,-.017],[x+dx+.024,y+b-.109,-.017],
      [x+dx,y+b-.094,-.017],M.wood,0x8a6c4b,.85)
  }
}

export function returnMarks(g,side,back,deck,random){
  const left=side<0?-back+.014:.163,right=side<0?-.163:back-.014
  const x=side*(back-.206)
  g.w.detail(2,()=>{
    tide(g,left,right,x,random,side>0)
    for(const u of [-.497,.528])runs(g,side*2.446+u,1.222,-.004,random,6)
    if(side<0){
      exposed(g,-1.808,deck+.176,.512,.532,random)
      // The lateral run turns into the wall before the corner. Leave a
      // slight drop towards the stack and seat the sockets into the lime.
      const x0=-.342,x1=x+.03
      const pos=t=>[mix(x0,x1,t),mix(2.18,2.075,t)-.027*sin(Math.PI*t),-.035]
      let last=pos(0)
      for(let i=1;i<=5;i++){
        const p=pos(i*.2)
        g.bar(last,p,.029,M.metal,0x817b6b,6)
        last=p
        if(i<5){
          g.bar(pos(i*.2-.008),pos(i*.2+.008),.036,M.metal,0x6c675d,6)
          g.box(p[0],p[1],-.019,.026,.105,.047,M.metal,0x5c5040,.9,1)
        }
      }
      g.bar(pos(0),[x0,2.18,.071],.028,M.metal,0x756e5e,6)
      g.wire([x0,2.21,-.037],[-3.187,2.33,-.039],.075,.008,0x39302a,6)
      g.box(-3.187,2.327,-.023,.037,.043,.073,M.metal,0x4d432f)
      g.wire([-3.187,2.33,-.039],[x1,2.124,-.035],.092,.008,0x39302a,7)
      g.bar([x1,2.124,-.035],[x,2.124,.027],.008,M.plain,0x39302a,4)
    }else{
      exposed(g,4.568,deck+.302,.483,.67,random)
    }
  })
}

export function rearMarks(b,h,deck,top,random){
  b.w.detail(1,()=>{
    for(const u of [-h+.072,-.679,.789,h-.098])
      b.box(u,(deck+top)/2,-.008,.083,top-deck,.079,M.wood,0x584433,.88,7)
    const x=-h*.427
    b.box(x,1.721,-.026,1.113,.712,.083,M.wood,0x604735,.88,1)
    b.panel(x,1.723,-.072,.978,.595,M.mesh,0x766d59,.83,[0,0,.85,.52])
    for(let i=-2;i<=2;i++)
      b.box(x+i*.167,1.723,-.076,.025,.601,.019,M.wood,0x6c523a,1,7)
    beam(b,x-.622,x+.628,1.365,-.166,.082,.192,0x887451)
    b.w.detail(2,()=>{
      tide(b,-h+.006,h-.006,x-.502,random,false)
      runs(b,x-.41,1.334,-.007,random,6)
      runs(b,x+.472,1.334,-.007,random,5)
      const drain=h-.489
      b.bar([drain,-.042,-.057],[drain,deck-.167,-.057],.043,M.metal,0x948575,7)
      b.bar([drain,deck-.181,-.057],[drain,deck-.181,.05],.049,M.metal,0x837566,7)
      for(const y of [.432,1.743,2.527]){
        b.bar([drain,y,-.057],[drain,y+.07,-.057],.05,M.metal,0x6f6252,7)
        b.box(drain,y+.031,-.021,.13,.024,.063,M.metal,0x706657,.96,1)
      }
    })
  })
}
