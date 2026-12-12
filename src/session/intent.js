// Only scene edits that request motion have to demonstrate it. An explicitly
// sculpted or pictured subject should keep the properties the author asked for.
const staticArt=/静止|静态|海报|画像|玩具|模型车|雕[像塑]|照片|图案|标牌|招牌|标志|\b(toy|poster|drawing|statue|painting|still|static|sign|figurine|photo)\b/i
const building=/添加|生成|一[个只排条串盏盆台张棵组]|新增|摆|放|挂|加|搭|种|\b(add|make|create|build|place|put|set|hang|grow|plant|bring|spawn|give|install|introduce|a|an)\b/i
const changing=/移除|去掉|取消|拆|换成|变成|已有|那[个排只]|替换|\b(remove|replace|existing|change|adjust|fix|delete|take away|repaint)\b/i
const animals=/哈巴|巴哥|八哥犬|狗|小犬|猫|小鸟|鸟儿|飞鸟|鸽|麻雀|燕子|鸭子|小鸡|兔子|松鼠|\b(pugs?|dogs?|cats?|pupp(?:y|ies)|kittens?|birds?|pigeons?|sparrows?|ducks?|rabbits?|squirrel[s]?)\b/i
const recipes=/哈巴|巴哥|八哥犬|狗|小犬|猫|灯笼|风扇|电扇|盆栽|长[凳椅]|\b(pugs?|dogs?|cats?|pupp(?:y|ies)|kittens?|lanterns?|fan[s]?|potted plants?|bench(?:es)?)\b/i
export function shortContext(prompt){
  return prompt.length<175&&!staticArt.test(prompt)&&recipes.test(prompt)&&!changing.test(prompt)
    && !/推车|商店|改造|地图|\b(cart|storefront|market|shop|redesign|factory|map)\b/i.test(prompt)
}
export function expectation(prompt){
  if(staticArt.test(prompt)||changing.test(prompt))return {}
  const living=animals.test(prompt)
  const animated=living||/风扇|电扇|灯笼|盆栽|旋转|转动|会动|飘动|随风|摇[晃摆]|\b(fan[s]?|lanterns?|potted plants?|spinning|turning|sway\w*|flap\w*|flutter\w*|animated?|moving|moves)\b/i.test(prompt)
  const adding=building.test(prompt)||animated
  const light=/发光|亮起|点亮|\b(glow\w*|light\s+up|illuminate\w*)\b/i.test(prompt)
  return {adding,living,animated,light}
}
