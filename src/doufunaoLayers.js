import { sin, cos, sqrt, TAU } from './math.js'

export function spot(ctx,x,y,rx,ry,a,color){
  ctx.fillStyle=color
  ctx.beginPath()
  ctx.ellipse(x,y,rx,ry,a,0,TAU)
  ctx.fill()
}

// The condiment pots are too deep for every visible piece to be a solid.
// Draw the chopped lower layers, then put three-dimensional garnish over them.
const red=['#5e130a','#421706','#913012','#401507','#bd4310']
const green=['#214520','#4d7928','#81a32c','#2f682a','#93b32e','#205120']
function morsel(ctx,x,y,size,angle,col){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size,size)
  ctx.beginPath()
  ctx.moveTo(-1,-.39);ctx.lineTo(.4,-.59);ctx.lineTo(.97,-.08)
  ctx.lineTo(.79,.67);ctx.lineTo(-.81,.36);ctx.closePath()
  ctx.fillStyle='#3219118c';ctx.fill()
  ctx.translate(.09,-.14)
  ctx.fillStyle=col;ctx.fill()
  ctx.beginPath();ctx.moveTo(-.9,-.47);ctx.lineTo(.37,-.61);ctx.lineTo(.58,-.33)
  ctx.lineTo(-.84,-.26);ctx.fillStyle='#fff3a347';ctx.fill()
  ctx.restore()
}

export function chopped(ctx,w,h,r,kind){
  const onion=kind==='onion',palette=onion?green:kind==='garlic'?
    ['#e7d294','#a97531','#d7b870','#b68943','#ebcb82']:['#6a4322','#8d6840','#64401d','#91742f','#70411a']
  ctx.translate(w/2,h/2)
  ctx.fillStyle=onion?'#183c15':kind==='garlic'?'#986025':'#4f3118'
  ctx.fillRect(-117,-117,234,234)
  for(let i=0;i<1150;i++){
    const angle=i*2.39996,d=112*sqrt(i/1150),x=d*cos(angle)+r(-3,3),y=d*sin(angle)+r(-3,3)
    const size=r(2.3,7.6),a=r(-3,3),col=palette[i%palette.length]
    if(onion&&i%4===1){
      spot(ctx,x,y,size,size*.68,a,col)
      spot(ctx,x,y,size*.723,size*.43,a,'#193c13')
      spot(ctx,x-size*.41,y-size*.3,size*.382,size*.112,a,'#cfdb8a83')
    }else morsel(ctx,x,y,size,a,col)
  }
  const shadow=ctx.createRadialGradient(0,0,58,0,0,115)
  shadow.addColorStop(0,'#301a0900');shadow.addColorStop(1,'#2514007c')
  ctx.fillStyle=shadow;ctx.fillRect(-116,-116,232,232)
}

function stream(ctx,x,y,a,span,color){
  ctx.save()
  ctx.translate(x,y);ctx.rotate(a);ctx.scale(span,span)
  ctx.beginPath();ctx.moveTo(-1,.1)
  ctx.bezierCurveTo(-.61,-.22,-.56,.08,-.18,-.21)
  ctx.bezierCurveTo(.07,-.45,.55,-.52,.65,-.27)
  ctx.bezierCurveTo(1.02,-.21,.72,.61,.51,.51)
  ctx.bezierCurveTo(.07,.62,-.86,.59,-1,.1)
  ctx.fillStyle=color;ctx.fill();ctx.restore()
}

// Thin, folded curd changes colour at the broken edge and where it has
// taken up the oil. No text or external texture is used for the liquid.
export function curdSkin(ctx,w,h,r,kind){
  const dressed=kind==='dressed',whey=kind==='whey'
  ctx.translate(w/2,h/2)
  const col=dressed?['#922c0d','#dda74b','#f6eed6','#fff5e4','#edc480']:
    whey?['#ddd284','#dcca72','#cab35a','#c5aa45','#8a7c36']:
    ['#f9f4d9','#f9f0cd','#f5edc5','#ede1ae','#c6ae56']
  const field=ctx.createRadialGradient(0,0,2,0,0,116)
  col.forEach((c,i)=>field.addColorStop([0,.31,.61,.84,1][i],c))
  ctx.fillStyle=field;ctx.fillRect(-118,-118,236,236)
  if(dressed){
    for(let i=0;i<102;i++){
      const a=r(0,TAU),d=i%3?r(11,53):r(73,118)
      stream(ctx,cos(a)*d,sin(a)*d,a+1.23,r(3,32),i%4?'#bd490a2d':'#e5971675')
    }
    for(let i=0;i<270;i++){
      const a=r(0,TAU),d=41*sqrt(r())
      morsel(ctx,cos(a)*d,sin(a)*d,r(.7,4.6),a,red[i%5])
    }
    for(let i=0;i<92;i++){
      const t=r(0,TAU),d=73*sqrt(r())
      morsel(ctx,cos(t)*d,sin(t)*d,r(1.8,5.8),r(-3,3),green[i%6])
    }
  }else{
    for(let i=0;i<95;i++){
      const t=r(0,TAU),d=r(5,106)
      stream(ctx,cos(t)*d,sin(t)*d,t+1.7,r(4,22),i%3?'#f4f4d11c':'#bb933914')
    }
  }
  for(let i=0;i<320;i++){
    const t=r(0,TAU),a=t+r(-.73,.79),d=dressed?r(7,104):r(43,111)
    const x=d*cos(t),y=d*sin(t),q=r(.21,.97)**3*r(1.14,3.7)
    spot(ctx,x,y,q*1.72,q,a,dressed?'#bf570c7a':'#a8823d51')
    spot(ctx,x-.38,y-.52,q*1.48,q*.9,a,dressed?'#ffa43c9e':'#fff3cf8a')
    spot(ctx,x-.93,y-1,q*.62,q*.34,a,'#ffffed9f')
  }
  if(!dressed){
    for(let i=0;i<42;i++){
      const a=r(0,TAU),d=r(51,109)
      ctx.strokeStyle=i%3?'#fffdf366':'#b7945526';ctx.lineWidth=r(.42,1.8)
      ctx.beginPath();ctx.arc(0,0,d,a,a+r(.077,.324));ctx.stroke()
    }
  }
}

export function pulledChicken(ctx,r){
  ctx.fillStyle='#8b6334';ctx.fillRect(-4,-4,234,234)
  ctx.translate(113,113)
  const colors=['#dabd83','#efe1b6','#d19658','#e5cf99','#ceaf78','#e2bb75']
  for(let i=0;i<363;i++){
    const a=TAU*r(),radius=113*sqrt(r())
    const w=r(1.7,6.7),l=r(11,39)
    ctx.save()
    ctx.translate(radius*cos(a),radius*sin(a))
    ctx.rotate(r(-1.18,.94))
    ctx.beginPath()
    ctx.moveTo(-l,r(-8,5))
    ctx.bezierCurveTo(-l*.37,r(-9,12),l*.32,r(-12,7),l,r(-8,9))
    ctx.lineWidth=w+2;ctx.strokeStyle='#5739159f';ctx.stroke()
    ctx.lineWidth=w;ctx.strokeStyle=colors[i%6];ctx.stroke()
    ctx.lineWidth=.9;ctx.strokeStyle='#fff7d495';ctx.stroke()
    ctx.restore()
  }
}
