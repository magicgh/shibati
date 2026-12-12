// Presets only supply an address and protocol. A selection never starts a
// request, fetches a model list or sends the key to an alternate provider.
export const providers={
  openai:'https://api.openai.com/v1',
  claude:'https://api.anthropic.com/v1',
  gemini:'https://generativelanguage.googleapis.com/v1beta',
  openrouter:'https://openrouter.ai/api/v1',
  compatible:''
}
export function apiHeaders(provider,key){
  if(provider==='claude')return {'x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'}
  if(provider==='gemini')return {'x-goog-api-key':key}
  return {Authorization:'Bearer '+key}
}
export function apiBody(provider,model,system,user,responses){
  if(provider==='claude')return {model,system,max_tokens:8192,messages:[{role:'user',content:user}]}
  if(provider==='gemini')return {
    systemInstruction:{parts:[{text:system}]},contents:[{role:'user',parts:[{text:user}]}],
    generationConfig:{responseMimeType:'application/json'}
  }
  if(responses)return {model,instructions:system,input:user,store:false}
  const data={model,messages:[{role:'system',content:system},{role:'user',content:user}]}
  // Several third-party Chat Completions servers reject the 'store' option.
  if(provider==='openai')data.store=false
  return data
}
export function nativeText(raw,provider){
  if(provider==='claude'){
    if(['max_tokens','refusal','pause_turn'].includes(raw?.stop_reason))return ''
    return Array.isArray(raw?.content)?raw.content.filter(c=>c?.type==='text').map(c=>c.text).join(''):''
  }
  if(provider==='gemini'){
    const first=raw?.candidates?.[0]
    if(first?.finishReason&&first.finishReason!=='STOP')return ''
    const parts=first?.content?.parts
    return Array.isArray(parts)?parts.filter(c=>!c?.thought&&typeof c?.text==='string').map(c=>c.text).join(''):''
  }
  return ''
}
