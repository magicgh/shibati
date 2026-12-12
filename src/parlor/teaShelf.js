import { M, PI, TAU, cos, sin, tint, rng } from '../math.js'
import { cupboard, cylinder, turned, aluminium, basin, pipe, drape } from '../interiorProps.js'
import { art, line, wear, notice } from './ink.js'

const enamel=0xe5dbc0,chrome=0xb5aa8d,blue=0x264967,brown=0x785035
const height=.858
const boilerOffset=[.915,.012]

function transfer(c,w,h){
  const pigments=['#a43a27','#39716c','#cfb587']
  const r=rng(2963)
  for(let i=0;i<3;i++){
    c.save()
    c.translate(i*w/3,0)
    c.beginPath();c.rect(0,0,w/3,h);c.clip()
    c.fillStyle=pigments[i];c.fillRect(0,0,w/3,h)
    if(i===2){
      // Woven cover. Alternate passes darken the over-under joints.
      c.fillStyle='#c39454';c.fillRect(0,0,w/3,h)
      for(let y=0;y<32;y++)for(let x=0;x<16;x++){
        const a=x*w/48,b=y*h/32
        c.fillStyle=(x+y)%2?'#896133':'#986c38';c.fillRect(a,b,w/48,h/32)
        c.fillStyle=(x+y)%2?'#d2a467':'#c9a16e'
        c.fillRect(a+.45,b+.55,w/48-1,h/32-1.2)
        c.fillStyle='#66422b6b'
        c.fillRect(a+(x%4===0?2:1),b+2,r(1,3),r(.3,1.3))
      }
    }else{
      // Two different fired transfers on neighbouring vacuum flasks.
      const stem=(x,y)=>{
        c.beginPath();c.moveTo(56,199);c.quadraticCurveTo(54,159,x,y)
        c.lineWidth=2.4;c.strokeStyle='#bfa662';c.stroke()
        for(let j=0;j<7;j++){
          const t=j/7
          c.beginPath()
          c.ellipse(56+(x-56)*t+(j%2?5:-5),193+(y-192)*t,11,4.8,(j%2?1:-1)*.78,0,TAU)
          c.fillStyle=j%2?'#cab879':'#989758';c.fill()
        }
      }
      const flower=(x,y,k)=>{
        for(let i=0;i<13;i++){
          const a=i*TAU/7
          const l=(i<7?15:7)*k
          c.beginPath()
          c.ellipse(x+l*cos(a),y+l*sin(a),r(7,12)*k,8*k,a,0,TAU)
          c.fillStyle=i<7?'#f2dab2':i%2?'#da9270':'#eab196';c.fill()
        }
        c.fillStyle='#943f23';c.beginPath();c.arc(x,y,6*k,0,TAU);c.fill()
      }
      stem(34,98);stem(88,130)
      if(i){stem(71,63);flower(71,63,.68)}
      flower(34,98,1.09);flower(88,130,.82)
      for(let y of [8,15,219,225]){
        c.fillStyle='#dfc898';c.fillRect(0,y,w/3,2)
      }
      line(c,'长城牌',23,20,81,27,'#e5c790','paint',783,.014)
    }
    c.restore()
  }
  wear(c,w,h,114)
}

function flask(f,kind){
  const col=[0xa13827,0x366865,0xb88f57][kind]
  const dark=tint(col,.67)
  turned(f,0,0,0,[[0,.068,.55],[.012,.081,.78],[.028,.08],[.284,.078],[.296,.077],[.322,.056],[.337,.043]],col,M.plain,12)
  const glaze=art(f,'flasks','长城牌',384,234,transfer)
  const woven=kind===2
  const n=woven?20:9
  for(let i=0;i<n;i++){
    const t=u=>(u/n-.5)*(woven?TAU:1.859)
    const q=(j,v)=>{
      const r=.081-.0017*v
      return [r*sin(t(j)),.024+v*.264,-r*cos(t(j))]
    }
    const u=woven?(2+((i+5)%10)/10)/3:(kind+i/n)/3
    f.face(q(i,0),q(i+1,0),q(i+1,1),q(i,1),M.sign,0xffffff,.84+.16*cos(t(i)+.25),
      glaze(u,.006,1/(3*(woven?10:n)),.988))
  }
  for(let h of [.02,.284,.335])cylinder(f,0,h,0,h>.32?.047:.082,.008,woven?0x85633d:chrome,M.metal,13,h>.32?.046:.082,false)
  const cork=kind===1
  cylinder(f,0,.341,0,cork?.035:.048,cork?.024:.056,cork?0xa57b43:enamel,cork?M.wood:M.plain,11,cork?.039:.045)
  if(!cork)cylinder(f,0,.393,0,.046,.005,tint(enamel,.79),M.plain,11,.045)
  pipe(f,[[.057,.304,0],[.108,.278,0],[.12,.255,0],[.12,.13,0],[.106,.112,0],[.079,.112,0]],.0115,dark,M.plain,7)
  for(let s of [-1,1])f.bar([0,.261,s*.076],[0,.261,s*.087],.009,M.metal,0xaca384,7,.006,1)
  const pivot=k=>[.012*sin(k),.263+.166*sin(k),.087*cos(k)]
  for(let i=0;i<10;i++){
    f.bar(pivot(PI*i/10),pivot(PI*(i+1)/10),i===4||i===5?.007:.0029,M.metal,0x6f5b44,4)
  }
}

function boiler(f){
  // A double-skinned electric hot-water urn with a level tube and lever tap.
  for(let a of [.65,2.74,4.84])cylinder(f,.103*cos(a),0,.103*sin(a),.024,.041,0x2e2721,M.plain,8,.019)
  cylinder(f,0,.027,0,.139,.059,0x452d20,M.plain,15,.151,1)
  aluminium(f,[[.079,.143,.7],[.093,.156],[.114,.151],[.42,.15],[.432,.158],[.449,.151]],0xb9b4a5,21)
  for(let [a,b] of [[.098,.113],[.387,.394],[.419,.434]])cylinder(f,0,a,0,.154,b-a,0xa09882,M.metal,17,.154,false)
  cylinder(f,0,.446,0,.158,.026,chrome,M.metal,17,.082,1)
  cylinder(f,0,.47,0,.038,.028,0x382f24,M.plain,10,.045,1)
  for(let s of [-1,1]){
    const x=s*.146
    pipe(f,[[x,.341,0],[x+s*.055,.341,0],[x+s*.059,.389,0],[x,.389,0]],.0094,0x3d3227,M.plain,5)
  }
  f.box(.086,.261,-.131,.033,.242,.024,M.plain,0x544941)
  f.box(.086,.261,-.146,.018,.23,.006,M.glass,0x9da997)
  f.box(.086,.214,-.151,.011,.133,.006,M.glass,0x769a97)
  for(let i=0;i<8;i++)f.panel(.083,.166+i*.027,-.156,.008,.0016,M.plain,0x5d4630)
  f.bar([0,.162,-.136],[0,.162,-.222],.016,M.plain,0xcabc9d,9,.015,true)
  cylinder(f,0,.131,-.212,.012,.067,0xc9bba2,M.plain,8,.019)
  f.box(0,.204,-.195,.031,.019,.062,M.plain,0x9d3222)
  const mark=art(f,'water','开水',103,58,(c,w,h)=>{
    c.fillStyle='#862a17';c.fillRect(0,0,w,h)
    line(c,'开水',7,6,89,47,'#e8d8ad','paint',279,.017)
    wear(c,w,h,387)
  })
  for(let j=0;j<4;j++){
    const edge=(i,y)=>[.152*sin((i-2)*.161),y,-.152*cos((i-2)*.161)]
    f.face(edge(j,.279),edge(j+1,.279),edge(j+1,.332),edge(j,.332),M.sign,0xffffff,1,mark(.25*j,0,.25,1))
  }
  f.box(0,.055,-.146,.062,.038,.012,M.plain,0x1a1714)
  for(let i of [-1,1])f.bar([i*.016,.053,-.151],[i*.016,.053,-.158],.007,M.plain,i<0?0xab3420:0x538557,8,.007,1)
}

function caseStock(f,variant){
  const text=['双喜麻将','手搓牌','麻将'][variant]
  const face=art(f,'case'+variant,text,204,48,(c,w,h)=>{
    c.fillStyle=['#692421','#335547','#805231'][variant]
    c.fillRect(0,0,w,h)
    c.strokeStyle='#c9a449';c.lineWidth=1.8;c.strokeRect(4,4,w-8,h-8)
    line(c,text,28,7,148,34,'#f3d589',variant===1?'pen':'paint',485+variant,.014)
    wear(c,w,h,1548+variant)
  })
  const col=[0x70261d,0x355649,0x724d34][variant]
  f.box(0,.0425,0,.329,.085,.19,M.cloth,col)
  f.box(0,.054,0,.334,.006,.193,M.metal,0xae8952)
  f.panel(0,.041,-.0975,.288,.068,M.sign,0xffffff,1,face())
  for(let s of [-1,1])f.box(s*.133,.048,-.099,.016,.029,.007,M.metal,0xcdaa5d)
}

function mug(f,i){
  const body=i%3===1?0xb3c3ab:enamel,rim=i%2?blue:0x793127
  cylinder(f,0,0,0,.044,.111,body,M.plain,16,.052,false)
  cylinder(f,0,.106,0,.053,.006,rim,M.plain,16,.054,1)
  cylinder(f,0,.112,0,.057,.009,body,M.plain,16,.038,1)
  cylinder(f,0,.12,0,.01,.014,rim,M.plain,8,.012,1)
  pipe(f,[[.047,.091,0],[.072,.091,0],[.08,.078,0],[.078,.038,0],[.068,.026,0],[.044,.026,0]],.0059,body,M.plain,5)
  const letters=['陈','黄','李','杨','王','张','周','方']
  const stamps=art(f,'initials','茶杯',248,34,(c,w,h)=>{
    c.fillStyle='#e2cea3';c.fillRect(0,0,w,h)
    letters.forEach((s,j)=>line(c,s,31*j+2,3,27,28,j%2?'#363d43':'#873926','pen',312+j,.02))
  })
  // Bend the paper initials over the same two facets as the enamel body.
  // Their edges used to stand several millimetres away from the metal.
  const point=(k,y)=>{
    const a=k*PI/8,r=.0444+.008*y/.111
    return [r*sin(a),y,-r*cos(a)]
  }
  for(let j=0;j<2;j++){
    f.face(point(j-1,.043),point(j,.043),point(j,.081),point(j-1,.081),
      M.sticker,0xffffff,.96,stamps((i+j/2)/8,0,1/16,1))
  }
}

function rack(f){
  const width=1.66
  for(let y of [1.526,1.792,2.034]){
    f.box(0,y-.013,-.122,width,.026,.231,M.wood,brown)
    f.box(0,y-.029,-.229,width,.018,.027,M.wood,0x593923)
  }
  for(let s of [-1,1]){
    const x=s*(width/2-.018)
    f.box(x,1.751,-.118,.036,.62,.217,M.wood,0x633e24)
    f.bar([x,1.302,-.014],[x,1.481,-.197],.012,M.metal,0x664c32,5)
    f.box(x,1.572,-.032,.038,.643,.023,M.wood,brown)
    for(let h of [1.317,1.853]){
      f.bar([x,h,.002],[x,h,-.046],.006,M.metal,0x594435,6,.008,1)
      f.box(x,h,-.011,.041,.06,.026,M.wood,0x4d3524)
    }
  }
  const r=rng(7523)
  for(let i=0;i<8;i++)mug(f.child((i-3.54)*.188,1.526,-.127+r(-.017,.017),r(-.272,.29)),i)
  for(let i=0;i<4;i++){
    const p=f.child((i-1.5)*.384,1.792,-.119,r(-.045,.043))
    caseStock(p,i%3)
    if(i===1||i===3)caseStock(p.child(.014,.085,-.011,.029),i===1?2:0)
  }
  notice(f.child(-.368,2.26,-.009),.516,.176,'notice-water',['开水自取'],278,true)
}

export function teaShelf(f,a,d){
  const x=a-1.476,z=d-.286
  const cabinet=f.child(x,0,z)
  const covered=[[-.921,.03,.152],[-.458,.061,.091],[-.232,.063,.087],[.028,.03,.091],[.422,-.09,.118],[.915,.012,.158]]
  cupboard(cabinet,0,0,2.61,.49,height,0x795338,M.wood,4,covered)
  cabinet.box(0,.012,0,2.497,.006,.398,M.wood,0x453829,.61,6)
  const top=cabinet.child(0,height,0)
  const kettle=top.child(boilerOffset[0],0,boilerOffset[1])
  boiler(kettle)
  // Connect the cord above the splash rail and let the excess loop down.
  const power=cabinet.child(1.204,1.316,.251)
  power.box(0,0,0,.099,.113,.068,M.plain,0xa99475)
  power.box(0,0,-.043,.049,.046,.039,M.plain,0x27221a)
  power.wire([0,0,-.046],[-.176,-.39,-.152],.156,.007,0x39312a,10)
  power.bar([0,.04,.023],[0,1.386,.023],.009,M.plain,0xb8ad8b,6)
  for(let i=0;i<3;i++){
    const loc=covered[i+1]
    flask(top.child(loc[0],0,loc[1],[.2,-.237,.078][i]),i)
  }
  basin(top,-.921,0,.03,.175,0xcfdbc5)
  cylinder(top,-.921,.086,.03,.177,.005,0x244c72,M.plain,16,.176,false)
  for(let i=0;i<3;i++){
    const a=TAU*i/3
    cylinder(top,-.921+.07*cos(a),.02,.03+.07*sin(a),.041,.107,0xadbaad,M.glass,10,.034)
  }
  drape(top,-1.193,.008,-.274,.183,.396,0x558281)
  top.box(-1.193,.004,-.201,.183,.008,.175,M.cloth,0x558281)
  rack(f.child(x-.27,0,d-.002))
}

export function boil(f,a,d,c,open,steam){
  const x=a-1.476,z=d-.286
  const top=f.child(x,height,z)
  const hot=open&&c.hour<21.5
  if(hot){
    const pot=top.child(boilerOffset[0],0,boilerOffset[1])
    steam.push({pos:pot.at(.041,.466,-.084),heat:'kettle',radius:.033,weight:c.temp<16?.63:.31})
    pot.bar([-.016,.053,-.158],[-.016,.053,-.16],.006,M.light,0xda3b18,8,.006,1)
  }
}
