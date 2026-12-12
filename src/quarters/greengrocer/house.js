import { M, PI, cos, sin, mix, rng, tint } from '../../math.js'
import { repairs } from './traces.js'

const timber=0x674c38, beam=0x4b392c, metal=0x615147, coal=0x302c27, jade=0x4d6559
const rod=(f,a,b,s,c=metal,n=4)=>f.bar(a,b,s,M.metal,c,n)

function window(f,w,r,front=false,open=false){
  const h=front?1.53:1.22, tone=front?jade:timber
  f.panel(0,0,0,w,h,M.wood,beam)
  f.panel(0,0,-.003,w-.09,h-.1,M.glass,open?0x242522:0x51594e,[.78,.86,.42,.5])
  f.panel(0,.31*h,-.007,w-.025,.065,M.wood,tone)
  f.panel(.017,.4*h,-.011,.045,h*.18,M.wood,tone)
  if(front)f.box(0,-h*.5-.022,-.041,w+.127,.09,.116,M.concrete,0x90866e,.84,5)
  else f.panel(0,-h*.5-.022,-.004,w+.127,.09,M.concrete,0x90866e,.84)
  if(!front){
    f.panel(0,-.09*h,-.008,.063,h*.786,M.wood,tone)
    f.panel(0,-.07*h,-.011,w-.1,.041,M.wood,tone)
    return
  }
  f.box(0,h*.5+.047,-.041,w+.205,.125,.151,M.stone,0x847865,.91,5)
  for(const s of [-1,1]){
    const span=w*.48-.024
    const edge=s*(w*.5-.048)
    f.box(edge,-.084*h,-.014,.051,h*.771,.065,M.wood,tone,.91,6)
    const opening=open?(s===1?.41:1.02):s===1?.064:0
    const g=f.child(edge,-.084*h,-.042,-s*opening).child(-s*span*.5,0,0)
    const l=h*.763
    g.box(0,0,0,span,l,.041,M.wood,tint(tone,r(.87,1.15)),.92,0)
    const pane=s>0&&open?0x485144:s===1?0x50514b:0x474e48
    g.panel(0,0,-.024,span-.095,l-.12,M.glass,pane,[.84,.93,.69,.51])
    g.panel(0,.12,-.027,span,.067,M.wood,tone)
    g.panel(0,-.28,-.028,span,.043,M.wood,tone)
    if(open){
      g.panel(0,0,.023,span-.095,l-.12,M.glass,pane,.64)
      g.panel(0,.12,.027,span,.066,M.wood,tone)
      g.panel(0,-.28,.027,span,.043,M.wood,tone)
    }
    f.w.detail(1,()=>{
      g.box(0,-l*.46,-.03,span,.074,.031,M.wood,tone,.83,5)
      for(const y of [-.418,.382])g.box(s*span*.446,y,-.03,.046,.091,.021,M.metal,metal,.91,1)
      g.box(-s*span*.453,-.045,-.038,.045,.097,.036,M.metal,0x988456,.84,5)
      for(let j=0;j<5;j++){
        const x=r(-.42,.43)*span,y=[-.292,.102,-.561][j%3]
        g.panel(x,y,y<-.4?-.048:-.031,r(.023,.075),r(.006,.016),M.wood,0x866747)
      }
    })
  }
  f.w.detail(1,()=>{
    const h0=-h*.46,h1=h*.29
    for(let j=1;j<9;j++){
      const x=w*(j/9-.5)
      f.panel(x,(h0+h1)*.5,-.011,.017,h1-h0,M.metal,0x665a4c)
    }
    f.panel(.014,-.023,-.015,w-.05,.036,M.metal,metal)
    const strip=w*.0495
    if(open)for(let j=0;j<7;j++){
      const x=-w*.421+j*strip
      const y=-.644+r(-.04,.046)
      const corner=(u,v)=>[x+u*strip,v? .417:y+.017*sin(u+j),-.0075]
      f.face(corner(0,0),corner(1,0),corner(1,1),corner(0,1),M.laundry,0x9d876b,[.54,.65,.42,.49],[j/7,.997,1/7,.003])
    }
  })
}

function roof(f,w,d,r){
  const a=w*.5,edge=5.626,h=5.85,ridge=d*.496,top=6.948,front=-.41
  const tile=0x54524a
  for(const s of [-1,1]){
    const x=s*(a-.003)
    f.face([x,h-.008,0],[x,h-.008,d],[x,top,ridge],[x,top,ridge],M.brick,0x827a66,.76)
    f.face([x,edge-.082,front],[x,edge-.082,0],[x,h,0],[x,edge,front],M.wood,timber,.77)
    const side=f.child(x,0,ridge,-PI*.5*s)
    side.panel(0,6.213,-.004,.453,.274,M.plank,0x38332e,.81)
    side.panel(0,6.375,-.009,.518,.068,M.wood,beam)
    for(let i=-1;i<=1;i++)side.panel(.13*i,6.213,-.013,.031,.263,M.wood,timber)
  }
  const knot=front+(h-edge)*(ridge-front)/(top-edge)
  f.face([-a,edge,front],[a,edge,front],[a,top,ridge],[-a,top,ridge],M.roof,tile,.93,[0,0,w/1.58,(ridge-front)/1.58])
  f.face([-a,top,ridge],[a,top,ridge],[a,h,d],[-a,h,d],M.roof,tint(tile,.86),.94,[0,0,w/1.58,(d-ridge)/1.58])
  f.box(0,top+.036,ridge,w,.102,.191,M.roof,0x686257,.92,4)
  f.box(0,edge-.051,(front+knot)*.5,w-.037,.113,knot-front,M.wood,beam,.76)
  f.floor(0,h-.013,d*.5,w-.003,d,M.wood,beam,.69)
  f.box(0,h-.075,d-.052,w-.035,.157,.121,M.wood,beam,.71)
  f.w.detail(1,()=>{
    for(let j=0;j<29;j++){
      const x=w*((j+.5)/29-.5),p=front+r(-.061,-.005),y=edge+(p-front)*.52
      f.box(x,y-.009,p+.045,w/29-.006,r(.035,.053),.103,M.roof,tint(tile,r(.82,1.28)),1,5)
      if(j%3===1)f.box(x,edge-.132,-.128,.079,.082,.477,M.wood,timber,.67,3)
    }
    // A short sheet of salvaged metal overlaps a leaking corner.
    for(let i=0;i<11;i++){
      const x=-a+.04+i*.086,u=x+.086
      const p=(x,z,i)=>[x,mix(edge,top,(z-front)/(ridge-front))+.005+.016*(i%2),z]
      const z=front-.021
      f.face(p(x,z,i),p(u,z,i+1),p(u,1.056,i+1),p(x,1.056,i),M.metal,tint(0x777569,r(.85,1.12)))
    }
  })
}

// The short canvas is clamped to angle irons. Slight discrepancies between
// the rail, the sagging front seam and the old hem survive at eye level.
function shade(f,w,r){
  const n=21,span=w-.142,a=span/2
  const tone=0x5e7271
  function point(i,j){
    const x=span*(i/n-.5),u=Math.abs(x/a)
    const z=[.018,-.436,-.866][j]
    const sag=(1-u*u)*(.049+.026*j)
    return [x,2.913-.187*j-sag+.018*sin(i*1.93+j*.28)-.027*u,z+.013*cos(i*.56)]
  }
  for(let i=0;i<n;i++){
    for(let j=0;j<2;j++){
      const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1)
      f.face(a,b,c,d,M.cloth,tint(tone,r(.88,1.051)),[.59+.13*j,.55+.14*j,.84,.91],[i*.114,j*.28,.114,.28])
    }
    const low=k=>{
      const [x,y,z]=point(k,2)
      return [x+.012*sin(k),y-.121-.051*sin(k*.76)-.028*cos(k*.37),z-.012+.019*sin(k*1.314)]
    }
    const p=point(i,2),q=point(i+1,2)
    f.face(low(i),low(i+1),q,p,M.cloth,tint(tone,r(.75,.94)),[.93,.86,.64,.76])
    f.w.detail(1,()=>{
      const hem=k=>{const [x,y,z]=low(k);return [x,y+.018,z-.006]}
      const edge=k=>{const [x,y,z]=low(k);return [x,y,z-.006]}
      f.face(edge(i),edge(i+1),hem(i+1),hem(i),M.cloth,0x9b9070,.85)
    })
  }
  for(const s of [-1,1]){
    const x=s*(a-.082)
    rod(f,[x,2.133,.034],[x,2.422,-.849],.018)
    rod(f,[x,2.819,.041],[x,2.429,-.851],.016)
    rod(f,[x,2.257,-.38],[x,2.651,-.375],.012)
  }
  rod(f,[-a,2.421,-.839],[a,2.421,-.839],.018)
  rod(f,[-a,2.358,-.364],[a,2.358,-.364],.019)
  f.w.detail(1,()=>{
    f.wire([-a+.03,3.396,-.111],[a-.027,3.543,-.115],.289,.014,coal,10)
    f.wire([-a+.017,3.377,-.112],[a-.054,3.59,-.124],.213,.008,0x534435,8)
    for(const s of [-1,1]){
      const x=s*(a-.037),y=s===-1?3.369:3.518
      rod(f,[x,y,.038],[x,y,-.128],.022)
      rod(f,[x,y-.023,-.115],[x,y+.083,-.115],.031,0xb3a68c,6)
    }
  })
}

export function house(f,width,depth,seed){
  const r=rng(seed^32518)
  const w=width-.066,d=depth-.069,a=w*.5,h=5.85,inner=1.42
  const grey=0x887e6c
  f.box(0,-1.16,d*.5,w,2.448,d,M.block,0x706456,[.34,.42,.73,.71])
  f.box(0,1.493,(d+inner)*.5,w,2.858,d-inner,M.brick,grey,[.48,.56,.83,.68],6)
  f.box(0,(h+2.922)*.5,d*.5,w,h-2.922,d,M.brick,grey,[.87,.99,.68,.61],6)
  f.box(0,2.705,inner*.5,w,.434,inner,M.concrete,0x70634f,.79,2)
  f.box(0,3.008,.041,w+.032,.154,.277,M.concrete,0x928471,.92,1)
  for(const s of [-1,1]){
    const x=s*(a-.102)
    f.box(x,1.276,inner*.5,.204,2.424,inner,M.peel,0x9d917b,[.46,.52,.86,.81],6)
    f.box(x,.298,-.012,.231,.521,.132,M.block,0x6c6050,.75,1)
    f.box(x,1.432,-.023,.122,1.824,.097,M.wood,timber,.89,7)
    f.box(s*(a-.231),1.254,.229,.062,2.388,.067,M.metal,metal,.73,6)
    const side=f.child(s*a,0,d*.5,-s*PI*.5)
    side.panel(0,.394,-.003,d,.711,M.block,0x726a57,.65)
    side.panel(0,2.901,-.004,d,.12,M.concrete,0x857a62)
    f.w.detail(1,()=>window(side.child(s*d*.231,4.454,-.004),1.024,r))
    side.panel(s*d*.267,1.987,-.004,.773,.431,M.wood,beam)
    side.panel(s*d*.267,1.987,-.008,.712,.372,M.mesh,coal)
    f.w.detail(1,()=>{
      for(let i=0;i<8;i++){
        const x=r(-.43,.43)*d,y=r(.69,1.74),k=r(.032,.25)
        side.face([x-k*.5,.739,-.006],[x+k*.5,.739,-.006],[x+k*.19,y,-.006],[x-k*.38,y-.024,-.006],
          M.brick,0x776c57,[.56,.49,.87,.89])
      }
    })
  }
  const rear=f.child(0,0,d,PI)
  rear.panel(0,.363,-.005,w,.611,M.block,0x665d4c,.64)
  rear.panel(-.722,1.102,-.008,1.077,2.082,M.plank,timber,.79)
  rear.box(-.722,2.197,-.024,1.27,.137,.073,M.concrete,grey,.76,1)
  rear.panel(-.722,1.734,-.012,.812,.45,M.mesh,coal,.81)
  for(const s of [-1,1])window(rear.child(s*w*.193,4.397,-.004),1.214,r)
  window(rear.child(w*.223,1.746,-.004),.989,r)
  window(f.child(-.911,4.411,-.011),1.482,r,true,true)
  window(f.child(1.063,4.398,-.011),1.271,r,true,false)
  roof(f,w,d,r)
  shade(f,w,r)
  repairs(f,w,d,rng(seed^2016))
  f.panel(0,1.246,inner-.005,w-.368,2.385,M.peel,0x8e8065,[.39,.41,.49,.38])
  f.panel(1.238,1.068,inner-.012,1.637,1.958,M.tile,0xc7bba3,.58)
  f.box(.003,1.14,1.363,.792,2.162,.075,M.plank,timber,[.52,.49,.72,.68],5)
  f.panel(.003,1.816,1.322,.599,.438,M.mesh,coal)
  f.box(-.273,1.085,1.303,.054,.129,.068,M.metal,0x907c55,.82,1)
  f.box(0,2.389,.236,w-.332,.229,.202,M.shutter,0x776f5c,.76,0)
  f.w.detail(1,()=>{
    const x=-a+.318
    rod(f,[x,.087,-.062],[x,2.917,-.062],.033,0x787765,6)
    for(const y of [.381,1.845,2.71])f.box(x,y,-.048,.105,.041,.126,M.metal,metal,.88,5)
    for(let i=0;i<20;i++){
      const x=r(-a+.14,a-.14),h=r(.031,.311),u=r(.013,.104)
      f.face([x,3.098,-.003],[x+u,3.098,-.003],[x+u*.62,3.098+h,-.003],[x+u*.19,3.06+h,-.003],M.brick,0x756749,[.54,.49,.99,.95])
    }
  })
}
