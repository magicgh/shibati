// Stations in district metres, looking down the main stair. The two light
// wells are fitted to surviving roofs in Aug 2009 and on the clear site in
// 2017–19. The other lot lines and all heights remain reconstructions.
import { shanguo35 } from '../blocks/shanguoSurvey.js'
import { angle } from '../geography.js'
import { PI, sin, cos } from '../math.js'

export const shanguo='善果巷', yue='月台坝'
export const big='储奇门大巷子', little='储奇门小巷子', lower='板板桥'
const mouths=[[shanguo,5,'north',3.14],[shanguo,7,'middle',2.91],['水沟巷',9,'south',3.57]]
export function eastOpening(lane,a,side){
  return side<0&&lane&&mouths.some(([name,i])=>name===lane.name&&a.i===i)
}

// The distribution is anchored to the actual landings. The lanes take the
// grade in short groups, broken by turns, thresholds and gathering places.
export function eastPlan(w){
  const stations={},links=[]
  function put(id,x,z,n,r,name,extra){
    stations[id]={id,x,z,y:-n*.163,r,name,...extra}
  }
  function join(a,b,width,name){
    links.push({a,b,width,name})
  }
  function path(name,ids,widths){
    for(let i=0;i<ids.length-1;i++)join(ids[i],ids[i+1],widths[i],name)
  }
  for(const [name,i,id,width] of mouths){
    const flat=w.loops.find(l=>l.name===name).flats.find(f=>f.i===i)
    const road=i===5?shanguo:i===7?little:lower
    const steps=Math.round(-flat.y/.163)
    put(id,flat.x1,flat.z,steps,0,road,{gate:[flat.z1,flat.z2]})
    put(id+'In',i===9?-28.6:-25,flat.z,steps,2.23,road)
    join(id,id+'In',width,road)
  }

  put('u1',-36.6,66.85,65,2.16,shanguo)
  put('u2',-46,74,68,2.76,shanguo)
  put('u3',-60.3,76.18,72,2.57,shanguo)
  put('u4',-76.2,84.43,79,2.34,shanguo)
  put('u5',-89.33,92.81,86,2.07,shanguo)
  put('upper',-98.67,95.35,89,2.26,shanguo)
  put('yard35',-50,60.85,65,9.62,shanguo,{lot:{width:shanguo35.width,depth:shanguo35.depth,landingWidth:17.28,angle:-PI+.355}})
  path(shanguo,['northIn','u1','u2','u3','u4','u5','upper'],[2.87,2.64,2.86,2.55,2.92,2.84])
  join('u2','yard35',2.56,shanguo)

  put('b1',-38.91,84.36,81,2.2,little)
  put('b2',-56,89.92,85,2.06,little)
  put('b3',-63.2,95,88,1.93,little)
  put('b4',-82,98.95,91,2.31,little)
  put('shop',-98.33,102.89,93,2.68,little)
  put('moon',-118.4,104,95,3.61,yue)
  path(little,['middleIn','b1','b2','b3','b4','shop'],[2.71,2.36,2.28,2.42,2.34])
  join('shop','moon',2.63,yue)
  join('upper','shop',2.51,yue)

  put('c1',-39.23,103.4,102,2.22,lower)
  put('c2',-61.85,110.2,105,2.34,lower)
  put('c3',-83.53,115.35,109,2.51,lower)
  put('c4',-107.69,121.48,113,2.39,lower)
  put('bend',-118.7,116.38,109,2.82,yue)
  path(lower,['southIn','c1','c2','c3','c4','bend'],[2.78,2.47,2.83,2.64,2.39])
  join('b4','c3',2.15,little)
  put('stone',-120.43,135.48,120,3.28,yue)
  put('foot',-122.36,149.62,131,2.64,yue)
  path(yue,['moon','bend','stone','foot'],[3.25,3.26,3.03])

  // Three yellow figs stood outside 44-1. The group is fitted to the
  // surviving canopy. The direction of this garden gate is inferred.
  put('yard44',-132.31,105.78,96,6.67,yue,{lot:{width:7.8,depth:5.2,angle:PI}})
  put('oak',-153.55,100.67,106,2.78,big)
  put('arch',-134.48,148.65,130,2.31,big)
  const west=-PI/2-angle
  // Local +x on the front elevation is south, local +z points east.
  const house24={x:-151.91,z:129.63,y:-110*.163,width:17.2,depth:20.8,angle:west}
  function corner(id,u,v,steps,name){
    const x=house24.x+u*cos(west)+v*sin(west)
    const z=house24.z-u*sin(west)+v*cos(west)
    put(id,x,z,steps,v<0?3.17:id==='ne'?3.26:2.42,name)
  }
  corner('nw',-10.72,-2.16,110,yue)
  corner('ne',-10.72,22.8,119,big)
  corner('se',10.72,22.8,128,big)
  corner('sw',10.72,-2.16,125,yue)
  path(big,['yard44','oak','ne','se','sw','arch','foot'],[2.55,2.32,2.68,2.76,2.82,2.58])
  path(yue,['moon','yard44','nw','sw'],[3.28,3.06,4.32])
  join('stone','nw',2.53,yue)
  join('nw','ne',2.61,big)
  return {stations,links,house24}
}
