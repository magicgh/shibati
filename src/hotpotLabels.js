import { M, TAU, cos, sin, smooth, mix, unit } from './math.js'
import { registerPrint } from './hotpotPrint.js'

// Family-size Baoning vinegar from Langzhong. The red shoulder tab, dark
// green bulb and raised chevrons at the foot follow the 430 mL bottle.
// The small rear type and wear are a period interpretation. The label's
// outline is cut into the mesh, including the two scalloped gold borders.
const mark=[
  'M10 3Q7 12 1 18M6 12V30M13 4V13H29V4ZM11 18H31M21 13V30M20 18Q16 25 10 28M22 18Q25 24 31 27',
  'M14 2L17 5M3 12V7H29L28 12M2 15H30M17 15V27Q17 31 11 28',
  'M1 4H14M6 4V10M10 4V10M2 10H13V29H2ZM6 11Q6 17 3 18M10 11V17H13M2 23H13M16 8H30M20 3V14M26 3V14M15 14H31M17 18H29V29H17ZM17 23H29'
]
function namePlate(x,y,w,h){
  const d=mark.map((path,i)=>'<path d="'+path+'" transform="translate('+36*i+' 0)"/>').join('')
  const layers=[['#72200e',6.9,.6,1.34],['#e7b75b',5.8,0,0],['#fff5d5',3.39,0,0]]
  return '<g transform="translate('+x+' '+y+') scale('+w/104+' '+h/32+')" fill="none" stroke-linecap="round" stroke-linejoin="round">'+
    layers.map(([ink,line,x,y])=>'<g transform="translate('+x+' '+y+')" stroke="'+ink+'" stroke-width="'+line+'">'+d+'</g>').join('')+'</g>'
}

function label(){
  let bars='',lace=''
  for(let x=98;x<158;x+=2.55){
    bars+='<path d="M'+x+' 114v17" stroke="#271d19" stroke-width="'+(.5+1.59*sin(x)**2)+'"/>'
  }
  for(let i=0;i<12;i++){
    lace+='<path d="M0 0Q-5 -3 0 -10Q5 -3 0 0" transform="rotate('+i*30+')" fill="#fceec9"/>'
  }
  return '<rect width="512" height="164" fill="#c01e19"/>'+
    '<path d="M0 3H512M0 161H512" stroke="#fff7e2" stroke-width="6"/>'+
    '<path d="M0 8H512M0 156H512" stroke="#e4b864" stroke-width="4"/>'+
    '<g transform="translate(128 30)">'+lace+'<circle r="11.5" stroke="#ffe7bf" stroke-width="1.4" fill="none"/></g>'+
    '<g font-family="SimSun,serif" text-anchor="middle" font-size="12" fill="#44170d" font-weight="700">'+
    '<text x="94" y="38">一</text><text x="162" y="38">级</text><text x="128" y="93" font-size="7">酿 造 食 醋</text>'+
    '<text x="128" y="108" font-size="11">净含量 430mL</text></g>'+
    namePlate(41,49,174,29)+
    '<rect x="95" y="111" width="66" height="27" fill="#fff8dc"/>'+bars+
    '<text x="99" y="136" font-size="5" font-family="monospace" fill="#462727">6 912833 0001</text>'+
    '<g fill="#ffefcb" font-family="SimSun,serif" text-anchor="middle">'+
    '<text x="128" y="149" font-size="8">四川保宁醋有限公司</text>'+
    '<text x="379" y="32" font-size="12">四川阆中</text>'+
    '<text x="382" y="53" font-size="15" font-family="serif">BAONING</text>'+
    '<text x="381" y="70" font-size="11">酿造食醋</text>'+
    '<text x="381" y="128" font-size="10">阴凉干燥处保存</text>'+
    '<text x="381" y="143" font-size="9">固态发酵</text></g>'+
    '<g stroke="#5b2515" stroke-width="2.6">'+
    [30,173,276,395].map((x,k)=>Array.from({length:8},(_,i)=>'<path d="M'+x+' '+((k<2?88:73)+i*5)+'h'+Math.floor((k<2?47:70)+9*sin(i*18+k))+'"/>').join('')).join('')+
    '</g><g stroke="#f0b65a" fill="none" stroke-width="1.5"><rect x="261" y="15" width="243" height="134"/>'+
    '<path d="M267 59H332M432 59H498M493 139V24H445M273 139V24H321"/></g>'
}
const bodyPrint=registerPrint('baoning','保宁醋',512,164,0xbe2019,0xffefc9,label())
const neckPrint=registerPrint('baoningSeal','阆中',168,54,0xbc1d16,0xffecba,
  '<rect width="168" height="54" fill="#af1714"/>'+
  '<path d="M0 3H168M0 51H168M1 0V54M167 0V54" stroke="#f9eccc" stroke-width="5"/>'+
  '<path d="M0 7H168M0 47H168" stroke="#e2b356" stroke-width="3"/>'+
  namePlate(51,14,66,15)+
  '<text x="84" y="41" fill="#f4dfbb" font-size="8" text-anchor="middle" font-family="serif">BAONING</text>')

const dark=0x19261e,heel=0x315145,neck=0x247451,cap=0xc51b10
// Relative height, radius, light, glass/closure colour and optional printing.
const profile=[
  [0,.698,.43,heel],[.009,.773,.65,heel],[.019,.789,1.13,heel],
  [.029,.761,.88,heel],[.037,.729,.47,dark],[.047,.724,.73,dark],
  [.069,.729,.94,dark],[.117,.764,.91,dark],[.137,.78,.96,dark],
  [.211,.832,1,dark],[.316,.951,1,dark],[.394,.993,1,dark],
  [.467,1,.97,dark],[.507,.989,1.01,dark],[.563,.929,.93,dark],
  [.592,.884,1.02,dark],[.643,.743,.89,dark],[.679,.609,1.07,dark],
  [.707,.496,.95,dark],[.757,.397,.98,dark],[.793,.361,.82,dark],
  [.799,.359,1.15,neck],[.803,.359,.78,neck],[.874,.333,1.11,neck],
  [.892,.345,.73,neck],[.896,.374,1.18,neck],[.902,.378,.52,dark],
  [.905,.388,.75,cap],[.947,.389,.95,cap],[.957,.401,.64,cap],
  [.963,.41,1.12,cap],[.968,.387,.83,cap],[.993,.387,1.04,cap],
  [.998,.353,1.12,cap],[1,.301,.96,cap]
]
const n=24,r=.0353,h=.217
const radius=t=>{
  const j=profile.findIndex(([y])=>y>=t)
  if(j<=0)return j===0?profile[0][1]:profile.at(-1)[1]
  const [y0,d0]=profile[j-1],[y1,d1]=profile[j]
  return mix(d0,d1,(t-y0)/(y1-y0))
}
const position=(a,t,lift=0)=>{
  const d=radius(t)*r+lift
  return [d*sin(a),t*h,-d*cos(a)]
}
const normal=(a,t)=>{
  const lo=Math.max(0,t-.005),hi=Math.min(1,t+.005)
  return unit([sin(a),r*(radius(lo)-radius(hi))/(h*(hi-lo)),-cos(a)])
}

// The bottle glass and its label share each edge. This prevents the outer
// paper contour from floating off a tapered heel when looking down at it.
export function baoning(f){
  const sleeve=bodyPrint(f),seal=neckPrint(f)
  let lower
  for(let j=0;j<profile.length;j++){
    const [t,,light,ink]=profile[j]
    const row=[]
    for(let i=0;i<=n;i++){
      const a=TAU*(i/n-.25)
      const arch=smooth(-.01,.92,cos(a))
      const skew=.0016*sin(a-.6)
      const y=t+(
        j===8?.062*(1-arch)+skew:
        j===9?.021*(1-arch)+skew:
        j===11?.012*arch+skew:
        j===12?.069*(arch-1)+skew:
        j===15?.045*(1-arch):
        j===18?.012*arch:0)
      const shade=light*(.91+.09*cos(a-.14)+.061*cos(7*a))
      const world=f.at(...position(a,y))
      const point={world,shade,N:f.dir(normal(a,y)),y}
      row.push(point)
      if(!i||!lower)continue
      const quad=[lower[i-1],lower[i],point,row[i-1]]
      let material=ink===cap?M.plain:M.bottle,tone=ink,uv=[(i-1)/n,lower[i].y,1/n,y-lower[i].y]
      if(j>8&&j<=12||j>15&&j<=18&&i<=n*.5){
        const tab=j>15
        const [u,v,w,d]=tab?seal:sleeve
        const tiles=tab?n/2:n
        const range=tab?[0,.29,.69,1]:[0,.23,.541,.794,1]
        const level=j-(tab?16:9)
        uv=[u+w*(i-1)/tiles,v+d*range[level],w/tiles,d*(range[level+1]-range[level])]
        material=M.sign;tone=0xffffff
      }
      f.w.emit(...quad.map(p=>p.world),material,tone,quad.map(p=>p.shade),uv,quad.map(p=>p.N))
    }
    if(!j||j===profile.length-1){
      const center=f.at(0,t*h,0)
      for(let k=0;k<n;k+=2)
        f.w.emit(center,row[k].world,row[k+1].world,row[k+2].world,j?M.plain:M.glass,
          j?cap:dark,j?.94:.68)
    }
    lower=row
  }

  // Tiny chevron ribs are pressed into the mould between the foot and the
  // paper. The light and dark slopes meet without an overlaid bright stripe.
  for(let j=0;j<n;j++){
    const y=i=>i%4===2?.133:i%2===1?.094:.055
    const at=(i,b,lift)=>position(i*TAU/n,y(i)+b,lift)
    const a=at(j,0,.00089),b=at(j+1,0,.00089)
    for(const s of [-1,1])f.face(at(j,s*.007,-.00012),at(j+1,s*.007,-.00012),b,a,
      M.glass,s>0?0x688373:0x192a27,[.63,.71,1.13,.92])
  }
  // Small lift tab of the reusable snap cap.
  f.box(.0125,h*.964,-.0078,.0056,.0021,.0036,M.plain,0xa8200d)
}
