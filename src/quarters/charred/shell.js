import { M, PI, rng, tint } from '../../math.js'
import { beam } from './timber.js'
import { roofRise, ridge } from './tiles.js'
import { rearMarks, returnMarks } from './walls.js'

export function shell(f,width,depth,deck,peak,seed){
  const edge=depth-.052,back=depth-.204,front=-.226,h=width/2-.096
  const wall=.118
  const r=rng(seed^0xc6c3ca)
  f.floor(0,-2.38,(wall+back)/2,h*2,back-wall,M.stone,0x564e43)
  f.floor(0,deck-.046,(front+wall)/2,h*2,wall-front,M.plank,0x5c4834,.75)
  f.panel(0,(deck-2.38)/2,wall,2*h,deck+2.38,M.block,0x493e32,.68)
  const b=f.child(0,0,back,PI)
  const top=roofRise(back,peak,edge)-.033
  b.panel(0,-1.19,0,h*2,2.38,M.block,0x72695a,[.59,.69,.84,.78])
  b.panel(0,deck/2,0,h*2,deck,M.peel,0xa39179,[.52,.67,.95,.78],[.037,.748,1.225,.744])
  rearMarks(b,h,deck,top,r)
  b.panel(0,(deck+top)/2,0,h*2,top-deck,M.plank,0x806044)
  for(const t of [-1,1]){
    const x=t*h*.48
    b.panel(x,deck+1.365,-.014,1.39,1.01,M.wood,0x594432)
    b.panel(x,deck+1.365,-.022,1.253,.883,M.glass,0x364341)
    b.w.detail(1,()=>{
      for(let i=-1;i<=1;i++)b.panel(x+i*.316,deck+1.365,-.043,.041,.901,M.wood,0x654d3b)
      beam(b,x-.783,x+.783,deck+.826,-.132,.063,.149,0x826347)
      beam(b,x-.656,x+.656,deck+1.344,-.045,.033,.027,0x634b35)
    })
  }
  beam(b,-h-.006,h+.006,deck,-.08,.137,.103,0x583e2c)
  for(const side of [-1,1]){
    const s=f.child(side*h,0,0,-side*PI*.5)
    const rear=side*back,lead=side*front
    const span=back-front,lo=(wall+back)*.5*side
    const y=2.18,mineral=side===-1?M.render:M.brick
    const colour=side===-1?0xa69679:0x81614e
    s.panel(lo,-1.0745,0,back-wall,2.611,M.block,0x706656,[.5,.61,.82,.84])
    s.panel(lo,(.231+deck)/2,0,back-wall,deck-.231,mineral,colour,[.6,.61,.93,.94])
    returnMarks(s,side,back,deck,r)
    for(const u of [lead,rear]){
      const x=peak*side,h1=roofRise(u*side,peak,edge)-.024
      const t=ridge-.029
      s.face([u,deck,0],[x,deck,0],[x,t,0],[u,h1,0],M.render,0xa79a84,
        [.66,.78,.64,.52],[u*.29,deck*.29,x*.29,deck*.29,x*.29,t*.29,u*.29,h1*.29])
      s.bar([u,h1-.102,-.023],[x,t-.102,-.023],.063,M.wood,0x5d432f,4)
    }
    const l=Math.min(lead,rear),d=l+span
    beam(s,l-.006,d+.006,deck,-.064,.151,.095,0x5d432f)
    beam(s,l+.037,d-.037,4.909,-.054,.09,.075,0x654937)
    s.w.detail(1,()=>{
      const axes=[front+.064,.83,1.484,2.152,peak,4.227,4.957,5.53,back-.076]
      for(const u of axes){
        const cy=roofRise(u,peak,edge)-.106
        s.box(u*side,(cy+deck)/2,-.011,r(.051,.084),cy-deck,.064,M.wood,0x755640,.97,7)
      }
      const win=side*2.446
      s.box(win,y-.587,-.006,1.26,.724,.029,M.wood,0x56402f,1,1)
      s.panel(win,y-.587,-.023,1.165,.61,M.glass,0x343b39)
      for(let i=-2;i<=2;i++)s.box(win+.191*i,y-.587,-.027,.028,.628,.023,M.wood,0x694f39,1,7)
      beam(s,win-.651,win+.651,y-.257,-.046,.051,.063,0x59402f)
      beam(s,win-.687,win+.687,y-.947,-.079,.055,.091,0x96816a)
      const start=peak*side
      for(let i=-2;i<=2;i++)s.panel(start+.171*i,5.518,-.003,.089,.26,M.plain,0x2a2922)
      const x=side*(back-.206),col=0x78736a
      s.bar([x,-.052,-.039],[x,4.962,-.039],.037,M.metal,col,6)
      for(const v of [.318,1.878,2.58,4.632]){
        s.bar([x,v,-.039],[x,v+.079,-.039],.041,M.metal,tint(col,.78),7)
        s.box(x,v+.018,-.014,.121,.024,.034,M.metal,0x554f43,1,7)
      }
      s.bar([x,4.927,-.039],[x,4.927,.073],.037,M.metal,col,6)
    })
  }
}
