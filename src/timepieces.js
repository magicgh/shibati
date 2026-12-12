// All clocks use the same civil time as the sky and the tear-off calendars.
// The dial is a small original print, cut into chords so only the round
// portion of the paper is visible behind the bevel of the case.
import { M, PI, TAU, sin, cos, sqrt, tint, rng } from './math.js'
import { jot } from './handwriting.js'

const cream=0xeadfbd
function printDial(g,w,h){
  const r=rng(36342)
  g.save()
  g.scale(w/400,h/400)
  g.translate(200,200)
  const stock=g.createRadialGradient(-28,-47,27,0,0,199)
  stock.addColorStop(0,'#f1e5c7')
  stock.addColorStop(.78,'#ebdebd')
  stock.addColorStop(.95,'#d6c69f')
  stock.addColorStop(1,'#897553')
  g.fillStyle=stock
  g.fillRect(-200,-200,400,400)
  for(let i=0;i<1150;i++){
    const a=r(0,TAU),b=199*Math.pow(r(),.24)
    g.fillStyle=i%4?'#4e361015':'#fffde547'
    g.fillRect(sin(a)*b,cos(a)*b,r(.5,2.35),r(.6,2.12))
  }
  g.fillStyle='#312d28'
  g.textAlign='center'
  g.textBaseline='middle'
  for(let i=0;i<60;i++){
    g.save()
    g.rotate(i*TAU/60)
    const major=i%5===0
    g.fillRect(major?-3.1:-1.05,-187,major?6.2:2.1,major?15:7)
    g.restore()
    if(major){
      const a=i*PI/30
      g.font='bold 43px Georgia,"Times New Roman",serif'
      g.fillText(i/5||12,145*sin(a),-145*cos(a)+1.5)
    }
  }
  // Double-diamond maker's stamp and a slightly faded transfer.
  g.strokeStyle='#91612e'
  g.lineWidth=2.25
  for(const dx of [-6,6]){
    g.beginPath()
    g.moveTo(dx-10,-93);g.lineTo(dx,-102);g.lineTo(dx+10,-93)
    g.lineTo(dx,-84);g.closePath();g.stroke()
  }
  jot(g,'双菱',-21,-80,42,18,'#62421f','pen',771,.0038)
  jot(g,'石英钟',-29,65,58,17,'#514532','pen',328,.0027)
  g.restore()
}
const dial={key:'clock/double-diamond',kind:'vector',label:'双菱',bg:cream,w:1,h:1,
  widthPx:400,heightPx:400,paint:printDial}

export function clockMount(f,radius,z=0,kind='display'){
  const props=f.w.timeProps??=[]
  props.push({kind:'clock',interior:kind,pos:f.at(0,0,z),angle:f.a,radius})
}

export function quartzClock(f,r=.224,caseColor=0x583623,kind='home'){
  const n=kind==='home'?48:28
  f.bar([0,0,.043],[0,0,.012],r*.955,M.wood,tint(caseColor,.6),n,r)
  f.bar([0,0,.012],[0,0,-.007],r,M.wood,caseColor,n,r*.988,1)
  f.bar([0,0,-.007],[0,0,-.014],r*.973,M.wood,tint(caseColor,1.29),n,r*.938,1)
  f.bar([0,0,-.014],[0,0,-.017],r*.9,M.metal,0xc9ab6a,n,r*.897,1)
  f.bar([0,0,-.017],[0,0,-.019],r*.872,M.metal,0x5f4629,n,r*.851,1)
  f.w.detail(2,()=>{
    const id=f.w.labels.push(dial)-1
    for(let j=0;j<n;j++){
      const w=2*(j+.5)/n-1,k=sqrt(1-w*w)
      f.panel(0,w*r*.852,-.01945,k*r*1.704,2*r*.852/n,M.sign,0xffffff,1,
        [id+.5-k*.497,.003+.994*j/n,k*.994,.994/n])
    }
    for(let j=0;j<8;j++){
      const a=.347+j*PI/4
      const p=f.child(sin(a)*r*.936,cos(a)*r*.936,0)
      p.bar([0,0,-.014],[0,0,-.0154],.0016,M.metal,0x9d7d4c,7,.0013,1)
    }
  })
  clockMount(f,r*.852,-.0202,kind)
}

export function handAngles(c,second=0){
  const s=Math.round(c.hour*60)*60+second
  return [(s%43200)/43200*TAU,(s%3600)/3600*TAU,(Math.floor(s)%60)/60*TAU]
}

export function ticking(f,a,angles){
  const r=a.radius
  function hand(angle,length,tail,breadth,k,z,col){
    const sn=sin(angle)*r,cs=cos(angle)*r
    const at=(t,w)=>[t*sn+w*cs,t*cs-w*sn,z]
    f.face(at(-tail,-breadth*.52),at(-tail,breadth*.52),at(.27,breadth),at(.27,-breadth),M.plain,col)
    f.face(at(.27,-breadth),at(.27,breadth),at(length,k),at(length,-k),M.plain,col)
  }
  hand(angles[0],.56,.125,.038,.009,-.0011,0x332b27)
  hand(angles[1],.835,.1,.026,.006,-.0024,0x211f1d)
  if(a.interior!=='emblem'){
    hand(angles[2],.914,.235,.009,.004,-.0033,0xac2c18)
    const u=-sin(angles[2])*r*.235,v=-cos(angles[2])*r*.235
    f.bar([u,v,-.0034],[u,v,-.004],r*.029,M.plain,0xa63019,7,r*.026,1)
  }
  f.bar([0,0,0],[0,0,-.0043],r*.045,M.metal,0x8d572c,10,r*.032,1)
}
