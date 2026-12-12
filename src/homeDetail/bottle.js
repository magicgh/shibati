import { M, TAU, cos, sin, unit, rng } from '../math.js'
import { cylinder } from '../interiorProps.js'
import { card, ink } from '../brands/print.js'

// Returnable green bottle with a die-cut red paper band and a smaller
// collar. The front of the band is taller than the portion at the seam.
const badge=card('home/baoning','保宁醋',332,158,(ctx,w,h)=>{
  const ink='#65291d',gold='#d8ab56',ivory='#f4e7cc'
  const r=rng(609)
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  const type=(s,x,y,w,h,c,stroke=false)=>{
    ctx.fillStyle=c;ctx.font='900 '+h+'px "Noto Serif CJK SC","Songti SC",serif'
    ctx.textAlign='center';ctx.textBaseline='middle'
    if(stroke){
      ctx.strokeStyle=gold;ctx.lineWidth=5;ctx.lineJoin='round';ctx.strokeText(s,x,y,w)
    }
    ctx.fillText(s,x,y,w)
  }
  rect(0,0,w,h,ivory)
  const red=ctx.createLinearGradient(0,0,221,0)
  for(const [x,c] of [[0,'#851e15'],[.37,'#c9361c'],[.58,'#d94523'],[1,'#972916']])red.addColorStop(x,c)
  for(const [x,y,b,d] of [[0,6,215,144],[222,6,109,144]]){
    rect(x,y,b,d,gold);rect(x,y+3,b,d-6,ivory)
    ctx.fillStyle=red;ctx.fillRect(x,y+5,b,d-10)
  }
  type('一     级',107,29,119,18,ink)
  ctx.strokeStyle=ivory;ctx.lineWidth=1.6
  ctx.beginPath();ctx.arc(107,26,11,0,TAU);ctx.stroke()
  type('保宁',107,26,18,11,ivory)
  type('保宁醋',107,64,179,43,ivory,true)
  type('酿造食醋',107,87,59,11,ink)
  type('净含量',174,89,36,10,ink);type('500mL',174,103,40,12,ink)
  type('四川阆中',43,88,46,10,ink);type('固态发酵',43,100,46,10,ink)
  type('四川保宁醋有限公司',107,138,154,11,ivory)
  rect(67,97,80,31,ivory)
  for(let i=69;i<=143;i+=r(1.85,3.43))rect(i,98,r(.67,1.72),20,'#362425')
  type('6 914789 018825',107,121,73,8,ink)
  type('中华老字号',276,91,96,21,ivory)
  type('保宁',276,48,44,26,ivory)
  ctx.strokeStyle=ivory;ctx.lineWidth=2;ctx.strokeRect(253,27,46,45)
  type('阆 中',276,118,53,14,gold)
  for(let i=0;i<126;i++)rect(r(0,w),r(0,h),r(.4,2),r(.5,1.8),i%2?'#a937154b':'#eab98166')
})

export function vinegar(q){
  const p=q.child(.59,0,-.218,-.08),n=20
  const base=0x1b2316,glass=0x28442d,lid=0x9c2416
  const rows=[
    [0,.031,base,.52],[.004,.035,base,.73],[.012,.036,base,.92],
    [.037,.0357,base,.95],[.127,.0357,base,.94],[.142,.0346,base,.92],
    [.155,.0311,base,1.14],[.171,.0243,base,1.05],[.176,.0229,glass,.93],
    [.198,.0161,glass,1.12],[.223,.0131,glass,1.14],[.232,.0132,glass,1.13]
  ]
  let last
  for(let j=0;j<rows.length;j++){
    const [h,r,col,shade]=rows[j]
    const ang=(rows[Math.max(j-1,0)][1]-rows[Math.min(j+1,rows.length-1)][1])/
      (rows[Math.min(j+1,rows.length-1)][0]-rows[Math.max(j-1,0)][0])
    const ring=Array.from({length:n+1},(_,i)=>{
      const theta=(i-n/2)*TAU/n,s=sin(theta),c=cos(theta)
      const k=Math.max(0,c)**1.57
      const shift=j===3?.025*(1-k):j===4?-.016*(1-k):j===8?.008*(1-k):0
      return {v:p.at(s*r,h+shift,-c*r),normal:p.dir(unit([s,ang,-c])),a:shade*(.94+.23*cos(2*theta+.7))}
    })
    if(last)for(let i=1;i<=n;i++){
      const v=[last[i-1],last[i],ring[i],ring[i-1]]
      const label=j===4&&i>=5&&i<=16,collar=j===9&&i>=6&&i<=15
      const tex=label?ink(p,badge,((i-5)*17.7+1)/332,.003,17.7/332,.994):
        collar?ink(p,badge,((i-6)*10.8+222)/332,.003,10.8/332,.994):null
      p.w.emit(...v.map(q=>q.v),tex?M.sign:M.glass,tex?0xffffff:col,
        v.map(q=>q.a),tex?.[2],v.map(q=>q.normal))
    }
    last=ring
  }
  cylinder(p,0,.229,0,.015,.005,0x2a2115,M.glass,16,.0158,false)
  cylinder(p,0,.234,0,.0158,.013,lid,M.plain,16,.0151,true)
  cylinder(p,0,.237,0,.016,.0017,0xd0a44c,M.metal,16,.016,false)
}
