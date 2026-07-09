export const beastTypes = [
  {
    id: 'qingluan',
    name: '青鸾',
    icon: '🦅',
    element: 'gold',
    displayElement: '金',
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
    element: 'water',
    displayElement: '水',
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
    element: 'wood',
    displayElement: '木',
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
    element: 'fire',
    displayElement: '火',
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
    element: 'earth',
    displayElement: '土',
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
    element: 'fire',
    displayElement: '火',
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
    element: 'wood',
    displayElement: '木',
    rarity: 'legendary',
    baseStats: { hp: 115, attack: 32, defense: 28, speed: 45 },
    skills: ['奔雷', '疾风步', '天马行空'],
    description: '传说中的神马，日行千里',
    captureLocation: '君山岛 - 湘妃祠'
  },
  {
    id: 'linghou',
    name: '灵猴',
    icon: '🐒',
    element: 'fire',
    displayElement: '火',
    rarity: 'rare',
    baseStats: { hp: 95, attack: 35, defense: 18, speed: 48 },
    skills: ['如意金箍', '筋斗云', '分身术'],
    description: '活泼机灵的灵猴，擅长武艺',
    captureLocation: '君山岛 - 朗吟亭',
    imageUrl: '/images/beasts/linghou.png'
  }
]

export const qualityTypes = {
  normal: { name: '普通', color: '#9ca3af', multiplier: 1 },
  elite: { name: '精英', color: '#3b82f6', multiplier: 1.2 },
  legendary: { name: '传说', color: '#f59e0b', multiplier: 1.5 }
}

// 灵兽进化状态
export const evolutionStates = {
  baby: { 
    name: '幼年体', 
    color: '#60a5fa', 
    levelRange: [1, 10],
    multiplier: 0.8,
    description: '稚嫩的幼年期，潜力待开发'
  },
  mature: { 
    name: '成熟体', 
    color: '#34d399', 
    levelRange: [11, 30],
    multiplier: 1.2,
    description: '茁壮成长，能力大幅提升'
  },
  awakened: { 
    name: '觉醒体', 
    color: '#f472b6', 
    levelRange: [31, 100],
    multiplier: 1.6,
    description: '完全觉醒，展现真正的力量'
  }
}

// 灵兽天赋系统
export const beastTalents = {
  qingluan: [
    { id: 'speed_bonus', name: '疾风', description: '速度+10%', unlockLevel: 1, statBonus: { speed: 0.1 } },
    { id: 'critical_rate', name: '精准', description: '暴击率+5%', unlockLevel: 10, statBonus: { critRate: 0.05 } },
    { id: 'wind_barrier', name: '风之屏障', description: '受到伤害-10%', unlockLevel: 20, statBonus: { damageReduction: 0.1 } },
    { id: 'phoenix_rebirth', name: '涅槃', description: '死亡时有20%概率复活并恢复50%生命', unlockLevel: 30, special: 'rebirth' }
  ],
  jiaolong: [
    { id: 'water_mastery', name: '控水', description: '水系攻击伤害+15%', unlockLevel: 1, statBonus: { waterDamage: 0.15 } },
    { id: 'hp_bonus', name: '龙血', description: '生命+20%', unlockLevel: 10, statBonus: { hp: 0.2 } },
    { id: 'dragon_scale', name: '龙鳞', description: '防御+15%', unlockLevel: 20, statBonus: { defense: 0.15 } },
    { id: 'tsunami', name: '海啸', description: '攻击时有10%概率触发双倍伤害', unlockLevel: 30, special: 'doubleDamage' }
  ],
  qilin: [
    { id: 'auspicious', name: '祥瑞', description: '战斗结束后恢复10%生命', unlockLevel: 1, special: 'postBattleHeal' },
    { id: 'fire_power', name: '烈焰', description: '火系攻击伤害+20%', unlockLevel: 10, statBonus: { fireDamage: 0.2 } },
    { id: 'divine_protection', name: '神佑', description: '受到致命伤害时有15%概率不死', unlockLevel: 20, special: 'survival' },
    { id: 'holy_aura', name: '圣光', description: '每回合恢复5%生命', unlockLevel: 30, special: 'regeneration' }
  ],
  tuxian: [
    { id: 'agility', name: '灵动', description: '闪避率+10%', unlockLevel: 1, statBonus: { dodgeRate: 0.1 } },
    { id: 'heal_efficiency', name: '治愈', description: '治疗效果+25%', unlockLevel: 10, statBonus: { healEffect: 0.25 } },
    { id: 'nature_blessing', name: '自然祝福', description: '木系技能伤害+15%', unlockLevel: 20, statBonus: { woodDamage: 0.15 } },
    { id: 'moon_power', name: '月华', description: '夜间战斗全属性+10%', unlockLevel: 30, special: 'nightBonus' }
  ],
  huhu: [
    { id: 'charm', name: '魅惑', description: '攻击时有5%概率使敌人眩晕1回合', unlockLevel: 1, special: 'charm' },
    { id: 'shadow_power', name: '暗影', description: '暗系攻击伤害+15%', unlockLevel: 10, statBonus: { shadowDamage: 0.15 } },
    { id: 'nine_tails', name: '九尾', description: '攻击次数+1', unlockLevel: 20, special: 'multiAttack' },
    { id: 'fox_fire', name: '狐火', description: '攻击附带灼烧效果，每回合造成额外伤害', unlockLevel: 30, special: 'burning' }
  ],
  xiongbao: [
    { id: 'tough', name: '坚韧', description: '防御+15%', unlockLevel: 1, statBonus: { defense: 0.15 } },
    { id: 'berserk', name: '狂暴', description: '生命低于30%时攻击+20%', unlockLevel: 10, special: 'berserk' },
    { id: 'earth_power', name: '土系精通', description: '土系技能伤害+20%', unlockLevel: 20, statBonus: { earthDamage: 0.2 } },
    { id: 'unbreakable', name: '金刚不坏', description: '受到伤害-20%', unlockLevel: 30, statBonus: { damageReduction: 0.2 } }
  ],
  linghu: [
    { id: 'ferocity', name: '凶猛', description: '攻击+15%', unlockLevel: 1, statBonus: { attack: 0.15 } },
    { id: 'predator', name: '捕食者', description: '对血量低于50%的敌人伤害+25%', unlockLevel: 10, special: 'predator' },
    { id: 'fire_claw', name: '烈焰爪', description: '攻击附带火焰伤害', unlockLevel: 20, special: 'fireDamage' },
    { id: 'king_of_beasts', name: '兽王', description: '全属性+10%，威慑敌人使其攻击-10%', unlockLevel: 30, special: 'aura' }
  ],
  longma: [
    { id: 'thunder_speed', name: '迅雷', description: '速度+20%', unlockLevel: 1, statBonus: { speed: 0.2 } },
    { id: 'lightning_power', name: '雷电', description: '雷系攻击伤害+20%', unlockLevel: 10, statBonus: { lightningDamage: 0.2 } },
    { id: 'heavenly_step', name: '天步', description: '闪避率+15%', unlockLevel: 20, statBonus: { dodgeRate: 0.15 } },
    { id: 'divine_speed', name: '神速', description: '每回合有30%概率额外行动一次', unlockLevel: 30, special: 'extraTurn' }
  ],
  linghou: [
    { id: 'agility_master', name: '灵活', description: '速度+15%', unlockLevel: 1, statBonus: { speed: 0.15 } },
    { id: 'golden_cudgel', name: '如意金箍', description: '攻击+20%', unlockLevel: 10, statBonus: { attack: 0.2 } },
    { id: 'cloud_step', name: '筋斗云', description: '闪避率+10%，速度+10%', unlockLevel: 20, statBonus: { dodgeRate: 0.1, speed: 0.1 } },
    { id: 'great_sage', name: '齐天大圣', description: '全属性+15%，攻击有15%概率触发暴击', unlockLevel: 30, special: 'sage' }
  ]
}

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
  '天马行空': { damage: 45, type: 'attack', description: '从天而降的攻击' },
  '如意金箍': { damage: 40, type: 'attack', description: '金箍棒横扫' },
  '筋斗云': { damage: 0, type: 'defense', defense: 15, description: '腾云驾雾躲避' },
  '分身术': { damage: 35, type: 'attack', description: '分身围攻' }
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

export function getRandomBeast(spotId, useKunXianSuo = false) {
  const beastsAtSpot = beastTypes.filter(b => {
    const spotName = jingShanSpots.find(s => s.id === spotId)?.name
    return b.captureLocation.includes(spotName || '')
  })
  
  if (beastsAtSpot.length === 0) {
    return null
  }
  
  const randomBeast = beastsAtSpot[Math.floor(Math.random() * beastsAtSpot.length)]
  
  // 根据是否使用捆仙索决定资质
  let quality
  if (useKunXianSuo) {
    // 使用捆仙索：100%传说
    quality = 'legendary'
  } else {
    // 普通抓捕：80%普通，18%精英，2%传说（极小概率）
    const rand = Math.random()
    if (rand < 0.8) {
      quality = 'normal'
    } else if (rand < 0.98) {
      quality = 'elite'
    } else {
      quality = 'legendary'
    }
  }
  
  const qualityMultiplier = qualityTypes[quality].multiplier
  const level = Math.floor(Math.random() * 5) + 1
  const evolutionState = getEvolutionState(level)
  
  return {
    ...randomBeast,
    uid: Date.now() + Math.random().toString(36).substr(2, 9),
    level: level,
    exp: 0,
    quality: quality,
    evolutionState: evolutionState,
    currentHp: Math.floor(randomBeast.baseStats.hp * qualityMultiplier),
    maxHp: Math.floor(randomBeast.baseStats.hp * qualityMultiplier),
    stats: {
      hp: Math.floor(randomBeast.baseStats.hp * qualityMultiplier),
      attack: Math.floor(randomBeast.baseStats.attack * qualityMultiplier),
      defense: Math.floor(randomBeast.baseStats.defense * qualityMultiplier),
      speed: Math.floor(randomBeast.baseStats.speed * qualityMultiplier)
    }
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

// 根据等级获取进化状态
export function getEvolutionState(level) {
  if (level <= 10) return 'baby'
  if (level <= 30) return 'mature'
  return 'awakened'
}

// 获取灵兽的可用天赋
export function getUnlockedTalents(beastId, level) {
  const talents = beastTalents[beastId] || []
  return talents.filter(t => t.unlockLevel <= level)
}

// 计算天赋加成后的属性
export function calculateFinalStats(beast) {
  const baseStats = beast.stats
  const evolutionMult = evolutionStates[beast.evolutionState]?.multiplier || 1
  
  let finalStats = {
    hp: baseStats.hp,
    attack: baseStats.attack,
    defense: baseStats.defense,
    speed: baseStats.speed
  }
  
  // 应用进化加成
  finalStats = {
    hp: Math.floor(finalStats.hp * evolutionMult),
    attack: Math.floor(finalStats.attack * evolutionMult),
    defense: Math.floor(finalStats.defense * evolutionMult),
    speed: Math.floor(finalStats.speed * evolutionMult)
  }
  
  // 应用天赋加成
  const talents = getUnlockedTalents(beast.id, beast.level)
  talents.forEach(talent => {
    if (talent.statBonus) {
      Object.keys(talent.statBonus).forEach(stat => {
        if (finalStats[stat] !== undefined) {
          finalStats[stat] = Math.floor(finalStats[stat] * (1 + talent.statBonus[stat]))
        }
      })
    }
  })
  
  return finalStats
}