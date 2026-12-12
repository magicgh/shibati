import { M, TAU, clamp, cos, cross, dot, max, min, plus, sin, sub, times, unit } from './math.js'
import { colorMix, grid } from './humanMesh.js'
import { oval, rings } from './model.js'

// Use the same grip centre for the skeleton, the curled fingers, the object
// and the strap. The hand hangs from the origin with the thumb along +z.
function grip(p,i){
  const sign=2*i-1
  const held=(!i&&(p.gear===1||p.gear===3))||(i&&(p.gear===2||p.gear===4))||
    (p.gear===5&&p.sling===sign)
  if(!held)return null
  const r=[0,.012,.011,.014,.021,.009][p.gear]
  return {r,center:[-sign*(.017+r),-.055,0]}
}
function chestGrip(p,sign){
  const pack=p.gear===2
  const x=(pack?.128:.061)*sign*(p.feminine?.917:1)
  const y=pack?.299:.306
  const mass=.56+.44*p.build
  const fill=p.coat?.018:p.jacket?.01:0
  const belly=max(0,p.belly??0)
  const z=(p.feminine?.144:.13)*mass+fill+(pack?.002:.027)+belly*.43
  const axis=unit(pack?[-.09*sign,1,-.047]:[.912*sign,1,-.098])
  return {point:[x,y,z],axis}
}

// A single continuous skin surface through each knuckle. The axes are
// transported along the joints, keeping the nail on the back of the finger.
function digit(f,profile,side,color,n,axis,nail){
  const mid=profile.length-1
  const planes=profile.map((p,j)=>{
    const along=unit(sub(profile[min(j+1,mid)],profile[max(0,j-1)]))
    const crosswise=unit(sub(axis,times(along,dot(along,axis))))
    const back=times(cross(along,crosswise),side)
    return {crosswise,back}
  })
  const flush=colorMix(color,0xbc725e,.28)
  function point(a,j){
    const [x,y,z,r,w,shade=1]=profile[j]
    const {crosswise,back}=planes[j],u=cos(a),v=sin(a)
    const d=plus(times(back,r*u),times(crosswise,w*v))
    return [x+d[0],y+d[1],z+d[2],shade*(.97+.03*u),
      colorMix(color,flush,j/mid),plus(times(back,u),times(crosswise,v))]
  }
  grid(f,n,mid,M.skin,color,(u,v,i,j)=>point(TAU*u,j),true)
  if(!nail)return
  const horn=colorMix(color,0xf3c4ab,.39)
  grid(f,4,3,M.skin,horn,(u,v,i,j)=>{
    const angle=(u-.5)*(1.9-1.61*(v-.5)**2)
    const a=point(angle,mid-4+j)
    const normal=a[5]
    return [a[0]+.00037*normal[0],a[1]+.00037*normal[1],a[2]+.00037*normal[2],
      j===3?1.06:.98,horn,normal]
  })
}
// Shared boundary for the forearm and the open palm. It carries the
// same normal and continuous skin coordinates on either side of the seam.
function wristRing(p,u,y){
  const c=cos(TAU*u),s=sin(TAU*u),r=.854+.146*p.build
  return [.0227*c*r,y,.027*s*r,.988,p.skin,unit([c,-.027,.86*s]),u,-1.263]
}

function hand(f,p,lod,i,joined=false){
  const a=1-2*i
  const {skin}=p,held=grip(p,i)
  if(lod>=2){
    oval(f,held?.013*a:.006*a,held?-.038:-.06,.003,.031,held?.055:.083,.039,M.skin,skin,7)
    return
  }
  const width=p.feminine?.956:1
  const palm=[
    [-.093,.002,.002,.007,.022,.76],[-.084,0,.001,.014,.034,.92],
    [-.075,-.001,.001,.019,.039,.99],[-.059,-.003,.001,.02,.04,.97],
    [-.042,-.002,.002,.021,.039,.99],[-.023,0,.002,.024,.034,.96],
    [-.012,0,0,.024,.03,.981],[0,0,0,.024,.029,.986],
    [.009,0,0,.023,.026,.976],[.016,0,0,.017,.02,.92],[.024,0,0,.003,.004,.81]
  ].map(([y,x,z,r,w,shade])=>[x*a,y<0&&held?y*.812:y,z,r*width,w*width,shade])
  if(held){
    // A closed hand ends at the row of knuckles. Extending the open
    // palm beyond them would poke a wedge between each curled finger.
    palm.splice(0,4,[-.001*a,-.059,.001,.004*width,.018*width,.81],
      [-.002*a,-.055,.001,.01*width,.029*width,.93],
      [-.003*a,-.051,.001,.015*width,.035*width,.982],
      [-.003*a,-.046,.001,.019*width,.039*width,.982])
  }
  if(lod===0){
    const pink=colorMix(skin,0xe8a586,.33)
    const darker=colorMix(skin,0x783427,.26)
    if(joined)palm.splice(8)
    grid(f,18,palm.length-1,M.skin,skin,(u,v,i,j)=>{
      if(joined&&j===palm.length-1)return wristRing(p,u,0)
      const [x,y,z,w,d,shade]=palm[j]
      const c=cos(TAU*u),s=sin(TAU*u)
      const dorsal=max(0,-c*a),inner=max(0,c*a)
      const wave=cos(11.4*s+.74)
      const knuckle=max(0,1-2460*(y+.073)**2)
      const wrist=max(0,1-7210*(y+.002)**2)
      const t=knuckle*dorsal
      const tendon=dorsal*(knuckle*.00171+.00081*sin(Math.PI*v))*wave
      const pigment=colorMix(colorMix(skin,pink,inner),darker,.69*t+.179*wrist)
      return [x+c*(w+tendon+.002*t),y,z+d*s,shade*(1+.048*t*wave),pigment,null,u,3*y-1.263]
    },true)
  }else rings(f,palm,M.skin,skin,8)
  // Thenar eminence and the fleshy sweep from the wrist to the thumb.
  oval(f,a*.013,-.034,.021,.015,.027,.017,M.skin,skin,lod===0?9:6)
  if(lod===0){
    for(let j=0;j<4;j++){
      const span=[.057,.074,.081,.072][j]*width
      const z=((j-1.5)*.01885+.001)*width
      const r=[.0087,.0098,.0101,.0098][j]*width
      const row=[]
      if(held){
        const center=.017+held.r,R=held.r+r*.978
        const reach=[.88,.974,1,.958][j]
        row.push([-.002*a,-.033,z*.868,.012,r,.93])
        for(let k=0;k<=9;k++){
          const t=k/9,angle=3.032+t*(held.r>.018?3.04:3.52)*reach
          const bulge=[1.14,1.03,1.09,.97,.91,.972,.82,.81,.614,.12][k]
          const rad=R+.0011*sin(3*angle)
          row.push([a*(center+rad*cos(angle)),-.055+rad*sin(angle),z+.0017*sin(angle+j),
            r*bulge,r*bulge,k===3||k===6?.863:.98])
        }
      }else{
        // Relaxing the fingers against a flat wiping cloth uses a longer
        // reach than the loosely curled hand of a walking visitor.
        const wipe=p.vendor&&!i
        const curl=wipe?.69+.092*j+.161*sin(p.variant*17.3):
          1.13-.052*j+.136*sin(p.variant*17.3+i*4.8+j*.241)
        const root=-.074+(j===0?.008:0)
        const knuckles=[
          [-.24,-.002,1.25,.84],[-.03,-.002,1.08,.92],[.129,0,1.038,1],
          [.33,.003,.938,.96],[.51,.006,1.037,.92],[.56,.008,.958,.84],
          [.693,.014,.888,.98],[.764,.021,.889,.89],[.821,.027,.797,.98],
          [.851,.033,.69,1],[.867,.036,.054,.94]
        ]
        if(wipe)knuckles.splice(6,5,[.71,.013,.888,.98],[.799,.017,.889,.89],
          [.897,.023,.797,.98],[.958,.027,.69,1],[1,.031,.054,.94])
        for(const [t,x,size,shade] of knuckles){
          const spread=(j-1.37)*(wipe?.0031:.0019)*clamp(t)
          row.push([a*x*curl,root-t*span,z+spread,r*size,r*size,shade])
        }
      }
      digit(f,row,a,skin,8,[0,0,1],true)
    }
  }else{
    oval(f,held?a*(.017+held.r):.008*a,held?-.068:-.109,.003,
      held?held.r+.018:.021,held?.021:.046,.038,M.skin,skin,7)
  }
  const handle=held?.018+held.r:0
  const thumb=held?[
    [.009,-.012,.019,.017,.019],[.018,-.021,.028,.016,.016],
    [.029,-.025,.035,.014,.014],[.039,-.029,.034,.013,.013],
    [handle+.014,-.032,.03,.0121,.0121],[handle+.018,-.036,.024,.011,.011,.9],
    [handle+.019,-.04,.018,.011,.011],[handle+.02,-.042,.014,.009,.0095],
    [handle+.018,-.044,.009,.002,.002]
  ]:[
    [.007,-.015,.017,.016,.018],[.015,-.029,.029,.016,.016],
    [.022,-.042,.038,.014,.014],[.025,-.052,.043,.013,.012],
    [.026,-.063,.045,.012,.012],[.027,-.071,.044,.011,.011,.87],
    [.029,-.079,.043,.011,.011],[.031,-.087,.041,.009,.009],
    [.032,-.091,.039,.002,.002]
  ]
  digit(f,thumb.map(([x,...r])=>[a*x,...r]),a,skin,lod===0?8:5,[a,0,0],lod===0)
}

export { grip, chestGrip, hand, wristRing }
