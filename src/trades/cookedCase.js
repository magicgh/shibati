import { M, PI, sin, rng, tint } from '../math.js'

const rail=0x9b9d92
const alloy=0xaaa999
const rubber=0x303228

// Galvanised insect screen is confined to the ventilated ends. There is
// a narrow opening on the kitchen side for the two sliding serving doors.
function screen(f,side) {
  const g=f.child(side*.956,1.287,-.061,-side*PI*.5)
  const w=.668,h=.693
  for(const s of [-1,1]) {
    g.box(s*(w*.5-.007),0,0,.014,h,.015,M.metal,0x77766b)
    g.box(0,s*(h*.5-.008),0,w,.016,.023,M.metal,rail)
    g.panel(0,s*(h*.5-.014),-.012,w,.004,M.metal,0x53544a)
  }
  g.w.detail(2,()=>{
    const r=rng(7813+side)
    for(let i=-32;i<=32;i++){
      const x=i*.00998
      const k=.00084
      const sag=.0013*sin(i*1.14)
      const dark=i%3?0x58594d:0x888983
      g.face([x-k*.5,-.333,0],[x+k*.5,-.333,0],[x+sag+k*.5,.333,0],[x+sag-k*.5,.333,0],
        M.plain,dark,.87)
      g.panel(0,x+.00079,-.00063,.654,k,M.plain,tint(0x777a6b,r(.74,1.097)),.75)
    }
    for(const s of [-1,1]){
      g.box(s*.312,.009,-.014,.037,.117,.014,M.metal,0x846d52)
      for(const y of [-.037,.049])g.bar([s*.313,y,-.021],[s*.313,y,-.026],.004,M.metal,alloy,6,.004,1)
    }
  })
}

function glazing(g) {
  // Clear panes meet two parallel felt-lined channels. The return edge, putty,
  // chipped corners and thin reflections are modelled at glass thickness.
  for(const high of [false,true]){
    const y=high?1.627:.956
    g.box(0,y,-.415,1.895,.016,.043,M.metal,rail,.973,1)
    for(const z of [-.427,-.409]){
      g.box(0,y+(high?-.009:.009),z,1.89,.006,.009,M.plain,rubber)
    }
    g.panel(0,y+.004,-.437,1.889,.003,M.metal,0xe2d6ba)
  }
  g.box(.297,1.291,-.417,.021,.67,.027,M.metal,rail)
  g.panel(.304,1.291,-.431,.006,.67,M.metal,0xdfddbc)
  for(const [x,z] of [[-.935,-.427],[.262,-.406],[.327,-.428],[.942,-.428]]){
    g.box(x,1.291,z,.0055,.667,.0048,M.glass,0x9ea99c,.943,7)
    g.panel(x-.002,1.291,z-.0028,.0017,.664,M.glass,0xc2d2bf)
  }
  g.w.detail(2,()=>{
    for(const x of [-.928,.293,.923]){
      for(const y of [1.003,1.569]){
        g.panel(x,y,-.435,.032,.044,M.metal,0x747970,.942)
        g.bar([x,y,-.435],[x,y,-.442],.004,M.metal,0xbcb195,8,.0047,1)
        g.panel(x,y,-.443,.006,.001,M.plain,0x392e21)
      }
    }
    for(const x of [.231,.354]){
      for(const s of [-1,1]){
        const y=1.296+.056*s
        g.box(x,y,-.432,.021,.029,.016,M.metal,0x948975)
        g.bar([x,y,-.432],[x,y,-.459],.005,M.metal,alloy,7)
      }
      g.bar([x,1.232,-.459],[x,1.361,-.459],.0063,M.metal,0xa5a395,8,.0064,true)
    }
    // Grease and condensation gather near the lower groove, with a clear
    // central area where the vendor has wiped the pane.
    const r=rng(9327)
    for(let j=0;j<133;j++){
      const x=r(-.902,.921),y=.967+.09*r()**3
      const w=r(.00067,.0021),len=r(.0013,.0058)
      g.face([x-w,y,-.429],[x,y-len,-.429],[x+w,y,-.429],[x+w*.28,y+len*.52,-.429],
        M.glass,r()<.44?0xa69873:0x867349,.89)
    }
    for(const x of [-.922,.891]){
      for(let i=0;i<9;i++){
        const y=r(1.045,1.586),w=r(.001,.0047),d=r(-.013,.011)
        const u=x+r(-.021,.01)
        g.face([u,y,-.429],[u+w,y+.001,-.429],[u+w+d,y+.024,-.429],[u+d,y+.021,-.429],
          M.glass,0xa3ad9b,.823)
      }
    }
  })
}

function batten(g) {
  // An old twin-cap fluorescent tube inside an enamel reflector. The wire
  // returns to the back corner before dropping down the right upright.
  g.box(0,1.641,-.284,1.829,.015,.104,M.metal,0xb4ae96,.972,3)
  g.bar([-.864,1.614,-.284],[.864,1.614,-.284],.013,M.light,0xffdfac,12,.013,true,.881)
  for(const s of [-1,1]){
    g.box(s*.878,1.625,-.284,.026,.042,.058,M.plain,0xafa487)
    g.bar([s*.851,1.614,-.284],[s*.872,1.614,-.284],.014,M.metal,0x7a7661,8,.014,1)
  }
  g.wire([.878,1.632,-.258],[.937,1.626,.264],.018,.003,0x3c392d,5)
  g.bar([.937,1.626,.264],[.937,.923,.264],.0035,M.plain,0x353329,4)
  g.lamp(.381,1.576,-.267,.519,.341,2.74)
  g.lamp(-.548,1.581,-.263,.568,.298,1.98)
}

function rearRack(g) {
  // A second draining shelf stands behind the large trays. Its two front
  // uprights land in the space between the pans and the rear pair on tile.
  g.box(.348,1.176,.147,1.161,.02,.235,M.metal,0x8d8b7c,.926)
  g.panel(.348,1.177,.027,1.166,.006,M.metal,0xd2c9ac)
  for(const x of [-.224,.921])for(const z of [.067,.259]){
    g.bar([x,.912,z],[x,1.176,z],.0061,M.metal,0x797967,6)
    g.bar([x,.912,z],[x,.924,z],.0098,M.plain,0x3d3229,6)
  }
  g.box(.348,1.193,.262,1.16,.029,.011,M.metal,0x9b927e,.941,1)
}

export function flyCase(g){
  const width=1.912,edge=width*.5
  g.box(0,1.674,-.059,width+.052,.056,.737,M.concrete,0xb5b9ae)
  g.panel(0,1.677,-.43,width+.024,.018,M.metal,0xe2d6b3)
  g.panel(0,1.657,-.43,width+.018,.004,M.plain,0x717468)
  g.panel(0,1.699,-.43,width+.031,.005,M.plain,0xc4c8b2)
  g.box(0,.94,-.427,width,.027,.024,M.metal,0xcabda7)
  for(const side of [-1,1]){
    for(const z of [-.412,.288]){
      g.box(side*edge,1.288,z,.031,.756,.036,M.metal,0xa1a49c)
      g.panel(side*edge-.009,1.288,z-.02,.006,.754,M.metal,0xf2e9ca)
    }
    screen(g,side)
    g.bar([side*edge,1.592,.126],[side*edge,1.668,.126],.008,M.metal,rail,7)
  }
  g.bar([-edge,1.592,.126],[edge,1.592,.126],.0097,M.metal,rail,9)
  glazing(g)
  batten(g)
  rearRack(g)
}
