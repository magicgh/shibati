import { M, clamp, cos, cross, max, min, unit, sub, sin, rng, tint } from '../math.js'

const open=[.046,.77,1,.78],staying=[.75,.91,.98,.94]
const phases=[.75,.84,1,.96]
const simple=[0,.49,1],trident=[0,.417,.681,1]

// Small rooting Ficus shoots carry tough, appressed, short-stalked blades.
// Older shoots bear the larger free leaves. Only the latter catch the wind.
function scale(f,p,a,len,tone,flip){
  const x=sin(a),y=-cos(a),w=len*.291
  const pt=(t,u)=>[p[0]+len*t*x-u*w*y,p[1]+len*t*y+u*w*x,p[2]-len*(t*.17+(u<0?.095:0))]
  const L=pt(.375,-1),R=pt(.416,.842+flip*.143)
  f.face(pt(0,-.044),pt(0,.044),R,L,M.ficus,tone,[.49,.56,.84,.77],
    [.475,.083,.525,.083,.94,.45,.06,.45])
  f.face(L,R,pt(1,.042),pt(1,-.042),M.ficus,tone,[.77,.84,.94,1.06],
    [.06,.45,.94,.45,.516,.958,.484,.958])
}

// Leaf maps are sampled continuously across the folded midrib. The silhouette
// of a mature three-lobed blade is pinched AFTER its two secondary vein tips.
export function blades(f,buds,seed,season,A,H,shade){
  const glow=1.17+.071*shade
  for(let j=0;j<buds.length;j++){
    const {p,dir,t,fig,juvenile,angle,compact=false,size=1}=buds[j]
    const b=rng(seed^Math.imul(j+23,7306147))
    const maturity=b()
    if(maturity>(fig?staying[season]:open[season]))continue
    const hue=b(),sun=b(.871,1.13)*glow
    const fresh=season===1&&hue<.35
    const dried=fig?hue<.048:season===0||season===3&&hue<.284
    const leaf=dried?(fig?0x997043:0x73422b):fresh?(t>.84?0x9b7e45:0x88963f):
      fig?hue<.46?0x4d6439:hue<.72?0x65752f:0x486736:
        hue<.26?0x506629:hue>.78?0x678140:hue>.66?0x416637:0x486e3d
    // The creeper shader already adds autumn anthocyanin. Feed a muted
    // olive-to-umber base so the existing daylight response can show through.
    const russet=!fig&&season===3
    const autumn=hue<.164?0x513532:hue<.314?0x514a2d:hue<.535?0x395129:
      hue<.767?0x31653c:hue<.886?0x486238:0x437c2d
    const color=tint(russet?autumn:leaf,sun*(russet?.883:1))
    const a=angle??(dir*b(.39,2.19)+b(-.39,.39))
    const dx=sin(a),dy=-cos(a)
    if(juvenile){
      const ell=min(b(.014,.029),.83*(A-Math.abs(p[0])),.83*p[1],.83*(H-p[1]))
      if(ell>.008)scale(f,p,a,ell,color,dir)
      continue
    }
    const pet=fig?b(.007,.019):b(.023,.043)
    const base=[p[0]+dx*pet,p[1]+dy*pet,clamp(p[2]-b(.016,.036),-.055,-.029)]
    const wide=!fig&&t<.86&&b()<.75
    const span=size*(fig?b(.047,.105):b(.064,.135)*phases[season])*(1.19-t*.33)
    const boundary=min(A-Math.abs(base[0])-.042,base[1]-.013,H-.013-base[1])
    // Limit the entire wind-blown quad, including its transparent corners.
    const ell=min(span,.863*boundary)
    if(ell<(fig?.025:.033))continue
    // In the wind pass V doubles as the lever arm. A curled leaf bows most
    // at its unsupported centre, then presses back towards the masonry.
    const flex=fig?clamp(.348+ell*.81,.381,.503):clamp(.297+ell*.91,.329,.452)
    const section=v=>flex*(v===1?(fig?.039:.012):sin(v*Math.PI))
    const w=ell*(compact?b(.33,.47):fig?b(.29,.412):b(.372,.53))
    const twist=b(-.43,.43),roll=b(.15,.35),bend=b(-.099,.107),drop=b(.026,.138)
    const puff=b(.04,.17)
    const shift=clamp(.99+.28*t,.94,1.19)
    const peg=(u,k)=>[u[0]-dy*k,u[1]+dx*k,u[2]]
    const a0=fig?.00113:.00151
    f.face(peg(p,-a0),peg(p,a0),peg(base,.00094),peg(base,-.00094),
      M.bark,hue<.41?0xaa8744:0x9f683a,[.54,.82,.96,.72])
    const mark=(v,u,tear,spur)=>{
      const lobe=wide&&v===.417,cleft=wide&&v===.681
      const breadth=lobe?1.271:cleft?.698:v===1?(fig?.664:.436):v===0?.833:fig?1.046:1.142
      const side=(u*w*breadth*tear+ell*bend*v*v)
      const step=ell*(v+(lobe?spur:0))
      const depth=base[2]-ell*puff*sin(v*2.93)-v*.006+side*twist+Math.abs(side)*roll
      return [base[0]+dx*step-dy*side,base[1]+dy*step+dx*side-ell*v*v*drop,
        clamp(depth,max(-.072,-.094+section(v)*.0801),min(-.018,-.002-section(v)*.0801))]
    }
    if(compact){
      const edge=b(.79,1.019),lean=b(.79,1.08)
      const P=mark(0,-1,edge,0),Q=mark(0,1,lean,0)
      const L=mark(.49,-1,edge,0),R=mark(.49,1,lean,0)
      const S=mark(1,-1,edge,0),T=mark(1,1,lean,0)
      const P0=f.at(...P),Q0=f.at(...Q),L0=f.at(...L),R0=f.at(...R),S0=f.at(...S),T0=f.at(...T)
      const start=unit(cross(sub(L0,P0),sub(Q0,P0)))
      const middle=unit(cross(sub(S0,P0),sub(R0,L0)))
      const end=unit(cross(sub(T0,R0),sub(T0,S0)))
      f.w.emit(P0,Q0,R0,L0,M.leaf,color,[.63,.66,.94,.86],[0,0,1,section(.49)],[start,start,middle,middle])
      f.w.emit(L0,R0,T0,S0,M.leaf,color,[.86,.94,1.02,1.13],[0,section(.49),1,section(1)-section(.49)],[middle,middle,end,end])
      continue
    }
    // Keep the normals continuous at both folds. A thinner, damaged margin
    // gets a slightly warmer pigment without adding a second coplanar surface.
    const profile=wide?trident:simple
    const edge=[-1,1].map(q=>({
      q,tear:b()<(dried?.29:.103)?b(.43,.71):b(.866,1.037),spur:b(.13,.207)
    }))
    const rows=profile.map(v=>[mark(v,-1,edge[0].tear,edge[0].spur),mark(v,0,1,0),
      mark(v,1,edge[1].tear,edge[1].spur)])
    const normals=rows.map((row,i)=>{
      const p=rows[max(0,i-1)],a=rows[min(rows.length-1,i+1)]
      return row.map((_,k)=>f.dir(unit(cross(sub(a[k],p[k]),sub(row[min(k+1,2)],row[max(k-1,0)])))))
    })
    for(const {q,tear} of edge){
      const index=1+q,border=dried?.73:tear<.8?.842:.774
      const col=tear<.8?(((color>>16)+9)<<16)|(color&65535):color
      for(let k=1;k<rows.length;k++){
        const v0=profile[k-1],v=profile[k]
        const P=rows[k-1],R=rows[k],N=normals[k-1],K=normals[k]
        f.w.emit(f.at(...P[1]),f.at(...P[index]),f.at(...R[index]),f.at(...R[1]),
          fig?M.leaf:M.creeper,col,
          [(.751+v0*.282)*shift,border+v0*.186,border+v*.186,(.751+v*.282)*shift],
          [.5,section(v0),.5*q,section(v)-section(v0)],[N[1],N[index],K[index],K[1]])
      }
    }
  }
}
