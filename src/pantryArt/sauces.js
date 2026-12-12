import { doubanTitle } from './douban.js'
import { cream, white, black, type, rule, letters, timeHonored, batch, bars } from './press.js'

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

export function chilli(a){
  const {rect,oval,curve}=a
  rect(0,0,200,200,0xdd2929)
  const light=a.ctx.createRadialGradient(100,143,1,100,143,68)
  light.addColorStop(0,'#ffd34d');light.addColorStop(.6,'#ff8a2a77');light.addColorStop(1,'#ff9d3000')
  a.ctx.fillStyle=light;a.ctx.fillRect(15,68,170,122)
  rect(0,0,200,22,0x178550)
  rect(0,180,200,20,0xe75126)
  batch(a,2,31,22,133,0x881c17,21)
  batch(a,177,30,21,141,0x851819,22)
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const x=100+55*s,y=54+i*33
    oval(x,y,11.5,14.9,0x792814)
    oval(x,y,10.2,13.7,0xfac857)
    type(a,(s<0?'干香可口':'回味悠长')[i],x,y,12,16,black,{serif:true})
  }
  // Ink on the oval manufacturer's trademark, not a separate billboard.
  oval(100,66,24,38,black);oval(100,66,22,36,0xffc96d)
  curve('M79 72Q95 63 102 71L119 81Q112 102 99 102Q84 100 79 72Z',black)
  curve('M84 70Q98 86 110 72L116 85Q108 103 99 101Q88 98 84 70Z',white)
  oval(100,58,13,19,0xffbe87)
  curve('M86 63Q80 40 98 36C111 34 119 44 113 58L110 48L100 44L93 55Z',black)
  curve('M93 57L97 56M103 56L107 57M98 67Q100 69 104 66',0x723827,1.4)
  type(a,'陶华碧',100,92,24,7,black,{serif:true})
  letters(a,'老干妈',100,117,68,19,black,[[-1,1,-.14],[0,.98,-.02],[1,1.12,.064]],{slant:.13})
  type(a,'油辣椒',100,151,83,32,0x972118,{slant:.16,serif:true,edge:0xffad4a,stroke:4})
  type(a,'净含量 210g',100,189,83,11,black)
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
