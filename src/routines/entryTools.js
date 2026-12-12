import { M, rng, tint, sin, cos, PI } from '../math.js'

// Screw-in hook on the existing steel folded door. The bent shank remains
// when cloths, aprons and bags are picked up for the day.
function hook(f,x,y,z=-.0745,reach=1){
  const q=f.child(x,y,z)
  q.bar([0,0,.004],[0,0,-.004],.013,M.metal,0x6f5540,7,.0092,1)
  q.panel(0,.008,-.0048,.0038,.0038,M.glass,0xb8ab8f)
  const pts=[[0,0,-.004],[0,-.014,-.032],[0,-.009,-.046],[0,.006,-.048]]
  for(const t of pts)t[2]*=reach
  for(let i=1;i<pts.length;i++)q.bar(pts[i-1],pts[i],.0037,M.metal,0x75533a,5,.0037,i===3?1:false)
  return q.child(0,-.011,-.033*reach)
}

// A dried palm fan hung head-down by the loop. Unevenly spaced veins and
// the turned cloth binding follow the actual leaf outline.
export function fan(g,a,show,seed){
  const h=hook(g,-a+.261,1.901,-.1235,.304)
  if(!show)return
  const q=h.child(0,-.282,.0041)
  const r=rng(seed)
  const n=24,base=[.006,.087,.001]
  const points=[]
  const col=[0xa98b58,0xb59455,0xc7a26a,0xaf8751]
  for(let i=0;i<n;i++){
    const a=(2*PI*(i+r(-.153,.106)))/n
    const k=1+.051*sin(a*3)+r(-.018,.026)
    points.push([.094*sin(a)*k,.133*cos(a)*k,-.002+.003*cos(a*2.73)+r(-.0012,.0012)])
  }
  const face=(p,b,t)=>{
    const x=p[0]*(1-t)+b[0]*t
    return [x,p[1]*(1-t)+b[1]*t,p[2]*(1-t)+b[2]*t]
  }
  for(let i=0;i<n;i++){
    const p=points[i],b=points[(i+1)%n]
    const middle=face(p,b,.57)
    middle[2]-=.0049
    for(const [d,e] of [[p,middle],[middle,b]]){
      const c=col[r(0,4)|0]
      const l=face(base,d,.019),k=face(base,e,.019)
      q.face(l,d,e,k,M.cloth,c,[.65,.946,.88,.73])
    }
    const t=face(base,p,.14)
    q.face([t[0]-.00063,t[1],t[2]-.001],[p[0]-.0013,p[1],p[2]-.001],
      [p[0]+.0012,p[1],p[2]-.001],[t[0]+.00053,t[1],t[2]-.001],M.wood,0x896b44)
    q.bar(p,b,.00294,M.cloth,i%5===3?0x7e4630:0x964a37,4)
  }
  q.bar([0,.066,-.004],[.004,.247,-.003],.0073,M.wood,0x965f2d,7,.0068,1)
  for(const t of [-1,1])q.bar([.004+t*.004,.244,-.003],[0,.282,-.0041],.00185,M.cloth,0x674532,4)
  for(const v of [.134,.145,.222,.231])q.bar([.003,v,-.005],[.003,v+.005,-.005],.0085,M.cloth,0x81462c,6)
}

// A pile of vest carrier bags stays on the hook by the grocer's doorway.
// A pair of narrow straps converge around the hanging point. Thin areas
// catch highlights from the creased polyethylene rather than a flat decal.
export function carriers(g,a,count,seed){
  const hookPoint=hook(g,a-.245,1.443)
  if(count<=0)return
  const r=rng(seed)
  for(let i=0;i<count;i++){
    const offset=-(count-1-i)*.0145
    const bag=hookPoint.child(offset,-.111,-.008*i+.009)
    const color=[0x9e3320,0xc9aa83,0xaf3e2b][i]
    const width=r(.121,.163),h=r(.181,.249),slope=r(-.061,.078)
    const phase=r(0,5.91)
    const coords=(u,v)=>{
      const x=width*(u-.5)
      const fluting=sin(u*16.5+phase+v*1.32)+.27*cos(u*25.4+v*4.31)
      return [x*(1-.1*v)+.0053*fluting+v*.0046*cos(phase),
        (v-1)*h+.0088*fluting+x*slope+v*.042*Math.abs(2*u-1)**2,
        -.0017*fluting-.00093*(1-v)*sin(17.43*v+u*7.35)]
    }
    for(let j=0;j<9;j++){
      const u=j/9,b=(j+1)/9
      const c=j%4===1?tint(color,1.12):color
      for(const [d,e] of [[0,.046],[.046,.471],[.471,.786],[.786,1]]){
        const p=coords(u,d),v=coords(b,e)
        const shine=j%3===1?1.12:.89
        const t=coords(b,d),a=coords(u,e)
        bag.face(p,t,v,a,M.cloth,c,[d?.91:.61,.84*shine,shine,.98])
        if((j+i)%3===1&&d>.02){
          const m=[p[0],p[1],p[2]-.00048],k=[v[0],v[1],v[2]-.00052]
          bag.face(m,[m[0]+.00092,m[1],m[2]],[k[0]+.00044,k[1],k[2]],k,
            M.glass,tint(c,1.62),[.81,1,.95,.84])
        }
      }
      const p=coords(u,.047),t=coords(b,.047)
      bag.face([p[0],p[1]-.002,p[2]-.0007],[t[0],t[1]-.002,t[2]-.0007],
        [t[0],t[1],t[2]-.0007],[p[0],p[1],p[2]-.0007],M.glass,tint(c,1.18),.87)
    }
    for(const s of [-1,1]){
      const p=coords(s<0?0:.813,1),t=coords(s<0?.187:1,1)
      const mid=[s*width*.145-offset*.48,.077,-.004]
      const l=[mid[0]-.007,mid[1],mid[2]],k=[mid[0]+.007,mid[1],mid[2]]
      bag.face(p,t,k,l,M.cloth,color,[.94,1.12,.79,.957])
      bag.face(l,k,[-offset+.004,.112,-.007],[-offset-.004,.112,-.007],M.cloth,tint(color,.92))
    }
  }
}

// A much-washed kitchen towel over a hook. Two faded blue bands were woven
// into the edge. The gathered corner stays on the hook while the hem drops.
export function rag(g,x,top,show,seed){
  const q=hook(g,x,top)
  if(!show)return
  const r=rng(seed)
  const len=r(.298,.399),wide=r(.139,.166)
  const edge=r(-.01,.024),phase=r(0,3.92)
  const tooth=Array.from({length:13},()=>r(-.0035,.0035))
  function p(i,v){
    const u=i/12
    const k=(1-v)**3
    const wave=sin(u*18.16+v*.52+phase)+.351*cos(43.26*u+v)
    const x=(u-.5)*(wide*(1-k)+.016*k)
    const y=(-len+edge*(u-.5)+tooth[i]+.017*wave+.027*u)*(v*.94+.06)
    return [x+.006*sin(v*7.33),y+.021*(1-v),-.014*wave*(.64+.36*v)]
  }
  const h=[0,.118,.403,.635,.82,.85,.878,.903,.951,.973,1]
  const colors=[0xbba887,0xcdc3a3,0xafa789,0xc3b994,0x476462,0xbeb996,0x466a70,0xcbbea8,0x8e927a,0xb5b096]
  for(let i=0;i<12;i++){
    for(let j=0;j<h.length-1;j++){
      const a=h[j],b=h[j+1]
      const fade=i===0||i===11?.873:1
      q.face(p(i,b),p(i+1,b),p(i+1,a),p(i,a),
        M.cloth,tint(colors[j],fade),[.84,.925,.976,.91])
    }
    if(i%3===1){
      const a=p(i,1),b=p(i+1,1)
      q.face(a,b,[b[0]-.005,b[1]-.004,b[2]-.002],[a[0]+.003,a[1]-.009,a[2]-.001],
        M.cloth,0x987958)
    }
  }
}

// An old sun-faded cotton screen gathered into a small bundle against the
// side of the hotpot shop. Its short valance stays over the clear headroom.
export function kitchenCurtain(g,a,day,open,rain,seed){
  const x=a-.245,z=-.109
  const q=g.child(x,2.222,z)
  const r=rng(seed)
  const wide=.755
  const left=-wide+.085,right=.085
  const height=open?1.153:1.248
  const initial=day%3*.153
  q.bar([left-.015,.007,0],[right+.021,.007,0],.009,M.metal,0x594535,8,.009,1)
  for(const t of [left+.019,right-.013]){
    q.box(t,.036,.002,.024,.065,.024,M.metal,0x514437)
    q.panel(t,.056,-.011,.009,.019,M.metal,0x98784c)
  }
  const ns=24
  const cuts=Array.from({length:ns+1},()=>r(-.009,.009))
  const tintColor=(rain||!open)?0x924e39:0x99513c
  const point=(i,t)=>{
    const u=i/ns,loose=1-t
    const broad=Math.max(0,1-t/.112)**(open?2.24:.775)
    const pinch=Math.exp(-(((t-.578)/.106)**2))
    const folds=sin(38.63*u+1.438*t+initial)+.23*cos(90*u-t*3.476)
    const body=(u-.5)*(open?.178-.112*pinch:.223-.157*pinch)
    const spread=body+.0075*folds-.009*sin(t*10.28)
    const gap=spread>.075?.075+(spread-.075)*.214:spread
    const x=broad*(left+u*wide)+(1-broad)*gap
    const y=-height*t+(.012*folds+cuts[i])*Math.max(0,1-4*loose)
    return [x,y,(.0117+.003*sin(10*t))*folds+.001*cos(i)-.005*pinch]
  }
  const ts=[0,.014,.058,.112,.169,.31,.481,.558,.598,.667,.78,.873,.903,.914,.946,.963,1]
  for(let j=0;j<ts.length-1;j++){
    const t=ts[j],b=ts[j+1]
    const c=j===13||j===15?0xbd9463:j===7?0x9d7950:tintColor
    for(let i=0;i<ns;i++){
      const k=i===0||i===ns-1?.843:r(.935,1.05)
      const col=tint(c,k)
      q.face(point(i,b),point(i+1,b),point(i+1,t),point(i,t),M.cloth,col,[.833,.919,.991,.899])
    }
  }
  for(let i=0;i<ns;i+=4){
    const p=point(i,0)
    q.bar([p[0],.009,.001],[p[0]+.002,-.012,p[2]],.0033,M.metal,0x84704f,5)
  }
  const y=-height*.577
  for(const t of [-1,1]){
    q.bar([t*.027,y,-.01],[t*.042,y+.009,.036],.004,M.cloth,0xac8a52,4)
    q.bar([t*.042,y+.009,.036],[t*.067,y,.033],.0033,M.cloth,0x7c643e,4)
  }
  q.bar([-.038,y,-.023],[.036,y+.004,-.022],.0068,M.cloth,0xa98256,5)
  q.bar([.019,y,-.023],[.026,y-.087,-.025],.0061,M.cloth,0x9b723d,4,.004,1)
}
