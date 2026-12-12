import { card } from './print.js'
import { rng, sin, cos, PI, TAU } from '../math.js'

// Chongqing cream roll. The bag from the public product photographs has a
// frosted exterior, an almost unprinted middle, a small red maker's mark,
// stripes at the hems, and a black ingredient panel next to the back seam.
// Only the Chinese part of the mark appears in this street.
function bakery(c,x,y,w){
  const words=[
    'M32 6Q22 25 3 37M20 24V53M49 6V37Q49 47 60 47H77Q85 47 86 34M79 10Q65 25 33 31M4 65H89M46 51V90',
    'M22 9Q18 29 5 42M17 23H82M46 5V83M15 52H78M5 83H88',
    'M9 90V10H84V90M10 84H82M24 26H69M20 42H73M37 43Q37 63 21 71M56 43V64Q56 72 64 70L71 69V62'
  ]
  c.save()
  c.translate(x-w*.5,y-w*.139)
  c.scale(w/329,w/329)
  c.lineJoin='round'
  for(const word of words){
    const path=new Path2D(word)
    c.strokeStyle='#a958412c';c.lineWidth=20;c.stroke(path)
    c.strokeStyle='#fff8ed';c.lineWidth=15.9;c.stroke(path)
    c.strokeStyle='#a22422';c.lineWidth=9;c.stroke(path)
    c.translate(118,0)
  }
  c.restore()
}

function text(c,s,x,y,w,h,col){
  c.save();c.translate(x,y)
  c.textBaseline='middle';c.font='500 48px "Noto Sans CJK SC","PingFang SC",sans-serif'
  c.scale(w/c.measureText(s).width,h/48)
  c.fillStyle=col;c.fillText(s,0,1);c.restore()
}

function setStops(g,stops){
  for(const [k,color] of stops)g.addColorStop(k,color)
  return g
}
const band=(c,x,y,u,v,s)=>setStops(c.createLinearGradient(x,y,u,v),s)
function wash(c,x,y,w,h,col){
  c.fillStyle=col;c.fillRect(x,y,w,h)
}
function stroke(c,d,color,width){
  c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d))
}
function crumb(c,x,y,u,v,t,k){
  c.beginPath()
  c.ellipse(x,y,u,v,t,0,TAU)
  c.fillStyle=k;c.fill()
}

// Natural occlusion under a torn coconut curl, then the pale upper surface.
// Specks cluster near the slot and leave islands of dark toasted glaze.
function coconut(c,W,H,r){
  c.save()
  c.beginPath();c.rect(.142*W,.106*H,.716*W,.794*H);c.clip()
  for(let i=0;i<2750;i++){
    const x=r(.142,.858)*W,y=r(.106,.90)*H
    const a=r(0,TAU),k=r(.28,1.42)
    crumb(c,x,y,k,r(.31,1.44),a,r()<.57?'#ffd1925d':'#5f2d144d')
  }
  for(let i=0;i<1793;i++){
    const x=r(.147,.854)*W,y=r(.111,.895)*H
    const patch=sin(x*.11+y*.08)+cos(y*.166-x*.16)+sin(y*.263+.1*x)
    if(patch<-.84&&r()>.14||Math.abs(x/W-.5)<.051)continue
    const k=r(.54,1.29)*(patch>1.05?1.43:1)
    const a=r(-PI,PI),u=k*r(.83,2.73),v=k*r(.33,.91)
    crumb(c,x+.15,y+.92,u*1.22,v*1.3,a,'#57301782')
    crumb(c,x,y,u,v,a,r()<.73?'#ffefce':'#f1cf96')
    if(k>1)crumb(c,x-.25,y-.41,u*.62,v*.57,a,'#fffcea')
  }
  c.restore()
}

// The paper-coloured filling is piped repeatedly along the long axis.
// Flaring at one end keeps the extruded crest from looking like a painted line.
function cream(c,W,H,r){
  const x=W*.5
  c.save()
  c.translate(x,0)
  c.beginPath();c.moveTo(-2,H*.134)
  for(const s of [-1,1])for(let i=0;i<=69;i++){
    const t=(s<0?i:69-i)/69
    const z=Math.pow(4*t*(1-t),.59)
    const u=s*(r(11.6,20.2)*z+r(1.1,2.8)) + 2.76*sin(t*16) + 1.42*cos(t*31.6)
    c.lineTo(u,H*(.139+.72*t))
  }
  c.closePath()
  c.fillStyle='#ffecc2';c.lineJoin='round';c.strokeStyle='#aa5a2e';c.lineWidth=3.1;c.stroke()
  c.fill();c.clip()
  for(let y=H*.878;y>H*.12;y-=r(4.74,9.84)){
    const a=r(-5.4,4.8),b=r(.3,6.6),l=r(-5.9,6.3)
    const path='M-29 '+(y+l-7)+'Q-15 '+(y+b-6)+' '+(a-6)+' '+(y+l*.62)+
      'Q'+(a+2)+' '+(y+b+2)+' 11 '+(y-3)+'T28 '+(y-4)+'L28 '+(y-15)+'H-30Z'
    const g=band(c,1,y-8,-2,y+3,[[0,'#b68747'],[.35,'#f1d48f'],[.72,'#fff0c9'],[1,'#fff9db']])
    c.fillStyle=g;c.fill(new Path2D(path))
  }
  for(let j=0;j<212;j++){
    const a=r(-15,15),b=r(57,346)
    crumb(c,a,b,r(.21,1.15),r(.28,1.13),r(0,TAU),j%5===0?'#a0633351':'#fff9e6a8')
  }
  c.restore()
}

function crust(c,W,H,r){
  // In the object's UVs the centre 71 percent is the convex baked dough.
  // Its outer sides are narrower in the mesh than on this flat drawing.
  const g=band(c,0,0,W,0,[
    [0,'#a99883'],[.034,'#d7ccbb'],[.08,'#b5a38d'],[.105,'#96806d'],
    [.137,'#ab825c'],[.178,'#dfab62'],[.241,'#db9449'],[.355,'#b36122'],
    [.426,'#c17228'],[.454,'#df9d48'],[.496,'#ad5726'],[.532,'#b76d24'],
    [.615,'#c97a27'],[.73,'#bd6522'],[.819,'#d7914b'],[.865,'#b18153'],
    [.9,'#907566'],[.931,'#b2a08c'],[.966,'#e9dbbe'],[1,'#978675']
  ])
  wash(c,0,0,W,H,g)
  for(let i=0;i<128;i++){
    const x=r(.17,.83)*W,y=r(.14,.86)*H,size=r(2,22)
    const p=c.createRadialGradient(x,y,.12,x,y,size)
    p.addColorStop(0,i%3?'#f8be5c2e':'#7432114a');p.addColorStop(1,'#c0773400')
    wash(c,x-size,y-size,size*2,size*2,p)
  }
  // Oven splits have an ochre shadow at the deepest point and a golden lip.
  for(let i=0;i<54;i++){
    const x=r(.2,.8)*W,y=r(.151,.835)*H
    const d='M'+x+' '+y+' q'+r(-7,5)+' '+r(2,6)+' '+r(-8,8)+' '+r(7,16)
    stroke(c,d,'#55200749',1.38)
    c.save();c.translate(.94,-.9);stroke(c,d,'#ffd3827f',.97);c.restore()
  }
  coconut(c,W,H,r)
  cream(c,W,H,r)
  // Optical veil on the tightly stretched central part of the bag. The
  // renderer is opaque, so the thin milk-film scatter shares the crust UV.
  const veil=band(c,0,0,W*.98,H*.097,[
    [0,'#efede6c6'],[.09,'#ede4cea7'],[.244,'#f4eee458'],[.4,'#ece9dc22'],
    [.61,'#fffce82e'],[.87,'#eee6d347'],[.95,'#f7f7ed8d'],[1,'#e5e5dabe']
  ])
  wash(c,0,0,W,H,veil)
  for(const s of [0,1]){
    c.save()
    if(s){c.translate(0,H);c.scale(1,-1)}
    const edge=band(c,0,0,0,.224*H,[
      [0,'#d6d0c4'],[.202,'#ece4d6'],[.442,'#b29d88'],[.481,'#a4856685'],
      [.585,'#d4ab7574'],[.735,'#f5e2c731'],[1,'#eedac100']
    ])
    wash(c,0,0,W,.225*H,edge)
    c.restore()
  }
}


// Two layers of ink along the compressed corners. Folds are a tapered
// highlight paired with a warmer, broader shadow rather than a grid.
function folds(c,W,H,r){
  for(let k=0;k<4;k++){
    c.save()
    if(k&1){c.translate(W,0);c.scale(-1,1)}
    if(k&2){c.translate(0,H);c.scale(1,-1)}
    for(let j=0;j<14;j++){
      const x=r(-.07,.13)*W,y=r(.048,.173)*H
      const dx=r(.01,.33)*W,dy=r(.008,.188)*H
      const a=r(3,19),d=r(-18,18)
      const l=x+dx*.54+d,m=y+dy*.66
      const path='M'+x+' '+y+'L'+l+' '+m+'L'+(x+dx)+' '+(y+dy)+'L'+(l+a)+' '+(m-4)+'Z'
      c.fillStyle=j%3?'#fffdf337':'#5c463328';c.fill(new Path2D(path))
      if(j%3===0)stroke(c,'M'+x+' '+y+'L'+l+' '+m+'L'+(x+dx)+' '+(y+dy),'#fffef19c',.78)
    }
    c.restore()
  }
  for(const edge of [0,1]){
    c.save()
    if(edge){c.translate(W,0);c.scale(-1,1)}
    for(let i=0;i<7;i++){
      const y=r(.062,.742)*H,d=r(.09,.208)*H
      const x=r(.016,.159)*W,a=r(-14,22),u=r(6,19)
      c.beginPath()
      c.moveTo(x,y);c.lineTo(x+a,y+d*.611);c.lineTo(x+u,y+d)
      c.lineTo(x+a+r(1,6),y+d*.61);c.closePath()
      c.fillStyle=i%3?'#fdfbf27e':'#473a2635';c.fill()
    }
    // Fine longitudinal ribs in the vacuum-formed liner under the film.
    for(let i=0;i<19;i++){
      const t=i/19
      const x=r(.063,.079)*W,y=(.143+.72*t)*H
      stroke(c,'M'+x+' '+y+'q14 4 27 1','#4b38252f',1.3)
      stroke(c,'M'+x+' '+(y-1)+'q14 4 27 1','#fdf9e99c',1.17)
    }
    c.restore()
  }
}

function seals(c,W,H,r){
  for(const side of [1,-1]){
    c.save()
    if(side===-1){c.translate(0,H);c.scale(1,-1)}
    const h=H*.058
    const g=band(c,0,0,2,h,[[0,'#f2eee5'],[.14,'#b9afa1'],[.26,'#ddd1be'],
      [.62,'#d1c8b9'],[.81,'#fffaf0'],[.92,'#a59d90'],[1,'#ebe7df98']])
    wash(c,0,0,W,h,g)
    for(let x=0;x<W;x+=2.79){
      const t=r(1.6,4)
      stroke(c,'M'+x+' .6 l'+t+' '+(h*.9),'#877d6b5d',.76)
      stroke(c,'M'+(x+1)+' .6 l'+t+' '+(h*.89),'#fffceb99',.9)
    }
    for(let j=0;j<3;j++)wash(c,0,h*(j+1)/4,W,.97,'#f8f4ecb0')
    c.restore()
  }
}

export const front=card('huashengyuan/loaf','华生园咸奶油椰蓉面包',340,412,(c,W,H)=>{
  const r=rng(205803)
  crust(c,W,H,r)
  // Curved shoulders nudge the clear tray away from the loaf. The bread
  // darkens inside that narrow gap and the outer film turns milky again.
  for(const t of [-1,1]){
    c.save()
    if(t<0){c.translate(0,H);c.scale(1,-1)}
    const d='M0 0H340V105L291 102Q284 70 261 60C229 43 199 41 170 44Q125 40 90 58Q62 71 49 100L0 120Z'
    c.fillStyle=band(c,0,31,0,110,[[0,'#ebe6dc00'],[.25,'#ded4c377'],[.45,'#ccbbaaaa'],[1,'#ded2c500']])
    c.fill(new Path2D(d))
    stroke(c,'M49 100Q63 70 92 58Q133 41 178 45Q260 42 287 92','#86746147',3.7)
    stroke(c,'M49 100Q63 71 92 59Q133 42 178 46Q260 43 287 93','#fff5ce73',1.5)
    c.restore()
  }
  folds(c,W,H,r)
  // Narrow, pale grey band, red outlined print and white contour waves.
  c.save()
  c.translate(W*.177,H*.202)
  c.rotate(-.027)
  wash(c,0,0,192,16,'#756c5ead')
  text(c,'华 / 生 / 园 / 食 / 品    以 / 健 / 康 / 为 / 证',4,8.3,184,11.3,'#fffef3')
  c.restore()
  bakery(c,W*.457,H*.399,W*.409)
  for(let j=0;j<14;j++){
    const x=33+.64*j,y=H*.812+j*2.75
    const d='M'+x+' '+y+' q18 -11 30 -1t32 0 q14 -13 41 -2t39 1'
    stroke(c,d,'#fffeed9d',1)
  }
  for(let j=0;j<12;j++){
    const y=H*.838+j*2.22
    stroke(c,'M207 '+y+' q23 4 38 -1t60 1','#ffffed78',1)
  }
  // A short paper-white specular reflection from the cooler across the aisle.
  stroke(c,'M79 101l28 8 47 -6 14 4','#fffdf968',1.9)
  stroke(c,'M79 100l31 7 26 -4','#fffaf6a9',.8)
  for(const [x,y,w] of [[42,43,16],[277,36,13],[22,298,14],[295,299,6]]){
    c.save();c.translate(x,y)
    c.fillStyle='#fffee64e'
    c.fill(new Path2D('M0 15 Q9 30 '+w+' 41L19 34Z'))
    stroke(c,'M-3 9L17 41','#fffaf1dc',1.28)
    stroke(c,'M-4 9L15 40','#77554a78',.91)
    c.restore()
  }
  // Indirect light under the rolled seam and at the flattened foot.
  wash(c,0,H*.877,W,H*.123,band(c,0,H*.877,0,H,
    [[0,'#3d190a00'],[.47,'#3b1a0b26'],[.79,'#351e0b6e'],[1,'#62412e70']]))
  seals(c,W,H,r)
},0xce9f69)

export const back=card('huashengyuan/info','咸奶油椰蓉面包配料',196,250,(c,w,h)=>{
  const r=rng(901)
  const g=band(c,0,0,w,h*.05,[[0,'#ad9f91'],[.16,'#e7d5bd'],[.46,'#f2deb9'],[.78,'#fff7e8'],[.9,'#d4c9b9'],[1,'#a29a89']])
  wash(c,0,0,w,h,g)
  const ink='#36251d'
  for(const [s,y,width,height] of [
    ['品名　咸奶油椰蓉面包',43,109,10],
    ['配料　小麦粉、饮用水、食用油脂制品、',55,131,7.4],
    ['白砂糖、稀奶油、椰子肉、鸡蛋、植物油、',64,129,7.3],
    ['酵母、果葡糖浆、食用盐等。',73,91,7.1],
    ['生产日期见封口　净含量　65克',86,134,9.5],
    ['内含小麦、蛋及乳制品，开袋后请尽快食用。',99,132,7.1],
    ['生产商　重庆华生园食品有限公司',109,109,7.7],
    ['产地　重庆市大渡口区',119,77,7.7],
    ['请置于阴凉干燥处，常温保存。',129,96,7.7]
  ])text(c,s,16,y,width,height,ink)
  c.strokeStyle=ink;c.strokeRect(24,135,109,61)
  text(c,'营养成分表',59,140,45,7.5,ink)
  wash(c,24,145,109,1,ink)
  for(const [s,y] of [
    ['项目　  每100克 　 每日占比',150],
    ['能量　  1527千焦　　 18％',158],
    ['蛋白质　   6.8克　　　 11％',166],
    ['脂肪　　　15.4克　　   26％',174],
    ['碳水化合物　49.5克　  17％',182],
    ['钠　　　　202毫克　　 10％',190]
  ])text(c,s,28,y,100,6.7,ink)
  for(let i=25;i<137;i+=r(2.3,3.3))wash(c,i,199,r(.51,2),r(15,18),ink)
  const seam=band(c,149,0,174,0,[[0,'#8a72546b'],[.24,'#ffffef9b'],[.56,'#d9d1c9b0'],[.86,'#fffbea'],[1,'#b6aa91c4']])
  wash(c,149,0,25,h,seam)
  for(let y=2;y<h;y+=2)wash(c,155,y,12,.75,'#fffdf0b8')
  folds(c,w,h,r)
  seals(c,w,h,r)
},0xf6ead6)
