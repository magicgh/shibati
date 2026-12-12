import {M,PI,blend,clamp,cos,cross,dot,max,plus,rng,sin,sub,times,tint,unit} from '../../math.js'
import {sample} from './rock.js'

// Let a stain break at a sharp fold in the rock rather than stretch
// a thin sliver across the underside of the ledge.
function trace(f,a,b,c,d,tone,shade){
  const diagonal=sub(c,a)
  if(dot(cross(sub(b,a),diagonal),cross(diagonal,sub(d,a)))>0)
    f.face(a,b,c,d,M.stone,tone,shade)
}

// A shallow V in a layer follows the two facets on either side of their
// shared diagonal. Offsets change sign at each tip and cut into the bed.
function split(f,r,cell,vertical,moss){
  const axis=r(.13,.8),phase=r(-PI,PI),dark=moss?0x485034:0x423a30
  const bend=r(-.149,.145)
  const breadth=r(.009,.041)
  let prev
  const n=5
  for(let k=0;k<=n;k++){
    const u=k/n,t=k===0||k===n?0:sin(PI*u)
    const v=clamp(axis+.034*cos(phase+12*u)+bend*u+r(-.063,.061),.06,.937)
    const w=breadth*t+.0014
    const pt=(s,d)=>{
      const p=sample(cell,...(vertical?[v+s*w,u]:[u,v+s*w]))
      p[2]+=.006-d*t
      return p
    }
    const q=[pt(-.43,.011),pt(.68,.011),pt(1.04,.011)]
    if(k){
      trace(f,prev[0],q[0],q[1],prev[1],tint(dark,r(.9,1.14)),.83)
      trace(f,prev[1],q[1],q[2],prev[2],moss?0x68703c:0x9e8768,.94)
    }
    prev=q
  }
}

function blade(f,p,tip,axis,width,mat,c){
  const e=times(unit(axis),width*.5)
  const a=plus(p,e),d=sub(p,e),b=plus(tip,e),q=sub(tip,e)
  f.face(d,a,b,q,mat,c,[.55,.64,.97,1],[0,0,1,1])
}

// Rachis, then pairs of pinnae. Their inclination and the length lost at
// the frond tip are correlated along a branch instead of sampled per leaf.
function brake(f,r,base,k,reach){
  const shades=[0x758047,0x637b3e,0x74853c,0x65783e,0x727f44,0x6e773d]
  for(let j=0;j<k;j++){
    const color=tint(shades[j%shades.length],r(.79,1.08))
    const angle=PI*(j+r(.13,.87))/k
    const dist=r(.76,1.21)*reach
    const dx=cos(angle)*dist,dz=-(.16+.53*sin(angle))*dist
    const fall=max(base[1]<3?2.228-base[1]:-1,r(-.58,.36)*dist)
    const push=dist*r(.13,.41)
    const stem=t=>[
      base[0]+dx*t,
      base[1]+t*fall+push*sin(PI*t),
      base[2]+dz*t-.075*sin(PI*t)
    ]
    const n=7
    let a=base
    for(let i=1;i<=n;i++){
      const t=i/n,b=stem(t)
      f.bar(a,b,.0042-.0026*(t-1/n),M.wood,tint(color,.83),3,.0042-.0026*t)
      if(i>=2){
        const len=dist*(.068+.218*sin(PI*t))*.76
        const along=unit(sub(b,a))
        const across=unit(cross(along,[.022,.43,-.89]))
        for(const s of [-1,1]){
          const p=blend(a,b,r(.21,.79))
          const delta=plus(times(along,len*.36),times(across,s*len*r(.7,1.04)))
          delta[1]-=.22*len
          blade(f,p,plus(p,delta),along,len*.385,M.leaf,tint(color,r(.87,1.16)))
        }
      }
      a=b
    }
  }
}

function trailers(f,r,p,count){
  for(let i=0;i<count;i++){
    const dx=r(-.39,.35),amp=r(.048,.13),span=r(.49,1.22)
    const depth=r(.24,.38),n=10
    let a=p
    const tone=tint(0x617641,r(.79,1.17))
    for(let j=1;j<=n;j++){
      const t=j/n
      const b=[p[0]+dx*t+amp*sin(5.77*t),p[1]-.055-span*t*t,p[2]-depth*Math.sqrt(t)-.093*sin(t*PI)]
      f.bar(a,b,.0051-.0022*t,M.wood,0x6a5a36,3,.0047-.002*t)
      const s=j%2?1:-1,h=r(.095,.181)*(1-.24*t)
      const end=plus(b,[s*h,-h*r(.44,.81),-r(.027,.084)])
      const rib=unit(sub(end,b))
      const axis=cross(rib,[.033,.23,.79])
      const middle=plus(blend(b,end,.48),[0,.019,-.032])
      const half=times(unit(axis),h*r(.288,.39))
      const c=tint(j===9&&i===0?0x8a753b:tone,r(.79,1.21))
      const row=q=>[sub(q,half),plus(q,half)]
      const [x,y]=row(b),[u,v]=row(middle),[d,e]=row(end)
      f.face(x,y,v,u,M.creeper,c,[.56,.62,.9,.97],[0,0,1,.48])
      f.face(u,v,e,d,M.creeper,c,[.97,.9,.84,.78],[0,.48,1,.52])
      a=b
    }
  }
}

// Grass rooted only in the lip of an actual crevice. Each tuft has a
// handful of straw tips and a longer arc on the downhill side.
function tuft(f,r,p,n,size){
  for(let k=0;k<n;k++){
    const t=r(0,PI*2),dx=cos(t)*size*r(.16,1.28),dz=max(p[1]<2.1?-.098-p[2]:-.54,-r(.09,.91)*size)
    const dy=size*r(-.06,.93),h=size*r(.19,.7)
    const v=plus(p,[dx*.52,h,max(p[1]<2.1?-.098-p[2]:-.54,-size*.47)])
    const q=plus(p,[dx,dy,dz])
    const e=times([cos(t+.76),0,sin(t+.76)],r(.005,.014))
    const c=tint(k%6===0?0x9f8955:0x758244,r(.73,1.09))
    f.face(sub(p,e),plus(p,e),plus(v,e),sub(v,e),M.leaf,c,[.51,.52,.94,.91],[0,0,1,.55])
    f.face(sub(v,e),plus(v,e),plus(q,e),sub(q,e),M.leaf,c,[.91,.94,1,.91],[0,.55,1,.45])
  }
}

export function clefts(f,stone,seed){
  const {sites,rows}=stone
  const r=rng(seed^0x651922)
  const root=(i,j,u=.54,v=.73)=>{
    const cell=sites.find(s=>s.i===i&&s.j===j).q
    const p=sample(cell,u,v)
    p[2]+=.012
    return p
  }
  f.w.detail(2,()=>{
    // In the lee of a bedding break above the arch, then by the railing.
    trailers(f,r,root(3,14,.64,.59),3)
    trailers(f,r,root(12,16,.11,.89),2)
    brake(f,r,root(15,9,.53,.06),5,.553)
    brake(f,r,root(2,7,.43,.55),3,.362)
    brake(f,r,root(6,14,.76,.21),4,.379)
    brake(f,r,root(13,15,.39,.08),3,.429)
    // Recess between the old guardrail and the lower cut.
    for(let i=0;i<3;i++)tuft(f,r,[2.88+i*.287,1.58,.201],13,.316)
    for(const [i,j] of [[3,4],[16,11],[12,14],[14,9],[2,12],[9,17]]){
      tuft(f,r,root(i,j),11,r(.141,.25))
    }
    for(const i of [1,2,5,10,11,12,15]){
      const p=blend(rows.at(-1)[i],rows.at(-1)[i+1],.58)
      p[1]-=.028
      tuft(f,r,p,12,r(.118,.257))
    }
  })
  f.w.detail(3,()=>{
    const seams=sites.filter(a=>a.j>1&&a.j!==12&&a.rank>.62).slice(0,43)
    for(const {q,i,j} of seams)split(f,r,q,(i+2*j)%4===0,j<5||i===2||j===9)
  })
}
