// Approximate pre-redevelopment street connections, in the local frame of
// geography.js. The short return to the road is above the original 18 flights.
// The relative direction follows the street-corner photographs. The counts
// and rises are model dimensions, not a surviving survey.
export const road={x1:-23.6,x2:21.55,z1:-14.36,z2:-10.72,y:1.63,name:'较场口'}
export const papersX=-5.045

export function upperPlan(w){
  const find=name=>w.loops.find(l=>l.name===name).flats[0]
  const east=find('善果巷'),west=find('清真寺巷'),entry=w.landings[0]
  const a=w.landings[3],b=w.loops.find(l=>l.name===east.name).flats[3]
  const flat=(x1,x2,z1,z2,y,name)=>({x1,x2,z1,z2,y,name})
  const flight=(q,count,lower)=>({...q,count,drop:q.y-lower})
  const gate=flat(b.x2,a.x1,a.z1+1.307,a.z1+5.683,a.y,'十八梯')
  const neck=flat(.84,entry.x2,-6.526,entry.z1,entry.y,entry.name)
  const corner=flat(neck.x1,9.58,-8.124,neck.z1,entry.y,entry.name)
  const main=flight(flat(neck.x1,6.315,road.z2,corner.z1,road.y,entry.name),9,entry.y)
  const book=flat(road.x1,east.x2,road.z2,-7.13,road.y,east.name)
  const branch=flight(flat(east.x1,east.x2,book.z2,east.z1,road.y,east.name),10,east.y)
  const alley=(...args)=>flat(...args,west.name)
  const lip=alley(15.825,road.x2,road.z2,-8.54,road.y)
  const near=alley(15.61,20.56,-5.27,1.06,entry.y)
  const far=alley(15.18,20.25,5.086,10.7,w.landings[1].y)
  const runs=[
    flight(alley(16.76,19.65,lip.z2,near.z1,lip.y),10,near.y),
    flight(alley(15.87,18.72,near.z2,far.z1,near.y),11,far.y),
    flight(alley(west.x1+.073,west.x2-.575,far.z2,west.z1,far.y),13,west.y)
  ]
  return {east,west,entry,a,b,gate,neck,corner,main,book,branch,lip,near,far,runs}
}

// Reuse the core street's flagstone bedding, edge channels, contact masks
// and stair profiles. No call here consumes a random choice from that street.
export function upperPaving(w,flat,stairs){
  const {gate,neck,corner,main,book,branch,lip,near,far,runs}=upperPlan(w)
  w.seeded(589514,()=>{
    for(const q of [road,neck,corner,book,lip,near,far,gate])flat(q)
    for(const q of [main,branch,...runs])stairs(q)
  })
}
