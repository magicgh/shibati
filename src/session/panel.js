import './editor.css'
const labels={
  zh:{
    title:'实时编辑场景',close:'关闭',prompt:'描述想做的修改',hint:'在小面馆门口放一张旧竹凳，旁边摆一盆薄荷…',
    options:'接口设置',provider:'API Base',key:'API Key',model:'Model',modelHint:'模型名称',
    privacy:'单次编辑原版场景。提示、视角和相关源码会发给你选择的 API。密钥和改动仅保存在本次标签页会话。',apply:'应用修改',clear:'清除密钥',reset:'恢复原场景',cancel:'取消',
    project:'读取原版场景',search:'定位街景与代码',edit:'等待模型补丁',check:'校验补丁',compile:'在浏览器编译',trial:'试运行新场景',test:'检查画面与移动',done:'已应用',
    failed:'未能运行修改，已保留当前场景。',timeout:'处理超时，未应用新修改。',expired:'原项目已更新，之前的修改不再适用。',storage:'浏览器没有可用的会话存储空间。',unwired:'改动未连接到场景。'
  },
  en:{
    title:'Edit scene',close:'Close',prompt:'Describe your edit',hint:'Place an old bamboo stool and a pot of mint outside the noodle shop…',
    options:'API settings',provider:'API Base',key:'API Key',model:'Model',modelHint:'Model name',
    privacy:'Each edit starts from the original scene. Your prompt, view and relevant code go to your chosen API. The key and edits stay in this tab’s session.',apply:'Apply edit',clear:'Clear key',reset:'Reset scene',cancel:'Cancel',
    project:'Loading the original scene',search:'Finding relevant code',edit:'Waiting for the patch',check:'Checking the patch',compile:'Compiling in your browser',trial:'Starting the edited scene',test:'Testing the frame and movement',done:'Applied',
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
  el.setAttribute('aria-labelledby','editTitle')
  el.innerHTML=`
    <header><h1 id="editTitle" data-word="title"></h1><button class="close" id="closeEdit"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6"/></svg></button></header>
    <textarea id="editPrompt" maxlength="6000" rows="3" autocomplete="off" autofocus></textarea>
    <details id="apiOptions">
      <summary data-word="options"></summary>
      <fieldset>
        <label><span data-word="provider"></span><input id="apiBase" type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://…/v1" maxlength="2048"></label>
        <label><span data-word="key"></span><input id="apiKey" type="password" autocomplete="off" spellcheck="false" maxlength="8192" placeholder="••••••••"></label>
        <label><span data-word="model"></span><input id="apiModel" autocomplete="off" maxlength="300" spellcheck="false"></label>
      </fieldset>
    </details>
    <p class="edit-privacy" data-word="privacy"></p>
    <div id="editSteps" role="status" hidden>
      <div class="edit-state"><span id="editStage"></span><span id="editPercent"></span></div>
      <progress id="editProgress" value="0" max="1" aria-labelledby="editStage"></progress>
    </div>
    <div id="editError" role="alert"></div>
    <div class="edit-actions">
      <button id="clearKey" data-word="clear"></button><button id="resetEdit" data-word="reset" hidden></button>
      <button id="cancelEdit" data-word="cancel" hidden></button>
      <button id="applyEdit"><span data-word="apply"></span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h14m-6-6 6 6-6 6"/></svg></button>
    </div>`
  document.body.appendChild(el)
  const fields=Object.fromEntries([...el.querySelectorAll('[id]')].map(v=>[v.id,v]))
  function translate(lang){
    const text=labels[lang]
    btn.setAttribute('aria-label',text.title)
    btn.title=text.title
    el.querySelectorAll('[data-word]').forEach(v=>v.textContent=text[v.dataset.word])
    fields.closeEdit.setAttribute('aria-label',text.close)
    fields.editPrompt.setAttribute('aria-label',text.prompt)
    fields.editPrompt.placeholder=text.hint
    fields.apiModel.placeholder=text.modelHint
    return text
  }
  return {el,btn,translate,...fields}
}
