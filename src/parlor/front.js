import { M, PI, sin, cos, rng } from '../math.js'
import { addCard, cardUV } from '../inkAtlas.js'
import { art, line, wear } from './ink.js'
import { faceArt } from './faces.js'

function storeName(c,w,h){
  // Brushed dark green paint on an old board, with a lifted lower edge.
  const r=rng(7621)
  c.fillStyle='#295044';c.fillRect(0,0,w,h)
  c.lineWidth=1.7;c.strokeStyle='#bfa565'
  c.strokeRect(8,7,w-16,h-14)
  for(let i=0;i<3;i++){
    c.save()
    c.translate(57+37*i,86+8*Math.abs(i-1))
    c.rotate((i-1)*.26)
    c.fillStyle='#142c25';c.beginPath();c.roundRect(-35,-48,78,104,6);c.fill()
    c.fillStyle='#799576';c.beginPath();c.roundRect(-36,-49,74,99,5);c.fill()
    c.fillStyle='#dfd5ac';c.beginPath();c.roundRect(-37,-50,71,95,5);c.fill()
    c.translate(-32,-46);c.scale(.604,.611)
    faceArt(c,[9,22,5][i])
    c.restore()
  }
  line(c,'街坊麻将',204,24,538,126,'#18281d','paint',8507,.037)
  line(c,'街坊麻将',202,21,538,126,'#e6d3a5','paint',8507,.037)
  // Slight halo at the edges of the old scarlet vertical stamp.
  c.fillStyle='#a43624';c.fillRect(771,24,50,116)
  line(c,'机',774,34,44,44,'#e6d499','brush',211,.011)
  line(c,'麻',774,82,44,44,'#e6d499','brush',219,.011)
  for(let i=0;i<64;i++){
    const x=r(15,w-18),y=i%4?r(h-19,h):r(0,16)
    c.fillStyle=i%3?'#81572c9a':'#b19d708f'
    c.fillRect(x,y,r(2,20),r(1,3))
    if(i%7===0)c.fillRect(x,y,r(1,4),r(5,21))
  }
  wear(c,w,h,4611,true)
}

function screw(f,x,y,z,r,t){
  f.bar([x,y,z+.002],[x,y,z-.003],r,M.metal,0x937758,8,r*.93,1)
  f.bar([x-r*.67*cos(t),y-r*.67*sin(t),z-.003],[x+r*.67*cos(t),y+r*.67*sin(t),z-.003],r*.1,M.plain,0x392515,4)
}

function shutters(f,a){
  for(let i of [-1,1]){
    // Slide bolts and ornamented ends on the stacked wooden doors.
    const p=f.child(i*(a-.244),0,-.145)
    for(let y of [.298,1.4,1.96]){
      for(let j=-1;j<=1;j++){
        p.box(j*.054,y,-.006,.046,.047,.009,M.metal,0x72553a)
        screw(p,j*.054,y,-.011,.0054,y*33+j)
      }
    }
    {
      const z=-.018
      const g=f.child(i*(a-.324),0,z,i*PI/2)
      for(let h of [.241,1.82]){
        g.box(0,h,0,.115,.071,.009,M.metal,0x574938)
        g.bar([.004,h-.045,-.009],[.004,h+.045,-.009],.009,M.metal,0x847056,7,.008,1)
        for(let j of [-1,1])screw(g,j*.039,h,-.006,.0051,j*i)
      }
    }
    p.box(0,.987,-.005,.077,.127,.008,M.metal,0x544331)
    p.bar([0,.991,-.008],[0,.991,-.036],.012,M.metal,0x967348,8,.015,1)
    const hinge=t=>[.037*cos(t),.952+.037*sin(t),-.034+.009*sin(t)]
    for(let k=0;k<12;k++)p.bar(hinge(k*PI/6),hinge((k+1)*PI/6),.0044,M.metal,0x987040,5)
  }
}

export function front(f,a){
  const p=f.child(-.171,2.788,-.137)
  const width=2.883,h=.558
  const sign=art(p,'fascia','街坊麻将',846,166,storeName)
  for(let x of [-1.21,0,1.22]){
    p.box(x,0,.095,.057,.625,.112,M.wood,0x563a20)
    p.box(x,.224,.042,.078,.057,.038,M.metal,0x766453)
  }
  p.box(0,0,.021,width+.042,h+.031,.065,M.wood,0x704b2f)
  p.panel(0,0,-.013,width,h,M.sign,0xffffff,1,sign())
  for(let y of [-1,1]){
    p.box(0,y*(h+.013)/2,-.004,width+.055,.017,.038,M.wood,0x805631)
    for(let x of [-1,1])screw(p,x*(width*.5-.029),y*(h*.5-.03),-.013,.012,y*x*1.27)
  }
  p.box(0,.308,-.038,width+.129,.018,.237,M.metal,0x5a5546)
  p.box(0,.297,-.151,width+.129,.025,.009,M.metal,0x756d59)
  f.w.detail(2,()=>{
    shutters(f,a)
    const cable=f.child(0,0,-.067)
    cable.wire([1.389,2.885,0],[a-.132,3.038,-.065],.158,.008,0x302b25,8)
    cable.wire([-1.579,2.812,0],[-a+.144,2.96,-.038],.294,.007,0x292627,9)
    // The exposed bracket, insulation and downturned bulb stay above the lintel.
    const g=f.child(1.71,2.894,-.031)
    g.box(0,0,0,.108,.182,.061,M.wood,0x68472e)
    g.bar([0,0,0],[0,.085,-.403],.014,M.metal,0x6b5a47,7)
    g.bar([0,.085,-.403],[0,-.021,-.403],.015,M.metal,0x675b43,7)
    g.bar([0,-.023,-.403],[0,-.092,-.403],.04,M.plain,0xb1a07c,10,.039)
    g.bar([0,-.069,-.403],[0,-.124,-.403],.041,M.metal,0x355e4b,14,.142)
    g.bar([0,-.123,-.403],[0,-.128,-.403],.141,M.plain,0xcabda0,14,.141,1)
    g.bar([0,-.128,-.403],[0,-.174,-.403],.023,M.light,0xffdc9d,9,.034)
    g.bar([0,-.174,-.403],[0,-.192,-.403],.034,M.light,0xffe5a5,9,.015,1)
    g.lamp(0,-.249,-.41,.88,.307,2.52)
  })
}

const plaques=['parlor/welcome','parlor/finished']
for(let i=0;i<2;i++){
  addCard(plaques[i],112,155,(c,w,h)=>{
    c.fillStyle=i?'#975037':'#c6a876';c.fillRect(0,0,w,h)
    const ink=i?'#ecddb0':'#262522'
    c.strokeStyle=ink;c.strokeRect(4,4,w-8,h-8)
    for(let j=0;j<2;j++){
      line(c,(i?['明天','请早']:['手搓','机麻'])[j],8,14+j*67,96,57,ink,'paint',250+i+j,.022)
    }
    wear(c,w,h,3731,true)
  })
}

// Only the plaque turns over in the evening. The player can still walk
// straight through the doorway and see the room after the tables are covered.
export function doorNotice(f,a,signs,open){
  const p=f.child(a-.244,1.655,-.184)
  p.box(0,0,0,.196,.269,.013,M.wood,0x83552e)
  const uv=cardUV(signs,plaques[open?0:1])
  if(uv)p.panel(0,0,-.0076,.19,.262,M.sign,0xffffff,1,uv)
  for(let t of [-1,1])p.bar([t*.074,.124,-.001],[0,.231,.013],.0024,M.cloth,0x6b4e2e,4)
  p.bar([0,.232,.071],[0,.23,-.004],.004,M.metal,0x635138,5,.006,1)
}
