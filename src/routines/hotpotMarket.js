import {M,PI,TAU,abs,clamp,cos,max,min,mix,rng,sin,smooth,sub,cross,unit} from '../math.js'
import {paint} from './hotpotInk.js'
import {ware,spot} from './hotpotWare.js'

// Thin strips rise out of the well of the same plate used for service.
// The small stand-off at the curve covers the radius between two facets.
function base(x,z,plate){
  const a=abs(x)/plate.x,b=abs(z)/plate.z
  const d=plate.square?(a**4+b**4)**.25:Math.hypot(a,b)
  return plate.h*(.21+.79*clamp((d-.608)/.338))
}
const lower=(p,t)=>[p[0],p[1]-t,p[2]]
const rise=(p,h)=>[p[0],p[1]+h,p[2]]
function between(a,b,t){
  return [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
}

// One correctly mapped strip has a top, a visible cut edge and the portions
// of the underside which are exposed by a curl. UV crops differ by piece.
function fold(f,brush,n,m,r,point,thickness,margin,gloss){
  const u=r(.003,.139),v=r(.012,.107)
  const du=(1-u-r(.005,.057))/m,dv=(1-v-r(.003,.091))/n
  const reverse=r()<.49,flipped=r()<.52,light=r(.88,1)
  const edge=(a,b)=>f.face(a,b,lower(b,thickness),lower(a,thickness),
    M.plain,margin,[.99,1.05,.57,.61])
  const rows=Array.from({length:n+1},(_,i)=>
    Array.from({length:m+1},(_,j)=>point(i/n,j/m*2-1)))
  const norms=rows.map((slice,i)=>slice.map((_,j)=>{
    const step=sub(rows[min(n,i+1)][j],rows[max(0,i-1)][j])
    const wide=sub(slice[min(m,j+1)],slice[max(0,j-1)])
    return f.dir(unit(cross(step,wide)))
  }))
  for(let i=0;i<n;i++){
    const p=rows[i],q=rows[i+1]
    const tone=(a,j)=>clamp(light*(.82+3.82*a[1]+.048*cos(2*j+i)),.48,1)
    for(let j=0;j<m;j++){
      const a=p[j],b=p[j+1],c=q[j+1],d=q[j]
      const shade=[tone(a,j),tone(b,j+1),tone(c,j+2),tone(d,j+.5)]
      brush(f,a,b,c,d,shade,u+(reverse?m-j:j)*du,v+(flipped?n-i:i)*dv,
        reverse?-du:du,flipped?-dv:dv,[norms[i][j],norms[i][j+1],norms[i+1][j+1],norms[i+1][j]])
      if(i===0)edge(a,b)
      if(i===n-1)edge(c,d)
      if(j===0)edge(d,a)
      if(j===m-1)edge(b,c)
      if(thickness>.0014&&(j===0||j===m-1)&&min(a[1],b[1],c[1],d[1])>.04)
        f.face(lower(d,thickness),lower(c,thickness),lower(b,thickness),lower(a,thickness),
          M.plain,margin,[.66,.69,.71,.83])
      if(r()<gloss&&a[1]>.02){
        const t=r(.15,.66),u=r(.024,.115),s=r(.12,.35),l=r(.41,.78)
        const mark=(x,y)=>rise(between(between(a,d,y),between(b,c,y),x),.00031)
        f.face(mark(t,s),mark(t+u,s+.067),mark(t+u*.716,l),mark(t-.037,l-.044),
          M.glass,0xffedd2,r(.94,1.46))
      }
    }
  }
}

function meat(f,r,plate,brush,left){
  const count=left?3:6
  for(let k=0;k<count;k++){
    const x0=(k-2.5)*.0237+r(-.003,.003)
    const z0=r(-.012,.011),a=r(-.16,.26),len=r(.116,.151)
    const w=r(.016,.022),phase=r(0,TAU)
    fold(f,brush,7,3,r,(t,s)=>{
      const x=x0+w*s*(.66+.41*sin(PI*t))+.006*cos(7*t+phase)+a*(t-.5)*.097
      const z=z0+(t-.5)*len+.006*sin(4*s+phase+t*3)
      const roll=.007*(1+s)+.016*(1-s*s)+.0049*sin(9*t+3*s+phase)
      const y=base(x,z,plate)+.0033+max(0,roll)*(.54+.51*sin(PI*t))
      return [x,y,z]
    },.0033,k%2?0x94291d:0xab4328,.27)
  }
}

function tripe(f,r,plate,brush,left){
  for(let k=0;k<(left?2:4);k++){
    const angle=k===3?r(.86,1.57):r(-.49,.53)
    const cx=(k===3?r(-.011,.008):(k-1)*.038),cz=r(-.013,.014)
    const length=r(.106,.134),w=r(.029,.038),phase=r(0,TAU)
    // One curled end rides up the adjacent fold. The other end drapes
    // down the side and rests near the foot of the shallow saucer.
    const curl=r(.162,.515)
    fold(f,brush,11,5,r,(t,s)=>{
      const wave=t*TAU+phase
      const spread=w*(.89+.058*sin(19*t)+.08*cos(13*t+s))
      const twist=s+curl*sin(wave)*s**3
      const a=spread*twist*.87+.0084*sin(6*t+phase)+.0025*sin(wave*3+s)
      const b=(t-.5)*length+.0032*sin(5*s+phase)
      const x=cx+a*cos(angle)+b*sin(angle),z=cz-a*sin(angle)+b*cos(angle)
      const hill=.014+.015*sin(wave+1.7*s)+.0057*cos(wave*1.97-2*s)
      const lift=k===3?.03*sin(PI*t)**.64:.015*(1-s*s)
      const h=base(x,z,plate)+.0025+max(0,hill*(.57+.43*sin(PI*t))+lift-.0034)
      return [x,h,z]
    },.0025,k%2?0xbea282:0x8b7963,.105)
  }
}

function duck(f,r,plate,brush,left){
  const count=left?2:4
  for(let j=0;j<count;j++){
    const cx=r(-.012,.012),cz=r(-.012,.012),a=r(-PI,PI)
    const radius=[.052,.035,.019,.052][j],w=r(.009,.014)
    fold(f,brush,j===3?23:26,2,r,(t,v)=>{
      const angle=a+t*TAU*(j===3?.646:1.011)
      // Changing the cross section rotates the two faces of the ribbon
      // through its bends. One side catches the light, the other tucks in.
      const turn=(j===3?1.35:1.02)*sin(2.16*angle+j)+.177*cos(4*angle-j)
      const tuck=j===3?.047*sin(PI*t)**7:.0018
      const d=radius+.008*cos(2.5*angle)+.0058*sin(4*angle+j)+v*w*cos(turn)+tuck
      const x=cx+d*cos(angle),z=cz+d*sin(angle)
      const sway=.009*sin(3.32*angle+j)+.005*cos(2*angle+v)
      const h=base(x,z,plate)+.00135+max(0,.011+j*.006+sway+w*v*sin(turn)+.002*(1-v*v))
      const edge=((x/plate.x)**4+(z/plate.z)**4)**.25
      // Touch the rim before hanging over it, with a raised curl inside.
      const lip=.041-.025*smooth(1,1.216,edge)+v*.002
      const height=j===3?mix(h+.011*sin(t*PI),lip,smooth(.78,.99,edge)):h
      return [x,height,z]
    },.00135,0xd7957c,.206)
  }
}

function greens(f,r,plate,brush,left,month){
  const hollow=month>=4&&month<9
  const blades=left?3:hollow?7:6
  for(let k=0;k<blades;k++){
    const a=1.89*(k/(blades-1)-.5)+r(-.12,.21),origin=r(-.039,.037)
    const h=r(.022,.065),w=hollow?r(.021,.029):r(.025,.041)
    const len=r(.102,.139),sweep=r(-.019,.018)
    const skew=r(-.012,.012),phase=r(0,TAU)
    const root=[origin,0,r(-.068,-.041)]
    root[1]=base(root[0],root[2],plate)+.004
    const point=(t,s)=>{
      const ripple=.89+.118*sin(16*t-.71*k)+.126*sin(t*37+phase+s)
      const width=w*s*(.086+.949*sin(PI*t)**.7)*ripple
      const x=origin*.49+width*cos(a)+(t-.21)*len*sin(a)+sweep*sin(4*t)
      const z=-.016-width*sin(a)+t*len*cos(a)-.013*t*t
      const top=.021+.026*sin(k*PI/blades)+t*h+.015*sin(t*3.84)-.021*t**4+skew*s
      return [x,max(base(x,z,plate)+.0019,top+.006*sin(8*t-3*s+phase)),z]
    }
    const joint=point(0,0),mid=between(root,joint,.58)
    mid[1]+=.0042
    const c=k%3===0?0xbace62:hollow?0x91b14b:0xc6d18e
    f.bar(root,mid,.0042,M.plain,c,5,.0038,true)
    f.bar(mid,joint,.0038,M.plain,c,5,.0026)
    fold(f,brush,6,3,r,point,.0008,0x688d39,.033)
    for(let i=0;i<4;i++){
      const a=point(i/6,0),b=point((i+1)/6,0)
      f.bar(a,b,.0013-.00019*i,M.plain,c,3,.0011-.00019*i)
    }
  }
}

function tofu(f,r,plate,brush,left){
  for(let j=0;j<(left?2:5);j++){
    const cx=(j-2)*.028+r(-.009,.007),z0=r(-.017,.013),a=r(-.092,.14)
    const phase=r(-.47,.38)
    fold(f,brush,6,5,r,(t,s)=>{
      const d=3.05*s+phase+.18*sin(t*4+j)
      const x=cx+.0153*sin(d)+a*(t-.5)*.088+.004*sin(6*t+j)
      const z=z0+(t-.5)*.124+.003*cos(d*4+t*3)
      return [x,base(x,z,plate)+.0014+max(0,.017*(1+cos(d))+.002*sin(t*9+s*3+j)),z]
    },.0014,0xcf9b59,.063)
  }
}

function mushrooms(f,r,plate,left){
  for(let k=0;k<(left?6:14);k++){
    const x=r(-.048,.037),z=r(-.069,-.038)
    const stem=[x,base(x,z,plate)+.0034,z]
    const tip=[x*1.17+r(-.016,.021),r(.033,.074),r(.035,.074)]
    const mid=between(stem,tip,.58)
    mid[1]+=r(-.009,.01)
    const color=k%3?0xf1dea7:0xe2c492
    f.bar(stem,mid,.0037,M.plain,color,4,.0029,1)
    f.bar(mid,tip,.0029,M.plain,color,4,.0032)
    const p=f.child(...tip,r(-PI,PI)),w=r(.0058,.0097)
    const hat=(i,s,h)=>[s*w*cos(i*PI/3),h*w+.0015*sin(i*PI/3),s*w*sin(i*PI/3)]
    for(let i=0;i<6;i++){
      p.face(hat(i,.96,.02),hat(i+1,.96,.02),hat(i+1,.83,.69),hat(i,.83,.69),
        M.plain,0xdebf8d,[.73,.82,1.02,1.11])
      if(!(i%2))p.face([0,w*.858,0],hat(i,.83,.69),hat(i+1,.83,.69),hat(i+2,.83,.69),
        M.plain,color,[1.2,1.08,.994,.91])
    }
  }
}

// Small heaps of washed soybean sprouts. The split yellow cotyledons are
// attached to the curved neck, while the tapered root rests on the plate.
function sprouts(f,r,plate,left){
  for(let i=0;i<(left?7:16);i++){
    const a=r(-PI,PI),x=r(-.019,.019),z=r(-.015,.016)
    const reach=r(.034,.057),bend=r(-.013,.019),lift=r(.016,.042)
    const stem=t=>{
      const w=bend*sin(PI*1.36*t),d=(2*t-1)*reach
      const u=x+d*cos(a)-w*sin(a),v=z+d*sin(a)+w*cos(a)
      return [u,base(u,v,plate)+.0018+t*lift+.012*sin(t*PI),v]
    }
    let p=stem(0)
    for(let k=1;k<=4;k++){
      const q=stem(k/4)
      f.bar(p,q,k===1?.0006:.002,M.plain,i%4?0xf2e6bf:0xe1d6b0,3,.002)
      p=q
    }
    const q=f.child(...p,a)
    for(const s of [-1,1])q.bar([0,0,0],[s*.0026,.0015,.0062],
      .0031,M.plain,s>0?0xf3cb4b:0xe3ab27,4,.0023,1)
  }
}

function lotus(f,r,plate,left){
  const count=left?2:4
  for(let j=0;j<count;j++){
    const x=[-.015,-.003,.015,.031][j],z=r(-.007,.007)
    const q=f.child(x,base(x,z,plate)+.0055+j*.0055,z,r(-.3,.33))
    const radius=r(.037,.0415),n=7
    const p=(a,s,y=0)=>[radius*s*cos(a),y,radius*s*sin(a)]
    const h=.0055
    for(let i=0;i<n;i++){
      const t=TAU*i/n,d=PI/n
      const a=[p(t,.07),p(t-d,.58),p(t-d,1),p(t,1.028),p(t+d,1),p(t+d,.58)]
      const b=[p(t,.203),p(t-.29,.49),p(t-.19,.723),p(t,.811),p(t+.19,.715),p(t+.286,.47)]
      for(let k=0;k<6;k++){
        const j=(k+1)%6
        q.face(a[k],a[j],b[j],b[k],M.plain,0xf2daad,[1,1,.91,.84])
        q.face(b[k],b[j],lower(b[j],h),lower(b[k],h),M.plain,0xc19768,[1.1,.94,.47,.61])
        if(k===2||k===3)q.face(a[k],a[j],lower(a[j],h),lower(a[k],h),M.plain,0xb78c5d)
      }
    }
  }
}

const cuts={meat,tripe,duck,tofu,greens}
const inks={meat:0xb94329,tripe:0x82745b,duck:0xf1c3a7,tofu:0xe7be79,greens:0x619639}
export function fresh(f,id,seed,left,month,signs){
  const r=rng(seed)
  const oblong=id==='meat'||id==='tofu'||id==='duck'
  const plate={square:oblong,x:oblong?.092:.101,z:oblong?.104:.095,
    h:id==='duck'?.039:id==='meat'?.026:.031,dark:id==='tripe'&&seed%3!==0}
  const bottom=ware(f,seed,plate)
  if(left){
    const sauce=id==='meat'?0xb44f36:0xb8a181
    for(let i=0;i<6;i++)spot(f,r(.012,.037),bottom+.00027,r(-.021,.031),
      r(.002,.011),r(.002,.014),sauce,true)
  }
  if(id==='lotus')lotus(f,r,plate,left)
  else if(id==='mushrooms')mushrooms(f,r,plate,left)
  else if(id==='sprouts')sprouts(f,r,plate,left)
  else{
    const key=id==='greens'?'leaf':id==='tofu'?'curd':id
    cuts[id](f,r,plate,paint(signs,key,inks[id]),left,month)
  }
}
