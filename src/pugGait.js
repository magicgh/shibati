import { bell } from './animalMesh.js'
import { clamp, cos, cross, dot, max, min, mix, plus, sin, smooth, stride, sub, times, unit } from './math.js'

const span=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t))
const length=a=>Math.hypot(a[0],a[1],a[2])
const at=(f,q)=>plus(f.p,plus(times(f.x,q[0]),plus(times(f.y,q[1]),times(f.z,q[2]))))
const axes=[[1,0,0],[0,1,0],[0,0,1]]

// Rotate the whole cross-section around the shortest arc from the resting
// bone to the moving bone. Preserve its diameter through flexion. Any
// remaining change in length is applied along the bone alone.
function bone(a,b,start,end){
  const line=sub(b,a),axis=sub(end,start)
  const from=unit(line),to=unit(axis)
  const swivel=cross(from,to),arc=1/(1+dot(from,to))
  const change=length(axis)/length(line)-1
  const rotate=p=>{
    const q=cross(swivel,p)
    return plus(plus(plus(p,q),times(cross(swivel,q),arc)),times(to,dot(p,from)*change))
  }
  const [x,y,z]=axes.map(rotate)
  return {x,y,z,p:sub(start,rotate(a))}
}

// Two-link inverse kinematics. A dog's elbow flexes towards the tail;
// the hind stifle moves towards the sternum, above the rear-facing hock.
// The scapula slides against the ribcage as the forefoot reaches ahead.
function limb(paw,body,basis){
  const {x,y,z,s,front,yaw,pitch,toe,wrist,knee,shoulder}=paw
  const sole=basis([0,0,0],yaw,pitch)
  sole.p=sub([x,y,z],at(sole,toe))
  const a=at(sole,wrist),b=at(body,shoulder)
  const swing=z-toe[2]-(front?-3.4:13)
  b[0]+=.174*(x-toe[0])
  b[2]+=swing*(front?.219:.133)
  b[1]-=max(0,-swing)*(front?.025:.117)
  const lower=length(sub(knee,wrist)),upper=length(sub(shoulder,knee))
  const axis=sub(b,a),distance=length(axis)
  const along=unit(axis)
  const q=(distance*distance+lower*lower-upper*upper)/(2*distance)
  const perpendicular=unit(cross(along,[front?1:-1,0,0]))
  const reach=Math.sqrt(max(front?71:194,lower*lower-q*q))
  const amount=reach-.088*max(0,reach-(front?36:42))
  const mid=plus(a,plus(times(along,q),times(perpendicular,amount)))
  mid[0]+=s*(front?1.281:2.177)*(1+paw.lift)
  return [sole,bone(wrist,knee,a,mid),bone(knee,shoulder,mid,b)]
}

// Split a continuous skin by quad, only once, while it is still at rest.
// Both renderers use the same secondary weights. Wide neutral bands make
// vertices shared by two batches land on the identical matrix at every LOD.
export function bindPug(parts,rest){
  const out=[]
  for(const p of parts){
    if(p.name==='body'){
      out.push({...p,second:'nape'})
      for(let k=p.start;k<p.end;k+=stride){
        const y=rest[k+1],z=rest[k+2]
        rest[k+13]=smooth(53,211,z+.342*(y-211))*smooth(136,251,y)
      }
      continue
    }
    if(!p.name.startsWith('front')&&!p.name.startsWith('back')){
      out.push(p)
      continue
    }
    const slices=[[],[],[]]
    const names=[p.name,p.name+'Low',p.name+'High','body']
    const block=4*stride
    for(let j=p.start;j<p.end;j+=block){
      const a=rest[j+1],b=rest[j+stride+1],c=rest[j+2*stride+1],d=rest[j+3*stride+1]
      const slot=min(a,b,c,d)<57?0:max(a,b,c,d)>188?2:1
      slices[slot].push(j-p.start)
    }
    const src=rest.slice(p.start,p.end)
    let k=p.start
    for(let i=0;i<3;i++){
      const start=k
      for(const j of slices[i]){
        rest.set(src.subarray(j,j+block),k)
        for(let m=0;m<block;m+=stride){
          const y=rest[k+m+1]
          rest[k+m+13]=i===0?smooth(27,57,y):i===1?smooth(98,154,y):smooth(188,245,y)
        }
        k+=block
      }
      out.push({name:names[i],second:names[i+1],start,end:k,target:null})
    }
  }
  return out
}

export function pugFrames(m,c,{basis,attach,pivot}){
  const {active,corner,sniff,glance,lift,look,paws,night,phaseOfStep:cycle}=m
  const t=m.t+.273*m.phase
  const still=1-active
  const asleep=m.asleep*span(m.u,m.home+4.636,m.home+5.918,m.home+7.828,m.home+8.381)
  const breath=sin((2.786-.308*night)*t+.133*sin(t*1.17))
  const weight=active*(4.463*sin(cycle+.38)+1.083*sin(2*cycle-.2))
  const drop=active*(3.34*cos(2*cycle-.51)-4.57)-7.942*sniff
  const sway=weight+2.012*still*sin(.897*t)+2.195*corner
  const roll=active*.034*sin(cycle-.47)-.038*corner-.029*glance
  const twist=.039*active*sin(cycle+.23)+.069*glance
  const pitch=.017*active*cos(cycle+.31)-.071*sniff
  const body=basis([sway,drop,.37*breath],twist,pitch,roll)
  body.x=times(body.x,1+.0115*breath)
  body.y=times(body.y,1+.0086*breath)
  pivot(body,[0,198,0])

  const short=sin(13.63*t+.279*sin(t*1.23))
  const pulse=sniff*(.76+.24*short)
  const scan=sin(3.78*t+.98*sin(1.83*t))
  const yaw=1.019*glance+.311*corner+.682*look+.041*sin(t*.83)+sniff*.198*scan
  const headAngle=-.057+.036*breath+.024*active*sin(2*cycle-.15)+.225*lift-.133*asleep
  const headPitch=mix(headAngle,-1.251+.026*short,sniff)
  // Arc of the neck about the top of the sternum. The final centimetre
  // follows a shallow inhalation while the whiskers remain off the stone.
  const lean=.413*active+.094*still*(1-lift)+.066*asleep
  const arc=mix(-lean,-1.335,sniff)
  const y0=174+145*cos(arc)+86*sin(arc)
  const z0=119+86*cos(arc)-145*sin(arc)
  const head=basis([sway*.84+45*sin(yaw)+4.8*sniff*scan,
    y0+drop*.56*(1-sniff)+1.792*breath+1.82*sniff-1.12*pulse+3.37*lift,
    z0-39*(1-cos(yaw))+sniff*(2.813*short)-3.62*lift],
    yaw+.027*active*sin(cycle),headPitch,-.129*glance-.127*look+roll*.491-.031*sniff*scan)
  const nape=attach(body,pivot(basis([0,0,0],yaw*.517,mix(-.771*lean,-.917,sniff),.46*roll),[0,188,103]))
  const ear=s=>{
    const twitch=span((t+s*1.672+11.73)%6.312,2.75,2.881,2.957,3.243)
    const flap=active*(.063*cos(cycle*2-.86)+s*.027*sin(cycle))
    const fold=.156*sniff+.069*glance*s+.139*twitch
    const v=basis([0,0,0],s*(.037*sin(1.871*t+s)+.105*twitch)+.071*corner,
      .084*twitch+fold*.615+flap,-s*(fold+flap*.756))
    return attach(head,pivot(v,[s*61,41,4]))
  }
  const blink=max(span((t+.106*sin(t*.69))%4.016,1.385,1.474,1.506,1.659),
    span(m.u-m.walk,2.558,2.647,2.697,2.842))
  const warm=smooth(15,32,c?.temp??22)*(.796+.18*sin(8.8*t+.39*sin(t)))*(1-sniff)**3
  const wag=.061+.12*active+.143*lift+.17*bell(m.u-.55,.526)
  const tail=attach(body,pivot(basis([0,0,0],.109*sin(t*5.138)+.061*corner,
    .061*active*sin(cycle-.311),wag*sin(t*9.116+.69*sin(3.116*t))),[0,254,-167]))
  const frames={body,nape,head,tail,left:ear(-1),right:ear(1),
    eyes:{...head,amount:max(blink,.983*asleep)},jaw:{...head,amount:warm*(1-asleep)}}
  for(const paw of paws){
    const [foot,shin,upper]=limb(paw,body,basis)
    frames[paw.name]=foot
    frames[paw.name+'Low']=shin
    frames[paw.name+'High']=upper
  }
  return frames
}
