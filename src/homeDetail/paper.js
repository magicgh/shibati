import { M, PI, rng } from '../math.js'
import { card, ink } from '../brands/print.js'
import { jot } from '../handwriting.js'

// A salvaged local newspaper protects the damp wall above the bedding.
// Original small print, masthead and a two-tone drawing of the riverbank.
const sheet=card('home/paper','重庆晚报',520,368,ctx=>{
  const r=rng(7823)
  const dark='#4b4437',red='#873e2f'
  const rect=(x,y,w,h,c=dark)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  const text=(s,x,y,w,h,c=dark,weight=500)=>{
    ctx.fillStyle=c;ctx.textAlign='left';ctx.textBaseline='top'
    ctx.font=weight+' '+h+'px "Noto Serif CJK SC",SimSun,serif'
    ctx.fillText(s,x,y,w)
  }
  rect(0,0,260,368,'#cbbf9f')
  rect(260,0,260,368,'#c3b79a')
  jot(ctx,'重庆晚报',12,10,122,31,red,'brush',2604,.012,'paint')
  text('山城生活',149,14,89,18,dark,800)
  text('市井　·　街巷　·　人家',145,35,102,9)
  text('本地新闻',274,10,90,14,red,750)
  text('街坊龙门阵',430,9,77,14)
  rect(10,45,235,2,red)
  rect(274,28,234,2,red)
  text('走过老街的石梯坎',14,51,226,23,dark,900)
  text('傍晚到江边去歇凉',277,36,225,22,dark,900)
  const copy=[
    '早上天刚刚亮，卖菜的人就挑着新摘的青菜下了坡，临街的面馆升起一阵白雾。',
    '桌上一把旧蒲扇，一壶老荫茶。坐在屋檐下，听隔壁婆婆讲过去的故事。',
    '住在下半城的老街坊爱在江边乘凉。夜风穿过街巷，沿着梯坎慢慢吹上坡。',
    '门前的黄葛树枝叶繁茂，屋后的木窗已经用了几十年。下雨时，小路被冲洗得锃亮。',
    '茶铺里的板凳擦得发亮，盖碗茶一泡再泡。街坊来来往往，都爱坐下来摆两句。',
    '河边的灯亮了，轮船从远处开过来，水面上的倒影跟着波浪起起伏伏。'
  ]
  function body(x,y,w,lines,start){
    let row=0
    for(let k=0;row<lines;k++){
      const s=copy[(k+start)%copy.length],n=Math.floor(w/7.8)
      for(let j=0;j<s.length&&row<lines;j+=n){
        const t=s.slice(j,j+n),dx=j?0:6
        text(t,x+dx,y+row*9.6,w-dx,7.68)
        row++
      }
    }
  }
  body(12,83,72,27,0);body(92,83,71,27,1);body(170,83,74,27,3)
  body(276,67,68,29,5)
  rect(352,66,155,103,'#b8ab8c')
  // Old ferries at a slope of stepped tenements, printed with thin lines.
  for(let i=0;i<30;i++){
    const x=352+i*5,h=r(9,45)*(.55+(i/30)**1.72)
    rect(x,129-h,5,h,i%3?'#817462':'#9f8f75')
  }
  for(let i=0;i<14;i++){
    const x=353+i*10,h=r(8,20)
    rect(x,136-h,12,h,'#65594b')
    for(let j=0;j<3;j++)rect(x+1.2+3.7*j,139-h,1.9,4,'#c7b993')
  }
  rect(353,136,153,2.5)
  for(let i=0;i<58;i++)rect(r(354,486),r(141,167),r(4,19),.69,'#928069')
  rect(373,147,67,4);rect(380,142,37,6);rect(390,137,14,6)
  rect(353,66,154,1.3);rect(353,169,154,1)
  text('渡船缓缓靠岸',357,174,121,10)
  body(354,193,72,16,2);body(435,193,72,16,0)
  for(const x of [10,274]){
    rect(x,349,235,1.2,red)
    rect(x+116,52,.77,301,'#73593033')
    rect(x+117,53,1,292,'#efe1c059')
    for(let i=0;i<130;i++)rect(x+r(0,232),r(2,365),r(.3,3.7),r(.4,1.6),i%3?'#d8c59d7e':'#6f54363a')
  }
})

// The offset along the wall anchors both sheets at the top. An old fold
// makes the paper curl away again along the lower seam.
export function newsprint(f,x,y,z){
  const p=f.child(x,y,z,-PI/2)
  for(const s of [-1,1]){
    const q=p.child(.197*s,.008*s,.003*s)
    const at=(u,t)=>{
      const curl=(1-t)**10
      const rise=.0037*Math.sin(u*10+4*t)-.005*Math.sin(2.6*u)
      return [.392*(u-.5)+s*.006*(t-.5),.539*(t-.5)+s*.004*u,
        -.005-rise*.49-.022*curl*(s<0?1-u:u)]
    }
    const cols=[0,.08,.37,.47,.49,.54,.89,1],rows=[0,.054,.126,.366,.81,1]
    for(let i=1;i<cols.length;i++)for(let j=1;j<rows.length;j++){
      const u=cols[i-1],v=cols[i],b=rows[j-1],t=rows[j]
      const [m,c,uv]=ink(q,sheet,(s<0?0:.5)+.005+.49*u,.005+.99*b,.49*(v-u),.99*(t-b))
      q.face(at(u,b),at(v,b),at(v,t),at(u,t),m,c,i===4?.68:i===5?.97:.83,uv)
    }
    for(const side of [-1,1]){
      const [u,v,w]=at(side<0?.095:.91,.979)
      const wall=.008-.003*s
      q.face([u-.028,v-.004,w-.0007],[u+.032,v-.016,w-.00086],
        [u+.029,v+.021,wall],[u-.029,v+.027,wall],M.cloth,0xad956d)
    }
  }
}

const cover=card('home/handbook','工作手册',136,174,ctx=>{
  const gold='#d7b778'
  ctx.fillStyle='#783d2e';ctx.fillRect(0,0,136,174)
  ctx.strokeStyle=gold;ctx.lineWidth=1.2
  ctx.strokeRect(14,8,113,158)
  ctx.fillStyle='#452d24';ctx.fillRect(8,0,3,174)
  jot(ctx,'工作手册',25,43,96,24,gold,'brush',771,.009,'brush')
  ctx.fillStyle=gold;ctx.fillRect(46,128,53,1.23)
  const r=rng(176)
  for(let j=0;j<150;j++){
    ctx.fillStyle=j%2?'#7e4b3d59':'#e8b76d2e'
    ctx.fillRect(r(0,134),r(1,173),r(.59,2.83),.94)
  }
})

function book(b,w,h,d,c){
  const t=.0025
  b.box(-.003,h*.5,0,w-.012,h-t*2,d-.01,M.plain,0xc9b98d)
  for(const y of [t*.5,h-t*.5])b.box(0,y,0,w,t,d,M.cloth,c)
  b.box(-w*.5+.003,h*.5,0,.006,h,d,M.cloth,c)
  for(let j=1;j<=7;j++){
    const v=t+(h-2*t)*j/8
    b.panel(-.003,v,-d*.5+.0048,w-.012,.00072,M.plain,j%2?0x9a8868:0xe1ce9f)
  }
}
export function reading(screen){
  const lower=screen.child(.509,.644,-.103)
  book(lower,.191,.061,.29,0x806646)
  const top=screen.child(.524,.705,-.12,-.081)
  book(top,.167,.024,.225,0x783d2e)
  const [m,c,uv]=ink(top,cover)
  top.floor(0,.02436,0,.166,.224,m,c,.97,uv)
  lower.box(.028,.034,-.154,.014,.00086,.032,M.cloth,0x87372d)
}
