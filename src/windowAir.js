import { M, TAU, PI, sin, cos, tint, floor } from './math.js'
import { strip, windowRandom } from './windowPanes.js'

const point = (a,r,z) => [cos(a)*r,sin(a)*r,z]

// Vent apertures, fan blades and guard stand proud of one another. Most of
// these units are seen at grazing angles from the lower flight.
function disk(f,r,z,c,n=20) {
  for(let i=0;i<n;i+=2){
    const a=TAU*i/n,d=TAU/n
    f.face([0,0,z],point(a,r,z),point(a+d,r,z),point(a+d*2,r,z),M.plain,c)
  }
}

function ring(f, r, radius, wire, z, color, steps) {
  for(let i=0;i<steps;i++){
    const a=TAU*i/steps,b=TAU*(i+1)/steps
    f.face(
      point(a,radius-wire,z),point(a,radius,z+.0008),
      point(b,radius,z+.0008),point(b,radius-wire,z),
      M.metal,tint(color,r(.87,1.08))
    )
  }
}

function blade(f, angle, c) {
  const at = (q,t,y) => point(angle+q,t,y)
  const root = at(.02,.039,-.005), back = at(.55,.049,-.006)
  const left = at(.11,.157,-.006), right = at(1.293,.135,-.009)
  const tip = at(.45,.212,-.006), corner = at(1.09,.187,-.008)
  f.face(root,left,right,back,M.plain,c,[.71,1.17,.94,.6])
  f.face(left,tip,corner,right,M.plain,c,[1.15,.97,.85,.94])
}

function grille(f, r, color) {
  const cover = tint(color,r(.92,1.07))
  const wire = tint(cover,r(.74,.92))
  const phase = r(0,TAU)
  const axial = f.child(-.11,0,-.433)
  axial.box(0,0,.013,.535,.505,.026,M.metal,cover,.96,1)
  disk(axial,.231,-.003,0x242727)
  for(let i=0;i<3;i++)blade(axial,phase+i*TAU/3,0x515249)
  ring(axial,r,.234,.014,-.008,tint(color,.71),22)
  axial.w.detail(2,()=>{
    for(const [d,n] of [[.205,22],[.147,18],[.089,15]]){
      ring(axial,r,d,.0048,-.012,wire,n)
    }
    for(let i=0;i<9;i++){
      const a=i*TAU/9
      strip(axial,point(a,.034,0),point(a,.228,0),-.0135,.0055,M.metal,wire)
    }
    disk(axial,.042,-.0145,0x4f5452,12)
    disk(axial,.038,-.016,wire,12)
    for(let i of [-1,1])for(let j of [-1,1]){
      axial.panel(i*.251,j*.232,-.002,.014,.014,M.metal,0x59574d)
    }
  })
}

function sideVents(f,side,col) {
  const g=f.child(side*.426,0,-.21,-side*PI/2)
  g.panel(0,.01,0,.246,.387,M.grate,tint(col,.58),.86,[0,.1,1,1.16])
  for(let n=-2;n<=2;n++)
    g.panel(0,n*.077+.016,-.002,.257,.014,M.metal,col)
  g.panel(side*.15,0,-.001,.006,.524,M.metal,0x685d4c)
}

function fittings(f,r,col) {
  // Faded equipment badge, screws, drips and a cracked service cover.
  f.panel(.259,.146,-.416,.097,.033,M.metal,0x939791)
  f.panel(.263,.151,-.417,.091,.007,M.metal,0x536f7c)
  f.panel(.289,.11,-.416,.149,.006,M.metal,0x746545)
  f.panel(.246,-.125,-.407,.097,.064,M.mesh,tint(col,.74),.95,[0,0,.25,.74])
  for(const y of [-.244,.24])f.panel(.39,y,-.404,.014,.012,M.metal,0x65584b)
  for(const side of [-1,1]){
    sideVents(f,side,col)
    const x=side*.31
    f.box(x,-.28,-.485,.068,.014,.068,M.metal,0x6e6657,.98,7)
    f.bar([x,-.273,-.485],[x,-.263,-.485],.012,M.metal,0x885e41,5,.012,1)
    const d=r(.021,.065)
    f.face([x-.036,-.281,-.401],[x-.008,-.201,-.401],[x,-.281+d,-.402],[x+.029,-.281,-.402],
      M.concrete,0x876344)
  }
  // Twin flare nuts where the wrapped lines leave the casing.
  for(let j=0;j<2;j++){
    const y=-.062-j*.058
    f.bar([.42,y,-.196],[.46,y,-.196],.022,M.metal,0x896848,5)
    f.bar([.45,y,-.196],[.479,y,-.196],.026,M.metal,0x756748,6)
    f.bar([.479,y,-.196],[.501,y-.032,-.182],.016,M.cloth,0xbeb595,4)
  }
}

export function compressorDetails(f, x, y, z) {
  const g=f.child(x,y,z)
  const r=windowRandom(g,257996)
  const color=[0xb9b5a2,0xc3ba9e,0xb8b3a2,0xc6c4b8][floor(r(0,4))]
  g.w.detail(1,()=>grille(g,r,color))
  g.w.detail(3,()=>fittings(g,r,color))
}
