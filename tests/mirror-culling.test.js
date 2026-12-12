import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene, PerspectiveCamera, OrthographicCamera, StreamDrawUsage, WebGPUCoordinateSystem} from 'three/webgpu'
import {MovingBatch} from '../src/render/geometry.js'
import {foliage} from '../src/render/canopy.js'
import {uniforms} from '../src/render/shading.js'

test('moving geometry uploads just the used prefix once per pose',()=>{
  const scene=new Scene(),batch=new MovingBatch(scene,null)
  const quad={buffer:new Float32Array(64).fill(.5)}
  batch.upload([quad,quad])
  const buffer=batch.vertexBuffer
  assert.equal(buffer.usage,StreamDrawUsage)
  assert.deepEqual(buffer.updateRanges,[{start:0,count:128}])
  const version=buffer.version
  batch.upload([quad])
  assert.equal(version+1,buffer.version)
  assert.deepEqual(buffer.updateRanges,[{start:0,count:64}])
  assert.equal(batch.mesh.geometry.drawRange.count,6)
  batch.upload([])
  assert.equal(batch.mesh.visible,false)
  batch.dispose()
  assert.equal(scene.children.length,0)
})

test('opposing views retain edge branches and share a complete shadow pass',()=>{
  const scene=new Scene()
  const roots=[[0,0,6],[0,0,-6],[7.55,0,7],[13,0,6],[0,0,25]]
  const sprays=roots.map((root,i)=>({root,variant:0,yaw:i,tilt:0,offset:i,tone:.5,scale:1}))
  const trees=foliage(scene,uniforms(),{},{sprays,lamps:[]})
  const tree=scene.children[0],geo=tree.geometry
  const camera=new PerspectiveCamera(90,1,.01,100),sun=new OrthographicCamera()
  const seed=geo.getAttribute('cluster')
  function read(view){
    view.updateMatrixWorld()
    tree.onBeforeRender(null,scene,view)
    return Array.from({length:geo.instanceCount},(_,i)=>[seed.getX(i),seed.getZ(i)])
  }
  trees.cull({x:0,y:0,z:0})
  const front=[[0,6],[Math.fround(7.55),7]],rear=[[0,-6]]
  const shadow=[front[0],rear[0],front[1],[13,6]]
  for(const webgpu of [false,true]){
    if(webgpu)camera.coordinateSystem=WebGPUCoordinateSystem
    camera.updateProjectionMatrix()
    camera.lookAt(0,0,-1)
    assert.deepEqual(read(camera),front)
    const version=seed.version
    assert.deepEqual(read(camera),front)
    assert.equal(seed.version,version)
    camera.lookAt(0,0,1)
    assert.deepEqual(read(camera),rear)
    assert.deepEqual(read(sun),shadow)
  }
  trees.cull({x:80,y:0,z:0})
  assert.equal(tree.visible,false)
  trees.dispose()
  assert.equal(scene.children.length,0)
})
