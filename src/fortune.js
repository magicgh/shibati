import { M, PI, sin, cos, rng } from './math.js'
import { scuff } from './signWear.js'
import { lettering } from './handwriting.js'

// The square hangs by a corner. Turn the whole brush impression another
// half turn in the plane of the paper for 倒福. Its handedness is preserved.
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
    ctx.save()
    ctx.translate(w*.499,h*.51)
    ctx.rotate(PI*1.25+r(-.024,.016))
    ctx.fillStyle=gilded?'#f7cd69':'#251917'
    lettering(ctx,'福','paint',251,249,.005,'paint',1641+index)
    ctx.restore()
    // Fibres show through the old ink at the crease. Avoid clipping strokes.
    ctx.fillStyle='#35130c1a';ctx.fillRect(149,0,2,h)
    ctx.fillStyle='#fff5b42a';ctx.fillRect(151,0,1,h)
    ctx.restore()
    scuff(ctx,w,h,41742+index,'paper',.83+.081*index)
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
