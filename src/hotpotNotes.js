import { M, rng, cos, sin } from './math.js'
import { registerPrint } from './hotpotPrint.js'
import { chalk } from './hotpotScript.js'

const pen=0x213d56,red=0x932c20
const hand=(word,x,y,h,step,c,seed)=>chalk(word,x,y,h,step,c,seed,true)
const rect=(w,h,c)=>'<rect width="'+w+'" height="'+h+'" fill="'+c+'"/>'
const line=(path,c,width=1)=>'<path d="'+path+'" fill="none" stroke="'+c+'" stroke-width="'+width+'"/>'
const metalText=(word,x,y,h)=>'<text x="'+x+'" y="'+y+'" font-size="'+h+
  '" font-family="monospace" font-weight="bold" fill="#272c28">'+word+'</text>'

// Oil spots, rubbed corners and the occasional thumbprint are different on
// each sheet. None of the handwritten Chinese is drawn with a system font.
function wear(w,h,seed){
  const r=rng(seed)
  let sheet='<g opacity=".245">'
  for(let i=0;i<33;i++){
    const x=Math.floor(r(0,w)),y=Math.floor(r(0,h)),radius=i<3?r(3,12):r(.41,2.2)
    sheet+='<circle cx="'+x+'" cy="'+y+'" r="'+radius.toFixed(1)+'" fill="#a7773e"/>'
  }
  sheet+='<path d="M0 11L13 3L27 0H0M0 '+(h-23)+'l14 11 41 12H0ZM'+w+' 31l-27 -21 9 -10h18Z" fill="#ae8152"/>'
  return sheet+'</g>'
}

const price={毛肚:12,鸭肠:8,牛肉:10,黄喉:12,藕片:3,豆皮:3,青菜:2,肉片:8,啤酒:3}
const orders=[
  [['毛肚',2],['牛肉',1],['青菜',2],['豆皮',1],['啤酒',4]],
  [['黄喉',1],['鸭肠',2],['藕片',1],['豆皮',2]],
  [['毛肚',1],['鸭肠',1],['肉片',2],['青菜',1],['啤酒',2]]
]
const amount=list=>list.reduce((sum,[dish,qty])=>sum+price[dish]*qty,0)

function ticketArt(id){
  const list=orders[id],s=7342+id*972
  let svg=rect(244,344,['#e9d9ad','#ebc9a4','#e5d9b0'][id])
  svg+=hand('配菜单',79,28,34,41,red,s)
  svg+=hand((id%2+1)+'桌',183,28,33,25,pen,s+2)
  svg+='<ellipse cx="183" cy="28" rx="46" ry="23" transform="rotate(-6 183 28)" stroke="#a53421" stroke-width="2" fill="none"/>'
  svg+=line('M13 55H231V312H13Z M118 55V275 M164 55V314','#9c6b44',1.6)
  for(let i=0;i<6;i++)svg+=line('M13 '+(92+i*37)+'H231','#a67551')
  for(let j=0;j<list.length;j++){
    const [dish,n]=list[j],h=76+j*37
    svg+=hand(dish,58,h,31,39,pen,s+26*j)
    svg+=hand(String(n),137,h,32,18,pen,s+11*j)
    svg+=hand(String(price[dish]*n),193,h,31,18,pen,s+26*j+4)
    if(id!==2||j<2)svg+=line('M208 '+h+'q7 18 11 4l13 -18','#97362c',1.9)
  }
  svg+=hand('合',114,296,29,24,pen,s+583)
  svg+=hand(String(amount(list)),197,294,35,21,red,s+878)
  svg+=line('M167 307l58 -7','#903a29',1.4)
  svg+=metalText('No. 02'+(146+id),26,332,15)
  return svg+wear(244,344,s)
}

const ticketUV=orders.map((_,id)=>registerPrint('ticket'+id,'配菜单',244,344,0xd9c69e,pen,ticketArt(id)))

function bookArt(){
  let svg=rect(704,508,'#e1d1a8')
  const register=0x94402c
  for(let i=0;i<2;i++){
    const x=352*i,seed=15156+i*371
    svg+='<g transform="translate('+x+' 0)">'
    svg+='<rect x="0" width="352" height="508" fill="'+(i?'#e7d7ac':'#decfa8')+'"/>'
    svg+=hand(i?'二桌':'一桌',74,39,32,42,pen,seed)
    svg+=metalText(i?'No. 02147':'No. 02146',185,46,18)
    svg+=line('M23 69H330M23 73H330M23 463H330','#9c5943',2)
    svg+=line('M23 68V463M149 69V463M213 69V463M267 69V463M330 68V463','#a65947',1.7)
    for(let j=1;j<13;j++){
      svg+=line('M23 '+(73+j*30)+'H330','#77928a',1.15)
    }
    const list=orders[i]
    for(let j=0;j<list.length;j++){
      const [dish,n]=list[j],h=91+j*30
      svg+=hand(dish,76,h,27,37,pen,seed+31*j)
      svg+=hand(String(price[dish]),181,h,26,21,pen,seed+41*j)
      svg+=hand(String(n),238,h,25,21,pen,seed+47*j)
      svg+=hand(String(n*price[dish]),297,h,27,21,pen,seed+48*j)
    }
    const y=124+list.length*30
    svg+=hand('合',102,y,30,24,register,seed+34)
    svg+=hand(String(amount(list)),298,y,34,22,register,seed+76)
    svg+=line('M24 '+(y+8)+'q158 -1 296 -8','#93352b',1.9)
    svg+=line('M212 '+(y+2)+'l9 12 34 -42','#923428',2)
    if(!i){
      const next=orders[2]
      svg+=metalText('No. 02148',35,310,17)
      for(let j=0;j<next.length;j++){
        const [dish,n]=next[j],h=332+j*30
        svg+=hand(dish,76,h,27,37,pen,285+j)
        svg+=hand(String(n),238,h,25,21,pen,114+j)
        svg+=hand(String(n*price[dish]),297,h,27,21,pen,129+j)
      }
    }else {
      svg+=hand('空瓶',88,359,35,48,pen,5748)
      svg+=hand('12+6=18',228,361,35,19,pen,351)
      svg+=line('M161 378Q219 375 303 371','#292d41',2.2)
    }
    svg+=wear(352,508,seed)+'</g>'
  }
  return svg
}

const bookUV=registerPrint('ledger','记',704,508,0xe1d1a8,pen,bookArt())

function tape(f,x,y,z,w,h,slant,c=0xc6aa72){
  const p=(u,v)=>[x+w*u,y+h*v+u*slant,z]
  f.face(p(-.5,-.5),p(.5,-.5),p(.48,.446),p(-.46,.5),M.cloth,c,[.83,.93,1,.89])
  f.face(p(-.5,-.43),p(-.43,-.47),p(-.416,.484),p(-.53,.331),M.cloth,0xaa885d,.81)
  f.face(p(-.237,.43),p(.478,.291),p(.482,.406),p(-.261,.48),M.plain,0xdfc48a,.94)
}

function curl(f,uv,w,h,slope,lower=.012){
  const [u,v,du,dv]=uv
  const corner=(i,j)=>{
    const a=i/3,b=j/5
    const bend=lower*((1-b)**7*(.46+.31*cos(i*2))+.206*(i===3))
    return [(a-.5)*w-(b-.5)*slope,(b-.5)*h+(a-.5)*slope,-.002-bend]
  }
  for(let i=0;i<3;i++)for(let j=0;j<5;j++){
    f.face(corner(i,j),corner(i+1,j),corner(i+1,j+1),corner(i,j+1),M.sign,0xffffff,
      j===0?[.91,.924,1,1]:1,[u+du*i/3,v+dv*j/5,du/3,dv/5])
  }
}

export function ticket(f,id,w=.14,h=.208){
  const slope=(id-1)*.016-.003
  f.panel(.004,-.005,.001,w+.004,h-.004,M.cloth,0x8c7148,.87)
  curl(f,ticketUV[id](f),w,h,slope)
  tape(f,-slope/2,h*.5+.004,-.008,.054,.019,.006)
  f.bar([-.019,h*.456,-.003],[-.019,h*.456,-.012],.0031,M.glass,0x836b51,5,.0027,1)
}

export function ledger(f){
  f.box(0,.011,0,.315,.022,.231,M.cloth,0x3b3e32)
  const [u,v,du,dv]=bookUV(f)
  for(const s of [-1,1]){
    f.box(.078*s,.025,0,.149,.011,.228,M.plain,0xbba982)
    const profile=(i,z)=>{
      const t=i/8
      return [s*(.001+t*.151),.031+.0034*sin(3.05*t)+.001*t,z]
    }
    for(let i=0;i<8;i++){
      const a=profile(i,-.113),b=profile(i+1,-.113)
      f.face(a,b,profile(i+1,.113),profile(i,.113),M.sign,0xffffff,
        i===0?[.59,.99,.96,.65]:1,[u+du*(.5+s*i/16),v,du*s/16,dv])
    }
  }
  // Pen with the cap reversed, nib, a worn clip and brass join.
  const pt=t=>[-.132+.136*t,.039,-.089+.066*t]
  f.bar(pt(.074),pt(.693),.0048,M.glass,0x203c37,7,.0054)
  f.bar(pt(.682),pt(1),.0059,M.glass,0x20433f,8,.0059,1)
  f.bar(pt(.659),pt(.699),.006,M.glass,0xc4a465,8)
  f.bar(pt(.059),pt(.126),.002,M.glass,0xb49960,6,.0048)
  f.bar(pt(0),pt(.062),.0011,M.plain,0x2a2621,4,.0021)
  f.bar([-.029,.045,-.039],[.003,.045,-.023],.0012,M.glass,0xa99766,4)
}

const large=registerPrint('promo','冰啤酒',292,205,0xe2be75,red,
  rect(292,205,'#e1be73')+line('M8 8H284V197H8Z','#9d522e',3)+
  hand('冰啤酒',144,59,72,81,pen,8885)+hand('三元一瓶',143,146,59,65,red,1385)+
  line('M40 102L251 93','#953126',2)+wear(292,205,6802))

const service=registerPrint('service','修',238,291,0xdccf9c,pen,
  rect(238,291,'#ebdcac')+hand('六月十五日',118,43,35,42,pen,6715)+
  line('M13 76L215 67M13 146H222M13 202H222M13 257H222','#8a7759',1.4)+
  hand('换灯管',108,112,49,52,pen,4152)+hand('温度',76,170,44,52,pen,4072)+
  hand('4',173,166,46,32,pen,427)+metalText('°C',190,178,26)+
  line('M47 237Q74 269 77 247L151 207','#88352a',4)+wear(238,291,6503))

const model=registerPrint('plate','合格证',388,216,0xb5b299,pen,
  rect(388,216,'#b7b99f')+line('M7 7H381V209H7ZM7 67H381M7 104H381M7 141H381M7 174H381M173 68V174','#414639',2)+
  metalText('SC-318',26,50,41)+metalText('318 L',33,96,24)+metalText('220 V ~',197,96,23)+
  metalText('180 W',33,131,24)+metalText('50 Hz',197,131,23)+metalText('2-8 °C',33,164,21)+
  metalText('R134a',197,164,20)+metalText('No. 031 - 957624',21,201,23)+
  hand('合格证',292,38,33,42,red,768)+line('M224 14H365V59H224Z','#983c24',2.4)+wear(388,216,3246))

const display=registerPrint('thermostat','4',103,46,0x282822,0xe44419,
  rect(103,46,'#292a22')+'<text x="14" y="36" font-size="37" font-family="monospace" fill="#f05423">4°C</text>')

export function fridgePaper(f){
  const label=f.child(.204,1.407,-.022)
  curl(label,service(label),.151,.195,.006,.014)
  tape(label,-.013,.094,-.009,.091,.023,-.009)
  tape(label,.058,-.071,-.012,.056,.016,.02,0xb09966)
  const offer=f.child(-.127,1.155,-.018)
  curl(offer,large(offer),.207,.145,-.017,.012)
  for(const s of [-1,1])tape(offer,.076*s,.072-.007*s,-.007,.052,.021,.008*s)
  f.panel(.174,.698,-.018,.181,.104,M.metal,0x857e6e)
  f.panel(.174,.698,-.02,.174,.098,M.sign,0xffffff,1,model(f))
  for(const x of [.087,.261])for(const y of [.655,.741]){
    f.bar([x,y,-.017],[x,y,-.025],.0033,M.glass,0x79725f,6,.0031,1)
  }
  f.panel(.168,.268,-.057,.066,.028,M.sign,0xffffff,1.33,display(f))
  // Torn tape and adhesive ghosts, including two corners of the older price.
  tape(f,.124,1.276,-.009,.065,.021,.013,0x846e48)
  tape(f,-.193,1.254,-.009,.047,.023,-.018,0x96805a)
  tape(f,.198,.561,-.009,.084,.014,.009,0x8f835b)
  const r=rng(420)
  for(let i=0;i<57;i++){
    const x=r(-.28,.27),y=r(.351,1.516),h=r(.002,.031)
    f.panel(x,y,-.014,r(.0007,.002),h,M.glass,0x6f8878,[.94,.78,.59,.59])
  }
}
