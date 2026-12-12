import { M, PI, TAU, sin, cos, rng } from './math.js'
import { cardUV } from './inkAtlas.js'
import { registerPrint } from './hotpotPrint.js'
import { chalk } from './hotpotScript.js'
import { cylinder, turned } from './interiorProps.js'

const drinks=[
  ['啤酒','#285644','#862823','#f2d78b','620 mL','11°P',0x22452a],
  ['汽水','#c05415','#4d6551','#efd89c','300 mL','CO₂',0x70472a],
  ['酱油','#8a2920','#472518','#f1bd69','500 mL','A-3',0x37251a],
  ['陈醋','#2f3532','#823a26','#d6aa58','500 mL','5.0%',0x4d2a18]
]

// The two semicircles are different print jobs. The front bears a small
// bridge, orange or wheat. The reverse carries a volume, batch code, table
// and barcode. No font dependency is needed for any of the Chinese lettering.
function print(id){
  const [title,ink,red,cream,vol,strength]=drinks[id],rand=rng(463+id)
  let bars='',code='',blemish=''
  for(let i=0;i<14;i++){
    bars+='<path d="M283 '+(36+i*5)+'h'+Math.floor(rand(55,92))+'" stroke="'+ink+'" stroke-width="1.7"/>'
  }
  for(let x=401;x<481;x+=3){
    const w=rand(.65,2.3).toFixed(1)
    code+='<path d="M'+x+' 72v23" stroke="#302d25" stroke-width="'+w+'"/>'
  }
  for(let i=0;i<43;i++){
    const x=Math.floor(rand(0,512)),y=Math.floor(rand(0,120)),r=rand(.6,2).toFixed(1)
    blemish+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#e7ddbd" opacity=".46"/>'
  }
  let symbol
  if(id===0)symbol='<path d="M41 72L68 39L84 55L124 15L148 40L164 33L219 72Z" fill="'+ink+'"/><path d="M62 64H188M69 59V74M182 59V74M71 69Q123 33 181 69" stroke="'+cream+'" stroke-width="3" fill="none"/>'
  else if(id===1)symbol='<circle cx="100" cy="61" r="39" fill="#db7d1e" stroke="'+cream+'" stroke-width="6"/><path d="M91 45Q99 9 157 24Q146 56 91 46" fill="#59732f"/>'
  else symbol='<path d="M38 71Q61 58 78 32Q93 57 122 57Q146 43 182 28L213 70" fill="'+red+'"/><path d="M56 61H181M81 37H165L125 19Z" fill="'+ink+'"/>'
  const titleMark=chalk(title,128,65,45,53,0xffe6aa,719+id)
  return `<rect width="512" height="120" fill="${cream}"/>
    <path d="M0 4H512M0 116H512" stroke="${ink}" stroke-width="8"/>
    <rect x="15" y="10" width="227" height="100" rx="13" fill="${id===1?'#eea83d':cream}" stroke="${red}" stroke-width="3"/>
    ${symbol}
    <path d="M43 42Q130 23 218 42L208 88Q127 104 46 89Z" fill="${red}" stroke="${cream}" stroke-width="3"/>
    ${titleMark}
    <rect x="268" y="11" width="225" height="98" fill="none" stroke="${ink}" stroke-width="3"/>
    ${bars}${code}
    <g font-size="14" font-family="monospace" fill="${ink}" font-weight="bold">
      <text x="287" y="28">${vol} · ${strength}</text><text x="395" y="64">N° 21-0${id+1}</text>
      <text x="91" y="107" font-size="11">${vol}</text>
    </g>
    <path d="M402 19v32h74V19Z M402 31h74m-74 10h74m-39-22v31" fill="none" stroke="${ink}" stroke-width="2"/>
    <path d="M9 0L37 5L33 18L24 19L21 13L14 16ZM275 108l33-2 6 14h-47" fill="#b49862" opacity=".68"/>
    ${blemish}`
}

const sleeves=drinks.map(([title],id)=>
  registerPrint('sleeve'+id,title,512,120,0xe8cb8d,0x8c321b,print(id)))

// Stationary bottles use the pre-pack UV indices. Rebuilt table service uses
// the very same labels, addressed by their final rectangles in the atlas.
export function sleeve(f,id,r,h,n,signs=null,table=false){
  const packed=table?cardUV(signs,'hotpot/sleeve'+id):sleeves[id](f)
  const bottom=h*.197,top=h*.465
  const point=(j,y)=>{
    const t=TAU*j/n-PI*.5
    const lift=j===n?.0018:0
    const rad=r*1.022+lift
    return [rad*sin(t),y+.0007*sin(t*3.8+id),-rad*cos(t)]
  }
  for(let i=0;i<n;i++){
    const uv=packed?[packed[0]+packed[2]*i/n,packed[1],packed[2]/n,packed[3]]:undefined
    const shade=.81+.183*cos(TAU*i/n-1.24)
    f.face(point(i,bottom),point(i+1,bottom),point(i+1,top),point(i,top),
      packed?M.sign:M.plain,packed?0xffffff:0xd1ad66,shade,uv)
  }
  const primary=id===1?0xa8441c:id===2?0x8c321f:0xab863e
  cylinder(f,0,h*.795,0,r*.527,h*.083,primary,M.plain,n,r*.5,false)
  cylinder(f,0,h*.812,0,r*.529,h*.013,0xe6ca85,M.plain,n,r*.528,false)
  cylinder(f,0,h*.866,0,r*.506,h*.011,0xe1c889,M.plain,n,r*.504,false)
  // Pale streaks on the cold glass above and below the pasted paper.
  f.panel(.009,h*.557,-r*.966,.002,h*.151,M.glass,0x789585)
  f.panel(-.012,h*.13,-r*.954,.002,h*.076,M.glass,0x69907d)
}

export function cabinetBottle(f,id,r,h){
  const n=8
  turned(f,0,0,0,[[0,r,.47],[h*.614,r,.98],[h*.745,r*.447,.79],[h*.96,r*.401,.96]],drinks[id][6],M.glass,n)
  cylinder(f,0,h*.945,0,r*.52,h*.05,id===1?0xaa5632:0xc5aa74,M.metal,n,r*.5)
  sleeve(f,id,r,h,n)
}
