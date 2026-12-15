// This policy is shared by source selection, fresh patches, restored
// patches and the browser compiler. Keep the app shell out of the model.
// The clock, sun, moon and weather follow the time the user set, and the
// device tier and renderer choice are settings as well, so they stay fixed.
const host=/^src\/(?:session|main|settings|preferences|ui|style|clockState|calendar|controls|audio|map|atlas|cartography|nav|simulation|live\/collision|live\/placement|transport|create|preview|bootstrap|interface|solar|lunar|climate|device|render\/index|render\/fallback)(?:[./]|$)/i
// The isolated renderer still runs the protected walk, clock and renderer
// modules from the original project. The model can never patch them.
const runtime=/^src\/(?:nav|create|transport|simulation|solar|lunar|climate|device|render\/(?:index|fallback)|live\/(?:collision|placement)|session\/(?:layer|preview))\.js$/
export const streetFile=path=>sceneFile(path)||runtime.test(path)
export function sceneFile(path){
  if(typeof path!=='string'||path.length>240||path.includes('..')||host.test(path))return false
  if(!/^src\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(?:js|svg|wgsl)$/.test(path))return false
  return !path.split(/[./]/).some(k=>k==='prototype'||Object.hasOwn(Object.prototype,k))
}
