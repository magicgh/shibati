import {siteKey} from '../live/sites.js'
import {polygon,corners} from '../terrain.js'

// A local command must describe one complete existing structure. A sign on
// a house, multi-step edits and user-added models belong to the normal editor.
const rooms=[
  ['noodles',/^(?:小?面馆|面店|noodle (?:shop|restaurant))$/],
  ['supplies',/^(?:副食店|杂货铺|小卖部|grocery(?: store)?|grocer)$/],
  ['tea',/^(?:茶馆|茶楼|tea ?house)$/],['home',/^(?:居民家|民居内景|family home)$/],
  ['hotpot',/^(?:火锅店|火锅馆|hot ?pot (?:restaurant|shop))$/],
  ['parlor',/^(?:麻将馆|麻将室|mahjong (?:room|parlor|parlour))$/],
  ['cinema',/^(?:电影院|影院|cinema)$/]
]
export function demolition(value){
  const raw=String(value).normalize('NFKC').trim().toLowerCase()
    .replace(/[。.!！]+$/,'').replace(/^(?:请你?|帮我|麻烦|please\s+)+/,'').trim()
  if(/刚才|生成|新加|刚加|新增|之前|\b(?:added|new|generated|previous)\b/.test(raw))return null
  const cn=raw.replace(/\s/g,'').replace(/(?:一下|吧)$/,'')
  const cmd='(?:移除|删除|去掉|拆除|拆掉|拆了|拆|删掉|清除)'
  const zh=cn.match(new RegExp('^'+cmd+'(.+)$'))||cn.match(new RegExp('^(?:把|将)?(.+?)'+cmd+'$'))
  const en=raw.match(/^(?:remove|demolish|delete|tear down|knock down|take down|erase)\s+(.+)$/)
  if(!zh&&!en)return null
  let body=(zh||en)[1]
  const side=/左|\bleft\b/.test(body)?-1:/右|\bright\b/.test(body)?1:0
  body=zh?body.replace(/^(?:我|玩家|前面|前方|正前方|面前|眼前|对面|附近|最近|这里|左手边|右手边|左[侧边前]?方?|右[侧边前]?方?|的|这|那|一|幢|栋|座|间|家|个|所|正对着|正对|看着|看到|当前|视野中|屏幕中间)+/,''):
    body.replace(/\b(?:the|this|that|a|an|in front of me|ahead of me|straight ahead|ahead|on (?:the |my )?(?:left|right)|to (?:the |my )?(?:left|right)|left|right|i am looking at|i'm looking at|facing me|closest|nearest)\b/g,' ').replace(/\s+/g,' ').trim()
  const room=rooms.find(([,pattern])=>pattern.test(body))?.[0]
  if(!room&&!/^(?:建筑物?|房屋|房子|楼房|楼|大楼|老房子|楼宇|民居|店铺|商铺|铺子|房|building|house|structure|shop|store)$/.test(body))return null
  return {side,room}
}

// Intersect horizontal rays with the actual oriented parcel, using pitch
// to reject roofs below the sightline and houses on a higher terrace.
function hit(plot,eye,a){
  const dx=Math.sin(a),dz=Math.cos(a)
  let enter=0,exit=32
  for(const [u,v,k] of plot.planes){
    const d=u*dx+v*dz,t=-k-u*eye.x-v*eye.z
    if(Math.abs(d)<1e-8){if(t<0)return Infinity;continue}
    if(d<0)enter=Math.max(enter,t/d)
    else exit=Math.min(exit,t/d)
    if(enter>exit)return Infinity
  }
  const y=eye.y+Math.tan(eye.pitch||0)*enter
  if(y<plot.door[1]-.65||y>plot.door[1]+plot.levels*3.15+.8)return Infinity
  return enter
}

export function visibleSites(world,eye,omitted=new Set(),side=0){
  const rows=[]
  for(const b of world.mapBlocks??[]){
    if(!b.door)continue
    const id=siteKey(...b.door)
    if(omitted.has(id))continue
    const plot=b.planes?b:{...b,...polygon(corners(b))}
    const dx=(b.x1+b.x2)*.5-eye.x,dz=(b.z1+b.z2)*.5-eye.z
    const lateral=dx*Math.cos(eye.yaw)-dz*Math.sin(eye.yaw)
    if(side&&side*lateral<.12)continue
    const angles=side?[.47,.67,.86,1.07,1.27,1.49,.25].map(v=>v*side):[0,-.08,.08,-.18,.18,-.31,.31]
    let score=Infinity
    for(const theta of angles){
      const d=hit(plot,eye,eye.yaw+theta)
      if(d<.01)continue
      score=Math.min(score,d+Math.abs(theta)*(side?1.65:19))
    }
    if(Number.isFinite(score))rows.push({id,score,room:b.room,form:b.form,levels:b.levels,door:b.door})
  }
  return rows.sort((a,b)=>a.score-b.score)
}

export function selectSite(world,eye,omitted,request){
  if(request.room){
    const b=world.mapBlocks?.find(b=>b.room===request.room||b.form===request.room)
    const id=b?.door&&siteKey(...b.door)
    return id&&!omitted.has(id)?id:null
  }
  return visibleSites(world,eye,omitted,request.side)[0]?.id??null
}
