// Compile each module in isolation. The same transform runs once at release
// for the baseline and in the persistent browser worker for changed sources.
export async function factory(path,text,transform){
  if(!path.endsWith('.js')){
    const value=JSON.stringify(text)
    return 'function(module){module.exports='+value+'}'
  }
  // Every street worker runs from a classic blob script in the preview,
  // keyed by its module path. A missing one fails like any absent worker.
  const source=text.replace(/new URL\(\s*(['"])((?:\.\.?\/)+[\w./-]*?\.worker\.js)\1\s*,\s*import\.meta\.url\s*\)/g,
    (_,quote,file)=>'globalThis.__workers['+JSON.stringify(new URL(file,'https://scene.invalid/'+path).pathname.slice(1))+']')
    .replace(/new Worker\((globalThis\.__workers\[[^\]]+\]),\s*\{type:['"]module['"]}\)/g,'new Worker($1)')
  const {code}=await transform(source,{sourcefile:path,target:'es2022',format:'cjs',platform:'browser',
    supported:{'dynamic-import':false},minifyWhitespace:true,legalComments:'none',charset:'utf8',
    define:{'import.meta.env':JSON.stringify({DEV:false,BASE_URL:'./'}),'import.meta.hot':'undefined'}})
  return 'function(module,exports,require){\n'+code+'\n}'
}
export function registry(items){
  return '{\n'+items.map(([path,fn])=>JSON.stringify(path)+':'+fn).join(',\n')+'\n}'
}
