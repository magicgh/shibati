// Damp wall-foot communities. Site, individual and frond seeds are split so
// a blade that dries out does not shuffle its neighbours next spring.
import { M, PI, TAU, sin, cos, abs, floor, min, max, mix, clamp, tint, rng,
  plus, sub, times, dot, cross, unit, blend } from '../math.js'
import bed from './shadeBed.js'
import { flex, fold } from './leafFlex.js'

const palette=[
  // mature fern, first growth, litter, grass, moss, size, spent fraction
  [0x637647,0x849051,0xa57b43,0x857747,0x737447,.78,.41],
  [0x5e8739,0xacc54f,0xb7954b,0x809b3f,0x849548,.91,.09],
  [0x557f40,0x9cba50,0xb28245,0x698d3a,0x68853c,1,.05],
  [0x657937,0xa5ac4a,0xad7842,0x8c8e37,0x71833c,.98,.22]
]

// The whole leaf shares a wind coordinate with its supporting stem at the
// joint. Central vein follows the same off-centre curve as the leaf shader.
const curl=([x,y,z])=>[fold(x,.198),y,fold(z,.113)]
function section(left,right,lever,w,light,crease){
  const a=curl(left),b=curl(right)
  const center=crease&&curl(crease)
  const v=flex(lever,.2,.115,center?[a,b,center]:[a,b])
  const mid=.5-.019*sin(TAU*v)
  // Re-centre around the same vein in the alpha mask when the frond is
  // sheltered. A narrow crop keeps the stalk connected to the rachis.
  const u=min(w,.008+.44*Math.max(0,sin(PI*v**.886))**.71)
  return {a,b,v,l:mid-u,r:mid+u,light,crease:center,mid}
}
function strip(f,p,q,col){
  f.face(p.a,p.b,q.b,q.a,M.leaf,col,
    [p.light*.92,p.light*1.05,q.light*1.05,q.light*.92],
    [p.l,p.v,p.r,p.v,q.r,q.v,q.l,q.v])
}

// Torn tips, narrow leaves and a few bent dead blades next to the fern.
function tuft(f,site,key,p,x,z,size,count){
  const r=rng(key),lean=r(-.79,.79)
  for(let i=0;i<count;i++){
    const root=site.project(x+r(-.005,.005),z+r(-.003,.003),-.0019)
    const a=i*2.39996+lean+r(-.44,.47),dry=r()<p[6]
    const length=size*(dry?.79:p[5])*r(.52,1.09)
    const w=r(.0018,.0052),bend=r(.15,.87)+(dry?.25:0)
    const col=tint(dry?p[2]:p[3],r(.75,1.19))
    const tilt=r(-.92,1.04)
    const edge=(t,s)=>{
      const reach=length*(t*.21+.63*t*t)*bend
      const angle=a+t*tilt
      const u=root[0]+reach*cos(a)+sin(angle)*s+.15*t*length*lean
      const v=root[2]+reach*(.61*sin(a)-.31)-cos(angle)*s
      return [u,t?root[1]+length*t*(1.18-t*bend*.84)-s*tilt*t:site.ground(u,v)-.0019,v]
    }
    const t=r(.43,.73),wind=length*4.4,broken=r()<(dry?.48:.089)
    const base=section(edge(0,-.07*w),edge(0,.07*w),0,.005,.43)
    const middle=section(edge(t,-w),edge(t,.86*w),wind*t,.134,.98)
    const end=section(edge(1,broken?-.43*w:-.03*w),edge(broken?.92:1,broken?.31*w:.03*w),
      wind,.018,dry?.78:1.15)
    strip(f,base,middle,col)
    strip(f,middle,end,col)
  }
}

// Pinnae grow out of the rachis, not out of a camera-facing plane.
// Some keep a ragged notch or an uneven ochre tip after the dry spell.
function pinna(f,site,r,col,origin,wind,dir,across,length,width,spent,long,folded=false){
  const sideways=unit(sub(across,times(dir,dot(across,dir))))
  const normal=unit(cross(dir,sideways))
  const curl=r(-.24,.24),fall=spent?r(.14,.33):r(.028,.18)
  const bank=r(-.29,.29),t=r(.31,.52),nip=r()
  const detail=long||nip<.19
  const point=(u,side)=>{
    const turn=bank+curl*u
    const w=times(plus(sideways,times(normal,turn)),width*side)
    const q=plus(plus(origin,times(dir,length*u)),w)
    q[1]+=length*u*(.153*(1-u)-fall*u)
    // Spent pinnae uncurl against the actual flagstone instead of entering
    // it. Leave just enough room for vertical motion in the gust pass.
    if(u>.2&&q[1]<.029)q[1]=max(q[1],site.ground(q[0],q[2])+.0057)
    return q
  }
  // The leaf mask can cut a soft, uneven silhouette through these widths.
  // A narrow UV crop at the base leaves the vein attached while it bends.
  const rib=.972+.021*cos(nip*19)
  const row=(u,left,right,span,shade)=>{
    const height=sin(PI*u)*width*(.17+.18*nip)
    const center=folded?plus(point(u,0),times(normal,normal[1]>0?height:-height)):null
    // In a still pocket the texture no longer reaches its terminal V, so
    // the folded geometry itself must narrow to a point.
    const taper=u===1?.24:1
    return section(point(u,left*taper),point(u,right*taper),mix(wind,rib,u),span,shade,center)
  }
  const draw=(a,b,color)=>{
    if(!folded)return strip(f,a,b,color)
    f.face(a.a,a.crease,b.crease,b.a,M.leaf,color,
      [a.light*.77,a.light*1.06,b.light*1.06,b.light*.77],
      [a.l,a.v,a.mid,a.v,b.mid,b.v,b.l,b.v])
    f.face(a.crease,a.b,b.b,b.crease,M.leaf,color,
      [a.light*1.09,a.light*.97,b.light*.97,b.light*1.09],
      [a.mid,a.v,a.r,a.v,b.r,b.v,b.mid,b.v])
  }
  let lower=row(0,-.41,.437,.247,.79)
  const mid=row(t,-r(.94,1.22),r(.89,1.28),.474,1.08)
  draw(lower,mid,col)
  lower=mid
  if(detail){
    const notch=row(r(.57,.77),nip<.076?-.24:-1.079,nip>=.076&&nip<.19?.24:1.018,.456,1.01)
    draw(mid,notch,col)
    lower=notch
  }
  const tip=row(1,-.38,nip<.064?.83:.46,.109,spent?.83:1.16)
  draw(lower,tip,nip<.059&&!spent?0xad873b:col)
}

// In spring, tips uncurl above the mature leaves. The hooked young frond
// is one continuous strip, tensioned along its inner edge.
function fiddlehead(f,site,key,p,x,z,size){
  const r=rng(key)
  const h=min(.116,size*r(.33,.51)),radius=h*r(.068,.106)
  const root=site.project(x,z,-.0019)
  const d=r()>.5?1:-1,tilt=r(-.24,.21)
  const frame=(dx,dy,width,v,a,color)=>{
    const u=dx+root[0]+tilt*dy,y=root[1]+dy
    const off=cos(a)*d*width
    const rise=sin(a)*width
    const edge=k=>[u+k*off,v?y+k*rise:site.ground(u+k*off,z)-.0019,z-.146*dy]
    return section(edge(-1),edge(1),v,.008,color)
  }
  let last=frame(0,0,.001,0,0,.47)
  for(let j=0;j<=11;j++){
    const t=j/11,angle=TAU*t*1.24
    const amp=radius*(1-.72*t),w=.0009+.0011*sin(t*PI)
    const q=frame(d*(radius-amp*cos(angle)),h+amp*sin(angle),w,.154+t*.037,-angle,1.1+.14*t)
    strip(f,last,q,tint(p[1],1.05))
    last=q
  }
}

// Crowded, short pinnae recall Pteris vittata. P. multifida has a more
// open crown, longer terminal pinna and split basal lobes.
function frond(f,site,key,p,root,angle,length,arching,forked,young,rich=false,basal=false){
  const r=rng(key),dx=sin(angle),dz=-cos(angle),side=[-dz,0,dx]
  const spent=!young&&r()<p[6],size=length*(spent?.86:p[5])
  const sag=min(.889,arching*(spent?1.19:young?.58:1))
  const sweep=r(-.089,.076),bank=r(-.52,.52)
  const tone=spent?p[2]:young?p[1]:p[0]
  const col=tint(tone,r(.96,1.21)*(forked?1.11:1)*(rich&&!spent?1.085:1))
  const axis=t=>{
    const d=size*t*(.135+sag*(.32+.54*t))
    return [root[0]+dx*d+side[0]*sweep*size*t*t,
      root[1]+size*t*(1.05-.831*sag*t),
      root[2]+dz*d+side[2]*sweep*size*t*t]
  }
  const pins=basal?4:forked?3:floor(r(7,rich?10:11)),base=forked?.39:.211,last=forked?.618:.906
  const wind=min(.51,size*2.14)
  const stem=t=>{
    const center=axis(t),radius=.00045+.00099*(1-t)
    const rib=direction=>{
      const span=times(direction,radius)
      const a=sub(center,span),b=plus(center,span)
      if(t===0){
        a[1]=site.ground(a[0],a[2])-.00195
        b[1]=site.ground(b[0],b[2])-.00195
      }
      return section(a,b,t*wind,.006,t?1.01:.44)
    }
    const row=rib(side)
    row.center=center
    row.tangent=unit(sub(axis(t+.012),axis(t-.012)))
    // Lateral branches must remain connected when seen edge-on.
    if(!young||abs(angle)>.58)row.depth=rib(unit(cross(row.tangent,side)))
    return row
  }
  let prev=stem(0)
  for(let i=0;i<pins;i++){
    const k=(i+r(-.16,.16))/(pins-1),t=mix(base,last,k)
    const next=stem(t)
    strip(f,prev,next,spent?0x886236:0x8b9746)
    if(next.depth)f.w.detail(3,()=>strip(f,prev.depth,next.depth,spent?0x986a3a:0x929e52))
    const tangent=next.tangent
    const roll=bank+.47*sin(k*2.9+angle)+(basal?.46:0)
    const lateral=plus(times(side,cos(roll)),times(cross(tangent,side),sin(roll)))
    const span=size*(forked?.352:basal?.321:rich?.233:.179)*(.42+.58*sin(PI*clamp(k+.205)))**.81
    for(const s of [-1,1]){
      if(r()<.042+(spent?.094:0))continue
      const dir=unit(plus(times(lateral,s),times(tangent,(forked?.97:.19)+.73*k+r(-.11,.11))))
      const len=span*r(.87,1.17)
      const t0=s<0?r(i===0?.87:.72,.988):1
      const origin=blend(prev.center,next.center,t0),v=mix(prev.v,next.v,t0)
      const w=(forked?.041:basal?.046:rich?.035:.027)*size*r(.87,1.17)*(.98-.23*k)
      const fold=young&&i>0&&i<=5&&s===(i%2?-1:1)
      pinna(f,site,r,tint(col,r(.84,1.16)),origin,v,dir,tangent,len,w,spent,forked,fold)
      if(forked&&i===0){
        const branch=unit(sub(dir,times(tangent,.81)))
        pinna(f,site,r,col,origin,v,branch,tangent,len*.71,w*.67,spent,false)
      }
    }
    prev=next
  }
  pinna(f,site,r,col,prev.center,prev.v,unit(sub(axis(1),prev.center)),side,
    size*(forked?.43:.143),size*(forked?.033:.024),spent,true,young)
}

export default function shade(f,seed,c,site){
  const p=palette[c.season],r=rng(seed^0x24dc9fb9)
  const start=f.w.faces
  const damp=clamp(.6*site.moisture+.4*site.shade)
  const angle=r(-.39,.39),tilt=r(-.22,.21)
  const forked=r()>.56,ferns=r()<.36+.49*damp
  // Only sheltered, clear patches produce a double crown. A neighbouring
  // doorstep, fallen drainpipe or busy tread keeps the plant compact.
  const rich=ferns&&site.density>.74&&damp>.39&&
    (!site.clear||[-.113,0,.113].every(x=>site.clear(x,-.02,.032)))
  const count=1+floor(r(.68,1.89)+site.density)
  const vigor=.78+.48*site.density+.18*damp
  const size=min((site.height||.35)*.913,r(.157,.277)*vigor*(rich?1.28:1))
  const line=bed(f,site,seed,p[4],damp,c.season,ferns)
  const [x,z]=line(0)
  if(ferns){
    for(let i=0;i<count;i++){
      const root=site.project(x+r(-.006,.006),z+r(-.004,.004),-.002)
      const d=i+.5-count*.5
      const young=i===1
      let heading=clamp(angle+d*1.12+r(-.16,.12),-1.5,1.5)
      let arch=clamp(.09+.17*abs(heading)+tilt*d+r(.14,.44),.213,.79)
      let len=size*r(.72,1.033)
      if(rich){
        // Middle leaf stands up. Outer fronds turn towards available light
        // across the landing and away from the wall.
        const towardCentre=x>0?-1:1
        heading=young?angle*.68+.863*towardCentre:(i?1:-1)*(1.27+tilt)
        arch=young?.298:.41+tilt*d*.45
        len=size*(young?1:.877)
      }
      const roomX=.194-Math.sign(heading)*x
      const roomZ=.123+z
      const archLimit=young?arch*.58:arch
      len=min(len,roomX/(abs(sin(heading))*archLimit+.17),roomZ/(cos(heading)*archLimit+.158))
      frond(f,site,seed+10783*(i+1),p,root,heading,len,arch,forked,young,rich)
    }
  }
  if(rich){
    const offshoot=rng(seed^0x71b251)
    const sign=x>0?-1:1
    for(const side of [sign,-sign]){
      if(f.w.faces-start>228)break
      const [u,v]=line(side*offshoot(.095,.219))
      const len=min(offshoot(.198,.251),(.197-u*side)/.846,(.116+v)/.595)
      if(len<.09)continue
      const root=site.project(u,v,-.002)
      const angle=side*offshoot(1.006,1.21)
      frond(f,site,seed+side*71677,p,root,angle,len,offshoot(.63,.749),false,false,true,true)
    }
  }
  if(ferns&&c.season===1&&damp>.31){
    f.w.detail(3,()=>fiddlehead(f,site,seed^2571,p,...line(-.09),size))
  }
  const side=r()>.5?-1:1
  tuft(f,site,seed^713611,p,...line(side*r(.32,.72)),r(.054,.107),floor(r(5,10)))
  if(!ferns||(r()<.47&&f.w.faces-start<275))tuft(f,site,seed^957193,p,...line(-side*.13),r(.095,.138),floor(r(8,13)))
}
