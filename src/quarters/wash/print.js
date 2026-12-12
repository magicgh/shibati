import { addCard, cardUV } from '../../inkAtlas.js'
import { jot } from '../../handwriting.js'
import { PI, rng } from '../../math.js'

// One board, the wrappers, and the small transfers on a domestic boiler.
const W=512,H=400
const cuts=[[5,5,502,174],[5,189,92,158],[105,189,92,158],[205,189,92,158],
  [305,189,202,158],[5,355,144,40],[305,355,202,40],[157,355,140,40]]
function paint(c){
  const r=rng(52937430)
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const path=(d,col,width=0)=>{
    const line=new Path2D(d)
    if(width){c.lineWidth=width;c.strokeStyle=col;c.stroke(line)}
    else{c.fillStyle=col;c.fill(line)}
  }
  const blossom=(x,y,size,col)=>{
    c.save();c.translate(x,y);c.rotate(-.7+x*.06);c.scale(size,size)
    for(let j=0;j<5;j++){
      c.rotate(PI*.4)
      path('M0 0Q-14 -12 -6 -17Q-1 -23 2 -18 Q18 -18 0 0',col)
      path('M1 -2 Q-4 -9 -1 -12','#ffe8b474',1.8)
    }
    c.fillStyle='#ecb062';c.beginPath();c.arc(0,0,4.1,0,PI*2);c.fill()
    c.restore()
  }
  const leaf=(x,y,angle)=>{
    c.save();c.translate(x,y);c.rotate(angle)
    path('M0 0Q1 -16 29 -15 Q20 6 0 0','#517860')
    path('M0 0L23 -11','#d9c889',1.1)
    c.restore()
  }
  for(const [i,[x,y,w,h]] of cuts.entries()){
    c.save();c.translate(x,y);c.beginPath();c.rect(-2,-2,w+4,h+4);c.clip()
    const bg=['#d2c8a9','#e7dcb4','#bccac2','#e6c39e','#cfceb7','#8d4435','#1e434b','#c7bea3'][i]
    rect(-2,-2,w+4,h+4,bg)
    if(i===0){
      for(let k=0;k<60;k++)rect(r(-154,280),r(0,h),r(82,360),r(.3,2),'#60381710')
      rect(0,0,w,9,'#89644427');rect(0,165,w,8,'#875f3728')
      jot(c,'洗头',16,19,239,130,'#8c241b','paint',826,.011,'paint')
      jot(c,'3',271,12,99,144,'#a9271b','paint',319,.013,'paint')
      jot(c,'元',381,56,97,93,'#822019','paint',117,.014,'paint')
      for(let j=0;j<92;j++){
        const a=r(-5,w),b=r(-3,h)
        const xx=j%2?a:j%4?w-r(0,8):r(-4,4)
        rect(xx,j%2?j%3?h-r(0,14):r(0,8):b,r(.5,10),r(.5,6),'#66422542')
      }
      for(let j=0;j<850;j++)rect(r(-2,w),r(-2,h),r(1,5),r(1,2.5),'#cab38c47')
    }else if(i<=3){
      const ink=['','#24504a','#294057','#842e24'][i]
      rect(0,0,w,8,ink);rect(0,11,w,2,ink)
      path('M-3 126 Q47 157 99 117L99 159L-3 159Z',ink)
      leaf(42,45,.3);leaf(37,49,2.7)
      blossom(43,37,1.04,i===3?'#bb3629':'#fcf1cb');blossom(63,47,.56,'#d68351')
      jot(c,['','茶花','乌丝','护发'][i],8,63,75,35,ink,'brush',42*i,.017,'brush')
      jot(c,['','洗发水','香波','护发素'][i],10,105,73,23,ink,'pen',15*i,.011)
      rect(18,146,58,1.3,'#f8e9c6')
    }else if(i===4){
      path('M7 142 Q78 140 159 19 M63 119 Q43 85 51 39 M120 73 Q146 91 187 65','#52795d',2.1)
      for(const row of [[65,113,3.72],[97,98,.4],[73,110,.45],[114,81,-1.44],[142,49,.18],[46,86,4.6],[139,76,1.5]])leaf(...row)
      blossom(77,72,1.5,'#b84d45');blossom(112,43,1.21,'#d57e68')
      blossom(47,35,.83,'#b44542');blossom(155,83,.95,'#ad4037')
    }else if(i===7){
      c.save();c.scale(1,.5)
      jot(c,'单相电度表',19,2,100,18,'#362e27','pen',333,.017)
      rect(14,23,112,27,'#211e19')
      for(let j=0;j<5;j++){
        const x=18+j*21
        rect(x,25,18,23,j===4?'#98392d':'#37342e')
        jot(c,'38264'[j],x+2,26,14,20,'#ddd4bb','pen',19+j,.027)
      }
      rect(17,56,106,2,'#6b6453')
      rect(19,65,32,2,'#796a5b')
      rect(88,65,32,2,'#796a5b')
      jot(c,'千瓦时',52,61,35,14,'#483b2c','pen',33,.011)
      c.restore()
    }else jot(c,i===5?'加热   保温':'电热水瓶',8,4,w-16,h-9,'#faedba','pen',71+i,.011)
    for(let k=0;k<w*h/25;k++)rect(r(0,w),r(0,h),r(.3,1.9),r(.4,1.7),k%2?'#f8efd533':'#3d241525')
    c.restore()
  }
}
const card={key:'q6/wash/flowers',kind:'vector',label:'洗头三元',bg:0x9c7657,fg:0x852f22,
  w:.82,h:.28,widthPx:W,heightPx:H,paint}
addCard(card.key,W,H,paint)
export function transfer(world){
  let origin=cardUV(world.printed,card.key)
  if(!origin){
    let i=world.labels.indexOf(card)
    if(i<0)i=world.labels.push(card)-1
    origin=[i+.001,.001,.998,.998]
  }
  const [u,v,du,dv]=origin
  return (id,p=0,q=1)=>{
    const [x,y,w,h]=cuts[id]
    return [u+(x+p*w)*du/W,v+(H-y-h)*dv/H,(q-p)*w*du/W,h*dv/H]
  }
}
