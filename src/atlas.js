import { siteKey } from './live/sites.js'
import { northUp } from './geography.js'
import { bearing, cartography, stepLines } from './cartography.js'
import { placeLabels } from './atlas/layout.js'

const names={
  '储奇门小巷子':'Chuqimen Xiaoxiangzi','板板桥':'Banban Bridge','东口小卖部':'Corner shop',
  '水沟巷':'Shuigou Lane', '清真寺巷':'Qingzhensi Lane',
  '十八梯':'Shibati', '大巷子':'Daxiangzi', '储奇门大巷子':'Chuqimen Daxiangzi',
  '凤凰台街':'Fenghuangtai', '凤凰台':'Fenghuangtai', '永兴巷':'Yongxing Lane',
  '轿铺巷':'Jiaopu Lane', '响水桥街':'Xiangshuiqiao', '善果巷':'Shanguo Lane',
  '守备街':'Shoubei St', '花街子':'Huajiezi', '厚慈街':'Houci St',
  '响水桥':'Xiangshuiqiao', '下回水沟':'Xiahuishuigou', '瞿家沟':'Qujiagou',
  '月台坝':'Yuetaiba', '中兴路':'Zhongxing Rd', '解放西路':'Jiefang West Rd',
  '较场口':'Jiaochangkou', '黄土坡':'Huangtupo', '黄葛树':'Ficus tree',
  '大隧道':'Old tunnel', '较场口方向':'Jiaochangkou', '长江方向':'Yangtze River'
}
const locations={
  papers:['报刊铺','Newsagent'],kiosk:['小卖部','Corner shop'],
  yard35:['善果巷35号','35 Shanguo'],yard44:['月台坝44号附1','44-1 Yuetaiba'],
  house24:['月台坝24号','24 Yuetaiba'],
  parlor:['麻将馆','Mahjong room'],
  school:['厚慈街小学','Houci School'],arch:['老门楼','Stone gate'],
  home:['老民居','Family home'],noodles:['小面','Noodle shop'],
  supplies:['副食店','Grocery'],hotpot:['老灶火锅','Hotpot'],
  tea:['梯坎茶馆','Teahouse'],repair:['家电修理','Repair stand'],
  doufunao:['豆腐脑','Tofu pudding'],well:['老水井','Old well'],shine:['擦鞋摊','Shoeshine'],
  cool:['凉虾凉糕','Dessert stall'],coldNoodles:['凉面摊','Cold noodles']
}
const ns='http://www.w3.org/2000/svg'
function tag(name,attrs,text){
  const el=document.createElementNS(ns,name)
  for(const [key,v] of Object.entries(attrs))el.setAttribute(key,String(v))
  if(text)el.textContent=text
  return el
}
const get=id=>document.getElementById(id)
const R=x=>Number(x.toFixed(3))

const short={
  en:{noodles:'Noodles',hotpot:'Hotpot',home:'Home',supplies:'Grocery',parlor:'Mahjong',tea:'Teahouse',
    '清真寺巷':'Qingzhensi Ln','轿铺巷':'Jiaopu Ln','水沟巷':'Shuigou Ln','永兴巷':'Yongxing Ln',
    '善果巷':'Shanguo Ln',repair:'Repairs',kiosk:'Kiosk'},
  zh:{tea:'茶馆',hotpot:'火锅店',repair:'修理摊'}
}

function places(world){
  const sites=[],used=new Set()
  const put=(x,z,name,kind,side=1,alternate=[])=>{
    if(used.has(name))return
    used.add(name)
    const [east,south]=northUp(x,z)
    sites.push({east,south,name,kind,side,alternate})
  }
  // The old street bends. Put its label on a measured main landing away
  // from the grocery door, not on a fixed x halfway down the district.
  const land=q=>[(q.x1+q.x2)*.5,q.z]
  const pins=world.mapPins??[]
  for(const p of pins){
    const major=p.name==='较场口'||p.name==='厚慈街'
    put(p.x,p.z,p.name,major?0:p.name==='大隧道'?2:4,p.side||1)
  }
  const top=world.landings[0],bottom=world.landings.at(-1)
  put(0,top.z1,'较场口',0)
  put(.26,bottom.z,'厚慈街',0,1)
  put(...land(world.landings[6]??top),'十八梯',0,-1)
  for(const room of world.interiors){
    put(room.pos[0],room.pos[2],room.kind,1,-Math.sign(Math.sin(room.angle))||1)
  }
  if(world.east){
    const {stations,house24,kiosk}=world.east
    const anchor=key=>northUp(stations[key].x,stations[key].z)
    for(const [key,name,kind,side,more] of [['stone','月台坝',0,-1,[]],['u3','善果巷',0,1,[]],
      ['b4','储奇门小巷子',2,1,['b3','b2']],['se','储奇门大巷子',2,-1,['arch','ne']],
      ['c2','板板桥',2,-1,['c3','c4']]]){
      const {x,z}=stations[key]
      put(x,z,name,kind,side,more.map(anchor))
    }
    // These two portals sit slightly off their facade centre lines.
    for(const [lot,u,name] of [[stations.yard35.lot,0,'yard35'],[stations.yard44.lot,-.671,'yard44'],[house24,.43,'house24']]){
      const {x,z,angle}=lot
      if(world.omitted?.has(siteKey(x,lot.y,z)))continue
      put(x+u*Math.cos(angle),z-u*Math.sin(angle),name,3,1)
    }
    if(kiosk)put(kiosk.pos[0],kiosk.pos[2],'kiosk',4,1)
  }
  for(const lane of world.loops){
    const middle=Math.floor(lane.flats.length/2)
    const other=[lane.flats[middle+1],lane.flats[middle-1]].filter(Boolean).map(q=>northUp(...land(q)))
    put(...land(lane.flats[middle]),lane.name,2,-Math.sign(lane.x)||1,other)
  }
  return sites.sort((a,b)=>a.kind-b.kind)
}

function drawLabels(group,sites,zh,frame,player,avoid){
  const {w,h,X,Y,streets}=frame
  const small=Math.min(w,h)<435
  const large=Math.min(w,h)>730
  const colors=['#fff1c8','#ffb67e','#e2f0e0','#eddfba','#c3d7cd']
  const sizes=small?[13.5,12.7,12,12,12]:large?[16,15,14,13.5,13]:[15,14,13,12.5,12.5]
  const marks=sites.map(site=>{
    const {kind,name}=site
    const fill=colors[kind]
    const text=(small&&short[zh?'zh':'en'][name])||locations[name]?.[zh?0:1]||(zh?name:names[name]??name)
    const el=tag('text',{'font-size':sizes[kind],fill,'font-weight':kind<2?650:500,
      'stroke-linejoin':'round',stroke:'#192e2c','stroke-width':3.6,'paint-order':'stroke'},text)
    if(small&&text.length>15&&text.includes(' ')){
      const split=text.indexOf(' ')
      el.setAttribute('text-anchor','middle')
      el.replaceChildren(tag('tspan',{x:0},text.slice(0,split+1)),tag('tspan',{x:0,dy:'1.13em'},text.slice(split+1)))
    }
    const anchors=site.alternate.map(([x,y])=>({x:X(x),y:Y(y)}))
    return {...site,x:X(site.east),y:Y(site.south),anchors,el,fill,r:kind===1?3.2:kind<3?2.45:2,optional:kind>=3}
  })
  // System fonts differ between Chinese, Latin and mobile platforms. Use
  // the browser's own SVG text extents in one read pass after one write.
  group.replaceChildren(...marks.map(q=>q.el))
  for(const q of marks){
    const {x,y,width,height}=q.el.getBBox()
    Object.assign(q,{w:width,h:height,dx:x+width/2,dy:y+height/2})
  }
  const leaders=[],labels=[]
  for(const {site,cx,cy,line,here} of placeLabels(w,h,marks,streets,player,avoid)){
    const {el,r,fill}=site,{x,y}=line
    el.setAttribute('transform','translate('+R(cx-site.dx)+' '+R(cy-site.dy)+')')
    labels.push(el)
    const d='M'+R(x)+' '+R(y)+'L'+R(line.u)+' '+R(line.v)
    leaders.push(tag('path',{d,stroke:'#17302c','stroke-width':2.1,opacity:.67}),
      tag('path',{d,stroke:fill,'stroke-width':1,opacity:.83}))
    if(!here)leaders.push(tag('circle',{cx:R(x),cy:R(y),r,stroke:'#16302c','stroke-width':1.25,fill}))
  }
  group.replaceChildren(...leaders,...labels)
}

export function atlas(world,settings,chart=cartography(world)){
  const button=get('map'),dialog=get('streetAtlas'),holder=get('atlasArea')
  const drawing=tag('svg',{'aria-hidden':true,xmlns:ns})
  holder.prepend(drawing)
  const land=tag('g',{}),labels=tag('g',{id:'mapLabels'})
  const player=tag('g',{id:'mapYou'})
  const arrow=tag('path',{d:'M0 -8 5.9 6 0 3.5-5.9 6Z',fill:'#ffb46e',stroke:'#ffe6ba',
    'stroke-width':.9,'stroke-linejoin':'round'})
  player.append(tag('circle',{r:12.8,fill:'#f29864',opacity:.29}),
    tag('circle',{r:9.8,fill:'#15312d',stroke:'#f7dfb9','stroke-width':1.35}),arrow)
  drawing.append(land,labels,player)
  const {minX,maxX,minZ,maxZ,roads,main,rooms,low,high,courts,shops,trees,flights,paving}=chart
  const path=(d,fill,stroke,width,opacity=1)=>tag('path',{d,fill,stroke,
    'stroke-linejoin':'round','stroke-width':width,opacity,'paint-order':'stroke'})
  const treads=path('','none','#66786a',.26,.88)
  land.append(path(low,'#375248','#142f2c',.42),path(high,'#496657','#18342f',.47),
    path(courts,'#1e3932','#738572',.52),path(roads,'#c1cfb9','#132d27',.97),path(main,'#f3d9a7','none',0),treads,
    path(shops,'none','#cca765',.62),path(rooms,'#dc874e','#ffe1b8',.68),
    path(trees,'#679266','#263e2e',.43,.92))
  const sites=places(world)
  let look,frame,lastX,lastZ,lastYaw
  function marker(){
    lastX=look.x;lastZ=look.z;lastYaw=look.yaw
    const [px,pz]=northUp(lastX,lastZ)
    const {X,Y,m}=frame,x=X(px),y=Y(pz)
    player.setAttribute('transform','translate('+R(x)+' '+R(y)+') scale('+m+')')
    arrow.setAttribute('transform','rotate('+R(bearing(look.yaw))+')')
    return {x,y,r:13*m}
  }
  function overview(){
    if(!look||!dialog.open)return
    const area=holder.getBoundingClientRect(),w=area.width,h=area.height
    if(w<40||h<40)return
    const compact=Math.min(w,h)<435
    const zh=settings.lang==='zh'
    const inset=compact?11:23
    const scale=Math.min((w-2*inset)/(maxX-minX),(h-2*inset)/(maxZ-minZ))
    const x=(w-(minX+maxX)*scale)/2,y=(h-(minZ+maxZ)*scale)/2
    const X=v=>x+scale*v,Y=v=>y+scale*v
    frame={X,Y,w,h,m:compact?.78:1,streets:paving.map(pts=>pts.map(([u,v])=>[X(u),Y(v)]))}
    drawing.setAttribute('viewBox','0 0 '+w+' '+h)
    land.setAttribute('transform','translate('+x+' '+y+') scale('+scale+')')
    treads.setAttribute('d',stepLines(flights,scale))
    treads.setAttribute('stroke-width',R(.68/scale))
    const metres=[1,2,5,10,20,50,100,200,500].filter(v=>v*scale<(compact?80:108)).at(-1)??1
    const measure=get('metres')
    measure.textContent=metres+(zh?' 米':' m')
    measure.style.width=R(scale*metres)+'px'
    const avoid=[get('north'),measure].map(el=>{
      const b=el.getBoundingClientRect()
      return {l:b.left-area.left-3,r:b.right-area.left+3,t:b.top-area.top-3,b:b.bottom-area.top+3}
    })
    drawLabels(labels,sites,zh,frame,marker(),avoid)
  }
  button.onclick=()=>{dialog.showModal();overview()}
  dialog.querySelector('.close').onclick=()=>dialog.close()
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  window.addEventListener('resize',overview)
  function update(eye){
    look=eye
    if(!dialog.open)return
    if(!frame||eye.x!==lastX||eye.z!==lastZ)overview()
    else if(eye.yaw!==lastYaw)marker()
  }
  update.dispose=()=>{window.removeEventListener('resize',overview);drawing.remove()}
  return update
}
