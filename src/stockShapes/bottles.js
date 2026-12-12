import { M, TAU, min, cos, sin } from '../math.js'
import { vessel, ridges, chevrons, reducedProfile } from './vessel.js'

const P=M.plain,G=M.glass,B=M.bottle
const capRed=0xc42817,gold=0xc18b30,brass=0xa46822
const warm=0xd5ad4a,cool=0x96b3a1
// Millimetres, estimated from the proportions of retail bottles. The shelf
// arguments are an envelope, never a reason to stretch a bottle vertically.
const moulds={
  vinegar:{
    size:[74,225],glass:0x18170f,cap:capRed,
    bands:[[.14,.47,'vinegar','oilInfo',.375,.25],[.59,.71,'sauceMark',null,.375]],
    rows:[[0,.665,.49],[.009,.75,1.18],[.029,.76,.92],[.043,.7,.74],
      [.14,.792],[.305,.93],[.47,.998],[.498,1,1.25],[.55,.962],[.59,.9],
      [.65,.72],[.71,.478],[.738,.403],[.79,.352],[.837,.334,.65],
      [.842,.335,1.15,B,0x3a7a43],[.887,.334,.94,B,0x33603c],[.89,.368,1.11,G,0x3d5728],
      [.902,.368,.78,G,0x1d3822],[.904,.376,.64,P,capRed],[.96,.376,1,P,capRed],
      [.964,.393,1.13,P,capRed],[.97,.373,.81,P,capRed],[.994,.373,1.09,P,capRed],[1,.348,1.08,P,capRed]]
  },
  lightSpirit:{
    size:[72,266],glass:0xb3b8ae,cap:0x932823,
    bands:[[.04,.307,'lightSpirit','wineInfo'],[.466,.585,'lightMark',null,.375]],
    rows:[[0,.803,.42],[.009,.938,.74],[.031,.976,1.14],[.04,.983,.84],
      [.307,1],[.374,.974],[.466,.829],[.585,.625],[.664,.513],[.726,.468],[.802,.429,.88],
      [.809,.427,1.21,B,0xd6e1d2],[.854,.422,.93,B,0x91a7a0],
      [.868,.488,1.31],[.877,.431,.72],[.899,.428],[.902,.47,.68,P,0x6e1714],
      [.927,.465,1.3,P,0x932823],[.936,.454,.76,P,0x591110],[.944,.467,1.21,P,0xb43025],
      [.96,.467,.8,P,0x84201c],[.973,.475,1.36,P,0xa2241f],[.996,.474,.93,P,0x852220],[1,.434,1.04,P,0xa6231e]]
  },
  spirit:{
    size:[96,263],aspect:.82,glass:0xc8b696,cap:gold,
    bands:[[.17,.55,'spirit','wineInfo',.375,.25],[.58,.71,'spiritMark',null,.25]],
    rows:[[0,.758,.49],[.015,.845,.81],[.037,.869,1.22],[.063,.877,.72],[.17,.888],
      [.55,.889],[.58,.889],[.71,.89],[.735,.865,.89],[.749,.747,1.24],
      [.758,.398,1.06],[.764,.325,.79],[.782,.321,1.29],[.786,.372,.66,P,brass],
      [.796,.377,1.23,P,gold],[.838,.373,.93,P,gold],[.848,.342,.86,P,brass],
      [.858,.286,1.08,P,warm],[.877,.353,.94,P,gold],[.899,.373,1.06,P,gold],
      [.939,.344,1.12,P,warm],[.976,.251,1.27,P,gold],[.995,.13,.91,P,brass],[1,.061,1.16,P,warm]],
    // A bevelled square decanter rounding to a small circular stopper.
    form:(a,y)=>y>.75?[1,0,0]:[1-.087*cos(4*a),0,.348*sin(4*a)/(1-.087*cos(4*a))]
  },
  riceWine:{
    size:[85,136],glass:0xd6caa0,
    bands:[[.092,.69,'riceWine','wineInfo',.375,.25]],
    rows:[[0,.62,.56],[.013,.683,1.41,G,0x669277],[.034,.727,.68],
      [.092,.791],[.259,.877],[.448,.92],[.56,.922],[.69,.87],[.749,.774,1.16],
      [.79,.694],[.804,.661,.76],[.884,.668,.97],[.889,.71,.85,P,capRed],
      [.95,.753,1,P,0xb7211e],[.983,.766,1.14,P,0xc6241b],[1,.734,1.12,P,0xb22916]]
  },
  beer:{
    size:[73,286],glass:0x294a21,cap:0xc69834,
    bands:[[.099,.432,'beer','wineInfo',.375,.25],[.717,.935,'beerMark',null,.5]],
    rows:[[0,.744,.33],[.007,.919,.76],[.023,.991,1.18],[.039,.998,.74],[.051,.988,1.17],
      [.099,.978],[.432,.947],[.536,.99],[.581,1,.91],[.608,.91,1.11],
      [.646,.656],[.68,.544],[.717,.506],[.935,.361],[.95,.408,1.16],
      [.961,.388,.9],[.971,.411,1.06]]
  },
  sesameOil:{
    size:[57,218],glass:0x95410c,cap:0xe38a30,
    bands:[[.084,.59,'sesameOil','oilInfo']],
    rows:[[0,.84,.53],[.017,.988,.84],[.048,1,1.15],[.084,.991],[.59,.705],[.644,.712],
      [.706,.878,1.14],[.744,.888],[.786,.875],[.808,.798,.76],
      [.819,.652,1.16,G,0xb99264],[.839,.556,.85,G,cool],[.85,.568,.99,G,cool],
      [.853,.626,1.21,G,cool],[.863,.607,.79,G,cool],[.867,.638,.68,P,0xb9681b],
      [.94,.638,1.08,P,0xe38a30],[.944,.611,.75,P,0xc5772c],[.987,.604,1.03,P,0xe29535],[1,.557,1.13,P,0xeaa34b]]
  },
  chiliOil:{
    size:[62,181],glass:0x8b3013,cap:0xb92212,
    bands:[[.087,.521,'chiliOil','oilInfo']],
    rows:[[0,.836,.43],[.015,.937,.91],[.039,1,1.14],[.063,1,.89],
      [.087,.978],[.521,.977],[.551,.996],[.566,1,.84],[.597,.968,1.07],
      [.633,.801,1.18],[.661,.596],[.71,.458],[.826,.43,.86],[.831,.424,1.4,G,0xb09859],
      [.868,.421,1.1,G,0xac8058],[.873,.476,.89,P,brass],[.891,.492,1.09,P,gold],
      [.905,.49,.67,P,capRed],[.981,.493,1.11,P,capRed],[1,.428,1.21,P,0xb52114]]
  },
  cooling:{
    size:[44,220],glass:0x499150,cap:0x11714b,
    bands:[[.05,.51,'cooling','bathInfo'],[.72,.88,'coolingMark',null,.5]],
    rows:[[0,.819,.47],[.015,.957,.91,B,0x197341],[.037,.984,1.16],[.05,.985],
      [.51,1],[.55,.993],[.577,.928,1.17],[.613,.747,1.34],[.646,.584],
      [.72,.543],[.88,.48],[.89,.466,1.28],[.894,.512,.89,P,0x0a5840],
      [.913,.515,1.21,P,0x248c67],[.918,.472,.81,P,0x0a513d],
      [.988,.449,1.14,P,0x11714b],[1,.399,1.21,P,0x187953]]
  },
  water:{
    size:[65,232],glass:0x8aa6af,cap:0x246a9e,
    bands:[[.294,.502,'water','drinkInfo']],
    rows:[[0,.752,.58],[.019,.932,1.17],[.089,1,.94],[.116,.98],[.129,.932,.68],[.14,.988,1.22],
      [.195,.984],[.211,.931,.64],[.225,.996,1.18],[.294,.991],[.502,.991],
      [.536,.979],[.552,.923,.7],[.564,.986,1.18],[.589,.986],[.608,.939,.75],
      [.623,.986,1.07],[.684,.946],[.734,.866],[.817,.689],[.889,.416],[.909,.422],
      [.914,.488,.8,P,0x155781],[.933,.481,1.21,P,0x287dbc],[.938,.472,.79,P,0x285385],
      [.984,.469,1,P,0x246a9e],[1,.422,1.18,P,0x2977ae]],
    form:(a,y)=>y<.055?[1-.134*(1-cos(5*a)),.019*(1-cos(5*a)),0]:[1,0,0]
  }
}

// The translucent red shampoo and opaque wheat conditioner share a raised
// zigzag grip, a tilted flip top and a cylindrical full-width closure.
for(const id of ['shampoo','conditioner']){
  const yellow=id==='conditioner',cream=0xe9e4d6
  moulds[id]={
    size:[66,238],glass:yellow?0xe9d463:0xb72310,material:yellow?P:B,
    bands:[[.28,.795,id,'bathInfo']],
    rows:[[0,.896,.65],[.009,.984,.93],[.021,1,1.11],[.049,.987],[.242,.977],
      [.255,.994,1.11],[.268,.99,.7],[.28,.98],[.795,.98],[.816,.968,.92],
      [.822,.949,.67],[.827,1,.79,P,0xc2bcaf],[.877,.998,1.09,P,cream],
      [.978,.984,1,P,cream],[.989,.96,1.15,P,cream]],
    form:(a,y)=>[1,y>.934?-.011*cos(a):0,0]
  }
}

for(const [id,glass,cap,neck] of [
  ['orange',0xce650e,0xd33713,'orangeMark'],
  ['lemonade',0x468638,0xcfce96,'lemonMark'],
  ['clear',0x5e998e,0x87968e,'drinkMark']
]){
  const orange=id==='orange',lemon=id==='lemonade'
  const rows=orange?
    [[0,.847,.38],[.018,.978,.86],[.047,.996],[.125,.955],[.193,.967],
     [.227,.982],[.493,.978],[.515,1,1.19],[.582,.935],[.693,.581],[.72,.547]]:
    lemon?[[0,.801,.46],[.019,.995,.97],[.042,1,1.06],[.076,.986],[.11,.977],
     [.227,.958],[.493,.971],[.568,.982],[.619,.875],[.679,.624],[.72,.558]]:
      [[0,.714,.51],[.022,.907,.88],[.097,.97],[.165,.977],[.214,.997],
       [.227,1],[.493,.892],[.586,.826],[.657,.683],[.72,.534]]
  rows.push([.88,.399],[.902,.398],[.92,.462,.9],[.937,.452,1.22],[.95,.4,.87],[.971,.456])
  moulds[id]={
    size:orange?[61,207]:lemon?[61,219]:[62,203],glass,cap,rows,
    bands:[[.227,.493,id,'drinkInfo',.375,.25],[.72,.88,neck,null,.5]]
  }
}

for(const m of Object.values(moulds))m.rear=reducedProfile(m)

function thread(f,point){
  for(let i=0;i<28;i++){
    const a=TAU*i/28,b=TAU*(i+1)/28,y=.799+i*.0012,z=y+.0012
    f.face(point(a,y,.00014),point(b,z,.00014),point(b,z+.005,.00036),point(a,y+.005,.00036),
      G,i%7===2?0xe9ba59:brass)
  }
}

function mantle(f,r,h){
  const point=(a,y,d)=>[r*sin(a)*d,h*y,-r*cos(a)*d]
  const edge=a=>point(a,.723+.027*cos(3*a)+.021*sin(7*a),.94+.04*sin(10*a))
  for(let i=0;i<24;i++){
    const a=i*TAU/24,b=(i+1)*TAU/24
    const t=point(a,.888,.721),u=point(b,.888,.721)
    f.face(edge(a),edge(b),u,t,M.cloth,i%6<3?0xba1d15:0x8e160d,[.99,.77,.87,1.09])
    f.face(t,u,point(b,.902,.735),point(a,.902,.735),G,gold)
    if(i%3===0)f.face(point(a,.803,.842),point(b,.805,.848),point(b,.819,.831),point(a,.817,.829),P,0xd49946)
  }
}

// Serving ware is built with an actual fill line and the exact retail
// profile. Distance changes the angular tessellation, not the shoulder.
export function bottle(f,id,height,radius,shade,near,crown){
  const model=moulds[id]
  const [diameter,length]=model.size
  const fit=min(.001,height/length,2*radius/diameter)
  const r=fit*diameter*.5,h=fit*length
  const crimp=['beer','orange','clear','lemonade'].includes(id)
  const n=id==='water'?(near?20:10):near||id==='vinegar'?16:12
  const point=vessel(f,{...model,h,r,n,shade,rows:near?model.rows:model.rear})
  if(crimp){
    const edge=r*(id==='beer'?.465:.502)
    if(near)crown(f,h/1.005,edge,model.cap,id)
    else f.bar([0,.966*h,0],[0,h,0],edge,P,model.cap,12,.881*edge,1)
    return
  }
  if(id==='riceWine'){
    mantle(f,r,h)
    return
  }
  if(!near)return
  if(id==='vinegar'){
    chevrons(f,point,n,.054,.126,0x567468,0x13231c)
    const tab=f.child(-r*.368,h*.963,0,.2)
    tab.box(-.001,0,0,.0038,.0028,.0072,P,capRed)
  }else if(id==='shampoo'||id==='conditioner'){
    for(const y of [.067,.129,.19])chevrons(f,point,n,y,y+.043,
      id==='shampoo'?0xe05c32:0xf6df78,id==='shampoo'?0xa42612:0xd4b951)
    const cream=0xb8b3a6
    f.box(0,.906*h,-r*.986,.415*r,.003,.0017,P,cream)
    f.box(0,.915*h,-r*.978,.493*r,.001,.002,P,0xf5f3dd)
  }else if(id==='spirit'){
    thread(f,point)
    ridges(f,point,.887,.922,gold,14)
  }else if(id==='lightSpirit')ridges(f,point,.976,.995,model.cap,29)
  else if(id==='water')ridges(f,point,.943,.981,model.cap,19)
  else if(id==='cooling')ridges(f,point,.922,.984,model.cap,17)
  else if(id==='sesameOil')ridges(f,point,.869,.936,model.cap,29)
  else if(id==='chiliOil')ridges(f,point,.908,.974,model.cap,24)
}
