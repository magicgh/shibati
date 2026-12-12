// Scraps stuck over the window bars. Each shop keeps its own cut of paper,
// writing implement, old fixing holes and tape discolouration.
import { jot } from './handwriting.js'
import { M, rng, sin, cos, TAU } from './math.js'

function cutPaper(lines,pigment,paper,seed,style,blue) {
  return (g,w,h)=>{
    const r=rng(seed)
    g.fillStyle=paper;g.fillRect(0,0,w,h)
    g.lineWidth=1.24
    for(let i=0;i<560;i++){
      g.fillStyle=r()<.7?'#75542418':'#fff6d930'
      g.fillRect(r(0,w),r(0,h),r(.4,2.6),r(.3,1.63))
    }
    if(blue){
      g.strokeStyle='#29667457'
      for(let i=25;i<h;i+=33){
        g.beginPath();g.moveTo(0,i);g.lineTo(w,i+2);g.stroke()
      }
      g.fillStyle='#b9372a77';g.fillRect(27,0,1.6,h)
    }
    jot(g,lines[0],18,7,w-34,h*.61,pigment,style,seed+424,.005)
    jot(g,lines[1],w*.26,h*.647,w*.691,h*.279,'#302e28','pen',seed+76,.0028)
    for(let i=0;i<3;i++){
      const x=r(w*.05,w*.81),y=r(h*.14,h*.97)
      g.strokeStyle='#7958302f'
      g.beginPath()
      for(let j=0;j<20;j++){
        const a=TAU*j/19
        g.lineTo(x+cos(a)*r(9,12),y+sin(a)*r(12,13))
      }
      g.stroke()
    }
    // A crease in the folded sheet, rubbed away in places.
    g.fillStyle='#6d55331c';g.fillRect(w*.53,0,1,h)
    g.fillStyle='#fffbe345';g.fillRect(w*.53+1,0,2,h)
  }
}

const notices={
  oil:['现磨香油','自带瓶子','#71431e','#dfce9b','brush'],
  wine:['高粱酒','零打也卖','#952f1d','#e1cca1','paint'],
  drink:['冰汽水','喝了还瓶','#193751','#ced1ba','pen'],
  cooler:['有冰糕','敲窗就行','#91251b','#ddd0a3','pen'],
  pickles:['洗澡泡菜','家里泡的','#313942','#c8b786','brush']
}

export function shopSlip(f,x,y,z,notice,width,seed){
  const [title,note,pen,paper,style]=notices[notice],w=width,h=w*.493
  const lean=.026*sin(seed*27)+.031
  const id=f.w.labels.push({key:'slip/'+notice,w,h,bg:0xe2d19d,kind:'vector',label:title,
    widthPx:318,heightPx:158,paint:cutPaper([title,note],pen,paper,seed,style,seed%2)})-1
  const p=(u,v,d=0)=>[x+u*w-v*h*lean,y+v*h+u*w*lean,z+d-(.5-v)*(.5-v)*.013]
  const quad=(l,t,r,b,d,m,c,uv,shade=1)=>f.face(p(l,b,d),p(r,b,d),p(r,t,d),p(l,t,d),m,c,shade,uv)
  // The upper edge is pressed to the lattice. The lower right corner curls.
  for(let i=0;i<4;i++){
    const b=i/4-.5,t=b+.25
    quad(-.5,t,.5,b,0,M.sign,0xffffff,[id+.002,.002+i*.249,.996,.249],[.925,.901,1,.97])
  }
  for(const side of [-1,1]){
    const u=.36*side
    quad(u-.09,.584,u+.083,.421,-.0012,M.cloth,side<0?0xc4ab75:0xcdb782)
    quad(u-.087,.421,u+.08,.399,-.0018,M.plain,0xb59b6e)
  }
}
