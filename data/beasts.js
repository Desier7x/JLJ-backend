export const beastTypes = [
  {
    id: 'qingluan',
    name: '青鸾',
    icon: '🦅',
    element: 'wind',
    displayElement: '风',
    rarity: 'legendary',
    baseStats: { hp: 120, attack: 35, defense: 25, speed: 40 },
    skills: ['疾风斩', '风之庇护', '涅槃重生'],
    description: '传说中的神鸟，能带来好运',
    captureLocation: '君山岛 - 二妃墓'
  },
  {
    id: 'jiaolong',
    name: '蛟龙',
    icon: '🐉',
    element: '水',
    rarity: 'legendary',
    baseStats: { hp: 150, attack: 40, defense: 30, speed: 25 },
    skills: ['龙息', '水之护盾', '翻江倒海'],
    description: '能呼风唤雨的水中神兽',
    captureLocation: '君山岛 - 洞庭庙'
  },
  {
    id: 'qilin',
    name: '麒麟',
    icon: '🦄',
    element: 'fire',
    displayElement: '火',
    rarity: 'legendary',
    baseStats: { hp: 130, attack: 38, defense: 32, speed: 30 },
    skills: ['烈焰击', '火焰护盾', '祥瑞降临'],
    description: '象征吉祥的瑞兽',
    captureLocation: '君山岛 - 柳毅井'
  },
  {
    id: 'tuxian',
    name: '兔仙',
    icon: '🐰',
    element: '草',
    rarity: 'rare',
    baseStats: { hp: 80, attack: 25, defense: 20, speed: 45 },
    skills: ['跳跃攻击', '草丛隐身', '治愈之光'],
    description: '可爱的玉兔精灵',
    captureLocation: '君山岛 - 飞来钟'
  },
  {
    id: 'huhu',
    name: '狐狐',
    icon: '🦊',
    element: '暗',
    rarity: 'rare',
    baseStats: { hp: 90, attack: 30, defense: 18, speed: 42 },
    skills: ['暗影突袭', '魅惑', '九尾分身'],
    description: '神秘的九尾灵狐',
    captureLocation: '君山岛 - 朗吟亭'
  },
  {
    id: 'xiongbao',
    name: '熊宝',
    icon: '🐻',
    element: '土',
    rarity: 'common',
    baseStats: { hp: 110, attack: 28, defense: 35, speed: 15 },
    skills: ['重击', '岩石护盾', '地震'],
    description: '憨厚可爱的小熊',
    captureLocation: '君山岛 - 君山公园入口'
  },
  {
    id: 'linghu',
    name: '灵虎',
    icon: '🐯',
    element: '火',
    rarity: 'rare',
    baseStats: { hp: 100, attack: 38, defense: 22, speed: 38 },
    skills: ['猛虎扑', '烈焰爪', '虎啸'],
    description: '威风凛凛的森林之王',
    captureLocation: '君山岛 - 有缘桥'
  },
  {
    id: 'longma',
    name: '龙马',
    icon: '🐴',
    element: 'wind',
    displayElement: '风',
    rarity: 'legendary',
    baseStats: { hp: 115, attack: 32, defense: 28, speed: 45 },
    skills: ['奔雷', '疾风步', '天马行空'],
    description: '传说中的神马，日行千里',
    captureLocation: '君山岛 - 湘妃祠'
  }
]

export const skillEffects = {
  '疾风斩': { damage: 30, type: 'attack', description: '快速的风系攻击' },
  '风之庇护': { damage: 0, type: 'defense', defense: 20, description: '提升防御力' },
  '涅槃重生': { damage: 0, type: 'heal', heal: 50, description: '恢复大量生命' },
  '龙息': { damage: 35, type: 'attack', description: '强大的龙息攻击' },
  '水之护盾': { damage: 0, type: 'defense', defense: 25, description: '召唤水盾保护' },
  '翻江倒海': { damage: 50, type: 'attack', description: '强力水系技能' },
  '烈焰击': { damage: 32, type: 'attack', description: '炽热的火焰攻击' },
  '火焰护盾': { damage: 0, type: 'defense', defense: 18, description: '火焰防护罩' },
  '祥瑞降临': { damage: 0, type: 'heal', heal: 40, description: '祥瑞之气治愈' },
  '跳跃攻击': { damage: 22, type: 'attack', description: '快速跳跃攻击' },
  '草丛隐身': { damage: 0, type: 'defense', defense: 15, description: '隐身躲避攻击' },
  '治愈之光': { damage: 0, type: 'heal', heal: 30, description: '治愈光芒' },
  '暗影突袭': { damage: 28, type: 'attack', description: '从暗处突袭' },
  '魅惑': { damage: 15, type: 'attack', description: '魅惑敌人' },
  '九尾分身': { damage: 35, type: 'attack', description: '分身攻击' },
  '重击': { damage: 25, type: 'attack', description: '强力重击' },
  '岩石护盾': { damage: 0, type: 'defense', defense: 30, description: '坚固岩石护盾' },
  '地震': { damage: 38, type: 'attack', description: '引发地震' },
  '猛虎扑': { damage: 30, type: 'attack', description: '猛虎猛扑' },
  '烈焰爪': { damage: 28, type: 'attack', description: '燃烧的利爪' },
  '虎啸': { damage: 20, type: 'attack', description: '震慑敌人' },
  '奔雷': { damage: 32, type: 'attack', description: '雷霆一击' },
  '疾风步': { damage: 0, type: 'defense', defense: 12, description: '提升闪避' },
  '天马行空': { damage: 45, type: 'attack', description: '从天而降的攻击' }
}

export const jingShanSpots = [
  { id: 'erfeimu', name: '二妃墓', latitude: 29.3368, longitude: 113.0835 },
  { id: 'dongtingmiao', name: '洞庭庙', latitude: 29.3378, longitude: 113.0815 },
  { id: 'liuyijing', name: '柳毅井', latitude: 29.3385, longitude: 113.0828 },
  { id: 'feilaizhong', name: '飞来钟', latitude: 29.3362, longitude: 113.0818 },
  { id: 'langyinting', name: '朗吟亭', latitude: 29.3380, longitude: 113.0832 },
  { id: 'entrance', name: '君山公园入口', latitude: 29.3355, longitude: 113.0805 },
  { id: 'youyuanqiao', name: '有缘桥', latitude: 29.3372, longitude: 113.0822 },
  { id: 'xiangfeici', name: '湘妃祠', latitude: 29.3390, longitude: 113.0830 }
]

export function getRandomBeast(spotId) {
  const beastsAtSpot = beastTypes.filter(b => {
    const spotName = jingShanSpots.find(s => s.id === spotId)?.name
    return b.captureLocation.includes(spotName || '')
  })
  
  if (beastsAtSpot.length === 0) {
    return null
  }
  
  const randomBeast = beastsAtSpot[Math.floor(Math.random() * beastsAtSpot.length)]
  
  return {
    ...randomBeast,
    uid: Date.now() + Math.random().toString(36).substr(2, 9),
    level: Math.floor(Math.random() * 5) + 1,
    exp: 0,
    currentHp: randomBeast.baseStats.hp,
    maxHp: randomBeast.baseStats.hp,
    stats: { ...randomBeast.baseStats }
  }
}

export function calculateDamage(attacker, defender, skill) {
  const effect = skillEffects[skill]
  if (!effect) return 0
  
  if (effect.type === 'attack') {
    const baseDamage = effect.damage
    const attackBonus = attacker.stats.attack * 0.5
    const defenseReduction = defender.stats.defense * 0.3
    const randomFactor = 0.8 + Math.random() * 0.4
    
    return Math.max(5, Math.floor((baseDamage + attackBonus - defenseReduction) * randomFactor))
  }
  
  return 0
}

export function calculateHeal(beast, skill) {
  const effect = skillEffects[skill]
  if (!effect || effect.type !== 'heal') return 0
  
  return Math.min(effect.heal, beast.maxHp - beast.currentHp)
}

export function calculateDefense(beast, skill) {
  const effect = skillEffects[skill]
  if (!effect || effect.type !== 'defense') return 0
  
  return effect.defense
}