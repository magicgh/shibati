import { addCard, cardUV } from '../../inkAtlas.js'
import { jot } from '../../handwriting.js'
import { M, PI, rng } from '../../math.js'

const tiles={
  menu:[4,4,232,332], name:[244,4,96,263], noodle:[244,275,96,61],
  price:[348,4,180,102], drink:[348,114,180,101], book:[348,224,180,112],
  shop:[4,346,352,142], note:[364,346,96,142],
  soy:[468,346,60,66], vinegar:[468,420,60,68]
}
const widthPx=536, heightPx=496
const key='q6/upperBlock/门面旧纸'
const red='#953022',blue='#354755',green='#325948',cream='#dfd6b7'
function paint(ctx){
  const r=rng(184713)
  const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  const ink=(s,x,y,w,h,c,pen='paint',weight=.009)=>jot(ctx,s,x,y,w,h,c,pen,r(0,1e6)|0,weight,pen)
  const ellipse=(x,y,w,h,c)=>{
    ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,2*PI);ctx.fillStyle=c;ctx.fill()
  }
  function bowl(x,y,w) {
    ellipse(x,y+12,w*.64,4,'#63251c')
    ellipse(x,y+6,w*.48,5,'#b6986c')
    ellipse(x,y+1,w*.52,7,'#ede1c1')
    ellipse(x,y-1,w*.48,5,'#71311c')
    for(let i=0;i<13;i++)ellipse(x+r(-.36,.36)*w,y+r(-4,2),r(.8,2.8),r(1,2),i%4?'#d39a54':'#557444')
  }
  for(const [id,[x,y,w,h]] of Object.entries(tiles)){
    ctx.save()
    ctx.translate(x,y)
    ctx.beginPath();ctx.rect(-2,-2,w+4,h+4);ctx.clip()
    box(-2,-2,w+4,h+4,cream)
    if(id==='menu'){
      box(0,0,w,h,'#ece5c8')
      box(1,0,w-2,4,'#915c3a')
      ink('十八梯小吃',8,9,216,43,red,'brush',.015)
      const rows=[
        '麻辣小面 牛肉面','杂酱面 牛肉米线','豌杂面 酸辣粉',
        '红油凉粉 石磨豆花','烧白 粉蒸肉','海带汤 骨头汤','稀饭 凉菜 卤菜'
      ]
      box(9,57,214,1,'#997f4a')
      for(let i=0;i<rows.length;i++)ink(rows[i],9,66+37*i,w-18,30,[green,red,blue][i%3],'paint',.012)
    } else if(id==='name') {
      box(-2,-2,w+4,h+4,'#943323')
      for(const [i,c] of [...'老面馆'].entries())ink(c,8,6+73*i,81,68,'#f0e4c9','paint',.022)
      bowl(24,239,39);bowl(69,239,36)
    } else if(id==='noodle'){
      box(-2,-2,w+4,h+4,'#9e3828');ink('面',13,3,70,55,cream,'paint',.026)
    } else if(id==='price'){
      ink('小面',7,5,100,48,red,'paint',.022)
      ink('二两',114,12,59,35,blue)
      ink('两元五角',15,56,149,38,red,'pen',.014)
    } else if(id==='drink'){
      ink('啤 酒',16,3,147,54,red,'paint',.025)
      ink('冻饮料',15,59,150,37,blue,'paint',.014)
    } else if(id==='book'){
      box(-2,-2,w+4,h+4,'#a1b5a2')
      box(0,0,w,6,'#376661')
      box(0,h-15,w,15,'#395b5c')
      ink('作业簿',39,11,104,34,'#254b50','brush',.006)
      for(const [i,t] of ['学校','年级'].entries()){
        ink(t,29,54+i*20,37,16,blue,'pen',.002)
        box(66,69+i*20,86,1,'#426769')
      }
    } else if(id==='shop'){
      box(-2,-2,w+4,h+4,'#4c695f')
      box(0,98,w,44,'#c1b98f')
      box(0,93,w,3,'#b4ab7a')
      ink('日用百货',13,7,325,80,'#e6d5a9','paint',.022)
      ink('毛巾  文具  学生用品',17,102,w-34,34,'#4e4336','pen',.009)
    } else if(id==='note'){
      box(-2,-2,w+4,h+4,'#d6c7a3')
      for(let i=0;i<7;i++)box(0,i*21+12,w,1,'#8e9581')
      ink('进出请',7,13,w-14,51,blue,'pen',.004)
      ink('关好门',9,74,w-15,53,blue,'pen',.005)
    } else if(id==='soy'||id==='vinegar') {
      const sauce=id==='soy',accent=sauce?'#873721':'#336356'
      box(-2,-2,w+4,h+4,sauce?'#c89148':'#d6c6a1')
      for(const v of [3,h-7])box(0,v,w,4,accent)
      ink(sauce?'酱油':'陈醋',4,15,w-8,35,accent,'paint',.017)
    }
    for(let i=0;i<13;i++){
      const edge=i%2
      box(r(0,w),edge?r(0,3):h-r(1,6),r(1,15),r(1,6),'#50361f36')
    }
    for(let i=0;i<w*h*.033;i++)box(r(0,w),r(0,h),r(.31,2.4),r(.44,1.62),i%2?'#fff1d12e':'#53412c35')
    ctx.restore()
  }
}
const card={label:'街角店铺',kind:'vector',key,bg:0xcbbb98,fg:0x573c2b,w:1.07,h:.99,widthPx,heightPx,paint}
addCard(key,widthPx,heightPx,paint)

export function paper(w){
  let uv=cardUV(w.printed,key)
  if(!uv){
    let id=w.labels.indexOf(card)
    if(id<0)id=w.labels.push(card)-1
    uv=[id+.001,.001,.998,.998]
  }
  const [u,v,a,b]=uv
  return (f,id,x,y,z,width,height,shade=.94,horizontal=false)=>{
    const [l,t,s,h]=tiles[id]
    const coords=[u+a*l/widthPx,v+b*(heightPx-t-h)/heightPx,a*s/widthPx,b*h/heightPx]
    if(horizontal)f.floor(x,y,z,width,height,M.sign,0xffffff,shade,coords)
    else f.panel(x,y,z,width,height,M.sign,0xffffff,shade,coords)
  }
}
