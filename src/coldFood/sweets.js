// The two enamel bowls hold the unsweetened rice preparations in cooling
// water. Only the portions handed over the counter have dark sugar syrup.
import { M, TAU, PI, cos, sin, clamp, hypot, max, mix, sqrt, tint, unit, smooth } from '../math.js'
import { grid, colorMix } from '../humanMesh.js'

// Draw the discoloured waterline separately from the level fill. Each ring
// uses the same facets as its vessel, so there is no light leak at the lip.
export function pool(f,r,y,tone,n){
  const edge=.0016
  const shades=[1.08,1.04,.82,.57]
  grid(f,n,3,M.glass,tone,(u,v,i,j)=>{
    const a=u*TAU,d=r*[0,.79,.966,1][j]
    const rise=j===3?edge:j===2?.00031:0
    const skew=j===3?-.23:j===2?-.067:0
    return [d*cos(a),y+rise,d*sin(a),shades[j]+v*.059*sin(5*a),tone,
      unit([cos(a)*skew,1,sin(a)*skew]),.57+d*cos(a),.32+d*sin(a)]
  },true)
  f.w.detail(2,()=>{
    const p=(i,t,depth,h)=>{
      const a=TAU*i/n,b=TAU*(i+1)/n
      const x=mix(cos(a),cos(b),t),z=mix(sin(a),sin(b),t)
      return [x*r*depth,y+h,z*r*depth]
    }
    for(let i=0;i<n;i++){
      if(i%4===1)continue
      const k=.017+.26*(1+sin(i*7))
      f.face(p(i,k,.967,.0006),p(i,k+.26,.968,.00061),p(i,k+.33,.983,.00129),
        p(i,k+.09,.979,.0011),M.plain,colorMix(tone,0xffefd3,.19+.13*cos(i)))
    }
  })
}

// Ice cracked off a single slab is dull beneath the water and clear along
// the shattered edge. Pack by actual radius, avoiding interlocking cubes.
export function shavedIce(f,r,hot,sold){
  const level=.251-.019*sold
  pool(f,.127,level,0x91a6a1,16)
  const placed=[]
  const count=Math.round((hot?22:14)*(1-.43*sold))
  for(let pass=0;pass<150&&placed.length<count;pass++){
    const a=r(0,TAU),rad=pass<16?r(.021,.034):r(.009,.021)
    const d=(.120-rad)*sqrt(r()),x=cos(a)*d,z=sin(a)*d
    if(placed.some(([u,v,w])=>hypot(u-x,v-z)<(rad+w)*.91))continue
    placed.push([x,z,rad])
    const g=f.child(x,level,z,r(0,TAU)),h=r(.42,.85)*rad
    const n=pass%3?6:5,tilt=r(-.27,.29),width=r(.59,.97)
    const outer=Array.from({length:n},(_,k)=>{
      const t=TAU*(k+r(-.19,.19))/n,w=rad*r(.73,1)
      return [w*cos(t),h*(.72+tilt*sin(t)+r(-.11,.11)),w*sin(t)*width]
    })
    const middle=[rad*.06,h,-rad*.076]
    const cap=outer.map(([u,v,w])=>[u*.792,v+h*.163,w*.888])
    const base=outer.map(([u,,w])=>[u*1.05,-.003,w*.94])
    for(let j=0;j<n;j++){
      const k=(j+1)%n
      const color=tint(0xbdd1cf,r(.895,1.083))
      g.face(base[j],base[k],outer[k],outer[j],M.glass,color,[.43,.65,.97,1.031])
      g.face(outer[j],outer[k],cap[k],cap[j],M.glass,0xd4e3df,[.937,.829,1.19,1.038])
      g.face(cap[j],cap[k],middle,middle,M.glass,color,[.817,1.061,.913,.913])
    }
    g.w.detail(3,()=>{
      for(let j=0;j<2;j++){
        const k=(j*3+1)%n,l=(k+1)%n,t=r(.16,.44)
        const point=(u,v)=>middle.map((c,i)=>c+(cap[k][i]-c)*u+(cap[l][i]-c)*v+(i===1?.00014:0))
        g.face(point(.03,t),point(.104,t+.096),point(.44,t+.058),point(.296,t-.122),
          M.plain,j?0xd9e3de:0xa3beb9)
      }
    })
  }
}

// Rice paste dropped through a colander sets as a plump, translucent
// tadpole: a round head about the width of a finger nail and a curled
// tail. They float half awash, so only the upper side shows above water.
const along=[.012,.08,.22,.45,.72,1]
export function liangxia(f,r,y,radius,count,sweet=false){
  const phase=r(-PI,PI)
  const water=sweet?0x7a3510:0xa3a693
  for(let i=0;i<count;i++){
    const a=2.39996*i+phase+r(-.164,.164)
    const length=r(.022,.032)*(sweet?.9:1)
    const width=r(.0038,.005)
    const bend=length*r(-.32,.32)
    const dist=(radius-.55*length-width)*sqrt((i+r())/count)
    const x=cos(a)*dist,z=sin(a)*dist
    // The last scoop has cleared a space around the ladle.
    if(!sweet&&hypot(x+.054,z-.033)<.055)continue
    const angle=PI*.5-a+r(-1.33,1.24)+.36*sin(x*31+z*25)
    // Lower drops are seen through the water and lose their whiteness.
    const deep=i%5===0||i%13===3
    const lift=deep?-.0021:r(-.0012,-.0004)
    const g=f.child(x,y+lift,z,angle)
    const hue=sweet?(deep?0xb57a3c:0xf3d59c):(deep?0xbcc0ae:0xe2e3d6)
    const col=tint(hue,r(.94,1.04))
    g.w.detail(i%3?2:3,()=>grid(g,5,along.length-1,M.glass,col,(u,v,i,j)=>{
      const t=along[j],s=u*TAU
      const k=t<.22?sqrt(max(0,1-((.22-t)/.22)**2)):.12+.88*(1-(t-.22)/.78)**1.1
      const w=width*k,cx=(t-.3)*length,cz=bend*t*t
      const nose=t<.22?-(1-t/.22)*1.3:.12
      return [cx,.74*w*sin(s),cz+w*cos(s),(.5+.58*max(0,sin(s)))*(1-.2*t),
        colorMix(col,water,.5*t*t+(sin(s)<0?.3:0)),unit([nose,sin(s)/.74,cos(s)]),.57+cx,.32+cz]
    },true))
  }
}

// A hand-filled mould leaves a shallow ring and a slight lean. The sauce
// follows the same lobed profile as the pudding all the way to the water.
const cakeProfile=[
  [.043,-.003],[.049,.004],[.05,.009],[.046,.024],[.043,.031],
  [.039,.035],[.035,.0367],[.032,.036],[.030,.0378],[.025,.037],
  [.018,.0346],[.00005,.0341]
]

export function lianggao(f,r,scale,served=false){
  const n=served?30:18,phase=r(-PI,PI),lean=r(-.0014,.0014)
  const oval=r(.923,1.014)
  const shoulder=(a,j,pad=0)=>{
    const [rad,h]=cakeProfile[j]
    const radius=scale*(rad+pad)*(1+.018*sin(3*a+phase)+.01*cos(7*a-.8))
    const lift=h+lean*cos(a)*rad*19.3+.00049*sin(7*a-1)*rad*20
    return [radius*cos(a),scale*lift,oval*radius*sin(a)]
  }
  const coating=(a,j)=>{
    if(!served)return 0
    // A shallow thumb print left by the upturned bowl collects syrup.
    const d=sin(a*3+phase)*.43+sin(a*5)*.18+cos(2*a)*.25
    const stream=max(0,cos(a-.41))**28+.67*max(0,cos(a-3.9))**25
    return clamp((j-8.73)*.805+d+stream*6.23)
  }
  // Set rice jelly is translucent. Light scatters through it like skin, and
  // its lower wall takes on the water and enamel behind it.
  const jelly=served?0xf0eadb:0xe6e7dd
  grid(f,n,cakeProfile.length-1,M.skin,jelly,(u,v,i,j)=>{
    const a=u*TAU,p=shoulder(a,j)
    const syrup=coating(a,j)
    const body=colorMix(jelly,served?0xd2bf9c:0xacb19f,.68*(1-smooth(.08,.75,v)))
    const color=colorMix(body,0x742204,syrup)
    const shade=.63+.36*Math.min(1,4*v)+.062*cos(a*4+phase)*sin(PI*v)
    return [...p,shade,color]
  },true)
  if(!served)return
  f.w.detail(2,()=>{
    // Brown sugar hugs one shoulder and forms a dark rim where it gathers.
    for(const [a,w] of [[.41,.148],[3.9,.087],[2.51,.062]]){
      const p=(k,t)=>shoulder(a+w*t*(1-.26*sin(k*1.4))+.03*sin(k*1.02),k,.00084)
      for(let k=0;k<7;k++){
        f.face(p(k,-1),p(k,1),p(k+1,1),p(k+1,-1),M.glass,k<2?0x712202:0x9b370a)
        f.face(p(k,.46),p(k,.63),p(k+1,.63),p(k+1,.46),M.plain,0xd77426)
      }
    }
    // Surface tension at the dished centre leaves an amber edge and
    // a few pinhead bubbles. Keep the liquid level despite the mould's lean.
    const top=.0364*scale
    pool(f,.0227*scale,top,0x692107,18)
    for(let j=0;j<13;j++){
      const i=r(0,TAU),d=sqrt(r())*.018*scale,w=r(.00038,.00102)
      const x=d*cos(i),z=d*sin(i)*oval
      const y=top+.00036
      f.face([x-w,y,z],[x,y,z-w*.85],[x+w,y+.00016,z],[x,y,z+w],M.plain,j%4?0x983600:0xe49740)
    }
  })
}
