// Under the old yellow fig at 下转角, when there were itinerant bootblacks.
// The customer sits on cane and the worker on a low stool beside a reused
// shoebox. The lettering, price and tins are original period-style props.
import {M, TAU, sin, cos, tint, rng} from './math.js'
import {addCard,cardUV} from './inkAtlas.js'

const brass=0xac8955,soot=0x231e19,cane=0xb17a42,pine=0x87542d,iron=0x4b4238
const key='shoe:swallow',W=352,H=282
// One sheet. Cut-out ink strokes have a thicker shoulder and a lifted tail.
const marks={
 擦:'M4 28L35 24 36 32 5 36Z M16 7L24 10 23 88 Q22 105 7 87L15 88Z M4 56L36 43 35 49 7 66Z M58 2L70 9 68 17 58 13Z M36 18L90 13 97 18 90 32 84 30 86 21 43 25 37 35 32 32Z M47 27L55 28 39 48 34 45Z M49 32L65 30Q60 49 32 63L30 57Q47 49 55 37L47 39Z M39 48L43 42 49 48 46 52Z M46 41L49 36 55 41 50 46Z M67 29L91 27 90 35 76 48 72 44 82 34 69 36Z M66 31Q76 47 99 52L95 60Q74 54 62 33Z M51 53L76 51 77 57 50 59Z M39 65L89 61 90 68 39 72Z M60 66L68 65 67 91 Q67 103 52 90L59 90Z M47 74L54 78Q46 88 33 92Z M78 73Q89 78 94 89L87 91 75 78Z',
 鞋:'M5 19L45 16 46 23 5 26Z M12 5L20 7 21 30 31 29 31 4 38 6 38 35 14 37Z M22 32L29 33 30 95 22 97Z M6 44L13 45 14 61 35 59 35 48 10 51 9 44 41 41 45 45 42 65 8 68Z M3 77L48 72 47 79 4 85Z M49 23Q66 22 89 17L93 24 49 31Z M63 7L72 10 71 41 62 42Z M44 43Q62 41 96 36L96 44 46 51Z M65 49L73 51 72 88 63 89Z M50 62L91 58 93 65 50 70Z M43 86Q62 85 97 80L98 88 44 95Z',
 油:'M10 3Q15 4 28 17L23 23 6 10Z M3 33Q11 31 24 42L19 50 2 40Z M3 86L29 56Q27 72 12 96Z M32 30L40 32 42 95 33 97Z M37 31L90 25 96 31 93 94 84 96 86 35 39 40Z M58 4L69 7 65 90 57 89Z M38 58L87 53 86 62 39 66Z M38 85L90 81 89 90 38 94Z',
 元:'M19 12Q44 11 78 7L84 14 18 20Z M5 38Q51 35 91 27L96 37 5 47Z M31 42L42 40Q34 83 4 95Q29 68 31 42Z M57 40L67 40Q58 83 69 83Q89 84 92 63L96 87Q93 96 65 92Q49 93 57 40Z',
 克:'M6 18L92 13 93 21 7 26Z M46 3L55 6 54 36 45 37Z M20 35L80 32 83 38 81 59 20 62Z M29 42L30 54 73 51 73 39Z M33 59L43 61Q37 90 7 96Q32 79 33 59Z M58 57L68 57 65 82Q83 92 89 66L94 90Q56 102 57 83Z',
}
function art(){
  // Swallow silhouette and a broken gilt border on the tin lids.
  const label=(x,fill)=>`<g transform="translate(${x} 194)">
    <circle r="87" fill="${fill}"/><circle r="80" stroke="#d9b279" stroke-width="3" fill="none"/>
    <circle r="74" stroke="#fae2ac" fill="none"/>
    <path fill="#e4c580" d="M-50 -52Q-13 -48 4 -34Q8 -46 24 -41L43 -38 26 -34Q18 -23 7 -20L-11 -8 -8 -21Q-23 -24 -51 -14L-32 -31Z"/>
    <g fill="#f4dfb0" transform="translate(-56 -12) scale(.54)"><path d="${marks.鞋}"/><path transform="translate(103 0)" d="${marks.油}"/></g>
    <path fill="none" stroke="#eac883" stroke-width="2" d="M-22 48Q-10 45 -17 53Q-9 59 -22 61 M-1 48L-8 48 -9 54 Q1 52 -2 59Q-3 62 -9 60"/>
    <path transform="translate(5 45) scale(.19)" fill="#eac883" fill-rule="evenodd" d="${marks.克}"/>
    <path d="M-63 -40L-55 -47M-67 -30L-70 -35M34 -69L43 -66M-60 40L-48 55M-52 44L-45 54M19 71L33 67" stroke="#9e8158" stroke-width="2.1"/>
    <path transform="rotate(${x})" d="M-43 -43L-38 9 -38 -10 -37 -3ZM31 -47L25 10 18 31 25 4ZM18 11L23 28 22 19Z" fill="#f6e7c4" opacity=".69"/>
  </g>`
  const r=rng(721)
  let flecks=''
  for(let i=0;i<286;i++)flecks+=`M${r(0,W)|0} ${r(0,H)|0}l${r(1,5)|0} 1`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="352" height="282" viewBox="0 0 352 282">
    <path fill="#c8b68a" d="M0 0H352V104H0Z"/>
    <path fill="#aa925d" d="M0 0H76L47 6 21 4 12 49 15 62 6 86 0 87ZM295 104L317 94 328 98 352 75V104Z"/>
    <path fill="none" stroke="#85633c" stroke-width="2" d="M0 94Q146 92 348 96M188 3L191 100"/>
    <g fill="#2e2825"><path transform="translate(7 6) skewX(-3) scale(.91 .88)" d="${marks.擦}"/><path transform="translate(98 9) rotate(-3 48 42) skewX(-6) scale(.87 .84)" d="${marks.鞋}"/></g>
    <g fill="#8c2417"><path d="M210 34L236 9 243 13 Q236 48 233 87L220 85 229 29 214 42Z"/><path transform="translate(257 15) rotate(3 44 38) skewX(-4) scale(.89 .77)" d="${marks.元}"/></g>
    <path stroke="#fff1c2" stroke-width="2" opacity=".39" d="M173 0L166 27 163 72 155 103M97 55L91 81M279 14L293 95M284 41L298 34M12 87L83 86M92 89L150 83"/>
    ${label(88,'#89291f')}${label(264,'#24394a')}
    <path d="${flecks}" stroke="#624a2c" stroke-opacity=".44"/>
  </svg>`
}
addCard(key,W,H,art())
const card={key,label:'擦鞋',kind:'vector',bg:0x644634,fg:0x2e2825,w:.215,h:.065,widthPx:W,heightPx:H}
function sheet(w){
  let a=cardUV(w.printed,key)
  if(!a){
    let i=w.labels.indexOf(card)
    if(i===-1)i=w.labels.push(card)-1
    a=[i,0,1,1]
  }
  return (x,y,dx,dy)=>[a[0]+a[2]*x/W,a[1]+a[3]*(H-y-dy)/H,a[2]*dx/W,a[3]*dy/H]
}
const rod=(f,p,q,r,c=cane,n=5,m=M.wood)=>f.bar(p,q,r,m,c,n)
const band=(f,x,y,z,r,h,c)=>f.bar([x,y-h*.5,z],[x,y+h*.5,z],r,M.cloth,c,6)
function chain(f,pts,r,c=cane,n=5,m=M.wood){
  for(let j=1;j<pts.length;j++)rod(f,pts[j-1],pts[j],r,c,n,m)
}
function chair(g,r){
  g.barrier(0,-.04,.481,.546)
  // Splayed legs, foot rail and the remains of green tape at the joints.
  for(const s of [-1,1])for(const t of [-1,1]){
    const p=[.21*s,.002,.177*t],q=[.178*s,.427,.158*t]
    g.bar(p,q,.016,M.wood,t<0?0x865730:cane,6,.019)
    band(g,p[0]-.001*s,.017,p[2],.018,.034,0x4c3d29)
    g.w.detail(2,()=>{
      for(let i=0;i<(s===t?4:2);i++){
        const y=.07+.024*i
        band(g,s*(.21-.075*y),y,t*(.177-.044*y),.0189,.025,t<0?0x605741:0x544028)
      }
      band(g,s*.186,.346,t*.162,.020,.051,t<0?0x624b34:0x36564f)
    })
  }
  for(const t of [-1,1]){
    rod(g,[.2*t,.125,-.173],[.2*t,.125,.173],.012,0x76502c)
    rod(g,[-.201,.119,.171*t],[.201,.119,.171*t],.011,pine)
    rod(g,[-.179,.381,.161*t],[.179,.381,.161*t],.012)
    rod(g,[.18*t,.38,-.16],[.18*t,.38,.16],.013)
    g.w.detail(2,()=>{
      rod(g,[.201*t,.121,-.169],[.181*t,.381,.161],.003,iron,3,M.metal)
      rod(g,[.201*t,.121,.169],[.181*t,.381,-.16],.003,iron,3,M.metal)
    })
  }
  g.box(0,.417,0,.409,.031,.373,M.mesh,0x9f7042)
  const sling=(u,v)=>[u*(.196+.024*v),.426+v*(.327-.05*u*u),-.174-.073*v+.079*u*u]
  for(const t of [-1,1]){
    const x=t*.211
    const arm=[[x,.427,.144],[x,.557,.144],[x,.592,.13],[x,.608,.091],[x,.616,-.083],[x,.64,-.143],sling(t,1)]
    chain(g,arm,.015,0xac7545,6)
    rod(g,[x,.434,-.132],sling(t,1),.015,pine)
    rod(g,[x,.43,-.16],[x,.43,.177],.015,cane)
    rod(g,[-x,.43,.183*t],[x,.43,.183*t],.013,cane)
    g.w.detail(2,()=>{
      for(let i=0;i<8;i++)rod(g,[x,.435,.096-i*.026],[x,.607,.096-i*.026],.005,0x9a6741,4)
      for(let i=0;i<3;i++)band(g,x,.465+.021*i,.144,.0165,.021,0x795330)
      for(let i=0;i<7;i++){
        const z=.094-i*.023
        rod(g,[x,.608+.0008*i,z],[x,.609+.0008*i,z-.018],.0167,r()<.6?cane:0x88572f,5,M.cloth)
      }
      // A loose cane binding by the upright. Short, frayed tips lap the joint.
      for(let j=0;j<5;j++){
        const y=.548+.006*j
        const z=.144-Math.max(y-.557,0)*.44
        rod(g,[x,y,z],[x,y+.005,z-.002],.0167,0x645131,6,M.cloth)
      }
      chain(g,[[x,.555,.161],[x-.004,.521,.168],[x+.009,.489,.162]],.002,0xb39253,4,M.cloth)
    })
  }
  for(let j=0;j<8;j++){
    const u=j/4-1,v=u+.25
    g.face(sling(u,0),sling(v,0),sling(v,1),sling(u,1),M.mesh,0xbe955e,[.57,.61,.85,.87],[j*.125,0,.125,.89])
    for(const t of [0,1])rod(g,sling(u,t),sling(v,t),.014,cane,6)
  }
  g.w.detail(2,()=>{
    for(let j=-8;j<=8;j++)rod(g,sling(j/9,0),sling(j/9,1),.0035,tint(cane,r(.68,1)),3)
    for(let i=0;i<10;i++)g.floor(0,.433,-.151+i*.033,.394,.009,M.wood,0xac8650)
  })
}
function casework(g,r,uv){
  g.barrier(0,.016,.469,.391)
  g.box(0,.075,0,.442,.138,.31,M.wood,0x704027,1,4)
  g.box(0,.146,0,.45,.019,.318,M.plank,0x93572c)
  for(const s of [-1,1]){
    g.box(s*.174,.012,0,.062,.024,.304,M.wood,soot)
    for(const j of [-1,1]){
      g.box(s*.206,.077,j*.153,.029,.136,.009,M.metal,brass)
      g.box(s*.22,.077,j*.14,.008,.136,.035,M.metal,brass)
    }
    g.box(.165*s,.091,-.16,.034,.091,.008,M.metal,iron)
    g.box(.165*s,.12,-.161,.029,.057,.009,M.metal,0xb39865)
    g.box(.165*s,.09,-.17,.026,.018,.016,M.metal,iron)
  }
  g.panel(.003,.083,-.156,.244,.074,M.plain,soot)
  g.face([-.118,.045,-.157],[.122,.050,-.157],[.122,.123,-.157],[-.118,.118,-.157],
    M.sign,0xffffff,[.88,.97,.98,.91],uv(2,2,348,99))
  g.w.detail(2,()=>{
    // Leather carry strap in two pressed brass hinges.
    const strap=[[-.076,.107,.161],[-.073,.078,.19],[-.052,.062,.202],[.039,.061,.2],[.071,.071,.191],[.076,.107,.161]]
    const edge=([x,y,z])=>[x,y+.016,z+.004]
    for(let j=1;j<strap.length;j++){
      const a=strap[j-1],b=strap[j]
      g.face(a,b,edge(b),edge(a),M.cloth,0x533422,[.68,.74,.94,1])
      rod(g,edge(a),edge(b),.002,0x995939,4,M.cloth)
    }
    for(let j=0;j<15;j++){
      const x=r(-.21,.183),z=r(-.14,.14)
      g.floor(x,.1557,z,r(.009,.04),r(.001,.004),M.wood,r()<.5?0x552a19:0xae8550)
    }
    for(const s of [-1,1]){
      const t=g.child(.115*s,s>0?.113:.107,-.158)
      t.face([-.018,.006*s-.01,0],[.013,-.005*s-.01,0],[.016,-.005*s+.012,0],[-.015,.006*s+.012,0],M.cloth,0xaa9164)
      g.box(s*.076,.112,.159,.032,.035,.01,M.metal,brass)
      g.bar([s*.076,.117,.163],[s*.076,.117,.168],.005,M.metal,iron,6,.004,1)
      for(const y of [.046,.137])g.bar([s*.207,y,-.155],[s*.207,y,-.16],.003,M.metal,iron,5,.004,1)
    }
    g.face([.104,.05,-.158],[.121,.068,-.158],[.115,.069,-.165],[.102,.058,-.167],M.cloth,0xc5a36e)
  })
  // Cast shoe rest: heel at the cane chair, the broad toe rising to the right.
  g.box(0,.164,0,.164,.017,.069,M.metal,iron)
  for(const s of [-1,1])g.bar([.05*s,.168,0],[.075*s,.235+s*.018,0],.014,M.metal,iron,6,.009)
  const sections=[[-.142,.022],[-.13,.04],[-.077,.042],[-.031,.035],[.045,.055],[.097,.051],[.133,.035],[.147,.012]]
  const p=(j,t,h=0)=>[sections[j][0],.244+sections[j][0]*.246+h,sections[j][1]*t]
  for(let j=0;j<sections.length-1;j++){
    g.face(p(j,-1),p(j+1,-1),p(j+1,1),p(j,1),M.cloth,0x3d3430)
    g.face(p(j,-1,-.016),p(j+1,-1,-.016),p(j+1,1,-.016),p(j,1,-.016),M.metal,soot)
    for(const t of [-1,1])g.face(p(j,t),p(j+1,t),p(j+1,t,-.016),p(j,t,-.016),M.metal,0x655445)
  }
  for(const j of [0,7])g.face(p(j,-1),p(j,1),p(j,1,-.016),p(j,-1,-.016),M.metal,iron)
  for(const x of [-.1,.086])for(const z of [-.019,.019])
    g.bar([x,.237+x*.246,z],[x,.245+x*.246,z],.005,M.plain,0x716352,5,.004,1)
  g.w.detail(2,()=>{
    for(let j=-6;j<7;j++){
      const x=j*.017+.003
      const a=[x,.245+x*.246,-.029],b=[x+.001,.245+(x+.001)*.246,.029]
      rod(g,a,b,.0016,j===0?iron:0x302923,4,M.cloth)
    }
  })
}
function stool(g,r){
  g.barrier(0,-.021,.339,.343)
  g.box(0,.23,0,.334,.032,.286,M.wood,pine)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const p=[s*.14,.004,t*.116],q=[s*.114,.22,t*.097]
      g.bar(p,q,.021,M.wood,0x744b32,5,.026)
      g.bar([s*.14,0,t*.116],[s*.14,.019,t*.116],.022,M.wood,0x412824,5,.022)
    }
    g.box(.129*s,.086,0,.02,.029,.238,M.wood,pine)
    g.box(0,.192,.098*s,.272,.058,.019,M.wood,0x613c29)
  }
  g.box(0,.092,0,.258,.031,.021,M.wood,0x663821)
  // A buffing rag follows the seat and falls over the front edge.
  const line=[[.113,.25],[.018,.25],[-.137,.25],[-.15,.238],[-.16,.177],[-.162,.113],[-.17,.103],[-.164,.083]]
  const v=(i,j)=>{
    const [z,y]=line[j],fold=sin(i*2.33+j*.14)
    return [-.07+i*.021+z*.19,y+(j>=3?sin(i*1.24)*.009:fold*.00435),z+(j>3?fold*.015:0)]
  }
  for(let i=0;i<9;i++)for(let j=0;j<7;j++)
    g.face(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1),M.cloth,j===5?0x815140:tint(0x9a8e74,r(.64,1)),[.82,.99,.94,.83])
  g.w.detail(2,()=>{
    for(let i=0;i<36;i++){
      const a=v(i>>2,7),b=v((i>>2)+1,7),t=(i%4)*.25
      const [x,y,z]=a.map((p,k)=>p+(b[k]-p)*t)
      rod(g,[x,y,z],[x+.003,y-r(.002,.014),z-.003],.0009,0x8c795a,3,M.cloth)
    }
    for(const x of [-.137,.146])for(const z of [-.096,.096]){
      g.bar([x,.245,z],[x,.2465,z],.004,M.metal,iron,6,.003,1)
      const end=z<0?-.143:.143
      g.face([x,.24625,z],[x+.002,.24625,z],[x+.008,.24625,end],[x+.007,.24625,end],M.wood,0x362316)
    }
    for(let i=0;i<14;i++){
      const x=r(-.157,.133),y=r(.218,.242)
      g.face([x,y,-.1433],[x+.02,y+.001,-.1433],[x+.009,y+r(.002,.005),-.1433],[x+.004,y+.003,-.1433],
        M.wood,tint(pine,r(.49,1.52)))
    }
  })
}
function polish(g,type,uv){
  const color=type===1?0x263e4e:0x892e1c
  const ring=(y,h,d,c,cap=false)=>g.bar([0,y,0],[0,y+h,0],d,M.plain,c,14,d,cap)
  ring(0,.019,.046,type===2?0x464039:color)
  ring(.017,.004,.047,0xb29c73,1)
  g.w.detail(2,()=>{
    g.bar([0,.001,0],[0,.003,0],.0465,M.metal,0x716353,14)
    if(type!==2){
      g.box(.002,.016,-.046,.016,.006,.005,M.metal,0xa68b62)
      // Wing-tab opener on the side of a twist tin.
      g.bar([-.017,.013,-.047],[.021,.019,-.048],.002,M.metal,0x8e7757,4)
    }
  })
  if(type===2){
    ring(.021,.001,.041,0x211918,1)
    g.w.detail(2,()=>{
      for(let j=0;j<8;j++){
        const x=-.019+j*.002,z=-.017+j*.005
        g.face([x,.0223,z],[x+.036,.0223,z+.004],[x+.029,.0223,z+.005],[x+.004,.0223,z+.002],M.plain,0x49372c)
      }
      for(let j=0;j<8;j++){
        const t=TAU*j/8
        g.floor(.04*cos(t),.0224,.04*sin(t),.005,.003,M.plain,0x2b211e)
      }
    })
  }else{
    ring(.021,.003,.045,color,1)
    // Texture the circular face in short horizontal chords.
    g.w.detail(2,()=>{
      for(let j=-6;j<=6;j++){
        const z=j*.00625,w=.00625*Math.sqrt(6.5*6.5-j*j)
        g.floor(0,.0245,z,2*w,.00626,M.sign,0xffffff,1,uv(88+176*type-w*2110,194-z*2110-6.6,w*4220,13.2))
      }
    })
  }
}
function brush(g,r){
  for(const s of [-1,1]){
    const x=.061*s
    g.bar([x,.027,0],[x,.045,0],.026,M.wood,pine,8,.024,1)
  }
  g.box(0,.036,0,.127,.018,.051,M.wood,0xab7449)
  g.box(0,.014,0,.137,.028,.043,M.cloth,soot)
  g.w.detail(2,()=>{
    for(let i=-8;i<=8;i++)for(const t of [-1,1]){
      const x=i*.00825
      g.face([x,0,.024*t],[x+.006,.002,.023*t],[x+.006,.028,.022*t],[x,.028,.022*t],M.cloth,tint(0x563828,r(.51,1.17)))
    }
    // Bristles flare around the ends of the turned beech back.
    for(const s of [-1,1]){
      const point=(j,y,d)=>[s*(.062+cos(j*TAU/20)*d),y,s*sin(j*TAU/20)*d]
      for(let j=-5;j<5;j++){
        g.face(point(j,0,.0215),point(j+1,0,.0215),point(j+1,.028,.019),point(j,.028,.019),
          M.cloth,tint(0x593f32,r(.47,1)),[.56,.61,.79,.73])
        g.face(point(j,.027,.026),point(j+1,.027,.026),point(j+1,.027,.001),point(j,.027,.001),M.wood,pine)
      }
    }
    g.floor(0,.0454,0,.106,.005,M.wood,0x74432c)
  })
}
function tray(g,r,uv){
  g.barrier(0,0,.403,.249)
  g.box(0,.006,0,.395,.012,.24,M.cloth,0x794935)
  for(const s of [-1,1]){
    g.box(0,.029,s*.119,.395,.058,.005,M.cloth,0x982d20)
    g.box(.196*s,.031,0,.005,.062,.24,M.cloth,0x9b3225)
    g.box(0,.058,s*.119,.398,.003,.006,M.cloth,0xc5a979)
  }
  polish(g.child(-.129,.012,-.049,-.13),0,uv)
  polish(g.child(-.023,.012,-.06,.31),1,uv)
  polish(g.child(.104,.012,-.017,-.34),2,uv)
  brush(g.child(-.09,.012,.059,-.18),r)
  g.bar([.025,.021,.088],[.176,.022,.053],.009,M.wood,0xc39c5b,6,.01,1)
  g.bar([.035,.019,.085],[.035,.055,.085],.012,M.cloth,soot,7,.022,1)
  g.w.detail(2,()=>{
    band(g,.035,.032,.085,.016,.009,0x705337)
    for(let j=0;j<18;j++){
      const t=j*TAU/18,c=cos(t),s=sin(t)
      rod(g,[.035+.014*c,.032,.085+.014*s],[.035+.022*c,r(.053,.059),.085+.022*s],.0024,
        tint(0x442f20,r(.54,1.22)),3,M.cloth)
    }
    // Cardboard worn through to the fibres at the folded corners.
    for(const side of [-1,1]){
      g.panel(.177*side,.034,-.122,.018,.045,M.cloth,0xaf8966)
      for(let i=0;i<9;i++){
        const x=r(-.194,.165),y=r(.008,.046)
        g.face([x,y,-.1224],[x+r(.012,.025),y+.002,-.1224],[x+.01,y+.004,-.1224],
          [x+.003,y+r(.004,.011),-.1224],M.cloth,side===1?0xad7054:0x733222)
      }
    }
    g.face([.151,.052,-.117],[.177,.052,-.117],[.171,.049,-.098],[.161,.048,-.097],M.cloth,0xb8926b)
    g.face([.161,.048,-.097],[.171,.049,-.098],[.172,.043,-.092],[.168,.043,-.091],M.cloth,0x927251)
  })
}
export default function shoeshine(f,seed){
  const r=rng((seed|0)^0x3816),uv=sheet(f.w)
  chair(f.child(-.65,0,-.493,1.55+r(-.058,.101)),r)
  casework(f.child(.032,0,-.49,.047),r,uv)
  stool(f.child(.625,0,-.368,-.192+r(-.09,.118)),r)
  tray(f.child(.42,0,-.797,-.137),r,uv)
  brush(f.child(-.051,.1556,-.114-.49,.08),r)
}
