import { type, letters, white, cream, black, rule, batch, bars, timeHonored, gold } from './press.js'

const riverRed=0xd72a27
function jiangjin(a,x,y,s){
  a.rotate(x,y,0,()=>{
    a.ctx.scale(s,s)
    a.oval(0,0,14,17,white)
    a.oval(0,0,12,14.4,riverRed)
    a.curve('M-8 5V-4M-4 -9V8L-8 11M0 -10V10M7 -8L3 -10V9L8 7M8 0H6',white,2.2)
  })
}

export function lightSpirit(a){
  const {rect}=a
  rect(0,0,200,200,riverRed)
  rect(0,8,200,6,0x652319);rect(0,17,200,2,white)
  rect(0,182,200,3,cream);rect(0,188,200,4,0xc18b46)
  jiangjin(a,101,41,.98)
  batch(a,4,27,43,44,0x87211b,8)
  batch(a,159,28,38,45,0x83201b,7)
  type(a,'注 册',72,44,15,6,cream)
  type(a,'商 标',131,44,15,6,cream)
  type(a,'几 江 牌',102,69,49,12,white)
  letters(a,'江津老白干',102,103,171,41,white,[[0,.78,-.095],[4,1.19,-.12],[2,1.02,-.014],[-2,.77,-.18],[-2,1.1,.035]],{slant:.115})
  type(a,'清香型白酒',107,135,45,8,black)
  bars(a,4,139,46,38)
  timeHonored(a,72,142,9,11,black)
  type(a,'中华老字号',112,147,49,8,black,{serif:true})
  type(a,'重庆市江津酒厂',118,163,107,12,white)
  type(a,'净含量 440mL',119,175,57,7,white)
}

export function lightCollar(a){
  rule(a,0,0,200,200,[0x918978,0xc6b995,0x9d9584])
  const edge='M3 123C3 65 31 6 100 6C164 6 196 68 197 121Q198 195 100 194Q0 194 3 123Z'
  a.curve(edge,riverRed)
  a.curve('M12 119C11 62 40 20 99 20C155 20 188 69 188 116Q190 175 99 178Q9 177 12 119Z',0x8c2d1e,6)
  jiangjin(a,101,75,1.89)
  type(a,'几 江 牌',100,134,103,24,white,{serif:true})
}

function wave(a,x,y,s,c){
  a.rotate(x,y,0,()=>{
    a.ctx.scale(s,s)
    a.curve('M0 3Q-5 6 -11 3C-25 -2 -20 -14 -9 -12C-10 -21 2 -24 8 -16C13 -17 18 -15 19 -9Q26 -8 23 -2Q19 1 3 0L11 -6Q14 -8 11 -10Q1 -15 0 -6Q0 1 -7 -1Q-12 -4 -7 -7',c,2.6)
  })
}
export function spirit(a){
  // A diagonal cut across the lower edge of a red label leaves the
  // frosted glass beneath the calligraphy visible.
  const {rect,curve}=a
  rule(a,0,0,200,200,[0x9c947f,0xc4b399,0xbcb59f,0x9d907d])
  curve('M0 0H200V92L0 184Z',0x741219)
  for(const [x,y,s] of [[7,55,.88],[33,16,.76],[76,44,1.04],[51,71,.86],[93,78,.9],
    [134,88,.84],[175,80,.86],[192,36,.8],[27,124,.97],[69,136,.5],[102,13,.9]])wave(a,x,y,s,0xe3a23a)
  curve('M-6 106Q47 98 72 61C100 19 119 3 166 14L199 33Q141 4 111 43L85 74Q41 116 -6 128',0xbb1e13)
  curve('M0 133Q47 123 84 78C145 6 136 13 207 40M0 80Q26 81 45 37T109 12',0xdf4732,3)
  for(let i=0;i<16;i++)a.oval(15+i*9,111-i*5-10*Math.sin(.45*i),2,3,0xd18026,.6)
  rect(147,81,9,52,0xf2ce73)
  type(a,'中',152,91,7,9,black)
  type(a,'仙',152,104,7,9,black)
  type(a,'酒',152,117,7,9,black)
  type(a,'仙',128,150,38,33,black,{slant:.17,serif:true,turn:-.11})
  rect(149,151,7,10,0xc33121)
  type(a,'浓香型白酒   净含量 500mL',100,181,114,9,black)
  type(a,'重庆诗仙太白酒业',102,193,75,6,black,{serif:true})
}

export function spiritCollar(a){
  rule(a,0,0,200,200,[0x9a9176,0xcfbe9d,0x96917a])
  a.rect(34,7,132,186,0xb41b20)
  a.rect(40,15,120,170,cream)
  a.rect(43,20,114,160,0xbd1b25)
  for(const [i,t] of Array.from('诗仙太白').entries()){
    type(a,t,127-Math.floor(i/2)*54,64+i%2*72,44,54,cream,{serif:true,weight:560})
  }
}

export function riceWine(a){
  const {curve,rect,oval}=a
  rule(a,0,0,200,200,[0xb3af83,0xf1e5c6,0xb6ad89])
  const rim='M51 9Q98 0 151 8C156 27 185 38 184 83C182 130 150 119 143 194H58C50 119 18 124 16 80C15 43 38 28 51 9Z'
  curve(rim,0xc08c3b,8)
  curve(rim,white,4)
  curve(rim,0xae141c)
  for(const x of [48,153])for(const y of [52,79,106])wave(a,x,y,.62,0x841a19)
  oval(100,27,16,13,0x236842)
  curve('M83 34Q104 45 115 17Q113 41 88 39',cream,1.6)
  curve('M90 15Q96 32 113 32',cream,1.4)
  rect(32,61,20,56,0xf1c65d)
  type(a,'孝',42,75,14,19,black,{serif:true})
  type(a,'感',42,101,14,19,black,{serif:true})
  rect(146,66,15,57,0x3a873d)
  Array.from('醪糟酒酿').forEach((t,i)=>type(a,t,153,74+12*i,11,9,cream))
  oval(93,114,33,21,0xeebb4c)
  oval(97,111,33,22,0xb72919)
  for(const [i,t] of Array.from('佬米酒').entries()){
    type(a,t,[97,92,121][i],64+39*i,48,i===1?43:34,0x211a14,{serif:true,edge:white,stroke:7,slant:.1,turn:-.1})
  }
  type(a,'净含量 400克',103,175,57,8,black)
  type(a,'湖北孝感',101,186,62,7,cream)
}

export function riceCollar(a){
  a.rect(0,0,200,200,0xac1b16)
  for(const x of [15,180])for(let j=0;j<4;j++)wave(a,x,j*51+37,.68,0xe2b952)
  type(a,'米酒',100,90,81,59,cream,{serif:true})
  type(a,'孝  感',100,148,65,21,gold)
}

function shanchengSeal(a,x,y,s){
  a.rotate(x,y,0,()=>{
    a.ctx.scale(s,s)
    for(const i of [-1,1]){
      a.oval(14*i,0,11,12,black)
      a.rotate(15*i,2,0,()=>{
        a.ctx.scale(i*.41,.51);wave(a,0,0,1,gold)
      })
    }
    a.oval(0,0,16,17,cream)
    a.oval(0,0,13,14,0xb51b22)
    for(let j=0;j<12;j++)a.rotate(0,0,j*Math.PI/6,()=>a.oval(0,9,1.2,1.8,gold))
    a.oval(0,0,3.7,4,cream)
    type(a,'1958',0,-23,22,8,black,{serif:true})
  })
}

export function beer(a){
  rule(a,0,0,200,200,[0xae722d,0xe7ba65,0xd4a157,0xc5a764,0xbd8732])
  for(let i=0;i<6;i++)wave(a,i*40+2,42,.69,0xf7dc9e)
  shanchengSeal(a,100,42,1.06)
  type(a,'山城啤酒',100,87,166,40,0xbd1920,{serif:true,weight:880,edge:white,stroke:10})
  type(a,'Shancheng Beer',102,129,166,25,0x312335,{serif:true,slant:.36,weight:460})
  for(let j=0;j<9;j++)wave(a,21*j+9,172,.63+Math.sin(j)*.39,cream)
  a.rect(0,179,200,2,0xa7773b)
  a.rect(0,185,48,4,0xaf2c1e)
  a.rect(152,185,48,4,0xaf2c1e)
  type(a,'重庆啤酒股份有限公司',100,188,95,10,black)
}

export function beerCollar(a){
  rule(a,0,0,200,200,[0xa07037,0xe2b75f,0xbf8b42])
  for(let j=0;j<6;j++)type(a,'Shancheng Beer',99,19+j*36,189,14,0xe9ca8c,{serif:true,turn:-.14,slant:.3})
  type(a,'一品',100,43,80,33,0x322e5d,{serif:true,turn:-.05})
  type(a,'山',100,94,49,44,0xa92117,{serif:true,edge:white,stroke:12})
  type(a,'城',100,150,51,51,0xa92117,{serif:true,edge:white,stroke:12})
}
