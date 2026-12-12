import { M, TAU, abs, cos, max, mix, rng, sin, smooth, tint } from './math.js'
import { bell, both, grid, oval, profile, section, spot, sweep, tone, tuft } from './animalMesh.js'

// Millimetres throughout. The body, four feet and tail all use the same
// standing origin so that the animator can rotate around the actual joints.
const apricot=0xdab587,cream=0xf2dfbf,ruff=0xdfc7a4
const charcoal=0x5e4b3e,undercoat=0xb69876

function coat(x,y,z){
  const belly=smooth(179,112,y)
  const line=smooth(216,288,y)*bell(x,37+7.67*sin(z*.049))
  const rough=.061*sin(.119*z+.092*x)*sin(.054*y)+.043*sin(.049*z+.117*y)
  const bib=smooth(132,211,z)*smooth(318,187,y)*(.52+.17*bell(x,32))
  const pale=spot(z-103,y-185,72,119)+.87*spot(z+122,y-144,48,67)
  const light=.608*belly+.319*pale+rough+bib
  let c=tone(apricot,cream,light)
  c=tone(c,undercoat,.259*bell(z+51,123)+rough+.164*spot(y-178,z+79,39,52))
  return tone(c,charcoal,line*(.538+.134*sin(z*.069))+.178*smooth(215,290,y))
}

// Longitudinal sections run from the tail root to the brisket. A short
// tuck behind the rib cage leaves room for the forward sweep of the knees.
const barrel=[
  [-184,205,208,1],[-179,167,244,34],[-167,148,264,57],
  [-147,133,277,69],[-118,138,284,78],[-95,146,287,81],
  [-72,147,289,81],[-49,138,288,83],[-26,129,288,88],
  [7,116,289,92],[40,108,291,95],[65,103,293,96],
  [81,102,298,97],[99,101,308,96],[115,103,321,94],
  [131,107,332,91],[148,113,339,89],[161,119,339,86],
  [175,131,335,83],[188,145,326,77],[199,160,314,72],
  [209,174,298,61],[221,191,280,46],[233,212,264,31],[238,234,238,.45]
]

// One uninterrupted surface carries the backbone, nape and chest. Fold depth
// follows the weight of the skin under the jaw and fades across the shoulder.
function body(f,lod){
  const width=[67,34,19][lod],length=[84,42,23][lod]
  const rows=Array.from({length:length+1},(_,i)=>section(barrel,i/length))
  function skin(row,t) {
    const [z,b,a,w]=row,c=cos(t),s=sin(t)
    const y=mix(b,a,.5+.5*c)+1.06*smooth(.101,.927,c)*bell(s,.21)
    const rib=1+.012*cos(.156*z+.022*y)*spot(y-177,z-19,41,67)
    const flank=1+.016*sin(.043*z)*smooth(.87,.48,abs(c))
    const x=w*s*rib*flank
    const crease=spot(z-108,y-132,32,21)*bell(abs(x)-44,18)
    const ruffAmount=smooth(52,133,z)*smooth(164,238,y)*smooth(342,307,y)
    const root=y+.417*(z-151)-.0019*x*x+3.48*sin(x*.073)+.031*x
    const ridge=.82*bell(root-220,11.1)+.58*bell(root-257+.139*x,10.5)
    const valley=.76*bell(root-233,6.1)+.53*bell(root-270+.109*x,6.4)
    // Dense loose skin wraps from the top of the shoulder over the side
    // of the neck. Successive crests flatten towards the brisket.
    const loose=smooth(195,266,y)*smooth(183,131,z)
    const u=z-.372*(y-296)+.061*x-2.96*sin(.044*x+.031*y)
    const roll=.74*bell(u-65,14.1)+bell(u-98,12.6)+.78*bell(u-127,11.4)
    const hollow=.62*bell(u-82,6.18)+.96*bell(u-114,6.3)+.56*bell(u-147,6.15)
    const relief=(5.12*ridge-4.86*valley)*ruffAmount+(5.39*roll-4.45*hollow)*loose
    const chest=spot(y-204,x,46,32)*smooth(163,207,z)
    const contour=smooth(114,216,z)
    const col=tone(coat(x,y,z),ruff,smooth(86,171,z)*smooth(214,321,y))
    let color=tone(col,0x8d7352,.198*crease+.21*valley*ruffAmount+.281*hollow*loose)
    color=tone(color,cream,.344*chest+.145*ridge*ruffAmount+.353*roll*loose)
    const shade=.963+.043*c-.167*crease-.092*spot(z+128,y-258,34,24)
      +(.052*ridge-.096*valley)*ruffAmount+(.091*roll-.127*hollow)*loose
    return [x+relief*s,y+relief*c,z+relief*contour+3.1*chest,shade,color]
  }
  grid(f,width,length,M.hair,apricot,(u,v,i,j)=>[...skin(rows[j],u*TAU),null,u,v],true)
  if(lod)return
  const random=rng(8371)
  // A dark trace of short guard hairs over the warm undercoat. It narrows
  // to a broken stripe near the loin and fans out across the shoulders.
  for(let j=0;j<327;j++){
    const t=random(.163,.567),row=section(barrel,t)
    const a=(random()-.5)*random(.27,1.151)
    const [x,y,z]=skin(row,a)
    const next=section(barrel,t-random(.0071,.0161))
    const angle=a+sin(a)*.059+random(-.018,.018)
    const [u,v,d]=skin(next,angle)
    const p=[x,y-.219,z],q=[u,v+random(.64,1.52),d]
    tuft(f,p,q,random(.119,.376),tint(random()<.561?0x82664b:undercoat,random(.84,1.129)),
      [sin(a),cos(a),0],.961)
  }
}

function feet(f,s,lod,x,z,back){
  const shade=back?0xddbe95:0xe3c29c
  const y=back?10.79:11.23
  const outward=back?-.032:.054
  const root=f.child(x,0,z,s*outward)
  const wide=back?.946:1
  // One broad heel merges the toes with the pastern. The central pad and
  // the digital pads meet the paving on the same plane at y = 0.
  const heel=[
    [1.26,3,14,15,.65],[4.7,3,20.4,20.6,.791],[12.5,3,21.2,20.9,.898],
    [19.8,0,19.8,19.4,.941],[28.7,-4.7,17.4,16.9,.956],
    [34,-8.1,11,12,.904],[39,-9,3.5,5,.839]
  ]
  profile(root,heel,[19,13,8][lod],[12,8,5][lod],(x,y,z)=>tone(shade,cream,.479*bell(z-17,15)),
    p=>{p[0]*=wide})
  if(lod===2){
    oval(root,[0,9.8,18.6],[21,9.8,14.1],shade,8,M.hair,.893)
    return
  }
  const pad=0x473731
  oval(root,[0,3.2,-1.9],[14.1,3.2,13.4],pad,lod?6:10,M.plain,.694)
  for(let i=0;i<4;i++){
    const a=i-1.5,central=abs(a)<1
    const dx=a*10.52*wide,tip=central?24.5:17.9,k=central?1:.875
    const toe=root.child(dx,0,tip,.064*a)
    const top=y*k
    oval(toe,[0,top+.62,0],[6.61*k,top,12.32*k],(x,y,z)=>
      tone(shade,undercoat,.427*smooth(6,13,z)+.314*smooth(7,3,y)),lod?7:11,M.hair,.917)
    oval(toe,[0,2.88,1],[5.8*k,2.88,8.92*k],pad,lod?5:8,M.plain,.617)
    const claw=[[0,top-.53,9.47*k,2.18],[.089*a,top-1.41,12.31*k,2.12],
      [.174*a,top-3.1,14.76*k,1.49],[.229*a,4.19,15.31*k,.731],[.247*a,3.42,15.86*k,.18]]
    sweep(toe,claw,lod?5:8,lod?4:7,0x392f28,M.plain)
    if(!lod)sweep(toe,[[0,top+1.09,10*k,.24],[.14*a,top+.49,13*k,.19],
      [.22*a,top-2.29,14*k,.097]],4,3,0x776553,M.plain)
  }
}

function leg(f,lod,s,back) {
  // Rest pose centres are [±58,224,123] and [±59,221,-116]. The whole limb
  // swings through the shoulder or hip, leaving a buried overlap at the joint.
  const offset=s*(back?7.2:-3.2)-(back?13.5:0)
  const pawZ=back?-143+offset:137+offset
  const x=(back?67:65.2)*s
  const front=[
    [9,132+offset,12.1,14.3,.748,x],[23,130+offset,16.4,17.8,.869,x],
    [36,125+offset,16.7,17.2,.884,x],[52,122+offset,18.5,19.6,.902,x],
    [69,119+offset,17.8,17.9,.93,x],[91,116+offset,19.1,20.6,.956,s*65.4],
    [111,111,21.9,24.1,.966,s*66],[133,105,24.6,31.3,.941,s*65],
    [147,107,26.1,36.8,.959,s*64],[168,116,29.7,40.4,.978,s*62],
    [196,125,30.2,43.7,.966,s*55],[221,126,28,41,.976,s*54],
    [243,116,26,43,.943,s*53],[263,102,19,31,.913,s*51],
    [275,99,8.5,17,.812,s*47],[278,99,1,1,.779,s*46]
  ]
  const hind=[
    [9,-149+offset,11,13,.738,x],[23,-152+offset,15,16,.836,x],
    [39,-156+offset,15.7,16.8,.923,x],[58,-161+offset,16.1,18.4,.94,s*68],
    [72,-157+offset,16.4,19.3,.932,s*68],[89,-151+.48*offset,18.4,23.7,.919,s*68],
    [111,-138,22.5,32.4,.951,s*66],[132,-126,27.5,41.5,.97,s*65],
    [151,-118,31.8,49.7,.967,s*63],[176,-116,35.9,55.1,.955,s*62],
    [199,-117,36.5,54.4,.963,s*59],[221,-120,33,49.4,.972,s*56],
    [243,-122,27.7,45.8,.942,s*52],[261,-124,21,33,.862,s*45],
    [273,-121,8,19,.804,s*37],[275,-119,1,1,.783,s*33]
  ]
  const rows=back?hind:front
  profile(f,rows,[23,15,9][lod],[28,16,10][lod],(x,y,z,k)=>{
    const low=smooth(144,34,y)
    const bone=bell(y-(back?67:48),10)*smooth(.3,-.92,k)
    const col=tone(coat(x,y,z),back?0xe3c7a3:0xe8d0af,.839*low+.109*bell(y-167,46))
    return tone(col,0x9c7e58,.143*bone+.137*bell(y-116,42)*smooth(72,39,abs(x)))
  },(p,k)=>{
    const flex=back?spot(p[1]-103,p[2]+127,39,19):spot(p[1]-101,p[2]-113,39,12)
    p[0]+=s*1.316*flex
    p[2]+=1.81*bell(p[1]-145,24)*k
  })
  feet(f,s,lod,x,pawZ,back)
  if(!lod){
    const r=rng((back?1831:1487)+s)
    for(let j=0;j<106;j++){
      const a=r(.272,2.918),t=r(.054,.582)
      const [y,c,w,d,,mid]=section(rows,t)
      const p=[mid+s*sin(a)*w,y,c+cos(a)*d]
      const q=[p[0]+.93*s,p[1]-r(3.1,7.39),p[2]+cos(a)*1.37-1.19]
      tuft(f,p,q,r(.25,.47),tint(apricot,r(.81,1.09)),[sin(a)*s,0,cos(a)],.912)
    }
  }
  if(!back&&!lod){
    // Small inner dewclaw above the wrist.
    const q=f.child(x-s*16.6,54,117+offset)
    oval(q,[0,0,0],[4.6,7.94,5.49],undercoat,8)
    sweep(q,[[0,1,2,2.1],[-s,0,5,1.9],[-s*.7,-5,7,.53]],6,5,0x4f4133,M.plain)
  }
}

function curledTail(f,lod){
  // A tight coil across the loin, rising from the high-set rump and then
  // finishing towards the near hip. The inner turn moves laterally to tuck.
  const path=[
    [0,246,-154,20,21,.817],[0,255,-167,24.3,24.6,.928],
    [2,272,-177,24.9,24.3,.927],[4,292,-175,24.1,23.8,.976],
    [6,311,-164,23.7,22.6,.991],[9,321,-144,22.8,23.4,1],
    [14,317,-122,21.5,21.8,.993],[18,300,-111,20.1,21.1,.964],
    [24,284,-118,19.6,20.2,.907],[30,281,-135,18.4,18.4,.886],
    [37,291,-149,16.6,16.4,.919],[44,306,-146,14.3,14.9,.981],
    [49,311,-134,10.5,11.2,.963],[51,306,-125,6.2,7,.941],[51,304,-124,.54,.67,.919]
  ]
  sweep(f,path,[21,13,8][lod],[43,25,14][lod],(x,y,z,u,v)=>{
    const light=smooth(.093,.563,v)
    const c=tone(undercoat,cream,.267+.483*light)
    const streak=.786*spot(z+153,y-288,24,19)
    return tone(c,0x705e49,streak+.219*bell(v-.94,.086)+.069*sin(u*TAU*4+.31*y))
  })
}

export function buildPugBody(part,lod,night){
  part('body',f=>body(f,lod))
  part('tail',f=>curledTail(f,lod))
  for(const s of both){
    const side=s<0?'Left':'Right'
    part('front'+side,f=>leg(f,lod,s,false))
    part('back'+side,f=>leg(f,lod,s,true))
  }
}
