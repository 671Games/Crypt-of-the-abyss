'use strict';
// ═══ Склеп Бездны — data.js ═══
// Чистые данные данжнроллера на открытой d20-механике: классы, заклинания,
// предметы, бестиарий (открытая d20-система), этажи, таблицы лута.
// Без DOM и побочных эффектов — грузится движком и интерфейсом.

// ─── характеристики ───
const ABIL = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
const ABIL_RU = {
  str: 'Сила', dex: 'Ловкость', con: 'Телосложение',
  int: 'Интеллект', wis: 'Мудрость', cha: 'Харизма',
};
const ABIL_SHORT = { str: 'СИЛ', dex: 'ЛОВ', con: 'ТЕЛ', int: 'ИНТ', wis: 'МДР', cha: 'ХАР' };
const mod = s => Math.floor((s - 10) / 2);   // модификатор характеристики

// типы урона (d20) по-русски
const DMG_RU = {
  slashing: 'рубящий', piercing: 'колющий', bludgeoning: 'дробящий',
  fire: 'огнём', cold: 'холодом', necrotic: 'некротическим', psychic: 'психическим',
  poison: 'ядом', thunder: 'громом', lightning: 'молнией', radiant: 'излучением', acid: 'кислотой', force: 'силой',
  // lightning — для Бронзового дракона (v=20261221e): дыхание «Молния» 11d6
};

// ─── прогрессия ───
// Уровни 1–5 — «базовая» прогрессия (5-й уровень ≈ 5-й этаж подземелья);
// после 5-го уровни идут бесконечно: каждый уровень даёт +XP_STEP опыта и
// усиливает способности героя (+1 кубик урона/лечения за уровень свыше 5-го).
const MAX_LEVEL = 5;
const MAX_HARD_LEVEL = 99;
const SORC_PTS_CAP = 10;
const XP_THRESHOLDS = [0, 300, 900, 2400, 11000];  // накопленный опыт для уровней 2..5 (5-й уровень — к 4–5 этажу)
const XP_ANCHORS = [[5, 13500], [10, 44000], [15, 104500], [20, 190000], [25, 315500],
  [30, 500000], [40, 857000], [50, 1368000], [60, 1863200], [70, 2435200],
  [80, 2750000], [99, 3985000]];   // [99] поднят: L99 к 80–90 этажу; [20] поднят 112000→190000:
const xpForLevel = lvl => {
  if (lvl < MAX_LEVEL) return XP_THRESHOLDS[lvl];
  if (lvl >= MAX_HARD_LEVEL) return XP_ANCHORS[XP_ANCHORS.length - 1][1];
  for (let i = 0; i < XP_ANCHORS.length - 1; i++) {
    const a = XP_ANCHORS[i], b = XP_ANCHORS[i + 1];
    if (lvl <= b[0]) return Math.round(a[1] + (b[1] - a[1]) * (lvl - a[0]) / (b[0] - a[0]));
  }
  return XP_ANCHORS[XP_ANCHORS.length - 1][1];
};
const profBonus = lvl => lvl >= 17 ? 6 : lvl >= 13 ? 5 : lvl >= 9 ? 4 : lvl >= 5 ? 3 : 2;  // бонус мастерства (прогрессия d20)

// ─── устройство подземелья ───
// 9-я комната каждого этажа — страж этажа (босс); 10-я — святилище (торговец + фонтан);
// прочие комнаты с шансом 20% — особые (сундук / торговец / фонтан).
const ROOMS_PER_FLOOR = 10;          // комнат на этаж
const ROOM_BOSS_IN_FLOOR = 9;        // страж этажа (босс) — 9-я комната этажа
const ROOM_SANCTUARY_IN_FLOOR = 10;  // святилище — 10-я комната этажа
const ROOM_SPECIAL_CHANCE = 0.20;
const VAULT_FLOOR = 15;              // финальный именованный этаж: дракон-босс и сокровищница

const CLASSES = {
  fighter: {
    name: 'Воин', ico: '⚔️', hd: 10, saves: ['str', 'con'],
    armors: ['light', 'medium', 'heavy'],
    tagline: 'Стойкий мастер оружия в латах',
    desc: 'Живая стена подземелья: высокая броня, второе дыхание, Пламенный клинок и взрывная скорость атак. Начинает с кольчугой, щитом и длинным мечом.',
    style: { name: 'Стиль боя: Оборона', desc: '+1 к КД' },
    features: [
      { id: 'secondwind', name: 'Второе дыхание', lvl: 1, act: 'bonus',
        desc: 'Бонусным действием: восстановите 1d10 + уровень хитов. 1 раз за привал.' },
      { id: 'flameblade', name: 'Пламенный клинок', lvl: 1, act: 'bonus',
        desc: 'Бонусным действием: воспламените оружие до конца боя — при каждом попадании дополнительно 1d4 урона огнём, +1 кубик за каждые два уровня. Два раза за привал.' },
      { id: 'actionsurge', name: 'Всплеск действий', lvl: 2, act: 'free',
        desc: 'Бесплатно: в этом ходу вы совершаете ещё одно действие (действие, умение или заклинание) — ничего не тратя. 1 раз за привал.' },
      { id: 'extraattack', name: 'Дополнительная атака', lvl: 5, act: 'passive',
        desc: 'Каждым действием атаки вы совершаете две атаки.' },
    ],
    start: { weapon: 'longsword', armor: 'chainmail', shield: 'shield', gold: 20, extra: ['heal'] },
    spells: {},
    slots: {},
  },
  paladin: {
    name: 'Паладин', ico: '🛡️', hd: 10, saves: ['str', 'cha'], castAb: 'cha',
    armors: ['light', 'medium', 'heavy'],
    tagline: 'Святой воин, несущий кару тьме',
    desc: 'Тяжёлая броня, божественная кара (тратит ячейки на +2d8 урона) и ладони света. Игровое правило: одна ячейка 1-го круга уже на 1-м уровне.',
    features: [
      { id: 'smite', name: 'Божественная кара', lvl: 1, act: 'onhit',
        desc: 'После попадания оружием по ближнему бою: бонусным действием потратьте ячейку — +2d8 урона излучением за её уровень; свыше 5-го — +1d8 за уровень. К урону добавляется модификатор заклинательной способности (ХАР).' },
      { id: 'layonhands', name: 'Возложение рук', lvl: 1, act: 'action',
        desc: 'Действие: излейте свет — восстановите хиты из запаса (10 × уровень). Запас восстанавливается после длинного отдыха и растёт на +10 за левелап.' },
      { id: 'extraattack', name: 'Дополнительная атака', lvl: 5, act: 'passive',
        desc: 'Каждым действием атаки вы совершаете две атаки.' },
    ],
    start: { weapon: 'warhammer', armor: 'chainmail', shield: 'shield', gold: 20, extra: ['heal'] },
    spells: {
      1: ['bless', 'shieldoffaith', 'divinefavor', 'curewounds'],
    },
    // ячеек: [1-й круг, 2-й круг, ...] — игровое правило: 1 ячейка на 1-м уровне
    slots: { 1: [1, 0], 2: [2, 0], 3: [3, 0], 4: [3, 0], 5: [4, 2] },
  },
  rogue: {
    name: 'Плут', ico: '🗡️', hd: 8, saves: ['dex', 'int'],
    armors: ['light', 'medium'],
    tagline: 'Тень в броне чужаков, удар из темноты',
    desc: 'Хрупкий, но смертоносный: засада добавляет кость урона, а ловкие действия дают прятки и отступления бонусным действием.',
    features: [
      { id: 'sneak', name: 'Засада', lvl: 1, act: 'passive',
        desc: 'Первое попадание каждым ходом кинжалом, рапирой или луком — +1d6 урона (с 3 ур. +2d6, с 5 ур. +3d6, свыше 5-го — +1d6 за уровень). Игровое упрощение: срабатывает всегда.' },
      { id: 'hide', name: 'Спрятаться', lvl: 2, act: 'bonus',
        desc: 'Ловкие действия: бонусным действием растворяетесь в тенях — следующая атака с преимуществом.' },
      { id: 'disengage', name: 'Отступить', lvl: 2, act: 'bonus',
        desc: 'Ловкие действия: бонусным действием отступаете — следующая атака врага по вам с помехой.' },
      { id: 'uncanny', name: 'Невероятный уклон', lvl: 5, act: 'reaction',
        desc: 'Реакция: автоматически уменьшает урон от одной физической атаки врага по вам вдвое (раз в раунд). Урон со спасброском (заклинания, дыхание) не уменьшается — по правилам d20 уклон работает только по броскам атаки (v=20261214a).' },
      { id: 'extraattack', name: 'Дополнительная атака', lvl: 5, act: 'passive',
        desc: 'Каждым действием атаки вы совершаете две атаки.' },
    ],
    start: { weapon: 'rapier', armor: 'leather', extra: ['shortbow', 'heal'], gold: 25 },
    spells: {},
    slots: {},
  },
  bard: {
    name: 'Бард', ico: '🎵', hd: 8, saves: ['dex', 'cha'], castAb: 'cha',
    armors: ['light', 'medium'],
    tagline: 'Клинок и песня против тьмы',
    desc: 'Вдохновение добавляет кость к броскам, колкое слово глушит клинки врагов, а песни лечат. Полный заклинатель (ХАР).',
    features: [
      { id: 'recover', name: 'Медитация', lvl: 1, act: 'action',
        desc: 'Действие: успокаивающая мелодия — восстановите 1d8 (+1d8 за каждые 2 уровня) + уровень + ХАР хитов и одну ячейку заклинаний. 2 раза за привал.' },
      { id: 'inspiration', name: 'Вдохновение барда', lvl: 1, act: 'bonus',
        desc: 'Бонусным действием: бросьте кость вдохновения (d6) — добавьте её к следующему броску атаки или спасброска. Использований: модификатор ХАР (мин. 1) за длинный отдых.' },
      { id: 'inspiringsong', name: 'Вдохновляющая мелодия', lvl: 2, act: 'passive',
        desc: 'Когда вы используете «Вдохновение барда», мелодия также лечит вас на 1d4 + ваш уровень + мод. ХАР хитов.' },
      { id: 'cuttingwords', name: 'Колкое слово', lvl: 3, act: 'reaction',
        desc: 'Реакция (автоматически, раз в раунд): когда враг атакует вас, вычтите 1d4 из его броска атаки.' },
      { id: 'bidie', name: 'Кость вдохновения d8', lvl: 5, act: 'passive',
        desc: 'Кость вдохновения становится d8.' },
      { id: 'extraattack', name: 'Дополнительная атака', lvl: 5, act: 'passive',
        desc: 'Каждым действием атаки вы совершаете две атаки.' },
    ],
    start: { weapon: 'rapier', armor: 'leather', extra: ['heal'], gold: 25 },
    spells: {
      0: ['viciousmockery'],
      1: ['healingword', 'dissonantwhispers'],
      2: ['shatter', 'invisibility'],
      3: ['flameshield'],
    },
    slots: { 1: [2, 0, 0], 2: [3, 0, 0], 3: [4, 2, 0], 4: [4, 3, 0], 5: [4, 3, 2] },
  },
  sorcerer: {
    name: 'Чародей', ico: '✨', hd: 6, saves: ['con', 'cha'], castAb: 'cha',
    armors: ['light'],
    tagline: 'Магия крови, рождённая в бездне',
    desc: 'Хрупок, но несёт чистую стихийную мощь: огненные шары, отражения и очки колдовства — перегрузка заклинаний, переплавка ячеек и второе заклинание в том же ходу.',
    features: [
      { id: 'recover', name: 'Медитация', lvl: 1, act: 'action',
        desc: 'Действие: сосредоточение на магии крови — восстановите 1d8 (+1d8 за каждые 2 уровня) + уровень + ХАР хитов и одну ячейку заклинаний. 2 раза за привал.' },
      { id: 'fontmagic', name: 'Источник магии', lvl: 2, act: 'passive',
        desc: 'Очки колдовства = уровень, но не более 10 (восполняются привалом и отдыхом). «Перегрузка»: потратьте от 1 до всех очков (±селектор в окне заклинаний) — +1d6 силового урона за очко. «Переплавка»: 2 очка → ячейка 1-го круга (умение «Переплавка» в меню «Умения»). «Второе заклинание»: после первого заклинания в ходу потратьте очко — сотворите второе заклинание в том же ходу.' },
      { id: 'melt', name: 'Переплавка', lvl: 2, act: 'action',
        desc: 'Действие: переплавьте 2 очка колдовства в одну ячейку 1-го круга. Нужна хотя бы одна уже потраченная ячейка 1-го круга — пока все ячейки целы, переплавлять нечего.' },
      { id: 'quicken', name: 'Ускоренное заклинание', lvl: 3, act: 'action',
        desc: '1 раз за привал: сотворите заклинание 1-го круга бонусным действием.' },
    ],
    start: { weapon: 'dagger', extra: ['heal'], gold: 30 },
    spells: {
      0: ['firebolt'],
      1: ['shield', 'burninghands'],
      2: ['mistystep', 'abysschains'],
      3: ['fireball'],
    },
    slots: { 1: [2, 0, 0], 2: [3, 0, 0], 3: [4, 2, 0], 4: [4, 3, 0], 5: [4, 3, 2] },
  },
};

// ─── заклинания (игровая выборка из d20-системы) ───
// act: действие; target: enemy | self | allEnemies; save: {ab, half};
// heal: строка кости с @cha; conc: длительность в раундах; eff: эффекты.
const SPELLS = {
  firebolt: { name: 'Огненный снаряд', lvl: 0, act: 'action', target: 'enemy',
    attack: 'cha', dmg: { d: '1d10', t: 'fire' },
    desc: 'Дальная атака заклинанием: 1d10 + ХАР урона огнём.' },
  viciousmockery: { name: 'Злая насмешка', lvl: 0, act: 'action', target: 'enemy',
    save: { ab: 'wis' }, dmg: { d: '1d10', t: 'psychic' }, eff: { enemyDisadvNext: 1 },
    desc: 'Спасбросок МДР: 1d10 + ХАР психической урона, и следующая атака врага — с помехой.' },
  healingword: { name: 'Лечащее слово', lvl: 1, act: 'bonus', target: 'self',
    heal: '1d4+@cha', desc: 'Бонусным действием: восстановите 1d4 + модификатор ХАР хитов.' },
  curewounds: { name: 'Лечение ран', lvl: 1, act: 'action', target: 'self',
    heal: '1d8+@cha', desc: 'Восстановите 1d8 + модификатор ХАР хитов.' },
  dissonantwhispers: { name: 'Диссонантный шёпот', lvl: 1, act: 'action', target: 'enemy',
    save: { ab: 'wis', half: 1 }, dmg: { d: '3d6', t: 'psychic' },
    desc: 'Спасбросок МДР: 3d6 + ХАР психической урона (половина при успехе).' },
  bless: { name: 'Благословение', lvl: 1, act: 'action', target: 'self', conc: 10,
    eff: { bless: 10 },
    desc: 'На 10 ходов: +1d4 к броскам атаки и спасброскам.' },
  shieldoffaith: { name: 'Щит веры', lvl: 1, act: 'action', target: 'self', conc: 10,
    eff: { acBonus: 2 },
    desc: 'На 10 ходов: +2 к КД.' },
  divinefavor: { name: 'Божественная благодать', lvl: 1, act: 'action', target: 'self', conc: 10,
    eff: { favor: 10 },
    desc: 'На 10 ходов: атаки оружием наносят +1d4 урона излучением.' },
  shield: { name: 'Щит', lvl: 1, act: 'bonus', target: 'self',
    eff: { shieldBuff: 1 },
    desc: 'Бонусным действием: +2 к КД до конца боя. Тратит ячейку 1-го круга, основное действие остаётся (например, атака).' },
  burninghands: { name: 'Огненные ладони', lvl: 1, act: 'action', target: 'allEnemies',
    save: { ab: 'dex', half: 1 }, dmg: { d: '3d6', t: 'fire' },
    desc: 'Все враги: спасбросок ЛОВ, 3d6 + ХАР урона огнём (половина при успехе).' },
  shatter: { name: 'Дребезги', lvl: 2, act: 'action', target: 'allEnemies',
    save: { ab: 'con', half: 1 }, dmg: { d: '3d6', t: 'thunder' },
    desc: 'Все враги: спасбросок ТЕЛ, 3d6 + ХАР урона громом (половина при успехе).' },
  mirrorimage: { name: 'Отражения', lvl: 2, act: 'action', target: 'self',
    eff: { images: 3 },
    desc: 'Три иллюзорных двойника: до конца боя каждый третий удар врага попадает в двойника (промах).' },
  mistystep: { name: 'Туманный шаг', lvl: 2, act: 'bonus', target: 'self',
    eff: { mistyFlee: 1 },
    desc: 'Бонусным действием: гарантированный побег в предыдущую комнату — без проверки. Твари ждут возвращения с теми же ранами. Не работает в первой комнате и в секции трёх дверей.' },
  abysschains: { name: 'Оковы бездны', lvl: 2, act: 'action', target: 'enemy',
    eff: { enemyParalyze: 1 },
    desc: 'Оковы, рождённые в бездне: один враг парализован и теряет следующий ход. Без спасброска.' },
  invisibility: { name: 'Невидимость', lvl: 2, act: 'action', target: 'self', conc: 10,
    eff: { invis: 10 },
    desc: 'На 10 ходов: атаки врагов по вам — с помехой.' },
  flameshield: { name: 'Огненный щит', lvl: 3, act: 'action', target: 'self', conc: 10,
    eff: { fireShield: 10 },
    desc: 'На 10 ходов: пламя опоясывает вас — сопротивление урону холодом, а враг, попавший по вам в ближнем бою, получает 2d6 урона огнём.' },
  fireball: { name: 'Огненный шар', lvl: 3, act: 'action', target: 'allEnemies',
    save: { ab: 'dex', half: 1 }, dmg: { d: '8d6', t: 'fire' },
    desc: 'Все враги: спасбросок ЛОВ, 8d6 + ХАР урона огнём (половина при успехе).' },
};

const FEATS = {
  master_armor:   { name: 'Мастер брони',        desc: '+1 к КД.' },
  alert:          { name: 'Бдительный',          desc: '+5 к инициативе.' },
  tough:          { name: 'Живучий',             desc: '+2 к максимуму хитов за каждый уровень.' },
  weapon_master:  { name: 'Мастер оружия',       desc: '+2 к урону оружием.' },
  elemental_tough:{ name: 'Стойкий к стихиям',   desc: 'Сопротивление урону огнём и холодом — весь такой урон вдвое меньше.' },
  mage_slayer:    { name: 'Магоубийца',          desc: 'Преимущество на спасброски против особых атак и эффектов врагов (яд, паралич, взгляд, песня, дыхание, проклятие, заклинания Бездны).' },
  keen_caster:    { name: 'Меткий заклинатель',  desc: '+2 к броскам атаки заклинаниями и +1 к сложности их спасбросков.' },
  armor_light:    { name: 'Лёгкая броня',        desc: 'Умение носить лёгкую броню. Если класс уже владеет этим типом — вместо этого +1 к КД.' },
  armor_medium:   { name: 'Средняя броня',       desc: 'Умение носить среднюю броню. Если класс уже владеет этим типом — вместо этого +1 к КД.' },
  armor_heavy:    { name: 'Тяжёлая броня',       desc: 'Умение носить тяжёлую броню. Если класс уже владеет этим типом — вместо этого +1 к КД.' },
};
const FEAT_CLASS_BAN = {
  elemental_tough: ['fighter', 'paladin', 'rogue'],
  keen_caster:     ['fighter', 'paladin', 'rogue'],
  armor_light:     ['fighter', 'paladin', 'bard', 'rogue'],
  armor_medium:    ['fighter', 'paladin', 'sorcerer'],
  armor_heavy:     ['bard', 'sorcerer', 'rogue'],
};

const MAGIC_ENEMIES_PCT = 40;
const MAGIC_EARLY_PCT = 20;
// тип урона → способность спасброска — по конвенции бестиария: огонь→ЛОВ, холод→ТЕЛ,
// некротика→ТЕЛ, психика→МДР
const ABYSS_SPELLS = [
  { name: 'Инфернальный луч', t: 'fire',     save: 'dex' },
  { name: 'Ледяные иглы',     t: 'cold',     save: 'con' },
  { name: 'Удар гнили',       t: 'necrotic', save: 'con' },
  { name: 'Ментальный шип',   t: 'psychic',  save: 'wis' },
];

const CLASS_ENEMY_PCT = 25;
const CLASS_ENEMIES = {
  fighter:  { id: 'rustedbaron', from: 6, to: 13 },  // контр: resist рубящему + оцепеняющий удар
  paladin:  { id: 'erarkh',      from: 6, to: 13 },  // контр: resist дробящему + анафема/гимн
  rogue:    { id: 'padalshchik', from: 1, to: 6 },   // добыча: vuln колющему (рапира/лук), слабая
  bard:     { id: 'sirena',      from: 4, to: 9 },   // добыча: vuln психика/гром (заклинания барда)
  sorcerer: { id: 'ashworm',     from: 4, to: 10 },  // добыча: vuln огонь (заклинания чародея)
};

// ─── оружие ───
// finesse: ЛОВ вместо СИЛ; ranged: ЛОВ; twohand: две руки; versatile: длинный меч двумя руками.
const WEAPONS = {
  dagger: { name: 'Кинжал', dmg: '1d4', t: 'piercing', finesse: 1, price: 2, tier: 0 },
  rapier: { name: 'Рапира', dmg: '1d8', t: 'piercing', finesse: 1, price: 25, tier: 1 },
  battleaxe: { name: 'Боевой топор', dmg: '1d8', t: 'slashing', versatile: '1d10', price: 10, tier: 0 },
  longsword: { name: 'Длинный меч', dmg: '1d8', t: 'slashing', versatile: '1d10', price: 15, tier: 0 },
  warhammer: { name: 'Боевой молот', dmg: '1d10', t: 'bludgeoning', versatile: '1d12', price: 15, tier: 1 },
  greataxe: { name: 'Секира', dmg: '1d12', t: 'slashing', twohand: 1, price: 30, tier: 1 },
  shortbow: { name: 'Короткий лук', dmg: '1d6', t: 'piercing', ranged: 1, price: 25, tier: 0 },
  longbow: { name: 'Длинный лук', dmg: '1d8', t: 'piercing', ranged: 1, price: 50, tier: 1 },
  staff: { name: 'Посох', dmg: '1d6', t: 'bludgeoning', versatile: '1d8', price: 2, tier: 1, spell: 1 },
  scepter: { name: 'Жезл', dmg: '1d6', t: 'bludgeoning', price: 40, tier: 2, spell: 1 },
  abyss_scepter: { name: 'Жезл Бездны', dmg: '1d8', t: 'bludgeoning', price: 150, tier: 3, spell: 1 },
};

// ─── броня ───
// base: базовый КД; dex: добавляется ЛОВ; dexmax: предел добавки ЛОВ;
// cat: категория (лёгкая/средняя/тяжёлая) — профиции классов и черт брони (engine.js).
const ARMORS = {
  leather: { name: 'Кожаный доспех', base: 11, dex: 1, price: 10, tier: 0, cat: 'light' },
  studded: { name: 'Проволочный доспех', base: 12, dex: 1, price: 45, tier: 0, cat: 'light' },
  scale: { name: 'Чешуйчатый доспех', base: 14, dex: 1, dexmax: 5, price: 50, tier: 1, cat: 'medium' },
  chainmail: { name: 'Кольчуга', base: 16, dex: 0, price: 75, tier: 1, cat: 'medium' },
  plate: { name: 'Латы', base: 18, dex: 0, price: 300, tier: 3, cat: 'heavy' },
};

const SHIELDS = {
  shield: { name: 'Щит', price: 10, tier: 0 },
};
const SHIELD_PLUS_CAP = { rare: 3, unique: 4 };   // обычный (rarity=null) — +2 (КД 3)
const ODDMENTS = {
  cloak: { name: 'Дорожный плащ', slot: 'cloak', ac: 1, price: 15, tier: 0 },
  ringprot: { name: 'Кольцо защиты', slot: 'ring', ac: 1, saves: 1, price: 150, tier: 2 },
};

// ─── талисманы: падают только с боссов, не продаются и не покупаются ───
const TALISMANS = {
  immortal: { name: 'Талисман бессмертия', price: 0 },
};

const POTIONS = {
  heal:    { name: 'Зелье лечения', heal: '2d4+2', perLv: 2, price: 30, tier: 0 },
  healgr:  { name: 'Зелье большего лечения', heal: '4d4+4', perLv: 5, price: 70, tier: 1 },
  healsup: { name: 'Зелье превосходного лечения', heal: '8d4+8', perLv: 9, price: 140, tier: 2 },
  life:    { name: 'Зелье жизни', heal: 'full', perLv: 0, price: 600, tier: 3, full: true, merchantOnly: true },
};

// ─── свитки: читаются действием, творят своё заклинание без ячеек и без знания
// класса; сгорают при прочтении. Дают доступ к магии тем, кто его не знает. ───
const SCROLLS = {
  scrollcure:     { name: 'Свиток «Лечение ран»', spell: 'curewounds', price: 60,  tier: 0 },
  scrollshatter:  { name: 'Свиток «Дребезги»', spell: 'shatter',     price: 130, tier: 1 },
  scrollfireball: { name: 'Свиток «Огненный шар»', spell: 'fireball',   price: 220, tier: 2 },
};

// ─── бестиарий (стат-блоки открытой d20-системы, слегка адаптированы под игру) ───
// attacks[].count — число атак мультиатаки; onHit.save — спасбросок игрока.
// special: regen | breath | song | gaze | fortitude.
const ENEMIES = {
  rat: {
    name: 'Крыса гигантская', cr: '1/4', xp: 50, ac: 10, hp: 7, init: 2,
    attacks: [{ name: 'Укус', bonus: 4, dmg: '1d4+2', t: 'piercing',
      onHit: { save: { ab: 'con', dc: 11 }, extra: { d: '1d4', t: 'poison' },
        note: 'Яд: при провале спасброска ТЕЛ ещё 1d4 урона ядом' } }],
    sprite: 'rat', size: 0.8, gold: [1, 4], tier: 1,
    traits: ['CR 1/4 · Ядовитый укус (спасбросок ТЕЛ)'],
  },
  kobold: {
    name: 'Кобольд', cr: '1/8', xp: 25, ac: 9, hp: 5, init: 2,
    attacks: [{ name: 'Укус', bonus: 2, dmg: '1d4', t: 'piercing' }],
    pack: 1,
    sprite: 'kobold', size: 0.75, gold: [1, 4], tier: 1,
    traits: ['CR 1/8 · Стая: преимущество, пока жив хотя бы один союзник'],
  },
  bandit: {
    name: 'Бандит', cr: '1/8', xp: 25, ac: 10, hp: 11, init: 1,
    attacks: [
      { name: 'Скимитар', bonus: 3, dmg: '1d6+1', t: 'slashing' },
      { name: 'Лёгкий арбалет', bonus: 3, dmg: '1d8+1', t: 'piercing', ranged: 1 },
    ],
    sprite: 'bandit', size: 1, gold: [3, 8], tier: 1,
    traits: ['CR 1/8 · Бывший наёмник'],
  },
  skeleton: {
    name: 'Скелет', cr: '1/4', xp: 50, ac: 10, hp: 13, init: 2,
    attacks: [
      { name: 'Короткий меч', bonus: 4, dmg: '1d6+2', t: 'piercing' },
      { name: 'Короткий лук', bonus: 4, dmg: '1d6+2', t: 'piercing', ranged: 1 },
    ],
    vuln: ['bludgeoning'],
    sprite: 'skeleton', size: 1, gold: [2, 6], tier: 1,
    traits: ['CR 1/4 · Уязвимость к дробящему урону'],
  },
  zombie: {
    name: 'Зомби', cr: '1/4', xp: 50, ac: 8, hp: 22, init: -1,
    attacks: [{ name: 'Удар', bonus: 2, dmg: '1d6+1', t: 'bludgeoning' }],
    special: [{ type: 'fortitude' }],
    sprite: 'zombie', size: 1, gold: [2, 6], tier: 1,
    traits: ['CR 1/4 · Стойкость нежити: при 0 хитов спасбросок ТЕЛ (5 + полученный урон), чтобы остаться на 1 хите'],
  },
  goblin: {
    name: 'Гоблин', cr: '1/4', xp: 50, ac: 11, hp: 7, init: 2,
    attacks: [
      { name: 'Скимитар', bonus: 4, dmg: '1d6+2', t: 'slashing' },
      { name: 'Короткий лук', bonus: 4, dmg: '1d6+2', t: 'piercing', ranged: 1 },
    ],
    sprite: 'goblin', size: 0.8, gold: [3, 8], tier: 1,
    traits: ['CR 1/4 · Ловкач'],
  },
  orc: {
    name: 'Орк', cr: '1/2', xp: 100, ac: 11, hp: 15, init: 1,
    attacks: [{ name: 'Секира', bonus: 5, dmg: '1d12+3', t: 'slashing' }],
    sprite: 'orc', size: 1.1, gold: [4, 10], tier: 2,
    traits: ['CR 1/2 · Агрессивный берсерк'],
  },
  hobgoblin: {
    name: 'Хобгоблин', cr: '1/2', xp: 100, ac: 12, hp: 18, init: 2,
    attacks: [{ name: 'Длинный меч', bonus: 3, dmg: '1d8+1', t: 'slashing' }],
    sprite: 'hobgoblin', size: 1, gold: [4, 10], tier: 2,
    traits: ['CR 1/2 · Дисциплинированный воин в кольчуге'],
  },
  ghoul: {
    name: 'Гуль', cr: '1', xp: 200, ac: 10, hp: 22, init: 2,
    attacks: [{ name: 'Когти', bonus: 4, dmg: '1d4+2', t: 'slashing', count: 2,
      onHit: { save: { ab: 'con', dc: 11 }, effect: 'paralysis', dur: 1,
        note: 'При провале спасброска ТЕЛ — парализован на ход' } }],
    sprite: 'ghoul', size: 1, gold: [5, 12], tier: 2,
    traits: ['CR 1 · Парализующие когти (спасбросок ТЕЛ)'],
  },
  harpy: {
    name: 'Гарпия', cr: '1', xp: 200, ac: 10, hp: 38, init: 2,
    attacks: [{ name: 'Когти', bonus: 5, dmg: '1d4+3', t: 'slashing', count: 2 }],
    special: [{ type: 'song', name: 'Завораживающая песня', dc: 11, save: 'wis', once: 1,
      note: 'Раз за бой: спасбросок МДР или вы очарованы и пропускаете следующий ход' }],
    sprite: 'harpy', size: 1.05, gold: [5, 12], tier: 2,
    traits: ['CR 1 · Песня очаровывает раз за бой'],
  },
  anaconda: {
    name: 'Гигантский паук', cr: '1', xp: 200, ac: 11, hp: 30, init: 3,
    attacks: [{ name: 'Укус', bonus: 4, dmg: '1d10+4', t: 'piercing' }],
    sprite: 'spider', size: 1.9, gold: [5, 12], tier: 2,
    traits: ['CR 1 · Склеповый гигантский паук'],
  },
  spiderVenom: {
    name: 'Ядовитый паук', cr: '2', xp: 450, ac: 12, hp: 34, init: 3,
    attacks: [{ name: 'Ядовитый укус', bonus: 5, dmg: '1d8+4', t: 'poison',
      onHit: { save: { ab: 'con', dc: 12 }, effect: 'poisoned', dur: 2,
        note: 'При провале спасброска ТЕЛ — отравлены: −2 к атакам на 2 хода' } }],
    sprite: 'spiderVenom', size: 1.9, gold: [8, 18], tier: 3,
    traits: ['CR 2 · Ядовитый укус: спасбросок ТЕЛ (СЛ 12) или −2 к атакам на 2 хода'],
  },
  spiderToxic: {
    name: 'Токсичный паук', cr: '3', xp: 700, ac: 13, hp: 46, init: 3,
    attacks: [{ name: 'Токсичный укус', bonus: 6, dmg: '1d10+5', t: 'poison',
      onHit: { save: { ab: 'con', dc: 13 }, effect: 'poisoned', dur: 3,
        note: 'При провале спасброска ТЕЛ — отравлены: −2 к атакам на 3 хода' } }],
    sprite: 'spiderToxic', size: 2.1, gold: [12, 24], tier: 4,
    traits: ['CR 3 · Токсичный укус: спасбросок ТЕЛ (СЛ 13) или −2 к атакам на 3 хода'],
  },
  spiderBoss: {
    name: 'Серебряный паук', cr: '5', xp: 1800, ac: 15, hp: 90, init: 4,
    attacks: [{ name: 'Серебряный укус', bonus: 8, dmg: '2d8+5', t: 'piercing',
      onHit: { save: { ab: 'con', dc: 15 }, effect: 'poisoned', dur: 3,
        note: 'При провале спасброска ТЕЛ — отравлены: −2 к атакам на 3 хода' } }],
    sprite: 'spiderSilver', size: 2.4, gold: [40, 80], tier: 5, boss: 1, nameKind: 'beast',
    traits: ['Босс 6-го этажа · Серебряный шёлк: спасбросок ТЕЛ (СЛ 15) или −2 к атакам на 3 хода'],
  },
  specter: {
    name: 'Призрак', cr: '1', xp: 200, ac: 11, hp: 22, init: 3,
    attacks: [{ name: 'Вытягивание жизни', bonus: 4, dmg: '3d6+2', t: 'necrotic' }],
    sprite: 'specter', size: 1, gold: [5, 12], tier: 2,
    traits: ['CR 1 · Некротическое вытягивание жизни'],
  },
  erinni: {
    name: 'Эриния', cr: '2', xp: 450, ac: 11, hp: 22, init: 3,
    attacks: [{ name: 'Жало', bonus: 5, dmg: '1d4+4', t: 'poison',
      onHit: { save: { ab: 'con', dc: 12 }, effect: 'poisoned', dur: 2,
        note: 'При провале спасброска ТЕЛ — отравлены: −2 к атакам на 2 хода' } }],
    sprite: 'erinni', size: 0.95, gold: [8, 18], tier: 3,
    traits: ['CR 2 · Ядовитое жало (спасбросок ТЕЛ)'],
  },
  ghast: {
    name: 'Гуль-трупоед', cr: '2', xp: 450, ac: 12, hp: 39, init: 2,
    attacks: [{ name: 'Когти', bonus: 4, dmg: '1d6+2', t: 'slashing', count: 2,
      onHit: { save: { ab: 'con', dc: 11 }, effect: 'paralysis', dur: 1,
        note: 'При провале спасброска ТЕЛ — парализован на ход' } }],
    sprite: 'ghast', size: 1.05, gold: [8, 18], tier: 3,
    traits: ['CR 2 · Парализующие когти (спасбросок ТЕЛ)'],
  },
  mummy: {
    name: 'Мумия', cr: '3', xp: 700, ac: 11, hp: 58, init: -1,
    attacks: [{ name: 'Гнилостный удар', bonus: 5, dmg: '2d8+3', t: 'necrotic',
      onHit: { save: { ab: 'con', dc: 12 }, effect: 'curse', dur: 10,
        note: 'Проклятие гнили: при провале спасброска ТЕЛ — −2 к атакам и спасброскам на 10 ходов' } }],
    sprite: 'mummy', size: 1.1, gold: [10, 22], tier: 3,
    traits: ['CR 3 · Проклятие гнили (спасбросок ТЕЛ)'],
  },
  vampire_spawn: {
    name: 'Отродье вампира', cr: '6', xp: 700, ac: 14, hp: 72, init: 3, etype: 'undead',
    sexNames: { m: 'Отродье вампира', f: 'Отродье вампира' },
    attacks: [
      { name: 'Укус', bonus: 8, dmg: '1d10+4', t: 'piercing', vamp: 50 },
      { name: 'Когти', bonus: 7, dmg: '1d6+3', t: 'slashing', count: 2 },
    ],
    special: [{ type: 'hypnosis', name: 'Вампирский гипноз', dc: 14, save: 'wis', recharge: [5, 6],
      note: 'Перезарядка 5–6: спасбросок МДР или очарованы — пропускаете следующий ход (не чаще раза за бой)' }],
    sprite: 'vampire', spriteFamily: 'vampire', size: 1.6, gold: [25, 60], tier: 4,
    traits: ['CR 6 · Вампиризм: укус лечит на 50% нанесённого урона · Гипноз (перезарядка 5–6, раз за бой)'],
  },
  vampire: {
    name: 'Вампир', cr: '7', xp: 1000, ac: 17, hp: 142, init: 3, etype: 'undead',
    sexNames: { m: 'Вампир', f: 'Вампирша' },
    attacks: [
      { name: 'Укус', bonus: 9, dmg: '1d10+5', t: 'piercing', vamp: 60 },
      { name: 'Когти', bonus: 8, dmg: '1d6+4', t: 'slashing', count: 2 },
    ],
    special: [{ type: 'hypnosis', name: 'Вампирский гипноз', dc: 15, save: 'wis', recharge: [5, 6],
      note: 'Перезарядка 5–6: спасбросок МДР или очарованы — пропускаете следующий ход (не чаще раза за бой)' }],
    sprite: 'vampire', spriteFamily: 'vampire', size: 1.7, gold: [40, 90], tier: 5,
    traits: ['CR 7 · Вампиризм: укус лечит на 60% нанесённого урона · Гипноз (перезарядка 5–6, раз за бой)'],
  },
  vampire_lord: {
    name: 'Лорд вампиров', cr: '12', xp: 3600, ac: 17, hp: 195, init: 2, etype: 'undead',
    namePool: {
      m: ['Влад Сосунеску', 'Димитар Норд Упыряну', 'Флореан Наклыкану', 'Адриан Вурдаласку',
        'Милош Клыкович', 'Гнилош Дикович', 'Владимир Венокус', 'Осин Колов', 'Боен Гробов',
        'Чиприан Чесноческу', 'Грязнис Домогайтис'],
      f: ['Домна Сосунеску', 'Милена Вурдалеску', 'Заря Упыряна', 'Драгана Гробова',
        'Милуша Чесноческу', 'Яра Венокус', 'Виора Домогайте', 'Рада Наклыкану'],
    },
    attacks: [
      { name: 'Укус', bonus: 12, dmg: '2d8+6', t: 'piercing', vamp: 75 },
      { name: 'Когти', bonus: 11, dmg: '1d8+5', t: 'slashing', count: 2 },
    ],
    special: [
      { type: 'summon', name: 'Призыв родни', count: [1, 2], summonId: 'vampire', once: 1,
        note: 'Раз в бой, бонусным действием: призывает 1–2 вампиров (особенность всех лордов)' },
      { type: 'hypnosis', name: 'Вампирский гипноз', dc: 16, save: 'wis', recharge: [5, 6],
        note: 'Перезарядка 5–6: спасбросок МДР или очарованы — пропускаете следующий ход (не чаще раза за бой)' },
    ],
    sprite: 'vampire', spriteFamily: 'vampire', size: 1.9, tier: 5, boss: 1, gold: [80, 180],
    traits: ['Лорд вампиров · Вампиризм: укус лечит на 75% нанесённого урона · Гипноз (перезарядка 5–6, раз за бой) · Призыв родни (раз в бой, бонусное действие: 1–2 вампира)'],
  },
  basilisk: {
    name: 'Василиск', cr: '3', xp: 700, ac: 12, hp: 45, init: 1,
    attacks: [{ name: 'Укус', bonus: 4, dmg: '1d8+2', t: 'piercing' }],
    special: [{ type: 'gaze', name: 'Каменный взгляд', dc: 12, save: 'con', cd: 2,
      note: 'Каждый второй ход: спасбросок ТЕЛ или скованность на 1 ход (не чаще раза за бой)' }],
    sprite: 'basilisk', size: 1, gold: [10, 22], tier: 3,
    traits: ['CR 3 · Каменный взгляд: скованность на ход (раз за бой)'],
  },
  troll: {
    name: 'Тролль', cr: '5', xp: 1800, ac: 14, hp: 64, init: 1,
    attacks: [
      { name: 'Укус', bonus: 6, dmg: '1d8+4', t: 'piercing' },
      { name: 'Когти', bonus: 6, dmg: '1d8+4', t: 'slashing' },
    ],
    special: [{ type: 'regen', amt: 4,
      note: 'Регенерация 5-15% макс. хита в начале хода (с 4-го этажа; ниже — +2 хита), пока не получил урон огнём или кислотой с прошлого хода' }],
    sprite: 'troll', size: 1.5, gold: [15, 40], tier: 4, nameKind: 'giant',
    traits: ['CR 5 · Регенерация 5-15% макс.хита/ход с 4-го этажа (ниже — +2/ход; сбрасывается огнём и кислотой)'],
  },
  fire_elemental: {
    name: 'Огненный элементаль', cr: '5', xp: 1800, ac: 13, hp: 66, init: 3,
    attacks: [{ name: 'Огненное касание', bonus: 6, dmg: '2d6+4', t: 'fire' }],
    vuln: ['cold'],
    sprite: 'fireelemental', size: 1.2, gold: [15, 40], tier: 4,
    traits: ['Босс этажей 4, 8 и 12 · CR 5 · Уязвимость к холоду'],
  },
  ogre: {
    name: 'Огр', cr: '2', xp: 450, ac: 12, hp: 59, init: 0,
    attacks: [{ name: 'Дубина', bonus: 4, dmg: '1d10+4', t: 'bludgeoning' }],
    sprite: 'ogre', size: 1.4, gold: [20, 50], tier: 2, boss: 1, nameKind: 'giant',
    traits: ['Босс 1-го этажа · Дубина огромен'],
  },
  werewolf: {
    name: 'Оборотень', cr: '3', xp: 700, ac: 13, hp: 58, init: 3,
    attacks: [{ name: 'Когти', bonus: 4, dmg: '1d6+2', t: 'slashing', count: 2 }],
    sprite: 'werewolf', size: 1.3, gold: [25, 60], tier: 3, boss: 1, nameKind: 'beast',
    traits: ['Босс 2-го этажа · Мультиатака двумя когтями'],
  },
  young_white_dragon: {
    name: 'Молодой белый дракон', cr: '6', xp: 2300, ac: 16, hp: 110, init: 1,
    attacks: [
      { name: 'Укус', bonus: 6, dmg: '1d10+4', t: 'piercing' },
      { name: 'Когти', bonus: 6, dmg: '1d6+4', t: 'slashing', count: 2 },
    ],
    special: [{ type: 'breath', name: 'Ледяное дыхание', dmg: '9d6', t: 'cold', dc: 16, save: 'dex',
      recharge: [5, 6],
      note: 'Перезарядка 5–6: спасбросок ЛОВ, 9d6 урона холодом (половина при успехе)' }],
    vuln: ['fire'],
    sprite: 'dragon', size: 1.7, gold: [40, 90], tier: 4, boss: 1, nameKind: 'dragon',
    traits: ['Босс 10-го этажа · Ледяное дыхание (перезарядка 5–6)'],
  },
  ancient_white_dragon: {
    name: 'Древний белый дракон', cr: '13', xp: 8000, ac: 19, hp: 805, init: 1,
    attacks: [
      { name: 'Укус', bonus: 15, dmg: '1d10+9', t: 'piercing' },
      { name: 'Когти', bonus: 15, dmg: '1d6+8', t: 'slashing', count: 2 },
      { name: 'Удар хвоста', bonus: 15, dmg: '1d8+9', t: 'bludgeoning' },
    ],
    special: [{ type: 'breath', name: 'Ледяной буран', dmg: '13d6', t: 'cold', dc: 19, save: 'dex',
      recharge: [5, 6],
      note: 'Перезарядка 5–6: спасбросок ЛОВ, 13d6 урона холодом (половина при успехе)' }],
    vuln: ['fire'],
    sprite: 'dragon', size: 2.3, gold: [200, 400], tier: 5, boss: 1, nameKind: 'dragon',
    traits: ['Босс 15-го этажа (финальный) · Ледяной буран 13d6 (перезарядка 5–6) · Уязвим к огню'],
  },
  bronze_dragon: {
    name: 'Бронзовый дракон', cr: '10', xp: 3000, ac: 18, hp: 150, init: 1, etype: 'dragon',
    attacks: [
      { name: 'Укус', bonus: 10, dmg: '1d10+5', t: 'piercing' },
      { name: 'Когти', bonus: 10, dmg: '1d6+5', t: 'slashing', count: 2 },
      { name: 'Удар хвоста', bonus: 10, dmg: '1d8+5', t: 'bludgeoning' },
    ],
    special: [{ type: 'breath', name: 'Молния', dmg: '11d6', t: 'lightning', dc: 17, save: 'dex',
      recharge: [5, 6],
      note: 'Перезарядка 5–6: спасбросок ЛОВ, 11d6 урона молнией (половина при успехе)' }],
    resist: ['lightning'],
    sprite: 'dragon_bronze', size: 1.9, gold: [70, 150], tier: 5, boss: 1, nameKind: 'dragon',
    traits: ['Дракон Бездны · Молния 11d6 (перезарядка 5–6) · Сопротивление молнии'],
  },
  red_dragon: {
    name: 'Красный дракон', cr: '12', xp: 4200, ac: 19, hp: 190, init: 0, etype: 'dragon',
    attacks: [
      { name: 'Укус', bonus: 12, dmg: '1d10+6', t: 'piercing' },
      { name: 'Когти', bonus: 12, dmg: '1d6+6', t: 'slashing', count: 2 },
      { name: 'Удар хвоста', bonus: 12, dmg: '1d8+6', t: 'bludgeoning' },
    ],
    special: [{ type: 'breath', name: 'Огненное дыхание', dmg: '12d6', t: 'fire', dc: 18, save: 'dex',
      recharge: [5, 6],
      note: 'Перезарядка 5–6: спасбросок ЛОВ, 12d6 урона огнём (половина при успехе)' }],
    resist: ['fire'],
    sprite: 'dragon_red', size: 2.0, gold: [100, 220], tier: 5, boss: 1, nameKind: 'dragon',
    traits: ['Дракон Бездны · Огненное дыхание 12d6 (перезарядка 5–6) · Сопротивление огню'],
  },
  fire_giant: {
    name: 'Огненный великан', cr: '9', xp: 5000, ac: 17, hp: 162, init: 0,
    attacks: [{ name: 'Пылающий меч', bonus: 9, dmg: '2d6+7', t: 'slashing' }],
    sprite: 'firegiant', size: 1.8, gold: [60, 120], tier: 5, boss: 1, nameKind: 'giant',
    traits: ['Босс этажей 5, 9 и 13 · Пылающий меч великана'],
  },
  eric_pinsow: {
    name: 'Эрик Пенисов', cr: '8', xp: 2300, ac: 17, hp: 300, init: 3,
    attacks: [
      { name: 'Изогнутый клинок', bonus: 9, dmg: '1d6+5', t: 'piercing',
        // extra — доп. кубики при попадании (Засада); движок: enemyAttackOnce
        extra: { d: '3d6', t: 'piercing', note: 'Засада' } },
      { name: 'Метательные ножи', bonus: 9, dmg: '1d4+5', t: 'piercing', count: 2, ranged: true },
    ],
    special: [{ type: 'dirtytrick', name: 'Гадкий трюк', dc: 15, save: 'dex', recharge: [5, 6],
      note: 'Перезарядка 5–6: костяная пыль в глаза — спасбросок ЛОВ, при провале скован на ход (не чаще раза за бой)' }],
    sprite: 'bandit', size: 1.0, gold: [80, 200], tier: 4, boss: 1, lucky: 1,
    traits: ['Секретный босс · Засада 3d6 при каждом попадании · Гадкий трюк (перезарядка 5–6) · Везучий полурослик: перебрасывает натуральную 1'],
  },

  vrock: {
    name: 'Врок', cr: '6', xp: 1900, ac: 18, hp: 132, init: 2, etype: 'demon',
    attacks: [{ name: 'Когти', bonus: 6, dmg: '1d10+4', t: 'slashing', count: 2,
      onHit: { save: { ab: 'con', dc: 13 }, effect: 'poisoned', dur: 2,
        note: 'Споры: при провале спасброска ТЕЛ — отравлен: −2 к атакам на 2 хода' } }],
    special: [{ type: 'cry', name: 'Ошеломляющий крик', dc: 14, save: 'con', recharge: [5, 6],
      note: 'Перезарядка 5–6: спасбросок ТЕЛ или скован на ход (не чаще раза за бой)' }],
    sprite: 'vrock', size: 1.4, gold: [30, 70], tier: 4, nameKind: 'demon',
    traits: ['CR 6 · Ошеломляющий крик (спасбросок ТЕЛ, перезарядка 5–6) · Ядовитые когти'],
  },
  hezrou: {
    name: 'Хезроу', cr: '7', xp: 2200, ac: 16, hp: 136, init: 0, etype: 'demon',
    attacks: [
      { name: 'Укус', bonus: 8, dmg: '2d10+5', t: 'piercing',
        onHit: { save: { ab: 'con', dc: 13 }, effect: 'poisoned', dur: 2,
          note: 'Зловоние: при провале спасброска ТЕЛ — отравлен: −2 к атакам на 2 хода' } },
      { name: 'Когти', bonus: 8, dmg: '2d6+5', t: 'slashing', count: 2 },
    ],
    sprite: 'hezrou', size: 1.6, gold: [35, 80], tier: 4, nameKind: 'demon',
    traits: ['CR 7 · Зловоние (спасбросок ТЕЛ) · Мультиатака: укус и две когтяные рассечения'],
  },
  cornugon: {
    name: 'Корнагон', cr: '6', xp: 2000, ac: 16, hp: 148, init: 2, etype: 'devil',
    attacks: [{ name: 'Адские когти', bonus: 7, dmg: '1d10+4', t: 'slashing', count: 2 }],
    sprite: 'cornugon', size: 1.5, gold: [30, 75], tier: 4, nameKind: 'devil',
    traits: ['CR ≈6 · Мультиатака: два удара адскими когтями'],
  },
  glabrezu: {
    name: 'Глабрезу', cr: '9', xp: 2800, ac: 17, hp: 157, init: 2, etype: 'demon',
    attacks: [{ name: 'Панцирь-клешня', bonus: 9, dmg: '2d6+5', t: 'slashing', count: 2 }],
    special: [{ type: 'dirtytrick', name: 'Кража силы', dc: 15, save: 'con', recharge: [5, 6],
      note: 'Перезарядка 5–6: демон вытягивает вашу силу — спасбросок ТЕЛ или скован на ход (не чаще раза за бой)' }],
    sprite: 'glabrezu', size: 1.8, gold: [50, 110], tier: 4, nameKind: 'demon',
    traits: ['CR 9 · Кража силы (спасбросок ТЕЛ, перезарядка 5–6) · Клешни-мультиатака'],
  },
  nalfeshnee: {
    name: 'Нафешни', cr: '13', xp: 4200, ac: 17, hp: 184, init: 0, etype: 'demon',
    attacks: [
      { name: 'Укус', bonus: 10, dmg: '2d8+5', t: 'piercing' },
      { name: 'Копыта', bonus: 10, dmg: '2d6+5', t: 'bludgeoning', count: 2 },
    ],
    special: [{ type: 'breath', name: 'Богохульство', dmg: '8d6', t: 'psychic', dc: 17, save: 'wis',
      recharge: [5, 6],
      note: 'Перезарядка 5–6: спасбросок МДР, 8d6 психического урона (половина при успехе)' }],
    sprite: 'nalfeshnee', size: 2.0, gold: [80, 160], tier: 5, nameKind: 'demon',
    traits: ['CR 13 · Богохульство 8d6 (спасбросок МДР, перезарядка 5–6) · Мультиатака'],
  },
  // тройка глубин (ледяной дьявол/марилит/пит-файэнд): HP снижены адаптацией под движок —
  // официальные базы (290/210/340) с этажным множителем давали eff. 580–833 и боссовые
  // залы этажей 31–41 в 2–2.5× выше старого потолка (огненный великан ~250–300); сим
  // (deep/bestiary) показывал смерть ранов и L41–44 героев. Снижено до полосы рыцаря
  // смерти (eff. ~400–590), идентичность (CR/особки/урон/золото) не тронута — MECHANICS.md
  ice_devil: {
    name: 'Ледяной дьявол', cr: '14', xp: 4800, ac: 18, hp: 200, init: 1, etype: 'devil',
    attacks: [{ name: 'Ледяные когти', bonus: 11, dmg: '2d6+6', t: 'slashing', count: 2 }],
    special: [{ type: 'breath', name: 'Метель', dmg: '9d6', t: 'cold', dc: 17, save: 'dex',
      recharge: [5, 6],
      note: 'Перезарядка 5–6: спасбросок ЛОВ, 9d6 урона холодом (половина при успехе)' }],
    immune: ['cold'],
    sprite: 'icedevil', size: 1.9, gold: [100, 200], tier: 5, nameKind: 'devil',
    traits: ['CR ≈14 · Иммунитет к холоду · Мультиатака + Метель (перезарядка 5–6)'],
  },
  marilith: {
    name: 'Марилит', cr: '16', xp: 6500, ac: 18, hp: 180, init: 3, etype: 'demon',
    attacks: [{ name: 'Змеиные клинки', bonus: 9, dmg: '1d10+5', t: 'slashing', count: 3 }],
    sprite: 'marilith', size: 2.1, gold: [120, 240], tier: 5, nameKind: 'demon',
    traits: ['CR 16 · Шесторукая мультиатака: три клинка'],
  },
  death_knight: {
    name: 'Рыцарь смерти', cr: '17', xp: 7500, ac: 18, hp: 180, init: 0, etype: 'undead',
    attacks: [{ name: 'Могилоклёнок', bonus: 11, dmg: '2d8+6', t: 'slashing', count: 2 }],
    special: [{ type: 'breath', name: 'Высасывание жизни', dmg: '6d6', t: 'necrotic', dc: 16,
      save: 'con', recharge: [5, 6], healSelf: 1,
      note: 'Перезарядка 5–6: спасбросок ТЕЛ, 6d6 некротического урона (половина при успехе); рыцарь лечится на половину нанесённого' }],
    hellfire: 1,   // Адский ответ: атакующий в ближнем бою получает 1d6+2 огнём (хук в heroAttackOnce)
    sprite: 'deathknight', size: 1.8, gold: [150, 300], tier: 5, nameKind: 'undead',
    traits: ['CR 17 · Высасывание жизни (спасбросок ТЕЛ) · Адский ответ: ближники получают 1d6+2 огнём'],
  },
  pit_fiend: {
    name: 'Пит-файэнд', cr: '21', xp: 9500, ac: 19, hp: 240, init: 1, etype: 'devil',
    attacks: [{ name: 'Инфернальный клинок', bonus: 13, dmg: '2d6+7', t: 'slashing', count: 3 }],
    special: [{ type: 'breath', name: 'Адское пламя', dmg: '10d6', t: 'fire', dc: 19, save: 'dex',
      recharge: [5, 6],
      note: 'Перезарядка 5–6: спасбросок ЛОВ, 10d6 урона огнём (половина при успехе)' }],
    sprite: 'pitfiend', size: 2.4, gold: [200, 400], tier: 5, nameKind: 'devil',
    traits: ['CR ≈21 · Мультиатака тремя клинками · Адское пламя 10d6 (перезарядка 5–6)'],
  },

  // ─── Классовые враги (v=20261214l — см. CLASS_ENEMIES выше) ───
  // «Добыча» слабая и уязвима к урону класса (убивается в 1–2 попадания — меньше attrition
  // боёв); «контр» живучий и с сопротивлением оружию класса. Статы — допробные; финальная
  // калибровка по probe-classhunt + симам (early/levels). XP в карточке — резерв: при
  // спавне классовому врагу XP подменяется средним по ростеру этажа (engine.spawnEnemy).
  padalshchik: {
    name: 'Падальщик', cr: '1/8', xp: 50, ac: 10, hp: 8, init: -1, etype: 'beast',
    attacks: [{ name: 'Ржавые когти', bonus: 2, dmg: '1d4', t: 'slashing' }],
    vuln: ['piercing'],
    sprite: 'padalshchik', size: 0.85, gold: [2, 6], tier: 1,
    traits: ['CR 1/8 · Медлительный падальщик · Уязвим к колющему урону: рапира и лук бьют вдвое больнее'],
  },
  sirena: {
    name: 'Хрустальная сирена', cr: '2', xp: 450, ac: 12, hp: 34, init: 1, etype: 'monstrosity',
    attacks: [{ name: 'Осколочный ливень', bonus: 5, dmg: '1d6+2', t: 'piercing' }],
    vuln: ['psychic', 'thunder'],
    sprite: 'sirena', size: 1, gold: [8, 18], tier: 3,
    traits: ['CR 2 · Хрустальное тело резонирует чужой магией · Уязвимость к психическому и громовому урону'],
  },
  ashworm: {
    name: 'Пепельный червь', cr: '2', xp: 450, ac: 11, hp: 38, init: 0, etype: 'elemental',
    attacks: [{ name: 'Пасть', bonus: 5, dmg: '1d8+2', t: 'piercing' }],
    vuln: ['fire'],
    sprite: 'ashworm', size: 1.15, gold: [8, 18], tier: 3,
    traits: ['CR 2 · Глотает тлеющие угли — и лопается от них · Уязвимость к урону огнём'],
  },
  rustedbaron: {
    name: 'Ржавый барон', cr: '4', xp: 700, ac: 15, hp: 36, init: 0, etype: 'undead',
    attacks: [{ name: 'Полуторный меч', bonus: 7, dmg: '1d8+3', t: 'slashing',
      onHit: { save: { ab: 'con', dc: 13 }, effect: 'paralysis', dur: 1,
        note: 'Ржавый замок: при провале спасброска ТЕЛ — скован на ход (не чаще раза за бой)' } }],
    resist: ['slashing'],
    sprite: 'rustedbaron', size: 1.3, gold: [10, 22], tier: 4,
    traits: ['CR 4 · Латы без тела: клинки скользят по ржавой броне (сопротивление рубящему) · Ржавый замок (спасбросок ТЕЛ)'],
  },
  erarkh: {
    name: 'Падший ерарх', cr: '4', xp: 700, ac: 15, hp: 38, init: 0, etype: 'undead',
    attacks: [{ name: 'Палица ереси', bonus: 7, dmg: '1d10+4', t: 'bludgeoning',
      onHit: { save: { ab: 'con', dc: 12 }, effect: 'curse', dur: 10, cname: 'Анафема',
        note: 'Анафема: при провале спасброска ТЕЛ — −2 к атакам и спасброскам на 10 ходов' } }],
    special: [{ type: 'cry', name: 'Гимн пастыря', dc: 13, save: 'con', recharge: [5, 6],
      note: 'Перезарядка 5–6: спасбросок ТЕЛ или скован на ход (не чаще раза за бой)' }],
    resist: ['bludgeoning'],
    sprite: 'erarkh', size: 1.3, gold: [10, 22], tier: 4,
    traits: ['CR 4 · Анафема при попадании · Гимн пастыря (перезарядка 5–6) · Сопротивление дробящему'],
  },
  'elf-drow': {
    name: 'Тёмная эльфийка', cr: '2', xp: 200, ac: 13, hp: 42, init: 2, etype: 'humanoid',
    attacks: [{ name: 'Копьё', bonus: 5, dmg: '1d8+3', t: 'piercing' }],
    sprite: 'elf-drow', size: 1.35, gold: [8, 18], tier: 3,
    traits: ['CR 2 · Дисциплина Подземного города: копьё и кираса'],
  },
  'elf-drow-band': {
    name: 'Тёмная эльфийка-налётчица', cr: '1', xp: 150, ac: 12, hp: 33, init: 3, etype: 'humanoid',
    attacks: [{ name: 'Копьё', bonus: 5, dmg: '1d10+2', t: 'piercing' }],
    sprite: 'elf-drow-band', size: 1.35, gold: [6, 14], tier: 2,
    traits: ['CR 1 · Лёгкий дозорный облачения: быстрая, но не бронированная'],
  },
  drow: {
    name: 'Тёмная эльфийка-лучница', cr: '1', xp: 200, ac: 12, hp: 30, init: 3, etype: 'humanoid',
    attacks: [{ name: 'Короткий лук', bonus: 5, dmg: '1d8+2', t: 'piercing', ranged: 1 }],
    sprite: 'drow', size: 1.35, gold: [8, 16], tier: 2,
    traits: ['CR 1 · Охотница Подземного города: стреляет с дистанции'],
  },
  'elf-duelist': {
    name: 'Тёмная эльфийка-дуэлянтка', cr: '2', xp: 450, ac: 14, hp: 38, init: 4, etype: 'humanoid',
    attacks: [{ name: 'Парные скимитары', bonus: 6, dmg: '1d6+4', t: 'slashing', count: 2 }],
    sprite: 'elf-duelist', size: 1.35, gold: [12, 24], tier: 3,
    traits: ['CR 2 · Танец дуэли: два клинка, двойной удар'],
  },
  'elf-knight': {
    name: 'Тёмная эльфийка-стражница', cr: '3', xp: 700, ac: 16, hp: 55, init: 1, etype: 'humanoid',
    attacks: [{ name: 'Длинный меч', bonus: 6, dmg: '1d8+4', t: 'slashing' }],
    sprite: 'elf-knight', size: 1.35, gold: [15, 30], tier: 4,
    traits: ['CR 3 · Чёрная сталь и клинчатый щит: высокий класс доспеха'],
  },
  'elf-mage': {
    name: 'Волшебница', cr: '2', xp: 450, ac: 12, hp: 30, init: 3, etype: 'humanoid',
    attacks: [{ name: 'Посох', bonus: 3, dmg: '1d6', t: 'bludgeoning' }],
    sprite: 'elf-mage', size: 1.35, gold: [12, 26], tier: 3,
    traits: ['CR 2 · Волшебница ритуала: всегда колдует (свой класс, НЕ «Осквернённые Бездной»)'],
  },
  drider: {
    name: 'Драйдер', cr: '4', xp: 700, ac: 14, hp: 50, init: 3, etype: 'monstrosity',
    sexForce: 'f', nameKind: 'drider',
    attacks: [
      { name: 'Когти', bonus: 6, dmg: '1d8+3', t: 'slashing' },
      { name: 'Ядовитые жвалы', bonus: 5, dmg: '1d6+3', t: 'poison',
        onHit: { save: { ab: 'con', dc: 12 }, effect: 'poisoned', dur: 2,
          note: 'При провале спасброска ТЕЛ — отравлены: −2 к атакам на 2 хода' } },
    ],
    sprite: 'drider', size: 1.7, gold: [20, 45], tier: 4,   // v=20261224k: «драйдер - размером с дракона» (молодой белый дракон = 1.7)
    traits: ['CR 4 · Половина матриарха, половина бездны: когти и ядовитые жвалы · Может быть бойцом или Волшебницей (40%)'],
  },
  'drider-spider': {
    name: 'Пещерный тарантул', cr: '2', xp: 450, ac: 13, hp: 38, init: 3, etype: 'beast', nameKind: 'beast',
    attacks: [{ name: 'Укус', bonus: 5, dmg: '1d10+3', t: 'piercing' }],
    sprite: 'drider-spider', size: 1.4, gold: [10, 20], tier: 3,
    traits: ['CR 2 · Тарантул пещер: выжидает жертву в темноте'],
  },
  'drider-spider-3q': {
    name: 'Ядовитый тарантул', cr: '2', xp: 450, ac: 12, hp: 32, init: 4, etype: 'beast', nameKind: 'beast',
    attacks: [{ name: 'Ядовитый укус', bonus: 5, dmg: '1d8+3', t: 'poison',
      onHit: { save: { ab: 'con', dc: 12 }, effect: 'poisoned', dur: 2,
        note: 'При провале спасброска ТЕЛ — отравлены: −2 к атакам на 2 хода' } }],
    sprite: 'drider-spider-3q', size: 1.35, gold: [10, 22], tier: 3,
    traits: ['CR 2 · Ядовитый укус: спасбросок ТЕЛ (СЛ 12) или −2 к атакам на 2 хода'],
  },
};

// вид твари для свойств «Истребитель» (оружие бьёт демонов/нежить/драконов вдвое больнее):
// у новых врагов etype записан в карточке, для старых — этой таблицей (24 записи)
const ETYPES = {
  rat: 'beast', kobold: 'humanoid', bandit: 'humanoid', skeleton: 'undead', zombie: 'undead',
  goblin: 'humanoid', orc: 'humanoid', hobgoblin: 'humanoid', ghoul: 'undead', harpy: 'monstrosity',
  anaconda: 'beast', specter: 'undead', erinni: 'monstrosity', ghast: 'undead', mummy: 'undead',
  basilisk: 'monstrosity', troll: 'giant', fire_elemental: 'elemental', ogre: 'giant',
  werewolf: 'humanoid', young_white_dragon: 'dragon', ancient_white_dragon: 'dragon',
  fire_giant: 'giant', eric_pinsow: 'humanoid',
};

const SILENT_ETY = { beast: 1, undead: 1 };

// ─── этажи подземелья ───
// roster — обычные враги этажа; n — диапазон числа врагов в бою;
// mult применяется к хитам/урону врагов с 4-го этажа (разломы и Бездна глубже).
const FLOORS = [
  { name: 'Костяной склеп', tint: '#2a2015', accent: '#c98f3c',
    roster: ['rat', 'kobold', 'bandit', 'skeleton', 'zombie', 'goblin'],
    boss: 'ogre', n: [1, 2],
    desc: 'Костяные ниши и мерцание гнилостных факелов.' },
  { name: 'Чумные ходы', tint: '#18231a', accent: '#8fae5a',
    roster: ['orc', 'hobgoblin', 'ghoul', 'harpy', 'anaconda'],
    boss: 'werewolf', n: [1, 2], desc: 'Вонь болот и скрежет когтей.' },
  { name: 'Кровавый собор', tint: '#261114', accent: '#b05252',
    roster: ['specter', 'erinni', 'ghast', 'mummy', 'basilisk', 'spiderVenom'],
    boss: 'troll', n: [1, 2], desc: 'Разбитые окна, алтарь из копоти, кающиеся грешники.' },
  { name: 'Пепельная бездна', tint: '#261510', accent: '#d4702a',
    roster: ['fire_elemental', 'mummy', 'ghast', 'basilisk', 'troll'],
    boss: 'fire_elemental', n: [1, 2], desc: 'Тепло расколотой земли и гарь из трещин.' },
  { name: 'Обсидиановые глубины', tint: '#191420', accent: '#9a79d8',
    roster: ['fire_elemental', 'mummy', 'ghast', 'basilisk', 'troll', 'spiderToxic'],
    boss: 'fire_giant', n: [1, 2], desc: 'Зеркальная обсидиановая порода и жар из глубинных трещин.' },
  { name: 'Ледяные катакомбы', tint: '#141c26', accent: '#7fb2d8',
    roster: ['specter', 'erinni', 'ghast', 'mummy', 'basilisk', 'spiderVenom'],
    boss: 'spiderBoss', n: [1, 2], desc: 'Мёртвая тишина; иней покрывает лица павших.' },
  { name: 'Гнилые топи', tint: '#1a1f14', accent: '#7a8f4a',
    roster: ['anaconda', 'ghoul', 'erinni', 'specter', 'ghast'],
    boss: 'troll', n: [1, 2], desc: 'Чёрная вода, ил и скрип тростника над болотом.' },
  { name: 'Врата логова', tint: '#1c1a18', accent: '#b8a888',
    roster: ['basilisk', 'mummy', 'ghast', 'troll', 'specter', 'spiderToxic'],
    boss: 'fire_elemental', n: [1, 2], desc: 'Костяные врата. Отсюда тянет морозом и гарью.' },
  { name: 'Ледяной бастион', tint: '#141a26', accent: '#a8d8f0',
    roster: ['specter', 'ghast', 'mummy', 'basilisk', 'erinni'],
    boss: 'fire_giant', n: [1, 2], desc: 'У последнего порога логова лёд плавится от жара великана.' },
  { name: 'Ледяное логово', tint: '#0e1a24', accent: '#8fc8e8',
    roster: ['specter', 'ghast', 'mummy', 'basilisk', 'erinni'],
    boss: 'young_white_dragon', n: [1, 2], desc: 'Залы, выточенные во льду. Эхо шагов звучит как рёв.' },
  { name: 'Ующий овраг', tint: '#141018', accent: '#9a7ab0',
    roster: ['ghoul', 'erinni', 'specter', 'ghast', 'basilisk', 'vampire_spawn'],
    boss: 'troll', n: [1, 2], desc: 'Ветер во рву поёт имена тех, кто не поднялся.' },
  { name: 'Базальтовый переход', tint: '#161310', accent: '#c08a4a',
    roster: ['mummy', 'ghast', 'basilisk', 'specter', 'erinni', 'vampire_spawn'],
    boss: 'fire_elemental', n: [1, 2], desc: 'Тёплые трещины в базальте; здесь заканчивается лёд.' },
  { name: 'Тлеющий уступ', tint: '#1c1110', accent: '#d4622a',
    roster: ['fire_elemental', 'troll', 'basilisk', 'erinni', 'mummy', 'vampire_spawn'],
    boss: 'fire_giant', n: [1, 2], desc: 'Пепел под ногами и гарь: великан прошёл недавно.' },
  { name: 'Последний порог', tint: '#10161e', accent: '#b8c8d8',
    roster: ['troll', 'fire_elemental', 'ghast', 'mummy', 'specter', 'basilisk', 'vampire_spawn'],
    boss: 'troll', n: [1, 2], desc: 'За этими вратами слышен только ветер — и дыхание Древнего.' },
  { name: 'Логово Белого Дракона', tint: '#101826', accent: '#a8d8f0',
    roster: ['specter', 'ghast', 'mummy', 'basilisk', 'erinni', 'vampire_spawn'],
    boss: 'ancient_white_dragon', n: [1, 2], desc: 'Ледяной зал под куполом из инея. Здесь правит Древний.' },
];
const ABYSS_BANDS = [
  { from: 16, to: 22,
    roster: ['fire_elemental', 'young_white_dragon', 'troll', 'mummy', 'ghast', 'basilisk',
      'vrock', 'hezrou', 'cornugon', 'bronze_dragon', 'red_dragon', 'spiderVenom', 'vampire'],
    bosses: ['fire_giant', 'young_white_dragon', 'troll', 'vampire_lord'] },
  { from: 23, to: 29,
    roster: ['fire_elemental', 'young_white_dragon', 'troll', 'mummy', 'ghast', 'basilisk',
      'vrock', 'hezrou', 'cornugon', 'glabrezu', 'nalfeshnee', 'ice_devil',
      'bronze_dragon', 'red_dragon', 'spiderVenom', 'spiderToxic', 'vampire'],
    bosses: ['fire_giant', 'nalfeshnee', 'ice_devil', 'young_white_dragon', 'vampire_lord'] },
  { from: 30, to: 9999,
    roster: ['fire_elemental', 'young_white_dragon', 'troll', 'mummy', 'ghast', 'basilisk',
      'vrock', 'hezrou', 'cornugon', 'glabrezu', 'nalfeshnee', 'ice_devil',
      'marilith', 'death_knight', 'pit_fiend',
      'bronze_dragon', 'red_dragon', 'spiderVenom', 'spiderToxic', 'vampire'],
    bosses: ['marilith', 'death_knight', 'pit_fiend', 'young_white_dragon', 'vampire_lord'] },
];
// бэнд этажа (16+): первый, куда этаж попадает; глубже последнего — последний (цикл боссов)
function abyssBandFor(floor) {
  for (let i = 0; i < ABYSS_BANDS.length; i++) if (floor <= ABYSS_BANDS[i].to) return ABYSS_BANDS[i];
  return ABYSS_BANDS[ABYSS_BANDS.length - 1];
}
const ABYSS = { name: 'Бездна', n: [1, 2] };  // имя/размер боя для этажей 16+ (как было)

const COFFIN = {
  floorFrom: 16,        // этажи 16+ (Бездна)
  chance: 10,           // % на комнату (комнаты 1-8; босс/святилище/засада/три двери — нет)
  zoneLen: 8,           // комната 1 — фонтан; 2-7 — бои (вампир+нежить); 8 — лорд + гроб
  reward: { specialPct: 25, common: 50, rare: 20, unique: 2, goldMult: 10 },
};
const VAMPIRE_POSES = ['up', 'beckon', 'glide', 'butler', 'fangs'];

const CAVE = {
  firstFrom: 4, firstTo: 9,
  gapMin: 5, gapMax: 10,        // интервал между событиями 5-10 этажей («не чаще чем раз в 5, но не реже чем раз в 10»)
  forbidden: [10, 15],          // F10 — молодой белый дракон, F15 — Древний: не могут получать событие (важные боссы)
  zoneLen: 10, bossIdx: 9,      // пещера: залы 1-8 бои/колодец/сундук, 9 — босс drider, 10 — сокровища + выход
  extraEnemies: 1,              // «для баланса к обычному количеству врагов добавляем еще одного»
  specialChance: 0.20,          // шанс особого зала (колодец/сундук) в залах 2-8; торговца нет
};
const CAVE_ROSTER = ['elf-drow', 'elf-drow-band', 'drow', 'elf-duelist', 'elf-knight',
  'elf-mage', 'drider-spider', 'drider-spider-3q',
  'anaconda', 'spiderVenom', 'spiderToxic'];
const CAVE_ELFE_PLEA = 'Темные эльфы готовят ритуал темной магии! Помоги мне остановить их!';
const CAVE_ELFE_FAREWELL = 'Спасибо тебе, герой. Ритуал прерван — слуги Королевы не празднуют победу. ' +
  'Я отправлюсь в таверну. Иди — выход из пещеры рядом. Пусть свет хранит тебя.';
const CAVE_ELFE_LEAVE = 'Моя служба завершена, герой. Я иду своей дорогой — но свет, что ты ' +
  'принёс в эту пещеру, останется со мной. До встречи.';
const ALLY = {
  kinds: {
    militia: { sprite: 'elf-militia', title: 'Лучница-ополченка', names: ['Авелина', 'Элвира', 'Тэнариэль'], dmg: '1d8+3' },
    crimson: { sprite: 'elf-crimson', title: 'Копьеносица Багряного дома', names: ['Кайра', 'Аэндрэ', 'Селлара'], dmg: '1d10+4' },
    warlock: { sprite: 'tiefling', title: 'Тифлинг-чернокнижница', names: ['Антагрия'], dmg: '1d10+4', dtype: 'force', double: true, skill: 'chains' },
  },
  hpBase: 28, hpPerFloor: 4,   // maxHp = round((hpBase + hpPerFloor×этаж) × scaleFor.mult)
  initBonus: 3,                // инициатива напарницы: d20 + это значение
};
const ALLY_COMMENTS = {
  // справка по врагу (≤8 слов) — id карточки ENEMIES
  enemies: {
    'elf-drow': 'Тёмные эльфы — изгнанники нашего народа.',
    'elf-drow-band': 'Налётчики захватывают жертв в плен: не дайте себя окружить.',
    'drow': 'Тёмные эльфийки-лучницы прячутся в тенях.',   // v=20261226c: «слушайте тетиву» убрано - бред; ≤8 слов
    'elf-duelist': 'Дуэлянтка не спешит — она ждёт вашей ошибки.',
    'elf-knight': 'Стражница в крепких латах, будь осторожен.',
    'elf-mage': 'Волшебница использует тёмную магию. Будь осторожнее.',
    'drider-spider': 'Тарантул — паутина и яд. Смотри под ноги.',
    'drider-spider-3q': 'Укус ядовитого тарантула жжёт кровь.',
    'anaconda': 'Гигантские пауки ждут в своих сетях.',
    'spiderVenom': 'Один укус ядовитого паука — и ноги немеют.',
    'spiderToxic': 'Токсичный паук выпускает яд из своих клыков.',
    'drider': 'Драйдер — падшая сестра. Её яд убивает быстро.',
  },
  // локация/окружение (универсальные — любой этаж и пещера)
  places: [
    'Камень здесь тёплый — следы свежие.',
    'Паутина в углах — здесь кто-то живёт.',
    'Воздух пахнет сырым камнем и грибами.',
    'Слышишь? Где-то в темноте капает вода.',
    'На стене — эльфийская резьба. Древняя.',
    'Коридор слишком тихий. Пауки прячутся в тенях.',
    'Свет кристаллов почти не достаёт сюда.',
    'Свежие борозды — здесь прошёл кто-то большой.',
    'Пещера дышит холодом. Чье-то логово близко.',
    'Чужие следы в пыли.',
  ],
  // «рада, что герой пошёл / она не одна в походе»
  morale: [
    'Рада, что ты пошёл со мной — я не одна в этом походе.',
    'С тобой темнота не страшна. Спасибо тебе, герой.',
    'Хорошо, когда рядом с тобой идёт боевой друг.',
    'Мать говорила: щит друга крепче собственного.',
  ],
  warlock: {
    enemies: {
      'vampire': 'Вампир жаден до крови. Я — до золота.',
      'vampire_spawn': 'Отродье вампира. Кровь пахнет гарью и медью.',
      'vampire_lord': 'Лорд вампиров. Его прах дороже его крови.',
    },
    places: [
      'Чем темнее коридор, тем богаче сокровица.',
      'Свет обманывает. Золото — нет.',
      'Здесь пахнет магией. Или золотом. Иногда одно и то же.',
      'Мои рога ловят эхо: впереди риск или нажива.',
      'Я чувствую золото раньше, чем врагов.',
      'Золото не врёт — в отличие от союзников.',
      'Магия — ключ, золото — дверь.',
      'Тени шепчут заклинания, золото шепчет цели.',
      'Не смотри демонам в глаза — смотри в кошельки.',
    ],
    morale: [
      'Ты платишь золотом, я — молниями. Хороший обмен.',
      'Я люблю золото и силу. С тобой получаю и то, и другое.',
      'Магия и золото — лучшие спутники. Ты — третий.',
      // v=26q: +5 реплик морали (золото + сила через магию)
      'Слабые молятся свету, сильные — золоту. Я выбрала второе.',
      'Кровь проливают другие, золото забираю я.',
      'Каждое заклинание — ступень к власти. Каждая монета — опора под ней.',
      'Мои рога не декор, а мои молнии не украшение.',
      'Сила приходит к тем, кто за неё платит. Я плачу золотом.',
    ],
  },
};
// ─── КВЕСТ-ПРЕДМЕТЫ (v=26q): «Прах древнего вампира» — одноразовый предмет квеста тифлинки.
// Не продаётся (фильтр merchantSell), в слоты не надевается; при сдаче квеста исчезает из сумки.
const QUEST_ITEMS = {
  vampdust: { name: 'Прах древнего вампира', price: 0, desc: 'Тёплый прах древнего вампира. Тифлинка обещала щедрую награду.' },
};
const WIZ_SPELLS = [
  { name: 'Магическая стрела', t: 'force', save: 'dex' },
  { name: 'Ледяной луч', t: 'cold', save: 'con' },
  { name: 'Ядовитое облако', t: 'poison', save: 'con' },
  { name: 'Психический крик', t: 'psychic', save: 'wis' },
  { name: 'Паучьи путы', t: 'poison', save: 'str', cc: 'paralysis',
    note: 'При провале спасброска СИЛ — оплетена липкой паутиной: парализована на 1 ход' },
];

const BOSS_NAMES = {
  first: {
    m: ['Кальрик', 'Торвальд', 'Морвег', 'Гримвальд', 'Альдар', 'Рагнар', 'Стейнар', 'Фенрис', 'Дурграм', 'Нагрон',
      'Велкан', 'Таргон', 'Оррик', 'Хальдик', 'Курган', 'Балагр', 'Вартак', 'Громм', 'Хельгар', 'Урбан',
      'Дремм', 'Кайтан', 'Мордуг', 'Гримберт', 'Айзен', 'Вольгар', 'Дрогун', 'Зарган', 'Хродвар', 'Скархельм',
      'Бальдрик', 'Вейкар', 'Гостомысл', 'Дальмир', 'Энрик', 'Збигнев', 'Ивтар', 'Кромжар', 'Лидмар', 'Мортус',
      'Нидхог', 'Ольвар', 'Пертакс', 'Радос', 'Сварог', 'Тельман', 'Ургаль', 'Фалкнер', 'Хазир', 'Цугенд',
      'Шартрак', 'Юморн', 'Эберк', 'Ярулла', 'Асторн', 'Бриннар', 'Вальтек', 'Гронд', 'Драморг', 'Костомар'],
    f: ['Вала', 'Морвенна', 'Сельдра', 'Эгида', 'Хельга', 'Вельза', 'Дракена', 'Сигрид', 'Аста', 'Бриньда',
      'Гудрун', 'Радгильда', 'Альтрина', 'Викса', 'Кирга', 'Сартра', 'Ульдра', 'Фрейя', 'Грена', 'Дельфа',
      'Иольда', 'Кальдра', 'Лорена', 'Мирелла', 'Нивра', 'Пелла', 'Рона', 'Сальма', 'Тэсска', 'Унна',
      'Фьорла', 'Хризема', 'Цета', 'Чарла', 'Шелла', 'Юрла', 'Эостра', 'Ясна', 'Абгаль', 'Бельва',
      'Виридья', 'Галена', 'Дорнея', 'Злата', 'Зарна', 'Искра', 'Кельра', 'Ламия', 'Моргана', 'Ноктура',
      'Орфа', 'Пандора', 'Равена', 'Стрига', 'Талвора', 'Улема', 'Фастрида', 'Хеката', 'Целла', 'Ягда'],
  },
  // прозвища — парами [мужская, женская] форма (согласование в русском)
  epithets: {
    giant: [['Громовержец', 'Громовержица'], ['Каменный', 'Каменная'], ['Железнобрюх', 'Железнобрюха'],
      ['Скалозуб', 'Скалозубка'], ['Несокрушимый', 'Несокрушимая'], ['Вечнобродящий', 'Вечнобродящая'],
      ['Пепельный', 'Пепельная'], ['Кряжистый', 'Кряжистая'], ['Громовой', 'Громовая'],
      ['Тяжеловес', 'Тяжеловеска'], ['Костолом', 'Костоломка'], ['Пожиратель', 'Пожирательница'],
      ['Разрушитель', 'Разрушительница'], ['Вечномерзлый', 'Вечномерзлая'], ['Неуступчивый', 'Неуступчивая'],
      ['Древний', 'Древняя']],
    beast: [['Волчий', 'Волчья'], ['Голодный', 'Голодная'], ['Кровожадный', 'Кровожажная'],
      ['Ночной', 'Ночная'], ['Лунный', 'Лунная'], ['Алый', 'Алая'], ['Проклятый', 'Проклятая'],
      ['Неутолимый', 'Неутолимая'], ['Свирепый', 'Свирепая'], ['Дикий', 'Дикая'], ['Когтистый', 'Когтистая'],
      ['Рычащий', 'Рычащая'], ['Шерстистый', 'Шерстистая'], ['Сумрачный', 'Сумрачная'],
      ['Жадный', 'Жадная'], ['Грозный', 'Грозная']],
    dragon: [['Ледяной', 'Ледяная'], ['Инеевый', 'Инеевая'], ['Морозный', 'Морозная'], ['Снежный', 'Снежная'],
      ['Чешуйчатый', 'Чешуйчатая'], ['Крылатый', 'Крылатая'], ['Вечномерзлый', 'Вечномерзлая'],
      ['Древний', 'Древняя'], ['Белый', 'Белая'], ['Хладнокровный', 'Хладнокровная'], ['Пещерный', 'Пещерная'],
      ['Стылый', 'Стылая'], ['Клычатый', 'Клычатая'], ['Зимний', 'Зимняя'], ['Вихревой', 'Вихревая'],
      ['Грозный', 'Грозная']],
    // забестиарий 11+ (2026-12-13): виды новых боссов — демоны/дьяволы/нежить
    demon: [['Рогатый', 'Рогатая'], ['Бездонный', 'Бездонная'], ['Порочный', 'Порочная'],
      ['Когтистый', 'Когтистая'], ['Дымный', 'Дымная'], ['Крикун', 'Крикунья'],
      ['Хвостатый', 'Хвостатая'], ['Ядовитый', 'Ядовитая'], ['Жгучий', 'Жгучая'],
      ['Многоликий', 'Многоликая']],
    devil: [['Адский', 'Адская'], ['Коварный', 'Коварная'], ['Огненный', 'Огненная'],
      ['Чеканный', 'Чеканная'], ['Безжалостный', 'Безжалостная'], ['Властный', 'Властная'],
      ['Хитрый', 'Хитрая'], ['Жестокий', 'Жестокая'], ['Неумолимый', 'Неумолимая'],
      ['Непостижимый', 'Непостижимая']],
    undead: [['Мёртвый', 'Мёртвая'], ['Безмолвный', 'Безмолвная'], ['Павший', 'Павшая'],
      ['Вечный', 'Вечная'], ['Бледный', 'Бледная'], ['Костяной', 'Костяная'],
      ['Чумной', 'Чумная'], ['Забытый', 'Забытая'], ['Нетленный', 'Нетленная'],
      ['Гробовой', 'Гробовая']],
    // Драйдеры-матриархи (v=20261224a — босс пещеры, 9-я комната; sexForce 'f' — спрайт женский)
    drider: [['Паучий', 'Паучья'], ['Шёлковый', 'Шёлковая'], ['Сетчатый', 'Сетчатая'],
      ['Ядовитый', 'Ядовитая'], ['Ночной', 'Ночная'], ['Грозный', 'Грозная'],
      ['Древний', 'Древняя'], ['Повелитель', 'Повелительница'], ['Владыка', 'Владычица'],
      ['Кровожадный', 'Кровожадная']],
  },
};

const BOSS_TAUNTS = [
  'Ты не пройдёшь.',
  'Ты ещё пожалеешь, что пришёл сюда.',
  'Оторву тебе башку — и в шею насру.',
  'Мясо. Хрустящее, мраморное мясо.',
  'Твои кости станут ступенями моей тропы.',
  'Я видел, как молились твои боги. Они не ответили.',
  'Беги, крыса. Пусть дорога помнит твой запах.',
  'Ты опоздал на похороны своих друзей — и пришёл на мои именины.',
  'Этот зал вымощен героями. Скоро здесь будет и твоё место.',
  'Я ломаю хребты старшим, а ты метишь мне в глаза.',
  'Твой страх — единственное, что ты принёс мне ценного.',
  'Скоро от тебя останется плащ да запах.',
  'Я не убиваю. Я разрушаю то, что ты называешь собой.',
  'Подойди ближе. Мне нравится смотреть, как гаснет свет в глазах.',
  'Твоё имя уже выжжено на моей костяной короне.',
  'Ещё один ход — и ты станешь кормом для крыс.',
  'Здесь уже умирал один герой. Думай, стоит ли того.',
  'Я почуял твой страх ещё у входа в склеп.',
  'Молятся боги? Я всё равно заберу твою голову.',
  'Ты дышишь моим воздухом. Это последнее право, что у тебя останется.',
  'Кости хрустят приятнее, если ломать дважды.',
  'Я — последняя дверь. За мной тьма, впереди — я.',
  'Не беги. Быстрое мясо хуже жуётся.',
  'Твой череп прекрасно впишется в мой трон.',
  'Крысы голодны. Они услышали тебя раньше, чем я.',
  'Пришёл умереть? Тогда не задерживайся в дверях.',
  // забестиарий 11+ (2026-12-13): демоны/дьяволы/нежить — общий тон, без имён видов
  'Ты пришёл за славой? Славой питаются черви — держи мясо.',
  'Я заживлюсь быстрее, чем ты достанешь зелье.',
  'Бездна шепчет твоё имя. Я — лишь его эхо.',
  'Смерть — не подарок. Это приговор, и он уже вынесен.',
  'Твои союзники уже проданы. Покупатель — я.',
  'Моё лезвие старше твоей жизни.',
];

// особая реплика Древнего Белого Дракона при входе в логово (вместо случайной из BOSS_TAUNTS)
const DRAGON_LAIR_TAUNT = 'Ты вошёл в логово Древнего. Снег хранит кости всех, кто дерзал — а их тысячи.';

// реплики Эрика Пенисова при засаде — облачко над головой (секретный босс, 2026-12-12)
const ERIC_TAUNTS = [
  'Ого, ростом с дверь! Значит, с монетами точно водятся. Правило такое: я беру — ты смотришь. Считай до трёх…',
  'Я не убийца. Я коллекционер. Твой кошелёк уже в коллекции — вместе с ключом.',
  'У меня есть монетка. Орёл — заберу твоё золото, решка — твою жизнь. Подбросим?.. Я уже подбросил.',
  'Только не кричи: эхо слышат крысы. А я крыс кормил — ходячим мясом удобнее, чем падалью.',
  'Ловкость — когда ты ещё бежишь, а кошелёк уже мой. Попутно и тебя заберу.',
];

const MERCHANT_LINES = [
  'Здравствуй, путник! Взгляни на товар — всё по честной цене.',
  'О, живой клиент! Что купишь? Всё свежее, клянусь бородой.',
  'Что продашь? Скуплю всё, что не прибито к поясу.',
  'Подходи, дружок — товар сам себя не продаст.',
  'Хороший товар не кричит, а дорого не торгуется. Ну, почти.',
  'Тьма не ждёт. Бери зелье — в темноте пригодится.',
];

const VAMP_LINES = [
  'Твоё сердце стучит в такт моим шагам. Слушай — оно уже считает секунды.',
  'Вечность — это всего лишь несколько сотен глотков. Сегодня — твоя очередь.',
  'Клыки — не оружие. Это прибор для питья.',
  'Я помню твоего прадеда. Он молил на коленях — я всё равно выпил его досуха.',
  'Ночь — мой дом. Ты в нём всего лишь гость, заблудившийся по дороге к ужину.',
  'Ты пахнёшь дорогой пылью и страхом. Лучший аромат перед ужином.',
];
const VAMP_LORD_LINES = [
  'Я помню этот край до того, как на его камнях выросли замки. И помню, как они падали.',
  'Этот гроб выстлан бархатом не для меня. Он твой — я заказал его раньше, чем родились твои короли.',
  'Мой род старше твоих королевств. Твой король — всего лишь скот на моём ужине.',
  'Кровь — это валюта. Я скопил её больше, чем ты видел дней.',
  'Моя свита уже начинает пить. Тебе оставили место в очереди.',
];
const DEATH_KNIGHT_LINES = [
  'Моя клятва кончилась в тот день, когда король предал знамя. Ты — то, что от неё осталось.',
  'Я не злой. Я — последствие.',
  'Я носил этот щит сорок лет. Теперь ношу только пустоту под ним.',
  'Я умер двести лет назад. Остальное — служебное время.',
  'Твой приговор вынесен ещё при жизни. Я — лишь его исполнитель.',
];
const DRIDER_LINES = [
  'Обряд уже начат — нить натянута, узор соткан. Ты не сможешь его прервать!',
  'Паучья Королева спит в глубине паутины. Кровь моих сестёр разбудит её — а твоя кровь завершит песню.',
  'Ты вошёл в логово Матриарха Бездонной Паутины. Королева восстанет — и этот город станет её первым алтарём.',
  'Не сопротивляйся, герой. Ты не враг — ты нить: последняя дрожащая нить в её полотне.',
  'Кокон уже пульсирует. Ещё одно сердце должно пролиться — и Мать Паутины откроет глаза.',
  'Твои боги не слышат здесь. Здесь единственная богиня — та, у которой восемь глаз.',
  'Матриархи постановили: верхний мир сгорит в первой паутине Королевы. Твоя смерть лишь спешит час.',
];
// id врага → пул реплик (движок: босс этажа / хранитель секции / лорд гробницы / босс пещеры)
const ENTRY_LINES = {
  vampire_spawn: VAMP_LINES,
  vampire: VAMP_LINES,
  vampire_lord: VAMP_LORD_LINES,
  death_knight: DEATH_KNIGHT_LINES,
  drider: DRIDER_LINES,   // v=20261224a: босс пещеры (9-я комната) — реплики о Королеве и обряде
};

const TAVERN_INTRO = {
  who: 'Трактирщик Бран',
  line: 'О, ещё один искатель приключений? Много вас было. Пришёл покорить подземелье? ' +
    'Говорят там дракон стережёт свои сокровища, и кто его убьёт обретёт богатство и славу. ' +
    'Ну что, попытаешь счастья?',
};
// поздравления после победы («В город»): трактирщик + горожане, 6 авторских реплик
const TAVERN_CONGRATS = [
  { who: 'Трактирщик Бран', line: 'Говорят, ты убил дракона! Своего собственного! Целая гора костей в логове — а ты ещё ходишь и разговариваешь. За тебя, герой!' },
  { who: 'Кузнец Грум', line: 'Руки в крови, плащ в саже, глаза горят — значит, всё было честно. Ну всё, теперь я могу сказать, что кую для убийцы драконов. Ставь клинок на верстак!' },
  { who: 'Трактирщик Бран', line: 'Народ, налить геройского! И впишите в книгу почётных: «Убил Древнего Белого. Живым. Сами.»' },
  { who: 'Стражник Тихон', line: 'Тридцать лет я стоял у ворот и провожал их всех в подземелье. Ты первый, кто возвращается. Поздравляю, герой.' },
  { who: 'Травница Марта', line: 'Драконий холод жжёт изнутри… Дай посмотрю. Живой — уже полдела. Приходи за мазью, не забудь.' },
  { who: 'Ребёнок', line: 'Папа! Это же ОН! Тот, кто убил дракона! Мама, смотри — он вернулся!' },
];
const VICTORY = {
  msg: 'Вы победили могучего дракона! Вы можете вернуться в город, и поведать о своих подвигах, либо продолжить исследования подземелья',
  toCity: 'В город',
  toKeep: 'Продолжить исследовать подземелье',
};
const THREE_DOORS = {
  chance: 0.07,
  len: [3, 5],           // длина секции: 3–5 комнат
  locked: 'Дверь заперта.',                       // «Идти дальше» к запертой двери
  relock: 'Левая дверь захлопнулась: коридор запечатан за спиной. Проход вперёд — только через запертую дверь справа.',
  enter: 'Ты открываешь дверь и сходишь в тёмный коридор…',
  exit: 'Ты возвращаешься в зал трёх дверей.',
  section: 'Секция',                              // заголовок «Секция k/len»
  keyName: 'Серебряный ключ',
  keyDesc: 'Тяжёлый ключ с чеканкой — от запертой двери в зале трёх дверей.',
  keyGot: 'В сундуке лежал серебряный ключ. Тяжёлый, с чеканкой — от запертой двери.',
  pass: 'Ключ поворачивается в замке с сухим щелчком. Запертая дверь отворяется — проход открыт.',
  chestGold: [15, 45],     // диапазон золота × этаж (F1: 15-45, F8: 120-360)
  chestGoldPct: 60,        // ≤60 золото; ≤90 обычная вещь; >90 редкая (10%)
  chestPotionPct: 40,      // независимый бросок: 40% зелье лечения
  slotChance: 0.5,        // вероятность доп. комнаты (игровой автомат) в секции
  slotBetPct: 25,         // ставка золотом: процент от всего золота (вниз; <1 — ставка предметом)
};
const TAVERN_PICKER = { step: 5, from: 20 };

const CURSE = {
  windowRooms: 3,     // смотрим историю боли за эти комнаты (+1 — первая запись служебная)
  maxLostPct: 0.30,   // «легко»: потеряно меньше 30% макс. хитов
  minHpPct: 0.65,     // и сейчас больше 65% хитов
  basePct: 50,        // базовый шанс проклятия в комнате под давлением
  stepPct: 15,        // +15% за каждую непроклятую комнату (50 → 65 → 80 → 95 → 100)
  atk: 2,             // усиление врагов: бонус атаки
  dmg: 2,             //                       урон каждым попаданием (растёт с глубиной:
                      //                       +1 за 2 этажа, кап +8 — curseBuffEnemy, аудит 2026-12-13)
  hpPct: 0.40,        //                       макс. хиты +40% (было 30% — аудит 2026-12-13:
                      //                       проклятие не сдерживало «бога» 5-го этажа)
};

const SHADOW_MIN_FLOOR = 4;     // F1-3 — обучающие этажи, тени нет
const SHADOW_EXCESS_MIN = 3;    // «тащит» = уровень на 3+ выше кривой этажа
const SHADOW_PCT_PER = 10;      // +10% к шансу тени за каждый лишний уровень (было 7)
const SHADOW_MAX_PCT = 40;      // потолок шанса (было 30)
// v=20261214t итерация 4: после аудита точности (AC+4 обычным тварям F6+, atkAdd F6-10→3 /
// F11-13→4 — точность врага 45/51/56/50 ≈ цель «больше-менее 50%», герой промахивается 17-21%
// на F6-13) смерти F6-8 остались ниже коридора 3-5% (2,5%) — тени снова сильнее: урон +2/поп
// (летальность без роста точности врага — SHADOW_ATK_ADD не трогаем, иначе уедет цель 50%)
// и хиты ×2.0 (TTK↑ → больше атак врага). Частота (PCT_PER/MAX_PCT/EXCESS_MIN) не менялась:
// урок v-m — рост частоты = перегрев + схлопывание глубокого хвоста.
const SHADOW_HP_K = 2;          // хиты тени ×2.0 (итерация 4; было 1.9 → 1.75)
const SHADOW_DMG_ADD = 9;       // +9 к урону каждым попаданием (итерация 4; было 7 → 5)
const SHADOW_ATK_ADD = 3;       // +3 к бонусу атаки (было 2)

const ENEMY_ADAPT_K = 11;

// ─── лут ───
const LOOT = {
  enemyDropPct: [5, 25],        // шанс предмета с врага, % (случайный в диапазоне)
  typeOdds: { potion: 0.47, weapon: 0.20, scroll: 0.10, gear: 0.23 },
  // веса редкостей [t0, t1, t2, t3] по этажам 1..4 и 5+
  tierByFloor: [[70, 30, 0, 0], [50, 40, 10, 0], [30, 45, 20, 5], [15, 40, 35, 10], [5, 30, 40, 25]],
  plusWeights: [45, 30, 17, 8],              // веса: +plusMax, −1, −2, −3 (минимум 0)
  rarity: { unique: 0.01, rare: 0.10 },      // ролл редкости: 1% уникальное, ещё 10% редкое
  rarityBonus: { rare: 3, unique: 5 },       // сверх plusMaxFor(level); chances редкости не менялись
  shopDowngrade: 0.30, shopRareMult: 1.6, shopUniqueMult: 2.5,
  shopGoldShare: 0.3,
  shopGoldShareHi: 0.22,
  shopGoldCurve: [[1, 50], [3, 124], [5, 536], [8, 837], [10, 1038], [12, 1631], [15, 2845],
    [18, 3684], [20, 3742], [24, 4200], [28, 4800], [32, 5400], [40, 6600], [50, 8400],
    [60, 10200], [70, 12000], [80, 13800], [90, 15600], [99, 17400]],
  chest: { items: [1, 2], gold: [15, 45] },   // сундук: всегда
  bossGoldBonus: 25,                           // босс: +25×этаж золота
  bossTalismanPct: 5,
  sellRate: 0.4,                               // торговец скупает за 40%
  potMax: 5, potConvertPct: 0.10,
};

const ITEM_PROPS = {
  weapon: [
    { id: 'flame', name: 'Пламя', desc: '+5% урона огнём при попадании' },
    { id: 'frost', name: 'Иней', desc: '+5% урона холодом при попадании' },
    { id: 'vampir', name: 'Вампиризм', desc: 'лечит героя на 10% нанесённого урона' },
    { id: 'keen', name: 'Острота', desc: 'критическое попадание на 19–20' },
    { id: 'luck', name: 'Удача', desc: 'раз за бой: переброс натуральной 1 на атаке' },
    { id: 'demon', name: 'Истребитель демонов', desc: '+10% урона демонам и дьяволам' },
    { id: 'undead', name: 'Истребитель нежити', desc: '+10% урона нежити' },
    { id: 'dragon', name: 'Истребитель драконов', desc: '+10% урона драконам' },
    { id: 'arcana', name: 'Арканы', desc: '+1 к броскам атаки заклинаний и к их СЛ' },
    { id: 'greed', name: 'Алчность', desc: '+25% золота с убийств' },
  ],
  gear: [
    { id: 'ward', name: 'Оберег', desc: '+1 ко всем спасброскам' },
    { id: 'spikes', name: 'Шипы', desc: 'отражает 5–10% урона огнём при ударе в ближнем бою' },
    { id: 'hawk', name: 'Орлиный глаз', desc: '+2 к инициативе' },
    { id: 'fortress', name: 'Крепость', desc: '+5–10% к максимальным хитам' },
    { id: 'regen', name: 'Исцеление', desc: '+5% хитов за зачищенную комнату' },
  ],
  shield: [
    { id: 'sturdy', name: 'Крепкий', desc: 'шанс заблокировать атаку 3–15%' },
  ],
};

// ─── эпитафии для экрана смерти (в духе тёмного фэнтези) ───
const EPITAPHS = [
  'Тьма забирает своих. Но помните: каждая смерть делает путь короче.',
  'Его имя уже выжжено на костяной стене склепа.',
  'Факел погас. Твари лизнут доспехи, прежде чем их найдут.',
  'Здесь упал ещё один исследователь. Склеп помнит всех.',
  'Говорят, в бездне нет героев. Склеп доказал это лично.',
  'Он дошёл до последних дверей. Двери не пустили.',
];