import { M, PI, sin, cos, rng } from './math.js'
import { lettering } from './handwriting.js'

// A cut square hung by one corner. Counter-rotate only the writing so the
// whole brush impression stays upright when seen from the outer threshold.
const papers=['#941e12','#9e2416','#b83021'].map((bg,index)=>({
  kind:'vector',label:'福',key:'new-year/paper-'+index,w:1,h:1,widthPx:304,heightPx:304,
  bg:0x992513,paint(ctx,w,h){
    const r=rng(75208+index)
    ctx.save()
    const wash=ctx.createLinearGradient(64,0,196,h)
    wash.addColorStop(0,bg);wash.addColorStop(.39,index===1?'#b33624':'#b62315')
    wash.addColorStop(1,index===1?'#882013':'#a81e16')
    ctx.fillStyle=wash
    ctx.fillRect(0,0,w,h)
    const gilded=index!==1
    if(gilded){
      ctx.strokeStyle='#d9a145'
      ctx.lineWidth=2
      ctx.strokeRect(9,9,w-18,h-18)
      for(let i=0;i<4;i++){
        ctx.rotate(PI/2)
        ctx.translate(0,-h)
        ctx.strokeRect(17,17,27,27)
        ctx.beginPath();ctx.moveTo(17,65);ctx.lineTo(17,52);ctx.lineTo(33,52);ctx.lineTo(33,29)
        ctx.lineTo(52,29);ctx.lineTo(52,17);ctx.lineTo(64,17);ctx.stroke()
      }
    }
    for(let i=0;i<1320;i++){
      ctx.fillStyle=i%3?'#ffd28718':'#32140521'
      ctx.fillRect(r(0,w),r(0,h),r(.3,3),r(.4,1.73))
    }
    ctx.save()
    ctx.translate(w*.499,h*.51)
    ctx.rotate(PI*.25+r(-.024,.016))
    ctx.fillStyle=gilded?'#f7cd69':'#251917'
    if(!lettering(ctx,'福','paint',258,255,.006)){
      ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.font='bold 210px KaiTi,"Noto Serif CJK SC",serif'
      ctx.fillText('福',0,3)
    }
    ctx.restore()
    // Fibres show through the old ink at the crease. Avoid clipping strokes.
    for(let i=0;i<500;i++){
      const x=r(6,w-6),y=r(2,h-4)
      ctx.fillStyle=i%2?'#701e1336':'#f9da8422'
      ctx.fillRect(x,y,r(.34,2.01),r(.28,1.42))
    }
    ctx.fillStyle='#35130c1a';ctx.fillRect(149,0,2,h)
    ctx.fillStyle='#fff5b42a';ctx.fillRect(151,0,1,h)
    ctx.restore()
  }
}))

export function blessing(f,x,y,z,size,index=0){
  const p=f.child(x,y,z)
  const seed=(Math.abs(Math.round(p.x*413+p.z*1163))+1149)>>>0
  const r=rng(seed),tile=papers[index]
  let id=f.w.labels.indexOf(tile)
  if(id<0)id=f.w.labels.push(tile)-1
  const angle=PI*.25+r(-.055,.046),u=cos(angle)*size/Math.SQRT2,v=sin(angle)*size/Math.SQRT2
  const point=(s,t)=>[s*u-t*v,s*v+t*u,-.0011-.006*Math.pow(Math.max(0,-s-t),7)]
  const n=4
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const s=i/n-.5,t=j/n-.5,d=1/n
    p.face(point(s,t),point(s+d,t),point(s+d,t+d),point(s,t+d),M.sticker,
      0xffffff,[.903,.933,.96,.961],[id+.002+.996*i/n,.002+.996*j/n,.996/n,.996/n])
  }
  // A single short translucent-looking old strip catches the top on the wood.
  if(index===1||r()<.46){
    const [a,b]=point(.483,.479)
    p.face([a-.032,b-.009,-.002],[a+.034,b-.012,-.002],[a+.036,b+.008,-.002],
      [a-.031,b+.012,-.002],M.cloth,0xbe9260,.82)
  }
}
