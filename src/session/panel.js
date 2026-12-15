import './editor.css'
const labels={
  zh:{
    noBuilding:'没有找到这栋建筑。请对准要移除的楼房，或写出店名。',
    title:'实时场景编辑',nothing:'没有可以撤销的修改。',retry:'正在修正未通过的修改',notice:'如果验证失败，会将失败原因发送给模型修正一次，可能产生额外费用。',score:'本次会话已通过',fixed:'修正后通过',
    walking:'新增行人没有可行走的路线。',transport:'该物件缺少可用的承载面或出入口。',collision:'实物碰撞或通行检查未通过。',compileError:'未通过代码编译检查。',close:'关闭',prompt:'描述想做的修改',hint:'想修改什么？',
    options:'API 设置',missing:'尚未配置 API，请先在设置中填写接口地址、密钥和模型 ID。',service:'服务商',compatible:'其他 OpenAI 兼容接口',provider:'API Base',key:'API Key',model:'模型 ID',modelHint:'模型 ID',
    save:'完成',apply:'发送',clear:'清除密钥',reset:'恢复原场景',cancel:'取消',
    project:'读取原版场景',search:'定位街景与代码',edit:'等待模型补丁',check:'校验补丁',compile:'在浏览器编译',trial:'试运行新场景',test:'检查画面与移动',done:'已应用',
    position:'视野内没有合适的落脚点，请面向较宽的平台或梯段。',still:'新增的部件没有实际运动，已保留原场景。',detail:'新增模型缺少完整的造型或关节，未应用。',lighting:'没有检测到随光照变化的效果，未应用。',weather:'植物、布料或悬挂物没有随风摆动，未应用。',
    failed:'未能运行修改，已保留当前场景。',timeout:'处理超时，未应用新修改。',expired:'原项目已更新，之前的修改不再适用。',storage:'浏览器没有可用的会话存储空间。',unwired:'改动未连接到场景。'
  },
  en:{
    noBuilding:'Building not found. Face the building or name the shop.',
    title:'Real-time scene editing',nothing:'There are no edits to undo.',retry:'Repairing the edit',notice:'If a scene check fails, one repair request may incur an additional provider charge.',score:'Passed this session',fixed:'after repair',
    walking:'The new pedestrian has no walking route.',transport:'The moving surface needs a usable entrance and a working ride.',collision:'The solid object or route failed the collision check.',compileError:'The new code did not compile.',close:'Close',prompt:'Describe your edit',hint:'What would you like to change?',
    options:'API settings',missing:'API not configured. Enter the base URL, key and model ID in Settings.',service:'Provider',compatible:'Other OpenAI-compatible',provider:'API Base',key:'API Key',model:'Model ID',modelHint:'Model ID',
    save:'Done',apply:'Send',clear:'Clear key',reset:'Reset scene',cancel:'Cancel',
    project:'Loading the original scene',search:'Finding relevant code',edit:'Waiting for the patch',check:'Checking the patch',compile:'Compiling in your browser',trial:'Starting the edited scene',test:'Testing the frame and movement',done:'Applied',
    position:'No suitable placement in view. Face a wider landing or flight of steps.',still:'The new parts did not move. The scene is unchanged.',detail:'The addition lacked a complete mesh or articulated joints.',lighting:'The new lights did not respond to the time of day.',weather:'The plants, fabric or hanging parts did not move in the wind. The scene is unchanged.',
    failed:'The edit could not run. Your current view is unchanged.',timeout:'Timed out. The new edit was not applied.',expired:'The project has changed. This session edit no longer applies.',storage:'Session storage is unavailable or full.',unwired:'The change is not connected to the scene.'
  }
}

export function panel(){
  const btn=document.createElement('button')
  btn.id='edit'
  btn.className='round'
  btn.setAttribute('aria-haspopup','dialog')
  btn.setAttribute('aria-controls','editPanel')
  btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 21 1.1-4.5L15.7 5l3.3 3.3L7.4 19.9 3 21Zm10.5-13.8 3.3 3.3M6.4 2v6.5M3.15 5.25h6.5M18.4 14.5v6m-3-3h6"/></svg>'
  document.getElementById('tools').prepend(btn)
  const el=document.createElement('dialog')
  el.id='editPanel'
  const closeIcon='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6"/></svg>'
  el.innerHTML=`
    <div class="composer">
      <textarea id="editPrompt" rows="1" maxlength="6000" autocomplete="off" autofocus></textarea>
      <button id="applyEdit"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 20V4m-7 7 7-7 7 7"/></svg></button>
      <button id="cancelEdit" hidden><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="1.4" fill="currentColor"/></svg></button>
    </div>
    <div id="editSteps" role="status" hidden>
      <div class="edit-state"><span id="editStage"></span><span id="editPercent"></span></div>
      <progress id="editProgress" value="0" max="1" aria-labelledby="editStage"></progress>
    </div>
    <div id="editError" role="alert"></div>`
  const openApi=document.getElementById('openApi')
  openApi.hidden=false
  const apiOptions=document.createElement('dialog')
  apiOptions.id='apiOptions'
  apiOptions.setAttribute('aria-labelledby','apiTitle')
  apiOptions.innerHTML=`
    <header><h1 id="apiTitle" data-word="options"></h1><button class="close" id="closeApi">${closeIcon}</button></header>
    <label><span data-word="service"></span><select id="apiProvider">
      <option value="openai">OpenAI</option>
      <option value="claude">Claude</option>
      <option value="gemini">Gemini</option>
      <option value="openrouter">OpenRouter</option>
      <option value="compatible" data-word="compatible"></option>
    </select></label>
    <label><span data-word="provider"></span><input id="apiBase" type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://…/v1" maxlength="2048" autofocus></label>
    <label><span data-word="key"></span><input id="apiKey" type="password" autocomplete="off" spellcheck="false" maxlength="8192" placeholder="••••••••"></label>
    <label><span data-word="model"></span><input id="apiModel" autocomplete="off" maxlength="300" spellcheck="false"></label>
    <p class="api-note" data-word="notice"></p><div class="api-note" id="editStats" hidden></div>
    <div id="apiError" role="alert"></div>
    <div class="api-actions"><button id="clearKey" data-word="clear"></button><button id="saveApi" data-word="save"></button></div>`
  document.body.append(el,apiOptions)
  const fields={apiOptions,openApi}
  for(const dialog of [el,apiOptions]){
    for(const field of dialog.querySelectorAll('[id]'))fields[field.id]=field
  }
  function resize(){
    const input=fields.editPrompt
    input.style.height='auto'
    input.style.height=input.scrollHeight+'px'
    fields.applyEdit.disabled=!input.value.trim()||input.disabled
  }
  fields.editPrompt.addEventListener('input',resize)
  el.addEventListener('toggle',()=>{if(el.open)resize()})
  function translate(lang){
    const text=labels[lang]
    btn.setAttribute('aria-label',text.title)
    btn.title=text.title
    el.setAttribute('aria-label',text.title)
    for(const dialog of [el,apiOptions])dialog.querySelectorAll('[data-word]').forEach(v=>v.textContent=text[v.dataset.word])
    for(const [button,key] of [[fields.closeApi,'close'],[fields.applyEdit,'apply'],[fields.cancelEdit,'cancel']]){
      button.setAttribute('aria-label',text[key])
      button.title=text[key]
    }
    fields.editPrompt.setAttribute('aria-label',text.prompt)
    fields.editPrompt.placeholder=text.hint
    fields.apiModel.placeholder=text.modelHint
    return text
  }
  return {el,btn,translate,resize,...fields}
}
