import { M, PI, TAU, sin, cos, floor, min, max, smooth, rng, clamp, tint, mix, blend, abs, exp, cross, unit, sub } from './math.js'

// Red oiled canvas, blue striped sheeting, bottle green canvas, two grades
// of sun-bleached PVC and ochre. The last colour is the old folded edge.
const fabrics = [
  [0x9f3e2e, 0x923527, 0xb49b72],
  [0x527d85, 0xb7b6a1, 0x414f4a],
  [0x365d52, 0x39665c, 0xad9e7e],
  [0x827967, 0x796d5e, 0x433d36],
  [0x39627e, 0x396680, 0xa9afb0],
  [0xad7744, 0xa66e42, 0x604436]
]
const oxide=0x76442d, iron=0x494338
const shifted=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z]

// Cords cradle the load at two points along the fall of the cloth. The
// lamp on shop fronts hangs from the rear pipe at 536 mm from the wall.
// All ripples collapse at the pipe so the light never pokes through.
function canopy(f,width,drop,h,choice,oldHem) {
  const r=rng(floor(f.x*30791+f.z*88111+f.y*34537+width*1973+h*52937)^224466)
  const shop=drop>.74
  const factors=shop?2:1
  const n=oldHem.length*factors
  const dx=width/n
  const ridge=shop?.536/drop:0
  const rows=shop?[0,ridge*.56,ridge,ridge+.41*(1-ridge),ridge+.81*(1-ridge),1]:[0,.54,1]
  const lip=h-drop*.31
  const cast=shop?r(.031,.066):r(.01,.025)
  const lean=r(-.033,.033)
  const phase=r(0,TAU),bands=fabrics[choice]??fabrics[3]
  const slack=shop?r(.045,.091):r(.019,.041)
  const tornSide=r()<.5?1:-1
  const rub=r(.09,.9),repair=r(.13,.89)
  const sewn=choice===0||choice===4
  const colour=i=>{
    const group=floor(i/factors)
    if(choice===1&&shop&&group%5===1)return 0x924238
    return bands[group%2]
  }
  // A fold sags between the spars. A second, less pronounced trough
  // beside it is caused by the weight of a patch or trapped rain.
  const low=r(.28,.68),long=low>.5?low-.23:low+.26
  const worn=r(.75,1.25)
  const dent=(u,c,width)=>exp(-((u-c)**2)/(width*width))
  const edgeRoll=i=>oldHem[clamp(i,0,oldHem.length-1)]
  const columns=[]
  for(let i=0;i<=n;i++){
    const u=i/n,x=(u-.5)*width
    const k=floor(i/factors)
    const roll=edgeRoll(k)
    const trough=sin(PI*u)
    const edge=lip+.005-trough*cast+(u-.5)*lean-.008*dent(u,low,.135)
    const bend=trough*.014+.006*sin(2*PI*u)
    const fold=(roll+.16)*.138+.002*cos(3.4*i+phase)
    const dirty=.034*sin(2.83*i)+.047*cos(.88*i+phase)+r(-.031,.041)
    const run=abs(rub-u)
    const points=rows.map(t=>{
      const before=shop&&t<=ridge
      const v=before?t/ridge:shop?(t-ridge)/(1-ridge):t
      const arch=sin(PI*v)
      const centre=shop?h-.131:h
      const y=before?mix(h,centre,v):mix(centre,edge,v)
      // Tension lines radiate from the two clips. Slack collapses beside
      // the side braces and increases off centre along two low channels.
      const crease=(fold+.004*sin(2.71*i+3.2*t)+.004*cos(i*.58+t*TAU))
      const channel=dent(u,low+.066*(v-.5),.146)+.62*dent(u,long-.059*v,.095)
      const pocket=trough*(.15+.9*channel)
      const sink=before?.015:slack*min(1,drop-.17)
      const height=y+arch*(crease*(.71+.45*channel)-sink*pocket)
      const point=[x+arch*.006*sin(i),height,-drop*t-bend*t]
      const exposure=(1+dirty)*(1-.195*smooth(.067,.002,run)-.162*arch*pocket)
      const grime=(1-.39*(1-smooth(0,.29,t))-.14*smooth(.64,1,t))
      const shade=exposure*grime*(1+arch*(.039*sin(i+t*7)+crease*4.5))
      return {point,shade,world:f.at(...point)}
    })
    const up=smooth(.74,1,tornSide*(u-.5)*2)
    const angle=.012*sin(i*1.337+phase)+fold*.91
    const mean=-.25*(edgeRoll(k-1)+2*roll+edgeRoll(k+1))
    const length=clamp(.15+(mean-.16)*.57-.062*up,.076,.19)
    const top=points.at(-1).point
    const bottom=[x+angle*.19,edge-length,-drop-.025-bend+angle-.063*up]
    const shade=(1+dirty*.91)*(1-.28*smooth(.054,.001,run))
    columns.push({points,top,bottom,shade,seep:1-.52*smooth(.057,.006,run)})
  }

  // Sewn panels share their normals across the warp and weft. The raw
  // piecewise-linear normals would make wide oilcloth read as corrugated tin.
  const last=rows.length-1
  for(let i=0;i<=n;i++){
    const a=columns[max(0,i-1)].points,b=columns[min(n,i+1)].points
    const row=columns[i].points
    for(let j=0;j<=last;j++){
      const along=sub(b[j].world,a[j].world)
      const fall=sub(row[min(j+1,last)].world,row[max(0,j-1)].world)
      row[j].normal=unit(cross(along,fall))
    }
  }
  for(let i=0;i<n;i++){
    const a=columns[i],b=columns[i+1],base=colour(i)
    const sun=i%factors===0?r(.979,1.018):1
    for(let j=0;j<last;j++){
      const p=a.points[j],q=b.points[j],s=b.points[j+1],t=a.points[j+1]
      const uv=[i*dx*1.05,rows[j]*drop*.93,dx*1.05,(rows[j+1]-rows[j])*drop*.93]
      f.w.emit(p.world,q.world,s.world,t.world,M.concrete,tint(base,sun),
        [p.shade,q.shade,s.shade,t.shade],uv,[p.normal,q.normal,s.normal,t.normal])
    }
  }
  const trim=valance(f,columns,colour,bands[2],sewn,shop,width,phase,shop?worn:.5,r)
  if(shop)f.w.detail(2,()=>wear(f,columns,rows,colour,factors,n,repair,rub,trim,r))
  braces(f,width,h,drop,columns,shop,r)
}

// A separate, finer grid follows the pattern of the scalloped edge.
// Every top vertex is pinned to an edge of the main sheet. Adjacent
// panels share the same displaced endpoints even in strong wind.
function valance(f,cols,colour,binding,sewn,shop,width,phase,worn,r) {
  const n=cols.length-1
  const detail=shop&&sewn?2:1
  const count=n*detail
  const dx=width/count
  const damage=r(.09,.94)
  const slit=shop&&worn>1.035?floor(damage*count):-1
  const trim=[]
  for(let k=0;k<=count;k++){
    const i=min(n-1,floor(k/detail)),u=k/detail-i
    const a=cols[i],b=cols[i+1]
    const top=blend(a.top,b.top,u)
    const bottom=blend(a.bottom,b.bottom,u)
    if(shop){
      const scallop=sewn?.033-.052*abs(sin(k*PI/8))**.71:0
      const cut=worn*.053*smooth(.034,.002,abs(damage-k/count))
      bottom[1]=max(1.9,bottom[1]+scallop+cut)
      bottom[2]+=.007*sin(k*.966+phase)+.019*cut
    }
    const mid=shifted(blend(top,bottom,.89),0,0,-.005-.003*cos(i*1.05))
    const soil=mix(a.seep,b.seep,u)
    const shade=mix(a.shade,b.shade,u)*(1-.091*cos(k*.938+phase))
    trim.push({top,mid,bottom,shade,soil})
  }
  for(let k=0;k<count;k++){
    const a=trim[k],b=trim[k+1]
    const base=colour(floor(k/detail))
    const ao=a.shade,bo=b.shade,uv=k*dx*.69
    // v=1 is fixed. The lip flutters by up to a few centimetres in
    // the same shader used by the laundry and its matching shadow pass.
    if(shop){
      const panel=(a,b,x,span)=>{
        const g=a.shade,j=b.shade
        f.face(a.mid,b.mid,b.top,a.top,M.laundry,tint(base,.9),
          [.81*g*a.soil,.81*j*b.soil,gain(b),gain(a)],[x,.815,span,.185])
        f.face(a.bottom,b.bottom,b.mid,a.mid,M.laundry,tint(binding,.79),
          [.67*g*a.soil,.67*j*b.soil,.88*j*b.soil,.88*g*a.soil],[x,.791,span,.024])
      }
      const gain=a=>a.shade*(1.01+.23*(1-a.soil))
      if(k!==slit)panel(a,b,uv,dx*.69)
      else{
        // The old vertical seam has torn. Two separate corners curl away
        // from a shared point on the frame, exposing the inner strip.
        const top=blend(a.top,b.top,.47)
        const torn=(end,sign)=>({
          top,shade:.79*end.shade,soil:.74,
          mid:shifted(blend(a.mid,b.mid,.5),sign*dx*.22,.011,sign*.028),
          bottom:shifted(blend(a.bottom,b.bottom,.5),sign*dx*.28,.009,sign*.042)
        })
        const l=torn(a,-1),h=torn(b,1)
        panel(a,l,uv,dx*.32)
        panel(h,b,uv+dx*.32,dx*.37)
        f.w.detail(2,()=>{
          for(const point of [l,h]){
            const a=point.mid
            const loose=shifted(point.bottom,-.004,-.025,-.011)
            f.face(loose,shifted(loose,.006,0,0),shifted(a,.007,0,0),a,M.laundry,
              tint(binding,.83),.92,[uv,.756,.015,.059])
            for(let j=0;j<3;j++){
              const t=shifted(loose,.002*j,0,0)
              const e=shifted(t,-.011+.009*j,-.019-.008*j,-.012)
              f.face(e,shifted(e,.001,0,0),shifted(t,.002,0,0),t,M.laundry,
                tint(binding,1.12),1,[uv,.717,.003,.039])
            }
          }
        })
      }
    }else{
      f.face(a.bottom,b.bottom,b.top,a.top,M.laundry,tint(base,.81),[.68*ao,.68*bo,bo,ao],[uv,.86,dx*.69,.14])
    }
  }
  return trim
}

// Bilinear approximations float at a diagonal fold. Interpolate the two
// actual triangles of the same quad used by the street vertex buffer.
function onCanvas(cols,i,j,u,v) {
  const a=cols[i].points[j].point,b=cols[i+1].points[j].point
  const c=cols[i+1].points[j+1].point,d=cols[i].points[j+1].point
  const mid=u>v?b:d,p=min(u,v),q=Math.abs(u-v)
  return a.map((x,k)=>x+(mid[k]-x)*q+(c[k]-x)*p)
}

function wear(f,cols,rows,colour,factors,n,repair,rub,trim,r) {
  const last=rows.length-1
  // Doubled-over panels, uneven seams and discoloured thread.
  for(let i=2*factors;i<n;i+=5*factors){
    for(let j=0;j<last;j++){
      const a=cols[i].points[j].point,b=cols[i].points[j+1].point
      const k=colour(i)
      const p=shifted(a,0,.005,0),q=shifted(b,0,.005,0)
      f.face(p,shifted(p,.015,-.002,0),shifted(q,.015,-.002,0),q,M.cloth,tint(k,1.14))
      f.face(shifted(a,-.012,.002,0),p,q,shifted(b,-.012,.002,0),M.cloth,tint(k,.69))
    }
  }
  for(const i of [0,n])for(let j=0;j<last;j++){
    const a=cols[i].points[j].point,b=cols[i].points[j+1].point
    const p=shifted(a,i===0?.007:-.007,-.025,0)
    const q=shifted(b,i===0?.007:-.007,-.029,0)
    f.face(p,q,b,a,M.cloth,tint(colour(i===0?0:n-1),.7),[.77,.66,1,1])
  }
  const patchAt=(index,start,len,swatch)=>{
    for(let k=0;k<len;k++){
      const i=index+k
      const left=k===0?.12:0,right=k===len-1?.89:1
      const low=.12+.033*k,high=.84-.035*k
      const at=(u,v)=>shifted(onCanvas(cols,i,start,u,v),0,.007,0)
      const a=at(left,low),b=at(right,low+.033),c=at(right,high-.035),d=at(left,high)
      f.face(a,b,c,d,M.cloth,swatch,[.8,.82,.92,1.03])
      const crease=(p,q)=>{
        const middle=shifted(blend(p,q,r(.31,.63)),0,.003,.002)
        f.face(p,q,shifted(q,0,.002,.011),shifted(p,0,.002,.011),M.cloth,tint(swatch,.46))
        f.face(middle,blend(middle,q,.47),shifted(blend(middle,q,.47),0,.001,.006),shifted(middle,0,.001,.006),M.cloth,0xbfb693)
      }
      crease(a,b);crease(d,c)
    }
  }
  if(n>10&&r()<.86){
    const pos=clamp(floor(n*repair),1,n-5)
    const swatch=r()<.35?0x988d77:tint(colour(pos),r(.53,.74))
    patchAt(pos,r()<.6?3:1,4,swatch)
  }
  // Old runoff leaves a dark finger along the low seam, flanked by narrow
  // ochre mineral tide marks. Rain particles use the same physical lip.
  const stain=clamp(floor(rub*n),1,n-2)
  for(let k=0;k<8;k++){
    const i=stain+(k%3)-1,u=r(.06,.84),w=r(.026,.102)
    const a=onCanvas(cols,i,last-1,u,r(.026,.69))
    const b=onCanvas(cols,i,last-1,u+w*.62,1)
    const t=cols[i].top
    const q=cols[i+1].top
    const span=Math.abs(q[0]-t[0])*w
    const c=k===3?0x978462:tint(colour(i),r(.39,.66))
    f.face(shifted(a,0,.003,0),shifted(a,span*.22,.003,0),shifted(b,span,.003,0),shifted(b,0,.003,0),M.cloth,c)
  }
  const count=trim.length-1
  const idx=clamp(floor(rub*count),1,count-3)
  for(let k=0;k<7;k++){
    const i=idx+k%3-1,u=r(.071,.77),d=r(.24,.88)
    const top=shifted(blend(trim[i].top,trim[i+1].top,u),0,-.004,-.002)
    const base=shifted(blend(trim[i].mid,trim[i+1].mid,u),0,0,-.002)
    const q=blend(top,base,d)
    f.face(q,shifted(q,.002,0,0),shifted(top,r(.003,.009),0,0),top,
      M.laundry,k===3?0x978664:tint(colour(floor(i*n/count)),.75),
      [.96,.96,.84,.84],[u,1-.185*d,.018,.185*d])
  }
}

function braces(f,width,h,drop,cols,shop,r) {
  const n=cols.length-1
  const k=shop?6:2
  // The front roller bends with the sagging lip. Keep it tucked into
  // the sleeve where the valance leaves the top sheet.
  let p=shifted(cols[0].top,0,-.028,.041)
  const metal=r()<.48?0x6b5341:0x555749
  for(let i=1;i<=k;i++){
    const q=shifted(cols[Math.round(i*n/k)].top,0,-.028,.041)
    f.bar(p,q,.019,M.metal,metal,shop?6:4,.019,i===k)
    p=q
  }
  if(shop)f.w.detail(1,()=>{
    f.bar([-.5*width+.078,h-.155,-.536],[.5*width-.078,h-.155,-.536],.024,M.metal,iron,5,.024,true)
    f.bar([-.5*width+.048,h-.026,-.016],[.5*width-.048,h-.026,-.016],.029,M.wood,0x53432c,4)
  })
  for(const s of [-1,1]){
    const x=s*(width*.5-.082)
    const edge=cols[s<0?0:n].top
    const tip=[x,edge[1]-.029,edge[2]+.042],heel=[x,h-(shop?.73:.47),-.018]
    const rear=[x,h-.031,-.031]
    const knee=shop?[x,h-.155,-.536]:blend(rear,tip,.45)
    f.bar(heel,tip,shop?.017:.011,M.metal,iron,4)
    if(!shop){
      f.bar(rear,tip,.014,M.metal,metal,4)
      continue
    }
    f.bar(rear,knee,.022,M.metal,metal,5)
    f.bar(knee,tip,.022,M.metal,metal,5)
    f.w.detail(1,()=>{
      // Oxidized hinge plates at the masonry and the bent outer arm.
      f.box(x,heel[1],-.037,.081,.145,.09,M.metal,oxide,.82,5)
      f.bar(shifted(heel,0,.044,-.062),shifted(heel,0,.044,-.075),.015,M.metal,iron,5,.012,1)
      f.bar(shifted(tip,-.032,0,0),shifted(tip,.032,0,0),.037,M.metal,oxide,7,.036,1)
      f.bar(shifted(tip,s*.044,0,0),shifted(tip,s*.076,0,0),.017,M.metal,iron,5,.014,1)
    })
    f.w.detail(2,()=>{
      // Steel baling wire wound around a failed clamp, with the ends
      // turned back into a short hook. Only visible close to the shop.
      const knot=shifted(tip,-s*.072,-.001,.002),tie=0x846749
      for(let j=0;j<3;j++){
        const c=shifted(knot,.006*j,0,0)
        f.bar(c,shifted(c,.004,0,0),.032+r(-.002,.003),M.metal,tie,5)
      }
      const end=shifted(knot,-s*.014,-.082,-.027)
      f.bar(knot,end,.003,M.metal,tie,3)
      f.bar(end,shifted(end,.018,.013,-.012),.003,M.metal,tie,3)
      for(const u of [r(.11,.28),r(.41,.6),r(.77,.91)]){
        const head=blend(heel,tip,u),end=blend(heel,tip,u+r(.022,.066))
        f.bar(head,end,.018,M.metal,tint(oxide,r(.68,.96)),4)
      }
      if(s<0&&r()<.87){
        // Red plastic twine lashes one corner of the canvas to the
        // repaired strut. Its knot tucks under the rusted wall plate.
        const eye=shifted(heel,0,.035,-.042)
        const joint=shifted(tip,-.01,-.002,.029)
        f.wire(eye,joint,r(.067,.125),.003,0x755336,5)
        const hook=shifted(eye,-.002,-.061,-.051)
        f.bar(eye,hook,.004,M.cloth,0x834533,3)
        f.bar(hook,shifted(hook,.004,.023,-.029),.005,M.cloth,0xab6848,3,.003)
      }
    })
  }
}

export { canopy }
