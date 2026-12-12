import { trades } from './facade.js'

// One address per independent business. The small hanging board describes
// what the owner does, while the fascia carries the name or a speciality.
const occupants = [
  [['豌杂面','二两'],['干溜','牛肉面']],
  [['配钥匙','修锁'],['锅碗瓢盆','换锅底']],
  [['大众理发','刮脸'],['小杨剪发','洗头'],['剪头发','理发']],
  [['沱茶','老荫茶'],['开水茶钱','茶水'],['交通茶社','喝茶']],
  [['公用电话','市话'],['代打电话','长途']],
  [['老张裁缝','改衣']],
  [['油盐酱醋','零打'],['散装白酒','高粱酒']],
  [['二毛小卖部','冰糕'],['烟糖','汽水']],
  [['修收音机','家电'],['电机维修','修电扇']],
  [['豆花饭','饭菜']],
  [['针线百货','毛线'],['小百货','雨具'],['棉纱劳保','手套'],['手工布鞋','布鞋'],
    ['日用搪瓷','脸盆'],['竹器铺','竹篮'],['洗衣粉','肥皂']],
  [['陈记烧饼','烧饼'],['手工馒头','花卷'],['麦粑','现蒸'],['油茶','早饭'],['锅盔','热饼']],
  [['修锁开锁','配匙'],['老王配钥匙','修伞']],
  [['中草药','草药'],['草药铺','凉茶']],
  [['红星照相馆','证件照']],
  [['钟表修理','换表带'],['修表','换电池'],['老周修钟','修挂钟']],
  [['面庄','杂酱面']],
  [['干洗店','熨衣'],['洗衣房','织补']]
]
const openings={
  noodles:['小面','豌杂'],
  tea:['梯坎茶馆','盖碗茶'],
  hotpot:['老灶火锅','九宫格'],
  supplies:['副食店','日杂']
}
const pigments=[
  [0xd4c8a4,0x75231b],[0x264747,0xeadcb2],[0x71352a,0xdfc89b],
  [0x403529,0xd5ac73],[0xcdb675,0x273c42],[0x5f7163,0xede3bf],
  [0x283d5c,0xdcd9b3],[0xd9c7a5,0x254750],[0x803a27,0xe1d5aa]
]

export function identify(f,trade,room){
  const registry=f.w.directory??=[]
  const fixed=openings[room]
  const n=registry.filter(t=>!t.room&&t.trade===trade).length
  const [name,blade]=fixed||occupants[trade]?.[n]||[]
  if(!name)return null
  const sample=(Math.abs(Math.round(f.x*13+f.z*.37))+trade*3+n)%pigments.length
  const [bg,fg]=trade===18?[0x8f291b,0xf1be74]:fixed||(!n&&[2,4,12,14,15].includes(trade))?
    trades[trade].slice(1):pigments[sample]
  const entry={name,blade,trade,room,ordinal:n,x:f.x,y:f.y,z:f.z,angle:f.a,bg,fg}
  registry.push(entry)
  return entry
}
