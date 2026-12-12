import { M, TAU, abs, cos, max, mix, rng, sin, smooth, tint } from './math.js'
import { bell, both, grid, oval, profile, section, spot, sweep, tone, tuft } from './animalMesh.js'

// Millimetres throughout. The body, four feet and tail all use the same
// standing origin so that the animator can rotate around the actual joints.
const apricot=0xd1b085,cream=0xedd6b0,ruff=0xc8a983
const charcoal=0x514538,undercoat=0xb89770

function coat(x,y,z){
  const belly=smooth(179,112,y)
  const line=smooth(226,290,y)*bell(x,33+5*sin(z*.072))
  const rough=.061*sin(.119*z+.092*x)*sin(.054*y)+.043*sin(.049*z+.117*y)
  const bib=smooth(132,211,z)*smooth(318,187,y)*(.52+.17*bell(x,32))
  const light=.61*belly+.105*bell(z-108,73)+rough+bib
  let c=tone(apricot,cream,light)
  c=tone(c,undercoat,.239*bell(z+63,117)+rough)
  return tone(c,charcoal,line*(.461+.121*sin(z*.069))+.151*smooth(215,290,y))
}

// Longitudinal sections run from the tail root to the brisket. A short
// tuck behind the rib cage leaves room for the forward sweep of the knees.
const barrel=[
  [-184,205,208,1],[-179,167,244,34],[-167,148,264,57],
  [-147,133,277,69],[-118,138,284,78],[-95,146,287,81],
  [-72,147,289,81],[-49,138,288,83],[-26,129,288,88],
  [7,121,289,92],[40,115,291,95],[65,110,293,94],
  [81,106,298,91],[99,104,308,89],[115,104,321,86],
  [131,107,332,82],[148,112,339,79],[161,118,339,76],
  [175,131,335,72],[188,146,326,66],[199,164,314,58],
  [209,181,298,48],[218,204,280,34],[224,221,264,19],[227,241,244,.45]
]

// One uninterrupted surface carries the backbone, nape and chest. Fold depth
// follows the weight of the skin under the jaw and fades across the shoulder.
function body(f,lod){
  const width=[62,32,17][lod],length=[65,34,19][lod]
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
    const relief=(4.28*ridge-4.19*valley)*ruffAmount
    const chest=spot(y-204,x,46,32)*smooth(163,207,z)
    const contour=smooth(114,216,z)
    const col=tone(coat(x,y,z),ruff,smooth(86,171,z)*smooth(214,321,y))
    let color=tone(col,0x8d7352,.241*crease+.21*valley*ruffAmount)
    color=tone(color,cream,.223*chest+.083*ridge*ruffAmount)
    const shade=.917+.064*c-.167*crease-.092*spot(z+128,y-258,34,24)
      +(.052*ridge-.096*valley)*ruffAmount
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
    const p=[x,y-.37,z],q=[x+sin(a)*3.01,y+random(.7,2.31),z-random(4,11)]
    tuft(f,p,q,random(.19,.66),tint(random()<.698?charcoal:undercoat,random(.76,1.119)),
      [sin(a),cos(a),0],.961)
  }
}

function feet(f,s,lod,x,z,back){
  const shade=back?0xd6b78d:0xdabd91
  const y=back?10.79:11.23
  const outward=back?-.032:.054
  const root=f.child(x,0,z,s*outward)
  const wide=back?.946:1
  // One broad heel merges the toes with the pastern. The central pad and
  // the digital pads meet the paving on the same plane at y = 0.
  const heel=[
    [1.26,3,14,15,.65],[4.7,3,21.4,21.6,.791],[12.5,3,22.3,22.9,.898],
    [19.8,0,20.7,19.4,.941],[28.7,-4.7,16.4,16.3,.956],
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
    const dx=a*10.92*wide,tip=central?23.8:17.8,k=central?1:.858
    const toe=root.child(dx,0,tip,.064*a)
    const top=y*k
    oval(toe,[0,top+.62,0],[6.94*k,top,12.7*k],(x,y,z)=>
      tone(shade,undercoat,.38*smooth(6,13,z)+.19*smooth(7,3,y)),lod?7:11,M.hair,.917)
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
    [111,111,21.2,23.1,.966,s*66],[133,105,23.1,26.9,.941,s*65],
    [147,107,24.7,32.5,.89,s*64],[168,116,28.9,40.4,.943,s*62],
    [196,125,31.9,45.7,.968,s*58],[221,126,29.2,47,.981,s*56],
    [243,116,26,43,.943,s*53],[263,102,19,31,.913,s*51],
    [275,99,8.5,17,.812,s*47],[278,99,1,1,.779,s*46]
  ]
  const hind=[
    [9,-149+offset,11,13,.738,x],[23,-152+offset,15,16,.836,x],
    [39,-156+offset,15.7,16.8,.923,x],[58,-161+offset,16.1,18.4,.94,s*68],
    [72,-157+offset,16.4,19.3,.932,s*68],[89,-151+.48*offset,18.4,23.7,.919,s*68],
    [111,-138,22.5,32.4,.951,s*66],[132,-126,27.5,41.5,.97,s*65],
    [151,-118,31.8,49.7,.967,s*63],[176,-116,35.9,55.1,.955,s*62],
    [199,-117,37.3,55.4,.973,s*59],[221,-120,35,51.4,.982,s*56],
    [243,-122,27.7,45.8,.942,s*52],[261,-124,21,33,.862,s*45],
    [273,-121,8,19,.804,s*37],[275,-119,1,1,.783,s*33]
  ]
  const rows=back?hind:front
  profile(f,rows,[23,15,9][lod],[28,16,10][lod],(x,y,z,k)=>{
    const low=smooth(144,34,y)
    const bone=bell(y-(back?67:48),10)*smooth(.3,-.92,k)
    const col=tone(coat(x,y,z),back?0xd9bb91:0xe0c29a,.784*low+.181*bell(y-167,46))
    return tone(col,0x9c7e58,.143*bone+.137*bell(y-116,42)*smooth(72,39,abs(x)))
  },(p,k)=>{
    const flex=back?spot(p[1]-103,p[2]+127,39,19):spot(p[1]-101,p[2]-113,39,12)
    p[0]+=s*1.316*flex
    p[2]+=1.81*bell(p[1]-145,24)*k
  })
  feet(f,s,lod,x,pawZ,back)
  if(!lod){
    const r=rng((back?1831:1487)+s)
    for(let j=0;j<74;j++){
      const a=r(.272,2.918),t=r(.077,.519)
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
    [0,246,-154,18,19,.817],[0,256,-169,22.2,22.7,.928],
    [2,276,-182,23,22.5,.927],[4,300,-182,22.4,21.2,.976],
    [6,322,-167,21.8,21.5,.991],[9,332,-143,20.8,21.2,1],
    [14,327,-117,19.8,20.5,.993],[18,309,-103,18.5,19.8,.964],
    [24,290,-112,17.6,17.1,.907],[30,286,-133,15.4,16.4,.886],
    [37,299,-149,13.7,14,.919],[44,314,-146,11.8,11.7,.981],
    [49,318,-134,8.6,9.1,.963],[51,312,-125,4.3,5,.941],[51,309,-124,.54,.67,.919]
  ]
  sweep(f,path,[21,13,8][lod],[43,25,14][lod],(x,y,z,u,v)=>{
    const light=smooth(.093,.563,v)
    const c=tone(undercoat,cream,.54+.379*light)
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
