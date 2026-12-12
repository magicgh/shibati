import {strict as assert} from 'node:assert'
import test from 'node:test'
import {World} from '../src/world.js'
import {M, stride} from '../src/math.js'
import {cruet} from '../src/doufunaoBottles.js'
import {dressing} from '../src/doufunaoCounter.js'
import {fillDressing} from '../src/doufunaoFood.js'
import {cartInk} from '../src/doufunaoPrint.js'
import {serveVat} from '../src/doufunaoVat.js'

function vertices(world,inspect){
  for(const g of world.cells.values())for(let i=0;i<g.n;i+=stride){
    const b=g.buffer
    inspect(b[i],b[i+1],b[i+2],b[i+8],b[i+6],b[i+7])
  }
}

test('breakfast condiment labels coincide with the cylindrical bottle walls',()=>{
  for(const [id,radius,height] of [['soy',.0355,.25037],['vinegar',.0324,.24337]]){
    const w=new World(),ink=cartInk(w.root)
    const [u,v,du,dv]=ink(id)
    cruet(w.root,ink,id,.671)
    let bottom=1,top=0,print=0
    vertices(w,(x,y,z,m,s,t)=>{
      bottom=Math.min(bottom,y)
      top=Math.max(top,y)
      if(m!==M.sticker)return
      assert.ok(Math.abs(Math.hypot(x,z)-radius)<1e-6)
      assert.ok(s>=u-1e-6&&s<=u+du+1e-6&&t>=v-1e-6&&t<=v+dv+1e-6)
      print++
    })
    assert.ok(print>=32)
    assert.ok(Math.abs(bottom)<1e-6&&Math.abs(top-height)<1e-6)
  }
})

test('the six dressing dishes have different slopes, a supported edge and a scoop track',()=>{
  for(const kind of ['oil','pickle','garlic','ginger','beans','onion']){
    const w=new World(),r=.064
    const sample=fillDressing(w.root,r,kind,cartInk(w.root),221,.607)
    const high=sample(0,0),low=sample(0,.52*r)
    assert.equal(sample(r*1.01,0),0)
    if(kind==='oil')assert.equal(high,0)
    else assert.ok(high>low+.001,kind)
    let contact=0
    vertices(w,(x,y,z)=>{
      if(Math.abs(Math.hypot(x,z)-r)<1e-6&&Math.abs(y)<1e-6)contact++
    })
    assert.ok(contact>=20,kind)
  }
})

test('breakfast utensils clear adjacent dishes, canisters and the vat as the food sells down',()=>{
  // Conservative cylinders include the rolled rims, so this also catches
  // a backwards handle swinging through a neighbouring dish.
  const bounds=[
    [.025,.283,.034,.244],[.134,.302,.036,.251],
    [.236,-.106,.0325,.125],[.329,-.122,.0355,.117],
    [.067,.011,.117,.094],[.303,.052,.0865,.064],
    [.302,.248,.0795,.059],[.526,.073,.109,.086],
    [.534,-.144,.094,.075],[.158,.159,.0475,.038],
    [.523,.285,.078,.192],[.535,-.313,.057,.193],[-.317,.046,.239,.337]
  ]
  for(const remaining of [1,.455,.082]){
    const w=new World(),root=w.root
    const child=root.child.bind(root),emit=w.emit.bind(w)
    let owner,minGap=1
    const grounded=new Set()
    root.child=(x,y,z,a)=>{
      owner=bounds.find(([u,v])=>x===u&&z===v)
      return child(x,y,z,a)
    }
    w.emit=(a,b,c,d,...rest)=>{
      for(const [x,y,z] of [a,b,c,d]){
        if(y===0)grounded.add(owner)
        for(const bbox of bounds){
          if(owner===bbox)continue
          const [u,v,r,h]=bbox
          if(y<h)minGap=Math.min(minGap,Math.sqrt((u-x)**2+(v-z)**2)-r)
        }
      }
      emit(a,b,c,d,...rest)
    }
    dressing(root,cartInk(root),remaining,481,true)
    assert.equal(grounded.size,10)
    assert.ok(minGap>.008)
  }
})

test('the breakfast urn lid rests on the deck in service and seats on the rim after closing',()=>{
  for(const open of [false,true]){
    const w=new World(),steam=[]
    serveVat(w.root,open,.82,155,steam,cartInk(w.root))
    let bottom=1,edge=0
    vertices(w,(x,y,z)=>{
      bottom=Math.min(bottom,y)
      if(y<.0179&&Math.abs(x)<.174)edge=Math.max(edge,z)
    })
    assert.ok(Math.abs(bottom-(open?0:.337))<1e-6)
    if(open){
      // Interpolate the tilted metal at the top of the stop. A vertex
      // test alone misses the broad run between two stamped contours.
      for(const g of w.cells.values())for(let i=0;i<g.n;i+=4*stride){
        const b=g.buffer
        for(const [j,k] of [[0,1],[1,2],[2,3],[3,0],[0,2]]){
          const a=i+stride*j,d=i+stride*k
          if((b[a+1]-.0179)*(b[d+1]-.0179)>=0)continue
          const t=(.0179-b[a+1])/(b[d+1]-b[a+1])
          if(Math.abs(b[a]+t*(b[d]-b[a]))<.174)edge=Math.max(edge,b[a+2]+t*(b[d+2]-b[a+2]))
        }
      }
      assert.ok(edge>.34345&&edge<=.3435)
    }
    assert.equal(steam.length,open?1:0)
  }
})
