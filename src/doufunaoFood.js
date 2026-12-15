import { M, PI, TAU, cos, hypot, max, min, rng, sin, sqrt, tint, unit, smooth } from './math.js'
import { grid, colorMix } from './humanMesh.js'
import { cylinder } from './interiorProps.js'

// Local seasoning and the colour of the finished bowl are based on
// epaper.cqcb.com/html/202311/10/content_436016.html and
// k.sina.com.cn/article_6453219252_180a44fb400100572z.html.

function disc(f,ink,name,r,color,n=20){
  if(!ink){
    cylinder(f,0,-.002,0,r,.002,color,M.plain,n)
    return
  }
  const [u,v,w,h]=ink(name)
  const at=t=>[r*cos(t),0,r*sin(t)]
  const uv=t=>[u+w*(.5+.494*cos(t)),v+h*(.5+.494*sin(t))]
  for(let i=0;i<n;i++){
    const a=TAU*i/n,b=TAU*(i+1)/n
    f.face([0,0,0],at(a),at(b),at(b),M.sticker,color,[.99,.926,.937,.93],
      [u+w/2,v+h/2,...uv(a),...uv(b),...uv(b)])
  }
}

// Tiny lenses of oil on the surface move the reflection as the viewer
// passes the stall. The prepared dressing stays still in an unheated basin.
function oilBeads(f,r,seed,cup=false){
  const rand=rng(seed^9171)
  for(let i=0;i<(cup?7:13);i++){
    const a=rand(-PI,PI),d=r*(cup?rand(.689,.923):.886*sqrt(rand()))
    const x=d*cos(a),z=d*sin(a),k=(cup?.72:1)*rand(.0012,.0053)
    const pigment=i%3?0x9c370c:0xc2560e
    grid(f,8,1,M.glass,pigment,(u,v)=>{
      const X=(1-v)*cos(TAU*u),Z=(1-v)*sin(TAU*u)
      return [x+k*X,.00003+v*k*.173,z+k*.782*Z,.78,pigment,unit([.38*X,1,.41*Z])]
    },true)
  }
}

function stainedRim(f,seed,n){
  const rand=rng(seed^772),angle=TAU/n
  for(let i=0;i<17;i++){
    const t=rand(0,TAU),w=rand(.005,.032),y=rand(.0001,.0073),h=rand(.00053,.0024)
    const edge=(a,b)=>{
      const d=.05+.021*(b+.043)/.053
      const k=a-Math.floor(a/angle)*angle-.5*angle
      const r=d*cos(angle*.5)/cos(k)-.00021
      return [r*cos(a),b,r*sin(a)]
    }
    f.face(edge(t-w,y),edge(t+w,y),edge(t+w*.61,y+h*.83),edge(t-w*.602,y+h),
      M.plain,i%3?0xc3631e:0x9b3611)
  }
}

function fleck(f,x,y,z,size,t,c){
  const p=(u,v)=>[x+size*(cos(t)*u-sin(t)*v),y,z+size*(sin(t)*u+cos(t)*v)]
  f.face(p(-1,-.25),p(.56,-.51),p(1,.17),p(-.31,.49),M.plain,c,[.62,1,.92,.68])
}

// Register the actual surfaces of the curd so the soybean and onion pieces
// sit on the highest slice, including at the edges of a spoon cut.
function toppingHeight(){
  const tris=[]
  function add(a,b,c){
    const dx=b[0]-a[0],dz=b[2]-a[2],sx=c[0]-a[0],sz=c[2]-a[2]
    const det=dx*sz-sx*dz
    if(Math.abs(det)<1e-10)return
    tris.push([a,dx/det,dz/det,sx/det,sz/det,b[1]-a[1],c[1]-a[1]])
  }
  function sample(x,z){
    let y=0
    for(const [a,dx,dz,sx,sz,u,v] of tris){
      const X=x-a[0],Z=z-a[2],t=X*sz-Z*sx,b=dx*Z-dz*X
      if(t>=0&&b>=0&&t+b<=1)y=max(y,a[1]+t*u+b*v)
    }
    return y
  }
  return {add,sample}
}

function curd(f,r,x,z,w,d,angle,h,seed,top,ink,dressed=false){
  const n=top?20:18,ca=cos(angle),sa=sin(angle)
  const scale=[1,.958,.826,.387,0],lift=[-.35,.418,.82,1.017,.938]
  const color=top?0xf6ecd0:0xeee7c9
  // A torn edge turns pale yellow where the whey seeps into it. The upper
  // skin is rounded, with a shallow spoon-shaped depression on one side.
  const ring=[]
  for(let j=0;j<scale.length;j++){
    const row=[]
    for(let i=0;i<n;i++){
      const t=i*TAU/n,u=cos(t),v=sin(t)
      const wrinkle=1+.121*cos(3*t+seed)+.061*sin(5*t-seed)+.04*cos(8*t+seed)
      const dx=u*w*scale[j]*wrinkle,dz=v*d*scale[j]*wrinkle
      const X=x+ca*dx-sa*dz,Z=z+sa*dx+ca*dz
      const k=min(1,.976/(hypot(X,Z)||1))
      const y=h*(lift[j]+(.147*cos(t+seed)+.095*sin(2*t-seed)+.032*cos(5*t+seed))*scale[j])
      row.push([r*X*k,y,r*Z*k])
    }
    ring.push(row)
  }
  const [a,b,du,dv]=ink?.(dressed?'dressed':'curd')??[0,0,1,1]
  grid(f,n,scale.length-1,ink?M.sticker:M.plain,color,(u,v,i,j)=>{
    const p=ring[j][i%n],yaw=angle+TAU*u,q=.907*(1-v)**1.3
    const normal=unit([q*cos(yaw),.38+v,q*sin(yaw)])
    const t=TAU*u+seed
    const ux=dressed?p[0]/r:scale[j]*cos(t)
    const uz=dressed?p[2]/r:scale[j]*sin(t)
    const light=[.585,.782,.948,.992,.95][j]+.031*cos(yaw-.64+seed)
    return [...p,min(.998,light),color,normal,a+du*(.5+.49*ux),b+dv*(.5+.49*uz)]
  },false)
  if(top)for(let j=0;j<scale.length-1;j++)for(let i=0;i<n;i++){
    const next=(i+1)%n,a=ring[j],b=ring[j+1]
    top.add(a[i],a[next],b[next]);top.add(a[i],b[next],b[i])
  }
}

export function scoopful(f,ink){
  curd(f.child(0,.004,0),.048,-.23,.036,.694,.486,-.341,.011,3.54,null,ink)
  curd(f.child(0,.003,0),.046,.141,-.289,.41,.211,.631,.006,4.73,null,ink)
}

// The curd sets as one sheet filling the vat. Each serving is shaved off
// with the flat ladle, leaving a shallow bite with a crisp scalloped lip.
// Yellow whey seeps out only into the deepest bites, and the wall keeps a
// dried ring at each earlier level.
export function curdPot(f,y,r,seed,ink,remaining){
  const g=f.child(0,y,0),random=rng(seed)
  const bites=[],count=2+Math.round(15*(1-remaining))
  for(let i=0;i<count;i++){
    // Serving starts at the front of the vat, nearest the bowls.
    const a=random(-2.1,.7)+(i>8?random(-1.2,1.2):0),d=r*random(.18,.74)
    bites.push([d*cos(a),d*sin(a),random(.03,.05),random(.008,.017),random(.75,1.3),random(0,PI)])
  }
  const height=(x,z)=>{
    const e=hypot(x,z)/r
    let h=.0012*sin(x*61+seed)*cos(z*47)+.0026*smooth(.86,1,e)
    for(const [bx,bz,R,depth,stretch,turn] of bites){
      const dx=x-bx,dz=z-bz,u=dx*cos(turn)+dz*sin(turn),v=(dz*cos(turn)-dx*sin(turn))*stretch
      const t=hypot(u,v)/R
      if(t<1.1)h=min(h,-depth*(1-smooth(.7,1,t))**.8+.0012*smooth(.92,1.01,t)*smooth(1.1,1.01,t))
    }
    return h
  }
  // Phones keep the sheet whole. Culling single facets would open holes.
  const n=g.w.compact?22:48
  g.w.intact(()=>grid(g,n,n,M.plain,0xf1ead3,(u,v)=>{
    const a=2*u-1,b=2*v-1,X=a*sqrt(1-b*b/2),Z=b*sqrt(1-a*a/2)
    const x=X*r*.997,z=Z*r*.997,h=height(x,z),cut=smooth(-.001,-.004,h)
    const slope=hypot(height(x+.003,z)-height(x-.003,z),height(x,z+.003)-height(x,z-.003))/.006
    const wall=smooth(.8,1,hypot(X,Z))
    // Freshly cut curd is whiter and wetter than the set skin. The bite
    // walls catch less of the sky and the whey stains the deepest part.
    const col=colorMix(colorMix(0xefe6cb,0xf9f5e8,cut),0xd8ca92,smooth(-.008,-.015,h)*.5)
    const shade=(.94+.06*cos(x*40+z*29))*(1-.24*wall)*(1-.32*smooth(.15,.9,slope))
    return [x,h,z,shade,col]
  },false,[0,1,0]))
  // Pale whey seeps into the deeper bites only. It has the narrow highlights
  // of a wet surface without the grey sheen of a sheet of glass.
  g.w.intact(()=>grid(g,32,1,M.stoneware,0xd2c48c,(u,v)=>{
    const a=TAU*u,d=r*.99*(1-v)
    return [d*cos(a),-.0068,d*sin(a),.9,null,null,.37,.61]
  },true,[0,1,0]))
  g.w.detail(2,()=>{
    for(let i=0;i<70;i++){
      const t=random(-PI,PI),k=random(.25,.96),x=k*r*cos(t),z=k*r*sin(t),s=random(.0011,.0042)
      const h=height(x,z)
      if(h<-.004)continue
      if(i%5)fleck(g,x,h+.0005,z,s,t+.44,i%3?0xf7f3df:0xd8c58a)
      else dice(g,x,h,z,s*1.6,t,0xf4ebcb)
    }
    // Drying flakes left where the level has fallen.
    for(let j=0;j<65*(1-remaining);j++){
      const t=random(-PI,PI),h=random(.006,.285-y),w=random(.008,.046)
      const p=(a,v)=>{
        const d=.206+.009*(y+v-.04)/.277-.0014
        return [d*cos(a),v,d*sin(a)]
      }
      g.face(p(t,h),p(t+w,h+.0004),p(t+w*.915,h+.0023),p(t+w*.18,h+.0033),
        M.plain,0xd9c99e)
    }
  })
}

// A fried soybean has a darker hilum and a shallow cleft in its skin.
function bean(f,x,y,z,r,t,pigment,detail){
  const count=detail?10:5,steps=detail?4:2
  grid(f,count,steps,M.plain,pigment,(u,v,i,j)=>{
    const a=t+TAU*u,yaw=cos(a),pitch=sin(a)
    const d=(detail?[.72,1,.944,.638,0]:[.91,.84,0])[j]
    const lift=(detail?[-.52,-.076,.386,.76,.94]:[-.47,.48,.911])[j]
    const flake=1-.061*max(0,cos(TAU*u))**7
    const shade=.85+.23*lift+.35*max(0,cos(a+1.27))**3
    return [x+r*d*yaw*flake,y+r*lift,z+r*d*pitch*.857,
      shade,pigment,unit([yaw*d,lift,pitch*d])]
  },true)
  if(detail){
    const p=(u,v,h)=>[x+r*(cos(t)*u-sin(t)*v),y+r*h,z+r*.866*(sin(t)*u+cos(t)*v)]
    f.face(p(.5,-.45,.74),p(.62,-.17,.775),p(.57,.18,.803),p(.53,.04,.85),M.plain,0x915017)
    f.face(p(.57,.18,.803),p(.55,.433,.73),p(.41,.533,.73),p(.53,.04,.85),M.plain,0x8a480e)
    f.face(p(-.5,.12,.859),p(-.33,-.07,.887),p(-.13,-.06,.932),p(-.32,.064,.894),M.plain,0xffdf8d)
  }
}

function scallion(f,x,y,z,r,t,light){
  const h=r*(1.65+.783*sin(3*t)),n=8
  const base=light?0x94ad49:0x295619,tip=light?0xcdda73:0x629839
  const tilt=.257+1.214*sin(4.116*t)**2,c=cos(tilt),s=sin(tilt)
  const p=(i,k,v)=>{
    const a=TAU*i/n,rx=r*k*cos(a),rz=.893*r*k*sin(a)
    const rise=v*(h+.432*r*sin(a+t)+.086*r*cos(2*a)),q=rx*c+rise*s
    return [x+q*cos(t)-rz*sin(t),y+(r-rx)*s+rise*c-r*.146,z+q*sin(t)+rz*cos(t)]
  }
  for(let i=0;i<n;i++){
    const a=p(i,1,1),b=p(i+1,1,1),u=p(i,.69,.965),v=p(i+1,.69,.965)
    f.face(p(i,1,0),p(i+1,1,0),b,a,M.plain,tint(base,.914+.197*cos(i+t)),[.61,.813,1.13,.974])
    f.face(a,b,v,u,M.plain,tip,[.93,1.17,1,.924])
    f.face(u,v,p(i+1,.34,.521),p(i,.34,.521),M.plain,tint(base,.69))
  }
}

function dice(f,x,y,z,r,t,c){
  const p=(u,v,q)=>[x+r*(u*cos(t)-v*sin(t)),y+q*r,z+r*(v*cos(t)+u*sin(t))]
  const a=p(-1.03,-.44,.46),b=p(.43,-.832,.31),d=p(-.683,.284,.648),e=p(.91,.664,.576)
  f.face(a,b,e,d,M.plain,c,[.83,.96,1.16,1])
  f.face(p(-.87,-.44,-.34),p(.47,-.824,-.23),b,a,M.plain,c,[.38,.57,.94,.81])
  f.face(p(.47,-.824,-.23),p(.817,.596,-.13),e,b,M.plain,c,[.51,.68,1.02,.91])
  f.face(p(-.87,-.44,-.34),p(-.772,.198,-.27),d,a,M.plain,tint(c,.86))
}

const nuts=[0xb97521,0xd98925,0xc78024,0xe99a28,0xe6ab3c,0xaa611d]
const pickle=[0x98702f,0x977740,0xab8949,0x614926,0x664727,0x856338]
const mustard=[0x654924,0x51351c,0x493a24,0x362817]
const garlic=[0xe4cc90,0xbfa566,0xecddb0,0xece0b5,0xd2bb79]
const ginger=[0xdc9d3f,0xe5b14e,0xbc7a27,0xedc976,0xe9ad47]
const chili=[0x681203,0x791c08,0x3d1c09,0x570c06,0xa3330d,0xe39948]

// Old Chongqing street accounts list the two aromatics separately and
// describe 酥黄豆, 榨菜丁, 芽菜末 and 姜米 (重庆晨报, 2023-11-10 and
// 重庆晚报, 2015-06-25). Wet garlic barely heaps up. A scoop of fried
// beans, on the other hand, slides back towards the handle after a dip.
function heap(f,r,kind,ink,seed,level,phase){
  const loose=kind==='onion'||kind==='beans'
  const rise={beans:.31,onion:.43,pickle:.196,garlic:.114,ginger:.28}[kind]
  const color={beans:0xbb7920,onion:0x568132,pickle:0x755124,garlic:0xd8bb84,ginger:0xd79d45}[kind]
  const image=kind==='ginger'?undefined:ink?.(kind)
  const [u0,v0,w,h]=image??[0,0,1,1]
  const top=toppingHeight(),n=20,rings=loose?6:4
  const rows=[]
  for(let j=0;j<=rings;j++){
    const d=1-j/rings
    const row=[]
    for(let i=0;i<n;i++){
      const a=i*TAU/n-phase,x=d*cos(a),z=d*sin(a)
      const shoulder=1-d*d
      const lopsided=.769-.21*z+.131*x*sin(seed*.311)
      const track=Math.exp(-11*x*x-5*(z-.487)**2)
      const lumps=.069*sin(14*x+seed*.852)*cos(13*z)+.074*cos(5*x-2*z+seed)
      const height=rise*r*shoulder*max(.028,lopsided+lumps-.952*track)*(.63+level*.37)
      row.push([x*r,height,z*r])
    }
    rows.push(row)
  }
  for(let i=0;i<n;i++)for(let j=0;j<rings;j++){
    const k=(i+1)%n,a=rows[j],b=rows[j+1]
    top.add(a[i],a[k],b[k]);top.add(a[i],b[k],b[i])
  }
  grid(f,n,rings,image?M.sticker:M.plain,color,(u,v,i,j)=>{
    const [x,y,z]=rows[j][i%n]
    const light=.795+.217*v+.19*y/r
    return [x,y,z,light,null,j===rings?[0,1,0]:null,u0+w*(.5+.49*x/r),v0+h*(.5+.49*z/r)]
  },false,[0,1,0])
  return top.sample
}

// A torn strip of the local preserved greens. The dark leaf curls as it
// dries, the paler stem and the ragged edge still touch the pile below.
function stem(f,x,z,t,size,color,sample){
  const spin=sin(t*2.61),width=size*(.13+.08*spin)
  const at=(u,v)=>{
    const w=v*width*(.72+.28*cos(u*6))+spin*size*.16*(1-u*u)
    const X=x+u*size*cos(t)-w*sin(t),Z=z+u*size*sin(t)+w*cos(t)
    return [X,sample(X,Z)+(1-u*u)*size*(v===1?.237:.097)+.00016,Z]
  }
  let prev=[at(-1,-1),at(-1,1)]
  for(const u of [-.26,.59,1]){
    const row=[at(u,-1),at(u,1)]
    f.face(prev[0],row[0],row[1],prev[1],M.plain,color,[.57,.77,1.26,.96])
    prev=row
  }
}

const flat=()=>0
export function fillDressing(f,r,kind,ink,seed,level=1,greens=true,phase=0){
  const rand=rng(seed)
  const oil=kind==='oil'
  const sample=oil?flat:heap(f,r,kind,ink,seed,level,phase)
  if(oil)disc(f,ink,kind,r,0x701f09,24)
  f.w.detail(3,()=>{
    if(oil)oilBeads(f,r,seed)
    const count={oil:79,beans:76,pickle:87,garlic:72,onion:102,ginger:61}[kind]
    const placed=[]
    for(let i=0;i<count;i++){
      const d=(kind==='ginger'?.836:.897)*r*sqrt(rand()),t=rand(0,TAU),a=rand(0,TAU)
      const x=d*cos(t),z=d*sin(t)
      if(z>r*.137&&Math.abs(x)<r*.226)continue
      const y=sample(x,z),size=rand(.0026,.0059)
      if(oil){
        fleck(f,x,.00023,z,size,a,chili[i%6])
        if(i%3===0)dice(f,x,0,z,size*.74,t,chili[i%6])
      }else if(kind==='beans'){
        if(placed.some(p=>hypot(p[0]-x,p[1]-z)<.0087))continue
        placed.push([x,z])
        bean(f,x,y+.00093,z,rand(.0046,.0064),a,nuts[i%6],i%7===1)
      }else if(kind==='onion'){
        if(i%4===0)scallion(f,x,y,z,size*.78,a,i%8===0)
        else stem(f,x,z,a,size*1.27,i%5?0x467527:0x94ab4b,sample)
      }else if(kind==='pickle'&&i%4===1){
        stem(f,x,z,a,size*1.28,mustard[(i>>2)%4],sample)
      }else{
        const palette=kind==='pickle'?pickle:kind==='ginger'?ginger:garlic
        const k=kind==='ginger'?.647:kind==='garlic'?.886:1.22
        dice(f,x,y,z,size*k,t,palette[i%palette.length])
      }
    }
    if(kind==='onion'&&greens){
      for(let i=0;i<6;i++){
        const a=i*1.22+.13
        cilantro(f,-r*.41+.014*sin(a),-r*.25+.019*cos(a),a,.012+.007*sin(a)**2,sample)
      }
    }
    if(kind==='garlic'||kind==='ginger'){
      // Small broken crescents of expressed juice round the sides.
      for(let i=0;i<17;i++){
        const a=i*TAU/17,b=a+rand(.08,.21)
        const point=(angle,k)=>{
          const x=r*k*cos(angle),z=r*k*sin(angle)
          return [x,sample(x,z)+.00019,z]
        }
        f.face(point(a,.82),point(b,.893),point(b,.978),point(a,.967),
          M.glass,i%3?0xc28b38:0xd7b46a,[.82,.93,1.04,.941])
      }
    }
  })
  return sample
}
// Three notched leaflets and the lighter petiole. A cutting drapes over
// the food below rather than sitting at the nominal liquid level.
function cilantro(f,x,z,angle,size,sample){
  const pos=(u,v,h)=>{
    const X=x+size*(u*cos(angle)-v*sin(angle))
    const Z=z+size*(u*sin(angle)+v*cos(angle))
    return [X,sample(X,Z)+h,Z]
  }
  f.bar(pos(-.49,0,.0004),pos(.049,0,.0019),.00064,M.plain,0x8d9c44,4,.00039)
  const curve=[[0,-.031],[.25,-.32],[.48,-.35],[.47,-.22],
    [.78,-.25],[.77,-.106],[1,-.018],[.89,.13],[.74,.12],
    [.78,.291],[.48,.262],[.41,.371],[.22,.276],[0,.029]]
  for(const k of [-1,0,1]){
    const t=k*.967,d=k?.729:.919
    const leaf=(u,v,h)=>pos(d*(u*cos(t)-v*sin(t)),d*(u*sin(t)+v*cos(t)),h)
    const centre=leaf(.4,0,.0026)
    for(let i=1;i<curve.length;i++){
      const a=leaf(...curve[i-1],.00158+.00043*cos(i-1))
      const b=leaf(...curve[i],.00158+.00043*cos(i))
      f.face(centre,a,b,b,M.plain,i<6?0x467124:0x3d651d,[1.1,.89,.87,.87])
    }
    f.bar(leaf(0,0,.00194),leaf(.845,0,.00225),.00034,M.plain,0x789240,3,.00018)
  }
}

function chicken(f,r,sample,rand,handful){
  const count=handful?75:17
  for(let i=0;i<count;i++){
    const a=rand(-PI,PI),d=r*sqrt(rand())*(handful?.538:.77)
    const x=d*cos(a),z=d*sin(a),t=rand(-.76,.68)+.47*sin(i*.386)
    const length=rand(.0087,.019),width=rand(.00076,.00191)
    const col=tint(i%3?0xe6c89b:0xb99259,rand(.93,1.082))
    let last
    for(let j=0;j<=4;j++){
      const u=j/4,k=(2*u-1)*length,dy=.0026*sin(u*4+i*5)
      const X=x+k*cos(t)-dy*sin(t),Z=z+k*sin(t)+dy*cos(t)
      const y=sample(X,Z)+.00038+.0018*sin(PI*u)
      const offset=width*(.21+.8*sin(PI*u))
      const row=[-1,0,1].map(s=>[X-offset*sin(t)*s,y+(s===0?.0008:0),Z+offset*cos(t)*s])
      if(last){
        f.face(last[0],row[0],row[1],last[1],M.plain,col,[.79,.68,1.07,1.13])
        f.face(last[1],row[1],row[2],last[2],M.plain,col,[.96,1,.74,.69])
      }
      last=row
    }
  }
}

export function chickenBowl(f,seed,ink){
  const rand=rng(seed^4583),r=.056
  const sample=(x,z)=>.036+.017*max(0,1-(x*x+z*z)/(r*r))
  const [a,b,du,dv]=ink?.('chicken')??[0,0,1,1]
  grid(f,18,4,ink?M.sticker:M.plain,0xbc955f,(u,v)=>{
    const x=r*cos(TAU*u)*(1-v),z=r*sin(TAU*u)*(1-v)
    return [x,sample(x,z),z,.768+v*.225,null,null,a+du*(.5+.49*x/r),b+dv*(.5+.49*z/r)]
  },false,[0,1,0])
  f.w.detail(3,()=>chicken(f,r,sample,rand,true))
}

export function serving(f,r,ink,seed,seasoned,greens,meat){
  const rand=rng(seed),top=toppingHeight()
  if(seasoned)disc(f,ink,'soup',r,0x973512)
  else cylinder(f,0,-.005,0,r,.005,0xe5c977,M.plain,20)
  const cuts=[
    [-.484,-.263,.394,.674,.504],[-.068,.547,.757,.276,-.105],
    [.423,-.323,.473,.594,.812],[.088,.067,.587,.344,.365]
  ]
  for(const [x,z,w,d,t] of cuts){
    const shrink=seasoned?rand(.809,.976):rand(.967,1.126)
    curd(f,r,x,z,w*shrink,d*shrink,t+rand(-.189,.189),rand(.0039,.0086),rand(-3,5),top,ink,seasoned)
  }
  if(!seasoned)return
  // Roast soybean, minced preserved mustard, a sticky clump of chilli
  // and chopped scallion. Each has a different scale and distribution.
  f.w.detail(3,()=>{
    oilBeads(f,r,seed,true)
    stainedRim(f,seed,28)
    if(meat)chicken(f,.033,top.sample,rand,false)
    const placed=[]
    for(let i=0;i<70&&placed.length<19;i++){
      const t=rand(-PI,PI),d=r*sqrt(rand())*.897
      const x=d*cos(t),z=d*sin(t),size=rand(.00376,.00558)
      if(d<r*.21||placed.some(([a,b,w])=>hypot(x-a,z-b)<w+size))continue
      const y=top.sample(x,z)
      placed.push([x,z,size])
      bean(f,x,y+size*(y?.19:.047),z,size,t,nuts[i%6],i%5!==0)
    }
    for(let i=0;i<81;i++){
      const a=rand(0,TAU),d=r*rand(.051,.71)
      const x=r*.123+d*cos(a),z=r*.12+d*sin(a),y=top.sample(x,z)
      const col=i<22?pickle[i%6]:i<32?ginger[i%5]:i<41?garlic[i%5]:chili[i%6]
      if(i<11)stem(f,x,z,a,rand(.0021,.0047),mustard[i%4],top.sample)
      else if(i<41)dice(f,x,y,z,rand(.00124,.0038),a,col)
      else{
        const k=x*.58-r*.118,v=z*.49+r*.059,q=top.sample(k,v)
        dice(f,k,q,v,rand(.0011,.00257),a,col)
      }
    }
    for(let i=0;i<34;i++){
      const t=rand(-PI,PI),d=r*sqrt(rand())*.67
      const x=d*cos(t)-.005,z=d*sin(t)-.006
      scallion(f,x,top.sample(x,z)+.00021,z,rand(.0023,.00373),t,i%5===0)
    }
    if(greens){
      cilantro(f,-.022,.014,1.852,.014,top.sample)
      cilantro(f,.019,-.006,-.832,.012,top.sample)
      cilantro(f,.005,-.019,-1.592,.0095,top.sample)
    }
    for(let i=0;i<73;i++){
      const a=rand(0,TAU),k=r*sqrt(rand())*.948,x=k*cos(a),z=k*sin(a)
      fleck(f,x,top.sample(x,z)+.00043,z,rand(.00044,.0021),rand(-3,3),
        i%7===0?0xffdf98:i%3?0xb33b0e:0x783719)
    }
  })
}
