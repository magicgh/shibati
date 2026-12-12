import { rng, sin, cos, TAU } from '../../math.js'
import { jot } from '../../handwriting.js'

// Place a tiny chip a fraction of a millimetre above an upright bar's
// facets, which begin at world -z even when the local frame turns.
export function fleck(g,angle,height,radius,n){
  const step=TAU/n,t=(angle-g.a+TAU/4)/step
  const r=radius*cos(step/2)/cos((t-Math.floor(t)-.5)*step)+.00065
  return [r*cos(angle),height,r*sin(angle)]
}

// Pigment on twelve uneven fir boards. Repairs interrupt the direction of
// abrasion. Short, paired strokes leave light ridges along the dark checks.
function chip(ctx,r,x,y,w,h,color){
  ctx.beginPath()
  for(let i=0;i<9;i++) {
    const a=TAU*i/9, d=r(.45,1.37)
    ctx.lineTo(x+cos(a)*w*d,y+sin(a)*h*d)
  }
  ctx.closePath()
  ctx.fillStyle=color
  ctx.fill()
}
function boards(ctx,W,H){
  const r=rng(136178)
  ctx.fillStyle='#2b211a'
  ctx.fillRect(0,0,W,H)
  const shades=['#714e38','#714532','#6e4934','#72503b','#79513c','#75503d','#654535','#81563c','#71513d','#795740','#785740','#6a5037']
  for(let i=0;i<12;i++){
    const x=W*i/12,p=W/12
    ctx.fillStyle=shades[i]
    ctx.fillRect(x+1,0,p-1.41,H)
    ctx.fillStyle='#d6a26773'
    ctx.fillRect(x+.8,0,r(.52,1.83),H)
    ctx.fillStyle='#331f1ab2'
    ctx.fillRect(x+p-1.72,0,r(.62,1.51),H)
    for(let j=0;j<187;j++) {
      const a=x+r(.71,p),b=r(-131,H),l=r(4,196)
      ctx.beginPath()
      ctx.moveTo(a,b)
      ctx.quadraticCurveTo(a+r(-1.8,2.1),b+l*.65,a+r(-.5,.77),b+l)
      ctx.lineWidth=r(.32,1.42)
      ctx.strokeStyle=j%3?'#31170737':'#e4bd832a'
      ctx.stroke()
    }
    for(let j=0;j<4;j++){
      const a=x+r(1,p-1),h=r(11,129),b=j<2?H-h:r(20,H-8)
      chip(ctx,r,a,b,1.6,h/2,'#4829188f')
      chip(ctx,r,a-.91,b,.85,h*.3,'#ae875b9a')
    }
    const a=x+r(6,p-5),b=r(18,H-28)
    for(let j=0;j<6;j++) {
      ctx.beginPath()
      ctx.ellipse(a,b,1.8+.62*j,3+2.3*j,.051,0,TAU)
      ctx.strokeStyle=j%2?'#a579526b':'#27150982'
      ctx.stroke()
    }
    for(let j=0;j<64;j++){
      const y=r(0,H)
      chip(ctx,r,x+r(1,p-2),y,r(.42,1.19),r(.32,3.74),j%2?'#deb0775c':'#2e171271')
    }
  }
  const wash=ctx.createLinearGradient(0,0,0,H)
  wash.addColorStop(0,'#190f08a1')
  wash.addColorStop(.26,'#37221310')
  wash.addColorStop(.58,'#b990620c')
  wash.addColorStop(.89,'#241a11a2')
  wash.addColorStop(1,'#312617dc')
  ctx.fillStyle=wash
  ctx.fillRect(0,0,W,H)
  for(let j=0;j<23;j++) {
    const a=r(0,W),b=j<7?r(317,H):j<14?r(0,114):r(80,329)
    for(let k=0;k<39;k++) {
      const x=a+r(-14,14),y=b+r(-21,16)
      chip(ctx,r,x,y,r(.5,2.6),r(.44,4.2),j%3?'#c09c6c4e':'#2f1c1090')
    }
  }
}

// Wide and narrow strips cross alternately. Each warp is a little different
// along its length so the four corners do not read as four identical tiles.
function cane(ctx,W,H){
  const r=rng(55417)
  const turn=(i,j,horizontal)=>{
    const x=i*9+.73*sin(j*.271),y=j*8+.36*cos(i*.4)
    ctx.save()
    ctx.translate(x,y)
    if(!horizontal)ctx.rotate(TAU/4)
    const a=r(2.01,2.81),v=horizontal?4.87:4.41
    ctx.fillStyle='#442a14'
    ctx.fillRect(-v,-a-.39,2*v,2*a+1.31)
    ctx.fillStyle=['#aa854c','#b39661','#a57847','#bea16b','#ae874f'][Math.floor(r(0,5))]
    ctx.fillRect(-v,-a,2*v,2*a)
    ctx.fillStyle='#ffde977b'
    ctx.fillRect(-v,-a+.61,2*v,.73)
    ctx.fillStyle='#37231470'
    ctx.fillRect(-v,a-.53,2*v,1.05)
    ctx.fillRect(-v,-a,1.17,2*a)
    ctx.restore()
  }
  ctx.fillStyle='#31251a'
  ctx.fillRect(0,0,W,H)
  for(const top of [false,true])for(let i=0;i<W/9+1;i++)for(let j=0;j<H/8+1;j++)
    turn(i,j,top===!!((i+j)%2))
  for(let i=0;i<1054;i++)chip(ctx,r,r(0,W),r(0,H),r(.22,1.2),r(.51,2),i%2?'#311d125d':'#ffe5a949')
  const glow=ctx.createRadialGradient(99,91,33,94,94,136)
  glow.addColorStop(0,'#dfc28922')
  glow.addColorStop(1,'#2316069c')
  ctx.fillStyle=glow
  ctx.fillRect(0,0,W,H)
}
function porcelain(ctx,W,H){
  const r=rng(4126)
  ctx.fillStyle='#274760'
  ctx.fillRect(0,0,W,H)
  ctx.strokeStyle='#cbcbb3'
  ctx.lineWidth=2.2
  ctx.strokeRect(6,6,W-12,H-12)
  ctx.beginPath()
  ctx.moveTo(7,49)
  ctx.lineTo(W-7,49)
  ctx.stroke()
  ctx.fillStyle='#e7e3cb'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  const font=' "Noto Sans CJK SC","Microsoft YaHei",sans-serif'
  ctx.font='bold 29px'+font
  for(const [j,ch] of [...'月台坝'].entries())ctx.fillText(ch,W/2+(j-1)*38,26,32)
  ctx.font='bold 59px Arial,sans-serif'
  ctx.fillText('44',80,88,76)
  ctx.font='bold 29px'+font
  ctx.fillText('附',134,92)
  ctx.font='bold 44px Arial,sans-serif'
  ctx.fillText('1',164,90)
  for(let i=0;i<52;i++){
    const x=r(0,W),y=i%3?i%2?0:H:r(0,H)
    for(let j=0;j<7;j++)
      chip(ctx,r,x+r(-5,4),y+r(-6,6),r(.34,2.5),r(.53,2.9),j%3?'#76523b91':'#3e231779')
  }
  for(const x of [16,W-16]){
    chip(ctx,r,x,H/2,6,7,'#724126')
    ctx.fillStyle='#7d4a2f9c'
    ctx.fillRect(x-1,H/2,2.5,23)
  }
  for(let i=0;i<671;i++)chip(ctx,r,r(0,W),r(0,H),r(.25,1.1),r(.26,1.1),i%3?'#1028334f':'#fce8bc55')
}
function watering(ctx,W,H){
  const r=rng(681)
  ctx.fillStyle='#d4c4a3'
  ctx.fillRect(0,0,W,H)
  for(let i=16;i<H;i+=32){
    ctx.fillStyle='#708d8966'
    ctx.fillRect(0,i,W,1.4)
  }
  for(let i=0;i<272;i++)chip(ctx,r,r(0,W),r(0,H),r(.27,1.9),r(.22,1.17),'#573b2633')
  jot(ctx,'记到浇花',11,28,W-22,46,'#233142','pen',933686,.008,'pen')
  ctx.beginPath()
  ctx.moveTo(81,81)
  ctx.quadraticCurveTo(119,80,189,83)
  ctx.strokeStyle='#773d34'
  ctx.lineWidth=1.1
  ctx.stroke()
}
function meter(ctx,W,H) {
  const r=rng(583)
  const font=' "Noto Sans CJK SC","Microsoft YaHei",sans-serif'
  ctx.fillStyle='#a7a18d'
  ctx.fillRect(0,0,W,H)
  ctx.fillStyle='#34342d'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.font='bold 19px'+font
  ctx.fillText('单相电度表',W/2,19)
  ctx.fillStyle='#343632'
  ctx.fillRect(17,37,W-34,39)
  ctx.font='bold 31px Arial,sans-serif'
  for(const [i,digit] of [...'038176'].entries()){
    ctx.fillStyle=i===5?'#792927':'#171b19'
    ctx.fillRect(21+i*26,39,24,34)
    ctx.fillStyle='#d1ccb1'
    ctx.fillText(digit,33+i*26,57)
  }
  ctx.fillStyle='#433d31'
  ctx.font='bold 14px'+font
  ctx.fillText('千瓦时',141,89)
  ctx.fillRect(24,91,65,9)
  ctx.fillStyle='#b1a592'
  ctx.fillRect(31,94,49,2)
  ctx.fillStyle='#745332'
  for(const x of [9,W-9])ctx.fillRect(x-3,14,6,6)
  const v=ctx.createLinearGradient(0,0,0,H)
  v.addColorStop(0,'#08181b80')
  v.addColorStop(.41,'#99c3c61c')
  v.addColorStop(.61,'#c2ccba1f')
  v.addColorStop(1,'#17150786')
  ctx.fillStyle=v
  ctx.fillRect(0,0,W,H)
  for(let i=0;i<240;i++)chip(ctx,r,r(0,W),r(0,H),r(.31,1.14),r(.33,1.78),i%3?'#5d341637':'#ffd69448')
}
const art={
  meter:['单相电度表',196,120,meter],
  fir:['旧门板',336,464,boards],
  back:['篾编靠背',196,188,cane],
  plate:['月台坝44附1',224,128,porcelain],
  slip:['记到浇花',208,104,watering]
}
export function dyes(f,kind){
  const [label,widthPx,heightPx,paint]=art[kind]
  const key='q6/courtyard/'+kind
  let id=f.w.labels.findIndex(c=>c.key===key)
  if(id<0)id=f.w.labels.push({key,label,kind:'vector',widthPx,heightPx,paint,w:widthPx,h:heightPx,bg:0x51463b,fg:0x1b2531})-1
  return (x=0,y=0,w=1,h=1)=>[id+.001+.998*x,.001+.998*y,.998*w,.998*h]
}
