// Each packet has its own top copy and lower margin. Keep the two columns
// explicit so adding another SKU cannot silently inherit a fictitious maker.
const captions={
  pickles:['乌江','脆口榨菜丝   净含量 80克'],
  sugar:['一级  白砂糖','净含量 500克'],
  biscuits:['嘉士利','香脆饼干  115g'],
  sesame:['南方','黑芝麻糊  独立小包装'],
  jasmine:['花茶','窨制茉莉花茶   100克'],
  tea:['山城牌','重庆茶厂   100克'],
  vinegar:['保宁','四川阆中  酿造食醋'],
  broad:['鹃城牌','四川省郫县豆瓣厂'],
  chilli:['老干妈','油制辣椒 · 210克'],
  orange:['美年达','橙味汽水  玻璃瓶装'],
  lemonade:['七喜','柠檬味碳酸饮料'],
  beer:['重啤','重庆啤酒股份有限公司'],
  clear:['天府','柠檬味汽水  240毫升'],
  lightSpirit:['江津','小曲清香型白酒'],
  riceWine:['孝感','糯米酿造  甜酒'],
  sesameOil:['芝麻油','石磨水代法  纯芝麻油'],
  chiliOil:['川味','拌菜  凉面  红油抄手'],
  spirit:['诗仙太白','重庆万州  浓香型'],
  water:['康师傅','饮用矿物质水'],
  powder:['乐口福','麦芽可可固体饮料'],
  malt:['桔子','糖水桔子罐头'],
  soap:['雕牌','透明皂  202克'],
  herb:['两面针','中药牙膏  120克'],
  tooth:['冷酸灵','重庆登康口腔护理用品'],
  shampoo:['蜂花','滋养洗发露  200毫升'],
  suds:['奥妙','无磷洗衣粉   500克'],
  coil:['蚊香','双盘装   请置于通风处'],
  cooling:['六神','上海家化  195毫升'],
  haw:['果丹皮','山楂零食'],
  moon:['华生园','中秋月饼   传统五仁']
}

export function pantryDetails(a,id,bg,fg,loud,long){
  const [brand,base]=captions[id]
  const {text,rect,oval,curve}=a
  const red=0x98201b,cream=0xffedbd
  if(long){
    text(brand,46,18,70,19,fg,.06,true)
    text(base,125,183,121,13,fg)
    return
  }
  switch(id){
    case 'broad': case 'vinegar': case 'tea': case 'spirit':
      oval(100,26,35,15,0xdda854)
      oval(100,26,32,13,red)
      text(brand,100,25,50,17,cream,.05,true)
      for(const k of [0,1])rect(23+k*112,26,41,1.5,fg)
      break
    case 'water': case 'lemonade': case 'orange': case 'clear': case 'cooling':
      curve('M5 6L150 6Q103 12 81 33T8 42Z',0xf8e3ae)
      curve('M5 6L135 6Q100 10 78 29T8 38Z',id==='orange'?0x227735:0x0f665c)
      text(brand,42,20,58,21,0xfff3cf,.21)
      break
    case 'sesame': case 'moon': case 'riceWine': case 'pickles':
      rect(22,6,46,32,red)
      rect(23,36,44,2,0xedbf60)
      text(brand,45,23,39,23,cream,0,true)
      break
    default:
      text(brand,63,29,78,17,fg,.07,id!=='suds')
      rect(114,27,54,1.4,fg)
  }
  text(base,101,169,Math.min(145,base.length*12),12,loud?0x503421:fg)
}
