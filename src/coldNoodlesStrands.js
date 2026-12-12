import { M, PI, TAU, clamp, cos, exp, hypot, max, min, rng, sin, sqrt, tint, unit } from './math.js'
import { cardUV } from './inkAtlas.js'
import { grid } from './humanMesh.js'
import { turned, cylinder } from './interiorProps.js'
import { contact } from './noodlePottery.js'
import { strandSheet } from './coldNoodlesInk.js'

// Concentric strips of bamboo pass alternately over and under the ribs.
// The mouth is bound separately with a split cane and short lashings.
export function bambooSieve(f){
  const straw=0xb28348,willow=0xb88847
  contact(f,0,.00072,0,.241,0x615342)
  cylinder(f,0,0,0,.209,.013,0x9b7241,M.wood,26,.209)
  turned(f,0,0,0,[[.011,.21,.63],[.022,.237,.813],[.071,.261],[.082,.264]],straw,M.wood,34)
  cylinder(f,0,.019,0,.235,.004,0x906433,M.wood,32,.235)
  f.w.detail(2,()=>{
    const n=66
    const point=(i,j,pad=0)=>{
      const a=TAU*i/n
      const d=.236+.00416*j+pad+.00167*sin((j+i)*PI+.46)
      return [d*cos(a),.019+.0084*j+.0014*sin(a*7),d*sin(a)]
    }
    for(let i=0;i<n;i++){
      for(let j=0;j<7;j++){
        const c=tint(j%3?willow:0x966437,.94+.109*sin(11.72*i+j*12.6))
        const over=(i+j)%2
        f.face(point(i,j,.003),point(i+1,j,.003),point(i+1,j+.93,.003),
          point(i,j+.93,.003),M.wood,c,over?[.8,.99,1.09,.92]:[1.15,.69,.81,1.01])
        if(!over){
          f.face(point(i+.28,j,.005),point(i+.71,j,.005),point(i+.76,j+1,.005),
            point(i+.32,j+1,.005),M.wood,0xcc9e62,[.709,.82,1,.94])
        }
      }
      if(i%2===0){
        const a=TAU*i/n,b=a+.012
        const p=(k,h,r)=>[r*cos(k),h,r*sin(k)]
        f.bar(p(a,.085,.254),p(b,.086,.274),.0026,M.wood,0x7c592c,3)
        f.bar(p(b,.086,.274),p(b+.014,.068,.268),.0024,M.wood,0x68462a,3)
      }
    }
  })
  turned(f,0,0,0,[[.072,.266,.73],[.077,.272],[.084,.272,1.1],[.085,.255,.93]],0xc59559,M.wood,38)
  turned(f,0,0,0,[[.024,.229,.56],[.079,.254,.8],[.085,.255,.91]],0xad7b42,M.wood,38)
  f.w.detail(2,()=>tongs(f))
}

// Bent spring-steel serving tongs resting on the binding at both ends.
// A shallow arch carries the handles over the edge of the fresh batch.
function tongs(f){
  const col=0xc1c4b8,edge=0x656760
  for(const side of [-1,1]){
    const point=(j,h,w=0)=>{
      const t=j/18,z=.184-.384*t
      const rise=.051*max(0,1-(z/.132)**2)**1.64
      const jaw=max(0,(t-.79)/.21)
      return [.216+side*(.009+.012*t-.009*jaw+w),.085+rise+h*(.012+.006*jaw),z]
    }
    for(let j=0;j<18;j++){
      f.face(point(j,0),point(j+1,0),point(j+1,1),point(j,1),M.glass,
        col,[.54,.72,1.264,1.037])
      f.face(point(j,1),point(j+1,1),point(j+1,1,-.003),point(j,1,-.003),M.plain,0xd2d3c1)
      if(j<14)f.face(point(j,.12,.0004),point(j+1,.12,.0004),
        point(j+1,.24,.0004),point(j,.24,.0004),M.plain,edge)
    }
    for(let j=0;j<6;j++){
      const k=15+j*.5
      f.face(point(k,.12),point(k+.3,.12),point(k+.27,.12,-.009),point(k+.08,.12,-.009),
        M.glass,col,[.68,.73,1.05,1])
    }
  }
  const arc=(j,h)=>[.216+.009*cos(j*PI/8),.085+h,.184+.009*sin(j*PI/8)]
  for(let i=0;i<8;i++)f.face(arc(i,0),arc(i+1,0),arc(i+1,.012),arc(i,.012),M.glass,col)
}

// A flexible strand with an elliptical cross section and an offset ridge
// for the oil sheen. Adjacent bends share the same edge, even on tight turns.
function strand(f,path,width,col,shine=false){
  const n=path.length-1
  let last
  for(let i=0;i<=n;i++){
    const old=path[max(0,i-1)],next=path[min(n,i+1)],p=path[i]
    const dx=next[0]-old[0],dz=next[2]-old[2],length=max(.00001,hypot(dx,dz))
    const x=dz/length,z=-dx/length,slope=(next[1]-old[1])/length
    const edge=(d,h,b)=>({
      point:f.at(p[0]+width*x*d,p[1]+width*h,p[2]+width*z*d),
      normal:f.dir(unit([d*x+z*slope,.978,d*z-x*slope])),shade:b
    })
    const row=[edge(-1,-.26,.622),edge(-.15,.87,shine?1.31:1.096),edge(1,-.31,.765)]
    if(last){
      for(let j=0;j<2;j++){
        const a=last[j],b=row[j],c=row[j+1],d=last[j+1]
        f.w.emit(a.point,b.point,c.point,d.point,M.plain,col,[a.shade,b.shade,c.shade,d.shade],
          [0,0,.02,.02],[a.normal,b.normal,c.normal,d.normal])
      }
    }
    last=row
  }
}

// The base surface recedes as servings sell. Bundles follow the uneven
// surface, each emerging from it and dipping back below at both ends.
export function noodles(f,radius,base,height,seed,signs,bowl=false){
  const r=rng(seed)
  const phase=r(0,TAU),uv=cardUV(signs,strandSheet)
  const surface=(x,z)=>{
    const q=clamp(x*x+z*z),u=x*7+phase,v=z*6-phase
    const rounds=.694+.093*sin(u)*cos(v)+.087*sin(1.4*u+v)+.071*cos(v*1.8-u*.31)
    const pile=.21*exp(-9*((x+.426)**2+(z-.267)**2))+.308*exp(-15*((x-.31)**2+(z+.19)**2))
    const hollow=.351*exp(-12*((x-.27)**2+(z-.51)**2))
    const fold=.101*sin(5.3*x-6.1*z+phase)*sin(11.6*x+4.3*z)
    return base+height*(1-q)**.548*(rounds+pile-hollow+fold)
  }
  if(!bowl)turned(f,0,0,0,[[.022,radius*.984,.68],[base,radius,.79]],0xb08339,M.cloth,38)
  grid(f,bowl?25:38,bowl?8:12,uv?M.sticker:M.plain,uv?0xffffff:0xdeaa43,(u,v)=>{
    const a=TAU*u,x=v*cos(a),z=v*sin(a)
    const h=surface(x,z)
    // Strands below the top layer stay in shadow where a serving was lifted.
    const warmth=(bowl?.76:.827)-.193*v**6+.061*cos(a*11+v*8)*v
    const row=[x*radius,h,z*radius,warmth+.096*sin(x*9-phase)*cos(z*6+phase)]
    if(uv){row[6]=uv[0]+(.5+.496*x)*uv[2];row[7]=uv[1]+(.5+.496*z)*uv[3]}
    return row
  },false,[0,1,0])
  const palette=bowl?[0xd37720,0xc45618,0xe9af4b,0xe79329]:[0xe8b245,0xf2cd6b,0xc69646,0xe0af51,0xd3a546]
  f.w.detail(2,()=>{
    const bundles=bowl?9:17
    for(let j=0;j<bundles;j++){
      const a=j*2.41+phase,d=.624*sqrt((j+.3)/bundles)
      const cx=d*cos(a),cz=d*sin(a),angle=a+r(-1.72,1.72)
      const c=cos(angle),s=sin(angle)
      const length=r(.289,.548),breadth=r(.089,.28)
      const steps=bowl?22:31
      const start=r(-PI,PI)
      for(let k=0;k<4;k++){
        const offset=(k-1.5)*(.0041+.00127*sin(j*3.29)) / radius
        const path=[]
        for(let i=0;i<=steps;i++){
          const u=i/steps,t=start+5.729*u+.069*k
          const wave=.037*sin(3.9*t+a)+.031*sin(6.31*t+k*.753)
          const l=(length+offset)*cos(t)+wave+.028*cos(2.27*t)
          const w=(breadth+offset)*sin(t)+.089*sin(t*1.94+a)+.014*cos(i*.791+k)
          const x=cx+c*l-s*w,z=cz+c*w+s*l,q=hypot(x,z)
          const squeeze=q>.881?(.881+.084*(1-exp(-12*(q-.881))))/q:1
          const X=x*squeeze,Z=z*squeeze
          const h=surface(X,Z)+.0036*sin(t*3.17+a+k*.58)+.0031*cos(t*1.38+k*.93)
            +.0047-.012*(2*u-1)**8
          path.push([X*radius,h,Z*radius])
        }
        strand(f,path,r(.00131,.00187),palette[(j+k)%palette.length],k===1)
      }
    }
  })
  return (x,z)=>surface(x/radius,z/radius)
}

// Translucent blanched mung-bean stems, pale split cotyledons and thin
// hooked tips. The cooked stems show through between the dressed noodles.
export function sprouts(f,y,radius,count,seed,under){
  const r=rng(seed)
  const palette=[0xefe6c5,0xece2bd,0xeaddb2,0xeee0a9]
  const bed=under||((x,z)=>{
    const u=x/radius,v=z/radius
    return y-.005+.022*max(0,1-u*u-v*v)*(1+.27*sin(8*u+11*v))
  })
  if(!under){
    // Fill all the way to the inside glaze. The sloped rim hides the
    // lower edge when most of the bean sprouts have sold.
    turned(f,0,0,0,[[.024,.063,.56],[.055,.097,.69],[y-.005,radius,.78]],0xb7a976,M.plain,19)
    grid(f,19,5,M.plain,0xb7a976,(u,v)=>{
      const x=v*cos(TAU*u),z=v*sin(TAU*u)
      return [x*radius,bed(x*radius,z*radius),z*radius,
        .865+.222*cos(47*x)*sin(21*z)]
    },false,[0,1,0])
  }
  f.w.detail(2,()=>{
    for(let i=0;i<count;i++){
      const a=i*2.4,d=radius*.812*sqrt((i+.48)/count)
      const t=r(-PI,PI),dx=cos(t),dz=sin(t),curvature=r(.004,.026)
      const length=r(.044,.077),x=d*cos(a),z=d*sin(a)
      const path=[]
      for(let j=0;j<=6;j++){
        const u=j/6
        const l=(u-.5)*length,k=sin(u*PI+.68*i)*curvature-.01*max(0,u-.71)
        const X=x+dx*l-dz*k,Z=z+dz*l+dx*k
        const fix=min(1,(radius-.0045)/max(.001,hypot(X,Z)))
        const h=bed(X*fix,Z*fix)+.0032+.0034*sin(4.89*u+i)+.00142*(i%4)
        path.push([X*fix,h-.0094*(1-u)**4,Z*fix])
      }
      strand(f,path,.00239,palette[i%4])
      const [X,Y,Z]=path.at(-1)
      const tip=(u,v,h)=>[X+.0045*u*dx-.0031*v*dz,Y+.0025*h,Z+.0045*u*dz+.0031*v*dx]
      const bean=i%5?0xc9b24b:0x978e38
      f.face(tip(-1,0,0),tip(-.34,-1,.54),tip(1,0,1),tip(0,1,.47),M.plain,bean,[.67,.93,1.14,.85])
      f.face(tip(-.83,0,.76),tip(-.34,-1,.54),tip(.88,0,1.8),tip(0,1,.47),M.plain,0xd8ba4e,[.84,1,1.23,.94])
    }
  })
}
