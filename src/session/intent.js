// Only scene edits that request motion have to demonstrate it. An explicitly
// sculpted or pictured subject should keep the properties the author asked for.
const staticArt=/静止|静态|海报|画像|玩具|模型车|雕[像塑]|照片|图案|标牌|招牌|标志|\b(toy|poster|drawing|statue|painting|still|static|sign|figurine|photo)\b/i
const building=/添加|生成|一[个只排条串盏盆台张棵组]|新增|摆|放|挂|加|搭|种|\b(add|make|create|build|place|put|set|hang|grow|plant|bring|spawn|give|install|introduce|a|an)\b/i
const changing=/移除|去掉|取消|拆|换成|变成|已有|那[个排只]|替换|\b(remove|replace|existing|change|adjust|fix|delete|take away|repaint)\b/i
const animals=/哈巴|巴哥|八哥犬|狗|小犬|猫|小鸟|鸟儿|飞鸟|鸽|麻雀|燕子|鸭子|小鸡|兔子|松鼠|\b(pugs?|dogs?|cats?|pupp(?:y|ies)|kittens?|birds?|pigeons?|sparrows?|ducks?|rabbits?|squirrel[s]?)\b/i
const people=/行人|路人|老人|老伯|婆婆|大爷|大妈|棒棒|小伙子|男人|女人|人物|个人|NPC|\b(?:people|pedestrians?|residents?|persons?|porters?|passers?-?by|man|woman|walkers?|npcs?)\b/i
const transit=/手扶梯|自动扶梯|电扶梯|自动楼梯|扶手电梯|扶梯|传送带|输送带|自动步道|升降台|升降梯|升降平台|电梯|载人转盘|移动平台|\b(?:escalators?|moving (?:sidewalk|walkway|platform)s?|conveyors?|travelators?|elevators?|lifts?|rideable turntables?)\b/i
const recipes=/哈巴|巴哥|八哥犬|狗|小犬|猫|灯笼|风扇|电扇|盆栽|长[凳椅]|\b(pugs?|dogs?|cats?|pupp(?:y|ies)|kittens?|lanterns?|fan[s]?|potted plants?|bench(?:es)?)\b/i
export function shortContext(prompt){
  return prompt.length<175&&!staticArt.test(prompt)&&(recipes.test(prompt)||people.test(prompt)||transit.test(prompt))&&!changing.test(prompt)
    && !/推车|商店|改造|地图|\b(cart|storefront|market|shop|redesign|factory|map)\b/i.test(prompt)
}
export function expectation(prompt){
  if(staticArt.test(prompt)||changing.test(prompt))return {}
  const living=animals.test(prompt),person=people.test(prompt),transport=transit.test(prompt)
  const animated=living||person||transport||/风扇|电扇|灯笼|盆栽|旋转|转动|会动|飘动|随风|摇[晃摆]|\b(fan[s]?|lanterns?|potted plants?|spinning|turning|sway\w*|flap\w*|flutter\w*|animated?|moving|moves)\b/i.test(prompt)
  const adding=building.test(prompt)||animated
  const light=/发光|亮起|点亮|\b(glow\w*|light\s+up|illuminate\w*)\b/i.test(prompt)
  return {adding,living,animated,light,person,transport}
}

// Only unambiguous history commands are local. A request such as "undo
// the blue paint on the door" still goes to the model as a targeted edit.
export function historyCommand(value){
  const s=String(value).trim().toLowerCase().replace(/[，。！？.!?,]+$/,'')
    .replace(/^(?:请(?:帮我)?|帮我|麻烦(?:你)?|please\s+|can you\s+|could you\s+)/,'')
    .replace(/(?:一下|吧|\s+please)$/,'').replace(/\s+/g,'')
  if(/^(?:撤[销消回]|取消|回退|退回|还原|回到|返回)(?:到)?(?:上次|上一个|上个|上一步|一步|上一次|上一条|刚才的?|最近的?|最后的?|最后一次|最新的?|前一次)?(?:的)?(?:修改|更改|编辑|操作|改动|变动|指令|版本)?$/.test(s)&&!['取消','还原','返回','回到'].includes(s)||
    /^(?:(?:undo|revert|rollback)(?:the|my)?(?:last|previous|mostrecent)?(?:edit|change|step|modification|action|prompt)?|gobackonestep|上一步)$/.test(s))return 'undo'
  if(/^(?:(?:恢复|还原|回到|重置)(?:到)?(?:最初的?|原始的?|默认的?|原来(的)?|原版的?|原)场景|(?:清除|清空|撤销|撤回|移除)(?:所有|全部)(?:修改|编辑|更改|改动)|(?:reset|restore)(?:the)?(?:original|default)?scene|(?:undo|clear|remove)all(?:edits|changes))$/.test(s))return 'reset'
  return null
}
