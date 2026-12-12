// Beijing Huaqing Andi, pre-works measured plan, reproduced alongside
// the Shanguo Lane 35 construction drawing in Yang Yu's project account.
// https://bbs.co188.com/thread-10244015-1-1.html (section 2, drawing 02)
// https://fd.co188.com/group1/M04/10/03/rBBhIGGtp3eAbiQ7AAHjypinLgw05.jpeg
// Chains are in millimetres between masonry axes, in drawing order.
// A second-floor horizontal survey cannot establish the site's elevation.
const front=[3300,3600,3300,2700,3300,3600,3300]
const back=[3300,3600,4650,4650,3600,3300]
const side=[900,2100,1500,3300,3300,3600]
const length=a=>a.reduce((s,n)=>s+n,0)
const wall=240
const width=(length(front)+wall)/1000, depth=(length(side)+wall)/1000
const lip=side[0]/1000
const nose=(front[2]+front[3]+front[4]+wall)/2000
const half=width/2
function windows(axes,chain,origin){
  let at=origin
  return axes.map((bay,i)=>{
    const [before,opening,after]=chain[i]
    if(before+opening+after!==bay)throw Error('Shanguo survey chain '+i)
    const x=(at+before+opening/2)/1000
    at+=bay
    return {x,w:opening/1000}
  })
}
const narrow=[1320,900,1080]
const reverse=a=>a.slice().reverse()
const frontOpen=windows(front,[narrow,[1600,1400,600],[600,900,1800],[650,1400,650],
  [1800,900,600],[600,1400,1600],reverse(narrow)],-length(front)/2)
const rearOpen=windows(back,[narrow,[1580,1400,620],[1920,1400,1330],[2530,1400,720],
  [620,1400,1580],reverse(narrow)],-length(back)/2)
const sideOpen=windows([side[1]+side[2],...side.slice(3)],
  [[1320,900,1380],[520,1400,1380],[1350,1400,550],[1380,900,1320]],wall/2+side[0])

export const shanguo35={
  width,depth,lip,nose,half,frontOpen,rearOpen,sideOpen,
  // The court is bounded by axes D and F. The inner faces of the two
  // corridor walls are 2,460 + 2 × 1,140 mm apart at the stair landing.
  court:[-2.37,2.37,4.74,11.10],
  footprint:[[-half,lip],[-nose,lip],[-nose,0],[nose,0],[nose,lip],[half,lip],[half,depth],[-half,depth]]
}
