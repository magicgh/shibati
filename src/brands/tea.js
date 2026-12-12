import { M, PI, TAU, cos, sin, rng, tint, stride, smooth, unit, cross, sub, blend, clamp } from '../math.js'
import { ink, skin } from './print.js'
import './teaArt.js'

// The matching 100 g six-sided carton and the contents on the opened paper.
// Coordinates are local to the counter. The crease lines stay on the wood.
export const size={w:.104,h:.052,d:.09}
export const openSize={w:.146,h:.048,d:.138}
const green=0x12655a, edge=0xc3ab80

// A hexagonal lid needs UVs clipped to the corners of the printed sheet.
// Write the four corners of this one quad in the same sign space as skin().
function lidFace(f,p,sign,w,d,shade){
  const [m,c,uv]=sign,q=p.map(v=>f.at(...v))
  const cell=f.w.cell((q[0][0]+q[2][0])*.5,(q[0][2]+q[2][2])*.5),start=cell.n
  f.w.emit(...q,m,c,shade,uv)
  for(let j=0;j<4;j++){
    const off=start+stride*j
    cell.buffer[off+6]=uv[0]+uv[2]*(.5+p[j][0]/w)
    cell.buffer[off+7]=uv[1]+uv[3]*(.5+p[j][2]/d)
  }
}

function carton(f,w,h,d,r,lite){
  const outline=[[-.25,-.5],[.25,-.5],[.5,0],[.25,.5],[-.25,.5],[-.5,0]]
  const y=outline.map(()=>r(.966,.981)),sign=ink(f,'tea/lid')
  const point=(i,u,height,inset=1)=>{
    const [x,z]=outline[i],next=outline[(i+1)%6]
    return [w*inset*(x+(next[0]-x)*u),h*height,d*inset*(z+(next[1]-z)*u)]
  }
  for(let i=0;i<6;i++){
    const next=(i+1)%6
    const wall=(u,v)=>point(i,u,.012+v*(.937+.005*sin(u*PI)),.985)
    const tl=point(i,0,y[i]),tr=point(i,1,y[next])
    const bl=point(i,0,y[i]-.014),br=point(i,1,y[next]-.014)
    const mark=i%3===1?'tea/seal':'tea/name'
    skin(f,mark,[wall(0,0),wall(1,0),wall(1,1),wall(0,1)],[.74,.79,1,.98])
    f.face(point(i,0,0,.982),point(i,1,0,.982),wall(1,0),wall(0,0),M.cloth,edge,.72)
    f.face(wall(0,1),wall(1,1),br,bl,M.plain,0x293128)
    f.face(bl,br,tr,tl,M.cloth,i%2?green:edge,[.7,.79,.98,.92])
    const mid=point(i,.5,(y[i]+y[next])/2)
    if(i%2===0){
      const right=point(next,1,y[(i+2)%6])
      lidFace(f,[tl,tr,right,[0,h,0]],sign,w,d,[.96,.97,.953,1])
      f.face(point(i,0,0,.982),point(i,1,0,.982),point(next,1,0,.982),[0,0,0],M.plain,0x8d7a56)
    }
    if(lite)continue
    // Scuffed cardboard fibres and narrow splits where the folds meet.
    for(const u of [.009,.986]){
      const a=point(i,u,.025,.994),b=point(i,u,.922,.994)
      const t=u>.5?-.009:.009
      f.face(a,point(i,u+t,.063,.994),point(i,u+t,.92,.994),b,M.cloth,green,.78)
    }
    for(let k=0;k<8;k++){
      const u=k%2?r(.932,.981):r(.012,.034),b=r(.032,.83)
      f.face(point(i,u,b,.99),point(i,u+r(.009,.016),b+.008,.99),
        point(i,u+.011,b+r(.02,.077),.99),point(i,u-.007,b+.028,.99),
        M.cloth,k%3?edge:0xdbd0ae,r(.78,1.06))
    }
    if(i===0){
      const a=point(i,.42,.953,.996),b=point(i,.57,.953,.996)
      f.face(point(i,.432,.89,.996),point(i,.568,.89,.996),b,a,M.cloth,green)
      f.face(a,b,tr,mid,M.cloth,0x237469,.89)
    }
  }
}

// Match the two triangles used by the renderer. Leaf stems, flecks and
// half-buried crumbs should follow the fold they sit on at close distances.
function sample(points,u,v){
  const [a,b,c,d]=points,t=u>v?b:d,p=1-Math.max(u,v),q=Math.min(u,v)
  return a.map((x,i)=>p*x+q*c[i]+(1-p-q)*t[i])
}

function wrapper(f,w,h,d,r,lite){
  const n=lite?4:10,grid=[]
  for(let i=0;i<=n;i++){
    const row=[]
    for(let j=0;j<=n;j++){
      const u=i/n-.5,v=j/n-.5,t=Math.max(Math.abs(u),Math.abs(v))
      const shade=(.31+.69*smooth(.121,.343,Math.hypot(u,v)))*r(.79,1.038)
      const crease=smooth(.2,.5,t)
      const rise=t<.11?0:.024+crease*r(.004,.21)
      const a=u*(1-crease*r(.012,.098)),b=v*(1-crease*r(.014,.099))
      row.push({p:[w*a,h*rise,d*b],shade})
    }
    grid.push(row)
  }
  if(!lite){
    // A corner was turned back when the paper was untwisted. The flap
    // shares its two crease edges with the sheet, including the rolled lip.
    const edge=grid[0][0],b=grid[1][0].p,d=grid[0][1].p,under=grid[1][1]
    edge.p=blend(edge.p,blend(b,d,.5),.89)
    const tip=blend(edge.p,under.p,.918)
    tip[1]=Math.max(b[1],d[1],under.p[1],edge.p[1])+h*.074
    under.shade*=.73
    skin(f,'tea/wrapper',[edge.p,b,tip,d],[.72,.92,1.055,.83],.81,.08,.115,.11)
  }
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const quad=[grid[i][j],grid[i+1][j],grid[i+1][j+1],grid[i][j+1]]
    const points=quad.map(x=>x.p)
    skin(f,'tea/wrapper',points,quad.map(x=>x.shade),i/n,j/n,1/n,1/n)
    const radius=Math.hypot((i+.5)/n-.5,(j+.5)/n-.5)
    if(lite||radius<.285||radius>.474||r()>.4)continue
    const u=r(.18,.73),v=r(.18,.77),k=r(.065,.24),t=r(-.17,.17)
    const crumb=(a,b,y)=>{
      const x=sample(points,u+a,v+b)
      x[1]+=h*y
      return x
    }
    const mid=crumb(.52*k,.67*t,.013)
    f.face(crumb(0,0,.001),mid,crumb(k,t,.005),crumb(k*.42,t*.68+.075,.002),
      M.plain,tint(0x442b19,r(.56,1.22)))
  }
}

function stem(f,points,h,r){
  const [a,b,,d]=points
  const norm=unit(cross(sub(d,a),sub(b,a)))
  const u=r(.09,.27),v=r(.12,.882),du=r(.31,.68),dv=(.5-v)*r(.67,1.62)
  const step=r(.075,.158),bend=r(-.106,.106)
  const at=(x,y,z)=>{
    const p=sample(points,u+x*du,clamp(v+x*dv+y))
    for(let i=0;i<3;i++)p[i]+=h*z*norm[i]
    return p
  }
  const col=tint(r()<.115?0xb78b54:0x5e4731,r(.62,1.3))
  const p=at(.5,bend,.012),q=at(.51,bend+step,.007)
  f.face(at(0,0,-.006),p,q,at(.025,step*.35,-.003),M.detail,col,[.71,1.15,.87,.65])
  f.face(p,at(1,0,-.004),at(.978,step*.39,-.006),q,M.detail,col,[1.09,.82,.73,.87])
}

function opened(f,w,h,d,r,lite){
  wrapper(f,w,h,d,r,lite)
  const layers=lite?[[.24,0],[.72,.13],[.98,.49],[.75,.93],[.45,.78],[.16,.44]]:
    [[.26,0],[.61,.067],[.85,.23],[.96,.48],[.98,.69],[.914,.866],[.77,.969],[.585,.918],[.43,.793],[.341,.533],[.18,.386]]
  const n=lite?10:24
  const rings=layers.map(([rad,y],j)=>Array.from({length:n},(_,i)=>{
    const a=TAU*i/n+.024*sin(i*1.95+j*.71),R=rad*r(.962,1.029)
    return [w*.274*R*cos(a),h*y*r(.964,1.013),d*.288*R*sin(a)]
  }))
  const strip=layers.map(([rad,y],j)=>j?Math.hypot(rad-layers[j-1][0],y-layers[j-1][1]):0)
  const extent=strip.reduce((x,y)=>x+y,0)
  const side=lite?n/2:n/3
  const shade=lite?[.46,.65,1,.98,.79,.39]:[.42,.55,.83,.93,.99,1.08,1.13,1.02,.81,.56,.28]
  let v=0
  for(let j=1;j<layers.length;j++){
    const a=rings[j-1],b=rings[j],dv=strip[j]/extent
    for(let i=0;i<n;i++){
      const k=(i+1)%n,points=[a[i],a[k],b[k],b[i]]
      const low=shade[j-1]*r(.9,1.08),high=shade[j]*r(.91,1.11)
      skin(f,'tea/leaves',points,[low,low,high,high],(i%side)/side,v,1/side,dv)
      if(!lite&&j>=2&&j<layers.length-1&&r()<.723)stem(f,points,h,r)
    }
    v+=dv
  }
  const centre=rings.at(-1)
  for(let i=0;i<n;i+=2){
    skin(f,'tea/leaves',[centre[i],centre[i+1],centre[(i+2)%n],[0,h*.352,0]],[.31,.29,.29,.11],i/n,.89,2/n,.11)
    const foot=rings[0]
    f.face(foot[i],foot[i+1],foot[(i+2)%n],[0,0,0],M.plain,0x2e1e15)
  }
}

export default function teaTuo(f,options={}){
  const open=options.variant==='open'
  const {w,h,d,seed=1,lite=false}={...(open?openSize:size),...options}
  const r=rng(seed+7241)
  if(open)opened(f,w,h,d,r,lite)
  else carton(f,w,h,d,r,lite)
}
