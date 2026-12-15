import { rng, cos, sin, TAU } from '../math.js'
import { card } from '../brands/print.js'

// Centre lines of the foundry dies. Re-cut at 40 units per character rather
// than using the hand-lettering on paper shop signs. Two rows face opposite
// ways on the old square casting in the Yuzhong reference photograph.
const dies={
  重:'M9 7L30 4M3 11H37M7 15H33V26H7ZM8 20H32M20 6V35M6 31H34M3 36H37',
  庆:'M17 3L21 8M36 10H9L8 24Q7 31 3 36M11 20H36M23 13Q24 30 11 36M24 20Q27 32 37 36',
  市:'M17 4L21 9M3 11H37M20 12V37M8 32V18H32V31H28',
  下:'M3 7H37M19 8V37M21 15L33 24',
  水:'M6 14H14Q12 26 3 32M20 4V33Q20 37 14 35M21 12Q25 26 37 32M34 10L25 19',
  道:'M5 5L10 11M4 17H10V29M4 35L10 29Q13 35 23 35H37M17 4L20 9M31 4L28 9M13 10H36M24 10L22 14M16 15H33V30H16ZM17 20H32M17 25H32',
  政:'M3 7H18M6 17V31M4 33L18 29M12 8V30M12 18H17M25 4Q24 11 18 20M23 12H37M32 13Q29 31 17 36M22 16Q26 31 37 36',
  设:'M6 5L11 10M4 16H10V32L15 27M17 16Q21 12 20 6H30V13Q30 15 37 14M16 20H33Q26 33 14 36M19 21Q23 31 37 36',
  施:'M8 4L11 9M3 12H17M9 12Q10 27 3 36M9 19H14L13 35H9M22 4L17 15M21 9H36M20 17V32Q20 37 34 35L37 31M16 22L34 17V27H32M27 13V30',
  注:'M5 5L11 10M4 16L10 20M5 35L12 25M21 4L27 9M14 13H35M17 22H33M25 13V34M13 35H37',
  意:'M18 3L21 6M6 7H34M13 8L15 13M28 8L25 13M3 13H37M8 17H32V26H8ZM8 21H32M8 30L4 35M13 30V33Q14 37 27 35L29 32M20 29L23 32M32 29L36 34',
  保:'M13 4L4 19M9 14V37M17 6H33V16H17ZM14 22H37M25 17V37M23 22Q20 28 13 34M27 22Q32 31 37 33',
  护:'M3 12H15M9 4V35H5M3 26L15 20M23 4L28 8M19 12H35V24H19M19 12V21Q19 32 13 36'
}
function cuts(g){
  g.lineJoin='round'
  g.lineCap='square'
  return (d,w,recess=false)=>{
    const p=new Path2D(d)
    const steps=recess
      ?[[.9,1.2,1.08,'#7c7366'],[-.38,-.46,1.04,'#302a23'],[0,0,.69,'#44372e']]
      :[[1.6,2.2,1.31,'#241e19'],[.7,1.1,1.3,'#453830'],[-.82,-.9,1.06,'#97948c'],[0,0,1,'#6e6b64']]
    for(const [dx,dy,f,c] of steps){
      g.save();g.translate(dx,dy);g.strokeStyle=c;g.lineWidth=w*f;g.stroke(p);g.restore()
    }
  }
}

function casting(g,W,H,seed,round){
  const r=rng(seed)
  g.save()
  g.scale(W/360,H/360)
  const emboss=cuts(g)
  function bloom(x,y,w,h,c,a){
    g.save()
    g.translate(x,y);g.scale(w,h);g.globalAlpha=a
    const b=g.createRadialGradient(0,0,0,0,0,1)
    b.addColorStop(0,c);b.addColorStop(1,c+'00')
    g.fillStyle=b;g.fillRect(-1,-1,2,2);g.restore()
  }
  const surface=g.createLinearGradient(60,5,300,360)
  for(const [x,c] of [[0,'#524b43'],[.23,'#71695f'],[.48,'#595856'],[.7,'#645d50'],[.89,'#62594f'],[1,'#483931']])surface.addColorStop(x,c)
  g.fillStyle=surface;g.fillRect(0,0,360,360)
  for(let k=0;k<42;k++)
    bloom(r(-8,365),r(0,360),r(17,81),r(14,57),['#362e22','#6a4630','#77736b','#47382c'][k%4],r(.12,.49))
  // Packed grit and soil in the low ground of the casting. It is laid
  // before the raised pattern, whose crowns stay bare and polished.
  for(let k=0;k<150;k++){
    const a=r(0,TAU),d=180*Math.sqrt(r(.04,1))
    bloom(180+d*cos(a),180+d*sin(a),r(6,30),r(5,24),['#4e4233','#5d4f3c','#3b3229','#6a5c47'][k%4],r(.2,.58)*(.55+.45*d/180))
  }
  if(!round){
    // Dirt collects in the scored channels. The two recessed name strips
    // interrupt the grid. No dates or modern inventory tags.
    for(let i=0;i<12;i++)for(let j=0;j<12;j++){
      const x=i*30,y=j*30
      if((j===4||j===7)&&i>=3&&i<9)continue
      g.fillStyle=r()>.52?'#ecf7fc14':'#21191016'
      g.fillRect(x+1,y+1,28,28)
      emboss('M'+x+' '+y+'h30v30h-30Z',1.13,true)
    }
    for(const side of [0,1]){
      g.save();g.translate(180,180);g.rotate(Math.PI*side)
      g.fillStyle='#2b201955'
      g.fillRect(-90,30,180,30)
      emboss('M-90 30H90V60H-90Z',1.92,true)
      let i=0
      for(const ch of '重庆市下水道'){
        g.save();g.translate(-88+i*29.5,32+r(-.5,.6));g.rotate(r(-.019,.019))
        g.scale(.667,.655)
        emboss(dies[ch],3.45)
        g.restore()
        i++
      }
      g.restore()
    }
  }else{
    // The later round lid has staggered cross-shaped treads. Their dark
    // undersides and abraded top faces are part of the cast, not paint.
    for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){
      const x=i*38+(Math.abs(j)%2)*19,z=j*31.3
      if(Math.hypot(x,z)>(z<0?117:157)||Math.max(Math.abs(x),Math.abs(z-4))<64)continue
      if(Math.hypot(Math.abs(x)-103,z+36)<15)continue
      g.save();g.translate(180+x,180+z)
      emboss('M-9 0H9M0-9V9',4.7)
      g.restore()
    }
    for(let i=0;i<8;i++){
      const angle=(i-3.5)*.257+(i<4?-.165:.165)
      g.save()
      g.translate(180+148*sin(angle),180-148*cos(angle))
      g.rotate(angle)
      g.scale(.738,.79)
      g.translate(-20,-20)
      emboss(dies['市政设施注意保护'[i]],3.42)
      g.restore()
    }
    emboss('M120 221L180 117L240 221Z',8,true)
    emboss('M180 146L180 185M180 200V202',7)
    emboss('M161 20H199V45H161Z',2.6,true)
    g.fillStyle='#867867'
    g.fillRect(165,23,30,19)
    for(let i=0;i<12;i++){
      g.fillStyle=i%2?'#53473e80':'#d3c4ab44'
      g.fillRect(165,24+i*1.46,30,.71)
    }
    for(const radius of [175,179])emboss('M'+(180+radius)+' 180a'+radius+' '+radius+' 0 1 1 -.01 -1Z',2.3,true)
  }
  // Rough sand cast surface with worn, polished centres and rust concentrated
  // in the porosity at the rim. All random choices are local to this plate.
  for(let k=0;k<38;k++){
    const a=r(0,TAU),radius=r(80,190)
    const x=180+radius*cos(a),y=180+radius*sin(a)
    bloom(x,y,r(4,42),r(5,37),['#6e3514','#201810','#7c4a26'][k%3],r(.07,.41))
    for(let j=0;j<14;j++){
      g.fillStyle=j%2?'#5335246a':'#7048305a'
      g.fillRect(x+r(-9,9),y+r(-10,10),r(.47,2),r(.36,1.95))
    }
  }
  for(let k=0;k<8700;k++){
    g.fillStyle=k%3?'#211a1446':'#ebe4db63'
    g.fillRect(r(0,360),r(0,360),r(.44,1.7),r(.36,1.64))
  }
  for(let k=0;k<68;k++){
    g.save();g.translate(r(4,356),r(4,356));g.rotate(r(-1.6,-.34))
    g.fillStyle=k%3?'#d9d8c763':'#251c1473'
    g.fillRect(0,0,r(2,35),r(.2,.85))
    g.restore()
  }
  // Porous iron oxidises in connected patches. The sediment trapped in
  // pits darkens the sheltered side of a raised letter, while shoes buff
  // the crowns of the tread down to cool grey metal.
  const noise=Array.from({length:256*256},()=>r())
  const at=(x,y)=>noise[(Math.floor(x)&255)+((Math.floor(y)&255)<<8)]
  function field(x,y,s){
    x/=s;y/=s
    let u=x-Math.floor(x),v=y-Math.floor(y)
    u=u*u*(3-2*u);v=v*v*(3-2*v)
    return (1-v)*(at(x,y)*(1-u)+at(x+1,y)*u)+v*(at(x,y+1)*(1-u)+at(x+1,y+1)*u)
  }
  const limit=t=>Math.max(0,Math.min(1,t))
  const scratch=r(.25,.61),shift=r(-41,44)
  // Upload a single seeded layer. Readback from the large sign atlas
  // would force a full GPU/CPU synchronisation for two small plates.
  const film=document.createElement('canvas')
  film.width=film.height=272
  const coat=film.getContext('2d'),pixels=coat.createImageData(272,272)
  for(let j=0;j<272;j++)for(let i=0;i<272;i++){
    const x=i*360/272,y=j*360/272
    const a=x-180,b=y-180
    const edge=limit((round?Math.hypot(a,b):Math.max(Math.abs(a),Math.abs(b)))/179)
    const wheel=limit(1-Math.abs(a+b*scratch-shift+11*sin(.042*y))/94)
    const n=.39*field(x,y,46)+.26*field(x,y,17)+.17*field(x,y,8)+.11*field(x,y,3)+.07*r()
    const scratchLine=field(x*2.3+y*.77,y*.13,2.67)
    const oxide=limit(4*(n+.23*edge*edge-.62)-wheel*.79)
    const pit=limit((field(x,y,1.58)+.53*n-.98)*4.8)
    const mud=limit(2.43*(field(x+83,y-21,32)+.45*edge-.952))
    const high=wheel*limit((scratchLine-.29)*1.65)
    // Old oxide is brown scale, not fresh orange bloom.
    const red=41+oxide*60+high*102+mud*11
    const green=36+oxide*21+high*112+mud*21
    const blue=31-oxide*10+high*118+mud*5
    const alpha=.116+.39*oxide+.46*mud+.32*pit+.17*high
    const pos=(j*272+i)*4
    pixels.data[pos]=red*(1-.64*pit)
    pixels.data[pos+1]=green*(1-.66*pit)
    pixels.data[pos+2]=blue*(1-.64*pit)
    pixels.data[pos+3]=255*alpha
  }
  coat.putImageData(pixels,0,0)
  g.drawImage(film,0,0,360,360)
  for(let j=0;j<25;j++){
    const a=r(0,TAU),u=round?1:1/Math.max(Math.abs(cos(a)),Math.abs(sin(a)))
    const x=180+cos(a)*168*u,y=180+sin(a)*168*u
    for(let k=0;k<95;k++){
      const px=x+r(-16,16),py=y+r(-18,18)
      g.fillStyle=['#5f3a20c8','#391f12aa','#462618bd','#7a553686','#302213b5'][k%5]
      g.fillRect(px,py,r(.3,2.93),r(.4,2.27))
    }
  }
  g.restore()
}

export const squarePlate=card('drain/grid','重庆市下水道',344,344,(g,w,h)=>casting(g,w,h,19085,false),0x554a3e)
export const roundPlate=card('drain/plate','市政设施注意保护',344,344,(g,w,h)=>casting(g,w,h,802418,true),0x554a3e)
