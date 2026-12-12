import { clamp, floor, PI, TAU, min, max } from './math.js'
import { scuff } from './signWear.js'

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
  // Hand-painted layouts fill their own margins. Without an explicit
  // measurement the canvas would ignore the NaN transforms and draw
  // full-size corner strokes over the first and last characters.
  if(kind!=='shop'||!Number.isFinite(spare)||spare<.083*W)return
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
  const timber=c.surface==='wood'||label==='梯坎茶馆'||label==='中草药'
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
  if(timber&&board&&W>H){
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
    if(timber||label==='小面'||label==='副食店'){
      ctx.lineWidth=max(.65,unit*.0045)
      ctx.globalAlpha=.43
      ctx.strokeRect(d*.62,d*.62,W-d*1.24,H-d*1.24)
    }
    if(label==='大众理发'){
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
    ctx.lineTo(1.16*d,0)
    ctx.bezierCurveTo(.89*d,streak*.12,-.19*d,streak*.38,.29*d,streak)
    ctx.bezierCurveTo(-1.01*d,streak*.81,-.64*d,streak*.28,-1.66*d,0)
    ctx.closePath();ctx.fill()
  }
  const halo=ctx.createRadialGradient(0,0,d*.73,0,.37*d,2.52*d)
  halo.addColorStop(0,'#682908d4');halo.addColorStop(.57,'#8b482163')
  halo.addColorStop(1,'#78401f00')
  ctx.fillStyle=halo;ctx.fillRect(-3*d,-3*d,6*d,6*d)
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
  const brittle=label==='大众理发'||label==='修理电器'||label==='副食店'
  const timber=c.surface==='wood'||label==='梯坎茶馆'||label==='中草药'
  const strength=plate?.49:brittle?1.15:timber?.65:.89
  ctx.save()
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
  if(kind==='paper'){
    const stripe=ctx.createLinearGradient(0,0,W*.91,H)
    stripe.addColorStop(.33,'#89683600');stripe.addColorStop(.49,'#402a1641')
    stripe.addColorStop(.50,'#fbda8c49');stripe.addColorStop(.53,'#ba8f5900')
    ctx.fillStyle=stripe;ctx.fillRect(0,0,W,H)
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

export function age(ctx,c,r){
  const {widthPx:W,heightPx:H,kind,bg}=c
  const plate=kind==='street'||kind==='number'&&(bg===0x225479||bg===0x295279)
  const board=kind==='shop'||kind==='vertical'
  const paper=kind==='paper'||kind==='ink'
  const surface=c.surface||(kind==='seal'?'wood':kind==='chalk'?'slate':paper?'paper':'metal')
  if(board||plate)weatherMetal(ctx,c,r)
  if(paper)weatherPaper(ctx,c,r)
  const age=plate?.68:surface==='lime'?1.14:paper||kind==='number'?.74:r(.84,1.15)
  return scuff(ctx,W,H,floor(r(0,2147483647)),surface,age,false)
}
