import { type, bars, batch } from './press.js'

// Corrugated outers were reused for storage. Print on raw kraft, with soft
// breaks along the corrugations and one or two delivery marks in ballpoint.
const vermilion=0x912c19,brown=0x56381d,blue=0x2f4c52,pea=0x2f593e
const kraft=0xb38958

export function cases(register){
  for(const [i,[title,ink,draw]] of [
    ['天府可乐',vermilion,colaCase],
    ['乌江榨菜',pea,picklesCase],
    ['冷酸灵',blue,toothCase],
    ['天友',blue,milkCase],
    ['嘉士利',vermilion,crackerCase],
    ['奥妙',blue,powderCase]
  ].entries()){
    register('carton'+i,title,136,83,kraft,ink,a=>{
      draw(a,ink)
      for(let j=0;j<34;j++){
        a.ctx.globalAlpha=a.rand(.035,.147)
        a.rect(4+j*5.85,a.rand(-21,100),a.rand(.5,2.6),a.rand(80,220),kraft)
      }
      for(let j=0;j<19;j++){
        a.ctx.globalAlpha=a.rand(.16,.57)
        a.curve('M'+a.rand(0,198)+' '+a.rand(1,198)+'l'+a.rand(-8,5)+' '+a.rand(-4,24),kraft,a.rand(.35,1.76))
      }
      a.ctx.globalAlpha=1
    })
  }
}

function colaCase(a,c){
  a.rect(0,8,200,6,c);a.rect(0,168,200,9,c)
  a.curve('M0 131Q82 159 200 66V92Q59 163 0 143Z',c)
  a.curve('M15 21H57V95H15Z',c,2)
  a.curve('M24 33H47L42 51Q39 58 37 59V76H45V81H26V76H34V59Q30 57 28 49Z',c)
  type(a,'天府',119,49,84,41,c,{slant:.1,serif:true})
  type(a,'可 乐',115,95,71,34,c,{slant:.124})
  type(a,'玻璃瓶   轻拿轻放',53,111,75,14,brown)
  type(a,'24 瓶',159,144,52,20,c)
  type(a,'重庆天府可乐集团',96,188,114,12,brown)
}

function picklesCase(a,c){
  a.oval(56,78,48,68,c)
  a.oval(56,78,43,61,kraft)
  type(a,'乌',56,53,41,39,c,{serif:true,slant:.09})
  type(a,'江',56,103,45,43,c,{serif:true,slant:.07})
  type(a,'涪陵',152,51,73,34,c)
  type(a,'榨菜',152,103,77,47,c)
  a.rect(10,153,183,2,c)
  a.rect(10,159,183,4,c)
  type(a,'重庆市涪陵榨菜集团',92,180,142,15,c)
}
function toothCase(a,c){
  a.rect(8,16,56,28,c)
  type(a,'登康',36,30,43,16,kraft)
  type(a,'冷酸灵',91,90,146,63,c,{slant:.125})
  a.curve('M2 141Q68 100 125 139T202 121V154Q159 183 103 145Q73 124 2 150Z',c)
  type(a,'重庆登康口腔护理用品',104,180,152,14,c)
  a.rect(143,9,45,41,c)
  a.rect(145,11,41,37,kraft)
  type(a,'120g',166,29,33,16,c)
}

function milkCase(a,c){
  a.oval(54,83,48,73,vermilion)
  type(a,'天友',54,76,78,48,kraft,{slant:.12})
  type(a,'TIANYOU',53,115,66,14,kraft)
  type(a,'纯',151,44,40,44,c)
  type(a,'牛奶',149,104,84,47,c)
  type(a,'250ml × 24',152,148,72,18,c)
  a.rect(8,166,187,4,c)
  type(a,'重庆市天友乳业',103,186,110,11,c)
}

function crackerCase(a,c){
  a.rect(0,8,200,11,c)
  a.oval(57,65,44,37,c)
  type(a,'嘉士利',56,65,66,23,kraft,{slant:.084})
  type(a,'饼干',145,76,74,47,c)
  type(a,'防 潮',44,129,57,23,brown)
  bars(a,113,117,76,41,kraft,brown)
  a.rect(0,165,200,3,c)
  a.rect(0,174,200,11,c)
}
function powderCase(a,c){
  a.curve('M12 95Q12 6 54 24Q102 -3 124 29Q190 15 193 78Q192 151 139 148Q70 182 41 148Q4 143 12 95Z',c)
  type(a,'OMO',96,74,153,55,kraft,{slant:.12,turn:-.083})
  type(a,'奥 妙',103,133,89,34,kraft)
  batch(a,17,170,68,21,brown,4)
  type(a,'洗衣粉',149,180,79,20,c)
}

// These are the three small paper panels on the reverse of bottles. Avoid
// putting a soda recipe on still water or a fixed strength on every spirit.
export function backs(register){
  const ink=0x442c1b,copper=0xab3930
  register('wineInfo','饮酒提示',105,107,0xeeead4,ink,a=>{
    a.rect(7,6,186,188,0xa27c40)
    a.rect(10,9,180,182,0xf7efd8)
    a.rect(15,13,170,2,0xb49354)
    type(a,'过量饮酒有害健康',100,32,149,16,copper,{serif:true})
    a.rect(17,48,165,1.7,ink)
    type(a,'生产日期见瓶身或瓶盖',91,61,142,11,ink)
    batch(a,19,74,157,51,ink,8)
    bars(a,15,132,114,51)
    a.oval(156,155,21,21,copper)
    a.oval(156,155,18,18,0xf7efd8)
    type(a,'检验',156,147,22,9,copper)
    type(a,'合格',156,161,22,10,copper)
  })
  register('drinkInfo','饮品贮存',105,107,0xeff2dc,blue,a=>{
    a.rect(0,0,200,34,0x215181)
    type(a,'请置于阴凉干燥处',97,17,162,16,0xf6f9e6)
    batch(a,11,44,176,50,blue,8)
    a.rect(10,97,177,2,0x4d91ae)
    type(a,'开启后请尽快饮用',102,111,127,13,blue)
    a.rect(0,126,200,74,0xb2d4cf)
    bars(a,8,131,120,61,0xfcf8df,blue)
    for(let i=0;i<3;i++)a.rotate(163,158,i*Math.PI*2/3,()=>{
      a.curve('M-15 -15L-7 -27Q-4 -32 2 -27L10 -16L14 -19L10 -5L-4 -7L1 -10L-4 -21L-10 -11Z',pea)
    })
  })
  register('oilInfo','调味品',105,107,0xf4d897,ink,a=>{
    a.rect(0,0,200,7,copper)
    a.rect(0,183,200,17,copper)
    a.rect(5,12,41,164,copper)
    Array.from('食用说明').forEach((t,i)=>type(a,t,25,36+i*37,26,26,0xffecab,{serif:true}))
    type(a,'置阴凉处   密封保存',121,25,129,12,ink)
    a.rect(55,39,134,1.7,copper)
    batch(a,54,46,136,67,ink,10)
    bars(a,56,118,129,57,0xffffdd,ink)
    type(a,'生产日期见包装',100,191,105,8,0xffe0b3)
  })
}
