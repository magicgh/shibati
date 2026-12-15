import { doubanTitle } from './douban.js'
import { cream, white, black, type, rule, timeHonored, batch, bars } from './press.js'

const scarlet=0xd31c24,brass=0xc59136
// The shoulder and the belly of a classic 430 mL Langzhong bottle have
// separate die cuts. The green-black gaps expose the colour of the glass.
export function vinegar(a){
  const {curve,rect,oval}=a
  rule(a,0,0,200,200,[0x231c15,0x142721,0x28271c,0x131f18,0x26180d])
  const rim='M-2 41L23 40C43 15 69 3 100 3S157 14 177 40L202 41V158L177 159C154 184 134 197 100 197S46 181 23 159L-2 158Z'
  curve(rim,white)
  curve('M-2 46H26Q57 7 100 8Q143 6 175 46H202V154H173Q145 191 100 192Q54 191 26 154H-2Z',brass)
  curve('M-2 50H27Q58 11 100 12Q143 11 173 50H202V150H170Q145 187 100 188Q55 186 28 150H-2Z',white)
  curve('M-2 52H28Q58 14 100 14Q141 14 172 52H202V148H168Q144 185 100 186Q56 184 29 148H-2Z',scarlet)
  oval(100,35,10.5,15,cream)
  oval(100,35,9.4,13.4,scarlet)
  for(let k=-2;k<=2;k++){
    const x=100+k*4
    curve('M100 46Q'+x+' 43 '+x+' '+(k%2?30:27),cream,1.58)
  }
  rect(96,51,8,1.7,cream)
  type(a,'一',70,43,13,3,black)
  type(a,'级',130,43,13,13,black,{serif:true})
  const sizes=[[24,34],[32,39],[25,34]]
  for(const [i,str] of Array.from('保宁醋').entries()){
    const x=100+(i-1)*43,[w,h]=sizes[i]
    type(a,str,x+1,80,w*1.3,h,0x7f491a,{weight:900,edge:0x70401c,stroke:14})
    type(a,str,x,77,w*1.3,h,white,{weight:900,edge:0xcda641,stroke:11})
  }
  type(a,'酿 造 食 醋',100,108,47,9,black)
  type(a,'净含量 430mL',100,124,72,12,black)
  batch(a,3,101,48,43,0x772324,8)
  batch(a,152,100,45,41,0x5d2120,8)
  bars(a,65,133,70,30)
  type(a,'四川保宁醋有限公司',100,171,68,8,cream)
}

export function vinegarCollar(a){
  const {curve}=a
  rule(a,0,0,200,200,[0x253b28,0x0d2519,0x1d2113,0x191d0f])
  curve('M0 0H200V128Q166 129 152 155C130 210 69 210 48 155Q34 129 0 128Z',white)
  curve('M0 11H200V114Q164 119 147 146C126 199 74 200 53 146Q37 119 0 114Z',brass)
  curve('M0 19H200V105Q164 111 143 140C123 191 77 191 57 140Q36 111 0 105Z',scarlet)
  timeHonored(a,85,33,30,43,white)
  type(a,'中华老字号',100,105,100,21,white,{serif:true})
  type(a,'CHINA TIME-HONORED BRAND',100,132,81,8,cream)
}

// White silk-screen on the shop-facing side. The second half of the band
// carries three overlapping golden diamonds, visible through the counter.
function doubanBand(a){
  const {rect,curve,oval}=a
  rect(0,0,200,200,0xda1724)
  rect(0,0,200,38,white)
  rect(0,8,200,14,0x0c7940)
  rect(34,4,16,29,0x188649)
  oval(42,17,6.3,11.2,white)
  curve('M37 16Q41 16 42 22Q44 15 47 16Q45 26 42 26Q38 24 37 16Z',0x1e7740)
  oval(42,12,2.4,3.6,0x197445)
  type(a,'绿色食品',71,15,36,10,white)
  batch(a,53,25,84,7,black,2)
  curve('M0 158C58 159 84 252 200 158V199H0Z',0xf4c43a)
  rect(0,194,200,6,white)
}

export function broad(a) {
  doubanBand(a)
  const {rect,curve,oval}=a
  type(a,'红  油',95,56,47,24,white,{serif:true,slant:.09,turn:-.067})
  doubanTitle(a,white)
  batch(a,165,63,33,86,0x641719,15)
  type(a,'500g',172,166,25,13,cream)
  rect(3,66,19,53,cream)
  type(a,'鹃',12.5,81,12,18,0xa12915,{serif:true})
  type(a,'城',12.5,104,12,18,0xa12915,{serif:true})
  // Tiny workshop vignette with two fermentation crocks and flat lids.
  for(const [x,y] of [[73,164],[112,157],[101,173]]){
    a.rotate(x,y,0,()=>{
      a.curve('M-7 0H7L5 17Q0 22 -5 17Z',0x56261a)
      a.rect(-5,5,10,9,0x832515)
      a.oval(0,0,8,4,0xf2aa28)
      a.oval(0,-2,7,3,0xad5d18)
    })
  }
  curve('M87 157L92 157L91 182L87 182Z M81 157H86V181H82Z',0x272935)
  curve('M80 143L89 141L92 149L99 153L97 157L91 155V169L81 164Z',0xf3ddc2)
  rect(84,148,6,20,0x4a5384)
  oval(85,138,3.6,7,0xf1b185)
  curve('M81 141Q80 127 89 132L89 136L83 136Z',0x412022)
}

export function broadBack(a) {
  doubanBand(a)
  const {rect,curve}=a
  rect(58,45,87,29,white)
  timeHonored(a,61,48,13,23,0xb91726)
  type(a,'中华老字号',109,55,58,12,black,{serif:true})
  type(a,'China Time-honored Brand',109,67,60,5.4,black)
  for(let j=0;j<3;j++){
    const x=100+(j-1)*30
    a.rotate(x,111,0,()=>{
      curve('M-24 2L1 -37L24 1L0 38Z',0x982115)
      curve('M-23 -1L0 -37L23 -1L0 35Z',0xffc829)
      curve('M-21 -1L0 -33L20 -1',0xfce686,2)
      type(a,'鹃城牌'[j],0,-2,21,32,black,{serif:true})
    })
  }
  type(a,'净含量 · 500g',100,166,79,16,white)
  bars(a,4,75,30,57)
  batch(a,161,58,36,84,0x6e180e,13)
}

// 280 g 风味豆豉 paper band, drawn in millimetres on the curved jar so the
// oval keeps its shape. The founder appears only as a flat, simplified
// line portrait inside the yellow oval, never as a photograph.
const lgm=0xd7231c,lgmGold=0xf2c53d,lgmInk=0x1c1310
function band(a,draw){
  a.ctx.save()
  a.ctx.translate(100,0)
  a.ctx.scale(200/119.4,200/55.1)
  a.rect(-60,0,120,56,lgm)
  a.rect(-60,0,120,2.5,white)
  a.rect(-60,2.5,120,.55,lgmGold)
  a.rect(-60,50.9,120,.55,lgmGold)
  a.rect(-60,51.45,120,4,white)
  draw()
  a.ctx.restore()
}
function founder(a){
  const {curve,oval,ctx}=a
  ctx.save()
  ctx.translate(0,24)
  const glow=ctx.createRadialGradient(0,-5,1,0,-2,17)
  glow.addColorStop(0,'#ffe58a');glow.addColorStop(1,'#efbd31')
  ctx.beginPath();ctx.ellipse(0,0,12.6,16.6,0,0,Math.PI*2)
  ctx.fillStyle=glow;ctx.fill()
  // Shoulders and apron end on the oval's own arc.
  curve('M-10.59 9C-8.6 7.6 -6 7.2 -4.4 7.1L4.4 7.1C6 7.2 8.6 7.6 10.59 9A12.6 16.6 0 0 1 -10.59 9Z',0x2a2421)
  curve('M-5.6 9.6L5.6 9.6L5.4 15A12.6 16.6 0 0 1 -5.4 15Z',0xf3f0e4)
  curve('M-8.8 8.6L-5.9 9.7L-5.2 12.6L-8.2 11.4Z M8.8 8.6L5.9 9.7L5.2 12.6L8.2 11.4Z',0xf3f0e4)
  curve('M-2.4 2.6L2.4 2.6L2.7 7.4L-2.7 7.4Z',0xd99d76)
  curve('M-3.7 5.8Q0 7.6 3.7 5.8L4.1 8.6Q0 10.2 -4.1 8.6Z',0x4b3e39)
  oval(-5.5,-2.5,1.05,1.9,0xd59a73)
  oval(5.5,-2.5,1.05,1.9,0xd59a73)
  oval(0,-2.8,5.5,7.1,0xe8b48c)
  oval(-2.2,-.6,1.5,1.1,0xeb9f86)
  oval(2.2,-.6,1.5,1.1,0xeb9f86)
  // Short hair parted on her left and swept across the brow.
  curve('M-6.4 -.8C-7.4 -8.8 -4.3 -11.9 .3 -11.7C5.3 -11.6 7.6 -8.2 6.6 -.9L5.6 -3.6'+
    'C5.3 -6.4 3.7 -7.8 1.1 -8.2C-1.3 -6.9 -3.8 -6.2 -5.5 -3.9Z',lgmInk)
  curve('M-6.4 -.8L-6.6 2.4L-5.4 1.9L-5.5 -3.4Z M6.6 -.9L6.7 2.2L5.6 1.8L5.6 -3.4Z',lgmInk)
  curve('M-3.7 -4.4L-1.4 -4',0x2a1d17,.48)
  curve('M1.4 -4L3.7 -4.4',0x2a1d17,.48)
  curve('M-3.3 -2.8L-1.7 -2.8M1.7 -2.8L3.3 -2.8',lgmInk,.55)
  curve('M-.1 -2.4Q.6 -.6 -.4 .3Q0 .6 .7 .3',0xa96b4c,.34)
  curve('M-1.8 2.1Q0 1.85 1.8 2.1',0x8b3b2f,.5)
  ctx.restore()
}
export function chilli(a){
  band(a,()=>{
    const {oval,curve}=a
    for(let i=0;i<2;i++){
      const x=i?44:-44
      a.rect(x-.4,6,.8,41,lgmGold)
      a.rect(x+(i?1.6:-2.4),6,.8,41,lgmGold)
    }
    oval(0,24,14.2,18.2,white)
    oval(0,24,13.3,17.3,lgmGold)
    oval(0,24,12.7,16.7,0xf5ca3c)
    founder(a)
    type(a,'®',13.4,40.6,2.2,2.2,white)
    for(const [k,ch] of Array.from('风味豆豉').entries()){
      const x=k<2?-28.5:28.5,y=k%2?29.5:15.2
      type(a,ch,x,y,11.4,11.4,white,{serif:true,weight:900,edge:0x4c0806,stroke:11})
    }
    type(a,'油制辣椒',-28.5,39.6,15.5,3.8,0xffd65a,{weight:800})
    type(a,'净含量 280克',28.5,39.6,17,3.4,0xffd65a)
    curve('M-19.5 42.4Q0 40.6 19.5 42.4L19.5 49.4Q0 47.7 -19.5 49.4Z',white)
    curve('M-19.5 42.4L-22.6 44.4L-19.5 46ZM19.5 42.4L22.6 44.4L19.5 46Z',0xe9e2d0)
    type(a,'陶华碧老干妈',0,45.5,33,5.2,lgmInk,{serif:true,weight:900})
    type(a,'贵阳南明老干妈风味食品有限责任公司',0,53.3,52,2.1,lgm)
    type(a,'贵州风味',-51.5,4.9,10,1.9,lgm)
  })
}

export function chilliBack(a){
  band(a,()=>{
    const {rect,curve}=a
    rect(-40,6.5,80,40.5,0xfff6dc)
    rect(-40,6.5,80,.5,lgmGold)
    rect(-40,46.5,80,.5,lgmGold)
    type(a,'风味豆豉油制辣椒',0,11.2,44,4.6,lgm,{serif:true,weight:900})
    type(a,'配料：菜籽油 辣椒 豆豉 花椒 食用盐 味精',-4,17.4,62,2.6,lgmInk)
    batch(a,-36.5,20.4,58,7.4,0x5c3a2c,4)
    type(a,'食用方法：拌饭 拌面 炒菜 蘸食',-11.6,31.6,46,2.6,lgmInk)
    type(a,'贮存：开盖后请冷藏，尽快食用',-11.6,35.4,46,2.6,lgmInk)
    bars(a,24,24,14.5,18,white,lgmInk)
    curve('M-36 39.6H22',lgm,.35)
    type(a,'生产日期见瓶盖',-20.4,42.8,22,2.4,lgm)
    for(const x of [-50,50])Array.from('老干妈').forEach((ch,i)=>
      type(a,ch,x,15+i*11.5,6.6,7.8,0xffd65a,{serif:true,weight:900}))
  })
}

export function sesameOil(a){
  const {oval,rect,curve}=a
  rule(a,0,0,200,200,[0xd2b688,0xf5e9d2,0xffefd2,0xedd4ae])
  for(let i=0;i<13;i++){
    a.rotate(22+((i*61)%160),63+((i*31)%92),i*.47,()=>{
      curve('M-10 2Q-12 -3 -5 -4C1 -17 12 -6 6 1Q3 6 -1 3Q-2 0 3 -1',0xdfc99c,.7)
    })
  }
  curve('M52 18Q100 12 148 18V43Q100 51 52 43Z',0x347434)
  curve('M56 13Q100 9 144 13V39Q100 44 56 39Z',0xc1271b)
  type(a,'乡韵',100,26,70,21,white)
  type(a,'XIANGYUN FOOD',100,44,56,4,cream)
  for(const [i,x] of [100,88,115,102].entries()){
    type(a,'小磨香油'[i],x,63+29*i,65,27,black,{serif:true,turn:-.065,slant:.1})
  }
  oval(62,123,13,17,0x548a35)
  type(a,'芝',62,116,18,11,cream)
  type(a,'麻',62,129,18,11,cream)
  rect(0,171,200,29,0x2d2224)
  type(a,'净含量 220mL',100,179,76,9,white)
  type(a,'商丘市乡味浓食品有限公司',100,191,145,9,white)
}

export function chiliOil(a){
  const {rect,curve,oval,rand}=a
  rect(0,0,200,200,0x851919)
  rule(a,4,6,192,187,[0xffcf4a,0xffb334,0xe15c14],true)
  for(let i=0;i<15;i++)a.rotate(50,97,i*.52,()=>{
    curve('M0 0L29 -17L34 -6Z',0xffe98b)
  })
  oval(50,97,25,45,0xe9a121)
  oval(50,97,22,39,0x8d1c0c)
  for(let i=0;i<55;i++)oval(rand(34,65),rand(71,126),rand(.4,1.1),rand(1,2.6),i%3?0xb9340a:0xf4c14d,i)
  curve('M15 158C49 161 55 136 78 132C89 153 55 177 15 158Z',0xba2e19)
  curve('M72 132L83 132L89 120L93 123L79 145Z',0x386037)
  type(a,'川 味',123,28,44,18,0x912215)
  type(a,'红油',128,87,99,76,0x99200e,{serif:true,edge:cream,slant:.075,stroke:7})
  rect(90,136,87,2,0xa73112)
  type(a,'辣椒调味油',132,157,85,22,0x4e2112)
  type(a,'拌面  拌菜  红油抄手',105,184,128,11,cream)
}
