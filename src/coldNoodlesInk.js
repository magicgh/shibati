import { addCard, cardUV } from './inkAtlas.js'
import { jot } from './handwriting.js'
import { PI, TAU, cos, sin, rng } from './math.js'

// The flyleaf and vinegar and oil bottle labels share one small sheet. Jot uses
// contours from the local handwritten SVG fonts, including in English UI.
const key='cold-noodles:paper',widthPx=464,heightPx=206
function paint(ctx,w,h){
  const r=rng(33714)
  const paper=ctx.createLinearGradient(20,0,62,h)
  paper.addColorStop(0,'#bf965f')
  paper.addColorStop(.21,'#efd29d')
  paper.addColorStop(.59,'#eed89f')
  paper.addColorStop(1,'#c9a86e')
  ctx.fillStyle=paper
  ctx.fillRect(0,0,w,h)
  for(let i=0;i<1800;i++){
    ctx.fillStyle=i%2?'rgba(115,52,13,.09)':'rgba(251,235,198,.24)'
    ctx.fillRect(r(0,w),r(0,h),r(.6,4.2),r(.2,.99))
  }
  ctx.fillStyle='rgba(111,50,12,.16)'
  for(let j=0;j<26;j++){
    const x=j%3?r(275,321):r(-4,27),y=j%3?r(167,209):r(48,187)
    ctx.beginPath()
    ctx.ellipse(x,y,r(1,13),r(.8,5),r(-2,2),0,TAU)
    ctx.fill()
  }
  ctx.save()
  ctx.translate(5,10)
  ctx.rotate(-.051)
  jot(ctx,'凉面',3,13,305,151,'#9a2114','pen',238,.02)
  ctx.restore()
  for(let j=0;j<18;j++){
    ctx.fillStyle='rgba(255,252,198,.25)'
    ctx.fillRect(r(24,279),r(20,185),r(3,23),r(.7,1.6))
  }
  for(const [x,y,a] of [[12,49,.031],[149,0,PI/2+.047],[29,127,-.03]]){
    ctx.save()
    ctx.translate(x,y);ctx.rotate(a)
    ctx.fillStyle='rgba(99,48,22,.23)';ctx.fillRect(0,0,294,2)
    ctx.fillStyle='rgba(252,247,218,.32)';ctx.fillRect(1,2,290,1.4)
    ctx.restore()
  }
  // Red Baoning vinegar label, gold cartouche and the narrower shoulder
  // shield. Reuse the old paper rectangles without growing the sign atlas.
  ctx.save()
  ctx.translate(328,0)
  const text=(s,x,y,w,h,c)=>{
    ctx.save();ctx.font='bold 48px "Noto Serif CJK SC",serif'
    ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.translate(x,y);ctx.scale(w/Math.max(1,ctx.measureText(s).width),h/48)
    ctx.fillStyle=c;ctx.fillText(s,0,1);ctx.restore()
  }
  const gold=ctx.createLinearGradient(0,0,134,0)
  for(const [p,c] of [[0,'#8e592a'],[.28,'#c59449'],[.54,'#edc679'],[.84,'#b38443'],[1,'#967143']])gold.addColorStop(p,c)
  ctx.fillStyle='#ffeed6';ctx.fillRect(0,0,136,136)
  ctx.fillStyle='#b12811';ctx.fillRect(3,4,130,90)
  ctx.fillStyle=gold;ctx.fillRect(4,6,128,42)
  ctx.fillStyle='#a02211'
  ctx.beginPath();ctx.arc(68,14,7,0,TAU);ctx.fill()
  text('保',68,14,10,11,'#ffeabe')
  text('保宁醋',69,35,108,25,'#40170a')
  text('保宁醋',68,33,108,25,'#bb2010')
  text('四川阆中',68,54,52,10,'#ffdea4')
  ctx.fillStyle='#f7e7cd';ctx.fillRect(44,61,48,18)
  for(let i=0;i<20;i++){
    ctx.fillStyle='#301804';ctx.fillRect(46+2.19*i,62,r(.55,1.65),13)
  }
  for(let i=0;i<8;i++)for(const x of [7,96]){
    ctx.fillStyle='#4a190e';ctx.fillRect(x,57+i*3,r(23,32),1)
  }
  text('四川保宁醋有限公司',68,86,87,9,'#ffdec1')
  ctx.fillStyle=gold;ctx.fillRect(2,100,132,34)
  ctx.fillStyle='#bf2b13';ctx.fillRect(5,103,126,28)
  text('保宁',68,111,42,13,'#ffe3a3')
  text('粮食酿造',68,124,62,10,'#fff6d5')
  ctx.translate(0,136)
  ctx.fillStyle='#dfc08a';ctx.fillRect(0,0,136,69)
  ctx.strokeStyle='#83372a';ctx.lineWidth=1.23;ctx.strokeRect(5,5,124,56)
  jot(ctx,'香油',20,7,94,49,'#332215','pen',109,.01)
  ctx.fillStyle='rgba(112,42,9,.47)'
  for(let j=0;j<12;j++){
    const X=22+r(-13,11),Y=r(2,29)
    ctx.beginPath();ctx.ellipse(X,Y,r(1.3,5),r(.3,6),r(-2,2),0,TAU);ctx.fill()
  }
  ctx.restore()
}
const sheet={key,widthPx,heightPx,paint,w:.414,h:.235,label:'凉面',kind:'vector',bg:0xe0c38f,fg:0x8d1e19}
addCard(key,widthPx,heightPx,paint)

export function paperArt(world,signs){
  let area=cardUV(signs||world.printed,key)
  if(!area&&!signs){
    let id=world.labels.indexOf(sheet)
    if(id<0)id=world.labels.push(sheet)-1
    area=[id,0,1,1]
  }
  if(!area)return null
  return (index,u=0,v=0,w=1,h=1)=>{
    const [x,y,W,H]=[[5,5,316,196],[329,1,134,96],[329,98,134,37],[331,139,130,60]][index]
    return [area[0]+area[2]*(x+W*u)/widthPx,area[1]+area[3]*(1-(y+H-H*v)/heightPx),
      area[2]*W*w/widthPx,area[3]*H*h/heightPx]
  }
}

// The many strands below the loose top layer use a curved, oil-coloured
// underpainting. The top strands cast their own shaded edges in 3D.
export const strandSheet='cold-noodles:underlayer'
function tangle(){
  const r=rng(74691)
  const palette=['#dfac4b','#e0bd61','#d8b257','#dab357','#e6c66e','#e8c463']
  const lines=[]
  function stroke(path,col){
    const d=' d="'+path+'"'
    lines.push('<path stroke="#704319" stroke-width="4.7" opacity=".67"'+d+'/>',
      '<path stroke="'+col+'" stroke-width="3.4"'+d+'/>',
      '<path stroke="#fff1b7" opacity=".54" stroke-width=".83" transform="translate(-.4 -.7)"'+d+'/>')
  }
  // Close-packed strands at the bottom keep the floor of the tray hidden.
  for(let i=0;i<132;i++){
    const y=4*i-34+Math.round(r(-5,5))
    stroke('M-9 '+y+'q103 52 206 3t177 -9t129 19',palette[i%4])
  }
  for(let j=0;j<38;j++){
    const a=j*2.4,q=218*Math.sqrt((j+.5)/38)
    const cx=224+q*cos(a),cy=224+q*sin(a)
    const turn=r(0,TAU),length=r(49,118),width=r(19,47),t=r(-PI,PI)
    for(let k=0;k<7;k++){
      const pt=(x,y)=>Math.round(cx+x*cos(turn)-y*sin(turn))+' '+Math.round(cy+x*sin(turn)+y*cos(turn))
      const path=[]
      for(let i=0;i<=14;i++){
        const u=t+i*.447+.083*k
        const x=(length+2.9*k)*cos(u)+12*sin(u*2.4+a)+5*sin(u*4.7+turn+.74*k)+r(-2,2)
        const y=(width+3.7*k)*sin(u)+14*cos(u*2.11+t)+7*cos(u*3.2+.981*k)+r(-2,2)
        path.push([x,y])
      }
      let d='M'+pt(...path[0])
      for(let i=1;i<14;i++){
        const [x,y]=path[i], [u,v]=path[i+1]
        d+='Q'+pt(x,y)+' '+pt((x+u)*.5,(y+v)*.5)
      }
      stroke(d,palette[(j+k)%6])
    }
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="448" height="448"><rect width="448" height="448" fill="#ad7d33"/><g fill="none" stroke-linecap="round">'+lines.join('')+'</g></svg>'
}
addCard(strandSheet,448,448,tangle())
