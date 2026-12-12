import {M, cos, sin, TAU, clamp, mix, tint} from '../math.js'
import {crease} from './litterShade.js'
import {printFragment} from './litterPrint.js'

// A pressed piece of paper with a curled edge. A torn corner changes the
// boundary, not just its colour. Wet paper lies flatter and darkens.
export function folded(f,site,r,p,index){
  const moisture=site.moisture??.46
  const small=index===5||site.stairs
  const scale=r(.77,1)*(site.stairs?.45:small?.66:1)
  const w=r(76,104)*scale,d=r(74,111)*scale
  const wet=1-.48*moisture
  const corner=r(0,1)<.5?1:-1
  const skew=r(-.06,.048),ridge=r(.29,.7),dogear=r(.86,1.58)
  const cols=[0,.063,.189,.406,.568,.71,.895,1]
  const rows=[0,.109,.26,.47,.71,.847,.934,1]
  const fade=1-moisture*.19
  const rip=site.stairs?.167:0
  const u0=r(0,.12+rip),v0=r(0,.09+rip),u1=r(.83-rip,.99),v1=r(.84-rip,.99)
  let prev
  for(const [j,v] of rows.entries()){
    const row=[]
    for(const [i,u] of cols.entries()){
      const t=corner>0?u:1-u
      const tuck=Math.max(0,(v-.636)*1.93+.86*t-.82)
      const flap=Math.max(0,(.18-u)*4.33+.59*v-.51)
      const tear=Math.max(0,(.29-t)*3.7+(1-v)*1.1-1.4)
      const gutter=Math.max(0,1-Math.abs(u+.34*v-ridge)*8)
      const fiber=Math.max(0,1-Math.abs(v-.36*u-.63)*8)
      const fray=(i===0||i===7||j===0||j===7)?r(-.049,.027):r(-.015,.016)
      const x=w*(u-.5+skew*(v-.4)+fray-.28*corner*tuck*tuck+.08*flap)
      const z=d*(v-.5+fray*.69+(.27+rip)*tear-.37*tuck*tuck-.028*flap)
      const h=.69+wet*scale*(35*dogear*tuck*tuck+8.4*flap+gutter*7.26+fiber*5.8+r(0,.82))
      const shade=clamp(fade*(.985+r(-.066,.096)-.31*gutter+.02*fiber-.21*flap),.44,.995)
      row.push({q:p(x,z,h),shade})
      if(!j||!i)continue
      const cell=[prev[i-1],prev[i],row[i],row[i-1]]
      printFragment(f,site,index,cell.map(k=>k.q),cell.map(k=>k.shade),
        mix(u0,u1,cols[i-1]),mix(v0,v1,rows[j-1]),mix(u0,u1,u),mix(v0,v1,v))
    }
    // A narrow, unprinted cut edge curls with the fibres of the sheet.
    if(j&&!site.stairs){
      const i=corner>0?7:0
      const a=prev[i].q,b=row[i].q
      const back=([x,y,z])=>[x,y-.00041,z]
      f.face(a,b,back(b),back(a),M.cloth,small?0x815c37:0x806c4d,.68)
    }
    prev=row
  }
}

// An empty soft cigarette packet. The sides have been stepped on. Paper
// collapses over two creases and a tongue of foil protrudes at the opening.
export function packet(f,site,r,p){
  const spread=r(.85,1.07),shift=r(-5,5),top=r(10,17),roll=r(-1.8,1.75)
  crease(f,p,shift*.5,2,34*spread,46)
  const columns=[0,.13,.37,.56,.89,1]
  const rows=[0,.14,.42,.59,.92,1]
  const pages=[]
  for(const [j,v] of rows.entries()){
    const row=[]
    for(const [i,u] of columns.entries()){
      const pinch=Math.max(0,1-Math.abs(.57-v+.29*(u-.5))*4.7)
      const x=(u-.5)*(55*spread-10*pinch)+shift*v+r(-1.9,1.9)
      const z=(v-.5)*81+r(-1.7,1.7)+roll*u
      const light=.90-.35*pinch+r(-.14,.09)
      const edge=i===0||i===5
      const h=(top*(1-.65*pinch)*(edge?.73:1)+r(-1.4,1.34))*(j===0?.81:1)
      row.push({a:p(x,z,h),b:p(x*.989,z,.62),light})
      if(!j||!i)continue
      const prev=pages[j-1],q=[prev[i-1],prev[i],row[i],row[i-1]]
      printFragment(f,site,2,q.map(k=>k.a),q.map(k=>k.light),columns[i-1],rows[j-1],u,v)
    }
    pages.push(row)
  }
  for(const [j,page] of pages.entries()){
    if(j)for(const i of [0,5]){
      const near=pages[j-1][i],far=page[i]
      f.face(near.b,far.b,far.a,near.a,M.cloth,j===4?0xcdaa62:0x742319,[.56,.64,.93,.8])
    }
  }
  for(let i=1;i<6;i++){
    const lo=pages[0][i-1],hi=pages[0][i]
    f.face(lo.b,hi.b,hi.a,lo.a,M.cloth,i===4?0x722216:0x8b3026,[.41,.53,.98,.86])
    const a=pages[5][i-1],b=pages[5][i]
    f.face(a.b,b.b,b.a,a.a,M.cloth,0x483428,[.56,.57,.28,.24])
  }
  let last
  for(const [i,x] of [-18,-13,-6,3,5,11,19].entries()){
    const z=r(47,55)-(i===4?8:0)
    const edge=[p(x+shift,38,top*.53),p(x+shift,43,r(5,12)),p(x+shift,z,r(.74,6))]
    if(last)for(let j=0;j<2;j++){
      f.face(last[j],edge[j],edge[j+1],last[j+1],M.metal,j?0xc6b798:0xaba68d,r(.64,1.09))
    }
    last=edge
  }
}

// Crumpled vest carrier. Narrow ridges run from the knot to the compressed
// bottom fold. Two twisted handles fold back over the gathered neck.
export function carrier(f,r,p){
  const base=[0xb8ae96,0xad7671,0x625757,0x899894,0xaa6358,0x87745f][Math.floor(r(0,6))]
  const palette=tint(base,r(.84,1.1)),wrinkle=r(0,TAU)
  const scale=r(.86,1.06),rise=r(.73,1.04),swing=r(-10,8)
  const body=[[-83,25,5,-11],[-79,37,11,-9],[-68,43,19,-5],[-50,49,26,1],
    [-28,52,29,3],[-13,48,33,3],[7,41,27,1],[26,33,23,-4],[36,20,20,-2],[43,10,18,0]]
  let last
  // Spend the extra folds on the exposed film. The compressed underside
  // has just one bottom seam, with the handles swept out of its direction.
  const angles=[-1.571,-.56,.04,.43,.66,.89,1.18,1.48,1.69,2.09,2.51,2.83,3.17,3.72]
  const n=angles.length
  crease(f,p,-24*scale,-4,68*scale,39*scale)
  for(const [j,[x,w,h,z]] of body.entries()){
    const row=[]
    for(let i=0;i<n;i++){
      const a=angles[i]+.081*sin(i*3.5+j*1.07+wrinkle)
      const pinch=sin(wrinkle+2.83*i+j*.61)
      const dent=i%2===0?.78+.23*sin(j*1.34+i+wrinkle):.54+.18*cos(j*1.91+i)
      const u=x+r(-2.6,2.8)+cos(i*.83+j)*Math.min(w*.085,3.6)
      const v=z+w*cos(a)*(.96+pinch*.12)+2.31*sin(i*.41+j+wrinkle)
      const y=.41+h*(sin(a)+1)*.5*rise*(1+.19*pinch)*dent
      row.push({q:p(u*scale,v*scale,y),l:r(.76,1.01)+.11*pinch+.11*sin(a)+(dent-.62)*.33})
    }
    if(last)for(let i=0;i<n;i++){
      const k=(i+1)%n,q=[last[i],row[i],row[k],last[k]]
      // The dull sides bear fine chalky ridges on the sharpest folds.
      const film=(i+j)%5===0?M.plain:M.cloth
      f.face(...q.map(t=>t.q),film,palette,q.map(t=>t.l))
      if(i===4||i===6||i===8){
        const [a,b,c]=q.map(t=>t.q)
        const width=.038+.064*(.5+.5*cos(wrinkle+i*1.21+j*.65))
        const narrow=(edge,t)=>edge.map((v,k)=>mix(v,c[k],t)+(k===1?.000138:0))
        // A crease follows the raised seam all the way to the neck. Vary
        // reflection with the folded film, with no repeating dash pattern.
        const glint=t=>1+.17*sin(t*1.2+i+wrinkle)
        const l0=last[i].l*glint(j-1),l1=row[i].l*glint(j)
        f.face(narrow(a,0),narrow(b,0),narrow(b,width),narrow(a,width*.45),
          M.cloth,tint(palette,1.19),[l0,l1,l1*.91,l0*.92])
      }
    }
    if(!j||j===body.length-1){
      const middle=p(x*scale,z*scale,.6+h*.4*rise)
      for(let i=0;i<n;i++)f.face(middle,row[i].q,row[(i+1)%n].q,row[(i+1)%n].q,M.cloth,palette,.8)
    }
    last=row
  }
  const start=43*scale
  for(const side of [-1,1]){
    const arc=side<0?.76:1.12,phase=r(0,2)
    let old
    for(let i=0;i<=10;i++){
      const a=TAU*i/10
      const x=start+arc*(1-cos(a))*20
      const z=side*(sin(a)*14+8*(1-cos(a)))+swing*(1-cos(a))*.35
      const y=12*rise+Math.max(0,sin(a+.29)*(side>0?20:10))+cos(a)*2
      const half=4.6+2.9*sin(a*2+phase)
      const strip=[p(x-cos(a)*half,z-sin(a)*half,y),p(x+cos(a)*half,z+sin(a)*half,y+5.46*sin(a+phase))]
      if(old)f.face(old[0],old[1],strip[1],strip[0],M.cloth,tint(palette,r(.84,1.18)),[.7,1.1,1,.92])
      old=strip
    }
  }
  let prev
  for(let j=0;j<=7;j++){
    const a=TAU*j/7
    const band=[p(start-4,12*cos(a),11+9*sin(a)),p(start+5,10*cos(a)+1,11+8*sin(a))]
    if(prev)f.face(prev[0],prev[1],band[1],band[0],M.plain,tint(palette,1.13),r(.71,1.06))
    prev=band
  }
}
