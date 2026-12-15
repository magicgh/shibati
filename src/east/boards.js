import { M, PI, rng, tint } from '../math.js'
import { baseLayer, age } from '../inkWeather.js'
import { jot } from '../handwriting.js'
import { quartzClock } from '../timepieces.js'

// The keys identify existing simulation notices, not surveyed addresses.
// Only promote an existing notice of the same trade at the same doorway.
// Other doors may carry one of the lane businesses below. No shop number,
// extra tenant or walkable room is assigned.
const entries=new Map([
  [0xfc832874,[5,'配钥匙',-.962,.352,.952,0xd8b763,0x392d21,'paint']],
  [0x728a020e,[5,'修表',0,1.071,.324,0x385450,0xefe0b8,'brush']],
  [0x83ca0580,[3,'收旧报纸',0,1.365,.295,0xbfb397,0x352e27,'pen']],
  [0x76b2805e,[6,'缝纫加工',0,1.542,.331,0x853f2f,0xe6d6ad,'brush']],
  [0x48d3638d,[3,'收旧家电',-.938,.335,1.013,0x2e5c68,0xe6d7a5,'paint']],
  [0x7adafeae,[6,'补衣服',-.957,.374,.871,0xd3c899,0x882e28,'brush']],
  [0x9ba2965d,[5,'钟表修理',0,1.121,.304,0xb7c5b5,0x48362a,'pen']],
  [0xb533966f,[5,'修表配钥匙',0,1.473,.302,0x7a3023,0xf3d490,'paint']],
  [0x1d4ac023,[0,'单间出租',.955,.291,.881,0xd5c6a2,0x43342a,'pen']]
])
const color=n=>'#'+n.toString(16).padStart(6,'0')
function paintFace(f,label,w,h,bg,fg,hand,seed,vertical,timber){
  const W=Math.round(w*381),H=Math.round(h*381)
  const card={kind:vertical?'vertical':'shop',label,bg,fg,
    surface:timber?'wood':'metal',widthPx:W,heightPx:H}
  const id=f.w.labels.push({...card,w,h,key:'east/board/'+seed,kind:'vector',
    paint(ctx){
      const r=rng(seed^0x328ea5)
      baseLayer(ctx,card,r)
      const edge=Math.min(W,H)*.058
      if(hand!=='pen'){
        ctx.save()
        ctx.globalAlpha=.58
        ctx.strokeStyle=color(fg)
        ctx.lineWidth=2
        ctx.strokeRect(edge,edge,W-2*edge,H-2*edge)
        ctx.restore()
      }
      if(vertical){
        const dy=(H-edge*3)/label.length
        for(const [i,ch] of [...label].entries()){
          jot(ctx,ch,W*r(.091,.155),edge*1.5+(i+.092)*dy,W*.748,dy*.821,color(fg),
            'paint',seed+211*i,.018,hand)
        }
      }else{
        const inset=hand==='pen'?.093:.063
        jot(ctx,label,W*inset,H*.144,W*(1-inset*2),H*.711,color(fg),
          'paint',seed,hand==='pen'?.014:.022,hand)
      }
      age(ctx,card,r)
    }})-1
  return g=>g.panel(0,0,-.0225,w,h,M.sign,0xffffff,1,[id+.002,.002,.996,.996])
}

function board(f,text,w,h,bg,fg,hand,seed,both){
  const timber=hand!=='paint',rail=timber?M.wood:M.metal
  const tone=timber?0x674732:0x77533d
  const face=paintFace(f,text,w,h,bg,fg,hand,seed,both,timber)
  f.box(0,0,0,w+.018,h+.016,.043,rail,tone,.86)
  const r=rng(seed)
  for(const g of both?[f,f.child(0,0,0,PI)]:[f]){
    face(g)
    g.w.detail(1,()=>{
      for(const s of [-1,1]){
        g.box(0,s*(h*.5+.004),-.016,w+.028,.015,.027,rail,tint(tone,r(.89,1.26)),.88)
        for(const t of [-1,1]){
          const x=t*(w*.5-.026),y=s*(h*.5-.028)
          g.bar([x,y,-.022],[x,y,-.03],.009,M.metal,tint(tone,r(.62,1.43)),6,.006,true)
          g.panel(x,y-.017,-.0231,.003,r(.017,.041),M.metal,0x795035,.72)
        }
      }
    })
  }
}

function blade(f,x,y,reach,data,seed){
  const [,label,,w,h,bg,fg,hand]=data
  const iron=0x604535
  const g=f.child(x,y,-reach,PI/2)
  board(g,label,w,h,bg,fg,hand,seed,true)
  for(const s of [-1,1]){
    const a=y+s*(h*.5-.092)
    f.box(x,a,-.029,.092,.138,.072,M.metal,iron,.84)
    f.bar([x,a,-.043],[x,a,-reach+w*.5-.006],.014,M.metal,iron,5)
    f.bar([x,a-.049*s,-.061],[x,a,-reach+w*.5+.014],.008,M.metal,0x75563e,4)
    for(const t of [-1,1])f.bar([x+.026*t,a,-.062],[x+.026*t,a,-.073],.007,M.metal,0x876e5a,6,.006,true)
  }
}

// Small home businesses of the back lanes, each painted once over its own
// door. The names are invented and do not repeat the main street.
const lane=[
  ['月台坝茶馆',0x3d2b20,0xe6c98d,'paint'],['善果巷理发',0xe3dccb,0x8e2316,'paint'],
  ['刘婆婆缝补',0x2f4f57,0xe8dcb5,'brush'],['老陈修鞋',0xd8c9a2,0x2d2620,'pen'],
  ['胖妹冒菜',0x9a2a1b,0xf2d49a,'paint'],['张医生诊所',0xe9e6dc,0xa3221a,'paint'],
  ['蜂窝煤',0x2b2b28,0xe7e0cf,'brush'],['兄弟棋牌室',0x284a63,0xeee2bd,'paint'],
  ['打米磨面',0xcbb98f,0x3a2c20,'brush'],['平安旅社',0x6b2a20,0xf0d9a6,'paint'],
  ['收荒货',0xd4c7a8,0x2e2a24,'pen'],['何记豆花',0xb8361f,0xfbe3ad,'paint'],
  ['水电安装',0x30465a,0xe5dcc0,'paint'],['李二杂货',0xd9cb9f,0x7b2416,'brush'],
  ['冰粉凉虾',0x3a6b63,0xf4ecd0,'paint']
]
// A lane keeps a few boards well apart. Each name is used once.
function laneSign(g,seed,code){
  const signs=g.w.laneSigns??={names:new Set(),at:[]}
  if((seed>>>9)%10>5||signs.at.some(([x,z])=>Math.hypot(x-g.x,z-g.z)<11))return null
  const free=lane.filter(([label])=>!signs.names.has(label))
  if(!free.length)return null
  const [label,bg,fg,hand]=free[(seed>>>3)%free.length]
  signs.names.add(label)
  return [code,label,0,Math.min(1.12,.3+.17*label.length),.3,bg,fg,hand]
}

export function doorNotice(g,seed,code){
  const data=entries.get(seed)??laneSign(g,seed,code)
  if(!data||data[0]!==code)return false
  ;(g.w.laneSigns??={names:new Set(),at:[]}).at.push([g.x,g.z])
  const [,label,x,w,h,bg,fg,hand]=data
  if(x)blade(g,x,1.462,w*.5+.121,data,seed)
  else{
    // Against the fixed transom, above the two opening leaves and
    // below the tin hood. The battens land on the timber uprights.
    const watch=label==='钟表修理',u=watch?.174:0
    for(const s of [-1,1])g.box(u+w*.363*s,2.006,-.145,.046,.291,.051,M.wood,0x614532)
    board(g.child(u,2.003,-.184),label,w,h,bg,fg,hand,seed,false)
    if(watch){
      g.box(-.567,2.003,-.134,.238,.279,.044,M.wood,0x503626,.92)
      quartzClock(g.child(-.567,2.003,-.198),.155,0x4e3331,'watch')
    }
  }
  return true
}

export function kioskBlade(f,w){
  // Repeat the goods listed on the tiny paper at the hatch on the
  // crosswise edge of the same jamb, facing the approaching lane.
  blade(f,w*.5-.061,1.449,.311,[7,'烟糖日杂',0,.393,1.136,0xe2d49f,0xa43520,'paint'],0x27821)
  f.barrier(w*.5-.061,-.266,.064,.53)
}
