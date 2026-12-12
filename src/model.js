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
    const pigment=typeof color==='function'?color(corners[0],corners[2]):color
    f.w.emit(...corners.map(p=>f.at(...p)),material,pigment,corners.map(p=>p[3]??1),
      [i/n,(j-1)/(rows-1),1/n,1/(rows-1)],
      [normals[j-1][i],normals[j-1][next],normals[j][next],normals[j][i]])
  }
}
function line(f,points,r,material,color,n=4,width=r){
  for(let i=1;i<points.length;i++)
    f.bar(points[i-1],points[i],mix(r,width,(i-1)/(points.length-1)),material,color,n,mix(r,width,i/(points.length-1)))
}
// The skin, eyelids, lip line and hairline all derive from the same skull.
// Local coordinates are in metres, with the eyes centred about y=0.
function features(p){
  const {feminine,age,variant:v=.5}=p
  const width=(feminine?.962:1.013)*(.964+.079*v)
  const jaw=(feminine?.885:.983)*width*(.973+.076*age)
  const nose=(feminine?.913:1)*(.964+.093*v)
  const eye=.0316*width+.0007
  // y, centre depth, width, depth, shade, projection at the nose bridge
  const rows=[
    [-.103,.035,.003,.006,.51,0],[-.1,.033,.021*jaw,.035,.65,0],
    [-.095,.029,.033*jaw,.049,.78,0],[-.087,.019,.045*jaw,.065,.89,0],
    [-.077,.012,.056*jaw,.074,.99,0],[-.069,.007,.061*jaw,.077,.93,0],
    [-.063,.004,.0632,.083,.97,0],[-.057,.003,.0647,.085,.96,0],
    [-.051,.002,.066,.086,.99,0],[-.045,.001,.0673,.086,.97,.0005],
    [-.041,0,.0682,.087,.95,.0018],
    [-.037,0,.0692,.087,.96,.009],[-.035,0,.0697,.087,.97,.0152],
    [-.032,0,.0705,.087,.99,.0197],[-.028,0,.0715,.087,1,.0208],
    [-.022,0,.073,.087,1,.018],[-.015,0,.0745,.087,1,.0139],
    [-.009,0,.0753*width,.087,1,.0108],[-.005,0,.076*width,.087,1,.009],
    [0,0,.076*width,.087,.98,.0078],[.005,0,.076*width,.087,.97,.006],
    [.01,0,.076*width,.087,.98,.0045],[.017,-.001,.077*width,.089,.98,.0023],
    [.026,-.001,.077*width,.089,1,.0007],[.039,-.002,.077*width,.089,1,0],
    [.055,-.004,.075*width,.087,.99,0],[.071,-.007,.07*width,.084,.99,0],
    [.086,-.009,.062*width,.075,.96,0],[.097,-.011,.046,.06,.82,0],
    [.105,-.011,.031,.044,.72,0],[.11,-.013,.002,.002,.62,0]
  ]
  for(const row of rows)if(row[0]>=-.063&&row[0]<=-.015){
    row[2]*=mix(jaw,width,smooth(-.07,-.012,row[0]))
  }
  function section(y){
    let i=1
    while(i<rows.length-1&&rows[i][0]<y)i++
    const a=rows[i-1],b=rows[i],s=clamp((y-a[0])/(b[0]-a[0]))
    return a.map((v,j)=>mix(v,b[j],s))
  }
  function bump(x,y,w,h){return exp(-x*x/(w*w)-y*y/(h*h))}
  // Sculpt the nose, cheeks, sockets, brow, philtrum and chin as continuous
  // displacements. The same depth is used to place all the small features.
  function skin(x,row,k){
    const [y,z,,r,oc,bridge]=row
    if(k<=0)return [z+r*k,oc*.85]
    const d=abs(x),dx=d-eye
    const socket=bump(dx,y+.0006,.019,.0117)
    const brow=bump(dx,y-.013,.025,.008)
    const cheek=bump(dx-.009,y+.024,.024,.014)
    const muzzle=bump(d,y+.055,.031,.015)
    const ageFold=bump(dx,y+.01,.017,.0029)*age
    const ala=bump(d-.011*nose,y+.032,.006,.0054)
    const tip=bump(d,y+.029,.013,.008)
    const noseShade=bump(d,y+.036,.016,.0048)
    const philtrum=bump(d,y+.047,.0035,.0059)
    const hollow=bump(dx-.011,y+.055,.019,.018)
    const fold=bump(d-.021+(y+.047)*.35,y+.047,.0026,.013)*age
    const underLip=bump(d,y+.067,.017,.0037)
    const thick=(.0094+.0017*tip)*nose
    const ridge=bridge*nose*exp(-d*d/(thick*thick))
    const form=ridge+.0087*ala+.0037*cheek+.0022*brow-.0055*socket+
      .002*muzzle-.00055*philtrum-.00087*ageFold-.0015*hollow-.0013*underLip-.0011*fold
    const shade=oc*(1-.13*socket-.066*ageFold-.13*noseShade-.081*underLip-.051*hollow-.093*fold)
    return [z+r*k**.71+form*k,shade]
  }
  const depth=(x,y)=>{
    const row=section(y)
    return skin(x,row,sqrt(max(0,1-(x/row[2])**2)))[0]
  }
  return {width,rows,depth,section,skin,nose,eye}
}

function face(f,p,lod,head){
  const {skin,feminine,age,hair,variant=.5}=p
  const {width,rows,depth,nose,eye}=head
  const profile=lod===0?rows:(lod===1?
    [0,2,4,6,8,10,12,14,16,19,21,23,25,27,29,30]:
    [0,2,4,8,15,19,23,26,28,30]).map(i=>rows[i])
  const seg=[48,20,12,8][lod]
  const blush=(a,b)=>{
    const x=abs((a[0]+b[0])*.5),y=(a[1]+b[1])*.5
    const heat=exp(-((x-.045)**2/.00046+(y+.027)**2/.00045))*.94
      +exp(-(x*x/.000185+(y+.031)**2/.000068))*.66
    const shadow=feminine?0:smooth(-.047,-.089,y)*(.018+.089*variant)
    const r=(skin>>16)*(1+.039*heat-shadow)
    const g=((skin>>8)&255)*(1-.047*heat-shadow*.77)
    const b0=(skin&255)*(1-.032*heat-shadow*.45)
    return (min(255,r)<<16)|(min(255,g)<<8)|min(255,b0)
  }
  surface(f,profile.length,seg,(j,a)=>{
    // More samples across the central face than at the back of the head.
    const row=profile[j],t=a+cos(a)*(lod===0?.73:lod===1?.47:.09)
    const x=row[2]*cos(t),y=row[0]
    const [z,shade]=head.skin(x,row,sin(t))
    return [x,y,z,shade]
  },M.plain,lod===0?blush:skin)
  if(lod>=3)return
  const brows=tint(hair,1.38)
  for(const sign of [-1,1]){
    const pt=(x,y,d=0)=>[sign*x,y,depth(x,y)+d]
    if(lod<=1){
      const x=sign*.075*width
      oval(f,x,-.016,-.004,.013,.029,.017,M.plain,tint(skin,.929),lod===0?8:5)
      if(lod===0){
        oval(f,x*1.12,-.014,-.002,.0048,.017,.011,M.plain,tint(skin,.74),6)
        oval(f,x*1.125,-.02,.009,.004,.008,.005,M.plain,skin,6)
        if(feminine&&p.style===5)oval(f,x*1.05,-.04,.002,.0036,.0044,.003,M.plain,0xdcc798,6)
        const n=pt(.007*nose,-.0363,.00045)
        oval(f,...n,.0037,.00135,.0023,M.plain,tint(skin,.49),6)
      }
    }
    const tilt=(feminine?.0015:.0009)-.0012*age
    const lid=(x,y,d=0)=>pt(eye+x,y-.001+tilt*x/.014,d)
    if(lod===0){
      const iris=0x3d2d23
      const h=(feminine?1.065:.97)*(1.08-.16*age)
      const arc=[[-.014,-.0006],[-.01,.0026],[-.005,.0039],[.001,.0043],[.006,.0038],[.011,.0024],[.014,.0004]]
      const low=a=>-.0034*max(0,1-(a/.014)**2)
      for(let i=1;i<arc.length;i++){
        const [x,t]=arc[i-1],[u,k]=arc[i]
        f.face(lid(x,low(x),.0013),lid(u,low(u),.0013),lid(u,k*h,.0013),lid(x,t*h,.0013),M.plain,0xc0a894)
        f.bar(lid(x,t*h,.0019),lid(u,k*h,.0019),.0011,M.plain,brows,4,.00094)
        // Sculpt the upper and lower lids back into the surrounding skin.
        f.face(lid(x,t*h,.0018),lid(u,k*h,.0018),lid(u,k*h+.004,.0008),lid(x,t*h+.004,.0008),M.plain,tint(skin,.9))
        f.face(lid(x,low(x),.0016),lid(u,low(u),.0016),lid(u,low(u)-.002,.001),lid(x,low(x)-.002,.001),M.plain,tint(skin,.884))
      }
      const [x,y,z]=lid(0,0,.0024)
      oval(f,x,y,z,.0047,.00386,.0019,M.plain,iris,8)
      oval(f,x,y,z+.0013,.00275,.003,.001,M.plain,0x141211,6)
      oval(f,x+.001,y+.0014,z+.0023,.0009,.00067,.0006,M.plain,0xe4d5c9,4)
      if(age>.59){
        const fold=tint(skin,.837)
        line(f,[lid(.012,.001,.00061),lid(.017,.002,.00049),lid(.021,.001,.00047)],.00059,M.plain,fold,4,.00031)
      }
    }else{
      f.bar(lid(-.014,-.0003,.0017),lid(.012,.0004,.0017),.0028,M.plain,0x5a3e34,4,.0024)
      oval(f,...lid(0,0,.002),.006,.004,.0019,M.plain,0x241d1c,4)
    }
    const high=.013+.0041*variant
    line(f,[pt(.014,high-.002,.001),pt(.028,high+.001,.0016),pt(.042,high+.0018,.0015),
      pt(.049,high+.0008,.0013),pt(.055,high-.001,.001)],feminine?.0021:.0029,M.plain,brows,5,.00081)
    if(p.glasses&&lod<=1){
      const rim=age>.67?0x604f3a:0x352d27
      const ring=[]
      for(let i=0;i<=16;i++){
        const a=i*TAU/16
        const x=eye+.024*Math.sign(cos(a))*abs(cos(a))**.63
        ring.push([sign*x,-.003+.015*Math.sign(sin(a))*abs(sin(a))**.77,.102-.15*x])
      }
      line(f,ring,.00149,M.plain,rim,4)
      line(f,[[sign*(eye+.024),0,.094],[sign*.078*width,.002,.048],[sign*.081*width,.005,-.007]],.0019,M.plain,rim,4,.0016)
      f.bar([0,0,.102],[sign*(eye-.023),-.001,.101],.0017,M.plain,rim,3)
    }
    const lip=feminine?0xa46356:0x96594d
    const w=(.021+.002*variant)*width
    const corner=pt(w,-.0556-.0019*age,.00068)
    const a=pt(0,-.0568,.0026),b=pt(.008,-.0574,.0025)
    const upper=pt(.006,-.0538,.0019),lower=pt(.009,-.061,.0016)
    f.face(a,b,upper,pt(0,-.0548,.0021),M.plain,lip)
    f.face(b,corner,corner,upper,M.plain,lip)
    f.face(a,b,lower,pt(0,-.0618,.0014),M.plain,tint(lip,1.13))
    f.face(b,corner,corner,lower,M.plain,tint(lip,1.13))
    line(f,[a,b,corner],.00098,M.plain,tint(lip,.59),4,.00047)
  }
}
function hair(f,p,lod,head){
  const {feminine,hair,age,variant=.5,cap,hairStyle:style=0}=p
  const bob=feminine&&style===0
  const tied=feminine&&style===1
  const long=feminine&&style===2
  const crop=!feminine&&style===2
  const hairline=feminine?.05:.043+.017*age
  const height=cap?.114:crop?.117:.123+.014*variant
  const n=[36,20,14,10][lod],rows=[13,10,7,6][lod]
  function shape(t,a){
    const cx=cos(a),cz=sin(a)
    const fringe=(cap||crop?.0023:.006)*sin(a*5+4*variant)+.0038*sin(a*13+.39)
    const temple=.009-.063*smooth(.08,-.55,cz)-.031*exp(-100*(cz-.215)*(cz-.215))
    const base=mix(temple,hairline+fringe,smooth(.146,.69,cz))
    const y=mix(base,height,1-(1-t)**1.61)
    const q=y-(height-.11)*smooth(.021,height,y)
    const [,z,w,d]=head.section(q)
    const k=sin(PI*t)**.56
    // Embed the first row slightly so the irregular hairline meets the face
    // without a gap. The back is fuller over the occipital curve.
    const volume=sin(a*11+2.7*t+variant*8)
    const radius=(crop?.004:.007)+.0021*volume
    const bulge=(radius+.006*max(0,-cz))*k+.004*smooth(0,.036,t)*(1-t)-.0022*(1-smooth(0,.04,t))
    const depth=cz>0?d*cz**.71:d*cz
    const x=(w+bulge)*cx+.008*sin(variant*8)*smooth(.03,height,y)
    const sweep=.002*k*cos(a*4+variant*8)
    return [x,y+sweep,z+depth+cz*bulge,(.82+.17*k)*(.975+.057*volume)]
  }
  surface(f,rows,n,(i,a)=>shape((i/(rows-1))**1.32,a),M.cloth,hair)
  if(lod===0&&!cap){
    // Broken lines follow small locks towards the crown.
    for(let j=0;j<31;j++){
      const a=TAU*j/31
      const dir=variant<.5?1:-1
      const lock=[]
      for(let i=0;i<6;i++){
        const t=.011+.106*i+.018*(1+cos(j*9))
        const u=a+t*dir*(crop?.27:.53)
        const [x,y,z]=shape(t,u)
        lock.push([x+.00021*cos(u),y,z+.00019*sin(u)])
      }
      line(f,lock,.0011,M.cloth,tint(hair,1.13+.18*sin(j*7)),3,.00048)
    }
  }
  if(lod<=1&&!cap&&!crop){
    // Sweep short locks from a side part across the forehead.
    const side=variant<.5?-1:1
    const count=lod===0?13:7
    for(let j=0;j<count;j++){
      const u=j/(count-1)
      const a=PI*(.26+.472*u)
      const start=.008+.014*sin(j*3.13+variant)
      const panel=(t,edge)=>{
        const v=a+side*Math.pow(t,.83)*.357+.176*edge*(.026+.974*sin(PI*t)**.51)
        const [x,y,z]=shape(start+t*.681,v)
        const h=.0008+.0027*sin(t*PI)
        return [x+cos(v)*h,y-.004*(1-t)**3+sin(t*PI)*h,z+sin(v)*h]
      }
      const steps=lod===0?7:4,c=tint(hair,1.06+.146*cos(j*3.3))
      for(let m=0;m<steps;m++){
        const a=m/steps,b=(m+1)/steps
        f.face(panel(a,0),panel(a,1),panel(b,1),panel(b,0),M.cloth,c)
      }
    }
  }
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
function eyelids(f,p){
  const {eye,depth}=features(p)
  const color=tint(p.skin,.936)
  for(const sign of [-1,1]){
    const at=(a,k)=>{
      const x=eye+.015*a
      const h=max(.007,1-a*a)
      const y=-.001+.00091*a+h*mix(-.0039,.0084,k)
      return [x*sign,y,depth(x,y)+.0018+h*(.0038+.00107*sin(PI*k))]
    }
    for(let i=0;i<8;i++){
      const a=i*.25-1,b=a+.25
      for(let j=0;j<3;j++){
        const k=j/3,l=(j+1)/3
        f.face(at(a,k),at(b,k),at(b,l),at(a,l),M.plain,color)
      }
      f.bar(at(a,0),at(b,0),.0008,M.plain,tint(p.hair,1.42),4)
    }
  }
}
function portrait(f,person,close,lod=close?0:1){
  const head=features(person)
  face(f,person,lod,head)
  hair(f,person,lod,head)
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
export { rings, oval, limb, portrait, carryBag, surface, line, eyelids }
