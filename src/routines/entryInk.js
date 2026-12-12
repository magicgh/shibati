import { M, rng } from '../math.js'
import { addCard, cardUV } from '../inkAtlas.js'
import { jot } from '../handwriting.js'

// Upright, hand-painted timber and six small changeable notes. Handwriting
// is done once at atlas build, never as part of the half-hour inventory.
const key='cq5/entry/ink',W=332,H=344
const cells={
  welcome:[0,0,88,344],
  tea:[88,0,122,120],tomorrow:[210,0,122,120],
  wang:[88,120,122,128],zhang:[210,120,122,128],
  close:[88,248,122,96],seven:[210,248,122,96]
}

// The three forms missing in the pen library are pressure contours drawn
// by hand after the tall hand-painted board next to a Shibati food stall.
const forms=[
  [ // 迎
    'M9 27Q19 24 28 29Q31 32 26 37L10 41Q17 36 9 27Z',
    'M6 51Q13 48 21 45Q32 40 30 48L25 59Q27 64 31 66L29 72Q22 69 19 63Q15 60 21 54Q10 58 6 51Z',
    'M43 15Q51 8 56 12L56 16Q47 21 40 29L42 49Q52 42 55 37Q53 48 44 60Q37 65 35 55L31 34L26 30Q38 24 43 15Z',
    'M53 20Q61 23 72 17Q87 15 83 27L80 51Q78 61 67 53L63 46Q72 51 73 45L75 25Q62 26 57 32L53 20Z',
    'M56 29Q62 21 64 33L62 77L55 80Q52 75 54 62Z',
    'M11 81Q25 75 43 74L72 71Q84 68 96 65Q93 76 69 79L36 82Q24 85 14 89Z'
  ],
  [ // 惠
    'M22 21Q38 15 61 12Q77 10 78 15Q67 21 48 22L29 26Z',
    'M24 33Q49 24 69 25Q83 27 73 39L65 48L59 47Q64 39 65 32L32 37L35 47L29 48Z',
    'M31 40Q52 35 67 35L65 39L32 45Z',
    'M28 50Q45 43 66 43Q75 42 67 48L41 53L29 56Z',
    'M43 7Q49 2 54 10Q51 27 48 56L41 59Q42 48 44 25Z',
    'M13 63Q45 55 62 53L65 56Q44 62 26 69Q18 70 13 63Z',
    'M61 51Q76 52 82 61Q78 66 68 61Z',
    'M18 75Q21 69 23 71Q25 82 18 90Q11 93 12 86Z',
    'M31 70Q32 67 38 72Q47 87 67 79L86 72Q75 95 50 91Q31 88 31 70Z',
    'M48 67Q51 64 59 68L57 76Q53 77 48 67Z',
    'M72 63Q86 55 92 70L82 68Z'
  ],
  [ // 顾
    'M14 18Q24 15 43 11L48 15Q41 23 17 25Z',
    'M23 22L33 20Q32 34 26 51L8 86Q3 94 3 86Q18 54 21 34Z',
    'M29 36Q41 27 49 31Q52 38 41 51L35 51L42 38L35 40L31 68Q44 59 47 53Q44 69 31 77Q21 80 24 67Z',
    'M50 18Q69 12 83 6Q90 3 88 12L71 18Q66 25 60 34L53 33L63 19Q54 23 50 18Z',
    'M49 35Q54 31 62 35L57 65Q47 74 49 61Z',
    'M54 34Q75 19 84 28Q84 44 77 60L71 62Q70 51 75 34L58 39Z',
    'M67 42Q72 38 70 47Q67 79 42 88Q60 71 64 55Z',
    'M65 65Q69 60 75 64L91 72Q98 78 93 80Q74 77 65 65Z'
  ]
]

function paintCell(c,name,w,h,seed){
  const r=rng(seed),b='#183765',red='#932416',umber='#392d21'
  const wood=name==='welcome'
  const bg={welcome:'#843d2b',tea:'#294a3d',tomorrow:'#543627',
    wang:'#dbc9a0',zhang:'#e1d7c0',close:'#8c2f20',seven:'#d8b780'}[name]
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const ink=(word,x,y,A,B,color,style='pen',s=.004,hand)=>jot(c,word,x,y,A,B,color,style,r(2,148975)|0,s,hand)
  rect(0,0,w,h,bg)
  if(wood){
    for(let i=0;i<160;i++)rect(r(0,w),r(-80,h),r(.23,1.21),r(3,82),i%2?'#d8986e1e':'#3009002c')
    const ivory='#f0dca3'
    ink('欢',8,17,70,64,ivory,'brush',.009,'brush')
    for(let i=0;i<3;i++){
      c.save();c.translate([4,6,9][i],90+80*i);c.rotate([-.031,-.056,.038][i])
      c.scale(.804,.79);c.transform(1,0,-.026,1,0,0)
      for(const path of forms[i]){
        c.fillStyle=ivory;c.fill(new Path2D(path))
      }
      c.restore()
    }
    c.fillStyle='#c4a474'
    c.fill(new Path2D('M0 336Q43 328 87 307L88 344H0Z'))
  }else if(name==='tea'||name==='tomorrow'){
    const late=name==='tomorrow'
    for(let i=0;i<60;i++)rect(r(-23,w),r(0,h),r(12,58),r(.22,.96),'#37201829')
    const light=late?'#ecd499':'#e6e0bb'
    ink(late?'明早':'开水',late?20:12,12,83,41,light,'paint',.008,late?'pen':'brush')
    ink(late?'六点':'自取',25,59,83,44,light,'paint',.011,late?'pen':'brush')
    if(late)rect(31,104,74,1.2,'#da8660aa')
  }else if(name==='wang'||name==='zhang'){
    const flag=name==='wang'
    for(let j=0;j<5;j++)rect(0,15+j*24,122,1,flag?'#8e583c61':'#66475c54')
    rect(flag?13:19,0,1,128,'#aa574a77')
    ink(flag?'王师傅':'张老师',13,18,85,25,flag?b:umber)
    ink(flag?'晚上六点':'六点半',18,52,87,21,flag?b:umber)
    ink(flag?'五人':'八位',38,79,59,25,red)
    c.beginPath();c.moveTo(27,110);c.lineTo(102,105);c.strokeStyle=red;c.lineWidth=1.6;c.stroke()
  }else if(name==='close'){
    ink('收摊了',6,22,108,51,'#eedfb7','brush',.014,'brush')
    rect(10,7,100,1.1,'#d4a860')
    rect(11,83,95,1.5,'#dfa367')
  }else{
    for(let j=0;j<23;j++)rect(3+j*5,0,.8,96,'#9d6b4731')
    ink('早七点',12,10,91,32,b)
    ink('开门',33,47,73,37,red)
  }
  const stain=c.createLinearGradient(0,0,w,0)
  stain.addColorStop(0,'#4f22077c');stain.addColorStop(.12,'#894e1725')
  stain.addColorStop(.67,'#fad87906');stain.addColorStop(1,'#24100565')
  c.fillStyle=stain;c.fillRect(0,0,w,h)
  for(let i=0;i<(wood?720:208);i++){
    const x=i%5?r(0,w):i%3?r(1,7):r(w-9,w)
    rect(x,r(0,h),r(.22,2.1),r(.45,wood?3.92:1.7),i%3?'#351c134b':'#ffdb9957')
  }
  if(wood)for(let j=0;j<42;j++){
    const x=j%2?r(3,8):r(w-8,w-3)
    rect(x,r(0,h),r(.36,2.63),r(.37,7.73),'#604125e0')
  }
}

addCard(key,W,H,c=>{
  for(const [i,[id,[x,y,w,h]]] of Object.entries(cells).entries()){
    c.save();c.translate(x,y)
    c.beginPath();c.rect(0,0,w,h);c.clip()
    paintCell(c,id,w,h,24844+i*9831)
    c.restore()
  }
})

export function front(f,signs,name,points,shade=1,u=0,v=0,du=1,dv=1){
  const tile=cardUV(signs,key)
  if(!tile)return f.face(...points,M.wood,0x73533a,shade)
  const [x,y,w,h]=cells[name],pad=3
  const U=(x+pad+u*(w-1-pad*2))/(W-1)
  const V=(H-y-h+pad+v*(h-1-pad*2))/(H-1)
  f.face(...points,M.sign,0xffffff,shade,[
    tile[0]+U*tile[2],tile[1]+V*tile[3],
    du*tile[2]*(w-1-pad*2)/(W-1),dv*tile[3]*(h-1-pad*2)/(H-1)
  ])
}
