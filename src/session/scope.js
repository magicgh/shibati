// This policy is shared by source selection, fresh patches, restored
// patches and the browser compiler. Keep the app shell out of the model.
const host=/^src\/(?:session|main|settings|preferences|ui|style|clockState|calendar|controls|audio|map|atlas|cartography|nav|simulation|live\/collision|live\/placement|transport|create|preview|bootstrap|interface)(?:[./]|$)/i
export function sceneFile(path){
  if(typeof path!=='string'||path.length>240||path.includes('..')||host.test(path))return false
  if(!/^src\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(?:js|svg|wgsl)$/.test(path))return false
  return !path.split(/[./]/).some(k=>k==='prototype'||Object.hasOwn(Object.prototype,k))
}
