import { M, TAU, clamp, cos, cross, dot, max, min, plus, sin, sub, times, tint, unit } from './math.js'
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
  const z=(p.feminine?.144:.13)*mass+fill+(pack?-.013:.027)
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
function hand(f,p,lod,i){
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
    [-.012,0,0,.024,.031,.94],[0,0,0,.025,.03,.98],
    [.013,0,0,.025,.029,.94],[.022,0,0,.019,.023,.88],[.029,0,0,.003,.004,.81]
  ].map(([y,x,z,r,w,shade])=>[x*a,y<0&&held?y*.812:y,z,r*width,w*width,shade])
  rings(f,palm,M.skin,skin,lod===0?12:8)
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
        row.push([-.002*a,-.036,z,.012,r,.93])
        for(let k=0;k<=9;k++){
          const t=k/9,angle=3.032+t*(held.r>.018?3.04:3.52)*reach
          const bulge=[1.14,1.03,1.09,.97,.91,.972,.82,.81,.614,.12][k]
          const rad=R+.0011*sin(3*angle)
          row.push([a*(center+rad*cos(angle)),-.055+rad*sin(angle),z+.0017*sin(angle+j),
            r*bulge,r*bulge,k===3||k===6?.863:.98])
        }
      }else{
        const curl=.69+.092*j+.161*sin(p.variant*17.3+i*4.8)
        const root=-.074+(j===0?.008:0)
        const knuckles=[
          [-.24,-.002,1.25,.84],[-.03,-.002,1.08,.92],[.129,0,1.038,1],
          [.33,.003,.938,.96],[.51,.006,1.037,.92],[.56,.008,.958,.84],
          [.71,.013,.888,.98],[.799,.017,.889,.89],[.897,.023,.797,.98],
          [.958,.027,.69,1],[1,.031,.054,.94]
        ]
        for(const [t,x,size,shade] of knuckles){
          const spread=(j-1.37)*.0031*clamp(t)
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

export { grip, chestGrip, hand }
