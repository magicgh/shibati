import { TAU, cos, sin, rng, stride, M } from '../math.js'
import { addCard } from '../inkAtlas.js'

// Small cobalt transfers on the curved porcelain. Brushes wander a little
// and pool at the base of each leaf. The two sets have different kiln marks.
function porcelain(c,w,h,kind){
  const r=rng(84002+kind),paper=kind?'#e2e1d4':'#ebe7d5'
  const blue=kind?'#345574':'#355683'
  const shade=c.createRadialGradient(65,49,12,64,64,66)
  shade.addColorStop(0,'#f4eedc')
  shade.addColorStop(.81,paper)
  shade.addColorStop(1,'#b2af9a')
  c.fillStyle=shade;c.fillRect(0,0,w,h)
  c.save();c.translate(64,64)
  c.lineCap='round';c.lineJoin='round'
  function ring(radius,width,colour){
    c.beginPath()
    for(let i=0;i<=80;i++){
      const a=TAU*i/80,k=radius+.23*sin(a*4+.5)+.16*cos(a*6)
      c.lineTo(k*cos(a),k*sin(a))
    }
    c.strokeStyle=colour;c.lineWidth=width;c.stroke()
  }
  ring(60,2.1,blue);ring(57,.82,blue)
  ring(23,1.34,blue);ring(20,.66,blue)
  const blade=(x,y,a,length,wide,alpha)=>{
    c.save();c.translate(x,y);c.rotate(a);c.scale(length,wide)
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.34,-.91,1,-.17)
    c.quadraticCurveTo(.31,.53,0,0);c.fillStyle=blue;c.globalAlpha=alpha;c.fill()
    c.restore()
  }
  for(let i=0;i<(kind?3:4);i++){
    c.save();c.rotate(i*TAU/(kind?3:4)+r(-.07,.07))
    c.translate(0,-42+r(-.8,.8))
    c.strokeStyle=blue;c.lineWidth=r(.88,1.72)
    c.stroke(new Path2D('M-23 6Q-16 -1 -5 2Q6 6 15 -1M-11 1L-7 -5M0 3L7 -3'))
    blade(-16,2,-1.63,9,5,.9)
    blade(-15,1,1.14,11,6,.87)
    blade(-7,-4,-2.22,9,4,.75)
    blade(-2,3,.84,10,6,.71)
    blade(4,4,.41,14,5,.79)
    blade(13,0,-.47,11,5,.96)
    if(kind){
      blade(6,-2,-.88,15,4,.76)
      blade(7,-3,-1.51,12,5,.98)
      blade(6,-2,-2.38,11,4,.8)
      blade(-6,3,1.56,9,4,.7)
    }else{
      for(let j=0;j<5;j++)blade(6,-4,j*TAU/5+r(-.1,.09),r(5.1,7),6.5,r(.61,.94))
      c.fillStyle='#203957';c.beginPath();c.arc(6,-4,1.8,0,TAU);c.fill()
    }
    c.restore()
  }
  for(let i=0;i<8;i++){
    c.save();c.rotate(r(0,TAU));c.beginPath();c.moveTo(64,0)
    let u=64,v=0
    for(let j=0;j<7;j++){u-=r(.36,3.4);v+=r(-1.61,1.64);c.lineTo(u,v)}
    c.strokeStyle='#75442640';c.lineWidth=r(.47,1.01);c.stroke()
    c.restore()
  }
  c.restore()
  for(let i=0;i<1350;i++){
    c.fillStyle=i%3?'#6037111a':'#fff9eb6a'
    c.fillRect(r(0,w),r(0,h),r(.4,1.34),r(.31,1.1))
  }
}

const palette=[
  ['#d3a54d','#ad7f2d','#816019','#614516'],
  ['#b97433','#884618','#773718','#502b10'],
  ['#ca9442','#a1691e','#865623','#503216']
]
function teaWater(c,w,h,kind){
  const r=rng(53181+kind),col=palette[kind]
  const g=c.createRadialGradient(47,34,3,40,40,39)
  g.addColorStop(0,col[0]);g.addColorStop(.74,col[1]);g.addColorStop(.91,col[2]);g.addColorStop(1,col[0])
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.save();c.translate(40,40)
  c.fillStyle=col[3];c.globalAlpha=.29
  for(let i=0;i<22;i++){
    c.save();c.rotate(r(0,TAU));c.translate(r(2,34),0);c.rotate(r(-.96,1.34))
    c.beginPath();c.moveTo(0,-4);c.bezierCurveTo(-3,-1,-2,5,.8,7)
    c.quadraticCurveTo(2,3,0,-4);c.fill();c.restore()
  }
  c.globalAlpha=.21;c.fillStyle='#fff9df'
  c.fill(new Path2D('M-36 -9Q-33 -26 -14 -30L-3 -24L-20 -9ZM-18 -7L-2 -23L10 -16L-7 -5Z'))
  for(let i=0;i<17;i++){
    c.save();c.rotate(r(0,TAU))
    c.beginPath();c.arc(0,0,r(33,38),0,r(.052,.47))
    c.strokeStyle=i%3?'#fff4cf':'#683d20';c.lineWidth=r(.36,1.65);c.stroke();c.restore()
  }
  c.restore()
}

for(let i=0;i<2;i++)addCard('cq5/tea/glaze'+i,128,128,(c,w,h)=>porcelain(c,w,h,i))
for(let i=0;i<3;i++)addCard('cq5/tea/brew'+i,80,80,(c,w,h)=>teaWater(c,w,h,i))

// Project the print onto the actual turned profile instead of laying a flat
// decal above the vessel. The innermost ring can close to a single point.
export function painted(q,signs,name,profile,n,base,angle=0){
  const rect=signs?.cards?.get('cq5/tea/'+name)
  const material=rect?M.sticker:M.plain
  const c=cos(angle),s=sin(angle),diameter=profile[0][1]*2
  let last
  for(const [h,r,light=1] of profile){
    const ring=[]
    for(let i=0;i<n;i++){
      const a=i*TAU/n,x=r*cos(a),z=r*sin(a)
      ring.push({point:q.at(x,h,z),u:.5+(x*c+z*s)/diameter,v:.5+(z*c-x*s)/diameter,light})
    }
    if(last)for(let i=0;i<n;i++){
      const j=(i+1)%n,p=[last[i],last[j],ring[j],ring[i]]
      const a=p[0].point,b=p[2].point
      const cell=q.w.cell((a[0]+b[0])*.5,(a[2]+b[2])*.5),start=cell.n
      q.w.emit(...p.map(t=>t.point),material,rect?0xffffff:base,p.map(t=>t.light),rect)
      if(rect)for(let k=0;k<4;k++){
        const offset=start+stride*k
        cell.buffer[offset+6]=rect[0]+rect[2]*p[k].u
        cell.buffer[offset+7]=rect[1]+rect[3]*p[k].v
      }
    }
    last=ring
  }
}

// The pale longitudinal stripes on a sunflower husk follow its ridge and
// narrow towards its point. One small drawing serves both sides of each seed.
addCard('cq5/tea/husk',36,76,(c,w,h)=>{
  const r=rng(3156)
  const colours=['#8e785d','#36302c','#5e4d3e','#2e2824','#766354']
  const g=c.createLinearGradient(0,0,w,0)
  colours.forEach((s,i)=>g.addColorStop(i*.25,s))
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<25;i++){
    const x=r(1,35)
    c.beginPath();c.moveTo(17+r(-5,6),75)
    c.bezierCurveTo(x,57,x+r(-3,3),22,12+x*.35,-2)
    c.lineWidth=r(.28,1.32)
    c.strokeStyle=i%4?'#17140e64':'#d8ccb490';c.stroke()
  }
  c.strokeStyle='#e8dbc3';c.lineWidth=2
  c.stroke(new Path2D('M18 76Q2 49 10 1M15 76Q29 62 29 31'))
  c.fillStyle='#b1966c';c.fillRect(9,0,16,5)
})

export function sunflower(f,signs,l,w,h,shade){
  const uv=signs?.cards?.get('cq5/tea/husk')
  const local=[[0,.0005,-l],[-w,0,.001],[-.71*w,.0007,l*.73],
    [0,.00042,l*.91],[.67*w,.001,l*.79],[w,0,.001],[w*.16,h,.001]]
  const pts=local.map(p=>f.at(...p))
  for(const idx of [[0,6,2,1],[0,5,4,6],[6,4,3,2]]){
    const p=idx.map(i=>pts[i])
    const cell=f.w.cell((p[0][0]+p[2][0])*.5,(p[0][2]+p[2][2])*.5)
    const start=cell.n
    f.w.emit(...p,uv?M.sticker:M.plain,uv?0xffffff:0x473931,idx.map(i=>shade*(i===6?1.14:.88)),uv)
    if(!uv)continue
    for(let j=0;j<4;j++){
      const offset=start+j*stride,p=local[idx[j]]
      cell.buffer[offset+6]=uv[0]+uv[2]*(.5+p[0]/(2*w))
      cell.buffer[offset+7]=uv[1]+uv[3]*(.5+p[2]/(2*l))
    }
  }
}
