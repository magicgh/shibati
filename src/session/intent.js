// Interpret the operation separately from its result. The old subject
// selects a placement. Only properties of the result need verification.
const staticArt=/静止|静态|海报|画像|玩具|模型车|雕[像塑]|照片|图案|标牌|招牌|标志|\b(toy|poster|drawing|statue|painting|still|static|sign|figurine|photo)\b/i
const animals=/哈巴|巴哥|八哥犬|狗|小犬|猫|小鸟|鸟儿|飞鸟|鸽|麻雀|燕子|鸭子|小鸡|兔子|松鼠|\b(pugs?|dogs?|cats?|pupp(?:y|ies)|kittens?|birds?|pigeons?|sparrows?|ducks?|rabbits?|squirrels?)\b/i
const people=/行人|路人|老人|老伯|婆婆|大爷|大妈|棒棒|小伙子|男人|女人|人物|个人|NPC|\b(?:people|pedestrians?|residents?|persons?|porters?|passers?-?by|man|woman|walkers?|npcs?)\b/i
const transit=/手扶梯|自动扶梯|电扶梯|自动楼梯|扶手电梯|扶梯|传送带|输送带|自动步道|升降台|升降梯|升降平台|电梯|载人转盘|移动平台|\b(?:escalators?|moving (?:sidewalk|walkway|platform)s?|conveyors?|travelators?|elevators?|lifts?|rideable turntables?)\b/i
const recipes=/哈巴|巴哥|八哥犬|狗|小犬|猫|灯笼|风扇|电扇|盆栽|长[凳椅]|\b(pugs?|dogs?|cats?|pupp(?:y|ies)|kittens?|lanterns?|fans?|potted plants?|bench(?:es)?)\b/i
const creating=/添加|生成|新增|再[来做摆放加造挂]|新加|添[上个一]|摆[上个放]|放[上一个两]|挂[上一个两]|加[上个一只]|搭|种[上一个]|一[个只排条串盏盆台张棵组]|\b(?:add|create|build|place|put|hang|grow|spawn|install|introduce|another|new|(?:make|paint|draw|design) (?:a|an|some))\b|^(?:a|an)\s/i
const changing=/移除|去掉|删除|取消|拆|换|替换|搬|挪|移到|移至|移动(?!平台)|改|涂|染|上色|调整|调快|旋转(?=.{0,12}\d+\s*(?:度|°))|放大|缩小|已有|刚才|之前|原来|刚加|现有|这[个排只台盏]|那[个排只台盏]|第[一二三四五六七八九十\d]|[把将让给它]|\b(?:change|repaint|paint|recolou?r|colou?r|adjust|fix|replace|resize|scale|swap|convert|edit|modify|move|relocate|shift|reposition|bring|rotate|animate|remove|delete|turn|existing|previous|earlier|first|last|original|it|this|that|the)\b/i
const dropping=/移除|删除|去掉|移走|拿走|清除|拆[除掉]|删掉|不要了|\b(remove|delete|erase|take away|get rid of)\b/i
const motion=/旋转|转动|转起来|动起来|走动|行走|来回|奔跑|会动|飘动|随风|摇[晃摆]|动画|自动运行|\b(spin(?:s|ning)?|rotat\w*|turning|sway\w*|flap\w*|flutter\w*|animat\w*|motion|moving|moves|walk(?:s|ing)?|run(?:s|ning)?)\b/i
const animateExisting=/动起来|活过来|让.+(?:动|跑|走|转)|\b(?:animate|bring .+ to life|make .+ (?:move|walk|run|spin))\b/i

function describe(prompt){
  const text=String(prompt??'').normalize('NFKC').trim()
    .replace(/^(?:请你?|帮我|麻烦|能否|给我|可以)+/,'')
  const swap=text.match(/^(.*?)(?:[替更]?换[成作为]|[改变转]为|[改变做涂刷染]成|改造成)(.+)$/i)||
    text.match(/^(.*?(?:删除|移除|去掉|删掉).+?)(?:再|然后)(?:加上|添加|加)(.+)$/)||
    text.match(/^(.*?\b(?:replace|swap|change|convert|turn|transform|remove|delete)\b.+?)\s+(?:with|by|into|for|to|and add)\s+(.+)$/i)
  let subject=swap?.[1]??text
  if(/挪|搬|移|\b(move|bring|put|place|relocate|shift|reposition)\b/i.test(subject)){
    subject=subject.split(/(?:到|至|往)|\s+(?:to|by|beside|near|next to|behind|in front of|towards?)\s+/i)[0]
  }
  if(/\b(paint|repaint|colou?r|recolou?r|dye|tint)\b/i.test(subject)){
    subject=subject.replace(/\s+(?:(?:a|an)\s+)?(?:different colou?r|red|pink|yellow|orange|green|blue|grey|gray|black|white|brown|purple|#\w+)\s*[.!]?$/i,'')
  }
  const removing=!swap&&dropping.test(text)
  const relocate=/[挪移动放搬摆拿带][^。]*?(?:到|至|在)(?:我|玩家|当前|现在|这)?的?(?:这里|这儿|我?眼前|我?面前|跟前|当前位置|所在位置)|\b(?:move|bring|put|place|relocate|shift|reposition)\b.+\b(here|to me|in front of me|to my (?:current )?(?:position|location)|where I am)\b/i.test(text)
  const first=creating.exec(text),edit=changing.exec(text)
  const property=/加[上入点]*(?:动画|动作|碰撞)|\badd (?:an? )?(?:motion|animation|collision|movement)\b/i.test(text)
  const definite=/\b(?:put|place|hang|install)\s+(?:the|that|this|my|it|existing)\b|把.+[挂放摆]/i.test(text)
  const revision=!!swap||removing||definite||property||!!edit&&(!first||edit.index<first.index)
  // A destination or an existing neighbour is not itself being animated.
  const goal=(swap?.[2]??(revision?subject:text)).split(/\s+(?:beside|next to|behind|near|in front of)\s+/i)[0]
  const explicit=animateExisting.test(goal)
  const orientation=/(?:旋转|转动|转过|rotate|turn)\D{0,30}\d+(?:\.\d+)?\s*(?:°|度|degrees?)/i.test(goal)
  const still=staticArt.test(goal)&&!explicit
  const living=!still&&animals.test(goal),person=!still&&people.test(goal),transport=!still&&transit.test(goal)
  const light=/发光|亮起|点亮|\b(glow\w*|lights? up|illuminate\w*)\b/i.test(goal)
  const animated=!still&&(living||person||transport||explicit||motion.test(goal)&&!orientation||
    /风扇|电扇|灯笼|盆栽|\b(fans?|lanterns?|potted plants?)\b/i.test(goal))
  const adding=!revision&&(!!first||animated||recipes.test(goal))
  const collision=/碰撞|实体|挡住|不能穿|防穿模|\b(solid|collision|collider|collide|impassable|block passage)\b/i.test(goal)
  const style=/颜?色|配色|材质|大小|速度|高低|^(?:#|0x)?[\da-f]{6}$|\b(colou?r|texture|size|speed|red|blue|green|black|white|yellow|purple|grey|gray)\b/i.test(goal)
  const propertyChange=style||/速度|颜色|材质|大小|方向|\b(?:speed|colou?r|texture|size|direction)\b/i.test(subject)
  const replacing=!!swap&&(!propertyChange||living||person||transport||recipes.test(goal)||/一[个只台张棵]/.test(goal)||/\b(?:replace|swap)\b/i.test(text))
  const expect=removing?{adding:false,removing:true}:{adding,living,person,transport,animated,light,collision}
  if(relocate&&revision&&!removing)expect.relocate=true
  if(!removing&&(still||replacing))expect.replace=true
  return {subject,expect}
}
export const expectation=prompt=>describe(prompt).expect
export const targetSubject=prompt=>describe(prompt).subject
export function shortContext(prompt){
  return prompt.length<175&&!staticArt.test(prompt)&&(recipes.test(prompt)||people.test(prompt)||transit.test(prompt))&&expectation(prompt).adding
    && !/推车|挑担|扁担|箩筐|商店|改造|地图|\b(cart|storefront|market|shop|redesign|factory|map)\b/i.test(prompt)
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
