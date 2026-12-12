import { TAU, M, sin, cos, floor, clamp, min, max, mix, blend, tint, rng, cross, unit, sub } from '../math.js'
import { flex } from './leafFlex.js'

// Each call occupies a single joint. The root positions and local variation
// belong to the paving, independent of changes to the hourly stock and sun.
const seedOf=(seed,n)=>Math.imul(seed^0x52484a93,16840313)^Math.imul(n,71172391)
const choose=(r,list)=>list[floor(r(0,list.length))]
const warm=[0xac9051,0xb39a67,0xb88b46,0x9d774b,0xb49e66]
function dye(a,b,t){
  const c=k=>Math.round(mix((a>>k)&255,(b>>k)&255,clamp(t)))
  return c(16)<<16|c(8)<<8|c(0)
}
const step=(p,a,l,h)=>[p[0]+cos(a)*l,p[1]+h,p[2]+sin(a)*l]
function edge(p,a,w,roll=0){
  const dx=-sin(a)*w,dy=w*roll,dz=cos(a)*w
  return [[p[0]-dx,p[1]-dy,p[2]-dz],[p[0]+dx,p[1]+dy,p[2]+dz]]
}

// A stem, bristles, petioles and petals all sample the same wind field.
// Height measured from their own root is the bending weight, even for a
// lodged stem. Sample the centre of the leaf material, inside the cutout.
const bend=(f,p)=>flex(.010+max(0,p[1]-f.base)*1.64,.22,.116,[p],.003)
function leaf(f,a,b,c,d,col,shade,t=.021){
  f.frame.face(a,b,c,d,M.leaf,col,shade,
    [.5-t,bend(f,a),.5+t,bend(f,b),.5+t,bend(f,c),.5-t,bend(f,d)])
}
function strip(f,a,b,col,base,tip){
  leaf(f,a[0],a[1],b[1],b[0],col,[base*.77,base,tip,tip*.84])
}
function free(p,angle,reach,margin=.004){
  const dx=cos(angle),dz=sin(angle)
  return min(reach,(.22-margin-Math.sign(dx)*p[0])/max(.001,Math.abs(dx)),
    (.116-margin-Math.sign(dz)*p[2])/max(.001,Math.abs(dz)))
}

// A fine stem needs thickness in every viewing direction. Keep the same
// three longitudinal seams even as the seed-bearing tip bends downhill.
function culm(f,path,a,col){
  const lateral=[-sin(a),0,cos(a)]
  let last
  for(let i=0;i<path.length;i++){
    const [p,w,b]=path[i]
    const axis=unit(sub(path[min(i+1,path.length-1)][0],path[max(i-1,0)][0]))
    const normal=unit(cross(axis,lateral))
    const ring=[]
    for(let k=0;k<3;k++){
      const phase=.24+TAU*k/3
      const n=[]
      for(let j=0;j<3;j++)n[j]=cos(phase)*lateral[j]+sin(phase)*normal[j]
      ring.push({p:f.frame.at(p[0]+n[0]*w,p[1]+n[1]*w,p[2]+n[2]*w),n:f.frame.dir(n)})
    }
    if(last){
      const [q,,s]=path[i-1]
      for(let k=0;k<3;k++){
        const j=(k+1)%3
        const v=[last[k],last[j],ring[j],ring[k]]
        const c=Array.isArray(col)?col[i-1]:col
        f.frame.w.emit(...v.map(x=>x.p),M.leaf,c,[s,s,b,b],
          [.479,bend(f,q),.042,bend(f,p)-bend(f,q)],v.map(x=>x.n))
      }
    }
    last=ring
  }
}

// Thin folded blades uncurl at different rates. Old sheaths droop back to
// the ground while the inner blades remain upright.
function tussock(f,p,r,scale,blades){
  const {season,pigment,dry}=f
  const lean=r(-.73,.74)
  const amber=choose(r,warm)
  for(let i=0;i<blades;i++){
    const a=lean+2.4*i+r(-.45,.41),curl=r(-.45,.41)
    const aged=r()<dry
    const tone=r(.78,1.18),patch=r()
    const length=min(.234,scale*r(.72,1.59))*(aged ? .92:1)
    const width=clamp(scale*r(.016,.039),.0011,.00456)
    // Sample equal lengths along the bend rather than equally spaced
    // horizontal rings. The tangent of a dry tip can point back down.
    const lean0=r(.011,.21)
    const sweep=min(2.98-2*lean0,r(.45,2.46)+aged*.54)
    const radius=length/sweep
    const arc=radius*(cos(lean0)-cos(lean0+sweep))
    const reach=free(p,a+curl,arc,.011)/arc
    const color=tint(aged?amber:pigment,tone*1.09)
    const fleck=aged ? .46:patch*.31+(season===3 ? .34:.13)
    const folded=r(-1.02,.87)
    const n=length<.074||sweep<1?3:sweep>2.14?6:5
    let pair=edge(p,a,width*.39),shade=.31
    for(let j=1;j<=n;j++){
      const t=j/n,u=1-t
      const theta=lean0+sweep*t
      const h=radius*(sin(theta)-sin(lean0))
      const at=step(p,a+curl*t,reach*radius*(cos(lean0)-cos(theta)),h)
      if(h<.027)at[1]=max(at[1],f.site.ground(at[0],at[2])+.0025)
      const blade=width*(.076+u*.421+.7*sin(t*3.07))
      const rim=edge(at,a+1.29*curl*t,blade,folded*(.29+t))
      const high=(.42+.78*Math.sqrt(t))*(aged?1:.96)
      strip(f,pair,rim,dye(color,0xe4c254,fleck*t*t),shade,high)
      pair=rim;shade=high
    }
  }
}

// Foxtail. The fresh head is green with a pale end and long bristles.
// Late in the year the florets darken, then shed, leaving a broken axis.
function foxtail(f,p,r,scale){
  const {season}=f,winter=season===0
  const a=r(-2.76,-.24),s=scale*r(1.05,1.49),h=min(s,winter ? .148:.246)
  const length=free(p,a,r(.051,.091),.014)
  const color=tint(season===2?0x93a649:season===3?0xb99854:0x876338,r(.86,1.11))
  const q=step(p,a,length*.14,h*.61)
  const b=step(p,a,length*.56,h)
  const w=r(.0023,.00357)*(winter ? .72:1)
  const c=step(b,a,length*.10,winter ? .002:.010)
  const d=step(c,a,length*.22,winter?-.004:r(.008,.024))
  const tip=step(d,a,length*.12,winter?-.009:.008)
  const stem=dye(color,0x754033,r(.29,.81))
  culm(f,[[p,.00161,.36],[q,.00141,.87],[b,.00094,1.05],[c,w,.79],
    [d,w*.91,1.13],[tip,w*.18,1.3]],a,[stem,stem,color,color,color])
  // A rolled flag leaf grips the culm at its last node.
  const side=a+(r()<.5?1:-1)*r(.51,1.29)
  const run=free(q,side,scale*r(.31,.51))
  const t=step(q,side,run*.41,.02)
  const n=step(q,side,run,.019+h*.129)
  const mid=edge(t,side,.0029,.91)
  strip(f,edge(q,side,.0013),mid,stem,.81,.98)
  strip(f,mid,edge(n,side+.25,.00036),stem,.98,1.09)
  f.frame.w.detail(3,()=>{
    const count=winter?8:floor(r(15,21))
    const hue=dye(color,season===2?0xdcd48b:0xe2c28b,.53)
    for(let k=0;k<count;k++){
      const u=(k+r(.02,.97))/count
      const lower=u<.19,upper=u>.82
      const m=lower?blend(b,c,u/.19):upper?blend(d,tip,(u-.82)/.18):blend(c,d,(u-.19)/.63)
      const angle=k*2.4+r(-.31,.31)
      const n=step(m,angle,r(.006,.0107),r(.006,.011))
      const brown=dye(hue,0x8d4951,r()**3*.7)
      const color=tint(brown,r(.78,1.14))
      const t=step(blend(m,n,.45),angle,w*.48,.00008)
      if(k%3===0){
        const tuft=edge(t,angle,.00153,.13)
        strip(f,edge(m,angle,.00131),tuft,color,.62,1.01)
        strip(f,tuft,edge(n,angle,.00015),color,1.01,1.34)
      }else strip(f,edge(m,angle,.0016),edge(n,angle,.00017),color,.79,1.26)
    }
  })
}

// Plantain has a petiole, a slightly rumpled ovate blade, a short point,
// and a few curving veins. Shaded leaves retain some green over winter.
function rosette(f,p,r,scale,major){
  const count=floor(r(major?5:3,major?8:6)),phase=r(0,TAU)
  const green=dye(f.pigment,0x739245,.56)
  for(let i=0;i<count;i++){
    const a=phase+2.4*i+r(-.24,.26)
    const reach=scale*r(.69,1.19)
    const h=min(.147,reach*r(.237,.731)),k=r(-.103,.11)
    const divided=major&&f.hawk
    const breadth=r(.219,.318)*(divided ? .83:1)
    // Fit the complete folded crown, including the part outside the serrated
    // cutout, to the patch. A leaf brushing a wall grows steeper instead.
    let l=reach
    for(const side of [-1,1]){
      const angle=a+1.36*k+side*Math.atan(.81*breadth)
      l=free(p,angle,l*1.04,.004)/1.04
      const normal=a+k+side*Math.atan(1.17*breadth/.59)
      l=free(p,normal,l*.701,.004)/.701
    }
    const w=l*breadth
    const faded=choose(r,warm)
    const color=tint(r()<f.dry*.37?faded:green,r(.96,1.23))
    const root=step(p,a,l*.214,h*.49+.002)
    const mid=step(p,a+k,l*.59,h*1.02+.0041)
    const tip=step(p,a+1.36*k,l,max(h,.008))
    const v=edge(root,a,w*.81),u=edge(mid,a+k,w*1.17),t=edge(tip,a+1.36*k,w*.81)
    const petiole=edge(p,a,.00119),neck=edge(root,a,.00137)
    strip(f,petiole,neck,dye(color,0xa0ac65,.21),.39,.92)
    const start=flex(bend(f,root),.22,.116,[root,...v])
    const middle=flex(.51,.22,.116,[mid,...u])
    const end=flex(.99,.22,.116,[tip,...t])
    for(let side=0;side<2;side++){
      const tone=side ? .96:1.13
      v[side][1]-=.00132
      u[side][1]-=w*r(.06,.31)
      t[side][1]-=w*r(-.21,.21)
      const off=side ? .48:-.48
      // The tip stays tapered even when shelter reduces its UV lever.
      if(end<.95)t[side]=blend(tip,t[side],.09+.24*end)
      // Let the serrated cutout trim the rim. The inward lengthwise fold
      // follows the midrib and the root shares the petiole's wind weight.
      if(divided&&i%3!==1){
        // Youngia's basal lobes taper towards the stalk. Vary the depth
        // of the notch on opposite sides, leaving the main vein intact.
        const node=blend(root,mid,.35),cleft=blend(root,mid,.53)
        const wing=blend(v[side],u[side],.35)
        const slit=blend(cleft,blend(v[side],u[side],.53),side ? .43:.57)
        // Common section weights keep the two halves joined at the vein.
        const wingV=mix(start,middle,.35),cleftV=mix(start,middle,.53)
        f.frame.face(root,v[side],wing,node,M.leaf,color,[.76,.65,.95*tone,.92],[.5,start,off,wingV-start])
        f.frame.face(node,wing,slit,cleft,M.leaf,color,[.92,.95*tone,.77*tone,1],[.5,wingV,off,cleftV-wingV])
        f.frame.face(cleft,slit,u[side],mid,M.leaf,color,[1,.77*tone,.88*tone,1.15],[.5,cleftV,off,middle-cleftV])
      }else f.frame.face(root,v[side],u[side],mid,M.leaf,color,[.76,.68,.88*tone,1.15],[.5,start,off,middle-start])
      f.frame.face(mid,u[side],t[side],tip,M.leaf,color,[1.15,.88*tone,tone,1.03],[.5,middle,off,end-middle])
    }
  }
  if(!major)return
  if(f.hawk)return hawksbeard(f,p,r,scale)
  if(f.season<2)return
  const a=r(-2.76,-.16),h=min(.231,scale*r(.84,1.39))
  const q=step(p,a,free(p,a,r(.009,.031),.016),h)
  const t=step(q,a,.006,.028)
  const b=step(q,a,.002,.005)
  const color=f.season===2?0x94a967:0x9a7447
  culm(f,[[p,.00176,.39],[q,.00123,.94],[b,.00286,.88],[t,.00134,1.15]],a,color)
  for(let k=0;k<7;k++){
    const m=blend(b,t,r()),angle=k*2.4
    const end=step(m,angle,.0043,.0028)
    strip(f,edge(m,angle,.00176),edge(end,angle,.00062),f.season===2?0xdadbb5:0x785f35,.81,1.08)
  }
}

// A few undisturbed rosettes are oriental false hawksbeard. Several fine
// stalks branch out near the top. Only the uppermost heads are fully open.
// In autumn the same fork carries a few papery fruits instead of yellow rays.
function hawksbeard(f,p,r,length){
  const {season}=f
  const dry=season===3||season===0,flower=season===1||(season===2&&r()<.47)
  const green=dry?0x8f6943:0x68863a
  const a=r(-2.47,-.41)
  const h=clamp(length*r(1.11,1.46),.114,.226)*(season===0 ? .54:1)
  const b=step(p,a,.009,h*.46)
  const top=step(p,a,free(p,a,.024,.017),h)
  culm(f,[[p,.0021,.49],[b,.00185,.91],[top,.00131,1.1]],a,[0x855339,green])
  const branches=season===0?2:flower?4:3
  for(let k=0;k<branches;k++){
    const turn=a+k*2.412+r(-.31,.21)
    const dist=free(top,turn,r(.016,.034),.012)
    const q=step(top,turn,dist,r(.018,.044))
    const full=k<(season===1?3:2)
    const end=step(q,turn,.00081,.006)
    culm(f,[[top,.00096,.78],[q,.00084,1.03],[end,full ? .00235:.00177,.93]],turn,green)
    if(flower&&full){
      const yellow=k%2?0xffcb1a:0xffdb27
      const radius=r(.0082,.01062)
      const tilt=r(-.0022,.0021)
      for(let j=0;j<11;j++){
        const angle=turn+j*TAU/11+r(-.061,.063)
        const ray=step(end,angle,radius*r(.83,1.08),r(.0013,.004)+tilt*cos(angle))
        const outer=edge(ray,angle,.00194,.26)
        const inner=edge(end,angle,.00079)
        strip(f,inner,outer,tint(yellow,r(.92,1.09)),.86,1.59)
      }
      const point=step(end,turn,.00031,.0032)
      culm(f,[[end,.0026,.92],[point,.00111,1.32]],turn,0xe49708)
    }else if(flower){
      const point=step(end,turn,.00028,.0034)
      culm(f,[[end,.00184,.92],[point,.00068,1.36]],turn,0xedb717)
    }else if(full&&season!==0){
      for(let j=0;j<4;j++){
        const t=turn+j*1.577
        const tip=step(end,t,r(.002,.005),r(.004,.007))
        strip(f,edge(end,t,.00022),edge(tip,t,.00099),0xd8cea6,.61,1.15)
      }
    }
  }
}

// Creeping wood sorrel has three notched leaflets on each thin red petiole.
// The brown-purple colony remains close to its runner and flowers only on
// the few longer stems reaching past the other leaves.
function sorrel(f,p,r,scale){
  const {season,dry}=f
  const length=clamp(scale,.057,.119)
  const n=floor(r(3,7))
  const phase=r(-3.14,3.14)
  const stem=dye(0x694133,0x7b7651,r())
  const pigment=dye(0x698c42,0x7f4a50,r(.08,.51)+dry*.28)
  for(let i=0;i<n;i++){
    const a=phase+i*2.39+r(-.331,.29)
    const reach=free(p,a,length*r(.17,.61),.025)
    const h=length*r(.45,.82)-.34*reach
    const q=step(p,a,reach,h)
    const tone=r(.88,1.22)
    const c=tint(pigment,tone)
    const v=r(.00102,.00136)
    const b=edge(p,a,v),e=edge(q,a,v*.61)
    strip(f,b,e,stem,.45,.88)
    strip(f,edge(p,a+1.57,v),edge(q,a+1.57,v*.61),stem,.41,.83)
    for(let j=0;j<3;j++){
      const angle=a+TAU*j/3+r(-.12,.12)
      const l=clamp(length*r(.139,.22),.0067,.019)
      const drop=r(-.13,.41)
      const mid=step(q,angle,l*.751,drop*l)
      const rim=edge(step(q,angle,l*.577,drop*l*.81),angle,l*.55,r(-.24,.24))
      const top=edge(step(q,angle,l,drop*l*1.19),angle,l*.308,r(-.221,.22))
      for(let side=0;side<2;side++){
        const s=side?1.05:.91
        rim[side][1]+=.00111
        top[side][1]+=.00166
        leaf(f,q,rim[side],top[side],mid,c,[.67,.92*s,1.17*s,.82])
      }
    }
  }
  if(!season||r()>[0,.92,.76,.32][season])return
  const a=phase+r(-.88,.57),l=length*r(.86,1.18)
  const count=r()<.32?2:1
  for(let i=0;i<count;i++){
    const angle=a+i*2.45
    const q=step(p,angle,free(p,angle,r(.017,.042),.011),l*r(.93,1.17))
    culm(f,[[p,.00102,.47],[q,.00073,.91]],angle,stem)
    const yellow=i?0xf7b317:0xffd42b
    const size=r(.0078,.01025)*(i ? .87:1)
    const tilt=r(-.0018,.0038)
    for(let k=0;k<5;k++){
      const b=angle+TAU*k/5+r(-.11,.081)
      const u=tilt*cos(b)+r(.001,.0025)
      const outer=edge(step(q,b,size,u),b,size*.23,.12)
      const mid=edge(step(q,b,size*.61,u*.43),b,.356*size)
      strip(f,edge(q,b,.00087),mid,0xe69512,.67,.94)
      strip(f,mid,outer,yellow,1.07,1.47)
    }
    const stamen=step(q,angle,.0005,.00214)
    culm(f,[[q,.00173,.88],[stamen,.00087,1.13]],angle,0xe99412)
  }
}

// Search across the available footprint for the chipped joint of two slabs.
// Where a single large stone fills the footprint, make a much finer forked
// crack in its surface. Roots share these control points, not a square grid.
function joint(site,frame,r,span){
  const z=r(-.008,.039)
  let centre=r(-.029,.037),signal=.00217
  // Probe tightly enough to resolve even a two-millimetre joint. Where the
  // flagstones part, cluster several shoots along the same cut instead of
  // drawing a new fracture across two otherwise sound stones.
  if(site.joint)for(let x=-.159;x<.16;x+=.002){
    if(!site.joint(x,z))continue
    const left=x
    while(x<.17&&site.joint(x,z))x+=.002
    if(x-left>.023)continue
    const group=[]
    for(const v of [z,z-.048,z+.042]){
      let a=left,b=x
      while(a>-.17&&site.joint(a,v))a-=.002
      while(b<.175&&site.joint(b,v))b+=.002
      const u=site.ground(a,v)<site.ground(b,v)?a-.002:b+.002
      group.push(site.project(u,v,-.0026))
    }
    return group
  }
  for(let i=-8;i<=8;i++){
    const x=i*.0146
    const y=site.ground(x,z)
    const drop=min(site.ground(x-.021,z),site.ground(x+.021,z))-y
    if(drop>signal&&drop<.021){signal=drop;centre=x}
  }
  const split=signal>.00217,run=split?span*.67:span
  const start=clamp(centre-run*r(.34,.69),-.209,.209-run)
  const angle=r(-.126,.126)
  const steps=floor(r(8,13))
  const line=[]
  const soil=tint(0x483e2d,r(.63,1.02))
  const bank=dye(0x756757,0x606638,site.moisture)
  for(let i=0;i<=steps;i++){
    const t=(i+(i&&i<steps?r(-.36,.36):0))/steps
    const x=start+t*run
    const w=(i===0||i===steps) ? .00037:r(.00096,.00372)
    const shift=z+angle*(x-centre)+r(-.0078,.0078)
    line.push({x,z:shift,w})
  }
  const anchor=(x,extra=0)=>{
    x=clamp(x,-.174,.174)
    const i=max(1,line.findIndex(p=>p.x>=x))
    const a=line[i-1],b=line[i]
    const z=mix(a.z,b.z,clamp((x-a.x)/(b.x-a.x)))+extra
    // The site projects an open joint to its nearest stone. Seat the crown
    // just inside that lip. It must never bridge the void between two slabs.
    for(let i=0;i<=12;i++){
      const t=x+Math.ceil(i/2)*.0031*(i%2?1:-1)
      const y=site.ground(t,z)
      if(!site.joint?.(t,z)&&Math.abs(t)<.18&&
        max(site.ground(t+.004,z),site.ground(t-.004,z))<y+.003)
        return site.project(t,z,-.002)
    }
    return site.project(x,z,-.002)
  }
  const mark=(a,b,c,d,color,shade)=>{
    const lift=max(a[1],b[1],c[1],d[1])-min(a[1],b[1],c[1],d[1])
    if(lift>.003) return
    const x=(a[0]+c[0])*.5,z=(a[2]+c[2])*.5
    if(site.joint?.(x,z)||Math.abs(site.ground(x,z)-(a[1]+c[1])*.5)>.002) return
    frame.face(a,b,c,d,M.plain,color,shade)
  }
  let previous
  for(let i=0;i<line.length;i++){
    const {x,z,w}=line[i]
    const level=site.ground(x,z)
    const u=site.project(x,z-w,.00078)
    const v=site.project(x,z+w,.00102)
    const lip=site.project(x,z+w*r(1.54,2.37),.00088)
    if(i&&Math.abs(level-previous.level)<.008){
      const a=previous
      mark(a.u,u,v,a.v,soil,[.84,.73,.56,.67])
      if(r()<.52)mark(a.v,v,lip,a.lip,bank,[.43,.52,1.02,.86])
      if(r()<.22){
        const nx=x+(x>0?-1:1)*r(.007,.016)
        const nz=z-r(.007,.018)
        const b=site.project(x-.0023,u[2],.00085)
        const k=site.project(nx-.00048,nz,.00084)
        const e=site.project(nx,nz,.00083)
        mark(b,u,e,k,soil,[.61,.65,1.12,1.06])
      }
    }
    previous={u,v,lip,level}
  }
  const left=centre-start,right=start+run-centre
  const a=anchor(centre-left*r(.24,.82)),b=anchor(centre+right*r(.18,.83))
  return [anchor(centre),...(r()<.5?[a,b]:[b,a])]
}

export default function meadow(frame,seed,c,site){
  const r=rng(seedOf(seed,0)),season=c.season
  const {shade=.5,moisture=.5,density=.5,main}=site
  const dry=clamp([.75,.063,.146,.48][season]+.37*(.44-moisture)+r(-.108,.097))
  const green=choose(r,[0x6a8534,0x718e39,0x698c3d,0x888e47,0x698439])
  const pigment=dye(green,[0x806f41,0x98ab3e,0x466c2d,0xaf8c33][season],r(.17,.58))
  const vigor=clamp(.58+density*.44+.23*moisture-.14*shade,.6,1.12)
  const size=r(.108,.209)*vigor*(main ? .963:1)
  const scale=min(.20,size*[.64,1.048,1,.91][season])
  const kind=r(),tall=kind<.65-.19*shade,hawk=kind>.738
  const oxalis=kind>.79||r()<.17+.21*moisture
  const groups=joint(site,frame,r,r(.184,.357))
  for(let k=0;k<groups.length;k++){
    const branch=rng(seedOf(seed,k+127)),p=groups[k]
    const f={frame,base:p[1],site,pigment,season,dry,hawk}
    const length=scale*(k?branch(.47,.83):1)
    if(k===0){
      if(tall){
        tussock(f,p,branch,length,floor(branch(7,12)))
        if(season!==1)foxtail(f,p,branch,length)
      }else rosette(f,p,branch,length,true)
    }else if(k===1&&oxalis)sorrel(f,p,branch,length)
    else if(k===1&&tall)rosette(f,p,branch,length,false)
    else tussock(f,p,branch,length,floor(branch(3,5)))
  }
}
