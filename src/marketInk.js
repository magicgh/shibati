import { M, TAU, cos, sin, rng, tint } from './math.js'
import { jot } from './handwriting.js'

// Handwritten stock slips, a bread bag pinned to the rail, the breakfast
// cook's two-column price card and a piece of painted timber on the oven.
// Each board is packed with the static shop signs, including in English UI.
const stock={
  fruit: ['时鲜水果',342,110,'#dab878','#423223'],
  bread: ['烧饼',304,160,'#e7ca92','#832214'],
  greens:['自种小菜',324,95,'#dfdfbe','#172733'],
  sweet: ['不甜不要钱',372,95,'#b83625','#fee093'],
  tea:   ['油茶 稀饭',259,241,'#ebe6c9','#211e1c'],
  pickle:['老坛泡菜',194,311,'#d3b860','#701d12'],
  roast: ['烤红苕 糯包谷',320,182,'#493b2c','#f7e6c0']
}

function paper(which,seed){
  const [label,widthPx,heightPx,bg,fg]=stock[which]
  const paint=(ctx,w,h)=>{
    const r=rng(seed),timber=which==='roast',tape=which==='greens'
    ctx.fillStyle=bg
    ctx.fillRect(0,0,w,h)
    const stain=ctx.createLinearGradient(0,h*.66,5,h)
    stain.addColorStop(0,'rgba(112,46,11,0)')
    stain.addColorStop(.71,'rgba(123,62,16,.12)')
    stain.addColorStop(1,'rgba(92,39,7,.32)')
    ctx.fillStyle=stain
    ctx.fillRect(0,0,w,h)
    for(let i=0;i<w*h/47;i++){
      ctx.fillStyle=i%3?'rgba(93,39,15,.08)':'rgba(250,235,189,.19)'
      ctx.fillRect(r(0,w),r(0,h),timber?r(4,67):r(.6,5),r(.3,timber?1.4:2.5))
    }
    for(let i=0;i<57;i++){
      ctx.fillStyle='rgba(87,32,7,.114)'
      ctx.beginPath()
      ctx.ellipse(i%2?r(0,w):r(0,w*.1),i%2?r(h*.88,h):r(0,h),r(1,7.4),r(1,4.2),r(-.9,1.1),0,TAU)
      ctx.fill()
    }
    for(let i=0;i<(tape?1:4);i++){
      const x=i%2?0:r(0,w),y=i%2?r(0,h):0
      const dx=x?1:w,dy=y?1:h
      ctx.fillStyle='rgba(87,52,29,.21)'
      ctx.fillRect(x,y,dx,dy)
      ctx.fillStyle='rgba(255,242,210,.32)'
      ctx.fillRect(x+1,y+1,dx,dy)
    }
    const write=(s,x,y,w,h,color=fg)=>jot(ctx,s,x,y,w,h,color,'pen',Math.floor(r(1,98353)),.02,'pen')
    const vertical=(s,x,y,w,h,c)=>[...s].forEach((ch,i)=>write(ch,x+r(-2,3),y+h*i/s.length,w,h/s.length,c))
    switch(which){
      case 'tea':
        ctx.strokeStyle='#a8412c'
        ctx.lineWidth=2
        ctx.strokeRect(8,9,w-17,h-18)
        vertical('油茶',21,13,113,210,'#9a2013')
        vertical('稀饭',146,29,92,185)
        break
      case 'bread':
        write('烧饼',16,8,207,139)
        vertical('椒盐',228,17,51,58,'#462d19')
        vertical('白糖',230,83,53,59,'#462d19')
        break
      case 'pickle':
        vertical('老坛',9,14,57,138,'#2b2419')
        vertical('泡菜',88,79,94,213)
        break
      case 'roast':
        write('烤红苕',17,4,262,93)
        write('糯包谷',87,96,213,78,'#e4b968')
        break
      default:
        write(label,15,9,w-29,h-21)
    }
    for(let i=0;i<37;i++){
      ctx.fillStyle=timber?'rgba(72,40,18,.46)':'rgba(250,226,183,.31)'
      ctx.fillRect(r(0,w),r(0,h),r(.3,13),r(.3,1.7))
    }
  }
  return {key:'market/slip/'+which,label,widthPx,heightPx,paint,kind:'vector',bg:0xc8a56d,fg:0x481914}
}

// Deformed edges, staples, a chip in the backing board and two pin holes.
// x/y/z of the supplied frame lie at the centre of the board's back face.
export function ticket(f,which,w,h,tilt=.029,lean=.007,seed=497){
  const id=f.w.labels.push({...paper(which,seed),w,h})-1
  const r=rng(seed),timber=which==='roast',t=timber?.016:.006
  const p=(u,v,d=0)=>{
    const x=w*(u-.5),y=h*(v-.5)
    return [x-y*tilt,y+x*tilt,d+y*lean]
  }
  const face=(a,b,c,d,col)=>f.face(a,b,c,d,M.wood,col,[.64,.81,1.05,.96])
  const post=timber?0x544131:0x956737
  face(p(0,0),p(1,0),p(1,1),p(0,1),post)
  for(const k of [0,1]){
    face(p(k,0),p(k,1),p(k,1,-t),p(k,0,-t),tint(post,k?.76:.93))
    face(p(0,k),p(1,k),p(1,k,-t),p(0,k,-t),tint(post,k?1.31:.71))
  }
  const edge=(i,j,offset=0)=>{
    const u=i/8,v=j/4,q=p(u,v,-t-.002+offset)
    const curl=timber?0:Math.max(0,u-v-.681)
    q[1]+=.025*curl+.001*cos(4*i)
    q[2]-=.041*curl+(timber?0:.0016*sin(i*3+j*.5))
    return q
  }
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
    f.face(edge(i,j),edge(i+1,j),edge(i+1,j+1),edge(i,j+1),M.sticker,0xffffff,
      [.934,1,.981,.965],[id+.002+.996*i/8,.002+.996*j/4,.996/8,.996/4])
  }
  for(const u of [.083,.909]){
    const v=r(.866,.927)
    f.bar(p(u,v,-t*.26),p(u,v,-t-.006),.0045,M.metal,0x806848,6,.0052,1)
    if(!timber&&which!=='pickle'){
      const k=.01/w
      f.face(p(u-k,.889,-t-.004),p(u+k,.907,-t-.005),p(u+.8*k,1.05,-t*.37),p(u-1.24*k,1.025,-t*.56),M.cloth,0xba9364)
    }
  }
}
