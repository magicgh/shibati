import { M, PI, TAU, sin, cos, tint, rng, ink } from './math.js'
import { trim, cylinder, turned } from './interiorProps.js'
import { receipt, cupRing } from './interiorWear.js'
import { bowl, chiliOil, chopsticks, oilDrops, spoon } from './noodlePottery.js'

function condiments(f,x,y,z){
  const q=f.child(x,y,z,.064)
  q.box(0,.006,0,.278,.012,.145,M.plain,0x80281b)
  for(const t of [-1,1]){
    q.box(0,.014,t*.069,.274,.014,.006,M.plain,0xa53627)
    q.box(t*.136,.014,0,.006,.014,.136,M.plain,0xa53627)
  }
  // A reused soy sauce flask, with leftover fragments of a yellow paper label.
  const p=q.child(-.083,.013,.002)
  turned(p,0,0,0,[[0,.032,.49],[.013,.037],[.117,.037],[.129,.034],[.145,.017],[.187,.016]],0x342718,M.glass,16)
  cylinder(p,0,.182,0,.018,.028,0x8d281b,M.plain,12,.0185)
  cylinder(p,0,.209,0,.011,.009,0x612115,M.plain,10,.009)
  for(let i=0;i<12;i++){
    const t=i*TAU/14-.6
    if(i===9)continue
    const pt=(a,h)=>[.0379*sin(a),h,-.0379*cos(a)]
    const strip=(y,h,c)=>p.face(pt(t,y),pt(t+.44,y),pt(t+.44,y+h),pt(t,y+h),M.cloth,c)
    strip(.032+.003*cos(i),.057,0xc4a15e)
    strip(.037,.006,0x7f271e)
    strip(.079,.008,0x7f271e)
  }
  bowl(q,.047,.013,0,.064,'blue')
  chiliOil(q.child(.047,.013,0),.037,.054)
  oilDrops(q,.047,.051,0,.044,11)
  spoon(q,.041,.047,.003,.63,.131)
}

function tissues(f,x,y,z){
  const q=f.child(x,y,z,-.088)
  q.box(0,.043,0,.16,.085,.103,M.cloth,0xb4926e)
  q.panel(0,.031,-.052,.156,.018,M.cloth,0x9a6e4b)
  q.panel(.023,.066,-.052,.048,.026,M.cloth,0x834633)
  q.box(0,.084,0,.163,.011,.106,M.plain,0xcebd96)
  q.floor(0,.091,0,.12,.018,M.plain,0x564633)
  q.face([-.048,.091,0],[.043,.091,0],[.028,.137,.013],[-.039,.142,-.011],M.cloth,0xf0e5ce)
  q.face([-.039,.142,-.011],[.028,.137,.013],[.027,.121,-.019],[-.042,.125,-.04],M.cloth,0xe3dbc3)
}

// An octagonal corner fillet and an actual carrying slot give the little
// injection-moulded stools their familiar profile, including when seen from above.
function lowStool(f,x,z,angle,c){
  const q=f.child(x,.013,z,angle)
  q.barrier(0,0,.328,.328)
  const h=.372
  const edge=[
    [-.821,-1],[0,-1],[.821,-1],[.957,-.956],[1,-.822],[1,0],
    [1,.822],[.957,.956],[.821,1],[0,1],[-.821,1],[-.957,.956],
    [-1,.822],[-1,0],[-1,-.822],[-.957,-.956]
  ]
  const point=(i,s,y)=>{
    const [u,v]=edge[i%edge.length]
    return [u*s,y,v*s]
  }
  const slot=(i,y)=>{
    const a=TAU*(i-5)/16
    return [.041*cos(a),y,.014*sin(a)]
  }
  for(let i=0;i<16;i++){
    const j=i+1
    q.face(slot(i,h),point(i,.146,h),point(j,.146,h),slot(j,h),M.plain,c,[.82,.91,.964,.81])
    q.face(slot(i,h-.018),slot(i,h),slot(j,h),slot(j,h-.018),M.plain,tint(c,.451))
    for(const [y,a,b,s,light] of [
      [h-.009,.153,h,.146,1.13],
      [h-.043,.156,h-.009,.153,.933],
      [h-.048,.157,h-.043,.156,.761]
    ])q.face(point(i,a,y),point(j,a,y),point(j,s,b),point(i,s,b),M.plain,tint(c,light))
  }
  for(let k=0;k<4;k++){
    const p=q.child(0,0,0,k*PI/2)
    for(let t of [-1,1]){
      const a=h-.042
      p.face([t*.164,0,-.164],[t*.121,0,-.164],[t*.077,a,-.148],[t*.148,a,-.148],M.plain,c,[.45,.42,.833,.883])
      p.face([t*.121,0,-.163],[t*.113,0,-.144],[t*.071,a,-.134],[t*.077,a,-.148],M.plain,tint(c,.661))
      p.face([t*.121,.017,-.1645],[t*.161,.017,-.1645],[t*.161,.025,-.164],[t*.121,.025,-.164],M.plain,tint(c,.731))
      p.face([0,a-.038,-.15],[t*.059,a-.046,-.15],[t*.059,a,-.147],[0,a,-.147],M.plain,tint(c,.926))
      p.face([t*.059,a-.046,-.15],[t*.09,a-.089,-.15],[t*.09,a,-.147],[t*.059,a,-.147],M.plain,c)
      p.face([t*.087,a-.087,-.15],[t*.098,a-.153,-.157],[t*.111,a-.026,-.148],[t*.068,a-.031,-.148],M.plain,tint(c,.931))
    }
  }
  q.w.detail(3,()=>{
    const random=rng(8597+Math.round(z*45))
    for(let i=0;i<35;i++){
      const u=random(-.125,.125),v=random(.031,.125)*(i%2?1:-1)
      const l=random(.003,.024)
      q.face([u,h+.0009,v],[u+l,h+.001,v+.009],[u+l,h+.001,v+.0096],[u,h+.0009,v+.0016],M.plain,tint(c,i%4?1.138:.79))
    }
  })
}

function diningTable(f,x,z,y,second){
  const q=f.child(x,y,z),w=.934,d=.512
  q.barrier(0,0,w,d)
  // Old Formica over a chipboard core. Grease darkens the wood where
  // the metal edge band has been rubbed away next to the diner.
  q.box(0,-.018,0,w,.035,d,M.wood,0x916d45,.842,2)
  const c=second?0xc7ad77:0xddc494
  const n=12,m=7
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const u=w*((i+.5)/n-.5),v=d*((j+.5)/m-.5)
    const shadow=(x,z)=>.903-.27*Math.exp(-36*((x-.288)**2+(z+.09)**2))-.19*Math.exp(-71*((x-.322)**2+(z-.156)**2))-.077*Math.exp(-19*((x+.119)**2+z*z))
    q.floor(u,0,v,w/n,d/m,M.glass,c,[-1,1,1,-1].map((side,k)=>shadow(u+side*w/n*.5,v+(k<2?-1:1)*d/m*.5)))
  }
  for(const t of [-1,1]){
    q.box(0,-.013,t*.256,w,.029,.005,M.glass,0x8d8978)
    q.box(t*.467,-.015,0,.005,.031,d,M.glass,0x847d6c)
    q.box(0,-.062,t*.19,.762,.047,.024,M.metal,0x514733)
    q.box(t*.384,-.051,0,.023,.044,.41,M.metal,0x594c38)
    for(let j of [-1,1]){
      q.bar([t*.306,-.052,j*.191],[t*.396,-y+.032,j*.202],.017,M.glass,0x746857,8)
      q.bar([t*.389,-y+.09,j*.201],[t*.396,-y+.012,j*.202],.019,M.plain,0x322924,8,.02,1)
      q.bar([t*.306,-.056,j*.177],[t*.306,-.056,j*.21],.011,M.metal,0x968a79,7,.01,1)
    }
    q.bar([t*.369,-y+.247,-.203],[t*.369,-y+.247,.203],.013,M.glass,0x706659,8)
    q.bar([t*.169,-.045,-.19],[t*.347,-.329,-.19],.011,M.metal,0x857359,6)
  }
  q.w.detail(3,()=>{
    const rand=rng(387+Math.round(z*79))
    for(let i=0;i<18;i++){
      const v=rand(-.239,.229),sz=rand(.002,.018)
      q.face([-.469,v*.014,v-sz],[-.47,-sz,v],[-.469,-.003,v+sz],[-.469,.001,v],M.wood,0x704628)
      q.face([-.467,.0008,v-sz],[-.468+sz,.0009,v],[-.467,.0009,v+sz],[-.457,.0009,v],M.wood,0xa48562)
    }
    for(let i=0;i<24;i++){
      const u=rand(-.414,.123),v=rand(-.19,.183),dx=rand(.012,.084),dz=rand(-.021,.042)
      q.face([u,.001,v],[u+dx,.001,v+dz],[u+dx,.001,v+dz+.0009],[u,.001,v+.0005],
        M.plain,i%3?0xe3d0a9:0x775c3b,.764)
    }
  })
  tissues(q,.112,.001,.181)
  chopsticks(q,.343,.001,.14,second?'red':'steel',second?.45:-.31)
  condiments(q,.284,.001,-.091)
  cupRing(q,-.244,.001,.127,.038,0xb09769)
  oilDrops(q,-.142,.001,-.054,.157,second?26:11)
  if(second){
    lowStool(f,.97,z-.025,-.096,0x287561)
    lowStool(f,x+.039,z,.046,0x923827)
  }else{
    lowStool(f,.953,z+.006,.163,0xaa2f1b)
    lowStool(f,x+.022,z-.027,-.079,0x356d63)
  }
}

function menu(f){
  const width=1.18,h=.985,c=0x243631
  f.box(0,0,-.029,width,h,.043,M.wood,0x62462e)
  f.panel(0,0,-.052,width-.061,h-.061,M.plain,c,1)
  trim(f,0,0,-.052,width,h,.042,0x714729)
  const white=0xd9dab8,gold=0xe7b668
  f.sign(.096,.349,-.056,.221,.105,'二两',c,white,'chalk')
  f.sign(.405,.345,-.056,.217,.109,'三两',c,white,'chalk')
  const rows=[['小面','3','4'],['豌杂','5','6'],['牛肉面','7','9']]
  for(let i=0;i<rows.length;i++){
    const [item,a,b]=rows[i],y=.153-i*.232
    const w=.152*item.length
    f.sign(-.525+w*.5,y-.004*cos(i),-.056,w,.148,item,c,white,'chalk')
    f.sign(.088+.009*sin(i),y+.004*cos(i),-.056,.107,.157,a,c,gold,'chalk')
    f.sign(.395+.011*cos(i),y-.009*sin(i),-.056,.103,.153,b,c,gold,'chalk')
  }
  for(let i=0;i<16;i++){
    const x=i*.062-.495, y=.269+.0019*sin(i)
    f.face([x,y,-.058],[x+.061,y+.002,-.058],[x+.061,y+.0046,-.058],[x,y+.004,-.058],
      M.plain,i%3?0xa7a98f:0x7b8b78)
  }
  f.box(0,-.481,-.088,width+.027,.024,.106,M.wood,0x6c432d)
  f.box(.269,-.446,-.108,.163,.041,.063,M.wood,0x89613a)
  f.box(.269,-.462,-.108,.166,.017,.065,M.cloth,0x39312b)
  f.bar([-.302,-.462,-.096],[-.196,-.462,-.112],.006,M.plain,0xe8e9d1,6,.006,true)
  f.bar([-.237,-.462,-.118],[-.193,-.462,-.091],.006,M.plain,0xeaa470,6,.005,true)
  for(let t of [-1,1]){
    f.bar([t*.524,.424,-.083],[t*.524,.424,-.026],.007,M.metal,0x826e58,6,.009,true)
    f.bar([t*.527,.483,-.027],[0,.709,-.02],.0036,M.metal,0x644334,4)
  }
  f.bar([0,.712,-.035],[0,.712,.032],.007,M.metal,ink,6,.009,true)
  receipt(f,-.774,-.08,-.012,.199,.284)
  receipt(f,-.946,-.143,-.026,.168,.224,0xc1af88)
}

function fridge(f,a,d){
  const w=.751,h=1.798,depth=.55,x=a-.542
  const q=f.child(x,0,d-.316)
  q.barrier(0,0,w,depth)
  for(let t of [-1,1])for(let i of [-1,1])cylinder(q,.312*t,.011,.191*i,.034,.064,0x3c3931,M.metal,6)
  q.box(0,.919,.018,w,h-.064,.506,M.metal,0xaaa99d,.93)
  q.box(0,.919,-.237,w-.012,h-.074,.019,M.plain,0x494741)
  q.box(0,.079,-.23,w-.026,.067,.037,M.metal,0x706959)
  for(let i=0;i<3;i++)q.panel(0,.055+i*.014,-.25,.575,.006,M.plain,0x312b25)
  for(const [lo,hi,s] of [[.114,1.148,1],[1.166,1.778,-1]]){
    const m=(lo+hi)*.5,lim=s<0?lo+.13:hi-.13
    q.box(0,m,-.256,w-.012,hi-lo,.036,M.plain,0xc2c4b5)
    q.panel(0,m,-.275,w-.033,hi-lo-.013,M.metal,0xe5e3ca,[.861,.811,.96,.97])
    q.panel(-.319,lim,-.277,.106,.181,M.plain,0x6b6b60)
    q.panel(-.326,lim,-.279,.064,.158,M.plain,0x363431)
    q.box(-.283,lim,-.29,.037,.197,.031,M.plain,0xc8c9b5)
    q.box(-.283,lim,-.307,.026,.171,.004,M.glass,0xaaa797)
    q.box(.332,lo-.01,-.244,.064,.019,.044,M.metal,0x72736b)
  }
  q.panel(.183,1.662,-.277,.226,.046,M.plain,0x536658)
  for(let j=0;j<5;j++)q.panel(.121+.031*j,1.661,-.279,.021,.019,M.plain,0xc3c6af)
  q.panel(-.239,1.574,-.277,.146,.217,M.plain,0xbdc4ae)
  q.panel(-.239,1.654,-.279,.137,.046,M.plain,0x427664)
  for(let i=0;i<4;i++)q.panel(-.257+.008*i,1.6-i*.018,-.279,.073+.017*i,.013,M.plain,[0x578366,0xb8ba65,0xc39c49,0xc65832][i])
  // A torn shop sticker, a service receipt and a discoloured drain hose.
  q.sign(.167,.813,-.281,.324,.155,'山城啤酒',0x345449,0xe0c89d,'chalk')
  receipt(q,-.151,.669,-.284,.174,.247)
  q.wire([-.387,.103,.121],[-.439,1.965,.252],.328,.008,ink)
  q.box(-.439,1.943,.275,.077,.112,.034,M.plain,0xc9c0a3)
  q.box(-.439,1.928,.247,.044,.043,.035,M.plain,0x464230)
  q.w.detail(3,()=>{
    const rand=rng(219586)
    for(let i=0;i<36;i++){
      const u=rand(-.337,.349),v=rand(.124,.193)
      const r=rand(.002,.016)
      q.face([u-r,v,-.276],[u,v-r*.62,-.276],[u+r,v,-.276],[u+r*.46,v+r*.6,-.276],
        M.plain,i%4===2?0x755239:0xafa991)
    }
  })
}

export function dining(f,a,d){
  const tableX=a-.533,tableY=.748,front=1.096,back=2.288
  diningTable(f,tableX,front,tableY,false)
  diningTable(f,tableX,back,tableY,true)
  menu(f.child(a-.044,1.861,1.503,PI/2))
  fridge(f,a,d)
  return {tableX,front,back,tableY}
}
