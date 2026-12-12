import { cream, white, black, type, rule, blossom, batch, bars } from './press.js'

// Six Master's green faceted bottle has two distinct labels with metallic
// turquoise margins and a tapered panel on the neck above the shoulder.
export function cooling(a){
  const {rect,curve,oval}=a
  rule(a,0,0,200,200,[0x0b5a37,0x198255,0x0d6433,0x125e3e])
  for(const y of [2,188])rule(a,0,y,200,10,[0x238364,0x6fcaba,0x85dfc0,0x2e9868])
  const frame='M47 23H153Q159 29 172 31V169Q156 170 153 178H47Q44 170 28 169V31Q41 29 47 23Z'
  curve(frame,0xb5eee1,7)
  curve(frame,0x2f8554,3.6)
  curve(frame,0xd4f0dc)
  rect(52,35,96,130,0xe0f0d8)
  rule(a,52,35,96,130,[0xe0f0d8,0xb4dfc9,0x67c8b3],true)
  for(const x of [37,163])for(let i=0;i<8;i++)a.rotate(x,44+15*i,0,()=>{
    curve('M0 -7Q13 -3 1 2Q-11 5 0 8M0 -3L1 -1',0x46926a,1.7)
  })
  type(a,'经典花露水',100,44,83,9,0x076441,{serif:true})
  type(a,'六',99,74,64,37,white,{serif:true,edge:0x097349,stroke:11,slant:.14,turn:-.08})
  type(a,'神',99,112,70,39,white,{serif:true,edge:0x097349,stroke:11,slant:.14,turn:.072})
  oval(141,125,5,3,0x0a6947)
  type(a,'花露水',100,154,62,12,0x0e5038)
  type(a,'195mL',100,170,45,7,0x084433)
}

export function coolingCollar(a){
  rule(a,0,0,200,200,[0x248757,0x49bd9c,0x33805a])
  a.oval(100,100,95,89,0xa4dfca)
  a.oval(100,100,86,45,0xb49144)
  type(a,'六 神',100,102,134,42,0x20683c,{edge:cream,stroke:7,serif:true,slant:.17})
  type(a,'经典配方',100,37,85,19,0x276046)
  type(a,'花 露 水',100,165,82,18,0x235541)
}

// Adjacent bottles from the same maker have different plastic, lower
// cartouches, pearl-stamp heads and comb motifs.
function flowerMark(a,col,ink){
  for(let i=0;i<6;i++)a.rotate(100,29,(i-2.5)*.88,()=>{
    a.curve('M-2 0C-23 -16 3 -22 7 -12Q9 -7 3 -1Z',col)
    a.curve('M1 -4L2 -9',ink,1)
  })
  a.oval(100,29,6,4,ink)
  for(let i=0;i<4;i++)a.rect(92+i,29+i*3,16-i*2,2,col)
  type(a,'BEE & FLOWER',100,50,85,8,col,{serif:true,weight:460})
  type(a,'蜂 花',100,64,54,14,col,{serif:true,weight:660})
}
function silhouette(a,c){
  a.curve('M77 155Q83 143 77 138L73 137L74 133L68 132L74 127L72 118Q96 109 100 124Q101 131 95 136L88 145L88 148Z',c)
  a.curve('M69 118Q80 107 97 116Q106 123 98 132L88 140L91 127L78 119Z',0xb02b1d)
}
export function shampoo(a){
  const {curve,rect}=a
  rule(a,0,0,200,200,[0x922310,0xbe1713,0xc81614,0xa5100d])
  rect(0,0,200,1,0xee5b30)
  flowerMark(a,white,0xb62915)
  type(a,'SHAMPOO',100,85,92,12,cream,{weight:500})
  type(a,'洗 发 精',100,102,105,16,white,{weight:500})
  for(let i=0;i<9;i++){
    a.rotate(76,158-i,0,()=>{
      curve('M0 0Q21 -20 72 -39',i%3===0?white:0xf59a8a,1)
    })
  }
  silhouette(a,white)
  type(a,'适用于油性、中性发质',100,174,120,7,cream)
  type(a,'净含量 450ml',100,188,87,11,cream)
}
export function conditioner(a){
  const {curve,oval,rect}=a
  rule(a,0,0,200,200,[0xd9ae29,0xffef75,0xffea55,0xf3c537])
  rect(0,0,200,2,0xf1e3ac)
  flowerMark(a,0x8c540f,0xf8cc48)
  type(a,'CONDITIONER',100,85,114,9,0x88602a,{weight:600})
  type(a,'小麦蛋白护发素',100,99,148,14,0x654314,{serif:true})
  oval(99,137,51,26,0xbb9125)
  oval(99,137,47,24,0xffea6b)
  curve('M65 158L76 148L146 116L159 115L143 126L80 156Z',0x6ab587)
  for(let i=0;i<7;i++)curve('M'+(69+i*10)+' 160l24 -28',0xaad19d,1)
  silhouette(a,cream)
  type(a,'净含量 450ml',99,185,90,11,0x714c21)
}

export function bathInfo(a){
  a.rect(8,10,184,180,0xa4bba4)
  a.rect(10,12,180,176,0xfff8dc)
  type(a,'使用说明',63,32,80,17,0x325645)
  batch(a,22,50,153,43,0x445645,6)
  type(a,'上海',40,110,31,12,0x445645)
  batch(a,61,103,102,14,0x636648,2)
  bars(a,84,125,91,52)
  a.curve('M27 161L48 127L56 142M50 131L67 164H47M54 159H25L31 149',0x4c8765,3)
}

export function tooth(a){
  const {rect,curve}=a,blue=0x175e9c
  rule(a,0,0,200,200,[0x9abccb,0xf0f6e8,0xe6f7f7,0x84c3dc],true)
  curve('M0 141Q38 52 106 133T200 59V200H0Z',blue)
  curve('M0 144Q46 56 105 134T200 59',white,4)
  curve('M0 165Q45 72 111 150T200 98',0x69bacc,6)
  rect(6,13,28,24,0xaf221b)
  type(a,'登康',20,25,22,16,white)
  type(a,'冷酸灵',74,93,99,90,0x084981,{slant:.142,edge:white,stroke:10})
  type(a,'抗过敏牙膏',158,69,50,28,blue)
  type(a,'重庆登康口腔护理用品',112,177,93,14,white)
  type(a,'120g',180,165,24,21,white)
}

export function herb(a){
  const {curve,rect,oval}=a
  rule(a,0,0,200,200,[0x145039,0x399049,0x23613f],true)
  for(let i=0;i<9;i++)a.rotate(161,132,i*1.37,()=>{
    oval(18,0,21,9,i%2?0x89b65a:0x499459)
    rect(0,0,40,.89,0xb1ce83)
  })
  curve('M1 110Q70 179 129 84Q179 7 202 14V0H0Z',cream)
  curve('M0 107Q72 180 128 82Q162 33 200 12',0xd09e38,4)
  rect(5,16,24,88,0x962d25)
  type(a,'柳州',17,58,18,37,cream,{serif:true})
  type(a,'两面针',89,84,97,77,0x12472c,{serif:true,slant:.12,edge:white,stroke:8})
  type(a,'中药牙膏',70,165,68,28,cream)
  type(a,'120g',184,166,24,16,cream)
}

export function soap(a){
  const {curve,rect,oval}=a
  rule(a,0,0,200,200,[0xdb8f20,0xffda33,0xffec72,0xe8bb24])
  curve('M0 54Q40 34 104 69T200 28V0H0Z',0x197941)
  curve('M0 169Q34 122 100 167T200 122V200H0Z',0x116141)
  oval(40,98,33,69,white);oval(40,98,30,62,0x198349)
  curve('M11 84L28 74L43 98L40 67L56 92L51 71L69 84L49 110L48 135L35 120L20 144L27 111Z',white)
  type(a,'雕牌',104,99,63,76,0xb71b15,{slant:.08,edge:white,stroke:10})
  type(a,'透明皂',164,91,42,31,0x194f3a)
  type(a,'202g',162,123,22,12,0x226246)
  rect(6,11,53,3,0xeed669)
  type(a,'纳爱斯',172,176,34,16,white)
}

export function suds(a){
  const {curve,oval}=a
  rule(a,0,0,200,200,[0xefeede,0xd8f2ee,0x50b9d2,0x154985],true)
  for(let j=0;j<17;j++)a.rotate(123,104,j*.369,()=>{
    curve('M-9 -1Q-1 -121 10 -100L5 0Z',j%2?0x9ddedf:0xfffcdf)
  })
  for(const [x,y,r] of [[33,32,14],[145,26,11],[171,66,19],[36,152,24],[81,178,9]]){
    oval(x,y,r,r*.93,0xf2fff9)
    oval(x,y,r*.86,r*.8,0xa2d8e7)
    oval(x-r*.4,y-r*.46,r*.29,r*.16,white,-.53)
  }
  curve('M16 110Q45 10 103 48Q194 36 166 109Q175 148 88 143Q17 177 16 110Z',0x153978)
  type(a,'OMO',98,96,140,49,0xc1201b,{slant:.11,turn:-.12,edge:white,stroke:11})
  type(a,'奥 妙',109,131,73,21,white)
  type(a,'无磷洗衣粉',115,167,95,15,white)
  type(a,'500g',166,186,35,9,cream)
}

export function coil(a){
  const {rect,curve}=a
  rect(0,0,200,200,0x315e35)
  curve('M-2 0H202V28L-2 148Z',0xd6a238)
  curve('M0 0H200L0 73Z',0xf9dc8e)
  type(a,'蚊香',118,46,120,48,0x952415,{serif:true,edge:cream,slant:.07,stroke:8})
  let path='M95 121'
  for(let i=0;i<183;i++){
    const r=i*.35,t=i*.19
    path+='L'+(95+r*Math.cos(t))+' '+(121+.77*r*Math.sin(t))
  }
  curve(path,0xdba55a,10)
  curve(path,0x262c24,6.5)
  curve('M23 105Q2 78 22 64T15 20',cream,2.1)
  type(a,'双盘装',153,176,63,16,0xeac875)
  rect(0,192,200,3,0xb29250)
}

export function haw(a){
  a.rect(0,0,200,200,0xe0c995)
  rule(a,0,12,200,175,[0xb02720,0xe3441b,0xc62816])
  a.curve('M6 174L6 25H196V178H6',0xf1d080,2)
  for(const [x,y,r] of [[162,91,16],[173,111,14],[150,120,12]]){
    a.oval(x,y,r,r*2,0x8d1c11)
    a.oval(x,y-6,r*.92,r*1.8,0xd34425)
    a.oval(x+1,y,3.4,6,black)
    a.oval(x-r*.44,y-r,3,6,0xf5ad6d)
  }
  a.oval(170,51,14,8,0x477839,-.51)
  blossom(a,25,67,12,cream,0xc9421a,5,1.7)
  type(a,'山楂片',78,99,103,74,cream,{serif:true,slant:.065,edge:0x9c241a})
  type(a,'果脯蜜饯',69,156,61,16,0xf4cf84)
}
