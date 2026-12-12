import { M, tint } from '../math.js'
import { chip } from './drainDebris.js'

// The channel is only 36 mm wide below the protective stone edge. Use a
// short iron strainer between two broken pieces of mortar. It belongs at
// gutter level and never crosses onto the usable width of the tread.
export default function inlet(f,r,site){
  const x=r(-.012,.012),w=r(.094,.137),depth=.009
  const y=site.support(x,0,w/2,.016)
  const q=f.child(x,y,0),half=w*.5
  const iron=r()<.45?0x675242:0x60645e
  const frame=r(.0047,.0067)
  q.floor(0,.00038,0,w+.007,.026,M.plain,0x1c1b17,.51)

  // Two rounded rails. The blackened inner edges are a different width
  // from the pale cement that feathers out into the stone on either side.
  for(const side of [-1,1]){
    const section=[[depth,.0004],[.009,frame-.0011],[.0102,frame],[.0132,frame],[.0141,frame-.002]]
    for(let j=1;j<section.length;j++){
      const [z0,y0]=section[j-1],[z1,y1]=section[j]
      const point=(dir,v,h)=>[dir*(half+.004),h,v*side]
      const light=[0,.63,1.44,1.21,.91][j]
      q.face(point(-1,z0,y0),point(1,z0,y0),point(1,z1,y1),point(-1,z1,y1),M.metal,iron,light)
    }
    const n=8
    let prev
    for(let i=0;i<=n;i++){
      const u=(2*i/n-1)*(half+.004)
      const outer=side*r(.0155,.0177)
      const strip=[[u,frame-.002,side*.0141],[u,site.ground(u+x,outer)-y,outer]]
      if(prev)q.face(prev[0],strip[0],strip[1],prev[1],M.concrete,r()<.3?0x755037:0x8b8066,[1,.92,.62,.84])
      prev=strip
    }
    const end=side*(half+.004)
    q.face([end,frame-.001,-.014],[end,frame-.001,.014],
      [end+side*r(.003,.012),0,.016],[end+side*r(.004,.019),0,-.017],M.concrete,0x7d7359,[.96,1,.52,.64])
  }
  const n=Math.round(w/r(.0135,.017))
  const bent=Math.floor(r(1,n))
  const loose=r()<.47
  const rust=r(.25,.62)
  for(let i=0;i<=n;i++){
    const u=w*(i/n-.5)
    const a=u+(i===bent?r(.0021,.0039):r(-.00037,.00038))
    const h=frame-(i===bent?.002:r(.00034,.001))
    const l=i===0||i===n?.004:.0035,b=l-.00084
    const d=i===bent&&loose?r(-.001,.004):depth
    const c=tint(i===bent?0x975329:iron,r(.93,1.11))
    const left=[u-b,h,-depth],right=[u+b,h,-depth],rear=[a+b,h-.0003,d],end=[a-b,h-.0003,d]
    q.face(left,right,rear,end,M.metal,c,[1.47,1.13,1.31,1.34])
    q.face([u-l,.00038,-depth],[a-l,.00038,d],end,left,M.metal,c,[.57,.5,.98,1.26])
    q.face([a+l,.00038,d],[u+l,.00038,-depth],right,rear,M.metal,c,[.47,.48,.92,1.23])
    if(d<depth)q.face(end,rear,[a+l,.00038,d],[a-l,.00038,d],M.metal,0x8d4c26,[1.23,1.05,.77,.59])
    if(i>0&&i<n&&r()<rust){
      const t=r(.18,.79),p=u+(a-u)*t+r(-.00027,.0004),z=(d+depth)*t-depth
      const flake=(dx,dz)=>[p+dx*r(.34,.94),h+.00031-.0003*t,z+dz*r(.43,1.12)]
      q.face(flake(-.0022,-.0017),flake(.0014,-.0005),flake(.00165,.0013),flake(-.0012,.00061),
        M.concrete,r()<.5?0xb1713d:0x673116,1.04)
    }
  }
  // One ragged chip lodged between the end of the grate and the next stone.
  const side=x<0?1:-1
  chip(f,r,site,side*r(.095,.099),r(-.005,.004),.55)
  if(r()<.77)chip(f,r,site,-side*.105,r(-.006,.006),.28)
}
