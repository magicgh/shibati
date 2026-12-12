// Longitudinal splits open between the fibres. Brittle cross-cracks in the
// carbonised skin stop at those splits. The other end retains some old sapwood.
import { addCard, cardUV } from '../../inkAtlas.js'
import { M, sin, cos, PI, rng, clamp, mix } from '../../math.js'

const key='q6/charred/fibre', W=384, H=672
function paint(c){
  const r=rng(953417)
  function line(points,colour,width){
    c.strokeStyle=colour
    c.lineWidth=width
    c.beginPath()
    c.moveTo(...points[0])
    for(let j=1;j<points.length;j++) c.lineTo(...points[j])
    c.stroke()
  }
  for(let strip=0;strip<5;strip++){
    const width=strip===0?96:72
    const start=strip===0?0:24+72*strip
    c.save()
    c.translate(start,0)
    c.beginPath();c.rect(0,0,width,H);c.clip()
    c.fillStyle=['#775740','#856650','#92745a','#815943','#b19068'][strip]
    c.fillRect(0,0,width,H)
    const knots=Array.from({length:strip===3?2:1},(_,i)=>[r(13,width-14),r(77,295)+i*288,r(2.5,8)])
    const fibre=(x,y)=>{
      let shift=1.42*sin(y*.019+x*.056)+1.1*cos(y*.0083+x*.11)
      for(const [u,v,w] of knots){
        const dx=x-u,dy=y-v
        shift+=w*dx/Math.sqrt(dx*dx+1)*Math.exp(-.031*dx*dx/w-.0045*dy*dy/w)
      }
      return x+shift
    }
    // Growth lines bend and divide around a knot. Exposed fibres fade unevenly.
    for(let i=0;i<180;i++){
      let x=r(-5,width+6),y=r(-103,594)
      const n=Math.ceil(r(5,72)),p=[]
      for(let j=0;j<n;j++,y+=11){
        x+=r(-.37,.37)
        p.push([fibre(x,y),y])
      }
      line(p,r()<.63?'#2619112f':'#ffdd992a',r(.28,1.65))
    }
    for(const [u,v,w] of knots){
      for(let k=0;k<6;k++){
        const ray=w*(.28+k*.234)
        c.beginPath();c.ellipse(u,v,ray,ray*2.17,.07,0,PI*2)
        c.strokeStyle=k%2?'#44251494':'#e3b57581'
        c.lineWidth=r(.4,1.3);c.stroke()
        if(!k){c.fillStyle='#482b1c';c.fill()}
      }
    }
    if(strip<3){
      // Build a connected front of smoke staining. Scallops in the char follow
      // the ends of adjacent earlywood bands, off-centre on each plank.
      const edge=x=>[625,402,196][strip]+63*sin(.047*x+strip)+23*cos(.17*x)+18*sin(.53*x)
      for(let layer=0;layer<10;layer++){
        c.beginPath();c.moveTo(0,0);c.lineTo(width,0)
        for(let x=width;x>=0;x--)c.lineTo(x,edge(x)+r(-11,12)+100-25*layer)
        c.closePath();c.fillStyle='#241f1a' + (layer<3?'26':'39');c.fill()
      }
      let x=0
      while(x<width){
        const end=x+r(3.2,13),length=edge(x)-r(12,136)
        const path=(x,y)=>fibre(x,y)+.82*sin(.53*x+.21*y)+.5*sin(.62*y+x)
        const points=[]
        for(let y=0;y<length;y+=3)points.push([path(x,y),y])
        if(points.length>1){
          line(points,'#af9d7b55',r(1.45,3.6))
          line(points.map(([u,v])=>[u+.6,v]),'#130e0bcc',r(.48,1.85))
        }
        for(let y=r(1,18);y<length;y+=r(7,37)){
          const dy=r(-6,6),q=[]
          for(let j=0;j<=5;j++){
            const t=j/5,b=y+t*dy+r(-1.2,1.2)
            q.push([mix(path(x,b),path(end,b),t),b])
          }
          c.fillStyle=r()<.69?'#b6a89823':'#21190e4c'
          const span=r(4,30)
          c.beginPath()
          for(const [x,y] of q)c.lineTo(x,y)
          for(let k=q.length-1;k>=0;k--)c.lineTo(q[k][0]+r(-1,1),q[k][1]+span*r(.51,1.05))
          c.closePath();c.fill()
          line(q,'#c1b4a969',r(1.2,3.6))
          line(q.map(([a,b])=>[a,b-.64]),'#100d0bcc',r(.54,1.48))
        }
        x=end
      }
      // Silvered splinters and flakes collect in small islands along the
      // transition to intact wood. Some angular cracks continue into it.
      for(let k=0;k<15;k++){
        const u=r(1,width-3),v=r(0,edge(u)),tone=r()<.32?'#cab0894b':'#afa89b58'
        for(let j=0;j<32;j++){
          const x=u+r(-3,4),y=v+r(-16,28)
          line([[x,y],[x+r(-2,2),y+r(1,16)]],r()<.64?tone:'#24171172',r(.4,1.26))
        }
      }
    }
    for(let i=0;i<480;i++){
      const x=r(0,width),y=r(0,H),d=r(.8,24)
      line([[x,y],[x+r(-.8,.8),y+d]],r()<.475?'#f1d8a72c':'#1b161538',r(.4,1.5))
    }
    for(let i=0;i<3000;i++){
      c.fillStyle=r()<.5?'#e4caa126':'#1e130c39'
      c.fillRect(r(0,width),r(0,H),r(.2,1.7),r(.4,2.7))
    }
    c.restore()
  }
}
const card={key,w:1,h:1,kind:'vector',label:'木纹',widthPx:W,heightPx:H,paint,bg:0x684d3a,fg:0x302822}
addCard(key,W,H,paint)

export function fibres(world){
  let uv=cardUV(world.printed,key)
  if(!world.printed){
    let id=world.labels.indexOf(card)
    if(id<0) id=world.labels.push(card)-1
    uv=[id,0,1,1]
  }
  return (strip,flip=false,bottom=.01,top=.99)=>{
    const start=strip===0?0:24+72*strip,width=strip===0?96:72
    const [u,v,w,h]=uv
    return [u+(start+(flip?width-3:3))/W*w,v+clamp(bottom)*h,
      (flip?-1:1)*(width-6)/W*w,(clamp(top)-clamp(bottom))*h]
  }
}

// Rails run their grain along the span. Ends butt into posts or have an
// exposed end face. Their front plane is z and the joint runs into the wall.
export function beam(f,l,r,y,z,h,d,col){
  const b=y-h*.5,t=y+h*.5,k=z+d
  const uv=[b*.81,l*.81,h*.81,(r-l)*.81]
  f.face([l,b,z],[l,t,z],[r,t,z],[r,b,z],M.wood,col,[.8,1,.98,.85],uv)
  f.face([l,b,z],[l,b,k],[r,b,k],[r,b,z],M.wood,col,.68,uv)
  f.face([l,t,z],[l,t,k],[r,t,k],[r,t,z],M.wood,col,1,uv)
  for(const x of [l,r])f.face([x,b,z],[x,b,k],[x,t,k],[x,t,z],M.wood,col,.78)
}

export function nail(f,x,y,z,bright=false){
  const col=bright?0xb29167:0x62513e
  f.panel(x,y-.003,z-.0018,.018,.019,M.wood,0x362318,.82)
  f.bar([x,y,z],[x,y,z-.005],.0065,M.metal,col,5,.0074,1)
}

// Narrow planks on a dark continuous backing. Individual edges stand proud,
// shrink and twist by millimetres, with small end checks at old cut ends.
export function planks(f,l,r,b,t,z,count,random,finish){
  f.panel((l+r)/2,(b+t)/2,z+.038,r-l,t-b,M.wood,0x352619,.68)
  const w=(r-l)/count
  let left=l,lean=0
  for(let i=0;i<count;i++){
    const edge=i===count-1?r:l+(i+1)*w+random(-.081,.081)*w
    const x=left+.002,j=edge-.002,y=b+random(.001,.009)
    const p=z+random(-.004,.007),q=p+random(-.003,.003)
    const [material,c,uv,shade]=finish(i,x,j)
    const rightLean=i===count-1?0:random(-.011,.011)
    f.face([x,y,p],[j,y+.002,q],[j+rightLean,t,q-.002],[x+lean,t,p+.002],material,c,shade,uv)
    f.w.detail(1,()=>{
      for(const [u,k,warp,dx] of [[x,p,.002,lean],[j,q,-.002,rightLean]])
        f.face([u,y,k],[u,y,z+.04],[u+dx,t,z+.04],[u+dx,t,k+warp],M.wood,0x483522,.79)
    })
    f.w.detail(2,()=>{
      const u=random(x+.024,j-.024),h=Math.min(random(.047,.319),(t-b)*.73)
      const a=Math.min(p,q)-.002
      f.face([u-.003,y,a],[u+.005,y,a],[u+.004,y+h*.41,a],[u+.008,y+h,a],M.plain,0x2e231d)
      if(random()<.37){
        const d=random(.039,.119),u=x+.006
        f.face([u-.006,y,p-.003],[u+.01,y,p-.003],[u+.004,y+d*.34,p-.003],
          [u,y+d,p-.003],M.wood,0xc79862,.84)
      }
      for(const h of [b+.067,t-.058]){
        const a=mix(x,j,random(.28,.69))
        f.panel(a,h+random(-.008,.008),mix(p,q,(a-x)/(j-x))-.0025,.012,.013,M.plain,0x30241d)
      }
    })
    left=edge;lean=rightLean
  }
}
