import {M, PI, sin, cos, rng, clamp, min, abs, max, smooth, sub, cross, unit} from '../math.js'
import {ink} from './print.js'
import {zha, iodized} from './picklesArt.js'

// Dimensions include the welded edges. The salt is a pillow sack with the
// weld on the reverse. The smaller vacuum pack has four narrow flat seals.
export const size={w:.113,h:.15,d:.0195}
export const saltSize={w:.132,h:.185,d:.052}
const runs=[0,.035,.063,.121,.243,.428,.553,.704,.826,.90,.939,.97,1]
const columns=[0,.04,.068,.194,.30,.50,.641,.789,.925,.964,1]
const rearRuns=[0,.084,.28,.594,.904,1]
const rearColumns=[0,.067,.244,.5,.716,.933,1]

export default function pickles(f,options={}){
  const salt=options.variant==='salt',hang=options.variant==='hang'
  const spec=salt?saltSize:size,print=salt?iodized:zha
  const {w=spec.w,h=spec.h,d=spec.d,seed=1,lite=false,empty=false}=options
  const r=rng((seed|0)^(salt?0xa4634:0xbe8228))
  const phase=r(-PI,PI),twist=r(-.15,.15),lean=r(-.16,.16)
  const u=lite?rearColumns:columns,v=lite?rearRuns:runs
  const im=u.length-1,jm=v.length-1
  const side=salt?0x1d6390:0xb34522
  // Fold the lower weld under the weight of the contents. Centre points
  // of the bottom row and middle of the top lip meet the shelf and clip.
  function row(t,j){
    const base=hang?smooth(.051,.172,t):.591+.409*smooth(0,salt?.142:.175,t)
    const load=base*(1-smooth(salt?.67:.804,.947,t))
    const pressure=load*(salt?1-.26*t:.967)*(lite?1.147:1)
    const band=j===0||j===jm
    return u.map(p=>{
      const a=2*p-1,b=abs(a),corner=smooth(.538,1,b)
      const seal=smooth(salt?0:.046,salt?.16:.163,min(p,1-p))
      const high=t>.5,lip=(high?t:1-t)**8
      const fold=sin(phase+a*12.7+4*t)*.6+cos(7.3*t+3.21*a)*.4
      const curl=sin(phase+8.7*t-1.1*a)*.76+.24*fold
      const taper=(salt?.092:.057)*pressure
      const x=a*(.983-taper-.016*corner*fold)+.012*curl*(1-b)+.011*sin(phase+j)*corner*(t>.85?1:.13)
      const crease=sin(phase+18*a+4*t)*(salt?.016:.026)
      const rise=high?(.018+.013*fold):(.014+.011*fold)
      const y=t+(high?-1:1)*corner*lip*rise+.006*curl*sin(t*PI)
      const pebbles=.956+.041*sin(13.18*p+phase+24*t)*sin(9*p+21*t)
      const hull=pressure*seal*(salt?Math.sqrt(max(0,1-a*a))**.78:pebbles*(1-.13*a*a))
      const bulge=(empty?.19:1)*hull
      const seam=band?.014:.019
      const tucked=hang?0:lean*t
      const center=twist*a*(t-.5)+(.054+.075*corner)*curl+(lip*.031+corner*.049)*fold+tucked
      const z=hang&&t>.94?center*b:center
      const flash=(.155+.164*lip)*max(0,fold)**6
      const roll=hang?1:.39+.61*smooth(-.014,.087,t)
      const value=roll*((.77+.24*seal-.15*corner)+flash+crease)
      const pair=[]
      for(const s of [-1,1]){
        const spread=(seam+.878*bulge)*(1+s*crease)
        const measured=clamp(z+s*spread,-.996,.996)
        pair.push([w*.5*clamp(x,-.999,.999),h*(band&&b<.001?t:clamp(y)),d*.5*measured])
      }
      return {pair,value:band?value+.062:value}
    })
  }
  // Shared film normals turn the changing light across the belly gradually.
  // Side seams and ends keep their own hard edges at the cut.
  const grid=v.map(row)
  for(let j=0;j<=jm;j++)for(let i=0;i<=im;i++){
    const node=grid[j][i]
    node.normal=[]
    for(const k of [0,1]){
      const right=grid[j][min(i+1,im)].pair[k],left=grid[j][max(i-1,0)].pair[k]
      const up=grid[min(j+1,jm)][i].pair[k],down=grid[max(j-1,0)][i].pair[k]
      const n=unit(cross(sub(up,down),k?sub(left,right):sub(right,left)))
      node.normal.push(f.dir(n))
    }
    node.world=node.pair.map(p=>f.at(...p))
  }
  function face(q,k,x,y,a,b){
    const [m,c,rect]=ink(f,k?print.back:print.front,x,y,a,b)
    f.w.emit(...q.map(p=>p.world[k]),m,c,q.map(p=>p.value*(k?.966:1)),rect,q.map(p=>p.normal[k]))
  }
  let last
  for(let j=0;j<=jm;j++){
    const next=grid[j]
    if(last){
      for(let i=1;i<=im;i++){
        const q=[last[i-1],last[i],next[i],next[i-1]]
        const w0=u[i]-u[i-1],h0=v[j]-v[j-1]
        face(q,0,u[i-1],v[j-1],w0,h0)
        face([q[1],q[0],q[3],q[2]],1,1-u[i],v[j-1],w0,h0)
      }
      // The weld is not an infinitely thin, double-sided plane.
      const a=last[0].pair,b=next[0].pair,c=last[im].pair,e=next[im].pair
      f.face(a[1],a[0],b[0],b[1],M.plain,side,.85)
      f.face(c[0],c[1],e[1],e[0],M.plain,side,.95)
    }
    if(!j||j===jm)for(let i=1;i<=im;i++){
      const a=next[i-1].pair,b=next[i].pair
      const q=j?[a[0],b[0],b[1],a[1]]:[a[1],b[1],b[0],a[0]]
      f.face(...q,M.plain,side,j?1.07:.36)
    }
    last=next
  }
}
