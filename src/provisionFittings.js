import { M, PI, cos, sin, ink, tint } from './math.js'
import { pipe, cylinder, aluminium, anchor, trim } from './interiorProps.js'
import { wornEdge, cupRing } from './interiorWear.js'
import { receipt } from './brands/receipts.js'
import { panel, ink as art } from './provisionArt.js'
import { price, carton, tin, jar, softDrink, candyJar, shippingBox, sticker, residue } from './provisionStock.js'
import { shelvesAt, stations } from './provisionService.js'
import { doorstep, coolerMarks, freezerMarks, cashier } from './brands/entry.js'
import pastry from './brands/pastry.js'

const cream=0xd5cfb0, brass=0xb49b67, rubber=0x282722

function phone(q){
  const p=q.child(-.563,0,.049,-.117)
  const red=0xaa2618
  p.box(0,.022,0,.24,.044,.213,M.plain,0x781d16)
  p.box(0,.052,0,.247,.052,.214,M.plain,red)
  p.box(0,.079,.036,.219,.042,.118,M.plain,0x971d14)
  p.box(0,.084,-.05,.149,.022,.093,M.plain,0x691f14)
  p.floor(.086,.08,-.051,.023,.085,M.cloth,0xe3cfa5)
  for(let i=-2;i<=2;i++)p.floor(.087,.081,-.051+i*.013,.011,.004,M.plain,0x4a342b)
  p.floor(0,.102,.015,.109,.02,M.cloth,0xd5c09b)
  p.floor(0,.103,.016,.092,.008,M.plain,0x484637)
  for(let i=0;i<4;i++)for(let j=-1;j<=1;j++){
    const x=.039*j,z=-.018-.021*i
    p.box(x,.099,z,.031,.012,.015,M.plain,i===3&&j?0xa98457:cream)
    const [m,c,uv]=art(p,'buttons',(j+1)/3,(3-i)/4,1/3,1/4)
    p.floor(x,.106,z,.029,.014,m,c,.92,uv)
  }
  // Curved red receiver with two flared Bakelite ends.
  p.bar([-.096,.141,.065],[.096,.141,.065],.021,M.plain,red,9)
  for(const t of [-1,1]){
    const x=t*.099
    cylinder(p,x,.09,.065,.041,.015,0x692219,M.plain,11,.043)
    cylinder(p,x,.105,.065,.044,.029,red,M.plain,11,.037)
    cylinder(p,x,.134,.065,.037,.024,0xb52b18,M.plain,11,.022)
    cylinder(p,x,.157,.065,.022,.007,0xc4381f,M.plain,11,.015)
  }
  p.w.detail(3,()=>{
    const cord=[[.133,.118,.065],[.152,.102,.061]]
    for(let i=0;i<57;i++){
      const t=1.143*i
      cord.push([.156+.009*cos(t),.092-.00128*i,.056+.009*sin(t)])
    }
    cord.push([.131,.026,.056],[.116,.03,.052])
    pipe(p,cord,.0026,0x671c13,M.plain,3)
  })
  p.wire([-.137,.116,.058],[-.147,.021,.212],.013,.003,0x612419,6)
  p.wire([-.147,.021,.212],[-.249,.231,.274],.097,.003,ink,6)
  const pad=q.child(-.539,0,-.221,.128)
  pad.box(0,.012,0,.166,.024,.201,M.cloth,0xd6be8d)
  pad.box(-.078,.013,0,.018,.028,.208,M.cloth,0x684239)
  const [mat,col,uv]=art(pad,'passbook')
  pad.floor(.004,.024,0,.145,.194,mat,col,1,uv)
  pad.bar([.016,.029,-.063],[.094,.03,.053],.005,M.plain,0x253f59,6,.005,1)
  pad.bar([.016,.029,-.063],[.005,.029,-.078],.005,M.metal,0xb9975c,5,.0007)
  cupRing(q,-.074,.001,.283,.052,0x897657)
  const slip=q.child(.692,.001,-.19,-.092)
  slip.box(0,.001,0,.119,.002,.158,M.cloth,0x97805e)
  const [m,c,tex]=art(slip,'accounts')
  slip.floor(0,.0025,0,.117,.156,m,c,.976,tex)
  slip.bar([.027,.006,.046],[.083,.007,-.064],.0036,M.plain,0x803f2d,5,.0036,1)
  slip.bar([.027,.006,.046],[.022,.006,.055],.0036,M.plain,0xd1b977,5,.0008)
}

function tillGoods(q){
  for(let j=0;j<2;j++)for(let i=0;i<10;i++){
    const x=(i-4.5)*.135,y=.226+.217*j
    if(j===0){
      if(i>=4&&i<7)continue // The peach-slice display fills these three bays.
      if(i<4){
        // A depth-first stack on the shopkeeper's side leaves the narrow
        // ingredients panel visible behind the row closest to the glass.
        const [cx,cz,angle]=[[-.608,-.193,.082],[-.438,-.171,1.681],[-.236,-.187,-.165],[-.493,.032,.106]][i]
        carton(q,cx,y,cz,.121,.149,.168,'biscuits',angle)
      }else carton(q,x,y,[-.209,-.146,-.218][i-7],.121,.149,.168,'tea',[.064,-.071,.123][i-7])
    }
    else if(i<3){
      // One carton has sold. The 0.8 mm glued seam supports the next box.
      const front=[-.215,-.129,-.202][i]
      for(let k=0;k<(i===1?2:3);k++){
        carton(q,x,y+.0468*k,front+.009*sin(7*i+2*k),.119,.046,.114,'haw',.076*cos(k+i*3.1))
      }
    }else if(i<7){
      tin(q,x,y,[-.211,-.097,-.234,-.192][i-3],i===6?'powder':'malt',.058,.139,[.14,1.192,-.361,.196][i-3])
    }else {
      // The jar at the return end shows the gold diamonds on the reverse.
      jar(q,x,y,[-.232,-.246,-.209][i-7],i===7?'chilli':'broad',[.23,-.087,PI-.286][i-7],.054,.137)
      if(i===7)jar(q,x+.023,y,-.126,'chilli',-.41,.049,.134)
    }
  }
  // The upper display is deep enough for one spare row. Only the front
  // bottles face the street. Keep the worn sliding-door catch unobstructed.
  tin(q,-.608,.658,-.171,'powder',.067,.196,.12)
  softDrink(q,-.481,.658,-.218,'vinegar',-.057,.241,.037)
  softDrink(q,-.453,.658,-.114,'vinegar',2.864,.241,.037,.77)
  softDrink(q,-.379,.658,-.237,'sesameOil',.157,.239,.04)
  softDrink(q,-.289,.658,-.209,'chiliOil',-.237,.217,.041)
  for(let i=3;i<6;i++){
    const x=(i-4)*.152,z=-.17+.017*sin(i*3.7)
    carton(q,x,.658,i===4?.065:z,.137,.19,.182,'tea',i===4?-.46:.074*cos(i))
  }
  // Equal care for the return face, seen from inside the door.
  const side=q.child(.574,0,.089,-PI/2)
  for(let j=0;j<3;j++){
    const y=[.226,.443,.658][j]
    for(let i=-1;i<=1;i++){
      if(!j){
        for(let k=0;k<3;k++)pastry(side.child(.107*i+.004*sin(i*39+k),y,-.043+.038*k,.065*cos(i*11+k)),
          {variant:'single',seed:i+2,lite:true})
      }else carton(side,.107*i,y,.035*cos(i*81+j*2),.098,.147,.135,j===1?'biscuits':'tea',.056*sin(i*79+j))
    }
  }
  cashier(q)
  // The slips overlap the 9 mm glass channel, with a submillimetre inset.
  for(const [x,y,k] of [[-.376,.212,6],[.466,.429,8],[-.463,.644,'vinegar'],[-.316,.644,10],[.337,.644,'rice']])price(q,x,y,-.3373,k,y===.212?.084:.104)
}

function register(f,a){
  const q=f.child(-a+.846,0,.79)
  const wood=0x775437
  q.barrier(0,0,1.547,.72)
  // Worn runners bear on the actual 9 mm tiled surface.
  q.box(0,.0955,0,1.47,.173,.674,M.plank,0x60402a)
  q.box(0,.058,0,1.496,.063,.692,M.wood,0x453424)
  q.box(0,.572,.317,1.457,.706,.041,M.plank,0x5a3f2b)
  q.box(0,.943,0,1.547,.056,.72,M.plain,0x99a383,1,6)
  const [m,c,uv]=art(q,'counter')
  q.floor(0,.971,0,1.547,.72,m,c,1,uv)
  q.box(0,.928,0,1.55,.025,.723,M.wood,wood,1,2)
  q.box(0,.959,0,1.551,.008,.725,M.glass,0xc3c6af,1,6)
  for(const t of [-1,1]){
    q.box(-.729,.558,t*.327,.041,.789,.039,M.wood,wood)
    q.box(.729,.558,t*.327,.041,.789,.039,M.wood,wood)
    q.box(t*.239,.556,-.325,.015,.745,.019,M.plain,0xa6956b)
  }
  for(const y of [.226,.443,.658]){
    q.box(0,y-.014,0,1.48,.028,.661,M.wood,wood,1,1)
    q.box(0,y-.011,-.332,1.48,.014,.009,M.glass,0x848d79)
  }
  const rear=q.child(0,0,.34,PI)
  for(let i=-1;i<=1;i++){
    const x=i*.476
    rear.box(x,.554,0,.469,.691,.025,M.plank,tint(wood,.92+.07*sin(i*1.8)))
    rear.box(x-.159,.612,-.025,.024,.137,.016,M.metal,0xb09060)
    trim(rear,x,.55,-.016,.422,.651,.018,0x604027)
  }
  q.w.detail(2,()=>{
    tillGoods(q)
    sticker(q,.498,.866,-.33585,.289,.093,'credit',-.034)
    residue(q,-.565,.887,-.34,.118,.031,0xb59861)
    for(let i=-1;i<=1;i++){
      const x=i*.474
      q.box(x,.169,-.341,.427,.047,.009,M.wood,0x65462e)
      q.panel(x,.186,-.347,.413,.006,M.plain,0xac895e)
    }
    wornEdge(q,0,.946,-.363,1.52,wood)
    // Hairline reflections on the clear sliding doors leave the stock visible.
    for(const x of [-.681,.566,.59]){
      q.face([x,.238,-.339],[x+.006,.238,-.339],[x+.084,.883,-.339],[x+.081,.883,-.339],M.glass,0xb5b99a,.693)
    }
    const top=q.child(0,.971,0)
    phone(top)
    candyJar(top,-.299,0,-.131)
  })
  anchor(q,'supplies','goods',.238,.971,0,{width:.812,depth:.576})
}

function phoneSign(f,a){
  const q=f.child(-a+.245,0,-.137)
  q.barrier(0,-.022,.268,.139)
  q.box(0,1.52,-.033,.265,.821,.055,M.wood,0x244f43)
  q.sign(0,1.52,-.064,.241,.795,'公用电话',0x2c6353,0xf0dfac,'vertical')
  for(const y of [1.195,1.844])q.box(0,y,.027,.121,.038,.082,M.metal,0x765337)
  const socket=f.child(-a+.027,0,1.084,-PI/2)
  socket.box(0,1.209,0,.096,.099,.044,M.plain,0xc4b794)
  socket.panel(0,1.209,-.024,.047,.041,M.plain,0x483821)
  socket.panel(0,1.21,-.026,.028,.023,M.plain,0xb5a37b)
  socket.bar([0,1.247,0],[0,2.412,0],.0045,M.plain,0x5f5039,5)
  socket.wire([0,2.412,0],[-.862,2.778,.012],.119,.005,ink,9)
  for(let i=0;i<4;i++)socket.box(0,1.426+.276*i,-.002,.025,.012,.013,M.plain,0x786a52)
  // An enamel call-rate placard is fixed to the inner door jamb.
  const p=f.child(-a+.346,0,.108,-PI/2)
  p.box(0,1.43,0,.306,.402,.021,M.metal,0x456759)
  panel(p,'call',0,1.43,-.012,.296,.384)
  for(const x of [-.128,.128])for(const y of [1.259,1.598])p.panel(x,y,-.014,.009,.009,M.plain,0x684c34)
}

function fridge(q){
  const red=0xaf2d22
  q.barrier(0,0,.686,.612)
  q.box(0,.99,.241,.674,1.937,.098,M.plain,0x882621)
  q.box(0,.153,0,.68,.244,.581,M.plain,red)
  q.box(0,.152,-.287,.617,.171,.026,M.plain,0x672a24)
  for(let i=-3;i<=3;i++)q.panel(-.023,.151+.019*i,-.302,.47,.009,M.plain,0x301d19)
  q.panel(.258,.158,-.304,.041,.054,M.plain,0xeaceac)
  q.panel(.258,.158,-.305,.03,.034,M.night,0xb7351c)
  q.box(0,1.832,0,.68,.259,.582,M.plain,red)
  q.box(0,1.837,-.293,.647,.208,.017,M.plain,0x6e271f)
  panel(q,'soda',0,1.84,-.305,.624,.188,1.27)
  q.panel(0,.988,.19,.604,1.43,M.glass,0x94a992,[.6,.56,.92,.89])
  for(const side of [-1,1]){
    q.box(side*.309,.989,0,.061,1.459,.571,M.plain,red)
    q.box(side*.275,.987,-.01,.01,1.416,.507,M.plain,0x8a9e8e)
    q.box(side*.292,.986,-.281,.057,1.454,.029,M.plain,rubber)
    q.box(side*.291,.985,-.3,.041,1.451,.015,M.glass,0xb3b9a6)
    q.box(0,.987+side*.71,-.286,.591,.041,.031,M.plain,rubber)
    q.box(0,.986+side*.712,-.302,.581,.026,.018,M.glass,0x959888)
    q.box(side*.247,.0375,0,.099,.057,.527,M.plain,0x2a211e)
  }
  for(const y of shelvesAt){
    q.box(0,y-.013,.006,.56,.026,.46,M.plain,0xd1d6bf)
    q.box(0,y-.018,-.23,.534,.032,.019,M.glass,0x658980)
    q.bar([-.269,y+.024,-.222],[.271,y+.024,-.222],.003,M.glass,0x838e7c,4)
    for(let i=-8;i<=8;i++)q.floor(.031*i,y+.0007,-.006,.004,.423,M.glass,0xabbaa9)
  }
  pipe(q,[[-.291,.881,-.298],[-.291,.902,-.345],[-.291,1.308,-.345],[-.291,1.331,-.298]],.014,rubber,M.plain,8)
  q.lamp(.02,1.383,-.242,.042,1.24,1.33)
  for(let j=0;j<2;j++){
    const x=.102+.026*j
    q.face([x,.316,-.295],[x+.004,.316,-.295],[x+.118,1.642,-.295],[x+.116,1.649,-.295],M.glass,0xbed6c8,.678)
  }
  const side=q.child(-.342,0,0,PI/2)
  panel(side,'enamel',0,.995,.0005,.557,1.898,.978)
  coolerMarks(q,side)
  for(let k=0;k<8;k++)side.panel(-.079,.272+.018*k,-.002,.274,.006,M.plain,0x59221b)
  q.w.detail(2,()=>{
    sticker(q,.103,1.633,-.2965,.239,.084,'deposit',-.026)
    sticker(side,.057,.709,.00055,.206,.116,'repairSlip',.033)
    residue(q,.054,.173,-.304,.106,.024,0xb4ab8a)
    const rear=q.child(0,0,.292,PI)
    rear.box(0,.922,0,.519,1.461,.018,M.plain,0x413e34)
    for(let k=-6;k<=6;k++){
      rear.box(.039*k,.913,-.014,.007,1.381,.008,M.metal,0x4d4d3d)
    }
    for(let k=0;k<11;k++)rear.box(0,.27+.123*k,-.017,.492,.007,.011,M.metal,0x32332d)
    rear.box(0,.201,-.016,.513,.192,.026,M.metal,0x534638)
    rear.wire([-.175,.191,-.022],[-.714,.167,-.038],.126,.007,ink,8)
    shippingBox(q,.031,1.9615,0,.53,.28,.377,0,.038)
    // Brittle red paint has come off in patches around the push bar.
    for(let k=0;k<17;k++){
      side.panel(.258+.008*sin(41*k),.668+.04*k,-.001,.008+.014*cos(k)**2,.002+.004*sin(k)**2,M.metal,0x6b4937)
    }
  })
}

function freezer(q){
  q.barrier(0,0,1.179,.722)
  for(const x of [-.457,.457])for(const z of [-.254,.254]){
    q.bar([x,.009,z],[x,.0305,z],.039,M.plain,rubber,8,.033)
  }
  q.box(0,.109,0,1.109,.157,.659,M.plain,0x51584f)
  q.box(0,.431,0,1.151,.701,.694,M.plain,0xb8bda1)
  q.box(0,.766,0,1.169,.089,.718,M.plain,0x255866)
  q.box(0,.707,0,1.157,.011,.702,M.glass,0x788d83)
  for(let j=0;j<3;j++){
    const u=.166+.023*j
    q.panel(u,.755,-.361,.006,.052,M.glass,0x8eaca6)
  }
  q.box(0,.811,0,1.175,.028,.723,M.glass,0xd1d7bd)
  for(const t of [-1,1]){
    q.box(t*.285,.84,0,.564,.032,.648,M.plain,0x72928d)
    q.floor(t*.285,.857,0,.534,.616,M.glass,0x477074)
    q.box(t*.512,.861,-.103,.03,.019,.139,M.plain,0xe9e5d2)
  }
  panel(q,'compressor',0,.402,-.348,1.146,.621)
  q.panel(-.268,.426,-.349,.359,.212,M.cloth,0xb29b72)
  sticker(q,-.266,.43,-.34865,.353,.201,'ice',.022)
  sticker(q,.117,.456,-.34765,.261,.315,'iceMenu',-.044)
  q.panel(.391,.512,-.349,.177,.061,M.plain,0x927856)
  q.panel(.391,.512,-.35,.154,.033,M.cloth,0xb5a985)
  q.panel(.411,.248,-.349,.211,.224,M.plain,0x979578)
  for(let i=0;i<10;i++)q.panel(.413,.163+.019*i,-.35,.173,.008,M.plain,0x57584b)
  q.panel(-.469,.179,-.351,.067,.037,M.plain,0x625543)
  q.panel(-.472,.178,-.353,.026,.019,M.night,0x8da347)
  q.w.detail(2,()=>freezerMarks(q))
}

function hanging(rail){
  const c=0x5e503c
  rail.bar([-.619,0,0],[.628,0,0],.012,M.metal,c,7,.012,true)
  for(const t of [-1,1]){
    const x=t*.562
    rail.bar([x,.627,.039],[x,.005,0],.004,M.plain,ink,4)
    rail.box(x,0,0,.022,.041,.032,M.metal,brass)
  }
}

export function scale(f,x,y,z){
  const q=f.child(x,y,z,-.109),steel=0x879287
  const blue=0x366064
  q.box(0,.017,0,.349,.031,.243,M.plain,0x345253)
  q.box(0,.033,0,.34,.017,.227,M.glass,0x8a9480)
  q.box(0,.167,.017,.222,.249,.169,M.plain,blue)
  q.bar([0,.174,.072],[0,.174,-.087],.145,M.plain,blue,32,.153)
  q.box(0,.174,-.093,.304,.304,.032,M.plain,blue)
  panel(q,'dial',0,.174,-.11,.293,.293)
  // Raised spun bezel with an overhanging inner lip and four recessed screws.
  for(let j=0;j<42;j++){
    const p=(k,r,z)=>[r*cos(PI*k/21),.174+r*sin(PI*k/21),z]
    q.face(p(j,.15,-.11),p(j+1,.15,-.11),p(j+1,.146,-.12),p(j,.146,-.12),M.glass,steel)
    q.face(p(j,.146,-.12),p(j+1,.146,-.12),p(j+1,.142,-.119),p(j,.142,-.119),M.glass,0xb6baaa)
    q.face(p(j,.142,-.119),p(j+1,.142,-.119),p(j+1,.142,-.111),p(j,.142,-.111),M.plain,0x4a453a)
  }
  for(const x of [-.135,.135])for(const y of [.041,.309]){
    q.bar([x,y,-.109],[x,y,-.113],.005,M.glass,0xad9c79,8,.005,1)
    q.panel(x,y,-.1135,.008,.0015,M.plain,rubber)
  }
  cylinder(q,0,.301,.02,.049,.062,steel,M.glass,11,.03)
  // The central spindle hides a 1 mm recess under the pan. Give the first
  // strip a real edge so its flat normals survive on the WebGPU path.
  aluminium(q.child(0,.352,.022),[[0,.001,.65],[0,.109],[.022,.168],[.051,.208],[.06,.215],[.062,.207],[.017,.138],[.009,.116],[.009,0]],0xafafa1,23)
  q.bar([-.104,.047,.003],[-.186,.049,.003],.012,M.metal,brass,8,.017,1)
}

export function fittings(f,a){
  const s=stations(f,a)
  register(f,a)
  phoneSign(f,a)
  f.w.detail(2,()=>doorstep(f,a))
  fridge(s.cooler)
  freezer(s.freezer)
  hanging(s.rail)
  const wall=f.child(a-.037,0,1.642,PI/2)
  wall.box(-.11,1.638,0,.698,.901,.026,M.wood,0x835934)
  panel(wall,'colaPoster',-.112,1.64,-.015,.658,.868)
  receipt(wall,.339,1.469,-.016,.178,.247)
  receipt(wall,.344,1.779,-.016,.179,.261)
  wall.wire([-.363,2.087,.002],[.155,2.087,.002],-.111,.003,ink,5)
}
