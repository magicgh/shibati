import { M, TAU, cos, sin, rng, tint } from './math.js'

// Worn molded pull on an older upright two-door unit. The recessed dark
// well is surrounded by stepped trim. Its ends are rounded into the grip.
export function doorPull(q,height,side){
  const f=q.child(-.283,height,-.275)
  const at=(j,rx,ry,z)=>{
    const a=j*TAU/20,u=cos(a),v=sin(a)
    const edge=t=>Math.sign(t)*Math.pow(Math.abs(t),.486)
    return [-.029+rx*edge(u),ry*edge(v),z]
  }
  for(let i=0;i<20;i++){
    const rim=k=>at(k,.052,.096,-.00071)
    const inset=k=>at(k,.043,.086,-.0021)
    f.face(rim(i),rim(i+1),inset(i+1),inset(i),M.plain,0x898365,[.68,.97,.83,.71])
    f.face([-.028,0,-.0012],inset(i),inset(i+1),inset(i+1),M.plain,0x474737,[.526,.783,.813,.813])
  }
  for(const j of [-1,1]){
    const center=j*.082
    f.box(.002,center,-.009,.041,.031,.023,M.plain,0x9b987f)
    f.bar([0,center,-.011],[0,center,-.038],.0174,M.plain,0xa5a185,10,.0197,true)
    f.bar([.019,center,-.011],[.022,center,-.011],.004,M.metal,0x787157,7,.0038,1)
  }
  let prev
  // Rounded grip with an offset brushed-aluminium face. Broad palms wear
  // the center differently on the freezer and the larger lower door.
  const profiles=[
    [-.103,.009,-.028],[-.099,.015,-.03],[-.089,.019,-.032],[-.067,.0182,-.035],
    [-.038,.0162,-.038],[0,.0153,-.039],[.049,.016,-.037],[.077,.0186,-.035],
    [.09,.0188,-.032],[.099,.015,-.03],[.103,.009,-.028]
  ]
  for(const [k,[v,r,z]] of profiles.entries()){
    const row=[]
    for(let i=0;i<12;i++){
      const a=i*TAU/12
      row.push([r*sin(a),v,z-.682*r*cos(a)])
    }
    if(prev)for(let i=0;i<12;i++){
      const j=(i+1)%12
      const trim=(i===0||i===11)&&k>=3&&k<=8
      const sheen=.98+.087*cos(v*22+side)+.156*cos((i+1)*TAU/12)
      f.face(prev[i],prev[j],row[j],row[i],trim?M.glass:M.plain,
        trim?0x9b9a89:0xcac4a7,[sheen*.89,sheen,sheen*1.057,sheen*1.015])
    }
    if(!k||k===profiles.length-1)for(let i=0;i<12;i+=2){
      f.face([0,v,z],row[i],row[i+1],row[(i+2)%12],M.plain,0xbbb899,k?1.072:.71)
    }
    prev=row
  }
  f.w.detail(3,()=>{
    const r=rng(77312+side)
    for(let i=0;i<34;i++){
      const x=r(.018,.051),y=r(-.081,.081),d=r(.001,.016),v=r(.00041,.002)
      f.face([x,y,-.00037],[x+d,y+.001,-.00037],[x+d*.65,y+.001+v,-.00037],
        [x-.002,y+v,-.00037],M.plain,i%3?0xb5a388:0x978e73,.94)
    }
  })
}

// A dark ferrite ring, domed plastic cover and a small scratched center.
// Each first ring touches the paper or bare enamel under it.
export function magnet(f,x,y,z,c,seed){
  const q=f.child(x,y,z)
  const r=.0156
  const axis=(lo,hi,a,b,m,color,cap=false)=>q.bar([0,0,-lo],[0,0,-hi],a,m,color,16,b,cap)
  axis(0,.0022,r*.866,r*.852,M.metal,0x474238)
  axis(.0022,.0046,r,r,M.plain,tint(c,.74))
  axis(.0046,.0082,r,r*.916,M.plain,c)
  axis(.0082,.0098,r*.916,r*.791,M.glass,tint(c,1.115))
  axis(.0098,.011,r*.791,r*.097,M.glass,c,1)
  const u=seed*.518
  for(let i=0;i<6;i++){
    const p=(a,r,z)=>[r*cos(a),r*sin(a),z]
    const a=u+i*.161
    q.face(p(a,.009,-.01038),p(a+.156,.009,-.01038),
      p(a+.156,.0082,-.01046),p(a,.0083,-.01046),M.plain,0xecd3a2,.83)
  }
}

// Flexible seals and exposed hardware in the slender gap between doors.
export function seams(q){
  for(const side of [-1,1]){
    q.box(0,1.157+.0063*side,-.255,.729,.005,.022,M.plain,0x6c6756)
    q.box(0,1.157+.0032*side,-.25,.724,.0021,.019,M.plain,0x32332b)
    const p=q.child(.326,1.157+.008*side,-.248)
    p.box(0,0,0,.059,.0065,.029,M.glass,0x928874)
    p.bar([-.018,0,-.012],[-.018,0,-.018],.0028,M.glass,0x706a57,6,.0026,1)
  }
  q.bar([.341,1.141,-.245],[.341,1.174,-.245],.0094,M.glass,0x8f8975,10,.0095)
  q.bar([-.37,.103,.121],[-.396,.103,.121],.012,M.plain,0x332d20,7,.0094,1)
  // Cable enters from the side of an older surface-mounted outlet.
  q.box(-.439,1.943,.303,.073,.106,.025,M.plain,0xa59c87)
  q.box(-.439,1.925,.237,.037,.039,.014,M.plain,0x39302a)
  for(const side of [-1,1]){
    q.bar([-.439+side*.029,1.982,.26],[-.439+side*.029,1.982,.255],.0033,M.metal,0x6a664d,7,.0031,1)
  }
  const g=q.child(-.439,1.98,.255)
  g.box(0,0,0,.027,.024,.011,M.plain,0x988f79)
  g.box(0,.002,-.006,.023,.021,.01,M.plain,0xd6c8a8)
}

export function fridgeRub(q){
  const rand=rng(41791)
  for(const side of [-1,1]){
    const z=-.27618
    for(let i=0;i<32;i++){
      const h=(i%4?1.151:.123)+(i%4?.015:0)+rand(.004,.019)
      const u=rand(-.343,.306),w=rand(.002,.012),d=rand(.0009,.004)
      const base=side<0?0x906c49:0x61462e
      q.face([u,h,z],[u+w,h+d,z],[u+w*.68,h+2.1*d,z],[u-.002,h+d,z],M.plain,base,.93)
    }
  }
  // Pale island from an older sticker, with scattered traces of glue.
  for(let i=0;i<32;i++){
    const x=.217+i*.0037,y=.752+.087*(x-.24),w=.00394
    const v=y+rand(.049,.055)
    q.face([x,y,-.27551],[x+w,y+.00032,-.27551],[x+w,v,-.27551],[x,v+.0002,-.27551],
      M.plain,i%4?0xd9d5b9:0xd5cfb3,1.006)
    if(i%3===1)q.panel(x,v,-.27586,.0028,rand(.002,.008),M.plain,0xb69e70)
  }
}
