// Two leaves of the grocer's small daybook. Quantities and amounts use the
// same prices as the stock labels. Integers below are in jiao, not yuan.
import { M, PI, cos, sin, rng, tint } from '../math.js'
import { biro } from '../provisionHand.js'
import { card, ink } from '../brands/print.js'

const W=368,H=282
const paper=0xeadcb2,blue='#1c4062',red='#942d24',rule='#9d564c99'
const rows=[
  [['天友',4,20],['面包',3,15],['豆奶',2,25],['桃片',1,50],['井盐',2,14],['米花糖',2,40]],
  [['汽水',3,10],['榨菜',3,10],['胡豆',2,30],['酱油',1,43],['白糖',1,40],['陈醋',1,39]]
]
const money=n=>String(n/10)
const sheet=card('routine/ledger','副食店流水账',W,H,ctx=>{
  const rnd=rng(5841)
  const line=(x,y,a,b,w,col=rule)=>{
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()
  }
  function pen(s,x,y,w,h,col=blue,angle=rnd(-.044,.042)){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle)
    biro(ctx,s,0,0,w,h,col,rnd(317,41868)|0)
    ctx.restore()
  }
  const ruled=(x,y)=>{
    for(const k of [7,66,128,174])line(x+k,y,x+k,y+23,.79)
    line(x+7,y+.2,x+174,y+.2,.84,'#54757da9')
  }
  for(let i=0;i<2;i++){
    const a=2+184*i
    ctx.save();ctx.translate(a,2)
    const g=ctx.createLinearGradient(0,0,180,1)
    g.addColorStop(0,i?'#bdab85':'#d7c299');g.addColorStop(.1,'#e1d2aa')
    g.addColorStop(.72,'#ebdeb8');g.addColorStop(1,i?'#d8c59b':'#b7a17a')
    ctx.fillStyle=g;ctx.fillRect(0,0,180,208)
    pen(i?'下午':'上午',15,6,45,25,red)
    pen('流水',67,5,44,25,red)
    line(7,35,174,35,1.4)
    for(let j=0;j<6;j++){
      const y=38+j*22,[name,n,price]=rows[i][j]
      ruled(0,y)
      pen(name,12+rnd(-1,3),y+2,name.length===3?47:38,18,blue)
      const units=n+'×'+money(price)
      pen(units,72,y+2,units.length>3?48:37,18)
      const sum=money(n*price)
      pen(sum,140+rnd(-1,4),y+1,sum.length>2?29:16,19)
      if(j===2||j===5)line(121,y+16,124,y+18,1,red)
    }
    line(7,170,174,170,1.1);line(7,172,174,172,.6)
    pen(i?'合计':'小计',17,178,44,24,red)
    line(79,204,167,202,1.26,red)
    ctx.restore()
  }
  ruled(2,214)
  for(let k=0;k<10;k++)pen(String(k),191+k*17.3,215,12.5,18,red,0)
  for(const [x,y,w,h,c] of [[2,242,117,38,'#e2cc98'],[124,242,127,38,'#ddc38e'],[256,242,109,38,'#e3c695']]){
    ctx.fillStyle=c;ctx.fillRect(x,y,w,h)
    ctx.strokeStyle='#924128';ctx.lineWidth=1;ctx.strokeRect(x+3,y+3,w-6,h-6)
    pen(x<100?'流水账':x<250?'炒米糖':'水果糖',x+13,y+5,w-26,h-10,x<100?blue:red)
  }
  for(let i=0;i<821;i++){
    ctx.fillStyle=i%3?'#7f552125':'#fff8d640'
    ctx.fillRect(rnd(0,W),rnd(0,H),rnd(.5,2),rnd(.4,1.3))
  }
},paper)

// Draw the ink onto any four points, including the two halves of a curved
// page. Source rectangles are given in paper coordinates from the top left.
export function ledgerPatch(q,quad,x,y,w,h,light=1){
  const [m,c,uv]=ink(q,sheet,x/(W-1),1-(y+h)/(H-1),w/(W-1),h/(H-1))
  q.face(...quad,m,c,light,uv)
}

export function accounts(day,c){
  const r=rng(245319+c.index*57)
  const selected=rows.map((side,i)=>{
    const skip=Math.floor(r(0,8))
    return side.map((_,j)=>j===skip?-1:j).filter(j=>j>=0&&day.h>=(i?13:7)+j+(i&&j>2?1.5:0))
  })
  const totals=selected.map((side,i)=>side.reduce((amt,j)=>amt+rows[i][j][1]*rows[i][j][2],0))
  return {selected,totals,total:totals[0]+totals[1]}
}

function page(q,index,indices,amount,finished){
  const left=index?0:-.117
  const xs=[0,.069,.37,.73,.93,1]
  const point=(u,v,raise=0)=>{
    const edge=index?1-u:u
    const bow=.0065*sin(PI*edge*.92)+.0038*sin(PI*edge)**2
    const dogEar=index&&u>.92&&v<.184?.014*((u-.92)/.08)*(1-v/.184):0
    return [left+.117*u-.17*dogEar,.0108+bow+raise+dogEar,(v-.5)*.172+.28*dogEar]
  }
  const draw=(y,h,sy,sh,x0=2+index*184)=>{
    const lo=1-(y+h)/208,hi=1-y/208
    for(let j=1;j<xs.length;j++){
      const a=xs[j-1],b=xs[j]
      const tone=(index&&j===1||!index&&j===5)?.79:j===3?1.04:.966
      ledgerPatch(q,[point(a,lo),point(b,lo),point(b,hi),point(a,hi)],
        x0+180*a,sy,180*(b-a),sh,[tone*.98,tone,tone+.016,tone])
    }
  }
  draw(0,38,2,38)
  for(let j=0;j<6;j++){
    const line=indices[j]
    if(line===undefined)draw(38+j*22,22,214,22,2)
    else draw(38+j*22,22,40+line*22,22)
  }
  draw(170,38,172,38)
  // The two carry amounts are filled in on completion of the respective
  // half day. Even the row skipped on a quiet date affects the bead count.
  if(finished){
    const numeral=money(amount)
    let u=.876-.078*numeral.length+(numeral.includes('.')?.039:0)
    for(const ch of numeral){
      if(ch==='.'){
        const p=point(u+.015,.067,.00072)
        q.floor(...p,.00142,.00164,M.plain,0x882518)
      }else{
        const a=u,b=u+.074
        const fade=s=>(s<.73?1.034:.963)*(1-(index?.23:.66)*Math.max(0,s-.72))
        ledgerPatch(q,[point(a,.052,.00045),point(b,.052,.00045),point(b,.147,.00045),point(a,.147,.00045)],
          190+Number(ch)*17.3,214,15,21,[fade(a),fade(b),fade(b),fade(a)])
      }
      u+=ch==='.'?.038:.078
    }
  }
  const warm=0xba9e73
  for(let k=1;k<xs.length;k++)for(const edge of [0,1]){
    const l=point(xs[k-1],edge),r=point(xs[k],edge)
    q.face([l[0],.003,l[2]],[r[0],.003,r[2]],r,l,M.cloth,warm,[.59,.64,.91,.96])
  }
  for(const [v0,v1] of [[0,.1827],[.1827,1]]){
    const l=point(index,v0),r=point(index,v1)
    q.face([l[0],.003,l[2]],[r[0],.003,r[2]],r,l,M.cloth,warm,[.51,.6,.97,.9])
  }
}

export function book(q,day,ledger){
  const green=0x354134
  q.box(0,.00152,0,.244,.00304,.18,M.cloth,green,1,4)
  q.box(0,.004,0,.236,.002,.175,M.cloth,0xa18151,1,4)
  page(q,0,ledger.selected[0],ledger.totals[0],day.h>=12.5)
  page(q,1,ledger.selected[1],ledger.total,day.h>=20.5)
  for(const side of [-1,1]){
    const x=side*.057
    q.panel(x,.0055,-.08625,.111,.00073,M.plain,0x8b7247)
    q.panel(x,.0075,-.08629,.111,.00079,M.plain,0xd9bb83)
  }
  // Waxed thread at the spine, ribbon at the foot of the page.
  for(let i=-1;i<=1;i++)q.bar([0,.01271,.041*i-.008],[0,.01277,.041*i+.008],.00059,M.cloth,0x827858,4)
  q.face([.014,.001,-.098],[.02,.001,-.097],[.014,.0041,-.086],[.008,.0041,-.086],M.cloth,0x772623)
}

export function shutBook(q){
  const green=0x334339
  q.box(0,.001,0,.127,.002,.181,M.cloth,green,1,4)
  q.box(0,.009,0,.122,.014,.174,M.cloth,0xbaa273,1,4)
  q.box(0,.017,0,.127,.002,.18,M.cloth,tint(green,1.11),1,4)
  q.box(-.06,.0091,0,.008,.0182,.181,M.cloth,0x4b4032)
  q.box(.032,.008,-.083,.026,.001,.052,M.cloth,0xbda373)
  q.panel(-.001,.01,-.08732,.117,.001,M.plain,0x866d46)
  ledgerPatch(q,[[-.042,.01847,.019],[.046,.01847,.019],[.046,.01847,.049],[-.042,.01847,.049]],2,242,116,37)
  q.floor(0,.01846,-.044,.127,.005,M.cloth,0x67382d)
  for(const side of [-1,1])q.box(side*.064,.009,-.044,.00094,.018,.005,M.cloth,0x67382d)
}
