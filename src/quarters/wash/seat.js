import { M, PI, TAU, cos, sin, tint, rng, clamp } from '../../math.js'

import { pipe as line, skin } from './surfaces.js'

const metal=0x7d796c, steel=0xaba894, black=0x282723, cherry=0x714235, rim=0x443832
// A rolled edge over metal and plywood. The crown sags between the two
// supports and only the top panel has a crease sewn across it.
function pad(f,profile,b,r){
  const c=tint(cherry,r(.963,1.019))
  const sections=[-1,-.978,-.91,-.47,0,.451,.916,.984,1]
  const pt=(j,u)=>{
    const [x,h,w=1]=profile[j],k=j/(profile.length-1)
    const crease=.006*cos(k*19+.56)*Math.abs(u)**3
    return [x,h-(Math.abs(u)**24)*.055-.011*sin(PI*k)*(1-u*u)+crease,b*w*u]
  }
  skin(f,profile.map((_,i)=>sections.map(u=>pt(i,u))),M.plain,()=>c,(j,i)=>
    .99-.13*Math.abs(sections[i])**7-.024*cos(j*1.4+sections[i]*2))
  for(let j=1;j<profile.length;j++){
    for(const s of [-1,1]){
      const p=pt(j-1,s),q=pt(j,s),bot=([x,h,z])=>[x,h-.051,z*.966]
      f.face(bot(p),bot(q),q,p,M.plain,0x4b312b)
      f.w.detail(2,()=>{
        const pipe=([x,h,z])=>[x,h+.012,z*1.004]
        f.bar(pipe(p),pipe(q),.0048,M.plain,0x9d7252,4)
      })
    }
    const base=(i,s)=>{
      const [x,h,w=1]=profile[i]
      return [x,h-.1065,b*w*s*.966]
    }
    f.face(base(j-1,-1),base(j,-1),base(j,1),base(j-1,1),M.wood,0x46342b,.77)
  }
  for(const j of [0,profile.length-1]){
    const [x,h,w=1]=profile[j]
    const bottom=u=>[x,h-.106,b*w*u*.966]
    for(let i=1;i<sections.length;i++){
      const a=sections[i-1],d=sections[i]
      f.face(bottom(a),bottom(d),pt(j,d),pt(j,a),M.plain,0x57372c,.95)
    }
  }
}

function lounge(f,r){
  pad(f,[[.272,.721,.728],[.305,.749,.772],[.393,.753,.908],[.481,.718,.996],
    [.604,.64],[.742,.529],[.801,.496],[.836,.468]],.25,r)
  pad(f,[[.817,.467],[.852,.488],[.995,.499],[1.159,.526],[1.253,.521],
    [1.299,.489,.97],[1.321,.459,.934]],.254,r)
  pad(f,[[1.318,.453],[1.343,.469],[1.465,.417],[1.661,.302,.947],
    [1.712,.271,.921],[1.744,.24,.908]],.231,r)
  for(const s of [-1,1]){
    const z=.203*s
    line(f,[[.364,.61,z],[.407,.114,z],[.427,.054,z],[.476,.027,z],[1.267,.027,z],
      [1.303,.062,z],[1.3,.119,z],[1.174,.423,z]],.022,metal,6)
    line(f,[[.336,.624,z],[.612,.508,z],[.825,.371,z],[1.25,.402,z],[1.736,.147,z]],.021,steel,6)
    line(f,[[.45,.05,z],[.752,.424,z]],.019,metal)
    line(f,[[1.204,.058,z],[1.688,.148,z]],.018,metal)
    for(const x of [.5,1.227])f.box(x,.014,z,.106,.028,.071,M.plain,black,.74,4)
    for(const [x,y] of [[.624,.49],[1.181,.409]])f.bar([x,y,z],[x,y,s*.298],.019,M.metal,metal,5)
    const a=.295*s
    line(f,[[.624,.49,a],[.704,.637,a],[.775,.669,a],[1.114,.67,a],[1.171,.635,a],[1.181,.409,a]],.018,steel,6)
    f.box(.922,.687,a,.483,.049,.076,M.wood,0x6d4830,.93)
    for(const [x,h] of [[.625,.49],[1.181,.409],[1.293,.374],[.818,.363]]){
      f.bar([x,h,s*.186],[x,h,s*(h>.4?.31:.231)],.026,M.metal,rim,6,.026,'end')
      f.bar([x,h,s*.223],[x,h,s*(h>.4?.314:.237)],.012,M.metal,steel,5,.01,'end')
    }
  }
  for(const [x,h] of [[.437,.054],[1.255,.042],[1.719,.143]])f.bar([x,h,-.226],[x,h,.226],.019,M.metal,metal,6,.02,true)
  f.box(1.72,.144,0,.094,.028,.509,M.wood,0x5d3b29,.91)
  f.w.detail(3,()=>{
    for(let j=0;j<19;j++){
      const x=r(.708,1.148),y=r(.671,.705),len=r(.004,.023)
      f.face([x,y,-.3338],[x+len,y-.004,-.3338],[x+len*.6,y+.002,-.3338],[x,y+.005,-.3338],M.wood,0x936b49,.84)
    }
  })
}

// The bowl is one hollow surface. Only the end facing the chair drops into
// a saddle. A plughole at the low point aligns with the tailpiece underneath.
function bowl(f){
  const points=[
    [.038,.503,0],[.132,.511,0],[.203,.573,.17],[.243,.69,.68],
    [.268,.777,1],[.266,.803,1],[.251,.813,1],[.234,.804,1],
    [.227,.773,.97],[.187,.631,.35],[.124,.552,0],[.037,.539,0]
  ]
  const enamel=0xd7d5ba,colors=[0x8a8f81,0xb5b5a3,0xc2c4b0,enamel,0x49584f,
    0x5d796f,0xe5e3ca,0xe0dfca,0xc0c7b6,0xa9ac99,0x8d9280]
  function point(i,a){
    const [rad,h,shape]=points[i]
    const X=cos(a),Z=sin(a),neck=clamp((X-.84)/.16)**1.13
    return [rad*X,h-.092*neck*shape,rad*Z*(1+.126*shape)]
  }
  const n=26
  const rings=points.map((_,i)=>Array.from({length:n},(_,j)=>point(i,j*TAU/n)))
  for(const [a,b] of [[0,4],[4,6],[6,11]]){
    skin(f,rings.slice(a,b+1),M.plain,j=>colors[a+j-1],
      (j,i)=>.957+.029*sin(i*TAU/n)-.071*(j+a>8),true)
  }
  // Small losses follow the actual lip facets, keeping their depth fixed
  // even on the outside of the curved basin.
  f.w.detail(3,()=>{
    for(const [i,j,s,w] of [[4,16,.34,.18],[4,16,.64,.29],[4,17,.155,.113],
      [4,20,.17,.2],[5,24,.036,.33],[5,11,.33,.19],[4,10,.25,.15]]){
      const p=(u,v,bias=0)=>{
        const local=(k,d)=>rings[k][j][d]*(1-u)+rings[k][j+1][d]*u
        const t=[0,1,2].map(d=>local(i,d)*(1-v)+local(i+1,d)*v)
        t[0]*=1.003+bias;t[2]*=1.003+bias
        if(i===5)t[1]+=.00075+bias*.23
        return t
      }
      f.face(p(s,.33),p(s+w,.144),p(s+.7*w,.625),p(s+.277*w,.77),M.plain,0x44382d,.82)
      f.face(p(s+w*.16,.34,.002),p(s+w*.75,.26,.002),p(s+.58*w,.529,.002),p(s+w*.386,.716,.002),M.plain,0x6c4c36,.88)
    }
  })
  f.bar([0,.533,0],[0,.54,0],.043,M.metal,0x4a4d43,12,.043,'end')
  f.bar([0,.538,0],[0,.541,0],.027,M.metal,0x999479,10,.027,'end')
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=s*.145,z=t*.152
    f.bar([x,0,z],[x,.614,z],.016,M.metal,metal,5,.016,'end')
    f.bar([x,0,z],[x,.039,z],.023,M.plain,black,5)
    if(s===1)f.bar([x,.18,z],[-x,.18,z],.011,M.metal,metal,4)
    if(t===1)f.bar([x,.481,z],[x,.481,-z],.014,M.metal,metal,4)
    f.bar([x,.483,z],[x*.64,.529,z*.64],.023,M.metal,metal,4)
  }
  f.w.detail(2,()=>{
    for(let j=0;j<6;j++){
      const x=.018*cos(j*TAU/6),z=.018*sin(j*TAU/6)
      f.floor(x,.542,z,.006,.007,M.plain,0x272721)
    }
    for(let j=-3;j<3;j++){
      const a=j*PI/24,b=(j+1)*PI/24
      f.bar(point(6,a),point(6,b),.016,M.plain,0x323331,6)
    }
    f.bar([0,.47,0],[0,.512,0],.047,M.metal,0x7a7662,8)
    line(f,[[0,.472,0],[0,.327,0],[-.017,.261,-.019],[-.067,.164,-.106],[-.11,.095,-.181],
      [-.124,.053,-.242],[-.124,-.008,-.249]],.031,0x827b65,7,M.plain)
    for(let j=0;j<11;j++){
      const h=.342+.011*j
      f.bar([0,h,0],[0,h+.006,0],.033,M.plain,0xaaa28d,6)
    }
  })
}

export function seat(f,seed){
  const r=rng(seed^0xd5a7a9)
  f.barrier(0,0,.53,.598)
  f.barrier(.89,0,1.251,.67)
  f.barrier(1.641,0,.253,.51)
  f.w.detail(2,()=>{bowl(f);lounge(f,r);cloth(f)})
}

// One used flannel, hooked over the nearer wooden arm rather than perfectly
// folded. Between the seat and the edge of the arm the return is much shorter.
function cloth(f){
  const rows=[[.579,-.251],[.684,-.251],[.718,-.254],[.721,-.286],[.718,-.341],
    [.683,-.344],[.561,-.343],[.469,-.355],[.452,-.354],[.426,-.359]]
  const fabric=rows.map(([y,z],j)=>Array.from({length:8},(_,i)=>{
    const u=i/7,fold=cos(11.84*u+j*.288)
    const droop=Math.max(0,(j-5)/4)
    return [.763+.211*u+.024*droop+.008*fold,y+.002*fold+droop*(.042*u+.016*fold),
      z-.004*fold-.013*droop*(.75*fold+.415*sin(15*u))]
  }))
  skin(f,fabric,M.cloth,j=>j===8?0x626f6c:0xbcb6a0,
    (j,i)=>.891+.051*cos(i*1.498-j*.243))
}
