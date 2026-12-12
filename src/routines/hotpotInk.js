import {addCard,cardUV} from '../inkAtlas.js'
import {jot} from '../handwriting.js'
import {M,TAU,rng,sin,cos} from '../math.js'

// Seven procedural swatches, registered once. Local UVs stay on the material
// as the sides of the folded leaves and ribbons turn away from the viewer.
const prefix='cq5/hotpot/'
function gradient(c,w,stops){
  const g=c.createLinearGradient(0,0,w,0)
  for(const [at,col] of stops)g.addColorStop(at,col)
  return g
}
function dot(c,x,y,w,h,col,a=0){
  c.fillStyle=col
  c.beginPath()
  c.ellipse(x,y,w,h,a,0,TAU)
  c.fill()
}
function line(c,path,col,w){
  c.strokeStyle=col
  c.lineWidth=w
  c.stroke(new Path2D(path))
}
function swatch(name,w,h,base,seed,draw,W=w,H=h){
  addCard(prefix+name,W,H,c=>{
    c.scale(W/w,H/h)
    const r=rng(seed)
    c.fillStyle=gradient(c,w,base)
    c.fillRect(0,0,w,h)
    c.lineCap='round'
    c.lineJoin='round'
    draw(c,r,w,h)
    for(let i=0;i<w*h*.026;i++){
      c.fillStyle=i%3?'#fff6ce11':'#340f0913'
      c.fillRect(r(0,w),r(0,h),r(.4,1.3),r(.25,1.75))
    }
  })
}

swatch('tripe',144,174,[[0,'#d1b08b'],[.06,'#92826a'],[.34,'#6d6052'],
  [.64,'#584c3f'],[.94,'#826e57'],[1,'#d4b896']],7091,(c,r,w,h)=>{
  // The smooth tissue along each torn edge has fewer projections than
  // the thick centre of the stomach leaf. Growth follows shallow creases.
  for(let i=0;i<27;i++){
    const x=r(0,w)
    line(c,'M'+x+' 0 q-8 26 0 49 t-3 61 t3 68',i%2?'#d7c29c26':'#21191522',r(.8,4))
  }
  for(let i=0;i<2839;i++){
    const y=r(-1,h+1),x=r(3,w-3)+2.5*sin(y*.086)
    const d=r(.66,1.7),a=.54+.28*sin(x*.088)+r(-.42,.29)
    dot(c,x-.25,y+.79,d,d*1.47,'#2a201cc7',a)
    dot(c,x,y,d*.91,d*1.25,i%6?'#766653':'#a79174',a)
    dot(c,x+.16,y-.66,d*.65,d*.46,i%4?'#d4b594':'#ab9782',a)
    if(!(i%7))dot(c,x-.14,y-.93,d*.4,d*.33,'#fff7ce',a)
  }
},128,148)

swatch('meat',80,184,[[0,'#b54934'],[.17,'#bf3929'],[.44,'#dc4f39'],
  [.78,'#a3221a'],[1,'#cb6551']],7875,(c,r,w,h)=>{
  for(let i=0;i<174;i++){
    const x=r(-5,w+7),y=r(0,h+20)
    line(c,'M'+x+' '+y+'q-10 -9 0 -25t-3 -28',i%2?'#ffb59333':'#61150a42',r(.47,1.81))
  }
  // Curved, tapering seams of fat rather than parallel printed stripes.
  for(const [s,d] of [
    ['M75 -3Q63 20 73 42T67 93T74 150L80 187',7],
    ['M74 38C63 54 44 25 27 20S5 16 0 11',2.8],
    ['M22 20Q13 11 15 0M36 26Q41 10 25 3M44 30Q50 19 49 13',1.3],
    ['M-4 91Q25 85 36 98T84 116M27 92Q29 109 45 117T75 154',2.4],
    ['M61 140Q37 147 20 124T-3 98M44 106Q47 112 56 114',1.4],
    ['M4 186Q24 155 -3 127',4.2]
  ]){
    line(c,s,'#76301b49',d+3.5)
    line(c,s,'#ffcaa4ba',d+1.1)
    line(c,s,'#f5ceb8',d*.6)
  }
  for(let i=0;i<22;i++)dot(c,r(0,w),r(0,h),r(.3,1.2),r(1,4),'#ffebda87',r(.2,.68))
},68,147)

swatch('duck',54,200,[[0,'#bf7c68'],[.13,'#ecb295'],[.24,'#ffd6b6'],
  [.39,'#e5a588'],[.64,'#f9cbaa'],[.84,'#efb09d'],[1,'#c47e65']],6751,(c,r,w,h)=>{
  for(let i=0;i<71;i++){
    const x=r(-3,w),y=r(0,h+108)
    line(c,'M'+x+' '+y+'q-2 -11 1 -29t-2 -33t1 -51',i%3?'#fff7dc4a':'#ad413344',r(.42,1.5))
  }
  for(const y of [43,90,154]){
    const x=r(8,w-3)
    line(c,'M'+x+' '+y+'q-1 -13 -8 -18t-2 -16m2 16l-9 -2','#bd44354d',.88)
  }
  for(let i=0;i<22;i++)dot(c,r(0,w),r(0,h),r(.32,1.36),r(.9,5),'#fffcf1b2',r(-.2,.24))
},40,150)

swatch('leaf',94,178,[[0,'#3f6c24'],[.26,'#669534'],[.49,'#96b73e'],
  [.53,'#81a63c'],[.78,'#527729'],[1,'#426721']],331,(c,r,w)=>{
  const g=c.createLinearGradient(0,0,0,178)
  g.addColorStop(0,'#062902a1');g.addColorStop(.51,'#39652543');g.addColorStop(1,'#eff7b8c6')
  c.fillStyle=g
  c.fillRect(0,0,w,178)
  for(const sign of [-1,1])for(let i=0;i<11;i++){
    const y=i*15+25+r(-4,4)
    const points='M47 '+y+'q'+(19*sign)+' -5 '+(29*sign)+' -17t'+(23*sign)+' -23'
    line(c,points,'#2540105b',2.65)
    line(c,points,'#f8ffaf80',.44+i*.073)
    for(let k=0;k<5;k++){
      const x=47+sign*(13+k*4)
      line(c,'M'+x+' '+(y-3-k*3)+' l'+sign*r(7,13)+' '+r(-10,2),'#d4ef8e6a',.71)
    }
  }
  line(c,'M46 187Q47 96 46 59L47 1','#b0d378',2.45)
  line(c,'M48 180Q45 142 46 122','#e4f2ab',5.2)
  for(let i=0;i<146;i++)dot(c,r(0,w),r(0,159),r(.5,2.4),r(.53,1.18),i%6?'#0a290c38':'#eafacc58')
},80,154)

swatch('curd',72,159,[[0,'#cca16d'],[.18,'#ebcb80'],[.71,'#ebc78a'],
  [1,'#c38c4b']],93813,(c,r,w,h)=>{
  for(let i=0;i<56;i++){
    const y=r(0,h)
    line(c,'M0 '+y+'q13 -6 26 1t31 0t24 -4',i%3?'#fff5c647':'#8d572332',r(.45,1.5))
  }
  for(let i=0;i<1167;i++){
    const x=r(0,w),y=r(0,h)
    dot(c,x,y,r(.29,1.55),r(.28,.77),i%3?'#935b2527':'#fff9c670',r(-.43,.34))
  }
},54,131)

// The late pot no longer rolls. Red oil separates into translucent pools
// with a ragged orange line of foam at the iron grid and around the rim.
swatch('settled',172,172,[[0,'#4d180f'],[.46,'#91260e'],[1,'#571608']],9724,(c,r,w,h)=>{
  for(let i=0;i<670;i++){
    const x=r(-4,w+4),y=r(-4,h+4),s=r(1,13)
    dot(c,x,y,s,s*r(.35,1.02),i%3?'#50100233':'#b63b1344',r(-2,2))
  }
  for(let i=0;i<200;i++){
    const x=r(0,w),y=r(0,h)
    const t=r(0,TAU)
    const p=c.createLinearGradient(x,y,x+7,y+3)
    p.addColorStop(0,'#ee832874')
    p.addColorStop(.29,'#da471593')
    p.addColorStop(1,'#93250699')
    dot(c,x,y,r(.91,8),r(.85,3),p,t)
  }
  for(let j=0;j<65;j++){
    const a=r(0,TAU),d=r(74,83)
    let x=86+cos(a)*d,y=86+sin(a)*d
    if(j%2){
      x=(j%3?60:112)+r(-1,1)
      y=r(4,169)
      if(j%5<2)[x,y]=[y,x]
    }
    for(let i=0;i<14;i++){
      x+=r(-1.59,1.48);y+=r(-1.34,1.14)
      const b=r(.22,1.41)
      dot(c,x,y,b,b*.93,i%4?'#f7a33b8e':'#e37518b3')
      dot(c,x,y+.168,b*.74,b*.69,'#843108b5')
      if(i%3===0)dot(c,x-.2,y-.16,b*.38,.236,'#ffe29eb6')
    }
  }
  for(let i=0;i<220;i++){
    const x=r(0,w),y=r(0,h),a=r(0,TAU)
    dot(c,x,y,r(.27,1.14),r(.19,.76),i%5?'#311105c5':'#e2902eb2',a)
    if(i%4===0)dot(c,x-.18,y-.21,.49,.32,'#ffe2b68c')
  }
})

// Both carbon copies fit in a single atlas cell. Dishes and prices follow
// the chalkboard in this room. Character paths come from the street's pen.
swatch('note',188,134,[[0,'#e6d3a3'],[.49,'#f2eac8'],[.5,'#ecd7b8'],[1,'#f6e6bd']],5745,(c,r)=>{
  for(let j=0;j<2;j++){
    c.save()
    c.translate(94*j,0)
    c.strokeStyle='#bc595b90'
    c.lineWidth=.68
    c.strokeRect(6,26,82,97)
    line(c,'M60 26v97M6 44h82M6 63h82M6 82h82M6 101h82','#b44f4c85',.65)
    const pen=j?'#3c395d':'#193a57'
    const note=j?[['鸭肠','8'],['牛肉','10'],['豆皮','3'],['青菜','2']]:
      [['毛肚','12'],['鸭肠','8'],['青菜','2'],['豆皮','3']]
    jot(c,j?'二桌':'一桌',9,5,35,18,pen,'pen',1062+j*119,.004)
    for(let i=0;i<4;i++){
      const h=27+i*18.9
      jot(c,note[i][0],r(9,14),h,35,18.2,pen,'pen',336+i*141+j*384,.004)
      jot(c,note[i][1],r(63,68),h,note[i][1].length*9.6,17,pen,'pen',813+i*317+j*98,.004)
      if(i!==j+1)line(c,'M45 '+(h+8)+'l3 5 11 -11','#ae2f37dc',1.44)
    }
    jot(c,'加',12,105,17,16,pen,'pen',345+109*j,.005)
    jot(c,j?'毛肚':'肉片',33,104,32,18,pen,'pen',813+j*309,.005)
    line(c,'M4 126Q40 121 84 127','#1a24497d',.95)
    dot(c,r(21,72),5,1.9,2.2,'#75421bb4')
    c.restore()
  }
})

export function paint(signs,id,fallback){
  const tile=cardUV(signs,prefix+id)
  if(!tile)return (f,a,b,c,d,light)=>f.face(a,b,c,d,M.plain,fallback,light)
  const [x,y,w,h]=tile
  return (f,a,b,c,d,light,u,v,du,dv,normals)=>{
    const uv=[x+w*u,y+h*v,w*du,h*dv]
    if(normals)f.w.emit(f.at(...a),f.at(...b),f.at(...c),f.at(...d),M.sign,0xffffff,light,uv,normals)
    else f.face(a,b,c,d,M.sign,0xffffff,light,uv)
  }
}
