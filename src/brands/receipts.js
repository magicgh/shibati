import { M, rng } from '../math.js'
import { biro } from '../provisionHand.js'
import { card, skin } from './print.js'

// Four scraps: incoming goods, restock list, returned empties and a pickup.
// The order corresponds to the pantry, household cabinet and poster rail.
const w=152,h=220,blue='#18345f',red='#992b1e',pencil='#35312a'
const corner=[.445,.55,.512,.464]
const paper=['#e2d9b6','#e6dda8','#d0be95','#e0dcca']
const sheet=card('prices/notes','副食品店随手记',2*w,2*h,ctx=>{
  for(let i=0;i<4;i++){
    ctx.save()
    ctx.translate(i%2*w,(i>>1)*h)
    ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
    drawNote(ctx,i)
    ctx.restore()
  }
})

function drawNote(c,i){
  const r=rng(243+i*261)
  const rule=(x,y,x2,y2,ink,t=1)=>{
    c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2)
    c.strokeStyle=ink;c.lineWidth=t;c.stroke()
  }
  const pen=(str,x,y,W,H,ink=blue,slope=r(-.06,.016))=>{
    c.save()
    c.translate(x,y);c.rotate(slope)
    biro(c,str,0,0,W,H,ink,r(17,89435)|0)
    c.restore()
  }
  c.fillStyle=paper[i];c.fillRect(0,0,w,h)
  c.lineCap='round'
  // The bundled handwriting has no 袋 or 支. Keep those two counters in
  // the same pen by drawing the compact forms with individual strokes.
  function counter(x,y,bag){
    c.save()
    c.translate(x,y)
    c.transform(.9,.021,-.064,.97,1,1)
    const paths=bag?[
      'M6 1Q4 5 1 7M4 5L4 10','M6 6L17 3M10 1Q12 8 18 9L18 6M14 1L15 2',
      'M9 8L11 10M2 12L18 10','M10 11Q7 15 1 16M7 14L6 19L11 16',
      'M11 12Q15 17 19 18M17 12L14 14'
    ]:[
      'M1 6Q10 4 18 4M11 1Q10 4 9 10',
      'M4 11Q10 9 15 9Q10 17 1 19','M5 12Q12 17 19 18'
    ]
    c.strokeStyle=blue
    for(const d of paths){c.lineWidth=r(1.2,1.72);c.stroke(new Path2D(d))}
    c.restore()
  }
  if(i===0){
    for(let j=0;j<6;j++)rule(8,56+j*29,144,56+j*29,'#84432985',.84)
    rule(87,56,86,200,'#a8655580')
    pen('今早到货',22,22,108,27,red)
    pen('面包',23,62,45,21);pen('8个',96,61,32,22)
    pen('胡豆',20,91,47,22);pen('6',96,91,13,22);counter(112,90,true)
    pen('桃片',26,122,46,20);pen('4盒',94,119,39,22)
    pen('已付',80,158,54,25,red,-.14)
    rule(79,187,135,176,red,1.4);rule(90,188,130,180,red)
    rule(28,171,41,181,blue,1.8);rule(41,181,57,155,blue,2.1)
  }else if(i===1){
    for(let j=0;j<16;j++)rule(14,14+j*13,141,13+j*13,'#4d758548',.8)
    rule(18,9,18,210,'#b95b4a82')
    pen('要补',46,22,55,30,blue,.043)
    rule(43,57,108,53,blue,1.5)
    pen('肥皂',26,68,42,22);pen('6块',89,67,36,22)
    pen('牙膏',24,97,44,23);pen('4',88,99,13,20);counter(105,97,false)
    pen('毛巾',23,126,45,22);pen('3条',86,124,35,22)
    pen('灯泡',24,156,41,24);pen('2个',88,154,39,23)
    rule(114,190,131,187,blue);rule(100,193,132,190,blue)
  }else if(i===2){
    pen('空瓶记数',23,27,107,28,pencil)
    rule(18,59,128,55,pencil,1.6)
    pen('汽水',12,78,41,22)
    pen('豆奶',11,114,42,22)
    // Count strokes, not digits: two full 正 + 1, one full 正 + 3.
    const tally=(x,y,count)=>{
      for(const [a,b,d,e] of [[1,2,22,1],[12,2,12,23],[12,12,21,10],[4,9,5,24],[0,24,23,22]].slice(0,count)){
        rule(x+r(-1,1)+a,y+r(-1,1)+b,x+d+r(-1,1),y+e+r(-1,1),blue,r(1.65,2.1))
      }
    }
    tally(60,73,5);tally(87,75,5);tally(116,76,1)
    tally(59,110,5);tally(89,108,3)
    rule(15,151,138,146,red)
    pen('退回',21,163,45,23,red);pen('19只',76,158,53,26,red)
  }else{
    for(let j=0;j<7;j++)rule(0,31+j*26,152,30+j*26,'#4675815e',.85)
    pen('张婆婆',16,29,84,28,pencil)
    pen('天友',33,77,46,23);pen('2盒',90,74,37,24)
    pen('面包',29,111,45,23);pen('1个',90,106,35,24)
    pen('明早来取',20,161,107,26,red,-.075)
    rule(21,191,123,183,red,1.8)
    rule(32,192,98,187,red)
  }

  // Old pin bloom, creased paper and dirt on the torn edge.
  const x=w*corner[i]
  const stain=c.createRadialGradient(x,16,1,x,16,[9,7,13,6][i])
  stain.addColorStop(0,'#522611e8');stain.addColorStop(.49,'#993b1f48')
  stain.addColorStop(1,'#7d370000')
  c.fillStyle=stain;c.fillRect(x-14,2,28,28)
  const fold=c.createLinearGradient(0,0,w,8)
  const k=r(.36,.68)
  for(const [t,col] of [[0,'#713f1b74'],[.09,'#8a4b2318'],[k-.021,'#98550d00'],
    [k,'#74441632'],[k+.012,'#fffce077'],[k+.073,'#fdf9d500'],[.95,'#a679361c'],[1,'#6335145f']])fold.addColorStop(t,col)
  c.fillStyle=fold;c.fillRect(0,0,w,h)
  for(let j=0;j<490;j++){
    c.fillStyle=j%2?'#74451926':'#fffdda58'
    c.fillRect(r(0,w),r(0,h),r(.13,1.8),r(.26,1.22))
  }
  for(let j=0;j<[19,33,55,11][i];j++){
    c.fillStyle='#6537174a'
    c.fillRect(r(4,148),r(210,218),r(.4,2),r(1,4))
  }
}

// Replaces the four existing receipt anchors. Set their actual backing
// planes from the front of the two wooden mullions and the poster rail.
export function receipt(f,x,y,z,width,height){
  const i=x<0?0:x<.2?1:y<1.6?2:3
  f.w.detail(2,()=>{
    // Old anchors included empty space ahead of the timber. Retain the
    // supplied local coordinates but cancel that gap for each fixture.
    const surface=z+[.016,.024,.003,.003][i]
    const a=f.child(x,y,surface-.00069)
    if(i===2){
      // The old poster stops short of the two slips. A narrow piece of
      // timber beside it catches both thumbtacks and reaches the plaster.
      f.box(.342,1.625,.012,.205,.639,.05,M.wood,0x825839)
      f.box(.342,1.945,-.001,.206,.003,.024,M.wood,0x9f7046)
      for(const s of [-1,1]){
        const t=1.625+s*.293
        f.bar([.343,t,-.012],[.343,t,-.014],.0039,M.metal,0x593627,7,.004,1)
        f.panel(.343,t,-.0143,.004,.0009,M.metal,0x362319)
      }
    }
    const slope=[.029,-.041,-.015,.055][i],lift=[.005,.014,.011,.007][i]
    const cornerLeft=i===0||i===3
    const edge=cornerLeft?.19:.815
    function point(u,v){
      if(i===0&&u===0&&v===0){
        // Lay the creased edge on the diagonal instead of leaving a second,
        // flat copy of the corner visible under its folded backside.
        const p=point(0,.153),q=point(edge,0)
        return [(p[0]+q[0])/2-.00071,(p[1]+q[1])/2-.00064,(p[2]+q[2])/2-.0006]
      }
      const k=Math.max(0,1-v/.153)
      const bend=k*Math.max(0,1-(cornerLeft?u:1-u)/.19)
      const dx=(u-.5)*width
      return [
        dx+(v-.5)*height*slope*.54+bend*(cornerLeft?.004:-.003),
        (v-.5)*height-dx*slope+.008*bend+.0014*k*Math.sin(13*u+i),
        -.00012*Math.abs(2*u-1)-k*.0011-bend*lift
      ]
    }
    const xs=i===2?[0,.22,.48,.67,edge,1]:[0,edge,1],ys=[0,.153,1]
    const edgeLight=u=>.916-.197*Math.max(0,1-(cornerLeft?u:1-u)/.19)
    const middleLight=u=>.939+.032*u
    for(let j=0;j<xs.length-1;j++)for(let k=0;k<2;k++){
      const l=xs[j],r=xs[j+1],b=ys[k],t=ys[k+1]
      const a0=middleLight(l),a1=middleLight(r)
      skin(a,sheet,[point(l,b),point(r,b),point(r,t),point(l,t)],
        k?[a0,a1,.94+.02*r,.94+.02*l]:[edgeLight(l),edgeLight(r),a1,a0],
        ((i%2)*w+4+l*(w-9))/(2*w-1),
        ((1-(i>>1))*h+4+b*(h-9))/(2*h-1),
        (r-l)*(w-9)/(2*w-1),(t-b)*(h-9)/(2*h-1))
      if(!k){
        const p=point(l,0),q=point(r,0)
        const back=e=>[e[0],e[1]-.00045,e[2]+.00038]
        a.face(back(p),back(q),q,p,M.cloth,0x92704a)
      }
    }
    if(i===0){
      const p=(u,v,dz)=>{
        const [s,t,z]=point(u,v)
        return [s,t,z-dz]
      }
      a.face(p(.19,0,.00033),p(.213,.109,.0047),p(.18,.139,.0052),
        p(0,.153,.00031),M.cloth,0xd3bb8a,[.78,.99,.94,.72])
      a.face(p(.19,0,.00032),p(.213,.109,.0047),p(.209,.111,.00476),
        p(.187,.004,.00047),M.cloth,0x9c8056)
    }
    const [u,v]=point(corner[i],.943)
    a.bar([u,v,.0026],[u,v,-.0012],.0011,M.metal,0x56372b,6)
    a.bar([u,v,-.00025],[u,v,-.00175],.0038,M.metal,i%2?0x825131:0x94512c,9,.0033,1)
    a.bar([u-.00034,v+.00015,-.00168],[u-.00034,v+.00015,-.00208],.00237,M.metal,0x926f48,7,.00186,1)
    a.panel(u-.00055,v+.00066,-.00214,.00191,.00056,M.glass,0xd0bc84)
  })
}
