import { magnet } from './noodleFridge.js'
import { art, bottleLabel, pen, sticker } from './noodleInk.js'
import { M, rng, cos, sin } from './math.js'

// Only factory-made fine print uses local typesetting. The quantity list,
// grease-pencil labels and the repairman's entries are pressure-drawn paths.
function type(s,x,y,size,c,weight=600,anchor='start'){
  return '<text x="'+x+'" y="'+y+'" fill="'+c+'" font-family="Noto Sans CJK SC,PingFang SC,Microsoft YaHei,sans-serif" font-size="'+size+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+s+'</text>'
}

function agedPaper(w,h,pale,dark,seed){
  const r=rng(seed)
  let svg='<defs><linearGradient id="paper" x2=".32" y2=".95"><stop stop-color="'+pale+'"/><stop offset=".7" stop-color="'+pale+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient></defs>'
  svg+='<rect width="100%" height="100%" fill="url(#paper)"/>'
  svg+='<g fill="#775e38" opacity=".16">'
  for(let i=0;i<31;i++){
    const x=Math.round(r(0,w)),y=Math.round(r(.63*h,h))
    svg+='<circle cx="'+x+'" cy="'+y+'" r="'+r(.35,2.84).toFixed(2)+'"/>'
  }
  return svg+'</g><path d="M0 '+Math.floor(h*.924)+' q22 -17 62 3 t46 -9 q22 4 85 -9 v70 H0Z" fill="#996636" opacity=".092"/>'
}

function energy(){
  let s=agedPaper(328,463,'#dddcca','#b2af8c',9254)
  const blue='#23475c',navy='#1b333b'
  s+='<rect x="6" y="6" width="316" height="451" fill="none" stroke="'+blue+'" stroke-width="3"/>'
  s+='<rect x="9" y="10" width="310" height="65" fill="'+blue+'"/>'
  s+=type('中国能效标识',164,43,31,'#f1ead3',800,'middle')
  s+=type('CHINA ENERGY LABEL',164,64,14,'#dae1cd',700,'middle')
  s+=type('家用电冰箱',22,104,19,navy)+type('型号  BCD-180',171,103,16,navy)
  s+=type('耗电量低',24,128,14,navy)
  const stripes=['#267047','#69943b','#c5b631','#cc812e','#b5432b']
  for(let i=0;i<5;i++){
    const x=116+33*i,y=134+i*32
    s+='<path d="M24 '+y+'H'+x+'l17 14 -17 14H24Z" fill="'+stripes[i]+'"/>'
    s+=type(String(i+1),x-16,y+21,21,'#fff9e6',900)
  }
  s+='<path d="M304 153H193l-26 27 26 27h111Z" fill="#253237"/>'
  s+=type('2 级',225,192,31,'#f9e9cb',900,'middle')
  s+=type('耗电量高',24,313,14,navy)
  for(const [i,[name,value]] of [['耗电量（千瓦时/24小时）','0.58'],['冷藏室有效容积（升）','126'],['冷冻室有效容积（升）','54']].entries()){
    s+='<path d="M16 '+(322+i*35)+'h295" stroke="'+blue+'" stroke-width="1.3"/>'
    s+=type(name,21,345+i*35,16,navy)+type(value,287,346+i*35,19,navy,800,'end')
  }
  s+=type('电 冰 箱 能 效 标 识',164,442,13,blue,500,'middle')
  return art('efficiency',328,463,'中国能效标识',0xd8d8c3,s)
}

function serviceSlip(){
  const c='#203e67',red='#9b3323',blue='#242d68'
  let s=agedPaper(584,261,'#e7dfbb','#bea877',1788)
  s+='<rect x="8" y="9" width="566" height="244" fill="none" stroke="'+c+'" stroke-width="4"/>'
  s+='<path d="M9 82H573 M13 89H571 M10 167H573 M135 90V250 M379 167V252" fill="none" stroke="'+c+'" stroke-width="2.2"/>'
  s+=type('十八梯家电维修',28,61,46,c,900)+type('№ 0698',416,57,32,red,800)
  s+=type('维修项目',23,140,24,c)+type('日　期',35,221,24,c)
  s+=pen('换门封',217,125,65,86,blue,7322,5.7)
  s+=pen('8',182,211,58,52,blue,487,5.4)
  s+=type('月',209,220,22,c)
  s+=pen('16',259,211,55,41,blue,836,5.4)+type('日',333,220,22,c)
  s+=pen('老张',440,209,58,71,'#3a386a',256,5.9)
  s+='<path d="M446 237q70 -17 97 -6m-73 9 50 -8" fill="none" stroke="#343979" stroke-width="1.9"/>'
  return art('repair',584,261,'十八梯家电维修',0xe6debd,s)
}

function shoppingList(){
  let s=agedPaper(346,416,'#e1d3aa','#baa781',6408)
  for(let i=0;i<9;i++)s+='<path d="M3 '+(41+i*44)+'H344" stroke="#718492" stroke-width="1.2" opacity=".7"/>'
  s+='<path d="M29 4L26 415" stroke="#b94d4c" opacity=".56" stroke-width="1.2"/>'
  s+='<path d="M0 201L346 209V213L0 206Z" fill="#856a49" opacity=".15"/>'
  s+='<path d="M11 380Q32 356 87 366T149 349" stroke="#886b39" opacity=".37" fill="none" stroke-width="2"/>'
  s+=pen('明早',94,74,62,73,'#a03628',395,5.7)
  s+='<path d="M57 116Q100 105 225 99" stroke="#94291a" stroke-width="3" fill="none"/>'
  for(const [i,[name,num]] of [['小面','12'],['豌豆','3'],['小葱','2']].entries()){
    const y=[157,237,321][i],blue=['#192e61','#273264','#283459'][i]
    s+=pen(name,73,y,64,68,blue,i+917,5.17)
    s+=pen(num,i?229:204,y-4,58,40,blue,i+331,5.04)
    s+=pen('斤',291,y-6,52,0,blue,i+435,5.33)
  }
  s+='<path d="M64 366Q160 369 310 347M193 366L286 360" fill="none" stroke="#41496e" stroke-width="2.2"/>'
  return art('order',346,416,'明早 小面 豌豆 小葱',0xe0d3ac,s)
}

function maker(){
  let s='<defs><linearGradient id="silver" x2="0" y2="1"><stop stop-color="#a29d8b"/><stop offset=".39" stop-color="#dad5b9"/><stop offset=".84" stop-color="#c3bda5"/><stop offset="1" stop-color="#8a8473"/></linearGradient></defs>'
  s+='<rect width="100%" height="100%" fill="url(#silver)"/><rect x="5" y="5" width="506" height="132" rx="5" fill="none" stroke="#5b5644" stroke-width="2"/>'
  s+='<g transform="translate(59 66)" stroke="#324e52" fill="none" stroke-width="5.4"><path d="M0 -40V40M-35 -20L35 20M-35 20L35 -20"/><path id="ice" d="M-12 -34L0 -21L12 -34 M-12 34L0 21L12 34"/><use href="#ice" transform="rotate(60)"/><use href="#ice" transform="rotate(-60)"/></g>'
  s+=type('双门电冰箱',118,67,46,'#334440',900)+type('BCD-180',360,65,29,'#3e4b4a',800)
  s+=type('冷藏 126 升',123,109,21,'#3f433b')+type('冷冻 54 升',290,109,21,'#3f433b')
  return art('plate',516,142,'双门电冰箱 BCD-180',0xcac4af,s)
}

function servicePlate(){
  let s=agedPaper(408,286,'#d4caa7','#aca685',7286)
  const c='#2e342e'
  s+='<rect x="6" y="6" width="396" height="274" fill="none" stroke="'+c+'" stroke-width="3"/>'
  s+=type('家用冷藏冷冻箱',206,44,34,c,800,'middle')
  const rows=[['产品型号','BCD-180'],['总有效容积','180 L'],['冷藏室 / 冷冻室','126 L / 54 L'],['额定电压 / 频率','220 V / 50 Hz']]
  for(let i=0;i<rows.length;i++){
    s+='<path d="M7 '+(54+i*38)+'H400" stroke="'+c+'" stroke-width="2"/>'
    s+=type(rows[i][0],18,81+i*38,22,c)+type(rows[i][1],210,81+i*38,21,c)
  }
  s+='<path d="M193 54V205M7 206H400" stroke="'+c+'" stroke-width="2"/>'
  s+=type('出厂编号  A17806932',18,241,19,c)
  for(let i=0;i<33;i++){
    const x=276+i*3.26
    s+='<path d="M'+x+' 217v42" stroke="'+c+'" stroke-width="'+(i%3===0?2.5:1.34)+'"/>'
  }
  return art('specs',408,286,'家用冷藏冷冻箱',0xd4c8ad,s)
}

const model=maker(),energyLabel=energy(),repair=serviceSlip(),order=shoppingList(),details=servicePlate()

function tape(f,x,y,z,w,h,angle){
  const r=rng(Math.round(7828+423*x+239*y))
  const point=(i,top)=>{
    const a=w*(i/7-.5),b=top*h+r(-.0022,.0022)
    return [x+a*cos(angle)-b*sin(angle),y+b*cos(angle)+a*sin(angle),z]
  }
  let prev=[point(0,-.5),point(0,.5)]
  for(let i=1;i<=7;i++){
    const next=[point(i,-.5),point(i,.5)]
    f.face(prev[0],next[0],next[1],prev[1],M.cloth,0xc8af76,[.87,.962,.84,.75])
    prev=next
  }
}

export function fridgeLetters(q){
  q.box(.173,1.674,-.277,.273,.076,.004,M.metal,0x746d5d)
  sticker(q,model,.173,1.674,-.2796,.268,.073)
  for(let s of [-1,1])q.bar([.173+s*.132,1.672,-.279],[.173+s*.132,1.672,-.282],.0025,M.metal,0x68604b,6,.0025,1)
  const z=-.27564
  sticker(q,energyLabel,-.225,1.593,z,.132,.186,-.024,.0021)
  sticker(q,repair,.114,1.417,z,.296,.132,.026,.009)
  sticker(q,order,.022,.958,z,.238,.286,-.061,.013)
  tape(q,-.04,1.106,z-.00067,.081,.024,.035)
  tape(q,.214,1.487,z-.00061,.062,.022,-.143)
  magnet(q,.093,1.086,z-.00016,0x9f2d17,313)
  magnet(q,.004,1.469,z-.00018,0x416865,217)
  // The small data plate is on the exposed side, with old glue on the door.
  const side=q.child(-.37581,0,0,Math.PI/2)
  sticker(side,details,0,1.369,-.00024,.219,.153,-.018,.001)
  const r=rng(55316)
  for(let i=0;i<41;i++){
    const x=r(-.336,.328),h=i%2?1.168:.119,len=r(.007,.079),w=r(.0009,.0046)
    q.face([x-w,h,-.276],[x+w,h,-.276],[x+w*.81,h+len*.66,-.276],[x-w*.17,h+len,-.276],
      M.plain,i%4?0xc3b89c:0xb29a77,.695)
  }
  // Rubbed glue from a peeled-off delivery slip. Most of the paper is
  // gone, leaving thin ragged strips where the tape used to be.
  q.w.detail(3,()=>{
    for(const side of [-1,1]){
      const at=(u,v)=>[u-.084,.508+.049*u+side*(.082+v),-.27542]
      let u=-.14
      while(u<.114){
        const width=r(.009,.048),offset=r(-.013,.012),h=r(.0018,.0073)
        const count=Math.ceil(width/.0034)
        let a=at(u,offset),b=at(u,offset+h*.13)
        for(let k=1;k<=count;k++){
          const x=u+width*k/count,base=offset+r(-.001,.001)
          const c=at(x,base),d=at(x,base+h*r(.59,1.31)*(k===count?.12:1))
          q.face(a,c,d,b,M.plain,k%4===2?0xb9ab8f:0xc3b594,[.911,.923,1.015,1.017])
          a=c;b=d
        }
        u+=width+r(.004,.028)
      }
    }
  })
}

const flavorCards=new Map()
for(const [i,name] of ['酱油','醋','辣油','盐','花椒','芽菜','酸菜','豌豆','椒油'].entries()){
  const w=name.length===2?204:114
  let s=agedPaper(w,102,'#dcca9d','#a7925e',3514+i)
  const c=i%3===0?'#742112':i%3===1?'#222e46':'#31251c'
  s+=pen(name,56,53,82,90,c,3552+i,7.8)
  flavorCards.set(name,art('seasoning-'+i,w,102,name,0xd1b77b,s))
}

export function jarName(f,name,x,y,z,r,h,angle=0){
  bottleLabel(f,flavorCards.get(name),x,y,z,r,h,angle)
}

let banner='<defs><linearGradient id="oldred" x2=".4" y2="1"><stop stop-color="#a62c17"/><stop offset="1" stop-color="#762017"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#oldred)"/>'
banner+=pen('小面',173,167,282,301,'#f1b34d',5917,12.4)
const noodleSign=art('counter',648,328,'小面',0x8b2818,banner)

export function counterLettering(f){
  sticker(f,noodleSign,.033,.016,-.017,.62,.323,.014)
}

function deliverySlip(name,title,items,tint,serial,seed){
  let s=agedPaper(266,359,tint,'#b1a076',seed)
  const red='#8e3826',blue='#263460'
  s+=type(title,133,51,31,red,800,'middle')
  s+=type('十八梯小面',18,82,16,'#563f32')+type('№ '+serial,242,82,15,red,700,'end')
  s+='<path d="M14 96H251V298H14ZM14 132H251M14 188H251M14 243H251M141 96V298" fill="none" stroke="'+red+'" stroke-width="1.8"/>'
  s+=type('品  名',52,122,18,red)+type('数  量',173,122,18,red)
  for(let i=0;i<items.length;i++){
    const [product,qty]=items[i],v=i*56+161
    s+=pen(product,product.length===2?51:72,v,42,45,blue,seed+32+i,5.7)
    s+=pen(qty,qty.length===2?179:198,v,44,39,blue,seed+161+i,5.8)
  }
  s+=type('经手',36,335,17,red)+pen('老张',135,328,39,47,blue,seed+185,5.3)
  return art(name,266,359,title,0xdcd0ad,s)
}

const grainSlip=deliverySlip('supply','粮油收据',[['酱油','2'],['醋','3'],['花椒','1']],'#e5d4ae','0718',473)
const greensSlip=deliverySlip('market','菜市送货单',[['小葱','12'],['芽菜','5'],['酸菜','3']],'#c3c599','0065',996)
const noodleSlip=deliverySlip('shop','面房送货单',[['小面','12'],['豌豆','3'],['小葱','2']],'#c6d4c8','0537',154)

export function delivery(f,x,y,z,index,w){
  const paper=[grainSlip,greensSlip,noodleSlip][index]
  const angle=[.035,-.081,.079][index]
  const h=w*1.349
  sticker(f,paper,x,y,z,w,h,angle,.009)
  tape(f,x-w*.224,y+h*.49-w*.224*angle,z-.002,w*.333,.023,angle+.059)
  tape(f,x+w*.277,y+h*.463+w*.277*angle,z-.002,w*.256,.027,angle-.182)
}

const boilerMark=art('boiler',340,194,'双格煮面炉',0xbdb08f,
  '<rect width="340" height="194" fill="#b6a889"/><rect x="5" y="5" width="330" height="184" fill="none" stroke="#544532" stroke-width="3"/>'+
  '<rect x="9" y="10" width="321" height="58" fill="#7f301c"/>'+
  type('双格煮面炉',169,54,41,'#dfcca6',900,'middle')+
  type('型号',26,104,24,'#473b2d')+type('ZM-60',163,104,25,'#473b2d')+
  type('锅体材料',26,138,23,'#473b2d')+type('不锈钢',162,138,22,'#473b2d')+
  type('产品编号',26,172,23,'#473b2d')+type('013079',163,172,23,'#473b2d')+
  '<path d="M12 112H327M12 146H327M146 69V184" stroke="#584c3b" stroke-width="2"/>')

export function boilerLabel(f){
  sticker(f,boilerMark,0,0,-.306,.118,.071)
  for(const a of [-1,1])for(const b of [-1,1]){
    f.bar([a*.062,b*.037,-.304],[a*.062,b*.037,-.309],.0028,M.glass,0xabab93,5,.0029,1)
  }
}

const hood=art('hood',276,70,'吸油烟机',0x562a1f,
  '<rect width="276" height="70" fill="#602f22"/>'+type('吸 油 烟 机',135,52,43,'#d4b983',800,'middle'))
const functionLabels=art('controls',338,42,'照明 低速 高速',0x554c41,
  '<rect width="338" height="42" fill="#413c33"/>'+type('停   低速   中速   高速   照明',168,30,23,'#dacea1',700,'middle'))

export function hoodLabels(q){
  sticker(q,hood,-.408,1.021,-.262,.117,.029)
  sticker(q,functionLabels,.273,1.039,-.267,.259,.023)
}

export function cartonLabel(q,name,x,y,z,w,h){
  sticker(q,flavorCards.get(name),x,y,z,w,h,.025)
}
