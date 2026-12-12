// The supply enters through the old post and turns into the plastered bay.
// A branch loops over the beam to a pendant with a chipped enamel reflector.
import { M, PI, sin, cos, tint } from '../../math.js'

const cable=0x292521, iron=0x5f5142, porcelain=0xc5b498

function conduit(f,points,r,colour,segments=4){
  for(let i=1;i<points.length;i++)
    f.bar(points[i-1],points[i],r,M.plain,colour,segments)
}

function light(f){
  const shade=0x455c4b
  f.box(0,.294,0,.078,.055,.074,M.wood,0x665044,.93,3)
  f.bar([0,.277,0],[0,.245,0],.031,M.tile,porcelain,8,.027,1)
  f.bar([0,.245,0],[0,.076,0],.009,M.plain,cable,5)
  f.bar([0,.075,0],[0,.014,0],.024,M.tile,0xc8b492,8,.03)
  f.bar([0,.022,0],[0,-.019,0],.038,M.metal,shade,13,.129)
  f.bar([0,-.018,0],[0,-.024,0],.13,M.metal,shade,13)
  f.bar([0,.013,0],[0,-.024,0],.031,M.tile,0xbeb599,13,.126)
  f.bar([0,.014,0],[0,-.029,0],.021,M.tile,0xcab998,7,.017)
  for(const [a,b,r,end] of [[-.026,-.052,.016,.031],[-.052,-.079,.031,.028],[-.079,-.096,.028,.009]])
    f.bar([0,a,0],[0,b,0],r,M.light,0xe0bc8c,7,end,b===-.096?1:false,.84)
  f.lamp(0,-.12,-.015,.71,.268,1.81)
}

function meter(g){
  g.box(0,0,.004,.242,.382,.038,M.wood,0x634733,.93,1)
  g.box(-.005,0,-.037,.198,.314,.068,M.metal,0x64675c,1,1)
  g.box(-.005,.155,-.039,.226,.034,.102,M.metal,0x737768,.96,1)
  g.panel(-.005,.017,-.074,.172,.22,M.metal,0x33332e)
  g.box(-.005,.022,-.079,.158,.194,.016,M.metal,0x808176,.94,1)
  g.panel(-.005,.04,-.089,.122,.105,M.glass,0x333831,.85)
  g.panel(-.005,.049,-.092,.1,.033,M.plain,0x1e1f1b)
  // Old mechanical counter seen through the little glazed inspection port.
  // At this scale only the division lines and red end drum are visible.
  for(let i=0;i<6;i++){
    g.panel(-.044+i*.015,.05,-.094,.01,.015,M.plain,i===5?0x9a4735:0xaa9b7b)
    g.panel(-.045+i*.015,.051,-.095,.005,.005,M.plain,0x50453c)
  }
  g.box(-.006,-.114,-.082,.162,.027,.018,M.metal,0x514538,.89,1)
  for(const s of [-1,1]){
    g.bar([s*.069,-.115,-.087],[s*.069,-.115,-.098],.006,M.metal,0x85664a,5,.005,1)
    g.bar([s*.09,.071,-.068],[s*.09,.126,-.068],.008,M.metal,iron,5,.008,1)
    g.box(.023*s,-.162,-.042,.021,.022,.026,M.tile,porcelain,1,3)
    conduit(g,[[s*.023,-.162,-.043],[s*.026,-.213,-.046],[s*.052,-.25,-.036],
      [s*.087,-.237,-.02],[s*.087,-.237,.034]],.006,s<0?cable:0x796952)
  }
}

export function electrics(f,axes){
  const [a,b,c,d]=axes
  const spools=[[a,2.381,-.137],[b-.056,2.412,-.177],[c+.023,2.385,-.165],[d,2.449,-.123]]
  f.w.detail(2,()=>{
    for(const [x,y,z] of spools){
      f.bar([x,y,-.046],[x,y,z-.027],.01,M.metal,iron,5)
      f.bar([x,y,z+.031],[x,y,z-.023],.017,M.tile,porcelain,6)
      for(const u of [.018,-.022])
        f.bar([x,y,z+u],[x,y,z+u-.009],.026,M.tile,porcelain,6,.026,1)
    }
    for(let j=0;j<2;j++){
      const up=j?.016:-.013
      const pin=([x,y,z])=>[x,y+up,z-.008*j]
      for(let i=1;i<spools.length;i++)
        f.wire(pin(spools[i-1]),pin(spools[i]),[0,.074,.036,.109][i]*(j?1.4:1),
          j?.006:.011,j?0x604939:cable,7)
      const q=pin(spools[0]),v=pin(spools.at(-1))
      conduit(f,[q,[a-.042,2.391+up,-.169],[a-.073,2.451+up,-.131],
        [a-.079,2.475+up,.093]],.008,cable)
      conduit(f,[v,[d-.088,2.382+up,-.113],[d-.185,2.345+up,-.054],
        [d-.249+j*.027,2.281,-.038],[d-.249+j*.027,1.879,-.037]],.009,cable)
    }
    const cx=d-.236
    for(const y of [2.083,2.239])f.box(cx,y,-.015,.067,.018,.078,M.metal,iron,.91,1)
    meter(f.child(cx,1.742,0))
    // Slack was coiled up on one screw. Separate turns vary in length.
    f.bar([c+.408,2.483,.028],[c+.408,2.483,-.161],.014,M.metal,iron,5,.016,1)
    for(let j=0;j<2;j++){
      const path=[]
      for(let k=0;k<=14;k++){
        const t=k*PI/7
        path.push([c+.41+.099*sin(t)+.019*sin(2*t+j),2.363-.019*j+(.132+.019*j)*cos(t),-.131-.019*j+.011*sin(t)])
      }
      conduit(f,path,.006,tint(cable,1+.17*j),3)
    }
    f.wire([c+.449,2.495,-.145],spools[2],.044,.007,cable,5)
    conduit(f,[spools[2],[c-.066,2.581,-.132],[.274,2.634,-.174],[.232,2.677,-.208]],.006,cable)
    light(f.child(.232,2.397,-.208))
  })
}
