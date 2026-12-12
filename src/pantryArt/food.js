import { type, cream, white, black, gold, blossom, rule, batch } from './press.js'

export function pickles(a){
  const {curve,rect,oval,rand}=a
  rule(a,0,0,200,200,[0xe8aa24,0xf8df6c,0xf7b82d])
  curve('M2 66L198 93V23Q146 -9 0 22Z',0x9d2120)
  type(a,'乌江',101,48,98,48,cream,{slant:.08,serif:true,turn:-.073})
  type(a,'涪陵榨菜',99,102,144,32,0x3c341d,{serif:true})
  oval(102,150,76,28,0xbb7e20);oval(100,146,74,25,white)
  for(let k=0;k<44;k++)a.rotate(rand(48,147),rand(137,159),rand(-.7,.73),()=>{
    curve('M-14 -2Q-2 -5 19 -2L13 2Q-1 2 -16 3Z',k%9?k%3?0x846323:0xb29129:0xb22210)
  })
  rect(0,182,200,17,0xbc231a)
  type(a,'脆口榨菜丝   80克',102,191,117,10,cream)
}

export function sugar(a){
  const {curve,oval,rect,rand}=a
  rule(a,0,0,200,200,[0xd1c9ac,0xfffbe1,0xe4dfc7])
  for(let i=0;i<247;i++)rect(rand(0,200),rand(0,200),rand(1,4),rand(1,3),i%3?0xf7f2db:0xe7dec2)
  for(let i=0;i<4;i++)a.rotate(127+12*i,169,.39+i*.063,()=>{
    rect(0,-124,8,124,0x6d833e)
    for(let n=0;n<6;n++)rect(-1,-n*22-6,10,2,0x394f1e)
    curve('M3 -83Q-26 -157 -69 -119Q-19 -135 3 -83',0x657e36)
    curve('M4 -87Q21 -152 37 -123Q21 -135 4 -87',0x749644)
  })
  for(const y of [9,180])rect(1,y,198,6,0xad2b23)
  oval(99,44,45,19,0xb2211c)
  type(a,'一级',99,43,51,23,white,{serif:true})
  type(a,'白砂糖',96,95,160,49,0xab261e,{edge:white,stroke:8})
  type(a,'白砂糖  500克',62,149,85,12,0xa6361a)
  batch(a,14,161,89,13,black,3)
}

export function biscuits(a){
  const {curve,oval,rect}=a
  rule(a,0,0,200,200,[0xbe2e1d,0xe63a20,0xbb1915])
  rect(0,9,200,3,gold);rect(0,185,200,3,gold)
  curve('M-5 105Q72 130 94 103Q157 66 209 110V159Q139 128 73 154Q41 175 -4 155Z',0xffedbc)
  oval(54,33,41,19,cream)
  oval(54,33,38,17,0x0f6041)
  type(a,'嘉士利',54,31,61,15,white,{slant:.11})
  type(a,'牛奶饼干',99,68,172,37,0xffdf94,{serif:true,slant:.11,turn:-.1,edge:0x8d2316,stroke:9})
  type(a,'MILK BISCUIT',83,95,95,8,white,{turn:-.1,edge:0x8d2316,stroke:10})
  for(const [x,y,t] of [[112,134,.23],[111,127,.22],[77,134,-.23]]){
    a.rotate(x,y,t,()=>{
      rect(-37,-19,74,47,0xa96022)
      rect(-36,-22,72,43,0xe4a844)
      rect(-32,-18,64,35,0xc88632)
      rect(-30,-16,60,31,0xf5c972)
      for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)oval(i*11,j*10,1.9,1.4,0x955d1e)
    })
  }
  type(a,'香脆饼干  115g',125,174,107,11,cream)
}

export function sesame(a){
  const {rect,curve,oval,rand}=a
  rule(a,0,0,200,200,[0x542926,0xc3a79b,0x291f24,0x201b21],true)
  for(let j=0;j<380;j++)oval(rand(0,200),rand(0,120),rand(.4,1.5),rand(1,5),j%4?0x382221:0x947465,j*.15)
  rect(0,13,200,3,cream)
  rect(24,44,149,60,0xe8c54a);rect(27,47,143,54,0x20171a)
  oval(100,43,39,22,0xf5d666);oval(100,43,36,20,0x23141a)
  curve('M65 49L84 31L89 52L112 58L122 32L135 54L108 61L71 52Z',0x993526)
  oval(84,39,6,7,0xeab576);oval(114,39,8,9,0xcd8a60)
  type(a,'南方黑芝麻',99,76,125,21,0xfce775)
  type(a,'NANFANG BLACK SESAME',99,92,116,6,cream)
  type(a,'黑芝麻糊',92,121,113,20,white,{edge:black,stroke:10})
  curve('M120 165Q139 142 200 109L200 126Q163 167 140 175Q108 180 120 165Z',0xdad4e1)
  oval(139,161,21,9,black,-.43)
  curve('M0 176Q66 138 119 163C151 203 174 194 202 176V202H0Z',0xfdd625)
  type(a,'经典配方',56,177,79,16,white,{slant:.11,edge:0x631d1d,stroke:12,turn:-.24})
}

export function jasmine(a){
  const {curve,oval,rect}=a
  rect(0,0,200,200,0x41632e)
  for(let i=0;i<14;i++)a.rotate(100+70*Math.cos(i*.53),101+73*Math.sin(i*.53),i*.53,()=>{
    oval(0,0,12,28,i%2?0x214e2c:0x779344)
    curve('M0 -26L0 25',0xb2b05d,.97)
  })
  for(const [x,y,s] of [[37,40,23],[75,23,17],[29,117,21],[170,76,19],[146,168,29],[172,126,12]])blossom(a,x,y,s,white,0xe7ca65,7)
  rect(69,25,62,149,0xf2d48c);rect(72,28,56,143,0xfaf2ca)
  for(const [i,t] of Array.from('茉莉花茶').entries())type(a,t,99,48+i*34,41,29,0x1e4228,{serif:true,turn:-.061})
  rect(57,119,13,37,0xaf2818)
  type(a,'花',63,129,9,11,white,{serif:true})
  type(a,'茶',63,144,9,11,white,{serif:true})
  type(a,'净重 100克',99,187,61,9,cream)
}

export function tea(a){
  const {curve,oval,rect}=a
  rule(a,0,0,200,200,[0x172432,0x1d2d40,0x111b27])
  rect(9,7,182,186,0xb78a44);rect(11,9,178,182,0x152438)
  // A little gold-foil boat in the mist between the two banks.
  const far='M11 127Q27 124 32 118T42 117C69 134 63 124 78 123Q82 111 91 116Q110 130 118 124T137 124Q152 130 167 117Q177 109 189 116'
  curve(far+'V166H11Z',0x596562)
  curve(far,0xb18f5e,1.2)
  curve('M11 143Q39 133 64 140T127 139Q166 134 189 140V168H11Z',0x95876a)
  curve('M11 122Q30 109 35 127Q39 134 48 135C55 127 62 127 68 136L97 144L11 164Z',0x2d424d)
  curve('M189 120Q167 118 169 134Q147 118 143 137L124 142L189 148Z',0x243842)
  curve('M11 144L45 143L64 149L76 151L48 160L11 166ZM189 139Q181 135 173 141T153 151L129 163L189 168Z',0x192538)
  curve('M14 141H44M62 135H83M58 143H93M108 134H138M128 137H146M132 147H155M107 161H139M56 163H83M76 157H118',0xe7bf6a,1.26)
  curve('M90 150L118 149L113 154H94ZM103 133V148H91Q96 137 103 133ZM105 136L113 146H105Z',0x142335)
  curve('M11 170H189',0xb78645,1.4)
  type(a,'山 城 牌',57,31,64,16,cream,{serif:true})
  oval(152,37,26,22,0x8c6230);oval(152,37,23,20,0xdcb558);oval(152,37,19,16,0xac7c2b)
  type(a,'1983',152,37,30,11,cream)
  type(a,'重庆沱茶',99,80,155,33,0xf4ce7b,{serif:true,weight:650})
  type(a,'CHONGQING TUOCHA',100,104,132,7,0xe2b95a,{serif:true,weight:440})
  type(a,'重庆茶厂   100克',98,181,111,12,cream)
}

export function powder(a){
  const {oval,rect,curve}=a
  rule(a,0,0,200,200,[0xe28320,0xffc135,0xf09015])
  rect(0,7,200,4,cream)
  for(let k=0;k<10;k++)a.rotate(100,84,k*.633,()=>curve('M0 0L-12 -67L14 -67Z',0xffd959))
  oval(100,64,82,33,0xa81817)
  oval(100,61,79,29,0xed2d10)
  type(a,'乐口福',98,61,126,30,white,{slant:.07,serif:true,turn:-.084})
  type(a,'麦乳精',98,111,113,21,0x612c17,{serif:true})
  oval(141,151,19,15,cream);oval(143,151,11,10,0xc27121)
  curve('M53 138H139L123 176H70Z',white)
  oval(96,138,44,12,cream);oval(96,138,38,9,0x71351c)
  curve('M68 137Q95 128 117 138Q102 131 92 142Z',0xc58c5a)
  rect(0,180,200,17,0x952817)
  type(a,'麦芽可可固体饮料',98,188,118,10,white)
}

export function malt(a){
  const {oval,rect,curve}=a
  rect(0,0,200,200,0xf6eaba)
  rect(0,0,200,8,0xbc3a11)
  curve('M0 176Q125 145 200 82V200H0Z',0xe86512)
  for(const [x,y,r] of [[56,118,35],[122,103,41],[155,133,30]]){
    oval(x,y,r,r*.78,0xd15410);oval(x-2,y-2,r*.96,r*.74,0xf59511)
    oval(x-6,y-r*.42,r*.38,r*.14,0xffc84b,-.3)
    oval(x+17,y-r*.78,r*.55,r*.215,0x287348,-.52)
  }
  curve('M40 147Q80 181 119 139C99 184 56 185 40 147Z',0xffd254)
  type(a,'糖水桔子',98,41,156,35,0xc53216,{serif:true,slant:.07})
  type(a,'MANDARIN ORANGES',96,69,116,9,0x245532)
  type(a,'桔子罐头',125,184,105,13,cream)
}

export function moon(a){
  const {oval,curve,rect}=a
  rule(a,0,0,200,200,[0x771917,0xb8281a,0xad1919,0x741918])
  oval(108,96,75,75,0xd69941)
  oval(107,94,71,71,0xf7ce6b)
  for(const [x,y] of [[18,69],[175,128],[38,142]])a.rotate(x,y,0,()=>{
    curve('M-32 3H37Q44 -4 23 -4Q24 -14 6 -10Q-6 -22 -12 -8Q-21 -11 -22 -4Q-42 -6 -32 3Z',0xffddb2)
  })
  for(let j=0;j<5;j++)blossom(a,158+28*Math.sin(j*2),57+j*7,j%2?9:14,0xa11d18,0xffcd45)
  rect(12,9,48,19,0xe3ba73)
  type(a,'华生园',36,18,43,11,0x821a10,{serif:true})
  type(a,'中',95,67,59,48,0x711e12,{serif:true,slant:.15})
  type(a,'秋',115,119,62,56,0x711e12,{serif:true,slant:.14})
  type(a,'五 仁 月 饼',100,182,109,16,cream,{serif:true})
}
