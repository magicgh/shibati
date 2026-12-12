import { M, TAU, sin, cos, tint, max, unit } from './math.js'
import { art } from './noodleInk.js'

// An old 430 ml Langzhong bottle, with a green neck, flame-red cap and
// scalloped red paper. The curved paper edges follow the blown shoulder
// and narrowing heel. Only the front of the neck is covered by the seal.
const seal='<path d="M-15 -15H15V15H-15ZM-10 -10H10 M-6 -10V-6H6V-10 M-10 -3H10 M-2 -3V8L-5 7 M-10 1H9 M-8 4H7" stroke="#fff6dd" stroke-width="2.4" fill="none"/>'
const type=(s,x,y,w,h,c)=>'<text x="'+x+'" y="'+y+'" font-family="Noto Serif CJK SC,SimSun,serif" font-weight="700" text-anchor="middle" fill="'+c+'" font-size="'+h+'" textLength="'+w+'" lengthAdjust="spacingAndGlyphs">'+s+'</text>'

function brand(){
  const glyphs=[
    'M24 7Q22 20 4 47M15 35L14 91M38 14L38 40M39 14L78 12L77 38L39 39M27 55L92 53M56 38L56 93M51 57Q43 73 23 85M61 57Q74 78 94 81',
    'M41 5L52 15M13 18L8 34M17 22L88 19L83 32M8 48L93 45M53 45L52 85Q51 95 32 83',
    'M5 13L43 11M8 27L9 91M10 28L42 27L42 87L10 89M20 13Q23 45 12 56M32 13L31 47L40 49M11 68L40 67M51 22L92 20M62 9L62 42M79 8L79 42M48 43L96 40M55 56L56 90M57 57L89 54L88 89L57 89M57 72L87 71'
  ]
  let s=''
  for(let i=0;i<3;i++){
    s+='<g transform="translate('+(19+108*i)+' 48) scale(.955 .68)" fill="none" stroke-linejoin="round" stroke-linecap="round">'
    for(const [w,c] of [[16,'#f1bc45'],[11,'#281607'],[6,'#fff5d7']])
      s+='<path d="'+glyphs[i]+'" stroke="'+c+'" stroke-width="'+w+'"/>'
    s+='</g>'
  }
  return s
}

function vinegarArt(){
  const ink='#412614',cream='#ffe8bf'
  let s='<rect width="352" height="226" fill="#fcf2ce"/><rect y="9" width="352" height="208" fill="#ad7620"/><rect y="13" width="352" height="200" fill="#572a0c"/><rect y="16" width="352" height="194" fill="#cb310d"/>'
  s+='<circle cx="176" cy="34" r="16" fill="none" stroke="'+cream+'" stroke-width="3"/>'
  s+='<g transform="translate(176 34) scale(.69)">'+seal+'</g>'
  s+=type('一',100,46,21,17,ink)+type('级',253,46,21,17,ink)+brand()
  s+=type('酿 造 食 醋',176,132,100,12,ink)
  s+=type('净含量 430ml',291,138,92,13,ink)
  s+=type('四川保宁醋有限公司',175,199,186,13,cream)
  s+=type('四川阆中',64,137,76,13,ink)
  for(let i=0;i<5;i++)for(const k of [0,1]){
    const x=k?243:26
    for(let j=0;j<17-(i===4?4:0);j++){
      const dx=x+5*j
      s+='<path d="M'+dx+' '+(146+i*8)+'v4.5" stroke="'+ink+'" stroke-width="'+(1.2+(j*3+i*9)%3)+'"/>'
    }
  }
  s+='<rect x="119" y="140" width="113" height="42" fill="#eee7d4"/>'
  // The older 430 ml label has a red stamp and a short, wide EAN panel.
  const bars='10100010110110011001110100100010110111000101101010111001011001101001000100100011011001001110101'
  for(let i=0;i<bars.length;i++)if(bars[i]==='1'){
    s+='<path d="M'+(128+i)+' 143v27" stroke="#30251d"/>'
  }
  s+=type('6 914789 018825',175,179,103,9,ink)
  return art('baoning',352,226,'保宁醋 430ml',0xb93218,s)
}
const front=vinegarArt()
const collar=art('baoning-collar',183,104,'四川阆中',0xbb3217,
  '<rect width="183" height="104" fill="#ffefda"/><rect x="7" y="6" width="169" height="92" fill="#a97a29"/>'+
  '<rect x="11" y="9" width="161" height="86" fill="#c13a0d"/><g transform="translate(91 33) scale(.99)">'+seal+'</g>'+
  type('中华老字号',91,74,129,18,'#fff5d3')+type('保 宁',91,89,65,10,'#ffdfc6'))

// Heights and radii in millimetres. The lower band is just above the
// recessed heel, so its seal always rests on supported glass.
const profile=[
  [0,26],[1.2,28],[4.8,29.6],[8.4,29.5],[10,28.2],[12,28.2],[14,29.1],
  [19,28.5],[31,29],[85,34.1],[112,37.9],[125,38.1],[131,37.5],
  [143,33.9],[160,26],[173,19],[181,15.2],[190,13.9],[210,12.8],
  [213,14],[215,14.3],[216,13.6],[222,14],[222.9,13.3],[224.3,14.1],[237,14],
  [239.4,13],[240,10]
]

function radius(y){
  const hi=profile.findIndex(v=>v[0]>=y)
  if(hi<=0)return profile[0][1]
  const [a,r0]=profile[hi-1],[b,r1]=profile[hi]
  return r0+(y-a)*(r1-r0)/(b-a)
}
function label(f,card,span,n,rows,neck){
  let id=f.w.labels.indexOf(card)
  if(id<0)id=f.w.labels.push(card)-1
  const at=(u,v)=>{
    const t=(u-.5)*span
    const rise=1-Math.cos(t)
    const lo=neck?141.8+10.3*rise:31+15.6*rise
    const hi=neck?172+1.4*rise:107.2-10.4*rise
    const y=lo+(hi-lo)*v+.48*sin(t*1.19)
    const r=(radius(y)+.38)*.001
    return [r*sin(t),y*.001,-r*cos(t)]
  }
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n,c=j/rows,d=(j+1)/rows
    const shade=k=>.885+.169*cos(k*2.57-1.4)
    f.face(at(a,c),at(b,c),at(b,d),at(a,d),M.sign,0xffffff,[shade(a),shade(b),shade(b),shade(a)],
      [id+.002+.996*a,.002+.996*c,.996/n,.996/rows])
  }
}

export function vinegar(f,seed,fill=.73){
  const count=20,level=fill*206
  const local=profile.slice()
  if(level>26&&level<210&&local.every(p=>Math.abs(p[0]-level)>1.5)){
    const i=local.findIndex(([h])=>h>level)
    local.splice(i,0,[level-.52,radius(level-.52)],[level+.62,radius(level+.62)])
  }
  let prev
  for(let j=0;j<local.length;j++){
    const [y,r]=local[j],row=[]
    const lower=local[max(0,j-1)],upper=local[j+1]||local[j]
    const slope=(upper[1]-lower[1])/(upper[0]-lower[0])
    const cap=y>215
    for(let i=0;i<count;i++){
      const t=i*TAU/count,a=sin(t),b=-cos(t)
      const p=f.at(.001*r*a,.001*y,.001*r*b)
      const n=f.dir(unit([a,-slope,b]))
      const turn=t+.14*sin(seed+1.2)-.257*sin(y/63)
      const glint=1.6*max(0,cos(turn*3-2.08))**13+.7*max(0,cos(turn*4+1.17))**24
      row.push({p,n,k:cap?.95+.153*cos(t*2.7):.78+.09*cos(t*3.3)+glint})
    }
    if(prev){
      const color=cap?y===222.9?0x8c1c0a:0xc43315:y<level?0x23150f:y<level+1.1?0x5a320d:0x3e682b
      const scale=y<11?.68:(y>223&&y<238?1.09:1)
      for(let i=0;i<count;i++){
        const k=(i+1)%count,q=[prev[i],prev[k],row[k],row[i]]
        f.w.emit(...q.map(v=>v.p),cap?M.plain:M.bottle,tint(color,scale),q.map(v=>v.k),
          [i/count,lower[0]/240,1/count,(y-lower[0])/240],q.map(v=>v.n))
      }
    }
    prev=row
  }
  for(let k=0;k<count;k+=2)f.w.emit(f.at(0,.24,0),prev[k].p,prev[k+1].p,prev[(k+2)%count].p,M.plain,0xb9310d)
  label(f,front,TAU*.5,10,4,false)
  label(f,collar,TAU*.4,8,4,true)
  f.w.detail(3,()=>{
    for(let j=0;j<26;j++){
      const a=j*TAU/26
      const p=(u,y)=>[.01412*sin(a+u),y,-.01412*cos(a+u)]
      f.face(p(0,.226),p(.047,.226),p(.047,.236),p(0,.236),M.plain,j%3?0xa4250a:0xdc4d0d)
    }
  })
}
