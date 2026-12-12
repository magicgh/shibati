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
    jot(g,lines[0],18,7,w-34,h*.61,pigment,style,seed+424,.005,style)
    jot(g,lines[1],w*.26,h*.647,w*.691,h*.279,'#302e28','pen',seed+76,.0028,'pen')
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
  visit:['上门理发','请先说一声','#4d3523','#d1b991','pen'],
  trousers:['来料加工','代客缝补','#243d54','#c5b990','pen'],
  tuner:['收旧货','收音机也收','#912f1a','#cfb17e','paint'],
  press:['熨衣织补','当天可取','#2b3f51','#d8d1b3','pen'],
  lever:['换电池','修电子表','#63332b','#dbcca7','pen'],
  distance:['长途市话','零钱自备','#922820','#d5c29a','paint'],
  rain:['雨具修补','雨衣雨伞','#283849','#dab788','pen'],
  cotton:['棉线手套','单卖也行','#7b261e','#dec49f','pen'],
  soles:['布鞋','另有鞋底','#243f53','#c6c3aa','paint'],
  cups:['搪瓷杯','大小都有','#462e1f','#ceba96','pen'],
  wicker:['竹器','竹篮竹筷','#86412c','#d7c49d','paint'],
  soap:['肥皂','零卖','#173e38','#e3cd98','pen'],
  garlic:['辣子','按口味加','#5f3521','#ceb988','pen'],
  deposit:['空瓶退钱','请拿到柜台','#4c3628','#c8b78c','pen'],
  oil:['现磨香油','自带瓶子','#71431e','#dfce9b','brush'],
  wine:['高粱酒','零打也卖','#952f1d','#e1cca1','paint'],
  drink:['冰汽水','喝了还瓶','#193751','#ced1ba','pen'],
  cooler:['有冰糕','敲窗就行','#91251b','#ddd0a3','pen'],
  pickles:['洗澡泡菜','家里泡的','#313942','#c8b786','brush']
}

export function shopSlip(f,x,y,z,notice,width,seed){
  const [title,note,pen,paper,style]=notices[notice],w=width,h=w*.493
  const tape=rng(seed*4387),lean=.037*sin(seed*27)+.011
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
    const u=tape(.286,.404)*side,width=tape(.049,.086),base=tape(.383,.458)
    quad(u-width,tape(.56,.61),u+width,base,-.0012,M.cloth,side<0?0xc4ab75:0xcdb782)
    quad(u-width,base,u+width-.003,base-.018,-.0018,M.plain,0xb59b6e)
  }
}
