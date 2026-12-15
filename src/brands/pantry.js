import { vinegar, vinegarCollar, broad, broadBack, chilli, chilliBack, sesameOil, chiliOil } from '../pantryArt/sauces.js'
import { lightSpirit, lightCollar, spirit, spiritCollar, beer, beerCollar, riceWine, riceCollar } from '../pantryArt/spirits.js'
import { orange, orangeCollar, lemonade, lemonCollar, clear, drinkCollar, water } from '../pantryArt/drinks.js'
import { tooth, herb, soap, coil, haw, suds, shampoo, conditioner, cooling, coolingCollar, bathInfo } from '../pantryArt/bath.js'
import { pickles, sugar, biscuits, sesame, jasmine, tea, powder, malt, moon } from '../pantryArt/food.js'
import { crockBean, crockSoy, crockWine } from '../pantryArt/crocks.js'
import { doubanBag } from '../pantryArt/douban.js'

// Each plate is fitted to its paper band. Tall bottles and folded boxes use
// different aspect ratios. Small neck seals share no generic oval artwork.
// Retain legacy keys for inventory, back-of-house jars and seasonal displays.
const plates=[
  ['pickles','涪陵榨菜',80,86,0xe9a630,0x982c1d,pickles],
  ['sugar','白砂糖',104,131,0xf3e6cd,0xab2622,sugar],
  ['biscuits','嘉士利牛奶饼干',116,137,0xc9422a,0xfde5b8,biscuits],
  ['sesame','南方黑芝麻糊',93,116,0x281e1f,0xdfbf6a,sesame],
  ['jasmine','茉莉花茶',104,129,0x446637,0xefde97,jasmine],
  ['tea','山城牌重庆沱茶',116,137,0x18263b,0xedc565,tea],
  ['vinegar','保宁醋',143,118,0xc82825,0xf7dc90,vinegar],
  ['broad','鹃城牌郫县豆瓣',184,67,0xd12022,0xfed44e,broad],
  ['broadBack','鹃城牌',128,46,0xd12022,0xfed44e,broadBack],
  ['chilli','老干妈风味豆豉',192,88,0xd7231c,0xffd65a,chilli],
  ['chilliBack','老干妈风味豆豉配料',112,52,0xd7231c,0xfff6dc,chilliBack],
  ['doubanBag','鹃城牌郫县豆瓣500克',112,155,0xcd1b1f,0xfff3d6,doubanBag],
  ['crockBean','郫县豆瓣零称',92,68,0xc3271d,0x1d1311,crockBean],
  ['crockSoy','酱油零打',92,68,0xc3271d,0x1d1311,crockSoy],
  ['crockWine','包谷酒零打',92,68,0xc3271d,0x1d1311,crockWine],
  ['orange','美年达',120,78,0xe58012,0x197342,orange],
  ['lemonade','七喜',89,60,0x218137,0xf4e7a5,lemonade],
  ['beer','山城啤酒',130,104,0xc5a046,0xab231d,beer],
  ['clear','天府百柠',116,71,0x386a35,0xffe990,clear],
  ['lightSpirit','几江牌江津老白干',131,99,0xcb2423,0xfff2c6,lightSpirit],
  ['riceWine','孝感佬米酒',94,113,0xd5cdb0,0xb71e1e,riceWine],
  ['sesameOil','乡韵小磨香油',86,113,0xe9d5ad,0x331b12,sesameOil],
  ['chiliOil','红油',116,74,0xa12819,0xffcb81,chiliOil],
  ['spirit','诗仙太白',102,108,0xb3251a,0xf0b259,spirit],
  ['water','康师傅饮用矿物质水',121,77,0x8fc6d3,0x224c91,water],
  ['powder','乐口福麦乳精',109,126,0xf2a42f,0xffeda8,powder],
  ['malt','糖水桔子罐头',104,112,0xe58524,0xffe089,malt],
  ['soap','雕牌透明皂',130,52,0xe4cc6d,0x155961,soap],
  ['herb','两面针中药牙膏',136,50,0x37695c,0xebdfaf,herb],
  ['tooth','冷酸灵',144,52,0xabcbd9,0x215b99,tooth],
  ['shampoo','蜂花洗发精',79,119,0xb51d19,0xfad983,shampoo],
  ['conditioner','蜂花护发素',79,119,0xecc537,0x725019,conditioner],
  ['suds','奥妙洗衣粉',103,111,0x8cc5ce,0xb82f28,suds],
  ['coil','蚊香',100,115,0x325c39,0xf3d17d,coil],
  ['cooling','六神花露水',80,125,0x197450,0x20452f,cooling],
  ['haw','山楂片',127,48,0xc74022,0xf5dcb6,haw],
  ['moon','华生园月饼',116,120,0x9a231e,0xffca6f,moon],
  ['beerMark','一品山城',75,66,0xb28f45,0xad251b,beerCollar],
  ['spiritMark','诗仙太白',70,68,0xb0211c,0xffeacb,spiritCollar],
  ['lightMark','几江牌',76,55,0xb52820,0xf4dfad,lightCollar],
  ['riceMark','米酒',65,44,0xac1b16,0xe2b952,riceCollar],
  ['drinkMark','天府',72,47,0x28612b,0xf0deb2,drinkCollar],
  ['orangeMark','Mirinda',74,48,0xc3521b,0xefd19d,orangeCollar],
  ['lemonMark','七喜',64,45,0x407a34,0xf2d783,lemonCollar],
  ['sauceMark','中华老字号',88,60,0xc32921,0xd5b572,vinegarCollar],
  ['coolingMark','六神',68,57,0x33805a,0xf0daa2,coolingCollar],
  ['bathInfo','使用说明',68,90,0xf6f4dc,0x385d4a,bathInfo]
]
export function pantryArt(register){
  for(const plate of plates)register(...plate)
}
