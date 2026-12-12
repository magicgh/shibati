// Compile each module in isolation. The same transform runs once at release
// for the baseline and in the persistent browser worker for changed sources.
export async function factory(path,text,transform){
  if(!path.endsWith('.js')){
    const value=JSON.stringify(text)
    return 'function(module){module.exports='+value+'}'
  }
  const source=text.replace(/new URL\(\s*['"]\.\/(lights|human)\.worker\.js['"]\s*,\s*import\.meta\.url\s*\)/g,
    (_,id)=>'globalThis.__workers.'+id)
    .replace(/new Worker\((globalThis\.__workers\.\w+),\s*\{type:['"]module['"]}\)/g,'new Worker($1)')
  const {code}=await transform(source,{sourcefile:path,target:'es2022',format:'cjs',platform:'browser',
    supported:{'dynamic-import':false},minifyWhitespace:true,legalComments:'none',charset:'utf8',
    define:{'import.meta.env':JSON.stringify({DEV:false,BASE_URL:'./'}),'import.meta.hot':'undefined'}})
  return 'function(module,exports,require){\n'+code+'\n}'
}
export function registry(items){
  return '{\n'+items.map(([path,fn])=>JSON.stringify(path)+':'+fn).join(',\n')+'\n}'
}
