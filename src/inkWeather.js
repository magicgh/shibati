import { clamp, sin, cos, floor, mix, PI, TAU, min, max, rng } from './math.js'

export const hex = c => '#' + (c >>> 0).toString(16).padStart(6, '0').slice(-6)

function mark(ctx, colour, type, width, path) {
  ctx[type+'Style']=colour
  ctx.lineWidth=width
  ctx[type](new Path2D(path))
}

// The corner patterns, scratched rules and tea-bowl drawing are painted in the
// same projection as the letters. Never enlarge the illustration to fit a board.
function teaCup(ctx,x,y,w,h){
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(w/136,h/104)
  ctx.translate(-68,-52)
  ctx.globalAlpha=.78
  ctx.lineCap='round'
  ctx.lineJoin='round'
  const ink='#dfbc78'
  mark(ctx,ink,'stroke',2.4,'M12 50 Q63 43 124 50 Q85 59 12 50 M14 51 Q29 79 51 81 L51 87 Q67 90 83 86 L83 81 Q106 77 121 52 M49 81 Q68 83 86 80')
  mark(ctx,ink,'fill',0,'M7 83 Q28 79 41 82 L42 84 Q19 85 13 86 Q63 101 122 85 Q108 83 98 84 L99 82 Q117 81 130 84 Q127 91 95 97 Q48 102 18 90Z')
  mark(ctx,ink,'fill',0,'M26 46 Q51 34 59 35 Q53 31 56 28 Q70 25 80 28 Q83 30 78 35 Q94 35 108 45 Q79 41 26 46Z')
  mark(ctx,ink,'stroke',1.7,'M38 57 Q69 63 109 57 M39 70q20-17 34 2 12-14 25-6 M55 73q7-6 14 0 M51 28C32 18 62 10 44 2 M83 28C72 21 96 15 84 7')
  mark(ctx,ink,'fill',0,'M64 23Q54 19 66 11Q73 6 63 0Q82 5 66 15Q59 21 64 23Z')
  ctx.restore()
}

function ornament(ctx,card,spare){
  const {widthPx:W,heightPx:H,kind,label}=card
  if(kind!=='shop'||spare<.083*W)return
  const k=W/clamp(card.w/card.h,1,16)
  if(label==='梯坎茶馆'&&spare>.15*W){
    const w=min(k*.94,spare*.67)
    teaCup(ctx,spare*.54,H*.465,w,H*.63)
    teaCup(ctx,W-spare*.54,H*.465,w,H*.63)
    return
  }
  ctx.save()
  ctx.strokeStyle=hex(card.fg)
  ctx.lineWidth=max(1.2,H*.008)
  ctx.globalAlpha=.49
  for(const sign of [0,1]){
    ctx.save()
    if(sign){ctx.translate(W,0);ctx.scale(-1,1)}
    ctx.translate(spare*.24,H*.487)
    ctx.scale(spare*.0059,H*.0028)
    ctx.lineWidth=5
    ctx.stroke(new Path2D('M0 -61 H37 V-29 H17 V-48 H50 M2 -1 H71 L84 0 71 2 H2 M0 61 H37 V29 H17 V48 H50'))
    ctx.restore()
  }
  ctx.restore()
}

export function baseLayer(ctx,c,r,spare){
  const {bg,fg,kind,widthPx:W,heightPx:H,label}=c
  const board=kind==='shop'||kind==='vertical'
  const plate=kind==='street'||kind==='number'&&(bg===0x225479||bg===0x295279)
  const timber=label==='梯坎茶馆'||label==='中草药'
  const paper=kind==='ink'||kind==='paper'
  ctx.fillStyle=hex(bg)
  ctx.fillRect(0,0,W,H)
  ctx.save()
  const wash=ctx.createLinearGradient(W*.15,0,W*.21,H)
  if(paper){
    wash.addColorStop(0,'#7e56212e');wash.addColorStop(.29,'#c0882c12')
    wash.addColorStop(.76,'#9a724b0a');wash.addColorStop(1,'#784a2329')
  } else {
    wash.addColorStop(0,'#251f19a8');wash.addColorStop(.115,'#33251a15')
    wash.addColorStop(.48,'#f7cb9522');wash.addColorStop(.84,'#3e3a280a')
    wash.addColorStop(1,'#261e2366')
  }
  ctx.fillStyle=wash
  ctx.fillRect(0,0,W,H)
  if(timber&&board){
    for(let i=0;i<148;i++){
      const x=W*r(-.3,.86),y=H*r(),l=W*r(.03,.81)
      ctx.beginPath();ctx.moveTo(x,y)
      ctx.bezierCurveTo(x+l*.33,y+r(-4,4),x+l*.67,y+r(-5,5),x+l,y+r(-4,4))
      ctx.lineWidth=r(.35,1.67)
      ctx.strokeStyle=i%2?'#e5b07612':'#180f1431'
      ctx.stroke()
    }
    for(let j=1;j<3;j++){
      const y=H*j/3
      ctx.fillStyle='#21150b7c';ctx.fillRect(0,y,W,1.3)
      ctx.fillStyle='#e2cfa536';ctx.fillRect(0,y+1.3,W,1)
    }
  }
  if(board||plate){
    const unit=min(W,H)
    const d=unit*(plate?.039:.054)
    ctx.globalAlpha=plate?.86:.59
    ctx.lineWidth=max(.92,unit*(plate?.014:.009))
    ctx.strokeStyle=hex(fg)
    ctx.beginPath()
    if(ctx.roundRect) ctx.roundRect(d,d,W-2*d,H-2*d,(plate?.058:.015)*unit)
    else ctx.rect(d,d,W-2*d,H-2*d)
    ctx.stroke()
    if(timber||label==='重庆小面'||label==='副食店'){
      ctx.lineWidth=max(.65,unit*.0045)
      ctx.globalAlpha=.43
      ctx.strokeRect(d*.62,d*.62,W-d*1.24,H-d*1.24)
    }
    if(label==='国营理发'){
      ctx.lineWidth=unit*.008
      ctx.strokeStyle='#20403f'
      ctx.globalAlpha=.6
      ctx.strokeRect(d*1.33,d*1.33,W-d*2.66,H-d*2.66)
    }
    ctx.globalAlpha=1
    ornament(ctx,c,spare)
  }
  ctx.restore()
}

function flake(ctx,r,x,y,size,wide,tone){
  const n=floor(r(5,12))
  ctx.beginPath()
  for(let j=0;j<n;j++){
    const t=j*TAU/n,v=r(.37,1.25)*size
    ctx.lineTo(x+v*cos(t)*wide,y+v*sin(t))
  }
  ctx.closePath()
  ctx.strokeStyle='#39291541';ctx.lineWidth=.9
  ctx.stroke()
  ctx.fillStyle=tone
  ctx.fill()
}

function nail(ctx,r,x,y,d,streak) {
  ctx.save()
  ctx.translate(x,y)
  if(streak>1){
    const rust=ctx.createLinearGradient(0,0,.75*d,streak)
    rust.addColorStop(0,'#603414bc');rust.addColorStop(.12,'#8c4f2581')
    rust.addColorStop(.66,'#8a3f1d42');rust.addColorStop(1,'#60231c00')
    ctx.fillStyle=rust
    ctx.beginPath()
    ctx.moveTo(-1.66*d,0)
    ctx.lineTo(1.16*d,0);ctx.lineTo(.51*d,streak*.84);ctx.lineTo(.29*d,streak)
    ctx.lineTo(-.61*d,streak*.83);ctx.lineTo(-.62*d,streak*.44)
    ctx.closePath();ctx.fill()
  }
  flake(ctx,r,0,0,d*1.73,1.12,'#74391994')
  ctx.fillStyle='#241709dc';ctx.beginPath();ctx.arc(.8,.9,d*1.21,0,TAU);ctx.fill()
  const cap=ctx.createRadialGradient(-.32*d,-.61*d,.02*d,-.15*d,-.46*d,d*1.25)
  cap.addColorStop(0,'#eee0be'); cap.addColorStop(.33,'#aa8263')
  cap.addColorStop(.84,'#564533');cap.addColorStop(1,'#29221a')
  ctx.fillStyle=cap;ctx.beginPath();ctx.arc(0,0,d,0,TAU);ctx.fill()
  ctx.rotate(r(0,PI))
  ctx.fillStyle='#191713a0';ctx.fillRect(-d,-.24*d,2*d,.48*d)
  ctx.restore()
}

function weatherMetal(ctx,c,r) {
  const {widthPx:W,heightPx:H,kind,label}=c
  const unit=min(W,H),plate=kind==='street'||kind==='number'
  const brittle=label==='国营理发'||label==='修理电器'||label==='副食店'
  const timber=label==='梯坎茶馆'||label==='中草药'
  const horizontal=W>H
  const strength=plate?.49:brittle?1.15:timber?.65:.89
  ctx.save()
  // Capillary runs start at oxidised seams and fade into the paint.
  for(let i=0;i<strength*W/8;i++){
    const x=r(0,W),l=r(.07,.9)*H,g=ctx.createLinearGradient(x,0,x,l)
    const a=r(.025,.24)
    g.addColorStop(0,'rgba(32,22,6,'+a+')');g.addColorStop(1,'#3b2c1c00')
    ctx.fillStyle=g
    const w=r(.002,.071)*unit
    ctx.fillRect(x,0,w,l)
    ctx.fillRect(x-.4,0,.8,l)
  }
  const chip=timber?'#bc895b91':'#a197806b'
  for(let i=0;i<strength*(W+H)*.094;i++){
    const side=i%4,y=side<2?r(0,H):side===2?r(0,H*.09):H-r(0,H*.12)
    const x=side>1?r(0,W):side?r(0,W*.04):W-r(0,W*.04)
    const size=unit*(.001+r()**5*.025)
    flake(ctx,r,x,y,size,horizontal?r(.65,3.4):r(.57,1.43),i%3?chip:'#774a2f99')
    if(size>1.34){
      for(let j=0;j<3;j++)
        flake(ctx,r,x+r(-4,4)*size,y+r(-3,3)*size,size*r(.16,.54),r(.67,2),chip)
    }
  }
  for(let i=0;i<W*H*strength/2800;i++){
    const x=r(0,W),y=r(0,H)
    flake(ctx,r,x,y,r(.002,.013)*unit,r(.67,2),chip)
  }
  // A few short, uneven scratches make the paint thinner along use marks.
  for(let n=0;n<(W+H)*strength*.035;n++){
    const x=r(1,W-1),y=r(1,H-1),l=r(.05,.76)*unit
    ctx.beginPath();ctx.moveTo(x,y)
    ctx.quadraticCurveTo(x+.55*l,y+r(-4,3),x+l,y+r(-8,7))
    ctx.strokeStyle=n%2?'#15101633':'#efe2b62b'
    ctx.lineWidth=r(.35,1.2);ctx.stroke()
  }
  const d=plate?unit*.108:unit*.084
  for(const x of [d,W-d]){
    if(plate)nail(ctx,r,x,H*.5,unit*.019,unit*.23)
    else for(const y of [d,H-d]){
      nail(ctx,r,x+r(-.65,.88),y+r(-.71,.93),unit*r(.01,.017), y===d?r(.056,.43)*unit:unit*.134)
    }
  }
  ctx.restore()
}

function weatherPaper(ctx,c,r) {
  const {widthPx:W,heightPx:H,kind}=c
  ctx.save()
  for(let i=0;i<W*.128;i++){
    const x=r(0,W),y=r(0,H)
    flake(ctx,r,x,y,r(.25,.75),r(.4,1.5),'#814b231c')
  }
  if(kind==='paper'){
    const stripe=ctx.createLinearGradient(0,0,W*.91,H)
    stripe.addColorStop(.33,'#89683600');stripe.addColorStop(.49,'#402a1641')
    stripe.addColorStop(.50,'#fbda8c49');stripe.addColorStop(.53,'#ba8f5900')
    ctx.fillStyle=stripe;ctx.fillRect(0,0,W,H)
    for(let i=0;i<11;i++){
      const y=r(0,H)
      ctx.fillStyle=i%3?'#b7985b34':'#42251115'
      ctx.fillRect(0,y,W,r(.46,1.2))
    }
  }
  if(kind==='ink'){
    // Strips were cut separately; less contrast than an outdoor metal sign.
    for(const x of [r(.07,.23)*W,W-r(.08,.22)*W]){
      ctx.save()
      ctx.translate(x,r(0,4));ctx.rotate(r(-.1,.12))
      ctx.fillStyle='#99733e48';ctx.fillRect(-14,-9,27,20)
      ctx.fillStyle='#f5e29936';ctx.fillRect(-13,-8,25,16)
      ctx.restore()
    }
  }
  ctx.restore()
}

let grain
function textureGrain() {
  if(grain)return grain
  const n=256,r=rng(61284)
  grain=new Int8Array(n*n)
  const octaves=[2,8,23,54,128]
  for(const [oct,d] of octaves.entries()){
    const g=Float32Array.from({length:(d+1)**2},()=>r(-1,1))
    for(let y=0;y<n;y++){
      const v=y*d/n,j=floor(v)
      for(let x=0;x<n;x++){
        const u=x*d/n,i=floor(u)+j*(d+1)
        const a=mix(g[i],g[i+1],u-floor(u)),b=mix(g[i+d+1],g[i+d+2],u-floor(u))
        grain[y*n+x]+=mix(a,b,v-j)*[11,14,10,7,5][oct]+(oct===4?r(-9,9):0)
      }
    }
  }
  return grain
}

export function age(ctx,c,r){
  const {widthPx:W,heightPx:H,kind,bg}=c
  const board=kind==='shop'||kind==='vertical'||kind==='street'
  const plate=kind==='number'&&(bg===0x225479||bg===0x295279)
  if(board||plate)weatherMetal(ctx,c,r)
  if(kind==='paper'||kind==='ink')weatherPaper(ctx,c,r)
  const pixels=ctx.getImageData(0,0,W,H).data
  const map=textureGrain(),ox=floor(r(0,256)),oy=floor(r(0,256))
  const strength=kind==='ink'?.0031:kind==='street'?.004:.0058
  for(let y=0,k=0;y<H;y++){
    const start=((y+oy)&255)<<8
    for(let x=0;x<W;x++,k+=4){
      const grain=map[start+((x+ox)&255)]
      const value=.932+grain*strength
      pixels[k]*=value;pixels[k+1]*=value;pixels[k+2]*=value
    }
  }
  return pixels
}
