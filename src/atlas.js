import { northUp, degrees } from './geography.js'
import { cartography } from './cartography.js'
import { clamp } from './math.js'

const names={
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
  parlor:['麻将馆','Mahjong room'],
  school:['厚慈街小学','Houci School'],arch:['老门楼','Stone gate'],
  home:['老民居','Family home'],noodles:['小面','Noodle shop'],
  supplies:['副食店','Grocery'],hotpot:['老灶火锅','Hotpot'],
  tea:['梯坎茶馆','Teahouse'],repair:['家电修理','Repair stand'],
  doufunao:['豆腐脑','Tofu pudding'],well:['老水井','Old well'],shine:['擦鞋摊','Shoeshine'],
  cool:['凉虾凉糕','Dessert cart'],coldNoodles:['凉面摊','Cold noodles']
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
// The large map is north up. The small map is aligned with the downhill view.
// Both use the very same collision patches and entrances as the walking model.
export function atlas(world,settings){
  const button=get('map'),dialog=get('streetAtlas'),holder=get('atlasArea')
  const drawing=tag('svg',{'aria-hidden':true,xmlns:ns})
  holder.prepend(drawing)
  const land=tag('g',{}),labels=tag('g',{id:'mapLabels'})
  const player=tag('g',{id:'mapYou'})
  player.append(tag('circle',{r:15,fill:'#f29864',opacity:.24}),
    tag('circle',{r:10,fill:'#1d3932',stroke:'#f6dfbe','stroke-width':1.5}),
    tag('path',{d:'M0 -9 6 6 0 3.6-6 6Z',fill:'#fdaf76'}))
  drawing.append(land,labels,player)
  const {minX,maxX,minZ,maxZ,roads,treads,rooms,low,high,shops,trees}=cartography(world,northUp)
  const features=[]
  const keyPlaces=new Set()
  function pin(x,z,name,kind=0,side=1){
    const [east,south]=northUp(x,z)
    features.push({x:east,z:south,name,kind,side})
  }
  for(const r of world.interiors){
    pin(r.pos[0],r.pos[2],r.kind,2,-Math.sign(Math.sin(r.angle))||1)
  }
  for(const r of world.mapPins??[]){
    pin(r.x,r.z,r.name,r.kind??0,r.side??1)
    keyPlaces.add(r.name)
  }
  for(const q of world.loops){
    if(keyPlaces.has(q.name))continue
    const g=q.flats[Math.floor(q.flats.length/2)]
    pin((g.x1+g.x2)*.5,g.z,q.name,0,-Math.sign(q.x))
  }
  const top=world.landings[0],bottom=world.landings.at(-1)
  if(!keyPlaces.has('较场口'))pin(0,top.z1,'较场口',1,1)
  pin(.47,(top.z+bottom.z)*.5,'十八梯',1,1)
  if(!keyPlaces.has('厚慈街'))pin(.26,bottom.z,'厚慈街',1,-1)
  const path=(d,fill,stroke,width,opacity=1)=>tag('path',{d,fill,stroke,
    'stroke-linejoin':'round','stroke-width':width,opacity})
  land.append(path(low,'#344f47','#203831',.19),path(high,'#446054','#1f372f',.22),
    path(shops,'none','#abac7a',.72),path(trees,'#527e5a','#294c34',.26,.72),
    path(roads,'#d9d6bb','#e6dcc0',.18),path(treads,'none','#51746b',.098),
    path(rooms,'#e69a67','#ffe4b5',.21))
  features.sort((a,b)=>b.kind-a.kind)
  let w=0,h=0,zoom=1,fit=1,look,center=[0,0]
  const midpoint=()=>[(minX+maxX)/2,(minZ+maxZ)/2]
  const marker=()=>{
    const [px,pz]=northUp(look.x,look.z)
    player.setAttribute('transform','translate('+R(w/2+(px-center[0])*zoom)+' '+
      R(h/2+(pz-center[1])*zoom)+') rotate('+R(180+degrees+look.yaw*180/Math.PI)+')')
  }
  function draw(){
    if(!look||!dialog.open)return
    const zh=settings.lang==='zh'
    center[0]=clamp(center[0],minX,maxX);center[1]=clamp(center[1],minZ,maxZ)
    const x=w/2-center[0]*zoom,y=h/2-center[1]*zoom
    land.setAttribute('transform','translate('+R(x)+' '+R(y)+') scale('+R(zoom)+')')
    const positions=[],out=[]
    for(const site of features){
      const j=x+zoom*site.x,k=y+zoom*site.z
      if(j<8||j>w-8||k<5||k>h-6)continue
      const hot=site.kind===2,primary=site.kind===1
      const name=locations[site.name]?.[zh?0:1]??(zh?site.name:names[site.name]??site.name)
      const size=w<442?hot?12:primary?12:10.7:hot?13:primary?13:12
      const width=(zh?name.length*size:name.length*size*.57)+10
      const dir=site.side
      const fill=hot?'#ffbd8c':primary?'#fff6cd':'#c4d9c9'
      const r=hot?3.8:2.4
      let chosen
      // Keep room and street labels on the outside of the lane, using a
      // short leader whenever the viewport would force a collision.
      for(const delta of [0,-20,20,-40,40,60,-60,80,-80]){
        for(const side of [dir,-dir]){
          const px=j+side*((w>475?34:19)+Math.abs(delta)*.21),py=k+delta
          const a=side===1?px-3:px-width+3,b=a+width
          if(a<4||b>w-4||py<13||py>h-13)continue
          if(a<67&&py<58||a<112&&py>h-46)continue
          if(positions.some(o=>o.a<b+5&&o.b>a-5&&Math.abs(o.y-py)<18))continue
          if(features.some(other=>other.kind>=site.kind&&x+zoom*other.x>a-8&&x+zoom*other.x<b+8&&Math.abs(y+zoom*other.z-py)<12))continue
          positions.push({a,b,y:py})
          chosen={px,py,side}
          break
        }
        if(chosen)break
      }
      if(!chosen&&!hot)continue
      out.push(tag('circle',{cx:R(j),cy:R(k),r,stroke:'#193830','stroke-width':1.45,fill}))
      if(!chosen)continue
      const {px,py,side}=chosen
      out.push(tag('path',{d:'M'+R(j+side*(r+1))+' '+R(k)+' L'+R(px-4*side)+' '+R(py),
        stroke:fill,'stroke-opacity':.63,'stroke-width':1,fill:'none'}))
      out.push(tag('text',{x:R(px),y:R(py+4.6),'text-anchor':side===1?'start':'end',
        'font-size':size,fill,'font-weight':hot||primary?640:460,'stroke-linejoin':'round',stroke:'#192e2c',
        'stroke-width':4,'paint-order':'stroke'},name))
    }
    labels.replaceChildren(...out)
    marker()
    const metres=[1,2,5,10,20,50,100,200,500].filter(v=>v*zoom<88).at(-1)??1
    const measure=get('metres')
    measure.textContent=metres+(zh?' 米':' m')
    measure.style.width=R(zoom*metres)+'px'
  }
  function overview(){
    w=holder.clientWidth;h=holder.clientHeight
    drawing.setAttribute('viewBox','0 0 '+w+' '+h)
    fit=Math.min((w-53)/(maxX-minX+5),(h-63)/(maxZ-minZ+6),10)
    zoom=fit;center=midpoint()
    draw()
  }
  button.onclick=()=>{dialog.showModal();overview()}
  dialog.querySelector('.close').onclick=()=>dialog.close()
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  window.addEventListener('resize',()=>{if(dialog.open)overview()})
  return eye=>{look=eye;if(dialog.open)marker()}
}
