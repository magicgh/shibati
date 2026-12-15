import { trades } from './facade.js'

// One address per independent business. The small hanging board describes
// what the owner does, while the fascia carries the name the street used:
// an owner (陈记, 老周, 二毛), a place (储奇门, 南纪), a family (兄弟) or a
// boast (正宗). A few keep the bare trade, as old painted walls often did.
// The names are invented. None is meant to be a real business.
const occupants = [
  [['胖娃豌杂面','二两'],['马家牛肉面','干溜']],
  [['兴隆五金','配钥匙'],['顺发日杂','换锅底']],
  [['大众理发','刮脸'],['小杨剪发','洗头'],['红梅发屋','烫发']],
  [['老街茶馆','沱茶'],['兄弟茶社','老荫茶'],['南纪茶园','长牌']],
  [['公用电话','市话'],['长途电话','传真']],
  [['老张裁缝','改衣']],
  [['油盐酱醋','零打'],['周记酒坊','散装白酒']],
  [['二毛小卖部','冰糕'],['永兴烟酒店','汽水']],
  [['修收音机','家电'],['小刘电机维修','修电扇']],
  [['正宗豆花饭','饭菜']],
  [['向阳百货','针线'],['小百货','雨具'],['劳保用品','手套'],['老北京布鞋','布鞋'],
    ['日用搪瓷','脸盆'],['老曾竹器','竹篮'],['小芳日化','洗衣粉']],
  [['陈记烧饼','烧饼'],['山东馒头','花卷'],['麦粑','现蒸'],['刘幺爸油茶','早饭'],['军屯锅盔','热饼']],
  [['修锁开锁','配匙'],['老王配钥匙','修伞']],
  [['周氏中草药','跌打损伤'],['草药铺','凉茶']],
  [['红星照相馆','证件照']],
  [['老杨钟表修理','换表带'],['修表','换电池'],['老周修钟','修挂钟']],
  [['储奇门面庄','杂酱面']],
  [['干洗店','熨衣'],['洁美洗衣房','织补']]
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
