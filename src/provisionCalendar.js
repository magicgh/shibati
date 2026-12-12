import { M, TAU, sin, cos, rng } from './math.js'
import { anchor } from './interiorProps.js'
import { addCard, cardUV } from './inkAtlas.js'

// Tear-off calendars share two digit strips, a strip of twelve month names
// and four illustrated headings per design. Changing the date only changes UVs
// and the thickness of paper left on the staples.
const paper='#ede2c2', red='#a82f23', black='#3a372b'
const themes=[
  ['江津米花糖','合川桃片','冰镇汽水','重庆沱茶'],
  ['梅报新春','春暖花开','荷塘清趣','丹桂飘香']
]
const backgrounds=['#6b8c86','#9cbdab','#86b1b3','#c49f68']

function print(ctx,t,x,y,w,h,color,serif=true){
  ctx.font='bold 100px '+(serif?'"STKaiti","KaiTi","Noto Serif CJK SC","Times New Roman",serif':'"Noto Sans CJK SC","Microsoft YaHei",sans-serif')
  ctx.textBaseline='middle';ctx.textAlign='center'
  ctx.fillStyle=color
  ctx.save();ctx.translate(x,y)
  ctx.scale(w/Math.max(1,ctx.measureText(t).width),h*.01)
  ctx.fillText(t,0,3)
  ctx.restore()
}

function heading(ctx,home,season){
  const rand=rng(776+season*121+home*90)
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  const oval=(x,y,w,h,c,t=0)=>{
    ctx.beginPath();ctx.ellipse(x,y,w,h,t,0,TAU)
    ctx.fillStyle=c;ctx.fill()
  }
  const path=(d,c,l=0)=>{
    const p=new Path2D(d)
    if(l){ctx.strokeStyle=c;ctx.lineWidth=l;ctx.lineCap='round';ctx.stroke(p)}
    else{ctx.fillStyle=c;ctx.fill(p)}
  }
  const flower=(x,y,r,col,n)=>{
    for(let i=0;i<n;i++){
      const t=TAU*i/n
      oval(x+r*.51*cos(t),y+r*.51*sin(t),r*.56,r*.357,col,t)
    }
    oval(x,y,r*.222,r*.222,'#dcb63a')
  }
  const field=ctx.createLinearGradient(0,0,0,155)
  field.addColorStop(0,backgrounds[season]);field.addColorStop(1,'#ece0b6')
  rect(0,0,280,160,field)
  oval(205,47,27,27,'#e9c079')
  path('M0 82L39 60L55 69L83 52L106 70L119 61L149 88L192 51L210 64L245 42L280 68V111H0Z','#699081')
  path('M0 76L37 90L66 80L90 94L145 71L161 91L204 80L239 89L265 68L280 81V103H0Z','#4f786d')
  rect(0,100,280,39,'#afbaa2')
  for(let k=0;k<24;k++)rect(rand(8,260),rand(102,132),rand(3,41),rand(.61,1.69),'#e7d492')
  if(!home){
    for(let j=0;j<29;j++){
      const x=j*9.8,h=rand(5,29)
      rect(x,102-h,8,h,j%3?'#7b644e':'#484a3e')
      for(let s=0;s<2;s++)rect(x+1+s*3.6,105-h,2,3,'#d9ae5d')
    }
    rect(0,95,280,4,'#ae4425')
    for(const x of [37,207])rect(x,46,4,61,'#af3620')
    path('M0 86L39 47Q124 127 209 47L280 91','#ab3921',2.5)
    for(let i=0;i<8;i++)rect(21+i*34,111+i%3*4,25,1.5,'#89603e')
    rect(8,11,166,43,'#e4c998');rect(10,13,162,39,'#a7271b')
    print(ctx,themes[home][season],91,31,148,29,'#f0e2b0')
    print(ctx,'重庆市副食品公司',140,144,125,12,red,false)
  }else{
    if(season===2){
      for(let j=0;j<12;j++)oval(rand(7,275),rand(108,132),rand(7,19),rand(4,7),j%2?'#4a6a42':'#769052',rand(-.3,.26))
      for(const [x,y] of [[21,77],[63,64],[102,96]]){
        rect(x,y,1.4,116-y,'#396040')
        for(let k=0;k<5;k++)oval(x+7*(k-2),y-8,5.8,12,k%2?'#ba5050':'#edc5a8',(k-2)*.39)
      }
    }else{
      path('M-4 117Q48 51 78 58T164 7','#443524',7)
      path('M20 87Q79 86 111 127M66 64Q90 43 56 2M115 38L149 54','#473826',3)
      for(let i=0;i<27;i++){
        const x=rand(1,147),y=89-x*.47+rand(-25,11)
        oval(x+3,y-6,7,3,season?'#557343':'#41554a',rand(-.73,.2))
        flower(x,y,rand(3,9),['#aa372b','#fcdbce','','#e3ab36'][season],season===3?8:5)
      }
    }
    rect(231,8,36,117,'#e6d5a6')
    for(let i=0;i<4;i++)print(ctx,themes[home][season][i],249,23+i*27,24,24,black)
    rect(214,99,13,16,red)
    print(ctx,'福',221,107,11,12,paper)
    print(ctx,'家和万事兴',141,145,111,14,red)
  }
  for(let i=0;i<510;i++){
    ctx.globalAlpha=rand(.04,.21)
    rect(rand(0,280),rand(0,160),rand(.4,2.1),rand(.3,1.8),i%2?paper:black)
  }
  ctx.globalAlpha=1
}

function illustration(name,w,h,draw){
  const width=Math.round(w*.771),height=Math.round(h*.771)
  addCard(name,width,height,ctx=>{
    ctx.scale(width/w,height/h)
    draw(ctx)
  })
}
for(let home=0;home<2;home++){
  for(let season=0;season<4;season++){
    illustration('calendar/'+home+'/'+season,280,160,ctx=>heading(ctx,home,season))
  }
  illustration('calendar/days/'+home,900,132,ctx=>{
    ctx.fillStyle=paper;ctx.fillRect(0,0,900,132)
    for(let i=0;i<10;i++)print(ctx,String(i),45+i*90,63,77,132,home?black:red,false)
  })
}
illustration('calendar/months',1176,40,ctx=>{
  const months='一 二 三 四 五 六 七 八 九 十 十一 十二'.split(' ')
  ctx.fillStyle=paper;ctx.fillRect(0,0,1176,40)
  months.forEach((t,i)=>print(ctx,t+'月',49+i*98,18,t.length===1?62:87,33,red))
})

// The backing is centred on (x,y,z), with its illustrated face towards -Z.
export function wallCalendar(f,interior,x,y,z,width=.41){
  const p=f.child(x,y,z),w=width
  const cover=interior==='home'?0x374d48:0x8b2d22
  p.box(0,0,0,w,w*1.54,.01,M.cloth,cover)
  p.panel(0,w*.422,-.006,w*.96,w*.608,M.cloth,0xdac088)
  for(const side of [-1,1]){
    p.bar([0,w*.972,0],[side*.336*w,w*.739,-.003],.0014,M.cloth,0x664b32,3)
    p.bar([side*w*.336,.742*w,-.005],[side*w*.336,.742*w,-.009],.007,M.metal,0xad976b,7,.006,1)
  }
  p.bar([0,w*.972,.013],[0,w*.972,-.016],.0034,M.metal,0x63503b,6,.0047,1)
  p.box(0,w*.112,-.012,w*.922,.012,.021,M.wood,0x77462e)
  anchor(p,interior,'calendar',0,0,0,{width})
}

export function calendarPage(f,a,c,signs){
  const w=a.width,home=Number(a.interior==='home')
  const depth=.009+.023*(1-c.index/365),z=-.006-depth
  const paperColor=0xede2c2
  f.box(0,-.306*w,z+depth*.5,.874*w,.804*w,depth,M.plain,paperColor)
  const tile=(key,x,y,w0,h0,z,which=0,n=1)=>{
    const slot=cardUV(signs,'calendar/'+key)
    if(!slot)return
    const [u,v,du,dv]=slot
    f.panel(x*w,y*w,z,w0*w,h0*w,M.sign,0xffffff,1,[u+du*which/n,v,du/n,dv])
  }
  tile(home+'/'+c.season,0,.422,.927,.56,-.007)
  tile('months',0,-.057,.278,.119,z-.0007,c.month,12)
  const day=String(c.day)
  for(let i=0;i<day.length;i++){
    const x=.261*(i-(day.length-1)*.5)
    tile('days/'+home,x,-.373,.272,.481,z-.0007,Number(day[i]),10)
  }
  for(const t of [-1,1]){
    f.panel(.269*t*w,-.055*w,z-.001,.229*w,.0012,M.plain,0xaa6a49)
    f.box(.232*t*w,.066*w,z-.001,.038,.003,.002,M.metal,0x967a58)
    for(const k of [-1,1])f.panel(.232*t*w+.018*k,.066*w,z-.0023,.004,.007,M.plain,0x4e402f)
  }
  for(let i=0;i<5;i++){
    const x=w*(.173*i-.34)
    f.panel(x,.091*w,z-.001,.068,.002+.005*sin(i*6.2+c.index)**2,M.cloth,0xd6c39b)
  }
  f.panel(0,-.638*w,z-.001,.748*w,.0017,M.plain,0x932f24)
  for(let i=1;i<=2;i++){
    f.panel(0,-.674*w+.003*i,z-.001,.701*w,.001,M.plain,0xc09d75)
  }
}
