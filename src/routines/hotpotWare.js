import {M,PI,TAU,cos,sin,rng,tint,mix,abs,max} from '../math.js'

// A thrown foot ring bears on the wood around a recessed, glazed base. A
// plate keeps a flat floor 21% up from the foot for the food; a saucer's
// well curves down from its lowest sauce line. The last two glaze bands
// curl over the rim.
const cream=0xeee0c4,blue=0x305177,clay=0x553528
const power=(x,p)=>Math.sign(x)*abs(x)**p
export function ware(f,seed,{square=false,bowl=false,h=bowl?.046:.031,
  x=bowl?.067:.103,z=bowl?.067:.095,dark=false,n=square?20:16}={}){
  const c=dark?clay:seed%3?cream:0xdedac5
  const rim=dark?0x955e38:seed%4?blue:0x47796e
  const foot=dark?0x743e21:0xb6a688
  const wave=(a)=>1+.006*sin(5*a+seed)+.003*cos(7*a-seed)
  const point=(j,r,t)=>{
    const a=j*TAU/n,k=wave(a)*r,p=square?.51:1
    return [power(cos(a),p)*x*k,h*t,power(sin(a),p)*z*k]
  }
  const well=bowl?[[.656,.288,c,.94],[.58,.215,c,.8],[.45,.175,c,.83],[.26,.157,c,.86]]:[[.622,.21,c,.94]]
  const bands=[
    [.4,.072,c,.6],[.452,0,foot,.5],
    [.49,0,foot,.46],[.549,.146,foot,.71],[.72,.287,c,.79],
    [.97,.855,c,.91],[1,.964,rim,.95],[.978,1,c,1.11],[.936,.935,c,1.15],
    [.91,.875,rim,1.08],...well
  ]
  const rings=bands.map(([r,t])=>Array.from({length:n},(_,j)=>point(j,r,t)))
  const last=rings.at(-1),floor=h*(bowl?.152:.21)
  for(let j=0;j<n;j++){
    const l=(j+1)%n
    for(let i=1;i<bands.length;i++){
      const [,,paint,b]=bands[i]
      const a=rings[i-1],d=rings[i]
      const shine=1+.095*cos(j*.53+seed)
      const worn=i===9&&(seed+j*19)%11===0
      f.face(a[j],a[l],d[l],d[j],i===7?M.glass:M.plain,worn?c:paint,
        i===10?[1.11,1.07,.77,.81]:i===7?[.95,shine,1.27,1.2]:b*shine)
    }
    const p=rings[2]
    f.face(point(j,.703,.009),point(l,.703,.009),p[l],p[j],M.wood,0x683422,
      [1.04,1.06,.32,.34])
    if(!(j%2)){
      const q=rings[0],m=(j+2)%n
      f.face([0,floor,0],last[j],last[l],last[m],M.plain,c,[.97,.89,.88,.84])
      f.face([0,h*.072,0],q[m],q[l],q[j],M.plain,c,.58)
    }
  }
  return h*.21
}

// A wet spot lies on the receiving surface. Flecks use a point highlight
// rather than a uniform reflection which would turn into a row of beads.
export function spot(f,x,y,z,w,d,col,shine=false,tilt=0){
  const pt=(s,t,h=0)=>[x+w*s+d*t*tilt,y+h,z+d*t]
  const ht=Math.min(.0014,.15*w)
  const a=pt(-1,-.25),b=pt(-.17,-1),c=pt(.84,-.47)
  const o=pt(-.25,.22,ht),l=pt(.96,.31),k=pt(.19,.94),u=pt(-.75,.58)
  f.face(o,a,b,c,M.plain,col,[1.16,.81,.7,.96])
  f.face(o,c,l,k,M.plain,col,[1.11,1.15,.89,.78])
  f.face(o,k,u,a,M.plain,col,[1.08,.86,.72,.83])
  if(shine)f.face(o,pt(-.16,-.31,ht),pt(-.07,-.42,ht),pt(-.055,.14,ht),M.glass,0xffdb94)
}

function smear(f,seed,used,y,r){
  const color=used?0x882606:0xbb560e
  const rand=rng(seed+8139)
  for(let j=0;j<(used?6:2);j++){
    const t=rand(-PI,PI)
    const length=rand(.21,1.08)
    const edge=(i,k)=>{
      const a=t+length*i/5
      const w=(i===0||i===5)?.001:rand(.003,.009)
      const d=r-w*k
      return [d*cos(a),y+.00048,d*sin(a)]
    }
    let p=edge(0,0),q=edge(0,1)
    for(let i=1;i<=5;i++){
      const a=edge(i,0),b=edge(i,1)
      f.face(p,a,b,q,M.plain,color,[.88,.96,1.11,1.08])
      p=a;q=b
    }
  }
}

// A freshly mixed saucer has a mound of minced garlic, a few scallion cuts
// and clear sesame oil. The amber layer gets darker and shallower when used.
export function dip(f,seed,age=0){
  const dark=(seed&2)===2
  ware(f,seed,{bowl:true,dark,n:14})
  if(age<0)return
  const rand=rng(seed+1609)
  const level=[.64,.54,.418,.288][age]
  const y=.046*level
  const radius=(.623+(level-.21)/.665*.288)*.067
  const oil=[0xbf701d,0xbc5312,0xac3a0a,0x8c280b][age]
  const edge=(i,d)=>[radius*d*cos(i*TAU/14),y,radius*d*sin(i*TAU/14)]
  for(let i=0;i<14;i++){
    const k=1.15+.09*sin(seed+i)
    f.face(edge(i,.942),edge(i+1,.942),edge(i+1,1.008),edge(i,1.008),
      M.glass,tint(oil,.74),[k,k,.8,.74])
    if(!(i%2))f.face([0,y,0],edge(i,.942),edge(i+1,.942),edge(i+2,.942),M.glass,oil,[1.12,.967,.979,.967])
  }
  smear(f,seed,age>0,y,radius*.941)
  for(let i=0;i<[33,25,16,8][age];i++){
    const a=rand(-PI,PI)
    const d=rand(.002,radius*(age===0?.64:.85)),w=rand(.0015,.0041)
    const h=w*rand(.67,1.25)+max(0,.023-d)*.141/(1+age)
    const x=d*cos(a)-.004,z=d*sin(a)
    const c=i%5===1?0x4f762e:i%6===3?0x8f1d07:age===3?0xc1782e:0xead189
    const p=[x-w,y,z-w],b=[x+w,y,z-.61*w],v=[x+w*.33,y,z+w]
    const t=[x-w*.49,y+h,z-w*.22],l=[x+w*.63,y+h*.87,z-.69*w],k=[x+.42*w,y+h,z+w*.41]
    f.face(p,b,l,t,M.plain,c,[.64,.86,1.03,1.19])
    f.face(b,v,k,l,M.plain,c,[.86,.6,.92,.99])
    f.face(v,p,t,k,M.plain,c,[.53,.64,.97,.82])
    f.face(t,l,k,k,M.plain,tint(c,1.11))
    if(i%5===1)f.face(t,l,[x,y+h*1.07,z+w*.17],[x-w*.39,y+h*1.05,z+w*.05],M.plain,0x97ac4a)
  }
}

// Both ends touch the plank. A greasy end darkens after use and the pair
// spreads slightly as it is put back down.
export function sticks(f,seed,used=false,len=.207){
  const rand=rng(seed+9773)
  for(const s of [-1,1]){
    const a=s*rand(.0047,.0065),b=s*(used?rand(.009,.017):rand(.0061,.008))
    const off=used?rand(-.009,.008):rand(-.002,.002)
    const at=t=>[mix(a,b,t),mix(.0026,.0041,t),off+len*(t-.5)]
    const tone=s===1?0xad7441:0xc3874b
    if(used)f.bar(at(0),at(.132),.0026,M.wood,0x8c4622,5,.0028,1)
    f.bar(at(used?.132:0),at(.928),used?.0028:.0026,M.wood,tone,5,.004)
    f.bar(at(.928),at(.945),.004,M.plain,0x9e3620,5,.00406)
    f.bar(at(.945),at(1),.00406,M.wood,tone,5,.0041,1)
  }
}
