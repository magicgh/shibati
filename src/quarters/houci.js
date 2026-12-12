export const size=[5.8,5.35]
import {M, PI, rng, tint, sin, cos} from '../math.js'
import {upper} from './houci/upper.js'
import {awning} from './houci/awning.js'
import {slip} from './houci/ink.js'
import {frontage} from './houci/frontage.js'
import {rear} from './houci/rear.js'
import {canteen} from './houci/canteen.js'

const cream=0xd8d2be,bricks=0x8d8780
const deck=.081,lintel=2.871,top=3.0625

function post(f,l,r,back,red=false){
  const x=(l+r)/2,w=r-l
  f.box(x,(lintel+deck)*.5,back/2,w,lintel-deck,back,red?M.wood:M.tile,red?0x7e342b:cream,[.53,.57,.93,.84],6)
  f.box(x,.153,back/2,w+.012,.154,back+.019,M.stone,0x69665f,.79,6)
  f.w.detail(1,()=>{
    for(const side of [l+.01,r-.01])f.box(side,1.543,-.007,.022,2.662,.023,
      M.metal,red?0x57271e:0xa79780,.86,7)
    if(!red)f.box(x,2.69,-.007,w,.365,.039,M.peel,0xb5ae9a,.82,7)
  })
}

function roll(f,l,b,y,col,seed){
  const r=rng(seed)
  const w=b-l,x=(l+b)/2
  f.panel(x,(lintel+y)/2,.031,w,lintel-y,M.shutter,col,[.64,.74,.86,.61])
  f.box(x,y+.027,.013,w,.054,.051,M.metal,0x514434,.95,4)
  for(const u of [l+.024,b-.024])f.box(u,(deck+lintel)*.5,.033,.049,lintel-deck,.098,M.metal,0x4c4740,.79,6)
  f.w.detail(2,()=>{
    const n=Math.round((lintel-y)*14)
    for(let i=1;i<n;i++){
      const yy=y+(lintel-y)*i/n
      const z=.024+r(-.005,.002)
      f.face([l+.038,yy,z],[b-.038,yy+.003,z],[b-.038,yy+.009,.031],[l+.038,yy+.007,.031],
        M.metal,tint(col,r(.42,.77)))
    }
    for(let i=0;i<17;i++){
      const a=r(l+.031,b-.13),v=r(y+.032,lintel-.106)
      const end=a+r(.014,.092),z=.03-r(.00063,.00173)
      f.face([a,v,z],[end,v+.007,z],[end-.006,v+.019,z],[a+.011,v+.01,z],M.metal,i%4?0x74523e:0xb9a187,.83)
    }
    for(const u of [x-.217,x+.217]){
      f.box(u,y+.025,-.021,.073,.047,.019,M.metal,0x948367,.88,7)
      f.panel(u,y+.019,-.032,.025,.008,M.plain,0x2e2924)
    }
  })
}

function corner(f,r){
  post(f,0,.389,.4,true)
  slip(f,'paper',.137,1.894,-.0026,.14,.168)
  const g=f.child(0,0,0,PI/2)
  g.panel(-.196,1.28,-.0017,.363,1.88,M.plank,0x72332a,.84)
  f.w.detail(2,()=>{
    for(const [u,w] of [[f,.39],[g.child(-.399,0,0),.4]]){
      // Worn enamel tends to feather along timber fibres. A few wide
      // losses gather around old tacks rather than across the whole post.
      for(let i=0;i<25;i++){
        const x=r(.04,w-.039),y=i<12?r(.261,.872):r(1.213,2.1),z=-.00203-.000018*i
        const thick=r(.0013,.0049),h=r(.008,.053),c=i%4?0xa07653:0x4c352b
        const p=t=>[x+thick*cos(t)*(1+.24*sin(3*t)),y+h*sin(t)+.004*cos(2*t),z]
        u.face(p(.122),p(1.2),p(3.3),p(4.9),M.wood,c,.84)
        if(i%3===1){
          u.face([x+.006,y-h*.97,z],[x+.008,y-h*.7,z],[x+.006,y+h*1.44,z],[x+.005,y+h,z],M.wood,c,.77)
        }
      }
      for(const [y,a,b] of [[1.52,.032,.267],[1.778,.193,.373],[.627,.073,.188]]){
        const n=14
        let low=y,high=y+.019
        for(let i=0;i<n;i++){
          const x=a+i*(b-a)/n,x1=a+(i+1)*(b-a)/n
          const t=y-.013*i/n+r(-.005,.003)
          const end=t+r(.004,.026)
          if(i!==4&&i!==n-3)
            u.face([x,low,-.00289],[x1,t,-.00289],[x1,end,-.00289],[x,high,-.00289],M.peel,tint(0xd4bb91,r(.92,1.05)),.86)
          low=t
          high=end
        }
      }
    }
    for(const y of [.478,1.477,1.825]){
      f.bar([.337,y,.022],[.336,y,-.024],.009,M.metal,0x917156,5,.011,'end')
    }
  })
}
function bay(f,l,b,d,r,seed){
  const side=f.child(l,0,0,PI/2)
  corner(f.child(l,0,0),r)
  post(f,.207,.502,.287)
  post(f,1.402,1.569,.303)
  post(f,b-.261,b,.264)
  roll(f,.502,1.402,1.469,0xa08b71,seed+21)
  roll(f,1.569,b-.261,.077,0x41566a,seed+125)
  f.box(.952,.439,.132,.901,.724,.263,M.tile,0xada692,[.4,.53,.8,.72],6)
  f.box(.952,.822,.122,.89,.054,.411,M.metal,0x969183,.88,1)
  post(side,-2.764,-2.279,.287)
  side.box(-1.337,.416,.146,1.878,.675,.299,M.tile,0xb2aaa0,[.5,.55,.78,.8],6)
  side.box(-1.338,.781,.112,1.867,.071,.421,M.wood,0x6d4b32,.94,0)
  roll(side,-4.496,-2.764,.078,0x36516a,seed+77)
  f.w.detail(2,()=>{
    // Old cream and grey replacements on either side of the pass.
    for(const [g,x0,x1] of [[side,-2.263,-.425],[f,.523,1.347]]){
      const pitch=1.36/14,changed=new Set()
      for(let i=0;i<16;i++){
        const x=Math.floor(r(x0+.1,x1-.117)/pitch)*pitch
        const y=pitch*Math.floor(r(1.1,6.41)),k=(g===side?-.0052:-.0017)-i*.000033
        const key=x+' '+y
        if(changed.has(key))continue
        changed.add(key)
        const c=i%3===0?0x9e9886:i%5===0?0xb5b0a5:0xc2c0ae
        g.panel(x+.5*pitch,y+.5*pitch,k,.97*pitch,.965*pitch,M.tile,c,[.55,.61,.76,.74])
      }
      for(let j=0;j<8;j++){
        const x=r(x0+.05,x1-.093),y=r(.123,.537),z=(g===side?-.0061:-.0021)-j*.000041
        const h=r(.009,.064)
        g.face([x,y,z],[x+.014,y+.011,z],[x+.024,y+h,z],[x-.002,y+.013,z],M.detail,0x837464,.88)
      }
    }
    // The rounded nose of the stone threshold is polished in the centre.
    for(let i=0;i<16;i++){
      const a=l+.389+i*(.207-l-.389)/16,b=a+(.207-l-.389)/16
      const h=.102+r(.002,.005),v=.102+r(.002,.005)
      f.face([a,.089,-.108],[b,.091,-.108],[b,v,-.092],[a,h,-.092],
        M.stone,tint(0xa29379,r(.81,1.06)),.96)
    }
  })
  side.panel((-d-4.496)/2,(lintel+deck)*.5,0,d-4.496,lintel-deck,M.peel,0x998d74,[.38,.42,.78,.72])
  f.w.detail(1,()=>{
    // Folded door and lintel guides at the full-width entrance.
    for(const x of [l+.414,.178]){
      f.box(x,1.477,.076,.041,2.782,.167,M.metal,0x514637,.88,6)
      f.panel(x-.005,1.454,-.01,.017,2.676,M.metal,0x857563,.91)
    }
    for(let i=0;i<4;i++){
      const z=.027+i*.058
      f.box(l+.478+.004*sin(i*8),1.152,z,.127,.865*2.48,.048,M.wood,tint(0x702a22,r(.68,1.17)),.9,6)
    }
    for(const y of [.292,1.81])f.box(l+.486,y,-.005,.112,.055,.028,M.metal,0x59504a,.77)
  })
}

function shell(f,l,b,d){
  const w=b-l,x=(l+b)/2
  // Recessed slab edges, deep footing and unbroken party walls.
  f.box(x,(deck-2.494)/2,d/2,w,2.494+deck,d,M.block,0x6f6a5e,[.39,.42,.74,.76],2)
  f.floor(x,deck,d/2,w,d,M.concrete,0x756d60,.71)
  f.box(x,(top+lintel)/2,d/2,w,top-lintel,d,M.brick,bricks,.69)
  f.panel(x,(lintel+deck)*.5,d,w,lintel-deck,M.brick,bricks,[.43,.47,.86,.83])
  const g=f.child(b,0,0,-PI/2)
  g.panel((d+.264)/2,(lintel+deck)/2,0,d-.264,lintel-deck,M.peel,0x8d846e,[.33,.42,.68,.67])
  f.box((.207+l+.389)/2,.047,-.047,.207-l-.389,.112,.119,M.stone,0x8d806e,.87,5)
  f.w.detail(1,()=>{
    g.panel(d/2,.29,-.0025,d,.416,M.block,0x605849,[.48,.46,.74,.73])
    f.panel(x,.347,d+.0025,w,.522,M.block,0x6b6658,.68)
    for(let i=0;i<5;i++)g.panel(1.235+.172*i,2.264,-.0023,.118,.279,M.plain,0x211f1b,.66)
  })
}

// Looking into +z, the second street recedes along the left hand (-x) side.
// No interior registration. The counters and all indoor props are scenery.
export default function build(f,width=size[0],depth=size[1],seed=1456){
  const l=-width/2+.451,b=width/2-.131,d=depth-.133
  shell(f,l,b,d)
  bay(f,l,b,d,rng(seed^39125),seed)
  upper(f,l,b,d,seed)
  awning(f,l,b,seed)
  canteen(f,l,seed)
  frontage(f,b,seed)
  rear(f,b,d,seed)
}
