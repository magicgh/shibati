import { abs, clamp, cos, exp, floor, max, min, mix, rng, sin, smooth, sqrt, TAU, PI, tint, unit, M } from './math.js'
import { grid, filament, colorMix, rgb } from './humanMesh.js'

// Facial measurements are in millimetres relative to the eye line. The
// central profile controls the bony landmarks under the soft tissue.
// Height, centre, half breadth, half depth and ambient occlusion.
const skull=[
  [-104,36,.4,.5,.44],[-102,36,16,27,.57],[-98,32,28,43,.71],
  [-91,21,44,60,.86],[-83,10,55,74,.94],[-75,6,60,78,.98],
  [-68,4,63,78,.97],[-61,2,65,82,.98],[-54,1,66.5,84,1],
  [-44,0,68,85,.99],[-33,-1,71,86,1],[-22,-1,74,86,1],
  [-11,-1,75.4,85,.99],[0,-1,75,85,1],[13,-1,75.7,87,1],
  [26,-1.8,76.8,88,1],[45,-3,76.5,87,.99],[63,-6,73,86,.97],
  [78,-9,68,82,.95],[90,-11,58,73,.89],[101,-12,43,57,.8],
  [108,-13,26,35,.74],[111,-13,.6,.6,.7]
]
const bridge=[
  [-46,0],[-41,.88],[-39,2.15],[-37,6.54],[-35,13.7],[-33,18.7],
  [-30,21.6],[-27,21.3],[-23,18.7],[-17,15.4],[-9,11],[-2,7.8],
  [5,5.3],[13,3.7],[22,1.06],[34,0]
]
const planes=[
  [-104,-102,-100,-97,-94,-91,-87,-83,-79,-75,-72,-69,-67,-65,-63,-61,
    -59,-57,-55,-53,-51,-49,-47,-45,-43,-41,-39,-37.8,-36.4,-35,-33.6,-32,
    -30,-28,-26,-24,-22,-20,-18,-16,-14,-12,-10,-8,-6,-4,-2,0,2,4,6,8,10,12,
    14,16,19,22,26,30,35,41,49,58,67,76,84,91,97,102,106,109,111],
  [-104,-100,-94,-87,-78,-69,-63,-58,-53,-47,-41,-37,-34,-31,-27,-21,-15,
    -10,-6,0,6,12,18,26,37,48,63,78,90,101,108,111],
  [-104,-97,-85,-73,-58,-44,-35,-29,-17,-2,12,28,48,70,89,105,111],
  [-104,-96,-80,-57,-34,-4,25,58,88,111]
]

function cubic(table,y,k){
  if(y<=table[0][0])return table[0][k]
  if(y>=table.at(-1)[0])return table.at(-1)[k]
  let i=1
  while(table[i][0]<y)i++
  const a=table[max(0,i-2)],b=table[i-1],c=table[i],d=table[min(i+1,table.length-1)]
  const h=c[0]-b[0],t=(y-b[0])/h
  const s0=h*(c[k]-a[k])/(c[0]-a[0]),s1=h*(d[k]-b[k])/(d[0]-b[0])
  return b[k]+t*(s0+t*(3*(c[k]-b[k])-2*s0-s1+t*(s0+s1-2*(c[k]-b[k]))))
}
function g(x,y,w,h){return exp(-x*x/(w*w)-y*y/(h*h))}
const metric=v=>v*.001

function anatomy(p){
  const {age,feminine,variant=.5,skin,build}=p
  const mature=smooth(.29,.96,age)
  const lean=clamp((1.075-build)*2.8)
  const wide=(feminine?.95:1.015)*(.957+.076*variant+.085*(build-1))
  const jaw=(feminine?.929:.988)+.029*mature-.023*lean+.026*sin(variant*43)
  const cheekSize=1+.29*(build-1)-.13*mature
  const nose=(feminine?.919:1.016)*(.938+.091*variant)+.032*mature
  const mouth=-55.1-mature*2.03+1.67*cos(variant*14.6)
  const lipWidth=(feminine?22.3:24.28)*wide*(1+.067*sin(variant*32.6))
  const eye=31.32*wide+.86+1.48*sin(variant*23)
  const halfEye=14.26*(feminine?1.019:1)*(.966+.051*variant)
  const brow=13.43+(feminine?2.37:.6)+1.59*sin(27*variant)-.85*mature
  const arch=(feminine?3.36:2.14)+.56*cos(18*variant)
  const tilt=(feminine?1.01:.68)+.39*cos(12.14*variant)-.77*mature
  const follicle=feminine?0:.32+.37*mature+.19*cos(33.46*variant)
  const r0=skin>>16,g0=(skin>>8)&255,b0=skin&255
  function sectionMM(y){
    const vertical=smooth(-73,2,y)
    const w=cubic(skull,y,2)*wide*mix(jaw,1,vertical)
    const center=cubic(skull,y,1)+2.18*cos(variant*41)*g(y+83,0,25,1)
    const radius=cubic(skull,y,3)
    return [y,center,w,radius,cubic(skull,y,4),cubic(bridge,y+1.05*mature,1)]
  }
  // Nasolabial, orbital and temple hollows share one continuous surface
  // with the cheek, nose and chin. Small pigment changes follow the same
  // landmarks as the geometry to avoid artificial lines at patch boundaries.
  function tissue(x,row,k,pigment){
    const [y,z,,radius,base,projection]=row
    if(k<=0)return pigment?[z+k*radius,base*.83,tint(skin,.95)]:z+k*radius
    const d=abs(x)
    const offset=x>0?.59:-.55
    const dx=d-eye-offset*.47
    const socket=g(dx,y+.24-tilt*dx/halfEye,19.3,12.1)
    const browRidge=g(dx+2,y-brow*.93,23.1,8.65)
    const browOuter=g(dx-14,y-brow,13.9,8.26)
    const glabella=g(d,y-14,10.3,14.1)
    const zygoma=g(dx-12,y+22,24.8,16.7)
    const hollow=g(dx-15,y+51,17.5,18.7)
    const temple=g(dx-36,y-4,12.9,23.4)
    const bag=g(dx,y+10.1-.0045*dx*dx,14.8,4.94)
    const bagShadow=g(dx+.8,y+14.1-.0085*dx*dx,16.7,3.93)
    const alar=g(d-11.63*nose,y+32.17+1.31*mature,5.28,5.31)
    const crease=g(d-16.86*nose,y+33.57,2.64,4.68)
    const nostril=g(d-7.52*nose,y+35.89+1.32*mature,3.59,1.52)
    const cusp=g(d,y+29.3,13.2,7.45)
    const nasalRoot=g(d-7.9,y+8.1,5.8,16.1)
    const width=(9.35+2.12*cusp+1.58*glabella)*nose
    const ridge=projection*nose*exp(-d*d/(width*width))
    const septum=g(d,y+37.9+1.18*mature,2.83,3.7)
    const foldX=17.81-(y+37)*.333+.94*offset
    const fold=g(d-foldX,y+49,2.64,15.8)
    const foldOuter=g(d-foldX-3.7,y+46,5.89,16.4)
    const muzzle=g(d,y-mouth,30.9,14.2)
    const philtrum=g(d,y-mouth-9,2.76,5.46)
    const tubercle=g(d-4,y-mouth-8,2.31,5.86)
    const lipDip=g(d,y-mouth+10.4,17.2,3.97)
    const corner=g(d-lipWidth,y-mouth+1,4.34,4.48)
    const chin=g(d,y+82.6,19.7,10.61)
    const jowl=g(dx-19,y+63,13.91,16.7)
    const bulge=(3.85*cheekSize*zygoma-1.86*(.58+lean)*hollow-1.21*temple
      -5.79*socket+(feminine?1.91:2.85)*browRidge+1.33*browOuter+.73*glabella
      +(.62+1.19*mature)*bag-(.57+.61*mature)*bagShadow
      +ridge+8.41*alar+1.51*nasalRoot-1.81*nostril+2.61*septum-1.35*crease
      -(1.04+1.91*mature)*fold+(1.19+1.08*mature)*foldOuter
      +3.85*muzzle-.79*philtrum+.87*tubercle-1.35*lipDip-1.12*corner
      +1.57*chin+1.61*mature*jowl)
    const depth=z+radius*k**.725+bulge*k
    if(!pigment)return depth
    const moustache=g(d,y-mouth-8.37,17.86,4.84)
    const jawHair=smooth(-47,-81,y)*(.64+.36*abs(sin(x*.32)))
    const beard=follicle*(.17*moustache+.137*jawHair)
    const weathered=.53*mature+.47*variant
    const cheeks=zygoma*.58+alar*.52+cusp*.53
    const bronze=.029*weathered*(temple+smooth(12,34,y))
    const rough=.0061*sin(x*8.6+y*9.2)*cos(y*3.9-x*12.7)
    const r=r0*(1+.057*cheeks-.069*socket-.041*bagShadow-beard-bronze+rough)
    const gr=g0*(1-.059*cheeks-.094*socket-.066*bagShadow-.79*beard-.72*bronze+rough)
    const b=b0*(1-.055*cheeks-.059*socket-.003*bagShadow-.48*beard-.5*bronze+rough)
    const shade=base*(1-.165*socket-.086*bagShadow-.036*temple-.054*hollow
      -.143*g(d,y+37.66,16,5)-.336*nostril-.084*crease-.122*lipDip-.082*corner
      -(.046+.087*mature)*fold-.027*philtrum-.053*jawHair)
    return [depth,shade,rgb(r,gr,b)]
  }
  function depth(x,y){
    const row=sectionMM(y),k=sqrt(max(.0001,1-(x/row[2])**2))
    return tissue(x,row,k,false)
  }
  function normal(x,y){
    const dx=depth(x+.55,y)-depth(x-.55,y),dy=depth(x,y+.55)-depth(x,y-.55)
    return unit([-dx,-dy,1.1])
  }
  function point(x,y,raise=0,shade=1,col=skin,n=null){
    return [metric(x),metric(y),metric(depth(x,y)+raise),shade,col,n,.47+x*.005,.5+y*.004]
  }
  function section(y){
    const [h,z,w,r,oc]=sectionMM(y*1000)
    return [metric(h),metric(z),metric(w),metric(r),oc]
  }
  return {section,sectionMM,depth,normal,tissue,point,mature,eye,halfEye,brow,arch,tilt,
    nose,mouth,lipWidth,wide,variant,skin,age,feminine,follicle}
}

function skullSurface(f,p,lod,h){
  const rows=planes[lod].map(y=>h.sectionMM(y)),slices=[72,32,16,10][lod]
  grid(f,slices,rows.length-1,M.skin,p.skin,(u,v,i,j)=>{
    const a=TAU*u,t=a+[.565,.39,.186,.077][lod]*cos(a)
    const row=rows[j],x=row[2]*cos(t),y=row[0]
    const [z,shade,c]=h.tissue(x,row,sin(t),true)
    return [metric(x),metric(y),metric(z),shade,c,null,u,(104+y)/213]
  },true)
}

const front=[0,0,1]
function orbital(h,side){
  const {eye,halfEye,tilt,mature,variant,feminine}=h
  const opening=(feminine?1.021:.975)*(1.032-.18*mature+.031*side*sin(28*variant))
  return u=>{
    const a=2*u-1,x=side*(eye+a*halfEye)+.29
    const line=-.51+tilt*a-.28*a*a+side*.33*cos(12.1*variant)
    const k=max(.014,sin(PI*u))**.849
    const top=line+opening*k*(4.56+.37*a)
    const bottom=line-opening*k*(3.44-.34*a)
    const close=line-1.75*k
    const depth=(y,extra=0)=>h.point(x,y,k*(2.04+.9*max(0,1-(y-line)**2/23))+extra)
    return {x,line,k,top,bottom,close,depth}
  }
}
function eyeSurface(f,p,lod,h,side){
  const contour=orbital(h,side)
  const w=lod===0?24:10,j=lod===0?10:4
  const irisX=side*h.eye+.37+.74*sin(h.variant*11)
  const irisY=-.91+.42*cos(h.variant*14)
  const warm=0x965f49
  grid(f,w,j,M.plain,0xba9e86,(u,v)=>{
    const {x,line,k,top,bottom,depth}=contour(u)
    const y=mix(bottom,top,v)
    const dx=x-irisX,dy=y-irisY
    const d=sqrt(dx*dx+dy*dy)
    const radius=5.88-.29*h.mature
    const striation=.59+.17*cos(41*Math.atan2(dy,dx))+.09*sin(d*2.7)
    const iris=colorMix(0x271f19,0x58422d,striation)
    const outer=colorMix(iris,0x271e1a,smooth(radius-1.43,radius-.27,d))
    const pigment=colorMix(0x171617,outer,smooth(2.28,3.29,d))
    const sclera=colorMix(warm,0xbab1a0,smooth(.041,.58,k)*(.72+.24*k))
    const color=colorMix(pigment,sclera,smooth(radius-.49,radius+.37,d))
    const q=depth(y,.43*max(0,1-d*d/50))
    q[3]=(.43+.5*sin(PI*v)**.68)*(.81+.17*k)*(.94+.09*(1-v))
    q[4]=color
    q[5]=unit([.067*dx+.243*side,.083*(y-line),1])
    return q
  },false,front)
  if(lod===0){
    const u=.5+.5*side*(irisX+.97-(side*h.eye+.29))/h.halfEye
    const lid=contour(u),y=irisY+1.28
    const point=lid.depth(y,.63)
    // A small corneal reflection just under the upper eyelid.
    grid(f,3,2,M.plain,0xded5bd,(u,v)=>{
      const x=u-.5
      return [point[0]+.00103*x,point[1]+(v-.5)*(.00095-.0014*x*x),
        point[2]+.00024,1.07,0xded6c6,front]
    })
  }
}

// The lid's lower boundary follows the actual eyeball as it closes. Both
// morph targets have identical topology, including the fine lash line.
function blinkLayer(f,p,closed=0,lod=0){
  const h=anatomy(p),n=lod===0?18:9
  for(const side of [-1,1]){
    const contour=orbital(h,side)
    for(const sign of [-1,1]){
      const upper=sign===1
      function edge(u){
        const q=contour(u)
        return {...q,y:mix(upper?q.top:q.bottom,q.close,closed)}
      }
      grid(f,n,lod===0?5:3,M.skin,p.skin,(u,v)=>{
        const q=edge(u),end=upper?q.top+5.81*q.k:q.bottom-4.93*q.k
        const y=mix(q.y,end,v)
        const prominence=upper?1.49:.69
        const t=sin(PI*v)
        const z=.69+prominence*q.k*t
        const surface=q.depth(y,z)
        surface[2]=mix(surface[2],.001*(h.depth(q.x,y)-.14),v**1.54)
        surface[3]=upper?.71+.19*t:.77+.16*t
        surface[4]=colorMix(p.skin,upper?0x875445:0xa6685e,.34*(1-v))
        return surface
      },false,front)
      const lash=upper?colorMix(p.hair,0x482d24,.56):tint(p.skin,.64)
      grid(f,n,1,M.plain,lash,(u,v)=>{
        const q=edge(u)
        const y=q.y+sign*(v-.23)*(upper?1.24:.67)*q.k
        const surface=q.depth(y,.97+.16*v)
        surface[4]=colorMix(lash,p.skin,v*.38)
        surface[5]=front
        return surface
      })
      if(lod===0&&upper){
        for(let i=3;i<15;i++){
          const q=edge(i/15)
          const y=q.y
          const x=q.x,z=q.depth(y,1.02)[2]
          const rise=(p.feminine?1.13:.77)*q.k
          filament(f,[
            [x*.001,y*.001,z,.00018,.83],
            [(x+.67*side)*.001,(y+.22*rise)*.001,z+.00077,.00015,.84],
            [(x+1.09*side)*.001,(y+rise)*.001,z+.00115,.000045,.87]
          ],front,M.hair,lash)
        }
      }
    }
  }
}
function brows(f,p,lod,h,side){
  const {skin,hair,feminine}=p
  const width=feminine?4.14:5.77
  const root=colorMix(hair,0x49372e,.57)
  function shape(t){
    const x=side*(h.eye-18.9+43.2*t)
    const y=h.brow-2.41+sin(t*.83*PI)*h.arch-3.01*t**4+side*.52*cos(h.variant*21)
    const r=(.33+.69*sin(t*PI)**.6)*(.66-.28*t)*width
    return {x,y,r}
  }
  grid(f,lod===0?18:8,lod===0?4:2,M.hair,root,(u,v)=>{
    const {x,y,r}=shape(u),d=2*v-1
    const pigment=colorMix(root,skin,.23+.55*abs(d)**1.36+.177*abs(2*u-1)**3)
    const q=h.point(x,y+d*r,.53+.48*(1-d*d),.9,pigment,unit([side*.32,.14,1]))
    q[6]=u*.49;q[7]=v*.13
    return q
  })
  if(lod>0)return
  const r=rng(923391*side+h.variant*214871)
  for(let i=0;i<42;i++){
    const t=(i+r(.05,.95))/42
    const {x,y,r:w}=shape(t),base=y+r(-1.16,.44)*w
    const length=r(2.5,4.9),dy=(1.42-1.91*t)*w
    const curve=[]
    for(let j=0;j<3;j++){
      const u=j*.5
      const q=h.point(x+side*length*u,base+dy*u+.54*sin(PI*u),1.09+.17*sin(PI*u))
      curve.push([q[0],q[1],q[2],.00019*(1-.76*u),1])
    }
    filament(f,curve,front,M.hair,tint(root,r(.81,1.42)))
  }
}
function glasses(f,p,h,side,lod){
  const t=h.variant,c=p.age>.66?0x604d37:0x2f2b29
  const x0=h.eye+.52,rx=22.6+3.14*t,ry=13.37+4.6*sin(7*t)**2
  const n=lod===0?24:12
  const wire=p.age>.66?.00116:.00172
  function curve(u){
    const a=TAU*u,x=x0+rx*Math.sign(cos(a))*abs(cos(a))**.68
    const y=-2.44+ry*Math.sign(sin(a))*abs(sin(a))**.76
    return [.001*x*side,.001*y,.001*(101.34-x*.104+.047*y)]
  }
  for(let i=0;i<n;i++)
    f.bar(curve(i/n),curve((i+1)/n),wire,M.plain,c,lod===0?5:3)
  const outer=curve(0),joint=[side*.071*h.wide,.003,.079]
  const temple=[side*.081*h.wide,.002,-.001]
  f.bar(outer,joint,wire*1.33,M.plain,c,5)
  f.bar(joint,temple,wire*1.39,M.plain,c,5,.0019)
  const nose=curve(.5)
  f.bar(nose,[0,.0004,.1026],wire,M.plain,c,5)
  if(lod===0){
    f.bar(nose,[side*.009,-.008,.092],.00089,M.plain,0x84715c,4)
    f.box(outer[0]+side*.0015,outer[1]+.0013,outer[2],.004,.0053,.0027,M.plain,0x8e8067)
    // Thin reflection from the bright sky along the top of a bevel.
    for(let i=3;i<9;i++){
      const a=curve(i/n),b=curve((i+1)/n)
      a[2]+=wire;b[2]+=wire
      f.bar(a,b,.00038,M.plain,0xa19482,3)
    }
  }
}
function lips(f,p,lod,h){
  const {lipWidth,mouth,mature,variant,skin,feminine}=h
  const base=colorMix(skin,feminine?0xa35953:0x9a5348,feminine?.689:.61)
  const upper=tint(base,.931),lower=tint(base,1.066)
  const line=tint(base,.577)
  const n=[24,14,7][lod]
  function shape(u){
    const a=2*u-1,x=a*lipWidth,d=abs(a)
    const k=sin(u*PI)**.718
    const y=mouth-.76*g(d-.34,0,.24,1)+(.34+1.44*sin(variant*17)-2.26*mature)*d*d+.52*a
    const volume=(1-.231*mature)*(feminine?1.083:.975)
    const top=y+volume*k*(3.68+1.48*g(d-.31,0,.23,1)+1.17*d)
    const bottom=y-volume*k*(5.37+.73*g(d,0,.3,1))
    return {x,y,k,top,bottom}
  }
  const height=lod===0?5:lod===1?3:1
  for(const sign of [-1,1]){
    const up=sign===1
    grid(f,n,height,M.skin,base,(u,v)=>{
      const {x,y,k,top,bottom}=shape(u)
      const b=mix(y,up?top:bottom,v)
      const d=(1.62+(up?1.46:1.79)*sin(v*PI))*(1-v**2)*k
      const edge=smooth(.58,1,v)
      const fold=mix(.69,1,smooth(0,.4,v))
      const color=colorMix(up?upper:lower,skin,.49*edge+.27*(1-k))
      return h.point(x,b,.382+d,fold*(.86+.12*k),color)
    },false,front)
  }
  grid(f,n,1,M.plain,line,(u,v)=>{
    const {x,y,k}=shape(u)
    const pigment=colorMix(line,base,(1-k)*.37)
    return h.point(x,y+(.5-v)*(.67+.52*k),.64+2.15*k,.94,pigment,front)
  })
}
function nose(f,p,lod,h,side){
  const x0=side*7.7*h.nose,y0=-35.91-1.3*h.mature
  grid(f,lod===0?10:5,lod===0?3:1,M.plain,tint(p.skin,.38),(u,v)=>{
    const x=x0+side*(2*u-1)*3.91*h.nose
    const y=y0+.85*(2*u-1)+sin(u*PI)*mix(-1.14,1.39,v)
    const shade=.52+.35*abs(2*v-1)
    return h.point(x,y,.49,shade,colorMix(tint(p.skin,.34),tint(p.skin,.66),abs(2*v-1)*.43))
  },false,front)

}
function ear(f,p,lod,h,side){
  const scale=(p.feminine?.959:1.014)*(.968+.11*h.mature)
  // The bowl, antihelix, rim and underside of the outer ear.
  const crossSection=[
    [.014,6.8,.54],[.23,7.7,.62],[.38,10.2,.75],[.49,12.3,.95],
    [.61,10.6,.78],[.69,10.4,.74],[.78,14.8,.97],[.92,15.4,1],
    [1,12.9,.91],[1.02,8.3,.81],[.93,3.1,.68],[.61,-2.8,.56]
  ]
  const rows=lod===0?crossSection:[0,3,5,7,9,11].map(j=>crossSection[j])
  const cheek=70.6*h.wide
  const earColor=colorMix(p.skin,0xbd7660,.29)
  function shape(a,r,x){
    const ca=cos(a),sa=sin(a),k=.91+.13*sa
    const z=-3.6+scale*(15.62*k*ca-4.42*sa)*r
    const y=-13.8+scale*(27.22*sa+2.55*ca)*r
    const lateral=cheek+scale*(.837*x-5.12*ca*r+3.66*sa*r)
    return [.001*side*lateral,.001*y,.001*z]
  }
  grid(f,lod===0?22:11,rows.length-1,M.skin,earColor,(u,v,i,j)=>{
    const [r,x,shade]=rows[j]
    return [...shape(TAU*u,r,x),shade,colorMix(earColor,p.skin,v*.61)]
  },true)
  if(lod===0){
    const a=shape(-.46,.42,12.53),b=shape(.202,.46,11.75)
    f.bar(a,b,.0038,M.skin,tint(earColor,.92),6,.0031,true)
    if(p.feminine&&p.style===5){
      const stud=shape(-1.63,.868,14.3)
      f.bar(stud,[stud[0]+side*.0035,stud[1],stud[2]],.0028,M.plain,0xd6bf89,7,.0021,true)
    }
  }
}
function signsOfAge(f,p,h,side){
  const r=rng(531177*side+Math.floor(h.variant*127791))
  const fold=(points,w,tone)=>{
    const samples=points.map(([x,y],i)=>{
      const u=i/(points.length-1)
      const q=h.point(side*x,y,.412)
      return [q[0],q[1],q[2],.001*w*(.14+.86*sin(PI*u)),.99]
    })
    const mid=points[floor(points.length*.5)]
    const normal=h.normal(side*mid[0],mid[1])
    filament(f,samples,normal,M.skin,tint(p.skin,mix(tone,1,.34)))
  }
  // Orbital folds, crow's feet and an asymmetric smile line.
  const rim=[]
  for(let i=0;i<10;i++){
    const t=i/9,a=2*t-1
    rim.push([h.eye+a*14.82,4.15+sin(t*PI)*3.76+a*h.tilt])
  }
  fold(rim,.51,.777)
  if(h.age>.37){
    fold([[19,-7],[25,-10.6],[34,-12.1],[40,-10.2],[46,-7.7]],.49,.827)
    fold([[19.7,-10.2],[25,-13.4],[32,-14.4],[39,-12.8]],.36,.861)
    fold([[46,-1.14],[49,-.36],[54,.88],[58,2.34]],.33,.838)
  }
  if(h.age>.61){
    fold([[46,-2],[51,-3.76],[55,-6.73],[58,-9.1]],.43,.816)
    fold([[15.7,-34.8],[19.3,-39.1],[22.8,-46.1],[25.1,-52],[26.6,-59],[27.1,-65]],.49,.828)
    fold([[12.7,11.47],[11.3,16.2],[10.3,19.42],[10.9,23.84]],.38,.827)
    for(let j=0;j<3;j++){
      const row=[]
      for(let i=0;i<8;i++){
        const x=3+5.73*i,y=23.44+4.79*j+.95*sin(5.37+i*.92+j*.47)
        row.push([x,y])
      }
      fold(row,.34,.861)
    }
  }
  const n=Math.floor(3+26*h.mature)
  for(let i=0;i<n;i++){
    const x=r(21,59),y=r(-48,-14),radius=r(.14,.78)
    fold([[x-radius,y-.43*radius],[x,y],[x+.75*radius,y+.21*radius]],radius,r(.752,.92))
  }
}

function buildFace(f,p,lod){
  const h=anatomy(p)
  skullSurface(f,p,lod,h)
  if(lod<=2){
    for(const side of [-1,1]){
      if(lod<=1)ear(f,p,lod,h,side)
      eyeSurface(f,p,lod,h,side)
      brows(f,p,lod,h,side)
      if(lod<=1)nose(f,p,lod,h,side)
      if(p.glasses&&lod<=1)glasses(f,p,h,side,lod)
      if(lod===0)signsOfAge(f,p,h,side)
    }
    lips(f,p,lod,h)
    if(lod===1)blinkLayer(f,p,0,1)
  }
  return h
}
export { anatomy, buildFace, blinkLayer }
