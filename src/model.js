import { max, min, TAU, cos, sin, unit, sqrt, PI, sub, cross, abs, uphill, dot, blend, plus, times, M, tint, mix, smooth, clamp, exp } from "./math.js"

// Elliptic sections with blended normals for bodies, footwear and soft goods.
function rings(f,sections,m,color,n=12,pattern=false){
  const w=f.w
  let prev,ns
  for(let j=0;j<sections.length;j++){
    const [x,y,z,a,b,oc=1]=sections[j]
    let before=sections[max(0,j-1)],after=sections[min(sections.length-1,j+1)]
    const points=[],norms=[]
    for(let i=0;i<=n;i++){
      let u=TAU*i/n,dx=cos(u),dz=sin(u)
      let fold=pattern?.019*cos(7*u+.57*j)+.011*sin(4*u-1.8*j):0
      points.push(f.at(x+dx*a*(1+fold),y+fold*.083,z+dz*b*(1+fold)))
      const slope=-(dx*(after[0]-before[0])+dz*(after[2]-before[2])+dx*dx*(after[3]-before[3])+dz*dz*(after[4]-before[4]))/max(.003,after[1]-before[1])
      norms.push(f.dir(unit([dx*sqrt(b/a),slope,dz*sqrt(a/b)])))
      if(j&&i){
        w.emit(prev[i-1],prev[i],points[i],points[i-1],m,color,
          [before[5]??1,before[5]??1,oc,oc],[(i-1)/n,(before[1]-sections[0][1])*1.46,1/n,(y-before[1])*1.46],
          [ns[i-1],ns[i],norms[i],norms[i-1]])
      }
    }
    prev=points;ns=norms
  }
}
function oval(f,x,y,z,a,b,c,m,col,n=8){
  const sections=[]
  const slices=Math.ceil(n*.5)
  for(let i=0;i<=slices;i++){
    let angle=PI*(i/slices-.5),radius=max(.002,cos(angle))
    sections.push([x,y+b*sin(angle),z,a*radius,c*radius,.82+.18*radius])
  }
  rings(f,sections,m,col,n)
}
function limb(f,from,to,profile,c,seg=7){
  const dir=unit(sub(from,to)),x=unit(cross(dir,abs(dir[2])>.88?uphill:[0,0,1])),z=cross(x,dir)
  const len=sqrt(dot(sub(from,to),sub(from,to)))
  let prev,ns
  for(let i=0;i<profile.length;i++){
    const [pos,r,s,ao=1]=profile[i],p=blend(from,to,pos),sec=[],nm=[]
    for(let k=0;k<=seg;k++){
      let a=TAU*k/seg,d=plus(times(x,cos(a)),times(z,sin(a)))
      const pt=plus(p,plus(times(x,r*cos(a)),times(z,s*sin(a))))
      sec.push(f.at(...pt));nm.push(f.dir(d))
      if(k&&i){
        let pr=profile[i-1],q=pr[3]??1
        f.w.emit(prev[k-1],prev[k],sec[k],sec[k-1],M.cloth,c,[q,q,ao,ao],[(k-1)/seg,pr[0]*len,1/seg,(pos-pr[0])*len],[ns[k-1],ns[k],nm[k],nm[k-1]])
      }
    }
    prev=sec;ns=nm
  }
}
// A continuous surface with a wrapped seam. Each point may have its own
// occlusion value. Compute normals from the actual contours at each section.
function surface(f,rows,n,point,material,color){
  const points=[],normals=[]
  for(let j=0;j<rows;j++){
    const row=[]
    for(let i=0;i<n;i++)row.push(point(j,TAU*i/n))
    points.push(row)
  }
  for(let j=0;j<rows;j++){
    const row=[]
    for(let i=0;i<n;i++){
      const u=sub(points[j][(i+1)%n],points[j][(i+n-1)%n])
      const v=sub(points[min(rows-1,j+1)][i],points[max(0,j-1)][i])
      row.push(f.dir(unit(cross(v,u))))
    }
    normals.push(row)
  }
  for(let j=1;j<rows;j++)for(let i=0;i<n;i++){
    const next=(i+1)%n
    const corners=[points[j-1][i],points[j-1][next],points[j][next],points[j][i]]
    f.w.emit(...corners.map(p=>f.at(...p)),material,color,corners.map(p=>p[3]??1),
      [i/n,(j-1)/(rows-1),1/n,1/(rows-1)],
      [normals[j-1][i],normals[j-1][next],normals[j][next],normals[j][i]])
  }
}
function line(f,points,r,material,color,n=4,width=r){
  for(let i=1;i<points.length;i++)
    f.bar(points[i-1],points[i],mix(r,width,(i-1)/(points.length-1)),material,color,n,mix(r,width,i/(points.length-1)))
}
function cheek(x,y){
  const d=abs(x)-.032
  const socket=exp(-d*d/.00047-((y+.001)/.012)**2)
  const cheekbone=exp(-1*((d-.011)/.023)**2-((y+.024)/.017)**2)
  const brow=exp(-d*d/.0013-((y-.014)/.009)**2)
  return .0034*cheekbone-.0045*socket+.0023*brow
}
function face(f,p,lod){
  const {skin,feminine,age,hair,variant=.5}=p
  // Height, centre depth, breadth, radius, ambient occlusion. The eye-line
  // is the origin. Jaw width and cheekbone height change for each portrait.
  const width=(feminine?.958:1.027)*(.962+.069*variant)
  const jaw=(feminine?.887:1.018)*width*(.972+.09*age)
  const shape=[
    [-.104,.037,.004,.006,.52],[-.1,.036,.025*jaw,.041,.67],
    [-.089,.024,.045*jaw,.063,.86],[-.077,.005,.06*jaw,.082,.96],
    [-.066,.002,.064*jaw,.088,.97],[-.05,.001,.067*jaw,.089,.99],
    [-.037,.001,.069*width,.089,1],[-.021,0,.075*width,.088,1],
    [-.012,0,.076*width,.088,.95],[-.003,0,.076*width,.088,.91],
    [.006,0,.076*width,.088,.9],[.016,-.001,.077*width,.09,.98],
    [.034,-.001,.077*width,.089,1],[.062,-.004,.074*width,.087,.96],
    [.088,-.009,.062*width,.075,.77],[.103,-.011,.038,.05,.68],
    [.11,-.013,.002,.002,.6]
  ]
  const profile=lod===0?shape:
    (lod===1?[0,1,3,5,7,9,11,12,13,14,16]:[0,1,3,6,8,11,13,15,16]).map(i=>shape[i])
  const seg=[24,16,10,8][lod]
  surface(f,profile.length,seg,(j,a)=>{
    const [y,z,w,d,shade]=profile[j]
    const x=w*cos(a),r=sin(a)
    const front=r<0?d*r:d*r**.69+cheek(x,y)*r
    return [x,y,z+front,shade*(r>0?.97+.03*r:.89)]
  },M.plain,skin)
  const depth=(x,y)=>{
    let i=1
    while(shape[i][0]<y&&i<shape.length-1)i++
    const a=shape[i-1],b=shape[i],s=(y-a[0])/(b[0]-a[0])
    const k=sqrt(max(0,1-(x/mix(a[2],b[2],s))**2))
    return mix(a[1],b[1],s)+mix(a[3],b[3],s)*k**.69+cheek(x,y)*k
  }
  for(let sign of [-1,1]){
    const x=sign*.075*width
    if(lod<=1){
      oval(f,x,-.016,-.004,.013,.029,.017,M.plain,tint(skin,.96),lod===0?8:5)
      if(lod===0){
        oval(f,x*1.12,-.014,-.002,.0048,.017,.011,M.plain,tint(skin,.74),6)
        oval(f,x*1.125,-.02,.009,.004,.008,.005,M.plain,skin,6)
        if(feminine&&p.style===5)oval(f,x*1.05,-.04,.002,.0036,.0044,.003,M.plain,0xdcc798,6)
      }
    }
  }
  if(lod>=3)return
  const nose=(feminine?.93:1)*(.965+variant*.075)
  rings(f,[[0,-.04,.088,.009*nose,.004,.72],[0,-.035,.093,.014*nose,.012,.71],
    [0,-.029,.095,.012*nose,.017*nose,1],[0,-.022,.091,.009*nose,.015,.99],
    [0,-.005,.088,.007,.011,.97],[0,.01,.087,.006,.005,.97]],M.plain,skin,lod===0?10:6)
  const brows=tint(hair,1.26)
  for(const sign of [-1,1]){
    const pt=(x,y,d=0)=>[sign*x,y,depth(x,y)+d]
    if(lod===0){
      oval(f,.01*sign,-.033,.096,.008,.006,.007,M.plain,tint(skin,.92),6)
      oval(f,.007*sign,-.0368,.1,.0036,.0018,.0032,M.plain,tint(skin,.49),6)
    }
    const tilt=feminine?.0017:.0009
    const side=b=>b*sign
    const eye=(x,y,d=0)=>pt(.032+x,y-.001+tilt*x/.014,d)
    // Almond-shaped opening with a recessed tear duct, upper lid and iris.
    if(lod===0){
      const iris=0x382722
      const lid=[[-.014,-.0006],[-.009,.0026],[-.003,.0039],[.004,.0041],[.01,.0027],[.014,.0003]]
      for(let i=1;i<lid.length;i++){
        const [x,h]=lid[i-1],[u,k]=lid[i]
        const low=a=>-.0031*max(0,1-(a/.014)**2)
        f.face(eye(x,low(x),.0015),eye(u,low(u),.0015),eye(u,k,.0015),eye(x,h,.0015),M.plain,0xb19b87)
        f.bar(eye(x,h,.0023),eye(u,k,.0023),.0012,M.plain,brows,4,.001)
        f.bar(eye(x,h+.003,.001),eye(u,k+.003,.001),.0008,M.plain,tint(skin,.77),3)
        f.bar(eye(x,low(x),.0018),eye(u,low(u),.0018),.00076,M.plain,tint(skin,.78),3)
      }
      const [x,y,z]=eye(0,0,.0023)
      oval(f,x,y,z,.0047,.0039,.0019,M.plain,iris,8)
      oval(f,x,y,z+.0012,.0029,.0033,.001,M.plain,0x171413,6)
      oval(f,x+.001,y+.0014,z+.0022,.00091,.00074,.00059,M.plain,0xe4d5c9,4)
      if(age>.62){
        line(f,[eye(-.008,-.006,.0008),eye(.002,-.009,.0008),eye(.011,-.007,.001)],.00084,M.plain,tint(skin,.86),3)
        line(f,[pt(.017,-.036,.001),pt(.023,-.046,.001),pt(.025,-.059,.001)],.00087,M.plain,tint(skin,.85),3)
      }
    }else{
      f.bar(eye(-.014,-.0003,.0017),eye(.012,.0004,.0017),.0028,M.plain,0x5a3e34,4,.0024)
      oval(f,side(.032),-.001,depth(.032,-.001)+.002,.006,.004,.0019,M.plain,0x241d1c,4)
    }
    const high=.014+.003*variant
    line(f,[pt(.014,high-.002,.001),pt(.029,high+.001,.0018),pt(.044,high+.0015,.002),pt(.055,high-.001,.001)],feminine?.0026:.0033,M.plain,brows,4,.0011)
    if(p.glasses&&lod<=1){
      const rim=age>.67?0x5d4c38:0x352d27
      const ring=[]
      for(let i=0;i<=12;i++){
        const a=i*TAU/12
        const x=.033+.024*Math.sign(cos(a))*abs(cos(a))**.63
        ring.push([sign*x,-.003+.015*Math.sign(sin(a))*abs(sin(a))**.77,.102-.15*x])
      }
      line(f,ring,.00155,M.plain,rim,4)
      line(f,[[sign*.057,0,.094],[sign*.078*width,.002,.048],[sign*.081*width,.005,-.007]],.0019,M.plain,rim,4,.0016)
      f.bar([0,0,.102],[sign*.01,-.001,.101],.0017,M.plain,rim,4)
    }
    // Individual upper and lower lip arcs taper at the mouth corners.
    const lip=feminine?0xa55c51:0x975848
    const corner=pt(.022,-.0565-.002*age,.001)
    line(f,[pt(0,-.055,.0026),pt(.006,-.0549,.0029),corner],.002,M.plain,lip,4,.0009)
    line(f,[pt(0,-.0593,.0025),pt(.009,-.059,.0026),corner],.0024,M.plain,tint(lip,1.14),4,.00063)
    line(f,[pt(0,-.057,.0039),pt(.008,-.057,.0039),corner],.0011,M.plain,tint(lip,.61),4,.0007)
  }
}
function hair(f,p,lod){
  const {feminine,hair,age,variant=.5,cap,hairStyle:style=0}=p
  const bob=feminine&&style===0
  const tied=feminine&&style===1
  const long=feminine&&style===2
  const crop=!feminine&&style===2
  const hairline=feminine?.05:.045+.018*age
  const height=cap?.109:crop?.115:.125+.014*variant
  const n=[24,16,10,8][lod],rows=[11,8,6,5][lod]
  const width=(feminine?.087:.086)*(1+.047*variant)
  // Unlike a horizontal ring, the perimeter follows the temples, ears and nape.
  surface(f,rows,n,(i,a)=>{
    const t=i/(rows-1),cx=cos(a),cz=sin(a)
    const fringe=(cap||crop?.003:.009)*sin(a*5+4*variant)
    const temple=.004-.063*smooth(.08,-.49,cz)
    const base=mix(temple,hairline+fringe,smooth(.09,.65,cz))
    const y=mix(base,height,1-(1-t)**1.7)
    const k=sqrt(max(.00006,1-((y-.03)/(height-.03))**2))
    const wave=.0019*sin(a*14+t*1.7+variant*6)*sin(PI*t)
    return [width*k*cx+.014*(1-k)*sin(variant*8)+wave*cx,y,-.013+k*cz*(cz>0?.119:.102)+wave*cz,
      (.72+.25*t)*(.97+.047*sin(11*a+t*2))]
  },M.cloth,hair)
  if((bob||long)&&!cap){
    const bottom=long?-.225:-.11
    const shift=long?-.101:-.063
    rings(f,[[0,bottom,shift,.048,.017,.78],[0,bottom+.016,shift,.079,.034,.87],
      [0,-.063,-.061,.088,.055,.86],[0,.018,-.048,.091,.069],[0,.056,-.037,.079,.068],
      [0,.078,-.03,.059,.045]],M.cloth,hair,n,true)
    for(const sign of [-1,1]){
      rings(f,[[.068*sign,bottom+.016,.004,.004,.009,.68],[.076*sign,bottom+.031,.002,.014,.026,.85],
        [.079*sign,-.036,.008,.019,.055],[.068*sign,.035,.017,.024,.058],
        [.052*sign,.067,.026,.022,.044],[.042*sign,.087,.017,.014,.021]],M.cloth,hair,lod===0?10:6,true)
    }
  }
  if(tied){
    rings(f,[[0,-.199,-.139,.003,.009,.75],[0,-.167,-.131,.033,.026,.92],
      [.006,-.083,-.143,.034,.036],[.002,-.034,-.136,.042,.033],
      [0,.009,-.11,.027,.028],[0,.029,-.091,.011,.009]],M.cloth,hair,lod===0?12:7,true)
    if(lod<=1)oval(f,0,-.002,-.116,.031,.013,.027,M.cloth,p.trim,8)
  }
  if(feminine&&style===3)oval(f,.007,.022,-.104,.057,.055,.05,M.cloth,hair,lod===0?10:7)
  if(cap){
    const fabric=p.gear===4?0x6f6049:p.style===0?0x384251:0x50473a
    rings(f,[[0,.026,.001,.09,.111,.78],[0,.034,.001,.095,.112,.94],
      [0,.086,-.006,.087,.102],[0,.112,-.009,.067,.081],
      [0,.131,-.011,.031,.045],[0,.135,-.012,.005,.009]],M.cloth,fabric,n)
    // Curved peak with a turned-under edge.
    for(let i=0;i<10;i++){
      const at=(t,k)=>[.082*t,.037-.008*t*t-.006*k,.094-.039*t*t+k*(.084-.027*t*t)]
      const a=(i-5)/5,b=a+.2
      f.face(at(a,0),at(b,0),at(b,1),at(a,1),M.cloth,fabric)
      if(lod<=1)f.bar(at(a,1),at(b,1),.0031,M.cloth,tint(fabric,.82),4)
    }
    if(lod<=1)oval(f,0,.135,-.012,.008,.005,.008,M.cloth,tint(fabric,.85),6)
  }
}
function portrait(f,person,close,lod=close?0:1){
  face(f,person,lod)
  hair(f,person,lod)
}
function carryBag(f,x,y,z,c,detail=1){
  rings(f,[[x,y-.219,z,.01,.035,.68],[x,y-.208,z,.062,.108,.82],
    [x,y-.144,z,.084,.134,.96],[x,y-.06,z,.076,.134],
    [x,y+.011,z,.059,.124],[x,y+.019,z,.061,.123,.86],
    [x,y+.0195,z,.038,.104,.43],[x,y+.02,z,.002,.003,.29]],
    M.cloth,c,detail===0?12:8,true)
  for(const sign of [-1,1]){
    line(f,[[x+sign*.052,y,z-.089],[x+sign*.011,y+.151,z-.043],
      [x+sign*.011,y+.153,z+.044],[x+sign*.052,y,z+.089]],.008,M.cloth,tint(c,.86),4)
  }
}
export { rings, oval, limb, portrait, carryBag, surface, line }
