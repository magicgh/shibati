import { M, PI, TAU, cos, cross, max, min, mix, sin, smooth, sub, tint, unit } from '../math.js'
import { peg, hanger } from './hardware.js'

const steps=n=>Array.from({length:n+1},(_,i)=>i/n)
const sides=[-1,1]
const abs=Math.abs

// A cloth point carries a fourth value, the amount of free fabric between
// it and the line. Store it in the same UV used by the shadow pass. Vertices
// on matching seams use identical positions and wind weights.
function fabric(g,columns,rows,shape,color,loop=false){
  const us=Array.isArray(columns)?columns:steps(columns),n=us.length-1
  const grid=rows.map(t=>us.map(u=>{
    const [x,y,z,weight]=shape(u,t)
    return {p:g.at(x,y,z),u,v:1-weight}
  }))
  for(const [j,row] of grid.entries())for(const [i,a] of row.entries()){
    const b=grid[max(j-1,0)][i],c=grid[min(j+1,rows.length-1)][i]
    const l=row[i-1]||row[loop?n-1:0],r=row[i+1]||row[loop?1:n]
    a.normal=unit(cross(sub(b.p,c.p),sub(r.p,l.p)))
  }
  for(let j=1;j<grid.length;j++){
    for(let i=0;i<n;i++){
      const a=grid[j][i],b=grid[j][i+1],c=grid[j-1][i+1],d=grid[j-1][i]
      const dye=typeof color==='number'?color:color((a.u+b.u)*.5,(rows[j]+rows[j-1])*.5,i,j)
      g.w.emit(a.p,b.p,c.p,d.p,M.laundry,dye,1,[a.u,a.v,b.u,b.v,c.u,c.v,d.u,d.v],
        [a.normal,b.normal,c.normal,d.normal])
    }
  }
}

function tube(g,n,rows,shape,dye){
  fabric(g,n,rows,(u,t)=>shape(-cos(TAU*u),-sin(TAU*u),t),dye,true)
}

export function linen(g,piece,line,radius){
  const {width:w,length:h,color,trim,phase,pattern,kind,travel}=piece
  const broad=kind==='sheet',plaid=broad&&pattern===1
  const front=plaid?[0,.026,.067,.1,.183,.22,.301,.34,.427,.46,.55,.58,.67,.7,.786,.821,.918,.963,1]:
    [0,.027,.065,.196,.44,.66,.81,.829,.862,.902,.934,.977,1]
  const gap=radius+.003
  for(const s of sides){
    const n=s<0?broad?24:13:broad?13:7
    const rows=s<0?front:[0,.028,.065,.209,.53,.861,.984,1]
    const length=h*(s<0?1:.67+.16*sin(phase))
    const pigment=(u,t,i,j)=>{
      if(t>.976||t<.027)return tint(color,.842)
      if(s>0)return tint(color,.9)
      if(plaid){
        const weft=(j%2===1),warp=(i%3===0)
        if(weft&&warp)return trim
        if(weft||warp)return tint(color,.748)
      }else{
        if(t>.81&&t<.829||t>.862&&t<.902)return trim
        if(t>.902&&t<.934)return tint(trim,1.15+.09*cos(173*u))
        if(pattern===2&&i%6===1)return tint(color,.868)
      }
      return tint(color,1+.033*cos(u*52+phase))
    }
    fabric(g,n,rows,(u,t)=>{
      const turn=min(1,t/.065)*PI*.5
      const free=max(0,(t-.065)/.935)
      const a=u*TAU*(broad?3.43:2.17)+phase+.54*sin(8*u+phase+.37*t)
      const wave=sin(a+t*.86)+.286*sin(2.13*a-1.7*t)+.16*cos(5.6*a+2*t)
      const q=(u-.5)*w
      const crease=sin((abs(u-.5)-.435)*43+free*2.7)*smooth(.49,.18,free)*smooth(0,.21,free)
      const x=q*(1-.038*free)+.017*free*sin(phase+6*u)+.006*crease
      const y=line(q)+gap*cos(turn)-length*free+free*(.01*wave+.071*(u-.5)*sin(phase)+.008*cos(11*u+phase))
      const z=s*(gap*sin(turn)+free*.031)+.028*wave*smooth(0,.4,free)+.035*sin(4*free)*free+.014*crease
      return [x,y,z,free*travel]
    },pigment)
  }
  for(const s of sides){
    const x=s*w*(.435+.019*sin(phase+s))
    peg(g,x,line(x),gap,pattern===2?0x6b9993:0xaa8260)
  }
}

export function trousers(g,piece,line,radius){
  const {width:w,length:h,color,phase,kind,travel,trim}=piece
  const short=kind==='shorts',split=short?.424:.252
  const frontRise=.012*sin(phase)
  const weight=t=>travel*max(0,t-.035)
  // Pinch the common waistband tube into the two leg loops. Double-angle
  // terms produce exactly the same 12 vertices on either side of the seam.
  tube(g,24,[0,.032,.048,split*.53,split*.77,split],(q,d,t)=>{
    const u=smooth(split*.64,split,t)
    const k=mix(q,q*abs(q),u)
    const x=k*w*(.472+.027*sin(t*PI/split))
    const y=line(x)-t*h+frontRise*(1-k*k)*smooth(.02,.15,t)
    const z=mix(d*(.033+.015*sin(t*PI/split)),2*d*abs(q)*.031,u)
      +.008*sin(11*q+phase)*sin(PI*t/split)
    return [x,y,z,weight(t)]
  },(u,t)=>{
    if(t<.032)return tint(color,.694)
    if(t<.048||t<split*.53&&abs(u-.25)<.027)return tint(color,1.23)
    return color
  })
  for(const s of sides){
    const rows=short?[split,split+.05,.71,.904,.949,1]:[split,split+.05,.407,.555,.697,.87,.949,.977,1]
    const bend=.026*sin(phase+s)
    tube(g,12,rows,(q,d,t)=>{
      const u=smooth(split,1,t)
      const k=mix(.236,short?.228:.169+.024*sin(phase),u)
      const x=w*(s*.236+q*k)+s*.018*u+bend*u
      const y=line(x)-t*h+(frontRise*(1-(.5*(s+q))**2))*(1-u)+.012*u*(s+d)
      const z=.031*d+u*(.015*sin(5*q+phase+2.36*t)+.027*sin(phase+4*t+s*.25)
        +.012*sin(28*t+phase+q+2*s)*sin(PI*t))
      return [x,y,z,weight(t)]
    },(u,t,i)=>{
      if(t>.977||short&&t>.95)return tint(color,.72)
      if(t>.949)return tint(color,1.26)
      if((s<0?i===0:i===5)&&piece.pattern===2)return trim
      return tint(color,1+.074*sin(phase+15*u))
    })
    const x=s*w*.393
    peg(g,x,line(x),max(.021,radius),s<0?0x9d5942:0x648991)
  }
}

export function skirt(g,piece,line,radius){
  const {width:w,length:h,color,phase,trim,travel}=piece
  tube(g,28,[0,.035,.069,.17,.39,.62,.83,.888,.952,.985,1],(q,d,t)=>{
    const flare=smooth(.063,1,t),u=Math.atan2(d,q)
    const x=q*w*(.303+.19*flare)+.011*flare*sin(4*t+phase)
    const y=line(x)-t*h+.014*t*sin(6*u+phase)+.017*t*q
    const z=d*(.032+.057*flare)+.028*sin(u*8+phase+.23*t)*smooth(.05,.47,t)
    return [x,y,z,travel*max(0,t-.04)]
  },(u,t,i)=>{
    if(t<.035||t>.985)return tint(color,.71)
    if(t>.83&&t<.89||t>.95)return trim
    return tint(color,1+.061*cos(i*2.22))
  })
  for(const s of sides){
    const x=s*w*.224
    peg(g,x,line(x),max(.023,radius),0xa27347)
  }
}

// Match the body and sleeve with a common vertical armhole. The two halves
// of the shirt meet at a pinched edge, leaving real collar and cuff openings.
export function shirt(g,piece,line,radius){
  const {kind,length:h,color,phase,trim,travel,pattern}=piece
  const vest=kind==='vest',jacket=kind==='jacket',formal=kind==='shirt'
  const long=formal||jacket
  const width=vest?.167:long?.219:.201
  const yoke=g.child(0,line(0),0)
  hanger(yoke,radius,width*.94)
  const rows=[0,.028,.102,.192,.302,.342,.403,.452,.646,.812,.952,1]
  const cols=long?[0,.086,.172,.269,.335,.401,.472,.488,.512,.528,.599,.665,.731,.828,.914,1]:steps(13)
  function patternAt(q,t,s) {
    const edge=abs(q)
    const opening=vest?.54:formal?.37:.342
    const collar=1-smooth(0,opening,edge)
    const drop=.153+.032*edge**1.8+collar*(s<0?(vest?.165:formal?.096:.074):.026)
    const neck=vest?.043*(1-smooth(.01,.258,t))*(1-edge*edge):0
    const under=vest?.038*sin(PI*min(1,t/.307)):0
    const fold=.012*sin(5*q+phase+.73*t)+.006*cos(12*q-2*t+phase)
      +.006*sin(18*t+7*edge+phase)*sin(PI*t)
    const x=q*(width+.028*smooth(0,.302,t)-.008*t-under+neck)+.014*t*sin(4*t+phase)
    const y=-mix(drop,h+.149,t)+.009*t*sin(5*q+phase)
    const taper=Math.sqrt(max(0,1-q*q))
    const body=taper*((.024+.017*sin(PI*t))*(collar+(1-collar)*smooth(0,.19,t))+.006*t)
    const z=s*body+fold*t+.024*sin(t*4.1)*t+.009*sin(t*12-2*q)*t
    return [x,y,z,travel*t]
  }
  for(const s of sides){
    fabric(yoke,cols,rows,(u,t)=>patternAt((1-2*u)*s,t,s),(u,t)=>{
      const edge=abs(1-2*u)
      if(t<.028&&edge<(vest?.64:.36)||t>.952)return trim
      if(vest&&t<.302&&edge>.84)return trim
      if(long&&s<0&&edge<.025)return jacket?0x414140:tint(color,.802)
      if(long&&s<0&&edge<.064)return tint(color,1.09)
      if(!long&&pattern!==0&&t>.302&&t<.342)return trim
      if(!long&&pattern===1&&t>.403&&t<.452)return tint(trim,.94)
      if(formal&&pattern===2&&edge>.46&&edge<.64)return tint(color,.849)
      return color
    })
    if(vest)continue
    // Each half sleeve shares its first column, including wind weights,
    // with the corresponding armhole. Position the cuff below the elbow.
    for(const arm of sides){
      const uCols=long?[0,.22,.41,.53,.69,.842,.915,1]:[0,.259,.681,.86,1]
      const sleeveRows=[0,.028,.102,.192,.302]
      fabric(yoke,uCols,sleeveRows,(u,t)=>{
        const v=t/.302
        const [a,b,d,weight]=patternAt(arm,t,s)
        const limb=long?1-(1-u)**2:u
        const cuffX=long?.381-.107*v:.352-.07*v
        const cuffY=long?.641+.027*v:.29+.153*v
        const angle=.013*sin(phase+arm*.8)
        const x=mix(a,arm*cuffX,limb)
        const y=mix(b,-cuffY+angle,u)-.026*sin(PI*u)
        const z=d*(1-u)+s*.032*sin(PI*v)*smooth(0,.39,u)+.027*sin(phase+arm+u*5)*u
        return [x,y,z,mix(weight,travel*(long?.738:.37),u)]
      },(u,t)=>{
        if(u>(long?.915:.86)||jacket&&t<.028)return trim
        if(jacket&&t<.102)return 0xc6c8b2
        return color
      })
    }
  }
  if(!long)return
  yoke.w.detail(2,()=>{
    // Front appliqués share seam coordinates with the garment. The small
    // offset is just the fabric thickness, not a detached flat rectangle.
    const patch=(qs,ts,shade,offset=.0024)=>fabric(yoke,qs,ts,(q,t)=>{
      const [x,y,z,weight]=patternAt(q,t,-1)
      return [x,y,z-offset,weight]
    },shade)
    if(formal){
      patch([.198,.33,.462],[.192,.302,.342],tint(color,.926),.003)
      patch([.198,.33,.462],[.192,.204],tint(color,.761),.004)
      for(const t of [.102,.302,.452,.646,.812]){
        const [x,y,z,w]=patternAt(0,t,-1)
        const a=.0055,b=.0038
        // Six-sided translucent shell button over the front placket.
        const p=(i,j)=>[x+i*a,y+j*a,z-b]
        const uv=[.45,1-w,.016,0]
        yoke.face(p(-1,0),p(-.49,-.9),p(.49,-.9),p(1,0),M.laundry,0x998670,.91,uv)
        yoke.face(p(-1,0),p(1,0),p(.49,.9),p(-.49,.9),M.laundry,0xe0d4bd,1,uv)
      }
    }else{
      patch([-.018,.018],[.102,.151],0xbda277,.0055)
      patch([-.041,.041],[.085,.107],0x806b4f,.006)
    }
    for(const s of sides){
      const p=(x,t,d)=>{const [u,v,z]=patternAt(x*s,t,-1);return [u,v,z-d]}
      if(formal){
        const q=[p(.02,0,.003),p(.27,0,.012),p(.56,.032,.009),p(.333,.155,.011)]
        yoke.face(...q,M.laundry,tint(color,1.08),1,[.5,1,.54,1,.62,1-.032*travel,.55,1-.155*travel])
      }else {
        yoke.face(p(.198,.732,.005),p(.218,.761,.005),p(.731,.59,.005),p(.714,.56,.005),
          M.laundry,tint(color,.714),1,[.3,1-.732*travel,.32,1-.761*travel,.4,1-.59*travel,.38,1-.56*travel])
      }
    }
  })
}

export function socks(g,piece,line,radius){
  for(const s of sides){
    const x=.087*s
    const twist=sin(piece.phase+s*1.78)
    tube(g,8,[0,.081,.131,.18,.392,.484,.561,.643,.738,.861,.928,.981,1],(q,d,t)=>{
      const heel=smooth(.414,.692,t),toe=smooth(.858,1,t)
      const width=.033+.011*heel-.041*toe+.004*sin(12*t)*(1-toe)
      return [x+(.064+.013*twist)*heel*t+q*width+.006*twist*sin(7*t),
        line(x)-(piece.length+.007*twist)*t-.022*q*heel*(1-toe)+.007*heel*twist,
        (.012-.0117*toe)*d+.013*sin(6*t+s)*t+.018*heel*twist,t*.184]
    },(u,t)=>t>.081&&t<.131||t>.878||(u<.14||u>.86)&&t>.442&&t<.63?piece.trim:piece.color)
    peg(g,x,line(x),max(.013,radius),s<0?0xac674b:0xb59963)
  }
}
