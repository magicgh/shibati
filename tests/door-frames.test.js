import assert from 'node:assert/strict'
import test from 'node:test'
import { Ray, Vector3 } from 'three'
import { Walker } from '../src/nav.js'
import { World } from '../src/world.js'
import { M, stride } from '../src/math.js'
import { canteen } from '../src/room.js'
import { entrances } from '../src/routines/daily.js'

const widths={noodles:4.477,hotpot:6.177,home:5.277,supplies:4.577,parlor:5.117,tea:5.077}
const cache=new Map()
function room(kind){
  if(cache.has(kind))return cache.get(kind)
  const width=widths[kind],w=new World(98421)
  w.patch(-4,4,-3.4,0,0)
  canteen(w.root,width,3.94,false,kind)
  w.finish()
  const value={w,width,front:threshold(w)}
  cache.set(kind,value)
  return value
}
function doors(w,hour,exit=false){
  const props=new World(347)
  entrances(props,w,{index:215,hour,temp:14,rain:.32,hotpotExit:exit})
  return threshold(props.finish())
}

// Collect only the physical faces of the doorway. Paper on the wood and
// furniture further back cannot be used to close a gap in the joinery.
function threshold(w){
  const faces=[]
  const paper=new Set([M.cloth,M.sign,M.sticker,M.wallLeak,M.wallSkirt,M.wallBrick,M.wallFlake,M.wallLime])
  for(const {buffer:v,lod} of w.groups){
    for(let i=0;i<v.length;i+=stride*4){
      const mat=v[i+8]
      if(paper.has(mat)||v[i+2]>.8||v[i+2]<-.42)continue
      const q=[0,1,2,3].map(j=>new Vector3().fromArray(v,i+stride*j))
      if(q.every(p=>p.z>.371)||q.every(p=>p.z<-.211))continue
      for(const [u,a,b] of [[0,1,2],[0,2,3]]){
        const p=q[u],s=q[a],t=q[b]
        faces.push({p,s,t,lod,x0:Math.min(p.x,s.x,t.x),x1:Math.max(p.x,s.x,t.x),
          z0:Math.min(p.z,s.z,t.z),z1:Math.max(p.z,s.z,t.z),
          y0:Math.min(p.y,s.y,t.y),y1:Math.max(p.y,s.y,t.y)})
      }
    }
  }
  return faces
}

const eye=new Ray(),hit=new Vector3()
function blockedAt(candidates,x,y,direction=0){
  eye.origin.set(x-.23*direction,y,-.23)
  eye.direction.set(direction,0,1)
  const margin=.39*Math.abs(direction)
  for(const {p,s,t,x0,x1} of candidates){
    if(x<x0-margin||x>x1+margin)continue
    if(eye.intersectTriangle(p,s,t,false,hit)&&hit.z<.391)return true
  }
  return false
}

test('the jambs meet their stacks and the header, including the permanent far shell',()=>{
  for(const kind of Object.keys(widths)){
    const {front,w,width}=room(kind)
    const shell=front.filter(f=>!f.lod)
    const edge=width*.5-.008
    // Either side of the folding stack, across its rebates, then its head.
    const heights=[.037,.052,.204,.428,.767,1.04,1.617,1.71,2.078,2.2,2.217,2.237,2.254,2.267]
    for(const y of heights){
      const row=shell.filter(f=>f.y0<=y&&f.y1>=y)
      const begin=kind==='home'?.633:edge-.401
      for(let u=begin;u<edge;u+=.003)for(const sign of [-1,1]){
        // Both middle casements in this house are deliberately open.
        if(kind==='home'&&y>.88&&y<2.066&&u>.739&&u<edge-.255)continue
        assert.ok(blockedAt(row,u*sign,y),kind+' gap at '+[u*sign,y])
      }
    }
    const walker=new Walker(w)
    for(let v=-.38;v<=1.013;v+=.027)assert.ok(walker.valid(0,v),kind+' threshold blocked at '+v)
  }
})

test('the open house doors return to the jamb behind each hinge',()=>{
  const {front}=room('home')
  const sides=front.filter(f=>!f.lod&&f.z0<.16&&f.z1>.085&&f.x1>=-.75&&f.x0<=.75)
  for(const s of [-1,1])for(const y of [.29,.592,1.56,1.916]){
    const row=sides.filter(f=>f.y0<y&&f.y1>y)
    eye.direction.set(s,0,0)
    for(let z=.085;z<.16;z+=.001){
      eye.origin.set(s*.4,y,z)
      assert.ok(row.some(({p,s,t})=>eye.intersectTriangle(p,s,t,false,hit)&&Math.abs(hit.x)<.738),
        'open hinge shows the room at '+[s,y,z])
    }
  }
})

test('the tea screen, the home door and the shop rollers leave two metres clear',()=>{
  for(const kind of Object.keys(widths)){
    const {w,width,front}=room(kind)
    const walker=new Walker(w)
    for(const [hour,exit] of [[13,false],[.5,true]]){
      const high=front.concat(doors(w,hour,exit)).filter(f=>f.y0<2.012&&f.y1>1.735)
      eye.direction.set(0,1,0)
      for(let x=.024-width*.5;x<width*.5;x+=.031){
        const near=high.filter(f=>f.x0<=x&&f.x1>=x)
        if(!near.length)continue
        for(let z=-.131;z<.32;z+=.027){
          if(!walker.valid(x,z))continue
          eye.origin.set(x,1.735,z)
          for(const {p,s,t,z0,z1}of near){
            if(z<z0||z>z1||!eye.intersectTriangle(p,s,t,false,hit))continue
            assert.ok(hit.y>2.012,kind+' low lintel at '+hit.toArray())
          }
        }
      }
    }
  }
})

test('the closed hotpot door seals the deep returns at every distance and lets occupants out',()=>{
  const {w,width,front}=room('hotpot')
  const walker=new Walker(w,{x:0,z:-1,yaw:0,pitch:0})
  assert.equal(walker.closeHotpot(true),false)
  assert.equal(walker.valid(0,-.087),false)
  const shut=front.concat(doors(w,.5))
  const limit=width*.5-.087
  for(const lod of [0,3])for(const y of [.045,.151,1.271,1.585,2.203,2.228,2.251]){
    const row=shut.filter(f=>f.y0<=y&&f.y1>=y&&f.lod<=lod)
    for(const d of [-.55,0,.55])for(let x=-limit;x<limit;x+=.0067){
      assert.ok(blockedAt(row,x,y,d),'door gap at '+[lod,x,y,d])
    }
  }
  walker.z=.596
  assert.equal(walker.closeHotpot(true),true)
  assert.ok(walker.valid(0,-.087))
  const released=front.concat(doors(w,.5,true)).filter(f=>f.y0<=1.58&&f.y1>=1.58)
  assert.ok(!blockedAt(released,0,1.58))
})
