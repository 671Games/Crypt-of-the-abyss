'use strict';
// ═══ Склеп Бездны — sprites.js ═══
// SVG-силуэты в духе Darkest Dungeon: тёмные фигуры, контровой свет факела,
// светящиеся глаза. Все sprites рисуются в viewBox 0 0 100 140, земля y≈136.
// Общие градиенты/фильтры объявляет UI один раз (Sprites.defs()).

const Sprites = (function () {
  // ──small helper-конструкторы частей ──
  const sh = (rx = 32, cx = 50) =>
    `<ellipse cx="${cx}" cy="136" rx="${rx}" ry="5" fill="url(#ddShadow)"/>`;
  const limb = (d, w = 7, c = '#17110b') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const body = d => `<path d="${d}" fill="url(#ddBody)"/>`;
  const body2 = (d, f = '#1d150d') => `<path d="${d}" fill="${f}"/>`;
  const eye = (x, y, r = 2, c = '#ff4a2a') =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" filter="url(#ddGlow)"/>`;
  const blade = d =>
    `<path d="${d}" fill="#2c2317" stroke="#b08d4a" stroke-width="0.9" stroke-linejoin="round"/>`;
  // v=20261213c: нормальный клинок — сужающееся остриё, гарда, рукоять и навершие.
  // Заменяет тупые parallelogram-клинки (выглядели «нажовкой» в руках у барда и монстров).
  // (hx, hy) — кисть руки, ang — поворот от вертикали (градусы, по часовой), len — длина клинка.
  const swordAt = (hx, hy, ang, len, w = 1.5) =>
    `<g transform="translate(${hx},${hy}) rotate(${ang})">` +
    `<path d="M${-w},0 L${-(w * 0.72)},${-(len - 5)} L0,${-len} L${w * 0.72},${-(len - 5)} L${w},0 Z" fill="#2c2317" stroke="#b08d4a" stroke-width=".9" stroke-linejoin="round"/>` +
    `<path d="M${-(w * 1.6 + 2)},0 L${w * 1.6 + 2},0" stroke="#8a6a30" stroke-width="2.2" stroke-linecap="round"/>` +
    `<rect x="${-(w * 0.8)}" y="0.8" width="${w * 1.6}" height="5.6" rx="1.1" fill="#3a2a14"/>` +
    `<circle cx="0" cy="7.4" r="1.5" fill="#8a6a30"/>` +
    `</g>`;
  const rim = (d, o = 0.5) =>
    `<path d="${d}" fill="none" stroke="#9a6a28" stroke-width="1.1" opacity="${o}" stroke-linecap="round"/>`;
  const claws = (x, y, c = '#c9b48a') =>
    `<path d="M${x},${y} l-3,5 M${x + 3},${y} l0,6 M${x + 6},${y} l3,5" stroke="${c}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  // ── детали: складки, строчка, заклёпки, пряжки, волосы ──
  const fold = (d, o = 0.5, w = 1) =>
    `<path d="${d}" fill="none" stroke="#000" stroke-width="${w}" opacity="${o}" stroke-linecap="round"/>`;
  const stitch = (d, c = 'rgba(154,106,40,.45)') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width=".8" stroke-dasharray="2.4 2.2"/>`;
  const rivet = (x, y, c = '#8a6a30') => `<circle cx="${x}" cy="${y}" r=".9" fill="${c}" opacity=".9"/>`;
  const buckle = (x, y, w = 5.4, h = 4.2, c = '#8a6a30') =>
    `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="1" fill="rgba(10,7,4,.6)" stroke="${c}" stroke-width="1"/>`;
  const hair = (d, w = 2.6, c = '#241a10') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const strand = (d, c = '#0f0a06', w = 1.3) =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

  const SPIDER_PALS = {
    brown: { abd: '#3b2b19', ceph: '#46331e', spot: '#4a3a1c', spec: '#0a0704', gloss: '#f4efe6', eye: '#ffd05a', fang: '#c9b48a', legN: '#c9d2d8', legF: '#9aa4ab' },
    venom: { abd: '#20361a', ceph: '#28421f', spot: '#3d5a24', spec: '#05110a', gloss: '#eefae6', eye: '#a4ff4f', fang: '#d8e6b8', legN: '#cfe0c8', legF: '#8fae86' },
    toxic: { abd: '#2b1a38', ceph: '#362246', spot: '#492b5d', spec: '#110517', gloss: '#f6eefa', eye: '#d9a2ff', fang: '#e0c8ea', legN: '#d8cde4', legF: '#a294b4' },
    silver: { abd: '#98a2ab', ceph: '#848e97', spot: '#66707a', spec: '#39424a', gloss: '#ffffff', eye: '#ffd05a', fang: '#eef3f6', legN: '#e6ecf0', legF: '#aab4bc' }
  };
  // фабрика тела паука: P — палитра из SPIDER_PALS; композиция = итерация 9
  // (брюхо-овал + зазубренная головогрудь + иглы-ноги на головогруди + дрожь
  // dd-legs + тапы dd-arm-l/r); глаза и клыки тонированы под палитру
  const spiderBody = (P) => sh(34) +
    // брюхо — глянцевый овал; dd-tail — покачивание вокруг талии; ног нет
    '<g class="dd-tail" style="transform-origin:40px 66px;animation-duration:17.2s;animation-delay:-8.1s">' +
    body2('M25,50 Q25,31 40,31 Q55,31 55,50 Q55,69 40,69 Q25,69 25,50 Z', P.abd) +
    // глянец: два белых блика по верхнему краю овала
    `<path d="M31,38 Q36,33 44,33" stroke="${P.gloss}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".45"/>` +
    `<path d="M29,46 Q31,39 36,36" stroke="${P.gloss}" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".3"/>` +
    // узор склепа: редкие бледные пятна + тёмные вкрапления
    `<ellipse cx="35" cy="50" rx="3.2" ry="2" fill="${P.spot}" opacity=".4" transform="rotate(10 35 50)"/>` +
    `<ellipse cx="45" cy="52" rx="2.8" ry="1.8" fill="${P.spot}" opacity=".38" transform="rotate(-12 45 52)"/>` +
    `<ellipse cx="40" cy="60" rx="2.2" ry="1.4" fill="${P.spot}" opacity=".35" transform="rotate(40 40 60)"/>` +
    `<ellipse cx="36" cy="58" rx="1.6" ry="1" fill="${P.spec}" opacity=".6"/>` +
    `<ellipse cx="45" cy="43" rx="1.4" ry="0.9" fill="${P.spec}" opacity=".55"/>` +
    // контровой свет факела по верхнему краю овала
    rim('M25,50 Q25,31 40,31', .55) +
    '</g>' +
    // головогрудь — сужающийся клин под брюхом с зазубриной низа (хелицеры)
    body2('M32,72 Q32,66 40,66 Q48,66 48,72 L45,86 L42,90 L40,87 L38,90 L35,86 Z', P.ceph) +
    rim('M32,72 Q32,66 40,66', .6) +
    '<g class="dd-head" style="transform-origin:40px 78px;animation-duration:15.6s;animation-delay:-5.4s">' +
    // ноги в dd-legs (общая дрожь); крепления — на ГОЛОВОГРУДИ (y77-87)
    '<g class="dd-legs" style="transform-origin:40px 80px;animation-duration:9.4s;animation-delay:-3.1s">' +
    // ПРАВАЯ сторона (4 иглы, темнее — дальняя сторона тела): «рога», горизонталь,
    // диагональ, вниз; пара 1-2 в dd-arm-r (тап)
    '<g class="dd-arm-r" style="transform-origin:46px 77px;animation-duration:13.7s;animation-delay:-6.3s">' +
    `<path d="M45,77 L56,57 L52,36" fill="none" stroke="${P.legF}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="miter"/>` +
    `<path d="M46.5,81 L64,78 L74,88" fill="none" stroke="${P.legF}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="miter"/>` +
    '</g>' +
    `<path d="M45,84 L59,96 L65,118" fill="none" stroke="${P.legF}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="miter"/>` +
    `<path d="M43,87 L50,106 L48,132" fill="none" stroke="${P.legF}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="miter"/>` +
    // ЛЕВАЯ сторона (4 иглы, светлее — ближняя): веер влево; пара 1-2 в dd-arm-l
    '<g class="dd-arm-l" style="transform-origin:34px 77px;animation-duration:14.2s;animation-delay:-2.6s">' +
    `<path d="M35,77 L24,57 L28,36" fill="none" stroke="${P.legN}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="miter"/>` +
    `<path d="M33.5,81 L16,78 L6,88" fill="none" stroke="${P.legN}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="miter"/>` +
    '</g>' +
    `<path d="M35,84 L21,96 L15,118" fill="none" stroke="${P.legN}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="miter"/>` +
    `<path d="M37,87 L30,106 L32,132" fill="none" stroke="${P.legN}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="miter"/>` +
    '</g>' +
    // лицо: компактный кластер глаз НА ГОЛОВОГРУДИ, выше корней ног
    eye(37.5, 72.5, 1.1, P.eye) + eye(42.5, 72.5, 1.1, P.eye) +
    eye(35.5, 74.5, .7, P.eye) + eye(44.5, 74.5, .7, P.eye) +
    eye(38.5, 75, .65, P.eye) + eye(41.5, 75, .65, P.eye) +
    // клыки: светлые кончики в зазубрине головогруди
    `<path d="M38,90 L37,95" stroke="${P.fang}" stroke-width="1" fill="none" stroke-linecap="round"/>` +
    `<path d="M42,90 L43,95" stroke="${P.fang}" stroke-width="1" fill="none" stroke-linecap="round"/>` +
    '</g>';

  // ═══ ГЕРОИ ═══
  const heroes = {
    fighter: () => sh(34) +
      // ноги и сапоги
      limb('M43,90 L41,114 L39,132', 9) + limb('M57,90 L59,114 L61,132', 9) +
      body2('M34,128 L46,128 L46,136 L33,136 Z') + body2('M54,128 L66,128 L67,136 L54,136 Z') +
      // торс в доспехе + наплечники
      body('M35,54 Q50,46 65,54 L68,76 Q66,94 50,96 Q34,94 32,76 Z') +
      `<circle cx="35" cy="56" r="7.5" fill="#241a10"/><circle cx="65" cy="56" r="7.5" fill="#241a10"/>` +
      // пояс
      `<rect x="36" y="84" width="28" height="5" rx="2" fill="#3a2a14"/>` +
      // шлем с плюмажем
      `<circle cx="50" cy="32" r="10.5" fill="#1d150d"/>` +
      body2('M44,22 Q50,4 58,10 Q54,16 52,24 Z', '#5a2a18') +
      `<rect x="42" y="30" width="16" height="3.4" rx="1.6" fill="#0a0704"/>` +
      eye(46, 31.5, 1.1, '#ffb066') + eye(54, 31.5, 1.1, '#ffb066') +
      // правая рука — меч вверх
      '<g class="dd-arm-r" style="transform-origin:63px 60px;animation-duration:15.6s;animation-delay:-3.6s">' +
      limb('M63,60 L74,50 L77,40', 6) +
      blade('M74,40 L80,40 L82,14 L77,4 L72,14 Z') +
      '</g>' +
      // левая рука — щит
      '<g class="dd-arm-l" style="transform-origin:37px 60px;animation-duration:17.0s;animation-delay:-1.2s">' +
      limb('M37,60 L28,68', 6) +
      body2('M18,56 Q29,50 35,60 Q36,80 26,92 Q16,82 16,64 Z', '#241a10') +
      `<path d="M20,60 Q28,56 32,62" stroke="#8a6a30" stroke-width="1.4" fill="none"/>` +
      `<circle cx="26" cy="72" r="4" fill="none" stroke="#8a6a30" stroke-width="1.2"/>` +
      '</g>' +
      rim('M65,54 L68,76', 0.55) + rim('M50,46 Q58,48 62,54', 0.4) +
      // ─ детали: балтирик, швы, заклёпки, ремни сапог, кромка клинка ─
      `<path d="M60,53 L42,84" stroke="#33240f" stroke-width="3.2" fill="none"/>` +
      stitch('M58.5,55 L43.5,82') +
      rim('M50,50 L50,80', 0.3) +
      buckle(44, 84.5, 5, 4) +
      fold('M28,54 Q35,47 42,53', 0.6) + fold('M58,53 Q65,47 72,54', 0.6) +
      `<path d="M35,120 L45,117 M55,117 L65,120" stroke="#0d0906" stroke-width="1.6" fill="none"/>` +
      `<path d="M44,47 Q50,51 56,47" stroke="#0d0906" stroke-width="1.4" fill="none"/>` +
      rivet(20, 60) + rivet(32, 60) + rivet(26, 88) +
      `<path d="M77.5,10 L78.5,36" stroke="#d8b45a" stroke-width=".7" opacity=".65"/>` +
      strand('M48,8 Q50,14 49,20 M53,9 Q54,15 52,21', '#3a1a10', 1),

    paladin: () => sh(34) +
      limb('M43,90 L41,114 L39,132', 9) + limb('M57,90 L59,114 L61,132', 9) +
      // торс + табарда с солнечным знаком
      body('M35,54 Q50,46 65,54 L68,76 Q66,94 50,96 Q34,94 32,76 Z') +
      body2('M44,56 L56,56 L58,92 Q50,98 42,92 Z', '#3a2c14') +
      `<circle cx="50" cy="70" r="5" fill="none" stroke="#d8b45a" stroke-width="1.6"/>` +
      `<circle cx="50" cy="70" r="1.8" fill="#d8b45a"/>` +
      `<circle cx="35" cy="56" r="7.5" fill="#241a10"/><circle cx="65" cy="56" r="7.5" fill="#241a10"/>` +
      // голова, шлем, нимб
      `<circle cx="50" cy="32" r="10" fill="#1d150d"/>` +
      `<path d="M40,28 Q50,16 60,28 L60,32 L40,32 Z" fill="#241a10"/>` +
      `<ellipse cx="50" cy="16" rx="13" ry="3.6" fill="none" stroke="#e8c46a" stroke-width="1.6" filter="url(#ddGlow)" opacity="0.9"/>` +
      eye(46, 33, 1.1, '#ffd88a') + eye(54, 33, 1.1, '#ffd88a') +
      '<g class="dd-arm-r" style="transform-origin:63px 60px;animation-duration:16.3s;animation-delay:-2.1s">' +
      limb('M63,60 L74,52 L78,44', 6) +
      '<g transform="rotate(10 78 45)">' +
      `<path d="M78,46 L78,20" stroke="#3a2a14" stroke-width="4.2" stroke-linecap="round"/>` +
      `<path d="M79.4,43 L79.4,23" stroke="#5a4322" stroke-width="1.1" opacity=".65"/>` +
      `<path d="M76,31 L80,30.6 M76,36 L80,35.6 M76,41 L80,40.6" stroke="#0d0906" stroke-width="1.2" fill="none"/>` +
      blade('M64,8 L86,8 L92,13 L92,17 L86,22 L64,22 Z') +
      `<path d="M65,9 L85,9" stroke="#d8b45a" stroke-width=".8" opacity=".55"/>` +
      `<path d="M86,9 L91,13 L91,17" stroke="#d8b45a" stroke-width=".9" fill="none" opacity=".75"/>` +
      `<path d="M78,22 L78,29" stroke="#8a6a30" stroke-width="2.2" stroke-linecap="round"/>` +
      '</g>' +
      '</g>' +
      // левая рука
      '<g class="dd-arm-l" style="transform-origin:37px 60px;animation-duration:14.3s;animation-delay:-6.3s">' +
      limb('M37,60 L30,72', 6) +
      '</g>' +
      rim('M65,54 L68,76', 0.55) + rim('M40,28 Q50,20 60,28', 0.4) +
      // ─ детали: лучи солнца, отделка табарды, наплечники (оправие молота переехало
      // внутрь dd-arm-r в 26p — иначе кромка не следовала за замахом) ─
      `<g stroke="#d8b45a" stroke-width=".8" opacity=".7"><path d="M50,62.5 L50,60 M50,77.5 L50,80 M42.5,70 L40,70 M57.5,70 L60,70 M44.6,64.6 L42.8,62.8 M55.4,64.6 L57.2,62.8 M44.6,75.4 L42.8,77.2 M55.4,75.4 L57.2,77.2"/></g>` +
      stitch('M45,58 L43.5,88 M55,58 L56.5,88') +
      buckle(50, 93, 5, 4) +
      fold('M28,54 Q35,47 42,53', 0.6) + fold('M58,53 Q65,47 72,54', 0.6) +
      `<path d="M35,120 L45,117 M55,117 L65,120" stroke="#0d0906" stroke-width="1.6" fill="none"/>` +
      `<path d="M44,46 Q50,50 56,46" stroke="#0d0906" stroke-width="1.4" fill="none"/>`,

    rogue: () => sh(30) +
      // тонкие ноги
      limb('M44,92 L42,114 L40,132', 7) + limb('M56,92 L58,114 L60,132', 7) +
      // плащ
      body2('M36,54 Q30,80 32,108 L40,100 Q36,78 40,58 Z', '#191208') +
      // худой торс
      body('M38,56 Q50,50 62,56 L64,76 Q62,92 50,94 Q38,92 36,76 Z') +
      `<rect x="40" y="82" width="20" height="4" rx="2" fill="#33240f"/>` +
      // капюшон (острый) + шарф
      body2('M38,36 Q38,16 50,14 Q62,16 62,36 Q56,30 50,30 Q44,30 38,36 Z', '#191208') +
      body2('M42,32 Q50,26 58,32 L58,40 Q50,36 42,40 Z', '#0f0a06') +
      eye(46, 34, 1.2, '#e8d8a0') + eye(54, 34, 1.2, '#e8d8a0') +
      `<path d="M42,44 Q50,50 58,44 L60,52 Q50,58 40,52 Z" fill="#3a1c14"/>` +
      // два кинжала — явное оружие: рукоять, навершие, крестовина, клинок с остриём
      '<g class="dd-arm-r" style="transform-origin:61px 60px;animation-duration:13.6s;animation-delay:-5.4s">' +
      limb('M61,60 L70,54', 5) +
      `<path d="M66.5,57.5 L71.5,52.5" stroke="#3a2a14" stroke-width="3.2" stroke-linecap="round"/>` +
      `<circle cx="65.8" cy="58.2" r="1.7" fill="#8a6a30"/>` +
      `<path d="M69.7,48.7 L75.3,54.3" stroke="#8a6a30" stroke-width="2" stroke-linecap="round"/>` +
      blade('M71,49 L80.1,41.1 L85.7,38.3 L82.9,43.9 L75,53 Z') +
      `<path d="M73,48.6 L83.5,40" stroke="#d8b45a" stroke-width=".7" opacity=".6" fill="none"/>` +
      '</g>' +
      '<g class="dd-arm-l" style="transform-origin:39px 60px;animation-duration:15.6s;animation-delay:-1.5s">' +
      limb('M39,60 L30,54', 5) +
      `<path d="M33.5,57.5 L28.5,52.5" stroke="#3a2a14" stroke-width="3.2" stroke-linecap="round"/>` +
      `<circle cx="34.2" cy="58.2" r="1.7" fill="#8a6a30"/>` +
      `<path d="M30.3,48.7 L24.7,54.3" stroke="#8a6a30" stroke-width="2" stroke-linecap="round"/>` +
      blade('M29,49 L19.9,41.1 L14.3,38.3 L17.1,43.9 L25,53 Z') +
      `<path d="M27,48.6 L16.5,40" stroke="#d8b45a" stroke-width=".7" opacity=".6" fill="none"/>` +
      '</g>' +
      rim('M62,56 L64,76', 0.5) +
      // ─ детали: складки капюшона и плаща, сумка, хвост шарфа, обмотки сапог ─
      fold('M41,19 Q39,28 41,36 M50,15 Q49,23 50,29 M59,19 Q61,28 59,36', 0.45) +
      fold('M33,64 Q31,84 33,102 M37,60 Q35,78 37,96', 0.5) +
      `<rect x="57" y="82" width="8" height="7" rx="2" fill="#241a10" stroke="#3a2a14" stroke-width="1"/>` +
      `<path d="M57,85.5 L65,85.5" stroke="#3a2a14" stroke-width="1"/>` +
      buckle(50, 84, 4.6, 3.6) +
      `<path d="M58,46 Q64,52 63,60" stroke="#3a1c14" stroke-width="2.2" fill="none"/>` +
      `<path d="M38,110 L44,114 M44,110 L38,114 M56,110 L62,114 M62,110 L56,114" stroke="#0d0906" stroke-width="1.1" fill="none"/>` +
      rim('M40,56 Q46,51 52,53', 0.3),

    bard: () => sh(31) +
      limb('M43,92 L41,114 L39,132', 7.5) + limb('M57,92 L59,114 L61,132', 7.5) +
      // плащ
      body2('M37,54 Q28,84 34,112 L42,102 Q37,80 42,58 Z', '#3a1418') +
      // торс
      body('M37,56 Q50,50 63,56 L65,76 Q63,92 50,94 Q37,92 35,76 Z') +
      `<path d="M44,60 Q50,66 56,60" stroke="#8a6a30" stroke-width="1.2" fill="none"/>` +
      `<circle cx="50" cy="72" r="3" fill="none" stroke="#8a6a30" stroke-width="1.1"/>` +
      // шляпа с пером
      `<ellipse cx="50" cy="24" rx="15" ry="3.6" fill="#1d150d"/>` +
      body2('M42,24 Q44,10 50,8 Q56,10 58,24 Z', '#1d150d') +
      `<path d="M56,14 Q66,4 72,8 Q66,12 60,18 Z" fill="#7a2a20"/>` +
      // лицо
      `<circle cx="50" cy="34" r="8" fill="#1d150d"/>` +
      eye(47, 33, 1.1, '#ffd88a') + eye(53, 33, 1.1, '#ffd88a') +
      // рапира
      '<g class="dd-arm-r" style="transform-origin:62px 60px;animation-duration:14.3s;animation-delay:-7.2s">' +
      limb('M62,60 L72,52', 5) +
      swordAt(72, 52, 42, 24) +
      '</g>' +
      rim('M63,56 L65,76', 0.5) +
      // ─ детали: складки плаща, шнуровка дублета, пояс, поле шляпы, волосы ─
      fold('M31,64 Q29,86 33,106 M36,60 Q34,80 36,98', 0.5) +
      `<path d="M46,62 L54,68 M54,62 L46,68 M46,70 L54,76 M54,70 L46,76" stroke="#8a6a30" stroke-width=".8" fill="none" opacity=".75"/>` +
      `<rect x="39" y="82" width="22" height="4" rx="2" fill="#33240f"/>` +
      buckle(50, 84, 4.6, 3.6) +
      `<rect x="43" y="21" width="14" height="2.8" rx="1" fill="#3a1418"/>` +
      `<path d="M58,12 Q64,7 70,9" stroke="#a84a38" stroke-width=".8" fill="none" opacity=".8"/>` +
      hair('M42,30 Q40,38 42,45 M58,30 Q60,38 58,45', 2, '#241a10') +
      `<path d="M74,50 L87,36" stroke="#d8b45a" stroke-width=".6" opacity=".5"/>` +
      `<path d="M35,120 L45,117 M55,117 L65,120" stroke="#0d0906" stroke-width="1.5" fill="none"/>`,

    sorcerer: () => sh(30) +
      // robes — wide robe instead of legs
      body('M40,50 Q50,44 60,50 L70,120 Q50,130 30,120 Z') +
      body2('M30,120 Q50,130 70,120 L72,132 Q50,138 28,132 Z', '#120c07') +
      // пояс с рунами
      `<rect x="40" y="78" width="20" height="4" rx="2" fill="#33240f"/>` +
      `<circle cx="50" cy="66" r="4" fill="none" stroke="#6a4a8a" stroke-width="1.2" filter="url(#ddGlow)"/>` +
      // капюшон
      body2('M39,34 Q38,14 50,12 Q62,14 61,34 Q55,27 50,27 Q45,27 39,34 Z', '#160f1a') +
      body2('M43,30 Q50,24 57,30 L57,38 Q50,34 43,38 Z', '#0d0810') +
      eye(46.5, 32, 1.2, '#c89aff') + eye(53.5, 32, 1.2, '#c89aff') +
      // правая рука + парящая сфера
      '<g class="dd-arm-r" style="transform-origin:60px 58px;animation-duration:17.0s;animation-delay:-2.7s">' +
      limb('M60,58 L70,52', 5.5) +
      `<circle cx="76" cy="46" r="7" fill="#2a1a3a" stroke="#a878e8" stroke-width="1.3" filter="url(#ddGlow)"/>` +
      `<circle cx="76" cy="46" r="2.6" fill="#d8b8ff"/>` +
      `<path d="M84,38 l3,-3 M86,48 l4,1 M70,36 l-1,-4" stroke="#a878e8" stroke-width="1.2" stroke-linecap="round"/>` +
      '</g>' +
      // левая рука
      '<g class="dd-arm-l" style="transform-origin:40px 58px;animation-duration:13.6s;animation-delay:-4.8s">' +
      limb('M40,58 L32,66', 5.5) +
      '</g>' +
      rim('M60,50 L66,80', 0.45) +
      // ─ детали: складки халата, рунный подгиб, мантыя, манжеты ─
      fold('M42,86 Q39,104 37,118 M58,86 Q61,104 63,118', 0.45) +
      stitch('M33,122 Q50,131 67,122', 'rgba(106,74,138,.5)') +
      buckle(50, 80, 5, 3.8) +
      `<path d="M40,52 Q50,58 60,52" stroke="#0d0906" stroke-width="1.3" fill="none"/>` +
      `<path d="M66,52 L69,56 M34,62 L37,66" stroke="#33240f" stroke-width="2.4" fill="none"/>` +
      rim('M40,16 Q50,12 58,20', 0.3),

    // ═══ ГЕРОИНИ (женские силуэты тех же классов) ═══
    'fighter-f': () => sh(32) +
      // ноги и сапоги
      limb('M44,92 L42,114 L40,132', 8) + limb('M56,92 L58,114 L60,132', 8) +
      body2('M35,128 L46,128 L46,136 L34,136 Z') + body2('M54,128 L65,128 L66,136 L54,136 Z') +
      // латная юбка (фальд) поверх бёдер
      body2('M38,82 L62,82 L66,104 Q50,111 34,104 Z', '#241a10') +
      fold('M44,84 L42,104 M50,84 L50,106 M56,84 L58,104', 0.5) +
      rivet(40, 86) + rivet(50, 86) + rivet(60, 86) +
      // торс: узкие плечи, талия
      body('M37,54 Q50,47 63,54 L65,70 Q61,80 59,84 L41,84 Q39,80 35,70 Z') +
      rim('M44,60 Q50,64 56,60', 0.3) +
      rim('M63,54 L65,70', 0.55) +
      `<circle cx="37" cy="56" r="6.5" fill="#241a10"/><circle cx="63" cy="56" r="6.5" fill="#241a10"/>` +
      fold('M31,54 Q37,48 43,54', 0.6) + fold('M57,54 Q63,48 69,54', 0.6) +
      // пояс
      `<rect x="39" y="80" width="22" height="4.6" rx="2" fill="#3a2a14"/>` +
      buckle(50, 82.3, 5.4, 4.2) +
      // шлем, гребень, хвост
      `<circle cx="50" cy="32" r="9.8" fill="#1d150d"/>` +
      body2('M45,23 Q50,6 57,11 Q53,17 52,25 Z', '#5a2a18') +
      `<rect x="43" y="30" width="14" height="3.2" rx="1.5" fill="#0a0704"/>` +
      eye(46.5, 31.5, 1.1, '#ffb066') + eye(53.5, 31.5, 1.1, '#ffb066') +
      hair('M42,34 Q35,46 38,58 Q34,70 38,80', 3, '#2a1a10') +
      strand('M41,40 Q37,50 39,60 M40,62 Q37,70 39,76', '#3a2a18', 1) +
      // правая рука — меч вверх
      '<g class="dd-arm-r" style="transform-origin:61px 60px;animation-duration:15.0s;animation-delay:-6.0s">' +
      limb('M61,60 L72,50 L75,40', 5.5) +
      blade('M72,40 L78,40 L80,14 L75,4 L70,14 Z') +
      `<path d="M75,10 L76,36" stroke="#d8b45a" stroke-width=".7" opacity=".65"/>` +
      '</g>' +
      // левая рука — щит
      '<g class="dd-arm-l" style="transform-origin:39px 60px;animation-duration:17.7s;animation-delay:-3.3s">' +
      limb('M39,60 L30,68', 5.5) +
      body2('M20,56 Q30,50 35,60 Q36,80 27,92 Q17,82 17,64 Z', '#241a10') +
      `<path d="M22,60 Q29,56 33,62" stroke="#8a6a30" stroke-width="1.3" fill="none"/>` +
      `<circle cx="26" cy="72" r="4" fill="none" stroke="#8a6a30" stroke-width="1.2"/>` +
      rivet(22, 60) + rivet(32, 60) + rivet(26, 87) +
      '</g>' +
      // ремни сапог, горжет
      `<path d="M36,120 L45,117 M55,117 L64,120" stroke="#0d0906" stroke-width="1.5" fill="none"/>` +
      `<path d="M44,48 Q50,52 56,48" stroke="#0d0906" stroke-width="1.3" fill="none"/>`,

    'paladin-f': () => sh(32) +
      limb('M44,94 L42,114 L40,132', 8) + limb('M56,94 L58,114 L60,132', 8) +
      body2('M35,128 L46,128 L46,136 L34,136 Z') + body2('M54,128 L65,128 L66,136 L54,136 Z') +
      // длинная юбка под табардой
      body2('M38,84 L62,84 L67,116 Q50,124 33,116 Z', '#1d150d') +
      fold('M43,88 L40,114 M50,88 L50,118 M57,88 L60,114', 0.45) +
      // плащ
      body2('M38,52 Q29,84 35,110 L43,100 Q38,76 43,56 Z', '#2c1418') +
      fold('M34,66 Q32,86 36,104', 0.5) +
      // торс
      body('M37,54 Q50,47 63,54 L65,70 Q61,80 59,84 L41,84 Q39,80 35,70 Z') +
      // табарда с солнечным знаком
      body2('M44,56 L56,56 L58,90 Q50,95 42,90 Z', '#3a2c14') +
      `<circle cx="50" cy="70" r="5" fill="none" stroke="#d8b45a" stroke-width="1.6"/>` +
      `<circle cx="50" cy="70" r="1.8" fill="#d8b45a"/>` +
      `<g stroke="#d8b45a" stroke-width=".8" opacity=".75"><path d="M50,62.5 L50,60 M50,77.5 L50,80 M42.5,70 L40,70 M57.5,70 L60,70 M44.6,64.6 L42.8,62.8 M55.4,64.6 L57.2,62.8 M44.6,75.4 L42.8,77.2 M55.4,75.4 L57.2,77.2"/></g>` +
      stitch('M45,58 L43.5,88 M55,58 L56.5,88') +
      `<circle cx="37" cy="56" r="6.5" fill="#241a10"/><circle cx="63" cy="56" r="6.5" fill="#241a10"/>` +
      // голова, шлем, нимб, косы
      `<circle cx="50" cy="32" r="9.5" fill="#1d150d"/>` +
      `<path d="M41,28 Q50,17 59,28 L59,32 L41,32 Z" fill="#241a10"/>` +
      `<ellipse cx="50" cy="16" rx="12.5" ry="3.4" fill="none" stroke="#e8c46a" stroke-width="1.6" filter="url(#ddGlow)" opacity="0.9"/>` +
      `<ellipse cx="50" cy="16" rx="10" ry="2.6" fill="none" stroke="#e8c46a" stroke-width=".7" opacity=".4"/>` +
      eye(46.5, 33, 1.1, '#ffd88a') + eye(53.5, 33, 1.1, '#ffd88a') +
      hair('M42,34 Q39,44 41,54', 2.4) + hair('M58,34 Q61,44 59,54', 2.4) +
      `<path d="M40,42 L43,43 M40,48 L43,49 M57,43 L60,42 M57,49 L60,48" stroke="#0d0906" stroke-width="1" fill="none"/>` +
      // правая рука — боевой молот (v=20261216q: тот же фикс перпендикулярности, что и у
      // мужского — сборка по осям + единый rotate(10°) вокруг хвата; все детали внутри
      // группы руки, чтобы не съезжали при замахе dd-arm-r)
      '<g class="dd-arm-r" style="transform-origin:61px 60px;animation-duration:16.3s;animation-delay:-0.9s">' +
      limb('M61,60 L72,52 L76,44', 5.5) +
      '<g transform="rotate(10 77 45)">' +
      `<path d="M77,46 L77,20" stroke="#3a2a14" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M78.4,43 L78.4,23" stroke="#5a4322" stroke-width="1" opacity=".65"/>` +
      `<path d="M75,31 L79,30.6 M75,36 L79,35.6 M75,41 L79,40.6" stroke="#0d0906" stroke-width="1.1" fill="none"/>` +
      blade('M63,8 L85,8 L91,13 L91,17 L85,22 L63,22 Z') +
      `<path d="M64,9 L84,9" stroke="#d8b45a" stroke-width=".8" opacity=".55"/>` +
      `<path d="M85,9 L90,13 L90,17" stroke="#d8b45a" stroke-width=".9" fill="none" opacity=".75"/>` +
      `<path d="M77,22 L77,29" stroke="#8a6a30" stroke-width="2" stroke-linecap="round"/>` +
      '</g>' +
      '</g>' +
      // левая рука
      '<g class="dd-arm-l" style="transform-origin:39px 60px;animation-duration:14.3s;animation-delay:-7.5s">' +
      limb('M39,60 L32,72', 5.5) +
      '</g>' +
      `<path d="M36,120 L45,117 M55,117 L64,120" stroke="#0d0906" stroke-width="1.5" fill="none"/>` +
      rim('M63,54 L65,70', 0.55),

    'rogue-f': () => sh(28) +
      // худые ноги
      limb('M45,94 L43,114 L41,132', 6.5) + limb('M55,94 L57,114 L59,132', 6.5) +
      // короткий плащ
      body2('M38,54 Q32,72 34,90 L41,84 Q37,70 42,57 Z', '#191208') +
      fold('M35,64 Q33,76 35,86', 0.5) +
      // стройный торс с талией
      body('M39,56 Q50,50 61,56 L63,72 Q59,80 58,84 L42,84 Q41,80 37,72 Z') +
      rim('M45,61 Q50,65 55,61', 0.3) +
      `<rect x="41" y="80" width="18" height="4" rx="2" fill="#33240f"/>` +
      buckle(50, 82, 4.4, 3.4) +
      `<rect x="56" y="80" width="7" height="6" rx="1.5" fill="#241a10" stroke="#3a2a14" stroke-width="1"/>` +
      // капюшон + коса на плече
      body2('M39,36 Q38,17 50,15 Q61,17 61,36 Q56,30 50,30 Q45,30 39,36 Z', '#191208') +
      body2('M43,32 Q50,27 57,32 L57,40 Q50,36 43,40 Z', '#0f0a06') +
      eye(46.5, 34, 1.2, '#e8d8a0') + eye(53.5, 34, 1.2, '#e8d8a0') +
      fold('M42,22 Q40,30 42,37 M58,22 Q60,30 58,37', 0.45) +
      `<path d="M42,44 Q50,50 58,44 L60,52 Q50,58 40,52 Z" fill="#3a1c14"/>` +
      `<path d="M58,46 Q63,52 62,60" stroke="#3a1c14" stroke-width="2" fill="none"/>` +
      hair('M42,38 Q37,50 40,62 Q37,70 40,76', 2.6) +
      `<path d="M38,48 L42,49 M38,56 L42,57 M38,64 L42,65 M39,71 L42,72" stroke="#0d0906" stroke-width="1" fill="none"/>` +
      // два кинжала — явное оружие: рукоять, навершие, крестовина, клинок с остриём
      '<g class="dd-arm-r" style="transform-origin:60px 60px;animation-duration:12.9s;animation-delay:-4.2s">' +
      limb('M60,60 L69,54', 5) +
      `<path d="M65.5,57.5 L70.5,52.5" stroke="#3a2a14" stroke-width="3.2" stroke-linecap="round"/>` +
      `<circle cx="64.8" cy="58.2" r="1.7" fill="#8a6a30"/>` +
      `<path d="M68.7,48.7 L74.3,54.3" stroke="#8a6a30" stroke-width="2" stroke-linecap="round"/>` +
      blade('M70,49 L79.1,41.1 L84.7,38.3 L81.9,43.9 L74,53 Z') +
      `<path d="M72,48.6 L82.5,40" stroke="#d8b45a" stroke-width=".7" opacity=".6" fill="none"/>` +
      '</g>' +
      '<g class="dd-arm-l" style="transform-origin:40px 60px;animation-duration:15.6s;animation-delay:-2.4s">' +
      limb('M40,60 L31,54', 5) +
      `<path d="M34.5,57.5 L29.5,52.5" stroke="#3a2a14" stroke-width="3.2" stroke-linecap="round"/>` +
      `<circle cx="35.2" cy="58.2" r="1.7" fill="#8a6a30"/>` +
      `<path d="M31.3,48.7 L25.7,54.3" stroke="#8a6a30" stroke-width="2" stroke-linecap="round"/>` +
      blade('M30,49 L20.9,41.1 L15.3,38.3 L18.1,43.9 L26,53 Z') +
      `<path d="M28,48.6 L17.5,40" stroke="#d8b45a" stroke-width=".7" opacity=".6" fill="none"/>` +
      '</g>' +
      // обмотки сапог
      `<path d="M39,110 L45,114 M45,110 L39,114 M55,110 L61,114 M61,110 L55,114" stroke="#0d0906" stroke-width="1.1" fill="none"/>` +
      rim('M61,56 L63,72', 0.5),

    'bard-f': () => sh(29) +
      limb('M44,94 L42,114 L40,132', 7) + limb('M56,94 L58,114 L60,132', 7) +
      body2('M36,128 L46,128 L46,136 L35,136 Z') + body2('M54,128 L64,128 L65,136 L54,136 Z') +
      // плащ
      body2('M38,54 Q29,84 35,112 L43,102 Q38,80 43,58 Z', '#3a1418') +
      fold('M32,66 Q30,86 34,106', 0.5) +
      // торс + юбка-пеплум
      body('M38,56 Q50,50 62,56 L64,72 Q60,80 59,84 L41,84 Q40,80 36,72 Z') +
      body2('M40,82 L60,82 L64,100 Q50,107 36,100 Z', '#2c1014') +
      fold('M45,86 L43,100 M50,86 L50,102 M55,86 L57,100', 0.45) +
      `<path d="M44,60 Q50,66 56,60" stroke="#8a6a30" stroke-width="1.2" fill="none"/>` +
      `<circle cx="50" cy="72" r="3" fill="none" stroke="#8a6a30" stroke-width="1.1"/>` +
      `<path d="M46,64 L54,70 M54,64 L46,70" stroke="#8a6a30" stroke-width=".8" fill="none" opacity=".8"/>` +
      `<rect x="40" y="80" width="20" height="4" rx="2" fill="#33240f"/>` +
      buckle(50, 82, 4.6, 3.4) +
      // шляпа с пером + длинные волосы
      `<ellipse cx="50" cy="24" rx="14.5" ry="3.4" fill="#1d150d"/>` +
      body2('M43,24 Q45,10 50,8 Q55,10 57,24 Z', '#1d150d') +
      `<rect x="44" y="21" width="12" height="2.8" rx="1" fill="#3a1418"/>` +
      `<path d="M55,14 Q65,4 71,8 Q65,12 59,18 Z" fill="#7a2a20"/>` +
      `<path d="M57,12 Q63,7 69,9" stroke="#a84a38" stroke-width=".8" fill="none" opacity=".8"/>` +
      `<circle cx="50" cy="34" r="7.6" fill="#1d150d"/>` +
      eye(47, 33, 1.1, '#ffd88a') + eye(53, 33, 1.1, '#ffd88a') +
      hair('M43,30 Q39,42 42,54 Q39,60 42,66', 2.8) +
      hair('M57,30 Q61,42 58,54', 2.4) +
      strand('M42,38 Q40,46 42,54 M58,38 Q60,46 58,52', '#3a2a18', 1) +
      // рапира
      '<g class="dd-arm-r" style="transform-origin:61px 60px;animation-duration:14.3s;animation-delay:-6.6s">' +
      limb('M61,60 L71,52', 5) +
      swordAt(71, 52, 42, 24) +
      '</g>' +
      `<path d="M36,120 L45,117 M55,117 L64,120" stroke="#0d0906" stroke-width="1.5" fill="none"/>` +
      rim('M62,56 L64,72', 0.5),

    'sorcerer-f': () => sh(28) +
      // раструбное одеяние с разрезом
      body('M41,50 Q50,44 59,50 L67,116 Q58,124 50,123 Q42,124 33,116 Z') +
      body2('M33,116 Q50,126 67,116 L69,130 Q50,137 31,130 Z', '#120c07') +
      fold('M43,84 Q40,102 38,116 M57,84 Q60,102 62,116', 0.45) +
      fold('M50,103 L50,122', 0.55) +
      stitch('M36,118 Q50,127 64,118', 'rgba(106,74,138,.5)') +
      // рунический кушак с хвостами
      `<rect x="41" y="76" width="18" height="4" rx="2" fill="#33240f"/>` +
      buckle(50, 78, 4.6, 3.4, '#8a6ac8') +
      `<path d="M47,80 Q44,90 46,96 M53,80 Q56,90 54,96" stroke="#33240f" stroke-width="1.6" fill="none"/>` +
      `<circle cx="50" cy="64" r="4" fill="none" stroke="#6a4a8a" stroke-width="1.2" filter="url(#ddGlow)"/>` +
      // капюшон + пряди у лица
      body2('M40,34 Q39,15 50,13 Q61,15 60,34 Q55,27 50,27 Q45,27 40,34 Z', '#160f1a') +
      body2('M43.5,30 Q50,25 56.5,30 L56.5,38 Q50,34 43.5,38 Z', '#0d0810') +
      eye(46.5, 32, 1.2, '#c89aff') + eye(53.5, 32, 1.2, '#c89aff') +
      hair('M44,32 Q42,42 44,50 M56,32 Q58,42 56,50', 2.2, '#1d1424') +
      fold('M43,20 Q41,28 43,34 M57,20 Q59,28 57,34', 0.45) +
      // правая рука + парящая сфера
      '<g class="dd-arm-r" style="transform-origin:59px 58px;animation-duration:17.0s;animation-delay:-3.0s">' +
      limb('M59,58 L69,52', 5) +
      `<circle cx="75" cy="46" r="7" fill="#2a1a3a" stroke="#a878e8" stroke-width="1.3" filter="url(#ddGlow)"/>` +
      `<circle cx="75" cy="46" r="2.6" fill="#d8b8ff"/>` +
      `<path d="M83,38 l3,-3 M85,48 l4,1 M69,36 l-1,-4" stroke="#a878e8" stroke-width="1.2" stroke-linecap="round"/>` +
      '</g>' +
      // левая рука, манжеты, мантыя
      '<g class="dd-arm-l" style="transform-origin:41px 58px;animation-duration:13.6s;animation-delay:-0.6s">' +
      limb('M41,58 L33,66', 5) +
      '</g>' +
      `<path d="M65,51 L68,55 M35,62 L38,66" stroke="#33240f" stroke-width="2.2" fill="none"/>` +
      `<path d="M41,52 Q50,58 59,52" stroke="#0d0906" stroke-width="1.2" fill="none"/>` +
      rim('M59,50 L65,80', 0.45),
  };

  // ═══ ВРАГИ ═══
  const enemies = {
    rat: () => sh(26, 48) +
      // хвост — у основания толстый, с кольцами, закручивается вверх
      '<g class="dd-tail" style="transform-origin:24px 116px;animation-duration:10.2s;animation-delay:-2.7s">' +
      limb('M26,116 Q10,112 7,98 Q8,86 16,84 Q20,84 21,88', 3.4, '#241a10') +
      `<path d="M12,110 l3,-3 M9,101 l4,-1.4 M10,92 l4,0 M13,85.5 l3,1.6" stroke="#0e0a06" stroke-width="1.1" fill="none" opacity=".8"/>` +
      '</g>' +
      // горбатое тело с дугой спины
      body2('M20,122 Q15,104 30,96 Q46,88 62,92 Q76,96 80,104 L80,112 Q64,124 40,126 Q26,126 20,122 Z', '#1a120a') +
      // шёрстка на горбе и складка бедра
      `<path d="M34,95 l2,-4 M42,92 l2,-4 M50,91 l2,-4 M58,92 l2,-4" stroke="#241a10" stroke-width="1.2" fill="none" stroke-linecap="round"/>` +
      fold('M30,110 Q36,116 44,116', 0.5) +
      // голова: конусное рыло, челюсть, круглые уши
      body2('M70,98 Q82,92 92,98 Q96,102 94,107 Q88,112 78,113 Q70,112 68,106 Z', '#1a120a') +
      `<path d="M78,113 Q86,113 92,109" stroke="#0e0a06" stroke-width="1.2" fill="none"/>` +
      body2('M70,96 Q63,84 71,80 Q79,82 76,94 Z', '#1a120a') +
      body2('M76,93 Q76,83 84,83 Q87,89 82,95 Z', '#150f08') +
      `<path d="M71,93 Q67,86 72,83" stroke="#3a2a18" stroke-width="1" fill="none" opacity=".8"/>` +
      eye(87, 101, 1.5, '#ff4a2a') +
      // нос, вибриссы, резцы
      `<circle cx="94.5" cy="102" r="1.1" fill="#3a2a18"/>` +
      `<path d="M92,105 Q97,104 99,102 M92,107 Q97,108 99,110 M91,109 Q95,112 96,114" stroke="#6a5a40" stroke-width=".7" fill="none" opacity=".7"/>` +
      `<path d="M88,112 l0.8,3 M90.6,111.6 l0.8,3" stroke="#d8cba8" stroke-width="1.1" fill="none"/>` +
      // лапы: передняя с когтями, задняя согнутая, средняя в тени
      limb('M68,114 L71,124 L70,133', 4) +
      limb('M33,121 L29,128 L32,134', 4.6) +
      limb('M52,122 L53,132', 3.6, '#150f08') +
      claws(67, 132) +
      `<path d="M28,134 l4,0 M32,134 l4,0" stroke="#0e0a06" stroke-width="1.4" fill="none"/>` +
      rim('M30,96 Q46,88 62,92', 0.45),

    kobold: () => sh(22) +
      // змеевидный хвост с кольцами
      '<g class="dd-tail" style="transform-origin:42px 100px;animation-duration:11.4s;animation-delay:-3.3s">' +
      limb('M42,100 Q30,108 22,104 Q14,100 14,92', 3.4, '#1a140c') +
      `<path d="M34,104 l1,-3 M26,105 l0,-3 M19,102 l-1,-3" stroke="#0e0a06" stroke-width="1" fill="none" opacity=".8"/>` +
      '</g>' +
      // digitigrade-ноги с широкими ступнями
      limb('M44,100 L41,114 L44,124 L40,132', 6) + limb('M56,100 L59,114 L56,124 L60,132', 6) +
      `<path d="M35,132 L44,132 M56,132 L65,132" stroke="#17110b" stroke-width="3.4" stroke-linecap="round"/>` +
      // худое тело, набедренная повязка с лохмотьями, пояс
      body('M40,62 Q50,56 60,62 L62,84 Q60,100 50,102 Q40,100 38,84 Z') +
      body2('M38,70 L33,90 L42,84 Z M62,70 L67,90 L58,84 Z', '#191208') +
      `<rect x="40" y="86" width="20" height="4" rx="2" fill="#33240f"/>` +
      buckle(50, 88, 4.4, 3.4) +
      // ящероголовая голова: череп, челюсть с зубами, ушные плавники
      body2('M42,40 Q42,26 52,26 Q64,26 64,38 Q64,44 58,46 L44,48 Q40,46 42,40 Z', '#1a140c') +
      body2('M58,40 L74,37 L73,45 L58,47 Z', '#1a140c') +
      `<path d="M58,44 Q66,45 72,43" stroke="#0a0704" stroke-width="1.1" fill="none"/>` +
      `<path d="M62,44 l1,2.6 M66,44 l1,2.6 M70,43 l1,2.4" stroke="#d8cba8" stroke-width="1" fill="none"/>` +
      `<path d="M44,34 L36,30 L42,40 Z M60,32 L66,26 L62,36 Z" fill="#1a140c"/>` +
      eye(56, 36, 1.5, '#ffd05a') +
      // рожки-лохмотья на голове
      `<path d="M44,28 Q40,18 46,14 M56,26 Q58,16 64,16" stroke="#241a10" stroke-width="2.4" fill="none"/>` +
      // кинжал в правой руке, когти в левой
      '<g class="dd-arm-r" style="transform-origin:60px 66px;animation-duration:12.9s;animation-delay:-1.8s">' +
      limb('M60,66 L70,60', 5) + swordAt(70, 60, 51, 14, 1.2) +
      '</g>' +
      '<g class="dd-arm-l" style="transform-origin:40px 66px;animation-duration:15.0s;animation-delay:-5.7s">' +
      limb('M40,66 L32,72', 5) + claws(29, 73) +
      '</g>' +
      rim('M60,62 L62,84', 0.45),

    bandit: () => sh(28) +
      limb('M44,94 L42,116 L40,132', 7.5) + limb('M56,94 L58,116 L60,132', 7.5) +
      body('M37,58 Q50,52 63,58 L65,80 Q63,96 50,98 Q37,96 35,80 Z') +
      // капюшон
      body2('M38,40 Q38,22 50,20 Q62,22 62,40 Q56,34 50,34 Q44,34 38,40 Z', '#191208') +
      `<circle cx="50" cy="38" r="8" fill="#1d150d"/>` +
      eye(47, 37, 1.1, '#ffb066') + eye(53, 37, 1.1, '#ffb066') +
      `<rect x="38" y="84" width="24" height="4" rx="2" fill="#33240f"/>` +
      // скимитар
      '<g class="dd-arm-r" style="transform-origin:62px 62px;animation-duration:13.6s;animation-delay:-3.9s">' +
      limb('M62,62 L72,54', 5.5) +
      blade('M72,54 Q84,44 88,32 Q82,34 76,42 Q72,48 70,56 Z') +
      '</g>' +
      // круглый щит
      '<g class="dd-arm-l" style="transform-origin:38px 62px;animation-duration:16.3s;animation-delay:-7.8s">' +
      limb('M38,62 L30,68', 5.5) +
      `<circle cx="26" cy="74" r="10" fill="#241a10" stroke="#5a4322" stroke-width="1.4"/>` +
      `<circle cx="26" cy="74" r="3" fill="#3a2a14"/>` +
      '</g>' +
      rim('M63,58 L65,80', 0.5),

    skeleton: () => sh(26) +
      // кости-ноги
      limb('M44,96 L42,116 L40,132', 4.5, '#2a2114') + limb('M56,96 L58,116 L60,132', 4.5, '#2a2114') +
      // таз и позвоночник
      `<ellipse cx="50" cy="94" rx="10" ry="6" fill="#2a2114"/>` +
      limb('M50,58 L50,92', 4, '#2a2114') +
      // рёбра
      `<path d="M42,62 Q50,66 58,62 M41,68 Q50,73 59,68 M42,74 Q50,79 58,74 M43,80 Q50,85 57,80" stroke="#2a2114" stroke-width="3" fill="none" stroke-linecap="round"/>` +
      // ключицы и плечи
      limb('M40,58 L60,58', 3.5, '#2a2114') +
      // череп
      `<circle cx="50" cy="40" r="10" fill="#2a2114"/>` +
      body2('M44,46 L56,46 L54,54 L46,54 Z', '#2a2114') +
      `<circle cx="46" cy="39" r="2.6" fill="#0a0704"/><circle cx="54" cy="39" r="2.6" fill="#0a0704"/>` +
      eye(46, 39, 1.3, '#9fd0ff') + eye(54, 39, 1.3, '#9fd0ff') +
      `<path d="M46,50 h8 M47,53 h6" stroke="#0a0704" stroke-width="1"/>` +
      // руки + меч
      '<g class="dd-arm-l" style="transform-origin:41px 60px;animation-duration:14.3s;animation-delay:-6.9s">' +
      limb('M41,60 L32,72 L30,84', 3.5, '#2a2114') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:59px 60px;animation-duration:12.2s;animation-delay:-2.7s">' +
      limb('M59,60 L68,70 L72,60', 3.5, '#2a2114') +
      swordAt(72, 62, 38, 22, 1.3) +
      '</g>' +
      rim('M58,58 L60,90', 0.4),

    zombie: () => sh(28) +
      limb('M44,96 L42,116 L40,132', 8) + limb('M56,96 L58,116 L60,132', 8) +
      // сгорбленный торс с рваным подолом
      body('M36,58 Q50,50 64,58 L66,82 Q64,92 58,96 L54,90 L50,98 L46,90 L42,96 Q36,92 34,82 Z') +
      // вытянутые вперёд руки
      '<g class="dd-arm-l" style="transform-origin:40px 64px;animation-duration:17.7s;animation-delay:-4.5s">' +
      limb('M40,64 L26,70 L16,66', 6.5) + claws(14, 64) +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:60px 64px;animation-duration:16.3s;animation-delay:-9.3s">' +
      limb('M60,64 L48,74 L36,72', 6.5) + claws(34, 70) +
      '</g>' +
      // голова, свисающая набок
      `<circle cx="54" cy="42" r="9" fill="#1d150d" transform="rotate(12 54 42)"/>` +
      `<path d="M48,48 Q54,52 60,47" stroke="#0a0704" stroke-width="1.4" fill="none"/>` +
      eye(51, 40, 1.4, '#8fd06a') + eye(58, 41, 1.2, '#8fd06a') +
      //перегиб тела
      `<path d="M44,70 Q50,74 56,70" stroke="#0a0704" stroke-width="1.6" fill="none"/>` +
      rim('M64,58 L66,82', 0.45),

    goblin: () => sh(22) +
      limb('M44,100 L42,118 L40,132', 6) + limb('M56,100 L58,118 L60,132', 6) +
      body('M40,64 Q50,58 60,64 L62,84 Q60,98 50,100 Q40,98 38,84 Z') +
      // большая голова с ушами
      `<circle cx="50" cy="44" r="11" fill="#1a140c"/>` +
      `<path d="M40,40 L24,30 L30,44 Z" fill="#1a140c"/>` +
      `<path d="M60,40 L76,30 L70,44 Z" fill="#1a140c"/>` +
      `<path d="M44,50 Q50,54 56,50" stroke="#0a0704" stroke-width="1.4" fill="none"/>` +
      eye(45, 42, 1.6, '#ffd05a') + eye(55, 42, 1.6, '#ffd05a') +
      // скимитар и щиток
      '<g class="dd-arm-r" style="transform-origin:60px 68px;animation-duration:12.9s;animation-delay:-6.0s">' +
      limb('M60,68 L70,60', 5) + blade('M70,60 Q80,52 84,42 Q78,44 72,52 Q69,57 68,62 Z') +
      '</g>' +
      '<g class="dd-arm-l" style="transform-origin:40px 68px;animation-duration:15.6s;animation-delay:-2.1s">' +
      limb('M40,68 L32,74', 5) +
      `<circle cx="28" cy="80" r="8" fill="#241a10" stroke="#5a4322" stroke-width="1.2"/>` +
      '</g>' +
      rim('M60,64 L62,84', 0.5),

    orc: () => sh(32) +
      // могучие ноги и ступни
      limb('M42,98 L40,118 L38,134', 9) + limb('M58,98 L60,118 L62,134', 9) +
      `<path d="M32,134 L42,134 M58,134 L68,134" stroke="#17110b" stroke-width="4.2" stroke-linecap="round"/>` +
      // могучий торс, наплечники, нагрудная перемычка, пояс
      body('M32,56 Q50,46 68,56 L72,80 Q70,98 50,102 Q30,98 28,80 Z') +
      `<circle cx="34" cy="58" r="8" fill="#241a10"/><circle cx="66" cy="58" r="8" fill="#241a10"/>` +
      `<path d="M38,58 L62,84" stroke="#33240f" stroke-width="3" fill="none"/>` +
      stitch('M40,60 L60,82') +
      `<rect x="36" y="92" width="28" height="5" rx="2.4" fill="#3a2a14"/>` +
      buckle(50, 94.5, 5.4, 4.2) +
      // голова с клыками и ушами
      `<circle cx="50" cy="34" r="11" fill="#1a140c"/>` +
      `<path d="M39,32 L33,30 L38,37 Z M61,32 L67,30 L62,37 Z" fill="#1a140c"/>` +
      `<path d="M44,42 L42,36 M56,42 L58,36" stroke="#d8cba8" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M44,44 Q50,47 56,44" stroke="#0a0704" stroke-width="1.6" fill="none"/>` +
      eye(45, 32, 1.5, '#ff6a3a') + eye(55, 32, 1.5, '#ff6a3a') +
      // СЕКИРА: древко с обмоткой рукояти и навершием, широкое лезвие с
      // вырезами и кромкой, задний шип, заклёпки крепления
      '<g class="dd-arm-r" style="transform-origin:66px 62px;animation-duration:15.6s;animation-delay:-3.3s">' +
      limb('M66,62 L76,52 L80,44', 7) +
      `<path d="M79,47 L85,16" stroke="#332614" stroke-width="4.4" stroke-linecap="round"/>` +
      `<path d="M77.6,42 l4.6,1 M78.8,36 l4.6,1 M80,30 l4.6,1" stroke="#241a10" stroke-width="1.5" fill="none"/>` +
      `<circle cx="78.6" cy="49.5" r="2.2" fill="#3a2c18"/>` +
      blade('M84,10 L76,5 L83,15 Z') +
      blade('M84,10 L94,7 L97,13 L95,16 L98,20 L95,23 L97,27 L93,30 L84,28 Z') +
      `<path d="M94,7 L97,13 M95,16 L98,20 M95,23 L97,27" stroke="#d8b45a" stroke-width=".8" fill="none" opacity=".7"/>` +
      rivet(86, 14) + rivet(86, 24) +
      '</g>' +
      // левая рука — кулак с обмоткой
      '<g class="dd-arm-l" style="transform-origin:34px 62px;animation-duration:17.7s;animation-delay:-8.4s">' +
      limb('M34,62 L26,74', 7) +
      `<path d="M22,76 Q19,82 23,86 Q29,88 31,82 Q31,76 27,74 Z" fill="#17110b"/>` +
      `<path d="M22,79 l8,4 M21,83 l8,4" stroke="#33240f" stroke-width="1.4" fill="none"/>` +
      '</g>' +
      rim('M68,56 L72,80', 0.5),

    hobgoblin: () => sh(26) +
      limb('M44,100 L42,118 L40,132', 7) + limb('M56,100 L58,118 L60,132', 7) +
      body('M38,60 Q50,54 62,60 L64,84 Q62,98 50,100 Q38,98 36,84 Z') +
      `<rect x="40" y="86" width="20" height="4" rx="2" fill="#33240f"/>` +
      // шлем с гребнем
      `<circle cx="50" cy="42" r="10" fill="#1d150d"/>` +
      body2('M42,36 Q50,24 58,36 L58,42 Q50,38 42,42 Z', '#241a10') +
      `<path d="M50,24 Q54,12 50,6 Q46,12 48,22 Z" fill="#5a2018"/>` +
      `<rect x="43" y="40" width="14" height="3" rx="1.4" fill="#0a0704"/>` +
      eye(46, 41.5, 1, '#ffb066') + eye(54, 41.5, 1, '#ffb066') +
      // меч и большой щит
      '<g class="dd-arm-r" style="transform-origin:62px 64px;animation-duration:14.3s;animation-delay:-1.2s">' +
      limb('M62,64 L72,56', 5.5) + swordAt(72, 56, 41, 21, 1.4) +
      '</g>' +
      '<g class="dd-arm-l" style="transform-origin:38px 64px;animation-duration:16.3s;animation-delay:-5.1s">' +
      limb('M38,64 L28,70', 5.5) +
      body2('M16,58 Q28,52 34,62 Q35,82 25,94 Q15,84 15,66 Z', '#241a10') +
      `<path d="M19,62 Q27,58 31,64" stroke="#6a5228" stroke-width="1.3" fill="none"/>` +
      '</g>' +
      rim('M62,60 L64,84', 0.5),

    ghoul: () => sh(26) +
      limb('M44,98 L40,116 L38,132', 6.5) + limb('M56,98 L60,116 L62,132', 6.5) +
      // изогнутое жилистое тело
      body('M38,60 Q50,52 62,60 L64,82 Q60,98 50,100 Q40,98 36,82 Z') +
      // длинные когтистые руки
      '<g class="dd-arm-l" style="transform-origin:40px 66px;animation-duration:13.6s;animation-delay:-6.6s">' +
      limb('M40,66 L28,78 L22,92', 5.5) + claws(20, 92, '#b8a888') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:60px 66px;animation-duration:15.0s;animation-delay:-2.7s">' +
      limb('M60,66 L72,78 L78,92', 5.5) + claws(76, 92, '#b8a888') +
      '</g>' +
      // облыселая вытянутая голова с ухмылкой
      `<ellipse cx="50" cy="42" rx="9.5" ry="11" fill="#221a12"/>` +
      `<path d="M42,48 Q50,54 58,48" stroke="#0a0704" stroke-width="1.6" fill="none"/>` +
      `<path d="M44,50 l2,-3 M50,52 l0,-3.4 M56,50 l-2,-3" stroke="#c8b898" stroke-width="1.1"/>` +
      eye(46, 40, 1.5, '#d8e8a0') + eye(54, 40, 1.5, '#d8e8a0') +
      rim('M62,60 L64,82', 0.45),

    harpy: () => sh(28) +
      // хвостовые перья (позади лап)
      `<path d="M46,96 L41,112 M50,98 L50,114 M54,96 L59,112" stroke="#1d150c" stroke-width="3.6" stroke-linecap="round"/>` +
      // птичьи лапы: голени и цепкие пальцы с когтями
      limb('M46,102 L44,118 L43,128', 5) + limb('M54,102 L56,118 L57,128', 5) +
      `<path d="M43,128 L36,133 M43,128 L43,134 M43,128 L49,133 M57,128 L51,133 M57,128 L57,134 M57,128 L64,133" stroke="#241a10" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M36,133 l-2,2 M43,134 l0,2 M49,133 l2,2 M51,133 l-2,2 M57,134 l0,2 M64,133 l2,2" stroke="#c9b48a" stroke-width="1.2" fill="none" stroke-linecap="round"/>` +
      // оперённое тело с рядами пера
      body2('M40,68 Q50,60 60,68 L58,96 Q50,106 42,96 Z', '#241a12') +
      `<path d="M42,76 Q50,82 58,76 M43,84 Q50,90 57,84 M45,92 Q50,97 55,92" stroke="#3a2a18" stroke-width="1.4" fill="none"/>` +
      // большие крылья в два слоя пера
      '<g class="dd-wing-l" style="transform-origin:40px 64px;animation-duration:17.0s;animation-delay:-3.6s">' +
      body2('M40,64 Q20,46 6,54 Q14,58 10,66 Q20,64 16,74 Q26,70 24,80 Q32,74 40,82 Z', '#1d150c') +
      `<path d="M38,66 Q24,54 10,56 M38,72 Q26,64 16,66 M38,78 Q30,74 24,76" stroke="#2e2014" stroke-width="1.1" fill="none"/>` +
      '</g>' +
      '<g class="dd-wing-r" style="transform-origin:60px 64px;animation-duration:17.0s;animation-delay:-3.6s">' +
      body2('M60,64 Q80,46 94,54 Q86,58 90,66 Q80,64 84,74 Q74,70 76,80 Q68,74 60,82 Z', '#1d150c') +
      `<path d="M62,66 Q76,54 90,56 M62,72 Q74,64 84,66 M62,78 Q70,74 76,76" stroke="#2e2014" stroke-width="1.1" fill="none"/>` +
      '</g>' +
      // воротник-оперение и голова: женское лицо, волосы, перо в причёске
      body2('M42,64 Q50,58 58,64 L56,70 Q50,66 44,70 Z', '#2e2014') +
      `<circle cx="50" cy="50" r="8" fill="#221a12"/>` +
      `<path d="M42,48 Q40,36 50,36 Q60,36 58,48 Q62,42 60,54 Q58,58 56,54 Q50,56 44,54 Q42,58 40,52 Q38,42 42,48 Z" fill="#160f08"/>` +
      `<path d="M57,40 Q64,34 68,36 Q64,40 60,44 Z" fill="#3a2a18"/>` +
      eye(47, 50, 1.3, '#ffd05a') + eye(53, 50, 1.3, '#ffd05a') +
      `<path d="M47,55 Q50,57 53,55" stroke="#0a0704" stroke-width="1.1" fill="none"/>` +
      // когтистые руки
      '<g class="dd-arm-l" style="transform-origin:42px 70px;animation-duration:13.6s;animation-delay:-4.8s">' +
      limb('M42,70 L33,80', 4.5) + claws(30, 81) +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:58px 70px;animation-duration:15.6s;animation-delay:-0.9s">' +
      limb('M58,70 L67,80', 4.5) + claws(64, 81) +
      '</g>',

    anaconda: () => '<g transform="translate(101,0) scale(-1,1)">' + sh(28, 42) +
      // виток на земле: замкнутое кольцо из толстого штриха
      `<path d="M58,126 Q66,116 52,111 Q34,106 24,114 Q16,122 28,129 Q44,136 58,131 Q66,127 58,126 Z" fill="none" stroke="#20160b" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M52,111 Q34,106 24,114 Q16,122 28,129" fill="none" stroke="#3f3018" stroke-width="2.2" stroke-linecap="round" opacity=".3"/>` +
      // полосы анаконды на витке (короткие, не выступают за контур)
      `<path d="M35,110 L38,114 M22,120 L26,123 M41,132 L43,128" stroke="#0d0906" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>` +
      // поднимающееся тело: сужающаяся S-кривая (сегменты с убывающей шириной)
      `<path d="M48,116 Q34,110 36,98" fill="none" stroke="#20160b" stroke-width="13" stroke-linecap="round"/>` +
      `<path d="M36,98 Q38,86 50,82" fill="none" stroke="#20160b" stroke-width="11" stroke-linecap="round"/>` +
      `<path d="M50,82 Q62,78 58,66" fill="none" stroke="#20160b" stroke-width="8.5" stroke-linecap="round"/>` +
      `<path d="M58,66 Q54,57 62,50" fill="none" stroke="#20160b" stroke-width="6.5" stroke-linecap="round"/>` +
      // подсветка факела вдоль хребта
      `<path d="M48,116 Q34,110 36,98 Q38,86 50,82 Q62,78 58,66 Q54,57 62,50" fill="none" stroke="#3f3018" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>` +
      // узор анаконды: светлые оливковые пятна вдоль тела (читаются под факелом;
      // поперечные полосы-«решетка» выглядели как шнуровка — убраны) + тёмные вкрапления
      `<ellipse cx="37" cy="101" rx="3" ry="1.9" fill="#4a3a1c" opacity=".5" transform="rotate(-78 37 101)"/>` +
      `<ellipse cx="39" cy="90" rx="3.2" ry="2" fill="#4a3a1c" opacity=".5" transform="rotate(-70 39 90)"/>` +
      `<ellipse cx="45" cy="84" rx="3.2" ry="2" fill="#4a3a1c" opacity=".5" transform="rotate(-15 45 84)"/>` +
      `<ellipse cx="55" cy="80" rx="3" ry="1.9" fill="#4a3a1c" opacity=".5" transform="rotate(15 55 80)"/>` +
      `<ellipse cx="59" cy="70" rx="2.6" ry="1.7" fill="#4a3a1c" opacity=".5" transform="rotate(70 59 70)"/>` +
      `<ellipse cx="57" cy="60" rx="2.2" ry="1.5" fill="#4a3a1c" opacity=".45" transform="rotate(75 57 60)"/>` +
      `<ellipse cx="36" cy="108" rx="1.6" ry="1" fill="#0a0704" opacity=".7" transform="rotate(-78 36 108)"/>` +
      `<ellipse cx="42" cy="87" rx="1.7" ry="1.1" fill="#0a0704" opacity=".7" transform="rotate(-40 42 87)"/>` +
      `<ellipse cx="51" cy="82" rx="1.6" ry="1" fill="#0a0704" opacity=".7" transform="rotate(5 51 82)"/>` +
      `<ellipse cx="58" cy="74" rx="1.5" ry="1" fill="#0a0704" opacity=".7" transform="rotate(60 58 74)"/>` +
      // голова: клин, надбровье, линия рта, глаз с вертикальным зрачком, ноздря, язык
      '<g class="dd-head" style="transform-origin:62px 50px;animation-duration:15.6s;animation-delay:-5.4s">' +
      body2('M60,52 Q57,40 68,35 Q80,30 89,38 Q92,45 85,51 Q74,58 65,57 Z', '#20160b') +
      `<path d="M67,39 Q76,35 85,39" stroke="#0c0805" stroke-width="1.1" fill="none" opacity=".8"/>` +
      `<path d="M62,52 Q74,52 85,47" stroke="#0c0805" stroke-width="1.3" fill="none"/>` +
      `<path d="M70,48 Q74,50 78,49" stroke="#0c0805" stroke-width=".9" fill="none" opacity=".6"/>` +
      `<circle cx="88" cy="41" r=".9" fill="#0c0805"/>` +
      `<ellipse cx="77" cy="42.5" rx="2.6" ry="2" fill="#ffd05a" filter="url(#ddGlow)"/>` +
      `<path d="M77,40.8 L77,44.2" stroke="#1a0d05" stroke-width="1"/>` +
      `<path d="M89,45 L96,47 M96,47 l4,-2.6 M96,47 l4,2.6" stroke="#a03028" stroke-width="1.3" fill="none" stroke-linecap="round"/>` +
      rim('M68,35 Q80,30 89,38', .35) +
      '</g></g>',

    spider: () => spiderBody(SPIDER_PALS.brown),
    spiderVenom: () => spiderBody(SPIDER_PALS.venom),
    spiderToxic: () => spiderBody(SPIDER_PALS.toxic),
    spiderSilver: () => spiderBody(SPIDER_PALS.silver),

    specter: () => sh(20, 50) +
      // призрачное саван — полупрозрачное
      `<g opacity="0.88">` +
      body2('M36,44 Q50,30 64,44 L70,96 Q66,104 62,98 L58,110 L54,100 L50,114 L46,100 L42,110 L38,98 Q34,104 30,96 Z', '#1a1620') +
      // капюшон и пустое лицо
      body2('M40,44 Q40,26 50,24 Q60,26 60,44 Q55,38 50,38 Q45,38 40,44 Z', '#141018') +
      `<ellipse cx="50" cy="44" rx="8" ry="9" fill="#0a080c"/>` +
      eye(46.5, 43, 1.6, '#9fd0ff') + eye(53.5, 43, 1.6, '#9fd0ff') +
      // вытянутая рука
      '<g class="dd-arm-r" style="transform-origin:62px 58px;animation-duration:18.4s;animation-delay:-7.2s">' +
      limb('M62,58 L76,66 L84,62', 5, '#1a1620') +
      `<path d="M84,62 l6,-2 M84,62 l6,2 M84,62 l5,4" stroke="#1a1620" stroke-width="2" stroke-linecap="round"/>` +
      '</g>' +
      `</g>` +
      rim('M64,44 L70,96', 0.3),

    erinni: () => sh(26) +
      // змеевидный хвост: кольцо на земле, подъём вдоль спины, жало на конце
      '<g class="dd-tail" style="transform-origin:44px 112px;animation-duration:12.8s;animation-delay:-4.2s">' +
      `<path d="M22,128 Q18,118 30,114 Q44,110 52,116 Q58,122 50,128 Q38,132 28,131 Q23,130 22,128 Z" fill="#1a140c"/>` +
      `<path d="M44,116 Q56,110 54,98 Q52,86 60,78" fill="none" stroke="#1a140c" stroke-width="10" stroke-linecap="round"/>` +
      `<path d="M44,116 Q56,110 54,98 Q52,86 60,78" fill="none" stroke="#241c10" stroke-width="5" stroke-linecap="round" opacity="0.5"/>` +
      `<path d="M50,112 l5,-3 M53,102 l5,-2 M55,90 l5,-3" stroke="#0e0a06" stroke-width="1.4" fill="none" opacity=".8"/>` +
      `<path d="M60,78 L66,66 L63,69 Z" fill="#241a10"/>` +
      `<path d="M60,78 L66,66" stroke="#8aff6a" stroke-width="1" opacity=".7" filter="url(#ddGlow)"/>` +
      '</g>' +
      // женский торс с талией
      body('M41,60 Q50,54 59,60 L60,74 Q57,86 55,94 Q50,98 45,94 Q43,86 40,74 Z') +
      `<path d="M44,68 Q50,72 56,68 M45,78 Q50,81 55,78" stroke="#0d0906" stroke-width="1.2" fill="none" opacity=".7"/>` +
      // insect wings — прозрачные, с жилкой
      '<g class="dd-wing-l" style="transform-origin:42px 58px;animation-duration:12.2s;animation-delay:-1.5s">' +
      `<path d="M42,58 Q28,40 34,28 Q42,36 46,52 Z" fill="#2a2014" opacity="0.8"/>` +
      `<path d="M42,58 Q30,42 35,30" stroke="#4a3a20" stroke-width=".9" fill="none"/>` +
      '</g>' +
      '<g class="dd-wing-r" style="transform-origin:58px 58px;animation-duration:12.2s;animation-delay:-1.5s">' +
      `<path d="M58,58 Q72,40 66,28 Q58,36 54,52 Z" fill="#2a2014" opacity="0.8"/>` +
      `<path d="M58,58 Q70,42 65,30" stroke="#4a3a20" stroke-width=".9" fill="none"/>` +
      '</g>' +
      // голова: женское лицо, длинные волосы, усики
      `<circle cx="50" cy="44" r="8" fill="#1a140c"/>` +
      hair('M43,42 Q38,52 40,62 M57,42 Q62,52 60,62', 2.4, '#160f08') +
      `<path d="M46,37 Q42,28 46,24 M54,37 Q58,28 54,24" stroke="#241a10" stroke-width="1.8" fill="none"/>` +
      eye(47, 43, 1.5, '#8aff6a') + eye(53, 43, 1.5, '#8aff6a') +
      `<path d="M47,48 Q50,50 53,48" stroke="#0a0704" stroke-width="1.1" fill="none"/>` +
      // руки с когтями
      '<g class="dd-arm-l" style="transform-origin:41px 64px;animation-duration:14.3s;animation-delay:-4.2s">' +
      limb('M41,64 L33,72', 4.5) + claws(30, 73) +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:59px 64px;animation-duration:15.6s;animation-delay:-8.1s">' +
      limb('M59,64 L67,72', 4.5) + claws(64, 73) +
      '</g>',

    ghast: () => sh(26) +
      limb('M44,100 L40,118 L38,134', 6) + limb('M56,100 L60,118 L62,134', 6) +
      body('M38,58 Q50,50 62,58 L64,82 Q60,100 50,102 Q40,100 36,82 Z') +
      // бледная кожа
      `<path d="M38,58 Q50,50 62,58 L64,82 Q60,100 50,102 Q40,100 36,82 Z" fill="#241d16" opacity="0.9"/>` +
      '<g class="dd-arm-l" style="transform-origin:40px 64px;animation-duration:14.3s;animation-delay:-2.4s">' +
      limb('M40,64 L26,74 L20,88', 5) + claws(18, 88, '#c8b898') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:60px 64px;animation-duration:16.3s;animation-delay:-6.3s">' +
      limb('M60,64 L74,74 L80,88', 5) + claws(78, 88, '#c8b898') +
      '</g>' +
      `<ellipse cx="50" cy="40" rx="9" ry="11.5" fill="#2a2218"/>` +
      `<path d="M42,46 Q50,52 58,46" stroke="#0a0704" stroke-width="1.6" fill="none"/>` +
      `<path d="M44,48 l2,-3 M50,50 l0,-3.4 M56,48 l-2,-3" stroke="#d8c8a8" stroke-width="1.1"/>` +
      eye(46, 38, 1.5, '#e8f0a0') + eye(54, 38, 1.5, '#e8f0a0') +
      rim('M62,58 L64,82', 0.4),

    mummy: () => sh(28) +
      limb('M44,98 L42,118 L40,134', 8) + limb('M56,98 L58,118 L60,134', 8) +
      body('M36,56 Q50,48 64,56 L66,82 Q64,98 50,100 Q36,98 34,82 Z') +
      // бинты
      `<path d="M36,62 L64,66 M35,72 L65,70 M36,82 L64,84 M38,92 L62,90 M40,54 L44,100 M56,52 L52,100" stroke="#3a3020" stroke-width="2" opacity="0.8"/>` +
      // повязанная голова
      `<circle cx="50" cy="36" r="10" fill="#2a2418"/>` +
      `<path d="M41,32 L59,36 M41,40 L59,38" stroke="#3a3020" stroke-width="2"/>` +
      `<rect x="44" y="33" width="12" height="3" rx="1.4" fill="#0a0704"/>` +
      eye(47, 34.5, 1.1, '#a8d08a') + eye(53, 34.5, 1.1, '#a8d08a') +
      // поднятая проклятая рука + ленты
      '<g class="dd-arm-r" style="transform-origin:62px 60px;animation-duration:17.0s;animation-delay:-5.7s">' +
      limb('M62,60 L74,50 L80,40', 6.5) +
      `<path d="M78,44 Q86,52 82,62 M74,48 Q80,58 74,66" stroke="#3a3020" stroke-width="2" fill="none"/>` +
      '</g>' +
      '<g class="dd-arm-l" style="transform-origin:38px 60px;animation-duration:15.0s;animation-delay:-1.8s">' +
      limb('M38,60 L30,72', 6.5) +
      `<path d="M32,70 Q24,80 28,92" stroke="#3a3020" stroke-width="2" fill="none"/>` +
      '</g>' +
      rim('M64,56 L66,82', 0.4),

    basilisk: () => sh(32) +
      // хвост-спираль и длинное змеевидное тело
      `<path d="M14,124 Q8,116 16,110 Q26,104 34,110 Q40,116 34,122" fill="none" stroke="#1a1610" stroke-width="8" stroke-linecap="round"/>` +
      `<path d="M20,116 Q34,104 50,102 Q66,100 72,90 Q76,82 74,74" fill="none" stroke="#1a1610" stroke-width="12" stroke-linecap="round"/>` +
      `<path d="M20,116 Q34,104 50,102 Q66,100 72,90 Q76,82 74,74" fill="none" stroke="#242018" stroke-width="6" stroke-linecap="round" opacity="0.5"/>` +
      // брюшные щитки
      `<path d="M28,110 l5,-2 M38,105 l5,-1 M48,102 l5,-1 M58,98 l5,-2 M66,92 l4,-3 M71,84 l3,-3" stroke="#3a3428" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>` +
      // каменные пластины на спине — отсылка к каменному взгляду
      `<path d="M40,98 L46,92 L52,98 L46,102 Z M58,92 L63,87 L68,93 L63,97 Z" fill="#3a3f44" opacity=".85"/>` +
      `<path d="M40,98 L46,92 L52,98" stroke="#5a6168" stroke-width=".9" fill="none" opacity=".8"/>` +
      // четыре короткие ящерьи лапы с когтями
      limb('M34,106 L28,116 L26,126', 5) + limb('M46,108 L44,120 L42,130', 5) +
      limb('M58,108 L60,120 L62,130', 5) + limb('M68,102 L74,112 L76,124', 5) +
      claws(23, 126) + claws(39, 130) + claws(59, 130) + claws(73, 124) +
      // голова: маленький череп, каменный венец-шипы, глаз, раздвоенный язык
      '<g class="dd-head" style="transform-origin:74px 74px;animation-duration:13.6s;animation-delay:-3.6s">' +
      body2('M70,76 Q68,64 78,60 Q88,56 92,62 Q93,68 86,72 Q78,76 72,78 Z', '#1a1610') +
      `<path d="M74,62 L77,52 L80,60 L83,50 L86,59 L89,53 L90,62 Z" fill="#3a3f44"/>` +
      `<path d="M77,52 L80,60 M83,50 L86,59" stroke="#5a6168" stroke-width=".8" fill="none" opacity=".8"/>` +
      `<path d="M72,72 Q80,72 88,68" stroke="#0a0704" stroke-width="1.2" fill="none"/>` +
      `<path d="M84,68 l1,2.4 M87,66 l1,2.2" stroke="#d8cba8" stroke-width=".9" fill="none"/>` +
      `<path d="M91,64 l6,1.4 l-5,2 M96,65 l3,-1.6 M96,65 l3,1.6" stroke="#8a2a20" stroke-width="1.2" fill="none"/>` +
      eye(84, 63, 1.7, '#ff4a2a') +
      '</g>',

    troll: () => sh(40) +
      limb('M40,104 L36,120 L34,136', 10) + limb('M60,104 L64,120 L66,136', 10) +
      // горбатое туловище
      body('M28,64 Q50,44 72,64 L76,92 Q72,110 50,112 Q28,110 24,92 Z') +
      // бородавки
      `<circle cx="38" cy="80" r="2.4" fill="#241c12"/><circle cx="58" cy="72" r="2" fill="#241c12"/><circle cx="64" cy="92" r="2.6" fill="#241c12"/><circle cx="44" cy="98" r="1.8" fill="#241c12"/>` +
      // длинные руки почти до земли
      '<g class="dd-arm-l" style="transform-origin:30px 68px;animation-duration:16.3s;animation-delay:-7.5s">' +
      limb('M30,68 L20,88 L22,110', 8) + claws(20, 110, '#b8a888') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:70px 68px;animation-duration:17.7s;animation-delay:-3.0s">' +
      limb('M70,68 L80,88 L78,110', 8) + claws(78, 110, '#b8a888') +
      '</g>' +
      // большая голова с нижней челюстью
      `<ellipse cx="50" cy="46" rx="13" ry="12" fill="#1d1810"/>` +
      `<path d="M40,52 Q50,64 60,52 Q56,58 50,58 Q44,58 40,52 Z" fill="#161208"/>` +
      `<path d="M44,54 l1.6,-4 M50,56 l0,-4 M56,54 l-1.6,-4" stroke="#c8b898" stroke-width="1.6"/>` +
      eye(44, 42, 1.8, '#8fd06a') + eye(56, 42, 1.8, '#8fd06a') +
      rim('M72,64 L76,92', 0.45),

    fireelemental: () => sh(20, 50) +
      `<g class="dd-flame">` +
      // внешнее пламя
      `<path d="M50,10 Q58,30 68,42 Q80,58 76,80 Q84,96 74,112 Q66,128 50,132 Q34,128 26,112 Q16,96 24,80 Q20,58 32,42 Q42,30 50,10 Z" fill="#3a1408" opacity="0.9"/>` +
      `<path d="M50,30 Q56,44 64,54 Q72,68 68,84 Q74,98 64,110 Q56,122 50,124 Q44,122 36,110 Q26,98 32,84 Q28,68 36,54 Q44,44 50,30 Z" fill="#7a2c08"/>` +
      `<path d="M50,52 Q54,62 60,70 Q64,82 58,94 Q54,104 50,108 Q46,104 42,94 Q36,82 40,70 Q46,62 50,52 Z" fill="#c85a10"/>` +
      `<path d="M50,70 Q53,78 55,86 Q54,96 50,100 Q46,96 45,86 Q47,78 50,70 Z" fill="#f0a030"/>` +
      `</g>` +
      // угольки
      `<circle cx="30" cy="60" r="1.6" fill="#ff8a30" class="dd-ember"/><circle cx="72" cy="52" r="1.4" fill="#ff8a30" class="dd-ember2"/><circle cx="64" cy="100" r="1.6" fill="#ffb050" class="dd-ember"/><circle cx="36" cy="104" r="1.3" fill="#ffb050" class="dd-ember2"/>` +
      // глаза
      eye(45, 66, 2.2, '#fff0c0') + eye(55, 66, 2.2, '#fff0c0'),

    ogre: () => sh(38) +
      // жирные ноги с плоскими ступнями
      limb('M42,106 L40,122 L38,134', 10) + limb('M58,106 L60,122 L62,134', 10) +
      `<path d="M30,134 L42,134 M58,134 L70,134" stroke="#17110b" stroke-width="4.6" stroke-linecap="round"/>` +
      `<path d="M33,132 l0,-2 M37,132 l0,-2 M61,132 l0,-2 M66,132 l0,-2" stroke="#0e0a06" stroke-width="1.2" fill="none"/>` +
      // жирный торс: складки и пупок
      body('M30,62 Q50,50 70,62 Q78,84 70,104 Q50,114 30,104 Q22,84 30,62 Z') +
      `<path d="M36,80 Q50,88 64,80 M38,94 Q50,101 62,94" stroke="#0e0a06" stroke-width="1.6" fill="none"/>` +
      `<circle cx="50" cy="88" r="1.6" fill="#0e0a06"/>` +
      // набедренная повязка, пояс с пряжкой и сумкой
      body2('M40,100 L60,100 L62,116 Q50,120 38,116 Z', '#241a0e') +
      `<rect x="32" y="96" width="36" height="6" rx="3" fill="#3a2a14"/>` +
      buckle(50, 99, 6, 5) +
      `<rect x="62" y="100" width="9" height="9" rx="2" fill="#2c2012" stroke="#3a2c14" stroke-width="1"/>` +
      // шкура-наплечник с ремнём, строчкой и заклёпками
      body2('M28,58 Q34,48 46,52 L44,64 Q34,66 28,62 Z', '#2c2012') +
      `<path d="M30,60 L44,56" stroke="#3a2c14" stroke-width="2.2"/>` +
      stitch('M31,62 L43,58') +
      rivet(32, 58) + rivet(42, 54) +
      // маленькая голова: уши, морщина лба, клыки из нижней челюсти
      `<circle cx="50" cy="42" r="11" fill="#1d150d"/>` +
      `<path d="M39,40 L34,38 L39,44 Z M61,40 L66,38 L61,44 Z" fill="#1d150d"/>` +
      `<path d="M43,34 Q50,32 57,34" stroke="#0a0704" stroke-width="1.1" fill="none"/>` +
      eye(45, 40, 1.5, '#ffb066') + eye(55, 40, 1.5, '#ffb066') +
      `<path d="M43,48 Q50,52 57,48" stroke="#0a0704" stroke-width="1.5" fill="none"/>` +
      `<path d="M45,49 l-1,-4 M55,49 l1,-4" stroke="#d8cba8" stroke-width="2.2" stroke-linecap="round"/>` +
      // дубища: толстая, с шипами и обмоткой у рукояти
      '<g class="dd-arm-r" style="transform-origin:68px 66px;animation-duration:15.6s;animation-delay:-4.8s">' +
      limb('M68,66 L80,56 L86,46', 8) +
      `<path d="M82,50 Q76,32 88,24 Q99,22 99,36 Q97,48 88,52 Z" fill="#241a10"/>` +
      `<path d="M82,50 Q76,32 88,24" stroke="#3a2c18" stroke-width="1.4" fill="none"/>` +
      `<circle cx="88" cy="32" r="2.2" fill="#3a2c18"/><circle cx="94" cy="38" r="2" fill="#3a2c18"/><circle cx="89" cy="45" r="1.8" fill="#3a2c18"/>` +
      `<path d="M81,48 l5,3 M83,44 l5,3" stroke="#33240f" stroke-width="2" fill="none"/>` +
      '</g>' +
      // левая рука — кулак с обмоткой
      '<g class="dd-arm-l" style="transform-origin:32px 66px;animation-duration:17.0s;animation-delay:-0.9s">' +
      limb('M32,66 L24,80', 8) +
      `<path d="M20,82 Q18,88 22,92 Q28,94 30,88 Q30,82 26,80 Z" fill="#17110b"/>` +
      `<path d="M21,84 l8,4 M20,88 l8,4" stroke="#33240f" stroke-width="1.4" fill="none"/>` +
      '</g>' +
      rim('M70,62 Q78,84 70,104', 0.45),

    werewolf: () => sh(32) +
      // digitigrade legs
      limb('M42,98 L36,112 L42,124 L38,134', 8) + limb('M58,98 L64,112 L58,124 L62,134', 8) +
      // пригнутое волчье тело с щетиной
      body('M32,60 Q50,48 68,60 L72,84 Q68,102 50,104 Q32,102 28,84 Z') +
      `<path d="M36,58 L40,50 L44,58 L48,48 L52,58 L56,48 L60,58 L64,52" stroke="#17110b" stroke-width="2.4" fill="none"/>` +
      // волчья голова
      body2('M38,44 Q38,30 50,28 Q62,30 62,44 Q62,52 54,54 L46,54 Q38,52 38,44 Z', '#1a140c') +
      `<path d="M42,30 L38,18 L48,26 Z M58,30 L62,18 L52,26 Z" fill="#1a140c"/>` +
      `<path d="M46,50 L54,50 L50,56 Z" fill="#0a0704"/>` +
      `<path d="M46,52 l1.6,3 M50,53 l0,3.4 M54,52 l-1.6,3" stroke="#d8cba8" stroke-width="1.3"/>` +
      eye(44, 40, 1.7, '#ffd05a') + eye(56, 40, 1.7, '#ffd05a') +
      // руки с когтями
      '<g class="dd-arm-l" style="transform-origin:34px 64px;animation-duration:12.9s;animation-delay:-2.1s">' +
      limb('M34,64 L24,78 L22,92', 7) + claws(20, 92) +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:66px 64px;animation-duration:14.3s;animation-delay:-6.0s">' +
      limb('M66,64 L76,78 L78,92', 7) + claws(76, 92) +
      '</g>' +
      rim('M68,60 L72,84', 0.45),

    dragon: () => sh(44, 50) +
      // задние лапы и хвост
      limb('M30,104 L26,118 L22,130', 7) + limb('M64,104 L70,118 L74,130', 7) +
      `<path d="M70,100 Q88,104 92,92 Q94,82 88,78" fill="none" stroke="#1a2026" stroke-width="8" stroke-linecap="round"/>` +
      // туловище
      body2('M26,84 Q28,66 50,64 Q72,62 74,84 Q74,100 50,104 Q26,102 26,84 Z', '#1a2026') +
      // крылья
      '<g class="dd-wing-l" style="transform-origin:40px 66px;animation-duration:19.7s;animation-delay:-3.9s">' +
      body2('M40,66 Q28,40 8,34 Q18,44 12,54 Q24,52 20,64 Q32,60 40,72 Z', '#141a20') +
      `<path d="M40,66 Q26,44 10,36" stroke="#2a3a48" stroke-width="1.2" fill="none"/>` +
      '</g>' +
      '<g class="dd-wing-r" style="transform-origin:60px 66px;animation-duration:19.7s;animation-delay:-3.9s">' +
      body2('M60,66 Q72,40 92,34 Q82,44 88,54 Q76,52 80,64 Q68,60 60,72 Z', '#141a20') +
      `<path d="M60,66 Q74,44 90,36" stroke="#2a3a48" stroke-width="1.2" fill="none"/>` +
      '</g>' +
      // шея и голова
      `<path d="M40,68 Q34,50 40,38 Q44,28 52,26" fill="none" stroke="#1a2026" stroke-width="10" stroke-linecap="round"/>` +
      body2('M46,30 Q44,20 54,18 Q66,16 68,24 Q68,32 58,34 Q50,36 46,30 Z', '#1a2026') +
      `<path d="M50,18 L46,8 L54,14 Z M60,16 L60,6 L64,14 Z" fill="#141a20"/>` +
      `<path d="M64,26 L74,28 L64,32 Z" fill="#141a20"/>` +
      eye(58, 24, 1.8, '#bfe8ff') +
      // передние лапы
      limb('M36,92 L32,108 L30,124', 6) + limb('M58,92 L62,108 L64,124', 6) +
      rim('M74,84 Q74,100 50,104', 0.4, '#5a8aaa') + rim('M46,30 Q50,22 58,20', 0.5, '#5a8aaa'),

    firegiant: () => sh(44, 50) +
      limb('M42,104 L40,122 L38,138', 11) + limb('M58,104 L60,122 L62,138', 11) +
      // могучий торс
      body('M28,58 Q50,44 72,58 L78,86 Q74,106 50,110 Q26,106 22,86 Z') +
      `<circle cx="30" cy="60" r="9" fill="#241a10"/><circle cx="70" cy="60" r="9" fill="#241a10"/>` +
      `<rect x="34" y="92" width="32" height="6" rx="3" fill="#3a2a14"/>` +
      // голова в рогатом шлеме
      `<circle cx="50" cy="34" r="11" fill="#1d150d"/>` +
      `<path d="M40,28 Q36,16 42,12 M60,28 Q64,16 58,12" stroke="#241a10" stroke-width="3" fill="none"/>` +
      `<rect x="42" y="32" width="16" height="3.6" rx="1.6" fill="#0a0704"/>` +
      eye(46, 33.5, 1.2, '#ff8a30') + eye(54, 33.5, 1.2, '#ff8a30') +
      // пылающий меч
      '<g class="dd-arm-r" style="transform-origin:70px 64px;animation-duration:16.3s;animation-delay:-6.9s">' +
      limb('M70,64 L82,54 L86,44', 8) +
      swordAt(82, 44, 17, 36, 2) +
      `<g class="dd-flame"><path d="M88,12 Q94,4 92,-2 Q98,6 96,14 Z" fill="#c85a10" opacity="0.9"/><path d="M80,36 Q86,28 84,22 Q90,30 86,38 Z" fill="#c85a10" opacity="0.8"/></g>` +
      '</g>' +
      '<g class="dd-arm-l" style="transform-origin:30px 64px;animation-duration:18.4s;animation-delay:-3.3s">' +
      limb('M30,64 L20,78 L18,92', 8) +
      '</g>' +
      rim('M72,58 L78,86', 0.5) + rim('M50,44 Q62,48 68,56', 0.4),

    // ═══ ЗАБЕСТИАРИЙ 11+ (v=20261213a): демоны, дьяволы, нежить ═══

    vrock: () => sh(36) +
      // тонкие ноги
      limb('M44,100 L42,118 L40,134', 6) + limb('M56,100 L58,118 L60,134', 6) +
      `<path d="M35,134 L44,134 M56,134 L65,134" stroke="#241a10" stroke-width="3" stroke-linecap="round"/>` +
      // худой торс
      body('M38,56 Q50,50 62,56 L64,80 Q60,100 50,102 Q40,100 36,80 Z') +
      // воротник-юбка
      body2('M38,54 L42,46 L46,54 L50,45 L54,54 L58,46 L62,54 Z', '#3a2438') +
      // крылья летучей мыши
      '<g class="dd-wing-l" style="transform-origin:40px 58px;animation-duration:16.3s;animation-delay:-4.2s">' +
      body2('M40,58 Q22,44 12,50 Q20,54 16,62 Q26,58 22,68 Q32,62 30,72 Q36,66 40,70 Z', '#241a26') +
      '</g>' +
      '<g class="dd-wing-r" style="transform-origin:60px 58px;animation-duration:16.3s;animation-delay:-4.2s">' +
      body2('M60,58 Q78,44 88,50 Q80,54 84,62 Q74,58 78,68 Q68,62 70,72 Q64,66 60,70 Z', '#241a26') +
      '</g>' +
      // голова: острые уши, рожки, ухмылка с иглами
      `<circle cx="50" cy="38" r="9" fill="#1a141e"/>` +
      `<path d="M42,34 L34,26 L43,30 Z M58,34 L66,26 L57,30 Z" fill="#1a141e"/>` +
      `<path d="M45,30 Q43,22 46,18 M55,30 Q57,22 54,18" stroke="#241a10" stroke-width="2" fill="none"/>` +
      `<path d="M44,43 Q50,47 56,43" stroke="#0a0704" stroke-width="1.5" fill="none"/>` +
      `<path d="M45,44 l1.6,-2.6 M50,45.4 l0,-2.8 M55,44 l-1.6,-2.6" stroke="#d8cba8" stroke-width="1"/>` +
      eye(46.5, 37, 1.5, '#d06aff') + eye(53.5, 37, 1.5, '#d06aff') +
      // когтистые руки
      '<g class="dd-arm-l" style="transform-origin:40px 60px;animation-duration:14.3s;animation-delay:-5.4s">' +
      limb('M40,60 L30,72 L26,84', 5) + claws(23, 84, '#b8a0c8') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:60px 60px;animation-duration:15.6s;animation-delay:-1.8s">' +
      limb('M60,60 L70,72 L74,84', 5) + claws(72, 84, '#b8a0c8') +
      '</g>' +
      rim('M62,56 L64,80', 0.5),

    hezrou: () => sh(40) +
      // короткие лапы с перепончатыми пальцами
      limb('M40,108 L36,124 L34,134', 9, '#20281a') + limb('M60,108 L64,124 L66,134', 9, '#20281a') +
      `<path d="M28,134 L42,134 M58,134 L72,134" stroke="#20281a" stroke-width="4.4" stroke-linecap="round"/>` +
      // раздутое тело
      body2('M30,64 Q50,50 70,64 Q76,88 68,108 Q50,118 32,108 Q24,88 30,64 Z', '#232a1a') +
      // бородавки
      `<circle cx="36" cy="76" r="2.2" fill="#2c3422"/><circle cx="62" cy="70" r="2" fill="#2c3422"/><circle cx="44" cy="96" r="2.4" fill="#2c3422"/><circle cx="60" cy="94" r="1.8" fill="#2c3422"/><circle cx="50" cy="80" r="1.6" fill="#2c3422"/>` +
      // широкая жабья пасть
      `<path d="M34,86 Q50,96 66,86" stroke="#0a0704" stroke-width="2.2" fill="none"/>` +
      `<path d="M36,88 l2,3 M44,91 l0,3.4 M56,91 l0,3.4 M64,88 l-2,3" stroke="#c8b898" stroke-width="1.1"/>` +
      // крошечные глаза на макушке + рожки
      `<circle cx="42" cy="58" r="4.4" fill="#1c2416"/><circle cx="58" cy="58" r="4.4" fill="#1c2416"/>` +
      eye(42, 57, 1.6, '#ffb03a') + eye(58, 57, 1.6, '#ffb03a') +
      `<path d="M36,52 Q34,44 38,42 M64,52 Q66,44 62,42" stroke="#20281a" stroke-width="2.4" fill="none"/>` +
      // толстые руки
      '<g class="dd-arm-l" style="transform-origin:32px 70px;animation-duration:15.0s;animation-delay:-6.6s">' +
      limb('M32,70 L22,82 L20,94', 7, '#20281a') + claws(17, 94, '#a8b088') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:68px 70px;animation-duration:16.3s;animation-delay:-2.7s">' +
      limb('M68,70 L78,82 L80,94', 7, '#20281a') + claws(78, 94, '#a8b088') +
      '</g>' +
      rim('M70,64 Q76,88 68,108', 0.45),

    cornugon: () => sh(38) +
      // ноги с копытами
      limb('M43,100 L40,118 L38,132', 8) + limb('M57,100 L60,118 L62,132', 8) +
      `<path d="M33,132 L43,132 L42,136 L33,136 Z M57,132 L67,132 L67,136 L58,136 Z" fill="#17110b"/>` +
      // мускулистый торс
      body('M34,54 Q50,46 66,54 L70,78 Q66,98 50,102 Q34,98 30,78 Z') +
      `<path d="M40,64 Q50,70 60,64 M41,74 Q50,80 59,74" stroke="#0d0906" stroke-width="1.4" fill="none"/>` +
      // голова с отведёнными назад рогами
      `<circle cx="50" cy="36" r="9.5" fill="#1d130c"/>` +
      `<path d="M43,30 Q36,20 38,12 Q42,20 46,27 Z M57,30 Q64,20 62,12 Q58,20 54,27 Z" fill="#241a10"/>` +
      `<path d="M44,42 Q50,45 56,42" stroke="#0a0704" stroke-width="1.6" fill="none"/>` +
      `<path d="M45,43 l1.4,-2.4 M55,43 l-1.4,-2.4" stroke="#d8cba8" stroke-width="1"/>` +
      eye(46.5, 35, 1.4, '#ff5a3a') + eye(53.5, 35, 1.4, '#ff5a3a') +
      // левая рука — кулак
      '<g class="dd-arm-l" style="transform-origin:34px 60px;animation-duration:14.3s;animation-delay:-3.9s">' +
      limb('M34,60 L24,72 L22,84', 6.5) + `<circle cx="21" cy="88" r="4.4" fill="#17110b"/>` +
      '</g>' +
      // правая рука — клешня
      '<g class="dd-arm-r" style="transform-origin:66px 60px;animation-duration:17.0s;animation-delay:-7.5s">' +
      limb('M66,60 L78,68 L84,64', 6.5) +
      body2('M82,58 Q94,52 96,60 Q90,62 88,66 Q94,68 92,74 Q84,74 80,66 Z', '#2c1c12') +
      `<path d="M84,60 Q90,57 93,60" stroke="#0d0906" stroke-width="1.2" fill="none"/>` +
      '</g>' +
      rim('M66,54 L70,78', 0.5),

    glabrezu: () => sh(44) +
      // толстые ноги
      limb('M42,104 L38,122 L36,134', 10) + limb('M58,104 L62,122 L64,134', 10) +
      // массивный сгорбленный торс
      body('M30,52 Q50,40 70,52 L74,82 Q70,104 50,108 Q30,104 26,82 Z') +
      // брюшные пластины
      `<path d="M38,72 Q50,78 62,72 M37,84 Q50,90 63,84 M39,96 Q50,101 61,96" stroke="#0d0906" stroke-width="1.5" fill="none"/>` +
      // маленькая голова со щупальцами
      `<circle cx="50" cy="36" r="8" fill="#1c1626"/>` +
      `<path d="M44,42 Q42,50 44,54 M50,44 Q50,52 50,56 M56,42 Q58,50 56,54" stroke="#241c30" stroke-width="2.2" fill="none" stroke-linecap="round"/>` +
      `<path d="M44,30 Q40,22 43,16 M56,30 Q60,22 57,16" stroke="#241a10" stroke-width="2" fill="none"/>` +
      eye(46.5, 35, 1.4, '#c89aff') + eye(53.5, 35, 1.4, '#c89aff') +
      // крылья
      '<g class="dd-wing-l" style="transform-origin:32px 54px;animation-duration:17.7s;animation-delay:-5.1s">' +
      body2('M32,54 Q16,42 8,48 Q16,52 12,60 Q22,56 18,66 Q28,60 32,66 Z', '#241c30') +
      '</g>' +
      '<g class="dd-wing-r" style="transform-origin:68px 54px;animation-duration:17.7s;animation-delay:-5.1s">' +
      body2('M68,54 Q84,42 92,48 Q84,52 88,60 Q78,56 82,66 Q72,60 68,66 Z', '#241c30') +
      '</g>' +
      // верхние руки — когти
      '<g class="dd-arm-l" style="transform-origin:32px 58px;animation-duration:15.0s;animation-delay:-2.4s">' +
      limb('M32,58 L20,68 L16,80', 6.5) + claws(13, 80, '#a898c8') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:68px 58px;animation-duration:16.3s;animation-delay:-8.1s">' +
      limb('M68,58 L80,68 L84,80', 6.5) + claws(82, 80, '#a898c8') +
      '</g>' +
      // нижние руки — клешни
      '<g class="dd-arm-l" style="transform-origin:30px 76px;animation-duration:18.4s;animation-delay:-6.0s">' +
      limb('M30,76 L18,86 L15,95', 6) +
      body2('M15,95 Q5,91 4,99 Q10,99 13,103 Q8,107 12,111 Q19,106 19,99 Z', '#241c30') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:70px 76px;animation-duration:18.4s;animation-delay:-6.0s">' +
      limb('M70,76 L82,86 L85,95', 6) +
      body2('M85,95 Q95,91 96,99 Q90,99 87,103 Q92,107 88,111 Q81,106 81,99 Z', '#241c30') +
      '</g>' +
      rim('M70,52 L74,82', 0.5),

    nalfeshnee: () => sh(46) +
      // толстые ноги с копытами
      limb('M40,106 L36,122 L34,134', 11) + limb('M60,106 L64,122 L66,134', 11) +
      `<path d="M29,134 L40,134 M60,134 L71,134" stroke="#17110b" stroke-width="5" stroke-linecap="round"/>` +
      // огромный живот
      body2('M26,60 Q50,44 74,60 Q82,86 72,108 Q50,120 28,108 Q18,86 26,60 Z', '#2c1810') +
      `<path d="M36,84 Q50,92 64,84 M38,96 Q50,103 62,96" stroke="#1a0e08" stroke-width="1.6" fill="none"/>` +
      // крылья летучей мыши
      '<g class="dd-wing-l" style="transform-origin:30px 58px;animation-duration:18.4s;animation-delay:-3.3s">' +
      body2('M30,58 Q12,44 4,52 Q12,56 8,64 Q18,60 14,70 Q24,64 30,70 Z', '#241208') +
      '</g>' +
      '<g class="dd-wing-r" style="transform-origin:70px 58px;animation-duration:18.4s;animation-delay:-3.3s">' +
      body2('M70,58 Q88,44 96,52 Q88,56 92,64 Q82,60 86,70 Q76,64 70,70 Z', '#241208') +
      '</g>' +
      // тяжёлая голова с клыками-бивнями
      `<circle cx="50" cy="42" r="10" fill="#241208"/>` +
      `<path d="M42,48 Q40,56 44,58 M58,48 Q60,56 56,58" stroke="#d8cba8" stroke-width="2.6" fill="none" stroke-linecap="round"/>` +
      `<path d="M43,50 Q50,54 57,50" stroke="#0a0704" stroke-width="1.8" fill="none"/>` +
      `<path d="M44,34 Q40,28 42,24 M56,34 Q60,28 58,24" stroke="#241208" stroke-width="2.2" fill="none"/>` +
      eye(46, 40, 1.3, '#ff7a3a') + eye(54, 40, 1.3, '#ff7a3a') +
      // короткие руки
      '<g class="dd-arm-l" style="transform-origin:30px 66px;animation-duration:15.6s;animation-delay:-4.5s">' +
      limb('M30,66 L20,78 L18,90', 7.5) + claws(15, 90, '#b8a088') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:70px 66px;animation-duration:17.0s;animation-delay:-9.0s">' +
      limb('M70,66 L80,78 L82,90', 7.5) + claws(80, 90, '#b8a088') +
      '</g>' +
      rim('M74,60 Q82,86 72,108', 0.45),

    icedevil: () => sh(38) +
      // худые ноги
      limb('M44,100 L42,118 L40,134', 6.5, '#22323c') + limb('M56,100 L58,118 L60,134', 6.5, '#22323c') +
      // морозный хвост с ледяным жалом
      '<g class="dd-tail" style="transform-origin:56px 100px;animation-duration:12.6s;animation-delay:-4.8s">' +
      `<path d="M56,100 Q70,110 78,104 Q86,98 84,90" fill="none" stroke="#22323c" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M84,90 l4,-6 M84,90 l-1,-7" stroke="#7ab8d0" stroke-width="1.6" stroke-linecap="round"/>` +
      '</g>' +
      // стройный торс
      body2('M38,56 Q50,48 62,56 L64,80 Q60,100 50,102 Q40,100 36,80 Z', '#243440') +
      // ледяные шпоры на плечах и спине
      `<path d="M38,58 L32,48 L40,54 Z M62,58 L68,48 L60,54 Z M44,52 L42,42 L48,50 Z M56,52 L58,42 L52,50 Z" fill="#3a5a6a"/>` +
      `<path d="M40,60 L34,50 M60,60 L66,50" stroke="#7ab8d0" stroke-width="1" opacity=".7"/>` +
      // голова с поднятыми рогами
      `<circle cx="50" cy="38" r="9" fill="#1e2c36"/>` +
      `<path d="M44,32 Q40,22 44,14 Q46,24 47,30 Z M56,32 Q60,22 56,14 Q54,24 53,30 Z" fill="#3a5a6a"/>` +
      `<path d="M45,43 Q50,46 55,43" stroke="#0a0704" stroke-width="1.5" fill="none"/>` +
      eye(46.5, 37, 1.4, '#9fd0ff') + eye(53.5, 37, 1.4, '#9fd0ff') +
      // руки с ледяными когтями
      '<g class="dd-arm-l" style="transform-origin:38px 60px;animation-duration:14.3s;animation-delay:-6.9s">' +
      limb('M38,60 L28,72 L26,84', 5.5, '#22323c') + claws(23, 84, '#a8d8ea') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:62px 60px;animation-duration:15.6s;animation-delay:-2.1s">' +
      limb('M62,60 L72,72 L74,84', 5.5, '#22323c') + claws(72, 84, '#a8d8ea') +
      '</g>' +
      // морозное дыхание
      `<circle cx="50" cy="48" r="1.6" fill="#aae0f0" class="dd-ember"/><circle cx="56" cy="46" r="1.2" fill="#8ad0e0" class="dd-ember2"/>` +
      rim('M62,56 L64,80', 0.4),

    marilith: () => sh(40) +
      // змеевидный свернутый хвост
      `<path d="M18,132 Q40,126 34,114 Q28,102 48,98 Q66,94 58,84" fill="none" stroke="#1a2426" stroke-width="13" stroke-linecap="round"/>` +
      `<path d="M18,132 Q40,126 34,114 Q28,102 48,98 Q66,94 58,84" fill="none" stroke="#243230" stroke-width="7" stroke-linecap="round" opacity="0.5"/>` +
      `<path d="M30,122 l6,-4 M34,108 l6,-3 M46,100 l6,-2" stroke="#0e1412" stroke-width="2" stroke-linecap="round"/>` +
      // торс
      body2('M40,54 Q50,48 60,54 L62,78 Q58,94 50,96 Q42,94 38,78 Z', '#1e2a28') +
      `<path d="M42,64 Q50,68 58,64 M43,74 Q50,78 57,74" stroke="#0e1412" stroke-width="1.3" fill="none"/>` +
      // голова с маленькими рогами
      `<circle cx="50" cy="38" r="8.5" fill="#1a2426"/>` +
      `<path d="M44,32 Q42,24 45,20 M56,32 Q58,24 55,20" stroke="#241a10" stroke-width="1.8" fill="none"/>` +
      `<path d="M44,43 Q50,46 56,43" stroke="#0a0704" stroke-width="1.5" fill="none"/>` +
      eye(46.5, 37, 1.4, '#6affc8') + eye(53.5, 37, 1.4, '#6affc8') +
      // шесть рук с клинками
      '<g class="dd-arm-l" style="transform-origin:40px 58px;animation-duration:13.6s;animation-delay:-3.0s">' +
      limb('M40,58 L28,64 L22,58', 4.5) + swordAt(22, 58, -60, 15, 1.1) +
      '</g>' +
      '<g class="dd-arm-l" style="transform-origin:39px 68px;animation-duration:14.3s;animation-delay:-7.2s">' +
      limb('M39,68 L26,76 L20,74', 4.5) + swordAt(20, 74, -82, 14, 1.1) +
      '</g>' +
      '<g class="dd-arm-l" style="transform-origin:40px 78px;animation-duration:15.0s;animation-delay:-1.8s">' +
      limb('M40,78 L30,90 L24,92', 4.5) + swordAt(24, 92, -105, 15, 1.1) +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:60px 58px;animation-duration:13.6s;animation-delay:-5.4s">' +
      limb('M60,58 L72,64 L78,58', 4.5) + swordAt(78, 58, 60, 15, 1.1) +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:61px 68px;animation-duration:14.3s;animation-delay:-9.6s">' +
      limb('M61,68 L74,76 L80,74', 4.5) + swordAt(80, 74, 82, 14, 1.1) +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:60px 78px;animation-duration:15.0s;animation-delay:-4.2s">' +
      limb('M60,78 L70,90 L76,92', 4.5) + swordAt(76, 92, 105, 15, 1.1) +
      '</g>' +
      rim('M60,54 L62,78', 0.4),

    deathknight: () => sh(38) +
      // рваный плащ
      body2('M34,50 Q28,80 30,110 L36,102 L40,112 L44,100 L46,54 Z', '#1a1214') +
      body2('M66,50 Q72,80 70,110 L64,102 L60,112 L56,100 L54,54 Z', '#1a1214') +
      // ноги в латах
      limb('M44,98 L42,118 L40,134', 8.5, '#14100e') + limb('M56,98 L58,118 L60,134', 8.5, '#14100e') +
      `<path d="M35,130 L46,130 L46,136 L34,136 Z M54,130 L66,130 L67,136 L54,136 Z" fill="#14100e"/>` +
      // доспех с пряжкой-черепом
      body('M35,52 Q50,44 65,52 L68,76 Q66,96 50,98 Q34,96 32,76 Z') +
      `<circle cx="50" cy="70" r="4.6" fill="#1d1712"/>` +
      `<circle cx="48.2" cy="69" r="1" fill="#0a0704"/><circle cx="51.8" cy="69" r="1" fill="#0a0704"/>` +
      `<path d="M47,73 l6,0" stroke="#0a0704" stroke-width="1.2"/>` +
      `<circle cx="35" cy="54" r="7.5" fill="#1a1512"/><circle cx="65" cy="54" r="7.5" fill="#1a1512"/>` +
      // шлем с рогами
      `<circle cx="50" cy="32" r="10" fill="#171310"/>` +
      `<path d="M42,26 Q36,16 40,8 Q43,17 45,24 Z M58,26 Q64,16 60,8 Q57,17 55,24 Z" fill="#1d1712"/>` +
      `<rect x="42" y="30" width="16" height="3.6" rx="1.6" fill="#0a0704"/>` +
      eye(46, 31.5, 1.2, '#8aff9a') + eye(54, 31.5, 1.2, '#8aff9a') +
      // двуручный меч
      '<g class="dd-arm-r" style="transform-origin:64px 58px;animation-duration:17.0s;animation-delay:-4.8s">' +
      limb('M64,58 L74,50 L78,42', 6.5, '#14100e') +
      blade('M74,42 L82,42 L86,10 L80,0 L74,10 Z') +
      `<path d="M80.5,6 L81.5,38" stroke="#9fffb0" stroke-width=".7" opacity=".5"/>` +
      '</g>' +
      // щит с руной
      '<g class="dd-arm-l" style="transform-origin:36px 58px;animation-duration:15.6s;animation-delay:-8.4s">' +
      limb('M36,58 L27,66', 6.5, '#14100e') +
      body2('M17,58 Q28,52 34,62 Q35,82 25,94 Q15,84 15,66 Z', '#1a1512') +
      `<path d="M21,62 Q28,58 31,64" stroke="#3a3428" stroke-width="1.3" fill="none"/>` +
      `<circle cx="25" cy="72" r="3.6" fill="none" stroke="#5a8a5a" stroke-width="1.1" filter="url(#ddGlow)"/>` +
      '</g>' +
      // огоньки душ
      `<circle cx="30" cy="96" r="1.4" fill="#8aff9a" class="dd-ember"/><circle cx="72" cy="88" r="1.2" fill="#8aff9a" class="dd-ember2"/>` +
      rim('M65,52 L68,76', 0.4),

    pitfiend: () => sh(46) +
      // длинный хвост с жалом
      '<g class="dd-tail" style="transform-origin:58px 104px;animation-duration:12.6s;animation-delay:-6.3s">' +
      `<path d="M58,104 Q76,116 86,108 Q94,100 90,88" fill="none" stroke="#241010" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M90,88 l6,-4 M90,88 l0,-7 M90,88 l-5,-5" stroke="#3a1810" stroke-width="1.8" stroke-linecap="round"/>` +
      '</g>' +
      // могучие ноги с копытами
      limb('M42,102 L38,120 L36,134', 10) + limb('M58,102 L62,120 L64,134', 10) +
      `<path d="M31,134 L42,134 M58,134 L69,134" stroke="#17110b" stroke-width="4.6" stroke-linecap="round"/>` +
      // огромный торс
      body2('M30,52 Q50,40 70,52 L76,82 Q72,104 50,108 Q28,104 24,82 Z', '#2a1210') +
      `<path d="M38,66 Q50,72 62,66 M39,78 Q50,84 61,78" stroke="#1a0a08" stroke-width="1.5" fill="none"/>` +
      // огненная грива
      `<g class="dd-flame">` +
      `<path d="M36,44 Q32,32 38,26 Q38,34 42,38 Q42,26 48,20 Q46,30 50,36 Q52,24 58,18 Q56,30 58,38 Q62,30 64,26 Q64,36 60,44 Z" fill="#7a2c08" opacity="0.9"/>` +
      `</g>` +
      // крылья летучей мыши
      '<g class="dd-wing-l" style="transform-origin:32px 54px;animation-duration:18.4s;animation-delay:-2.7s">' +
      body2('M32,54 Q12,36 2,44 Q12,50 6,60 Q18,54 14,66 Q26,58 32,66 Z', '#241012') +
      '</g>' +
      '<g class="dd-wing-r" style="transform-origin:68px 54px;animation-duration:18.4s;animation-delay:-2.7s">' +
      body2('M68,54 Q88,36 98,44 Q88,50 94,60 Q82,54 86,66 Q74,58 68,66 Z', '#241012') +
      '</g>' +
      // голова с венцом рогов
      `<circle cx="50" cy="40" r="9.5" fill="#20100e"/>` +
      `<path d="M43,33 Q38,22 42,14 Q45,23 46,30 Z M57,33 Q62,22 58,14 Q55,23 54,30 Z" fill="#2a1210"/>` +
      `<path d="M44,46 Q50,50 56,46" stroke="#0a0704" stroke-width="1.7" fill="none"/>` +
      `<path d="M45,47 l1.5,-2.6 M50,48.4 l0,-2.8 M55,47 l-1.5,-2.6" stroke="#d8cba8" stroke-width="1"/>` +
      eye(46.5, 39, 1.5, '#ff4a2a') + eye(53.5, 39, 1.5, '#ff4a2a') +
      // когтистые руки
      '<g class="dd-arm-l" style="transform-origin:30px 58px;animation-duration:15.6s;animation-delay:-5.1s">' +
      limb('M30,58 L18,70 L14,84', 7) + claws(11, 84, '#c8a088') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:70px 58px;animation-duration:17.0s;animation-delay:-9.3s">' +
      limb('M70,58 L82,70 L86,84', 7) + claws(84, 84, '#c8a088') +
      '</g>' +
      // угли Бездны
      `<circle cx="38" cy="30" r="1.4" fill="#ff8a30" class="dd-ember"/><circle cx="62" cy="26" r="1.2" fill="#ff8a30" class="dd-ember2"/>` +
      rim('M70,52 L76,82', 0.45),

    // ─── Классовые враги (v=20261214l — см. CLASS_ENEMIES в data.js) ───
    // Падальщик (добыча плута): горбастый падальщик — тёмный силуэт, янтарные глаза
    padalshchik: () => sh(26) +
      // тонкие лапы
      limb('M42,98 L38,118 L36,133', 5) + limb('M58,98 L62,118 L64,133', 5) +
      // горбастая спина
      body2('M32,66 Q50,50 68,66 L72,90 Q50,104 28,90 Z', '#1c1410') +
      fold('M38,74 Q50,80 62,74 M40,84 Q50,90 60,84', 0.6) +
      // опущенная голова с рылом
      `<circle cx="50" cy="58" r="8" fill="#171009"/>` +
      `<path d="M43,60 L34,67 L44,64 Z" fill="#171009"/>` +
      eye(46, 56, 1.4, '#ffb03a') + eye(53.5, 56, 1.4, '#ffb03a') +
      // когтистые передние лапы
      '<g class="dd-arm-l" style="transform-origin:36px 72px;animation-duration:14.2s;animation-delay:-4.4s">' +
      limb('M36,72 L26,86 L24,100', 4.5) + claws(21, 100, '#8a7a5a') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:64px 72px;animation-duration:15.8s;animation-delay:-9.1s">' +
      limb('M64,72 L74,86 L76,100', 4.5) + claws(73, 100, '#8a7a5a') +
      '</g>' +
      rim('M68,66 L72,90', 0.4),

    // Хрустальная сирена (добыча барда): огранённая кристаллическая фигура, голубое свечение
    sirena: () => sh(26) +
      // кристаллические ноги
      limb('M46,104 L44,122 L43,134', 4.5, '#22303f') + limb('M54,104 L56,122 L57,134', 4.5, '#22303f') +
      // кристаллический торс — призма
      body2('M50,34 L63,60 L58,100 L50,112 L42,100 L37,60 Z', '#1a2430') +
      // грани
      `<path d="M50,34 L50,112 M37,60 L63,60 M42,100 L58,100" stroke="#3d5a78" stroke-width="0.9" fill="none" opacity="0.7"/>` +
      // светящееся ядро
      `<circle cx="50" cy="68" r="4.2" fill="#7fd4ff" filter="url(#ddGlow)"/>` +
      // голова — кристаллический шип
      body2('M50,16 L57,32 L50,42 L43,32 Z', '#22303f') +
      eye(47, 30, 1.2, '#bfeaff') + eye(53, 30, 1.2, '#bfeaff') +
      // руки-осколки
      '<g class="dd-arm-l" style="transform-origin:40px 56px;animation-duration:13.6s;animation-delay:-3.2s">' +
      body2('M40,54 L24,66 L20,78 L26,72 L30,76 L34,64 L42,60 Z', '#22303f') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:60px 56px;animation-duration:15.2s;animation-delay:-8.8s">' +
      body2('M60,54 L76,66 L80,78 L74,72 L70,76 L66,64 L58,60 Z', '#22303f') +
      '</g>' +
      // парящие осколки
      `<path d="M30,40 l4,7 -6,3 Z" fill="#2c4258" opacity="0.85"/>` +
      `<path d="M71,36 l-4,7 6,3 Z" fill="#2c4258" opacity="0.85"/>` +
      `<circle cx="30" cy="52" r="1.1" fill="#7fd4ff" class="dd-ember"/>` +
      rim('M63,60 L58,100', 0.45),

    // Пепельный червь (добыча чародея): изогнутое сегментное тело, тлеющие угли
    ashworm: () => sh(34) +
      // дугообразное сегментированное тело
      body2('M22,132 Q14,102 32,84 Q52,64 74,74 Q90,84 86,106 Q82,126 66,132 Z', '#241a14') +
      // хитиновые сегменты
      fold('M28,116 Q40,102 52,106 M38,98 Q52,84 66,92 M54,80 Q68,74 78,84', 0.55, 1.2) +
      // тлеющие угли между сегментами
      `<circle cx="36" cy="108" r="1.7" fill="#ff8a30" class="dd-ember"/>` +
      `<circle cx="54" cy="94" r="1.5" fill="#ff8a30" class="dd-ember2"/>` +
      `<circle cx="70" cy="88" r="1.3" fill="#ffb03a" class="dd-ember"/>` +
      // голова с мандибулами
      `<circle cx="26" cy="124" r="9" fill="#1c120c"/>` +
      `<path d="M18,128 l-7,5 M20,132 l-3,7 M32,130 l5,5" stroke="#3a2a1a" stroke-width="2" fill="none" stroke-linecap="round"/>` +
      eye(23, 120, 1.5, '#ff5a1a') + eye(29.5, 120, 1.5, '#ff5a1a') +
      rim('M74,74 Q90,84 86,106', 0.45),

    // Ржавый барон (контр воина):ожившие латы — пустые доспехи, светящаяся щель визора
    rustedbaron: () => sh(30) +
      // поножи
      limb('M44,100 L42,120 L41,134', 7, '#2a2620') + limb('M56,100 L58,120 L59,134', 7, '#2a2620') +
      `<path d="M35,134 L47,134 M53,134 L65,134" stroke="#211d17" stroke-width="4.5" stroke-linecap="round"/>` +
      // нагрудник
      body2('M34,58 Q50,50 66,58 L70,86 Q50,98 30,86 Z', '#2e2a22') +
      // ржавчина и заклёпки
      `<circle cx="40" cy="70" r="3" fill="#5a3a1a" opacity="0.5"/>` +
      `<circle cx="61" cy="79" r="2.4" fill="#5a3a1a" opacity="0.45"/>` +
      rivet(36, 62) + rivet(64, 62) + rivet(50, 90) + rivet(42, 82) +
      // наплечники
      body2('M30,56 Q26,47 35,45 L43,52 Z', '#332e25') + body2('M70,56 Q74,47 65,45 L57,52 Z', '#332e25') +
      // шлем со светящейся щелью
      `<path d="M42,30 Q50,22 58,30 L58,46 Q50,52 42,46 Z" fill="#26221b"/>` +
      `<path d="M44,37 L56,37" stroke="#ff7a2a" stroke-width="2" filter="url(#ddGlow)"/>` +
      // правая рука — полуторный меч
      '<g class="dd-arm-r" style="transform-origin:66px 60px;animation-duration:16.4s;animation-delay:-7.7s">' +
      limb('M66,60 L76,72 L78,84', 5.5, '#2a2620') + swordAt(78, 86, 14, 34) +
      '</g>' +
      // левая рука — коготь
      '<g class="dd-arm-l" style="transform-origin:34px 60px;animation-duration:14.8s;animation-delay:-2.6s">' +
      limb('M34,60 L24,72 L22,84', 5.5, '#2a2620') + claws(19, 84, '#4a4238') +
      '</g>' +
      rim('M66,58 L70,86', 0.5),

    // Падший ерарх (контр паладина): hooded клирик — костяное лицо, палица, кадило
    erarkh: () => sh(30) +
      // риза с расширяющимся подолом
      body2('M50,26 Q66,40 68,80 L74,133 L26,133 L32,80 Q34,40 50,26 Z', '#1a1420') +
      fold('M42,60 L38,122 M50,56 L50,126 M58,60 L62,122', 0.5) +
      // капюшон
      body2('M50,16 Q65,25 65,44 Q50,55 35,44 Q35,25 50,16 Z', '#221a2c') +
      `<path d="M42,34 Q50,28 58,34 Q58,46 50,49 Q42,46 42,34 Z" fill="#0c0810"/>` +
      // костяное лицо
      `<path d="M44,35 Q50,31 56,35 L56,43 Q50,47 44,43 Z" fill="#c9c0a8" opacity="0.85"/>` +
      eye(46.8, 37.5, 1.2, '#c05aff') + eye(53.2, 37.5, 1.2, '#c05aff') +
      `<path d="M46.5,43.5 l1.3,-2 M50,44.5 l0,-2.3 M53.5,43.5 l-1.3,-2" stroke="#0c0810" stroke-width="0.9"/>` +
      // правая рука — палица
      '<g class="dd-arm-r" style="transform-origin:62px 56px;animation-duration:15.6s;animation-delay:-6.2s">' +
      limb('M62,56 L72,68 L74,80', 5, '#1a1420') +
      `<g transform="translate(74,80) rotate(12)">` +
      `<path d="M0,-2 L0,-26" stroke="#3a2a14" stroke-width="2.6"/>` +
      `<circle cx="0" cy="-30" r="5" fill="#2c2620"/>` +
      `<path d="M-5,-30 l-3,-2 M5,-30 l3,-2 M0,-35 l0,-3.4 M-3.4,-34 l-2.2,-2.4 M3.4,-34 l2.2,-2.4" stroke="#4a4038" stroke-width="1.5" stroke-linecap="round"/>` +
      `</g>` +
      '</g>' +
      // левая рука — кадило на цепочке
      '<g class="dd-arm-l" style="transform-origin:38px 56px;animation-duration:17.2s;animation-delay:-10.4s">' +
      limb('M38,56 L28,68 L26,78', 5, '#1a1420') +
      `<path d="M26,78 L26,86" stroke="#5a4a2a" stroke-width="1"/>` +
      `<circle cx="26" cy="90" r="4" fill="#3a2f1a" stroke="#6a5a30" stroke-width="1"/>` +
      `<circle cx="26" cy="90" r="1.4" fill="#c05aff" class="dd-ember2"/>` +
      '</g>' +
      rim('M65,44 Q68,80 74,133', 0.4),
  };

  // ═══ РЕКВИЗИТ ═══
  const props = {
    chest: () => sh(30) +
      // сундук
      body2('M22,84 L78,84 L78,124 Q78,130 72,130 L28,130 Q22,130 22,124 Z', '#241a0e') +
      body2('M22,84 Q24,64 50,62 Q76,64 78,84 Z', '#2c2012') +
      `<rect x="22" y="82" width="56" height="5" fill="#171009"/>` +
      // железные полосы и замок
      `<rect x="34" y="64" width="5" height="64" fill="#3a3226"/><rect x="61" y="64" width="5" height="64" fill="#3a3226"/>` +
      `<rect x="45" y="84" width="10" height="12" rx="2" fill="#5a4a28"/>` +
      `<circle cx="50" cy="90" r="2.4" fill="#0a0704"/>` +
      // свечение из щели
      `<path d="M24,84 L76,84" stroke="#e8b04a" stroke-width="1.6" filter="url(#ddGlow)" opacity="0.9"/>` +
      rim('M78,84 L78,124', 0.4),

    fountain: () => sh(34) +
      // каменная чаша
      body2('M26,96 L74,96 L70,124 Q68,130 50,130 Q32,130 30,124 Z', '#2a2418') +
      `<ellipse cx="50" cy="96" rx="24" ry="7" fill="#1a1610"/>` +
      `<ellipse cx="50" cy="95" rx="20" ry="5.4" fill="#1a3a44" filter="url(#ddGlow)"/>` +
      `<ellipse cx="50" cy="94" rx="13" ry="3.2" fill="#3a7a88" opacity="0.8"/>` +
      // центральная колонна и струя
      body2('M46,96 L46,72 L54,72 L54,96 Z', '#2a2418') +
      `<path d="M50,72 Q44,60 50,50 Q56,60 50,72 Z" fill="#5aaabb" opacity="0.85" filter="url(#ddGlow)"/>` +
      `<circle cx="42" cy="60" r="1.6" fill="#8ad0e0" class="dd-ember"/><circle cx="58" cy="56" r="1.4" fill="#8ad0e0" class="dd-ember2"/><circle cx="50" cy="44" r="1.6" fill="#aae0f0" class="dd-ember"/>` +
      rim('M74,96 L70,124', 0.4),

    merchant: () => sh(32) +
      // hooded figure with a heavy pack
      limb('M44,102 L42,120 L40,134', 7.5) + limb('M56,102 L58,120 L60,134', 7.5) +
      body('M36,58 Q50,50 64,58 L66,84 Q64,102 50,104 Q36,102 34,84 Z') +
      // рюкзак
      body2('M62,60 Q76,58 78,74 Q78,90 66,92 Z', '#241a0e') +
      `<path d="M64,66 L76,70 M64,76 L76,80" stroke="#3a2c14" stroke-width="1.6"/>` +
      // капюшон
      body2('M37,42 Q37,22 50,20 Q63,22 63,42 Q56,35 50,35 Q44,35 37,42 Z', '#191208') +
      `<ellipse cx="50" cy="42" rx="8" ry="9" fill="#0d0906"/>` +
      eye(47, 42, 1.2, '#e8c46a') + eye(53, 42, 1.2, '#e8c46a') +
      // фонарь на палке
      limb('M36,64 L26,72', 5.5) +
      `<path d="M26,72 L24,80" stroke="#3a2c14" stroke-width="2"/>` +
      `<rect x="18" y="80" width="12" height="14" rx="2" fill="#241a0e" stroke="#5a4a28" stroke-width="1.2"/>` +
      `<rect x="21" y="83" width="6" height="8" rx="1" fill="#e8b04a" filter="url(#ddGlow)"/>` +
      // кот
      body2('M14,128 Q12,120 18,118 Q24,116 26,122 Q28,128 24,130 L14,130 Z', '#14100a') +
      `<path d="M16,118 L15,113 L19,116 Z M23,117 L25,112 L26,118 Z" fill="#14100a"/>` +
      eye(18, 122, 0.9, '#a8e05a') + eye(23, 122, 0.9, '#a8e05a'),

    torch: () =>
      `<rect x="46" y="70" width="8" height="46" rx="3" fill="#241a0e"/>` +
      `<path d="M42,70 L58,70 L54,84 L46,84 Z" fill="#2c2012"/>` +
      `<g class="dd-flame">` +
      `<path d="M50,28 Q58,44 62,54 Q66,66 50,72 Q34,66 38,54 Q42,44 50,28 Z" fill="#7a2c08"/>` +
      `<path d="M50,40 Q55,50 57,58 Q58,66 50,69 Q42,66 43,58 Q45,50 50,40 Z" fill="#c85a10"/>` +
      `<path d="M50,50 Q53,56 53,62 Q52,66 50,67 Q48,66 47,62 Q47,56 50,50 Z" fill="#f0b040"/>` +
      `</g>` +
      `<circle cx="40" cy="34" r="1.4" fill="#ff8a30" class="dd-ember"/><circle cx="60" cy="30" r="1.2" fill="#ff8a30" class="dd-ember2"/>`,

    bones: () =>
      `<ellipse cx="50" cy="132" rx="30" ry="4" fill="url(#ddShadow)"/>` +
      `<circle cx="34" cy="124" r="7" fill="#2a2114"/>` +
      `<circle cx="31.6" cy="122.6" r="1.8" fill="#0a0704"/><circle cx="36.6" cy="122.6" r="1.8" fill="#0a0704"/>` +
      `<path d="M30,128 h8" stroke="#0a0704" stroke-width="1.2"/>` +
      limb('M48,128 L66,120', 3.4, '#2a2114') + limb('M52,132 L72,128', 3, '#241c12') +
      `<path d="M60,112 Q66,116 62,120 M64,110 Q70,114 66,118" stroke="#2a2114" stroke-width="2.4" fill="none"/>`,

    banner: () =>
      `<path d="M30,4 L70,4 L70,8 L30,8 Z" fill="#241a0e"/>` +
      body2('M34,8 L66,8 L66,86 L58,78 L50,88 L42,78 L34,86 Z', '#3a1418') +
      `<circle cx="50" cy="34" r="9" fill="none" stroke="#8a6a30" stroke-width="1.6"/>` +
      `<path d="M50,27 L50,41 M43,34 L57,34" stroke="#8a6a30" stroke-width="1.4"/>` +
      rim('M66,8 L66,86', 0.35),

    web: () =>
      `<g stroke="#3a3428" stroke-width="1" fill="none" opacity="0.7">` +
      `<path d="M0,0 L44,10 M0,0 L38,26 M0,0 L24,38 M0,0 L8,44"/>` +
      `<path d="M44,10 Q30,14 38,26 Q24,28 24,38 Q14,36 8,44"/>` +
      `<path d="M30,7 Q22,12 26,18 Q16,20 14,28 Q8,26 4,32"/>` +
      `</g>`,

    door: () =>
      body2('M20,136 L20,40 Q50,8 80,40 L80,136 Z', '#241a0e') +
      body2('M26,136 L26,44 Q50,16 74,44 L74,136 Z', '#0a0704') +
      `<path d="M26,44 Q50,16 74,44" fill="none" stroke="#3a2c14" stroke-width="2"/>` +
      `<circle cx="66" cy="92" r="3" fill="#5a4a28"/>` +
      rim('M80,40 L80,136', 0.4),

    // ═══ ЗАЛ ТРЁХ ДВЕРЕЙ (v=20261213a): состояния проёма ═══

    door_closed: () =>
      body2('M20,136 L20,40 Q50,8 80,40 L80,136 Z', '#241a0e') +
      body2('M26,136 L26,44 Q50,16 74,44 L74,136 Z', '#0a0704') +
      // доски
      `<path d="M34,42 L34,136 M42,36 L42,136 M50,33 L50,136 M58,36 L58,136 M66,42 L66,136" stroke="#1d150d" stroke-width="1.6"/>` +
      // железные полосы
      `<rect x="26" y="60" width="48" height="4" fill="#3a3226"/><rect x="26" y="104" width="48" height="4" fill="#3a3226"/>` +
      `<circle cx="66" cy="92" r="3" fill="#5a4a28"/>` +
      rim('M80,40 L80,136', 0.4),

    door_open: () =>
      // косяк
      body2('M20,136 L20,40 Q50,8 80,40 L80,136 Z', '#241a0e') +
      // тёмный проём
      body2('M26,136 L26,44 Q50,16 74,44 L74,136 Z', '#050403') +
      `<path d="M26,44 Q50,16 74,44" fill="none" stroke="#3a2c14" stroke-width="2"/>` +
      // слабое свечение из глубины коридора
      `<ellipse cx="50" cy="122" rx="15" ry="9" fill="#1a140c" opacity="0.5"/>` +
      `<circle cx="44" cy="112" r="1.2" fill="#5a4a28" class="dd-ember"/><circle cx="56" cy="106" r="1" fill="#5a4a28" class="dd-ember2"/>` +
      // створка, распахнутая наружу (петли справа)
      body2('M74,44 L88,36 L88,128 L74,136 Z', '#1d150d') +
      `<path d="M78,42 L78,132 M84,39 L84,130" stroke="#171009" stroke-width="1.4"/>` +
      `<circle cx="80" cy="88" r="2.4" fill="#5a4a28"/>` +
      rim('M80,40 L80,136', 0.4) + rim('M88,36 L88,128', 0.3),

    door_locked: () =>
      body2('M20,136 L20,40 Q50,8 80,40 L80,136 Z', '#241a0e') +
      body2('M26,136 L26,44 Q50,16 74,44 L74,136 Z', '#0a0704') +
      `<path d="M34,42 L34,136 M50,33 L50,136 M66,42 L66,136" stroke="#1d150d" stroke-width="1.6"/>` +
      // накладные железные планки
      `<rect x="24" y="66" width="52" height="5" rx="2" fill="#3a3226" transform="rotate(-8 50 68)"/>` +
      `<rect x="24" y="102" width="52" height="5" rx="2" fill="#3a3226" transform="rotate(6 50 104)"/>` +
      // тяжёлый навесной замок
      `<rect x="42" y="80" width="16" height="14" rx="3" fill="#4a3c22"/>` +
      `<path d="M45,80 Q45,72 50,72 Q55,72 55,80" fill="none" stroke="#4a3c22" stroke-width="3"/>` +
      `<circle cx="50" cy="86" r="2" fill="#0a0704"/>` +
      `<path d="M50,87 l0,4" stroke="#0a0704" stroke-width="2"/>` +
      rivet(30, 68) + rivet(70, 64) + rivet(30, 106) + rivet(70, 102) +
      rim('M80,40 L80,136', 0.4),

    door_tavern: () =>
      // каменная арка — база door/door_open (R4): масса + тональные пластины + кейстон + швы
      body2('M18,136 L18,42 Q50,6 82,42 L82,136 Z', '#2a2418') +
      body2('M18,136 L18,42 Q30,14 44,10.6 Q30,20 24,44 L24,136 Z', '#171310') +
      body2('M82,136 L82,42 Q72,16 58,10.8 Q72,20 77,44 L77,136 Z', '#3a3226') +
      body2('M43.6,24.7 L50,23.6 L56.4,24.7 L54.6,32.6 L50,31.8 L45.4,32.6 Z', '#3a3226') +
      `<path d="M25.7,34.4 L32.5,40.1 M34,28.5 L38.5,35.5 M66,28.5 L61.5,35.5 M74.3,34.4 L67.5,40.1 M18,52 L27,52 M82,52 L73,52 M18,76 L27,76 M82,76 L73,76 M18,100 L27,100 M82,100 L73,100 M18,124 L27,124 M82,124 L73,124" stroke="#0a0704" stroke-width="1.1" fill="none" opacity=".8"/>` +
      rim('M56.4,24.7 L50,23.6', .4) + rim('M82,42 L82,136', .35) +
      // порог: ступень перед проёмом
      body2('M24,132 L76,132 L78,136 L22,136 Z', '#171310') +
      body2('M24,132 L76,132 L75,133.4 L25,133.4 Z', '#3a3226') +
      // проём: вместо тёмного коридора — тёплый свет таверны (светоч из глубины)
      body2('M27,136 L27,46 Q50,18 73,46 L73,136 Z', '#170e05') +
      `<ellipse cx="50" cy="126" rx="18" ry="9" fill="#4a2c10" opacity=".55"/>` +
      `<ellipse cx="50" cy="129" rx="11" ry="5" fill="#6a4014" opacity=".5"/>` +
      // лестница: ступени вверх и вглубь (уже и выше), тёплый блик на каждой проступи
      body2('M31,120 L69,120 L69,124 L31,124 Z', '#4a3014') +
      body2('M31,124 L69,124 L69,128.5 L31,128.5 Z', '#1a1006') +
      body2('M34,112 L66,112 L66,116 L34,116 Z', '#553818') +
      body2('M34,116 L66,116 L66,120 L34,120 Z', '#1e1307') +
      body2('M37,104 L63,104 L63,108 L37,108 Z', '#61401c') +
      body2('M37,108 L63,108 L63,112 L37,112 Z', '#221608') +
      body2('M40,96 L60,96 L60,100 L40,100 Z', '#6d4820') +
      body2('M40,100 L60,100 L60,104 L40,104 Z', '#261a09') +
      body2('M43,88 L57,88 L57,92 L43,92 Z', '#7a5224') +
      body2('M43,92 L57,92 L57,96 L43,96 Z', '#2a1d0a') +
      `<path d="M31,120 L69,120 M34,112 L66,112 M37,104 L63,104 M40,96 L60,96 M43,88 L57,88" stroke="#9a7038" stroke-width=".9" fill="none" opacity=".55"/>` +
      // тепло в верхней части проёма — таверна по ту сторону лестницы
      `<ellipse cx="50" cy="82" rx="9" ry="5" fill="#8a5a20" opacity=".45"/>` +
      `<ellipse cx="50" cy="80" rx="5" ry="3" fill="#b07828" opacity=".4"/>` +
      // тёплые искры из света (dd-ember/dd-ember2 — те же анимации, что искры коридора)
      `<circle cx="45" cy="106" r="1" fill="#9a6a28" class="dd-ember"/>` +
      `<circle cx="55" cy="98" r=".8" fill="#b07828" class="dd-ember2"/>` +
      // створка, распахнутая наружу (петли справа) — геометрия door_open (R4)
      body2('M73,46 L89,38 L89,126 L73,136 Z', '#1d150d') +
      body2('M73,46 L81,42 L81,131 L73,136 Z', '#241a0e') +
      body2('M81,42 L88.4,38.4 L88.4,126.4 L81,131 Z', '#191208') +
      `<path d="M77.4,44 L77.4,133.4 M84.6,40.4 L84.6,128.4" stroke="#0a0704" stroke-width="1" fill="none" opacity=".8"/>` +
      `<path d="M75.4,70 q1.4,-1.2 2.6,0 q-1.2,1.4 -2.6,0 Z M83.6,96 q1.4,-1.2 2.6,0 q-1.2,1.4 -2.6,0 Z" fill="#0a0704" opacity=".7"/>` +
      `<rect x="72" y="56" width="9" height="3.4" rx="1.2" fill="#3a3226" transform="rotate(-4 76.5 57.7)"/>` +
      `<rect x="72" y="112" width="9" height="3.4" rx="1.2" fill="#3a3226" transform="rotate(3 76.5 113.7)"/>` +
      rivet(74, 57.4) + rivet(79, 56.8) + rivet(74, 113.4) + rivet(79, 114) +
      // тёплый отсвет проёма на кромке створки + кольцо-ручка
      `<path d="M73,47 L73,135" stroke="#6a4418" stroke-width="1.1" opacity=".45" fill="none"/>` +
      `<circle cx="84.4" cy="86" r="2.8" fill="none" stroke="#5a4a28" stroke-width="1.4"/>` +
      // свет из открытого проёма ложится на порог
      `<ellipse cx="50" cy="134" rx="19" ry="2.6" fill="#5a3a14" opacity=".4"/>` +
      rim('M89,38 L89,126', .3),

    // ═══ ТАВЕРНА (v=20261213a): трактирщик Бран и горожане для поздравлений ═══

    tavernkeeper: () => sh(32) +
      // ноги
      limb('M44,102 L42,120 L40,134', 7.5) + limb('M56,102 L58,120 L60,134', 7.5) +
      // торс с фартуком
      body('M36,56 Q50,48 64,56 L66,82 Q64,100 50,102 Q36,100 34,82 Z') +
      body2('M40,60 L60,60 L62,96 Q50,102 38,96 Z', '#3a2c14') +
      `<path d="M44,60 L44,54 M56,60 L56,54" stroke="#3a2c14" stroke-width="2.4"/>` +
      // голова: проседь на висках, усы
      `<circle cx="50" cy="38" r="10" fill="#241a10"/>` +
      `<path d="M40,36 Q38,28 42,26 M60,36 Q62,28 58,26" stroke="#241a10" stroke-width="3" fill="none"/>` +
      `<path d="M43,44 Q50,47 57,44 Q54,48 50,48 Q46,48 43,44 Z" fill="#3a2c18"/>` +
      `<path d="M44,42 Q50,44 56,42" stroke="#0a0704" stroke-width="1.4" fill="none"/>` +
      eye(46, 37, 1.2, '#e8c46a') + eye(54, 37, 1.2, '#e8c46a') +
      // правая рука — кружка
      '<g class="dd-arm-r" style="transform-origin:64px 60px;animation-duration:16.3s;animation-delay:-2.4s">' +
      limb('M64,60 L74,68 L76,76', 6) +
      `<path d="M70,76 L82,76 L80,90 L72,90 Z" fill="#3a2c14"/>` +
      `<path d="M82,78 Q88,80 86,86 Q84,90 80,88" fill="none" stroke="#3a2c14" stroke-width="2.4"/>` +
      `<ellipse cx="76" cy="76" rx="6" ry="2" fill="#5a4420"/>` +
      '</g>' +
      // левая рука на поясе
      '<g class="dd-arm-l" style="transform-origin:36px 60px;animation-duration:15.0s;animation-delay:-7.8s">' +
      limb('M36,60 L28,72 L34,82', 6) +
      '</g>' +
      rim('M64,56 L66,82', 0.45),

    smith: () => sh(36) +
      limb('M43,100 L41,120 L39,134', 9) + limb('M57,100 L59,120 L61,134', 9) +
      // могучий торс с кожаным фартуком
      body('M33,54 Q50,46 67,54 L70,80 Q67,100 50,102 Q33,100 30,80 Z') +
      body2('M38,58 L62,58 L64,98 Q50,104 36,98 Z', '#2c2012') +
      `<path d="M42,58 L42,52 M58,58 L58,52" stroke="#2c2012" stroke-width="2.6"/>` +
      `<circle cx="50" cy="76" r="4" fill="none" stroke="#5a4a28" stroke-width="1.2"/>` +
      // голова: рыжая борода
      `<circle cx="50" cy="36" r="10" fill="#241a10"/>` +
      `<path d="M41,40 Q40,52 50,54 Q60,52 59,40 Q54,46 50,46 Q46,46 41,40 Z" fill="#5a2a18"/>` +
      `<path d="M42,30 Q40,24 44,22 M58,30 Q60,24 56,22" stroke="#241a10" stroke-width="2.6" fill="none"/>` +
      `<path d="M45,41 Q50,43 55,41" stroke="#0a0704" stroke-width="1.4" fill="none"/>` +
      eye(46, 35, 1.2, '#ffb066') + eye(54, 35, 1.2, '#ffb066') +
      // молот на плече
      '<g class="dd-arm-r" style="transform-origin:66px 58px;animation-duration:17.7s;animation-delay:-5.1s">' +
      limb('M66,58 L76,48 L78,38', 7) +
      `<rect x="74" y="14" width="4" height="26" rx="2" fill="#332614" transform="rotate(10 76 27)"/>` +
      blade('M68,6 L90,10 L88,20 L66,16 Z') +
      '</g>' +
      '<g class="dd-arm-l" style="transform-origin:34px 58px;animation-duration:15.6s;animation-delay:-1.5s">' +
      limb('M34,58 L26,70', 7) +
      '</g>' +
      rim('M67,54 L70,80', 0.5),

    guard: () => sh(30) +
      limb('M44,100 L42,120 L40,134', 7.5) + limb('M56,100 L58,120 L60,134', 7.5) +
      // табарда с городским знаком
      body('M37,56 Q50,50 63,56 L65,80 Q63,98 50,100 Q37,98 35,80 Z') +
      body2('M42,58 L58,58 L60,94 Q50,100 40,94 Z', '#2a3444') +
      `<path d="M50,66 L50,80 M44,72 L56,72" stroke="#8a9ab0" stroke-width="1.6"/>` +
      // голова в шлеме
      `<circle cx="50" cy="38" r="9.5" fill="#1d150d"/>` +
      body2('M40,38 Q40,24 50,22 Q60,24 60,38 L58,42 Q50,38 42,42 Z', '#241a10') +
      `<rect x="42" y="36" width="16" height="3" rx="1.4" fill="#0a0704"/>` +
      eye(46, 37.5, 1.1, '#ffd88a') + eye(54, 37.5, 1.1, '#ffd88a') +
      // копьё
      '<g class="dd-arm-r" style="transform-origin:62px 60px;animation-duration:18.4s;animation-delay:-6.6s">' +
      limb('M62,60 L70,54', 5.5) +
      `<rect x="71" y="10" width="3" height="96" rx="1.4" fill="#332614"/>` +
      blade('M72.5,10 L68,2 L77,2 Z') +
      '</g>' +
      '<g class="dd-arm-l" style="transform-origin:38px 60px;animation-duration:16.3s;animation-delay:-2.7s">' +
      limb('M38,60 L30,70', 5.5) +
      '</g>' +
      rim('M63,56 L65,80', 0.45),

    herbalist: () => sh(28) +
      // длинный сюртук
      body2('M36,58 Q50,50 64,58 L68,120 Q50,128 32,120 Z', '#242c1a') +
      `<path d="M42,64 Q40,92 42,116 M58,64 Q60,92 58,116" stroke="#1a2012" stroke-width="1.4" fill="none"/>` +
      // платок и лицо
      `<circle cx="50" cy="40" r="9" fill="#241a10"/>` +
      body2('M40,42 Q38,26 50,24 Q62,26 60,42 Q55,36 50,36 Q45,36 40,42 Z', '#2c3420') +
      `<path d="M44,44 Q50,47 56,44" stroke="#0a0704" stroke-width="1.3" fill="none"/>` +
      eye(46.5, 39, 1.2, '#a8d08a') + eye(53.5, 39, 1.2, '#a8d08a') +
      // правая рука — пучок трав
      '<g class="dd-arm-r" style="transform-origin:62px 62px;animation-duration:15.6s;animation-delay:-3.9s">' +
      limb('M62,62 L72,70 L74,78', 5) +
      `<path d="M74,78 L78,70 M74,78 L80,74 M74,78 L76,68" stroke="#4a6a28" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M78,70 l3,-2 M80,74 l3,-1 M76,68 l2,-3" stroke="#6a8a38" stroke-width="1.4" stroke-linecap="round"/>` +
      '</g>' +
      '<g class="dd-arm-l" style="transform-origin:38px 62px;animation-duration:17.0s;animation-delay:-8.1s">' +
      limb('M38,62 L30,72', 5) +
      '</g>' +
      rim('M64,58 L68,120', 0.4),

    child: () => sh(20) +
      // тонкие ножки
      limb('M45,106 L44,122 L43,134', 5.5) + limb('M55,106 L56,122 L57,134', 5.5) +
      // простая рубаха-туника
      body2('M40,66 Q50,60 60,66 L62,92 Q50,100 38,92 Z', '#2c2414') +
      `<rect x="40" y="86" width="20" height="3.4" rx="1.6" fill="#3a2c14"/>` +
      // большая голова
      `<circle cx="50" cy="48" r="12" fill="#241a10"/>` +
      `<path d="M40,44 Q42,34 50,34 Q58,34 60,44 Q55,39 50,39 Q45,39 40,44 Z" fill="#1a140c"/>` +
      `<path d="M44,54 Q50,58 56,54" stroke="#0a0704" stroke-width="1.5" fill="none"/>` +
      eye(46, 47, 1.5, '#ffd88a') + eye(54, 47, 1.5, '#ffd88a') +
      // деревянный меч поднят вверх
      '<g class="dd-arm-r" style="transform-origin:60px 70px;animation-duration:13.0s;animation-delay:-2.1s">' +
      limb('M60,70 L68,62', 4.5) +
      `<rect x="66" y="34" width="3.4" height="30" rx="1.6" fill="#3a2c14" transform="rotate(18 68 49)"/>` +
      '</g>' +
      '<g class="dd-arm-l" style="transform-origin:40px 70px;animation-duration:14.3s;animation-delay:-6.3s">' +
      limb('M40,70 L34,80', 4.5) +
      '</g>',

  };

  const ALL = Object.assign({}, heroes, enemies, props);

  const cloakCape = () =>
    // мантия: от плеч к подолу с расширением; светлая кайма и складки
    body2('M37,50 Q50,43 63,50 L73,62 L78,94 Q79,108 76,119 L63,113 L50,117 L37,113 L24,119 Q21,108 22,94 L27,62 Z', '#7a5e14') +
    // тёмная внутренняя сторона у шеи
    body2('M40,51 Q50,45 60,51 L58,59 Q50,54 42,59 Z', '#4a3a0c') +
    fold('M31,64 Q28,90 27,112', 0.5, 1.2) + fold('M69,64 Q72,90 73,112', 0.5, 1.2) +
    fold('M40,68 Q38,92 36,110', 0.3) + fold('M60,68 Q62,92 64,110', 0.3) +
    `<path d="M27,62 L37,50 M63,50 L73,62 M22,94 Q21,108 24,119 L37,113 L50,117 L63,113 L76,119 Q79,108 78,94" fill="none" stroke="#c8a030" stroke-width="1.2" opacity=".85"/>` +
    stitch('M37,113 L50,117 L63,113', 'rgba(232,196,106,.4)');
  const cloakFront = () =>
    // воротник-стойка (поверх тела, вокруг шеи) + застёжка-самоцвет
    body2('M39,49 Q50,42 61,49 L59,56 Q50,50 41,56 Z', '#c8a030') +
    `<path d="M39,49 Q50,42 61,49" fill="none" stroke="#e8c46a" stroke-width="1" opacity=".9"/>` +
    `<circle cx="50" cy="53" r="2.7" fill="#e8c46a" filter="url(#ddGlow)"/>` +
    `<circle cx="50" cy="53" r="1" fill="#fff3d0"/>`;
  for (const hk of Object.keys(heroes)) ALL[hk + '-cloak'] = () => cloakCape() + heroes[hk]() + cloakFront();

  const FLAME_SWORDS = {
    'fighter': {
      d: 'M74,40 L80,40 L82,14 L77,4 L72,14 Z',
      t1: 'M77,14 Q72.8,8.5 77,2 Q81.2,8.5 77,14 Z',
      t2: 'M72.8,31 Q68.5,25 71.8,18 Q73.4,23 74.2,27 Q73.8,30 72.8,31 Z',
      t3: 'M81.2,28 Q85.5,22 82.2,15 Q80.6,20 79.8,24 Q80.2,27 81.2,28 Z',
    },
    'fighter-f': {
      d: 'M72,40 L78,40 L80,14 L75,4 L70,14 Z',
      t1: 'M75,14 Q70.8,8.5 75,2 Q79.2,8.5 75,14 Z',
      t2: 'M70.8,31 Q66.5,25 69.8,18 Q71.4,23 72.2,27 Q71.8,30 70.8,31 Z',
      t3: 'M79.2,28 Q83.5,22 80.2,15 Q78.6,20 77.8,24 Q78.2,27 79.2,28 Z',
    },
  };
  const flameify = hk => {
    const fs = FLAME_SWORDS[hk];
    // точный вывод blade(d) (:17-18) — цель замены внутри группы руки; если не совпадёт
    // (рефакторинг клинка) — replace молча ничего не делает, модель остаётся целой
    const steel = '<path d="' + fs.d + '" fill="#2c2317" stroke="#b08d4a" stroke-width="0.9" stroke-linejoin="round"/>';
    const fx =
      `<path d="${fs.d}" fill="url(#ddFlame)" stroke="#ffe9a8" stroke-width="1.1" stroke-linejoin="round" filter="url(#ddFlameGlow)"/>` +
      `<path class="dd-flame" style="animation-duration:.95s" d="${fs.t1}" fill="#ffcf5a"/>` +
      `<path class="dd-flame" style="animation-duration:1.25s;animation-delay:-.4s" d="${fs.t2}" fill="#ff9a2a" opacity=".9"/>` +
      `<path class="dd-flame" style="animation-duration:1.05s;animation-delay:-.7s" d="${fs.t3}" fill="#ff9a2a" opacity=".9"/>`;
    return () => heroes[hk]().replace(steel, fx);
  };
  ALL['fighter-flame'] = flameify('fighter');
  ALL['fighter-f-flame'] = flameify('fighter-f');
  ALL['fighter-cloak-flame'] = () => cloakCape() + flameify('fighter')() + cloakFront();
  ALL['fighter-f-cloak-flame'] = () => cloakCape() + flameify('fighter-f')() + cloakFront();

  return {
    defs: () => `
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="ddBody" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#241a10"/><stop offset="0.55" stop-color="#15100a"/><stop offset="1" stop-color="#0c0906"/>
  </linearGradient>
  <radialGradient id="ddShadow">
    <stop offset="0" stop-color="#000" stop-opacity="0.55"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
  </radialGradient>
  <filter id="ddGlow" x="-80%" y="-80%" width="260%" height="260%">
    <feGaussianBlur stdDeviation="2" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <!-- v=20261215ab: «Пламенный клинок» — градиент пламени (вниз вверх: тлеющий → белое жерло) и свечение пылающего клинка -->
  <linearGradient id="ddFlame" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="#d43a10"/><stop offset="0.55" stop-color="#ff9a2a"/><stop offset="1" stop-color="#fff3d0"/>
  </linearGradient>
  <filter id="ddFlameGlow" x="-80%" y="-80%" width="260%" height="260%">
    <feGaussianBlur stdDeviation="2.6" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
</defs></svg>`,
    has: key => !!ALL[key],
    inner: key => ALL[key] ? ALL[key]() : '',
    svg: (key, cls) =>
      `<svg class="dd-sp ${cls || ''}" viewBox="0 0 100 140" preserveAspectRatio="xMidYMax meet">${ALL[key] ? ALL[key]() : ''}</svg>`,

    tavernScene: () => {
      const W = 480, H = 270, FL = 190;                 // FL — линия пола
      let s = '<svg class="tv-scene" viewBox="0 0 480 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true">';
      s += '<defs>' +
        '<radialGradient id="tvFire"><stop offset="0" stop-color="#f8c048" stop-opacity=".8"/><stop offset="1" stop-color="#f8c048" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="tvLamp"><stop offset="0" stop-color="#ffd88a" stop-opacity=".45"/><stop offset="1" stop-color="#ffd88a" stop-opacity="0"/></radialGradient>' +
        '</defs>';
      // задняя стена: горизонтальные доски с текстурой
      for (let y = 6, i = 0; y < FL - 12; y += 18, i++) {
        s += `<rect x="0" y="${y}" width="${W}" height="17" fill="${i % 2 ? '#42301a' : '#3a2a15'}"/>` +
          `<rect x="0" y="${y + 16}" width="${W}" height="1.6" fill="#241a0e"/>`;
        for (let g = 0; g < 3; g++) {
          const gx = (i * 61 + g * 137) % 420 + 20, gy = y + 4 + (i * 7 + g * 5) % 9;
          s += `<path d="M${gx},${gy} q14,2 28,0" stroke="#2e2010" stroke-width="1" fill="none" opacity=".5"/>`;
        }
      }
      // пол: доски со смещёнными стыками + плинтус
      s += `<rect x="0" y="${FL}" width="${W}" height="${H - FL}" fill="#241a0e"/>`;
      for (let y = FL, i = 0; y < H; y += 16, i++) {
        s += `<rect x="0" y="${y}" width="${W}" height="15" fill="${i % 2 ? '#2c1f10' : '#312412'}"/>` +
          `<rect x="0" y="${y + 14}" width="${W}" height="1.4" fill="#1a1208"/>`;
        for (let j = 0; j < 4; j++) {
          s += `<rect x="${(i * 97 + j * 131) % 440 + 20}" y="${y + 1}" width="1.4" height="13" fill="#1a1208" opacity=".65"/>`;
        }
      }
      s += `<rect x="0" y="${FL - 5}" width="${W}" height="6" fill="#1d1409"/>`;
      // угловые стойки сруба и потолочный венец
      s += `<rect x="0" y="0" width="14" height="${FL}" fill="#2e2010"/>` +
        `<rect x="466" y="0" width="14" height="${FL}" fill="#2e2010"/>` +
        `<rect x="0" y="0" width="${W}" height="9" fill="#241a10"/>`;
      // очаг (слева): кладка, топка с огнём, свечение, поленница и свечи на полке
      s += `<rect x="24" y="80" width="100" height="${FL - 80}" fill="#332c24"/>`;
      for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) {
        const sx = 26 + c * 32 + (r % 2 ? 9 : 0), sy = 84 + r * 21;
        if (sx + 28 > 122) continue;
        s += `<rect x="${sx}" y="${sy}" width="28" height="18" rx="4" fill="${(r + c) % 2 ? '#4a4038' : '#443a30'}"/>`;
      }
      s += `<path d="M46,${FL} L46,134 Q74,116 102,134 L102,${FL} Z" fill="#120c06"/>`;
      s += '<ellipse cx="74" cy="162" rx="48" ry="36" fill="url(#tvFire)" opacity=".5"/>';
      s += '<path d="M74,168 Q63,152 70,138 Q72,147 76,150 Q73,135 80,126 Q83,139 86,146 Q89,137 87,130 Q95,145 90,158 Q85,168 74,168 Z" fill="#c85a18"/>' +
        '<path d="M74,166 Q67,154 72,145 Q74,152 77,154 Q76,143 80,137 Q83,148 85,152 Q87,146 86,141 Q91,152 87,160 Q82,166 74,166 Z" fill="#e88a28"/>' +
        '<path d="M75,164 Q72,156 75,150 Q77,155 79,157 Q79,149 81,146 Q85,155 81,161 Q79,164 75,164 Z" fill="#f8c048"/>';
      s += '<rect x="18" y="72" width="112" height="9" rx="2" fill="#4a3520"/>' +   // поленница-полка
        '<rect x="34" y="60" width="9" height="12" rx="2" fill="#6a4a28"/>' +        // кружка на полке
        '<path d="M43,63 q5,3 0,6" stroke="#6a4a28" stroke-width="2" fill="none"/>' +
        '<rect x="98" y="56" width="4" height="16" fill="#d8cba8"/>' +               // свеча
        '<path d="M100,56 q-3,-5 0,-8 q3,3 0,8" fill="#f8c048"/>' +
        '<ellipse cx="100" cy="54" rx="10" ry="9" fill="url(#tvLamp)" opacity=".8"/>';
      // бар (справа): полки с бутылками, стойка, бочка, вывеска с кружкой
      s += '<rect x="350" y="78" width="114" height="5" fill="#4a3520"/>' +
        '<rect x="350" y="108" width="114" height="5" fill="#4a3520"/>';
      const bot = [[358, '#3a5a28'], [370, '#6a4a18'], [382, '#4a2a18'], [394, '#3a5a28'], [418, '#6a4a18'], [430, '#4a2a18'], [442, '#3a5a28']];
      for (const bb of bot) {
        s += `<rect x="${bb[0]}" y="62" width="7" height="16" rx="2" fill="${bb[1]}"/><rect x="${bb[0] + 2.4}" y="56" width="2.6" height="7" fill="${bb[1]}"/>` +
          `<rect x="${bb[0]}" y="92" width="7" height="16" rx="2" fill="${bb[1]}"/><rect x="${bb[0] + 2.4}" y="86" width="2.6" height="7" fill="${bb[1]}"/>`;
      }
      s += '<rect x="342" y="126" width="126" height="8" rx="2" fill="#5a4228"/>' +
        `<rect x="346" y="134" width="118" height="${FL - 134}" fill="#3b2a15"/>`;
      for (let px = 358; px < 460; px += 17) s += `<rect x="${px}" y="136" width="1.6" height="${FL - 138}" fill="#2a1d0e"/>`;
      s += '<rect x="308" y="146" width="30" height="44" rx="9" fill="#4a3520"/>' +   // бочка
        '<rect x="308" y="154" width="30" height="3.4" fill="#241a0e"/>' +
        '<rect x="308" y="176" width="30" height="3.4" fill="#241a0e"/>' +
        '<ellipse cx="323" cy="148" rx="15" ry="4" fill="#5a4228"/>';
      s += '<rect x="384" y="9" width="2" height="16" fill="#1a1208"/>' +              // вывеска
        '<rect x="424" y="9" width="2" height="16" fill="#1a1208"/>' +
        '<rect x="374" y="25" width="62" height="30" rx="4" fill="#4a3520" stroke="#241a10" stroke-width="2"/>' +
        '<rect x="392" y="33" width="16" height="15" rx="2" fill="#e8c46a"/>' +
        '<path d="M408,36 q7,4 0,9" stroke="#e8c46a" stroke-width="2.6" fill="none"/>' +
        '<rect x="392" y="30" width="16" height="4" rx="2" fill="#f4ead0"/>';
      // подвесные фонари
      for (const lx of [150, 330]) {
        s += `<rect x="${lx - 1}" y="9" width="2" height="24" fill="#1a1208"/>` +
          `<ellipse cx="${lx}" cy="52" rx="26" ry="24" fill="url(#tvLamp)"/>` +
          `<rect x="${lx - 6}" y="33" width="12" height="4" rx="1.5" fill="#241a10"/>` +
          `<rect x="${lx - 5}" y="37" width="10" height="14" rx="2" fill="#2e2010"/>` +
          `<rect x="${lx - 3.4}" y="39" width="6.8" height="10" rx="1.4" fill="#f8c048" opacity=".9"/>` +
          `<rect x="${lx - 6}" y="51" width="12" height="3.4" rx="1.5" fill="#241a10"/>`;
      }
      // стулья и столы (центр): стол 1 — дальний, стол 2 — ближний (стулья со смещением глубины)
      const chair = (cx, dy) => '<g fill="#2e2010" transform="translate(0,' + (dy || 0) + ')">' +
        `<rect x="${cx - 2}" y="166" width="4" height="34" rx="1.6"/>` +
        `<rect x="${cx - 9}" y="186" width="18" height="4.4" rx="2"/>` +
        `<rect x="${cx - 8}" y="190" width="3.4" height="22" rx="1.4"/>` +
        `<rect x="${cx + 4.6}" y="190" width="3.4" height="22" rx="1.4"/>` +
        `<rect x="${cx - 9}" y="162" width="18" height="4" rx="2"/></g>`;
      const table = (cx, cy, rx) =>
        `<ellipse cx="${cx}" cy="${cy + 27}" rx="${rx + 6}" ry="6" fill="#000" opacity=".35"/>` +
        `<rect x="${cx - 3.4}" y="${cy}" width="6.8" height="24" fill="#3b2a15"/>` +
        `<rect x="${cx - 12}" y="${cy + 22}" width="24" height="4.4" rx="2" fill="#2e2010"/>` +
        `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.3}" fill="#5a4228"/>` +
        `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.3}" fill="none" stroke="#3b2a15" stroke-width="1.6"/>`;
      // стол 1 (дальний): два стула, две кружки и свеча
      s += chair(130, 0) + chair(242, 0);
      s += table(186, 196, 32);
      s += '<rect x="170" y="186" width="9" height="10" rx="2" fill="#7a5a30"/>' +
        '<path d="M179,189 q5,3 0,6" stroke="#7a5a30" stroke-width="2" fill="none"/>' +
        '<rect x="196" y="184" width="9" height="10" rx="2" fill="#7a5a30"/>' +
        '<path d="M205,187 q5,3 0,6" stroke="#7a5a30" stroke-width="2" fill="none"/>' +
        '<rect x="184" y="180" width="3.6" height="12" fill="#d8cba8"/>' +
        '<path d="M185.8,180 q-3,-5 0,-8 q3,3 0,8" fill="#f8c048"/>' +
        '<ellipse cx="185.8" cy="176" rx="9" ry="8" fill="url(#tvLamp)" opacity=".85"/>';
      // стол 2 (ближний): два стула, кружка и игральные кости
      s += chair(224, 16) + chair(340, 16);
      s += table(282, 212, 36);
      s += '<rect x="268" y="202" width="9" height="10" rx="2" fill="#7a5a30"/>' +
        '<path d="M277,205 q5,3 0,6" stroke="#7a5a30" stroke-width="2" fill="none"/>' +
        '<rect x="288" y="204" width="6" height="6" rx="1.2" fill="#e8dcc0" transform="rotate(14 291 207)"/>' +
        '<rect x="297" y="202" width="6" height="6" rx="1.2" fill="#e8dcc0" transform="rotate(-9 300 205)"/>';
      s += '</svg>';
      return s;
    },
  };
})();
if (typeof window !== 'undefined') window.Sprites = Sprites;
(function () {
'use strict';
const SpritesR1 = (function () {
  // ── хелперы 1:1 из js/sprites.js (:9-44) ──
  const sh = (rx = 32, cx = 50) =>
    `<ellipse cx="${cx}" cy="136" rx="${rx}" ry="5" fill="url(#ddShadow)"/>`;
  const limb = (d, w = 7, c = '#17110b') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const body = d => `<path d="${d}" fill="url(#ddBody)"/>`;
  const body2 = (d, f = '#1d150d') => `<path d="${d}" fill="${f}"/>`;
  const eye = (x, y, r = 2, c = '#ff4a2a') =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" filter="url(#ddGlow)"/>`;
  const blade = d =>
    `<path d="${d}" fill="#2c2317" stroke="#b08d4a" stroke-width="0.9" stroke-linejoin="round"/>`;
  const swordAt = (hx, hy, ang, len, w = 1.5) =>
    `<g transform="translate(${hx},${hy}) rotate(${ang})">` +
    `<path d="M${-w},0 L${-(w * 0.72)},${-(len - 5)} L0,${-len} L${w * 0.72},${-(len - 5)} L${w},0 Z" fill="#2c2317" stroke="#b08d4a" stroke-width=".9" stroke-linejoin="round"/>` +
    `<path d="M${-(w * 1.6 + 2)},0 L${w * 1.6 + 2},0" stroke="#8a6a30" stroke-width="2.2" stroke-linecap="round"/>` +
    `<rect x="${-(w * 0.8)}" y="0.8" width="${w * 1.6}" height="5.6" rx="1.1" fill="#3a2a14"/>` +
    `<circle cx="0" cy="7.4" r="1.5" fill="#8a6a30"/>` +
    `</g>`;
  const rim = (d, o = 0.5) =>
    `<path d="${d}" fill="none" stroke="#9a6a28" stroke-width="1.1" opacity="${o}" stroke-linecap="round"/>`;
  const claws = (x, y, c = '#c9b48a') =>
    `<path d="M${x},${y} l-3,5 M${x + 3},${y} l0,6 M${x + 6},${y} l3,5" stroke="${c}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  const fold = (d, o = 0.5, w = 1) =>
    `<path d="${d}" fill="none" stroke="#000" stroke-width="${w}" opacity="${o}" stroke-linecap="round"/>`;
  const stitch = (d, c = 'rgba(154,106,40,.45)') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width=".8" stroke-dasharray="2.4 2.2"/>`;
  const rivet = (x, y, c = '#8a6a30') => `<circle cx="${x}" cy="${y}" r=".9" fill="${c}" opacity=".9"/>`;
  const buckle = (x, y, w = 5.4, h = 4.2, c = '#8a6a30') =>
    `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="1" fill="rgba(10,7,4,.6)" stroke="${c}" stroke-width="1"/>`;
  const hair = (d, w = 2.6, c = '#241a10') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

  const SH = '#0a0705', LT = '#4a3418';
  const BONE = '#2a2114', BONE_L = '#3a2f1c', BONE_D = '#171009', SOCK = '#0a0704';

  // ── ПАУКИ (раунд 3, с нуля): палитры 1:1 из sprites.js :50-57; новая геометрия ──
  // Контракт вложенности сохранён дословно: dd-tail 40,66 17.2 -8.1 (брюхо) ·
  // dd-head 40,78 15.6 -5.4 (ноги+лицо) · dd-legs 40,80 9.4 -3.1 (внутри head) ·
  // dd-arm-r 46,77 13.7 -6.3 / dd-arm-l 34,77 14.2 -2.6 (верхние пары ног-тапы).
  // Отличие от оригинала: сегментированное брюхо с дорсальным узором, 8 глаз (2 ряда),
  // членистые ноги с колен-суставом и стопами, хелицеры-клыки, педипальпы, шёрсть.
  const SPIDER_PALS = {
    brown: { abd: '#3b2b19', ceph: '#46331e', spot: '#4a3a1c', spec: '#0a0704', gloss: '#f4efe6', eye: '#ffd05a', fang: '#c9b48a', legN: '#c9d2d8', legF: '#9aa4ab' },
    venom: { abd: '#20361a', ceph: '#28421f', spot: '#3d5a24', spec: '#05110a', gloss: '#eefae6', eye: '#a4ff4f', fang: '#d8e6b8', legN: '#cfe0c8', legF: '#8fae86' },
    toxic: { abd: '#2b1a38', ceph: '#362246', spot: '#492b5d', spec: '#110517', gloss: '#f6eefa', eye: '#d9a2ff', fang: '#e0c8ea', legN: '#d8cde4', legF: '#a294b4' },
    silver: { abd: '#98a2ab', ceph: '#848e97', spot: '#66707a', spec: '#39424a', gloss: '#ffffff', eye: '#ffd05a', fang: '#eef3f6', legN: '#e6ecf0', legF: '#aab4bc' }
  };
  // членистая нога: тёмный под-слой (глубина) + основной контур + колено-сустав + стопа
  const spiderLeg = (x1, y1, x2, y2, x3, y3, col, P) =>
    `<path d="M${x1},${y1} L${x2},${y2} L${x3},${y3}" fill="none" stroke="${P.spec}" stroke-width="2.5" opacity=".3" stroke-linecap="round" stroke-linejoin="miter"/>` +
    `<path d="M${x1},${y1} L${x2},${y2} L${x3},${y3}" fill="none" stroke="${col}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="miter"/>` +
    `<circle cx="${x2}" cy="${y2}" r="1.05" fill="${P.spec}"/>` +
    `<circle cx="${x3}" cy="${y3}" r=".7" fill="${col}"/>`;

  const spiderBody = (P) => sh(34, 40) +
    // ── БРЮШО (dd-tail, пивот 40,66 = талия): сегментированный овал ──
    '<g class="dd-tail" style="transform-origin:40px 66px;animation-duration:17.2s;animation-delay:-8.1s">' +
    `<path d="M25,49 Q24,30 40,29 Q56,30 55,49 Q55,68 40,70 Q25,68 25,49 Z" fill="${P.abd}"/>` +
    // сегментные пластины-фигуры (горизонтальные дуги)
    `<path d="M27,40 Q40,36 53,40 Q40,43.4 27,40 Z" fill="${P.spot}" opacity=".35"/>` +
    `<path d="M26,49 Q40,45 54,49 Q40,52.4 26,49 Z" fill="${P.spot}" opacity=".3"/>` +
    `<path d="M27,58 Q40,55 53,58 Q40,61.4 27,58 Z" fill="${P.spot}" opacity=".28"/>` +
    // дорсальный узор склепа: ромб-«песочные часы»
    `<path d="M40,35 L45.4,45 L40,57 L34.6,45 Z" fill="${P.spec}" opacity=".5"/>` +
    `<path d="M40,40 L42.6,45 L40,51.5 L37.4,45 Z" fill="${P.spot}" opacity=".4"/>` +
    // боковые вкрапления
    `<ellipse cx="31" cy="46" rx="2" ry="1.3" fill="${P.spec}" opacity=".5" transform="rotate(-15 31 46)"/>` +
    `<ellipse cx="49" cy="52" rx="2" ry="1.3" fill="${P.spec}" opacity=".45" transform="rotate(15 49 52)"/>` +
    // глянец-блики
    `<path d="M31,36 Q36,31 44,31.5" stroke="${P.gloss}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".4"/>` +
    `<path d="M28.5,44 Q30,37.5 35,34.5" stroke="${P.gloss}" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".28"/>` +
    // шёрст по краю брюха
    `<path d="M26,42 l-3,-1.5 M25.5,50 l-3.4,0 M27,58 l-3,1.6 M54,42 l3,-1.5 M54.5,50 l3.4,0 M53,58 l3,1.6" stroke="${P.legF}" stroke-width=".8" opacity=".5" fill="none"/>` +
    rim('M25,49 Q24,30 40,29', .55) +
    '</g>' +
    // ── ГОЛОВОГРУДЬ (статичная): клин-карапас с килями и средним швом ──
    body2('M31,72 Q31,65 40,65 Q49,65 49,72 L46,86 L43,91 L40,87.5 L37,91 L34,86 Z', P.ceph) +
    `<path d="M40,66 L40,86" stroke="${P.spec}" stroke-width=".9" opacity=".5"/>` +
    `<path d="M34,70 Q40,67 46,70" stroke="${P.spot}" stroke-width="1" fill="none" opacity=".5"/>` +
    rim('M31,72 Q31,65 40,65', .6) +
    // ── dd-head (пивот 40,78): ноги + лицо ──
    '<g class="dd-head" style="transform-origin:40px 78px;animation-duration:15.6s;animation-delay:-5.4s">' +
    '<g class="dd-legs" style="transform-origin:40px 80px;animation-duration:9.4s;animation-delay:-3.1s">' +
    // ПРАВАЯ сторона (дальняя, темнее): 2 верхних в dd-arm-r (тап), 2 нижних в dd-legs
    '<g class="dd-arm-r" style="transform-origin:46px 77px;animation-duration:13.7s;animation-delay:-6.3s">' +
    spiderLeg(45, 77, 57, 56, 53, 35, P.legF, P) +
    spiderLeg(46.5, 81, 65, 78, 75, 88, P.legF, P) +
    '</g>' +
    spiderLeg(45, 84, 60, 96, 66, 118, P.legF, P) +
    spiderLeg(43, 87, 51, 106, 49, 132, P.legF, P) +
    // ЛЕВАЯ сторона (ближняя, светлее): 2 верхних в dd-arm-l (тап), 2 нижних в dd-legs
    '<g class="dd-arm-l" style="transform-origin:34px 77px;animation-duration:14.2s;animation-delay:-2.6s">' +
    spiderLeg(35, 77, 23, 56, 27, 35, P.legN, P) +
    spiderLeg(33.5, 81, 15, 78, 5, 88, P.legN, P) +
    '</g>' +
    spiderLeg(35, 84, 20, 96, 14, 118, P.legN, P) +
    spiderLeg(37, 87, 29, 106, 31, 132, P.legN, P) +
    '</g>' +
    // ЛИЦО: 8 глаз (передний + задний ряды) НА головогруди
    eye(37, 71.6, 1.2, P.eye) + eye(43, 71.6, 1.2, P.eye) +
    eye(34.6, 73.8, .85, P.eye) + eye(45.4, 73.8, .85, P.eye) +
    eye(38.2, 75.2, .7, P.eye) + eye(41.8, 75.2, .7, P.eye) +
    eye(36, 76.6, .6, P.eye) + eye(44, 76.6, .6, P.eye) +
    // хелицеры-клыки: светлые кончики + тёмное основание
    `<path d="M37.5,87 L36,94.5" stroke="${P.fang}" stroke-width="1.3" fill="none" stroke-linecap="round"/>` +
    `<path d="M42.5,87 L44,94.5" stroke="${P.fang}" stroke-width="1.3" fill="none" stroke-linecap="round"/>` +
    `<path d="M38.7,88 L38.1,92 M41.3,88 L41.9,92" stroke="${P.spec}" stroke-width=".8" fill="none"/>` +
    // педипальпы (щупики у лица)
    `<path d="M34,80 L29,84.5 L30.5,89.5" stroke="${P.legF}" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
    `<path d="M46,80 L51,84.5 L49.5,89.5" stroke="${P.legF}" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
    '</g>';

  const ART = {
    // ══ КРЫСА: плющеная горбатая туша, мохнатый хвост-кольца, 4 лапы, два уха, красный глаз, усики, резцы ══
    rat: () => sh(30, 48) +
      // хвост: толстый у основания, кольца, закручивается вверх (dd-tail 24,116)
      '<g class="dd-tail" style="transform-origin:24px 116px;animation-duration:10.2s;animation-delay:-2.7s">' +
      `<path d="M27,117 Q13,115 8,103 Q5,90 14,85 Q19,83 22,87" fill="none" stroke="#241a10" stroke-width="3.6" stroke-linecap="round"/>` +
      `<path d="M12,109 l3.4,-2.6 M8.6,100 l4,-1 M9,91 l4.2,0 M13,85.6 l3.6,1.8" stroke="#0e0a06" stroke-width="1.2" fill="none" opacity=".85"/>` +
      `<path d="M14,85 Q18,82.6 21.4,86" stroke="#3a2c18" stroke-width="1.5" fill="none" stroke-linecap="round"/>` +
      '</g>' +
      // задняя нога: бедро-plate + ступня с когтями (перекрыта тушей, не «висит»)
      body2('M30,109 Q26,119 31,127 Q38,130 43,124 Q45,115 39,109 Z', '#1a120a') +
      limb('M35,125 L32,131 L35,135', 4.8) + claws(31, 133) +
      // корпус: плющеная горбатая туша — живот низко у земли
      body2('M25,120 Q20,101 36,92 Q51,85 65,90 Q77,94 79,107 Q79,118 70,123 Q53,129 36,127 Q26,126 25,120 Z', '#1a120a') +
      // верхняя подсветка горба + тень живота + складка бедра
      body2('M29,114 Q26,99 40,92.6 Q33,98 32,108 Q32,117 38,122 Q30,119 29,114 Z', '#2a1c10') +
      body2('M40,125 Q55,128 70,122 Q59,127 45,126.4 Q41,126 40,125 Z', SH) +
      fold('M35,111 Q41,117 48,116', .5) +
      // шерсть-пряди на горбе
      `<path d="M41,92.6 l2.4,-4 M49,89.6 l2.4,-4 M57,90 l2.4,-3.6 M64,92 l2.2,-3.4" stroke="#2a1c10" stroke-width="1.3" fill="none" stroke-linecap="round"/>` +
      // передние лапы: дальняя в тени + ближняя с когтями
      limb('M58,117 L59,131', 3.8, '#150f08') +
      limb('M66,112 L69,124 L67,134', 4.8) + claws(63, 132) +
      // голова: конусное рыло, два уха с внутренностью, глаз, нос, челюсть, вибриссы, резцы
      body2('M65,99 Q74,90 87,94 Q95,98 92,106 Q86,112 76,113 Q66,112 64,105 Z', '#1a120a') +
      body2('M69,94 Q62,83 70,79 Q77,81 75,92 Z', '#1a120a') +
      body2('M70,91 Q66,85 71,82.6 Q74,85.6 72.4,90.6 Z', '#150f08') +
      body2('M78,92 Q77,83 84,83 Q87,88 82,94 Z', '#150f08') +
      eye(85, 100, 1.6, '#ff4a2a') +
      `<circle cx="92" cy="103.6" r="1.2" fill="#3a2a18"/>` +
      `<path d="M76,113 Q84,113 90,108" stroke="#0e0a06" stroke-width="1.2" fill="none"/>` +
      `<path d="M90,105 Q96,104 99,102 M90,107.4 Q96,108.4 99,110.4 M89,109.4 Q94,112 95,114" stroke="#6a5a40" stroke-width=".7" fill="none" opacity=".7"/>` +
      `<path d="M86,110.6 l0.8,3.4 M88.8,110.2 l0.8,3.4" stroke="#d8cba8" stroke-width="1.1" fill="none"/>` +
      rim('M36,92 Q51,85 65,90', .5) + rim('M65,99 Q74,90 87,94', .45),

    // ══ БАНДИТ: капюшон-пик, шарф, стёганый жупан, ятаган + круглый щит ══
    bandit: () => sh(30) +
      limb('M44,94 L42,116 L40,133', 7) + limb('M56,94 L58,116 L60,133', 7) +
      body2('M34.6,128 L46,128 L46,136 L33.6,136 Z') + body2('M54,128 L65.4,128 L66.4,136 L54,136 Z') +
      `<path d="M36.6,122 L45,119 M55,119 L63.4,122" stroke="#0d0906" stroke-width="1.4" fill="none"/>` +
      // жупан: стёганка + пластины + перевязь с сумкой
      body('M37,58 Q50,52 63,58 L65,80 Q63,96 50,98 Q37,96 35,80 Z') +
      body2('M37,60 Q35,70 35,80 Q36.6,90 42,96 Q37.4,89 37.4,80 Q37.4,70 39.4,61 Z', SH) +
      body2('M62,59 Q64,69 64,80 Q62.6,90 57,96 Q61,89 61,80 Q61,70 59,60 Z', LT) +
      `<path d="M40,64 Q50,68 60,64 M41,72 Q50,76 59,72" stroke="#0d0906" stroke-width="1" fill="none" opacity=".6"/>` +
      `<path d="M59,56 L41,88" stroke="#33240f" stroke-width="3" fill="none"/>` +
      stitch('M57.6,57.6 L42.4,86.4') +
      `<rect x="44" y="68" width="5.4" height="6.4" rx="1.5" fill="#241a10" stroke="#3a2a14" stroke-width=".9" transform="rotate(-30 46.7 71.2)"/>` +
      `<rect x="36" y="86" width="28" height="5" rx="2.2" fill="#33240f"/>` +
      buckle(50, 88.5, 5.4, 4.2) +
      // капюшон: острый пик + плечи-накидка + шарф на лице
      body2('M36,58 Q35,48 39,42 L61,42 Q65,48 64,58 L58,53 L42,53 Z', '#191208') +
      body2('M38,40 Q38,20 50,17 Q62,20 62,40 Q56,33 50,33 Q44,33 38,40 Z', '#191208') +
      body2('M46,20 Q50,14 54,20 Q50,17.6 46,20 Z', '#241a10') +
      body2('M42,36 Q50,30 58,36 L58,44 Q50,39 42,44 Z', '#0f0a06') +
      eye(46.6, 38, 1.2, '#ffb066') + eye(53.4, 38, 1.2, '#ffb066') +
      body2('M43,44 Q50,49 57,44 L58,50 Q50,55 42,50 Z', '#33240f') +
      `<path d="M44,46.6 Q50,50 56,46.6" stroke="#0d0906" stroke-width="1" fill="none"/>` +
      fold('M41,24 Q39,31 41,38 M59,24 Q61,31 59,38', .45) +
      // правая рука — ятаган (контракт)
      '<g class="dd-arm-r" style="transform-origin:62px 62px;animation-duration:13.6s;animation-delay:-3.9s">' +
      limb('M62,62 L72,56 L76,50', 5.5) +
      `<circle cx="76.4" cy="49.4" r="2.2" fill="#241a10"/>` +
      `<g transform="translate(76,49) rotate(35)">` +
      `<path d="M-.9,-.6 Q-2.4,-8 2,-15 Q.4,-8 .9,-.6 Z" fill="#2c2317" stroke="#b08d4a" stroke-width=".85" stroke-linejoin="round"/>` +
      `<path d="M.3,-7 Q.5,-4 .7,-.9" fill="none" stroke="#d8b45a" stroke-width=".6" opacity=".55"/>` +
      `<path d="M-3,-1 Q0,-2.8 3,-1 Q0,-1.8 -3,-1 Z" fill="#8a6a30"/>` +
      `<circle cx="-3" cy="-1.3" r=".8" fill="#b08d4a"/><circle cx="3" cy="-1.3" r=".8" fill="#b08d4a"/>` +
      `<rect x="-1" y="-.6" width="2" height="4.4" rx=".9" fill="#3a2a14"/>` +
      `<circle cx="0" cy="4.6" r="1.2" fill="#8a6a30"/><circle cx="0" cy="4.6" r=".5" fill="#d8b45a"/>` +
      `</g></g>` +
      // левая рука — круглый щит с боссом (контракт)
      '<g class="dd-arm-l" style="transform-origin:38px 62px;animation-duration:16.3s;animation-delay:-7.8s">' +
      limb('M38,62 L30,70', 5.5) +
      `<circle cx="26" cy="74" r="10.4" fill="#241a10" stroke="#5a4322" stroke-width="1.4"/>` +
      body2('M17,70 Q20,64 26,63.6 Q21,66.6 19.4,72 Z', SH) +
      body2('M30,64.6 Q34.6,67.6 35.6,74 Q33.6,68.6 28.6,65.6 Z', LT) +
      `<circle cx="26" cy="74" r="3.4" fill="#2c2214" stroke="#8a6a30" stroke-width="1.1"/>` +
      `<circle cx="26" cy="74" r="1.1" fill="#8a6a30"/>` +
      rivet(20, 70) + rivet(32, 70) + rivet(26, 82) + rivet(20, 78) + rivet(32, 78) +
      '</g>' +
      rim('M63,58 L65,80', .5) + rim('M50,52 Q57,54 61,58', .35),

    // ══ СКЕЛЕТ: череп с челюстью, клетка рёбер, таз-фигура, ржавый меч ══
    skeleton: () => sh(28) +
      // ноги: bones-стопы + колени-суставы
      limb('M45,96 L43,116 L41,133', 5.5, BONE) + limb('M55,96 L57,116 L59,133', 5.5, BONE) +
      `<circle cx="43.6" cy="116" r="2" fill="${BONE_L}"/><circle cx="56.4" cy="116" r="2" fill="${BONE_L}"/>` +
      body2('M36,132 L45,132 L45,136 L35,136 Z', BONE_D) + body2('M55,132 L64,132 L65,136 L55,136 Z', BONE_D) +
      // таз: крылья-фигуры
      body2('M40,92 Q50,88 60,92 L58,100 Q54,97 50,97 Q46,97 42,100 Z', BONE) +
      body2('M42,93.6 Q46,91.6 49,92 L48,97 Q45,97.6 43,99 Z', BONE_L) +
      `<circle cx="45" cy="99" r="1.6" fill="${SOCK}"/><circle cx="55" cy="99" r="1.6" fill="${SOCK}"/>` +
      // позвоночник: тело-стопка
      `<path d="M48.6,64 h2.8 v26 h-2.8 Z" fill="${BONE_D}"/>` +
      `<path d="M47.4,66 h5.2 v1.6 h-5.2 Z M47.4,71 h5.2 v1.6 h-5.2 Z M47.4,76 h5.2 v1.6 h-5.2 Z M47.4,81 h5.2 v1.6 h-5.2 Z M47.4,86 h5.2 v1.6 h-5.2 Z" fill="${BONE}"/>` +
      // рёбра: четыре пары дуг-фигур + грудина
      body2('M48,66 Q40,68 38,74 L40,75.4 Q42,70 48.6,68.4 Z', BONE) +
      body2('M52,66 Q60,68 62,74 L60,75.4 Q58,70 51.4,68.4 Z', BONE) +
      body2('M48,72 Q41,74 39.4,80 L41.4,81 Q43,76 48.6,74.4 Z', BONE) +
      body2('M52,72 Q59,74 60.6,80 L58.6,81 Q57,76 51.4,74.4 Z', BONE) +
      body2('M48,78 Q42,80 41,85.4 L43,86.4 Q44.6,82 48.6,80.4 Z', BONE_D) +
      body2('M52,78 Q58,80 59,85.4 L57,86.4 Q55.4,82 51.4,80.4 Z', BONE_D) +
      body2('M48.8,65 L51.2,65 L51,88 L49,88 Z', BONE_L) +
      // ключицы
      `<path d="M42,62 Q46,60 49,61.4 M58,62 Q54,60 51,61.4" stroke="${BONE}" stroke-width="2" fill="none"/>` +
      // череп: краниум-фигура + скулные дуги + челюсть на шарнирах
      body2('M41,40 Q40,28 50,26 Q60,28 59,40 L57,44 Q50,41 43,44 Z', BONE) +
      body2('M54,28.6 Q59,31 59,40 L57,44 Q55,42.6 53,42 Q57,36 55.4,30 Z', BONE_L) +
      body2('M41.6,36 Q40.8,30 45,27.4 Q42.4,31 42.8,36.6 Z', BONE_D) +
      `<ellipse cx="45.6" cy="36.4" rx="2.4" ry="2.8" fill="${SOCK}"/>` +
      `<ellipse cx="54.4" cy="36.4" rx="2.4" ry="2.8" fill="${SOCK}"/>` +
      eye(45.6, 36.4, 1, '#9fd0ff') + eye(54.4, 36.4, 1, '#9fd0ff') +
      body2('M49.2,39.4 L50.8,39.4 L50,42.6 Z', SOCK) +
      body2('M44.6,44.4 Q50,47 55.4,44.4 L54.6,48.4 Q50,50.6 45.4,48.4 Z', BONE_D) +
      `<path d="M46.4,45.6 v2 M48.4,46.4 v2 M50.4,46.6 v2 M52.4,46.2 v2 M54,45.4 v2" stroke="${BONE}" stroke-width="1.1"/>` +
      `<circle cx="44.8" cy="44.6" r="1.1" fill="${BONE_L}"/><circle cx="55.2" cy="44.6" r="1.1" fill="${BONE_L}"/>` +
      // левая рука — опущена, костяная кисть (контракт)
      '<g class="dd-arm-l" style="transform-origin:41px 60px;animation-duration:14.3s;animation-delay:-6.9s">' +
      limb('M41,62 L34,74 L32,86', 4, BONE) +
      `<circle cx="31.6" cy="87" r="1.8" fill="${BONE}"/>` +
      `<path d="M30,88.6 l-1.6,3.4 M31.6,89 l-.4,3.8 M33.2,88.6 l1,3.4" stroke="${BONE}" stroke-width="1.3" fill="none" stroke-linecap="round"/>` +
      '</g>' +
      // правая рука — ржавый меч (контракт)
      '<g class="dd-arm-r" style="transform-origin:59px 60px;animation-duration:12.2s;animation-delay:-2.7s">' +
      limb('M59,62 L66,70 L70,64', 4, BONE) +
      `<circle cx="70.4" cy="63.4" r="1.8" fill="${BONE}"/>` +
      swordAt(71, 62, 38, 22, 1.3) +
      `<circle cx="66" cy="52" r="1.1" fill="#5a3a1a" opacity=".6"/><circle cx="73" cy="46" r=".9" fill="#5a3a1a" opacity=".5"/>` +
      '</g>' +
      rim('M59,28 Q60,34 59.4,40', .35),

    // ══ ЗОМБИ (раунд 4b): ОБЕ руки вперёд как в оригинале; светлые пластины + rim + холодная кромка = читаемость на тёмном ══
    zombie: () => sh(30) +
      // ноги: левая опирается стопой, правая волочится (стопа тянется назад)
      limb('M45,96 L43,116 L42,133', 7, '#241a10') +
      body2('M38,131 L47,131 L47,136 L37,136 Z', '#241a10') +
      limb('M55,96 L59,114 L66,128', 7, '#241a10') +
      body2('M64,126 L71,124 L72,131 L66,133 Z', '#241a10') +
      // торс: СВЕТЛЕЕ фона, рваный подол-зигзаг
      body2('M35,56 Q50,47 65,56 L67,80 Q66,90 60,95 L56,88 L52,97 L48,89 L44,96 L40,89 Q34,90 33,80 Z', '#2b1e12') +
      // тональные пластины: тень слева-снизу, свет справа-сверху, плечо
      body2('M35,58 Q33,70 34,80 Q36,88 41,93 Q36.6,87 36.6,78 Q36.6,67 38.6,58 Z', '#170f08') +
      body2('M64,57 Q66,68 66,79 Q64.6,88 59,93 Q63,86 63,78 Q63,68 61,58 Z', '#3a2a16') +
      body2('M44,53 Q50,49 58,52 Q51,51 46,54 Z', '#46331c') +
      // разрыв рубахи на груди: тёмное окно + рёберные figure
      body2('M46,66 Q51,63 55,67 L54,76 Q50,79 46,75 Z', '#0d0906') +
      '<path d="M47,68.6 L54,67.4 M47,72 L54,71 M47.6,75 L53.4,74.4" stroke="#4a3a22" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
      // пятна гнили (фигуры) + складки-перегибы
      '<circle cx="40" cy="62" r="2" fill="#39422a" opacity=".55"/><circle cx="59" cy="84" r="1.6" fill="#39422a" opacity=".5"/><circle cx="52" cy="58" r="1.3" fill="#39422a" opacity=".45"/>' +
      fold('M40,84 Q46,88 52,86', .5) + fold('M56,60 Q60,64 62,70', .45) +
      // рваный ворот + лохмотья-языки на подоле
      '<path d="M44,55 L42,60 M50,53 L50,59 M56,55 L58,60" stroke="#170f08" stroke-width="1.6" fill="none"/>' +
      '<path d="M38,95 L36,102 L40,97 M52,97 L52,104 M60,94 L63,101" stroke="#241a10" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      // голова: светлее, свисает набок, пустые глазницы, разинутая челюсть, клочья волос
      '<g transform="rotate(14 54 40)">' +
      body2('M45,40 Q44,31 52,29.6 Q60,30.6 61,38 Q61,45 54,47.6 Q46,46.6 45,40 Z', '#2b1e12') +
      '<ellipse cx="50.4" cy="39.4" rx="2.1" ry="2.4" fill="#0a0704"/>' +
      '<ellipse cx="57.6" cy="38.6" rx="2.1" ry="2.4" fill="#0a0704"/>' +
      eye(50.4, 39.4, 1, '#8fd06a') + eye(57.6, 38.6, 1, '#8fd06a') +
      body2('M49,44.6 Q54,47 58.6,43.6 L57.6,50.6 Q53,53.4 49.6,49.6 Z', '#170f08') +
      '<path d="M50.6,46.4 v2 M53,47.4 v2 M55.4,46.8 v2" stroke="#4a3a22" stroke-width="1" fill="none"/>' +
      '<path d="M46,33 Q44,29 46.6,27 M52,30 Q52,26 55,25.6 M59,32 Q62,29 61,26.6" stroke="#170f08" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '</g>' +
      // ОБЕ руки вытянуты ВПЕРЁД (как в оригинале): левая выше, правая ниже-скрест; контракты dd-arm-l/r
      '<g class="dd-arm-l" style="transform-origin:40px 64px;animation-duration:17.7s;animation-delay:-4.5s">' +
      limb('M40,64 L28,68 L18,64', 5.6, '#2b1e12') +
      '<path d="M40,63 L28,67 L19,63" stroke="#46331c" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".7"/>' +
      '<path d="M18,64 l-4.6,-1.8 M18,64 l-5,1 M18,64 l-3.4,3.8" stroke="#3a2f1c" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:60px 64px;animation-duration:16.3s;animation-delay:-9.3s">' +
      limb('M60,64 L46,74 L34,70', 5.6, '#2b1e12') +
      '<path d="M59,65 L46,75 L35,71" stroke="#46331c" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".6"/>' +
      '<path d="M34,70 l-4.6,-1.8 M34,70 l-4.8,1.2 M34,70 l-3.2,3.8" stroke="#3a2f1c" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
      '</g>' +
      // читаемость на тёмном: тёплый rim справа-сверху + холодная лунная кромка слева
      rim('M64,56 Q66,68 66,79', .6) + rim('M45,55 Q50,49 58,52', .5) +
      '<path d="M35,58 Q33,70 34,80 Q36,88 41,93" stroke="#5a6a72" stroke-width="1" fill="none" opacity=".3"/>' +
      '<path d="M19,63 L28,67 M35,71 L46,75" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".28"/>',

    // ══ ГОБЛИН: крупная голова, рваные уши, веснушки-бородавки, ятаган + баклер ══
    goblin: () => sh(26) +
      // digitigrade ноги + трёхпалые стопы
      limb('M44,96 L40,110 L44,122 L42,133', 5.5, '#1a140c') + limb('M56,96 L60,110 L56,122 L58,133', 5.5, '#1a140c') +
      `<path d="M38,133 L46,133 M54,133 L62,133" stroke="#1a140c" stroke-width="3.4" stroke-linecap="round"/>` +
      `<path d="M39.4,131.6 v-2.4 M42,131.6 v-2.6 M44.6,131.6 v-2.4 M55.4,131.6 v-2.4 M58,131.6 v-2.6 M60.6,131.6 v-2.4" stroke="#0e0a06" stroke-width="1" fill="none"/>` +
      // торс: худой, рваная набедренная повязка + пояс
      body('M40,64 Q50,58 60,64 L62,84 Q60,98 50,100 Q40,98 38,84 Z') +
      body2('M40,66 Q38,74 38,84 Q40,93 45,98 Q40.4,92 40.4,82 Q40.4,72 42.4,66 Z', SH) +
      body2('M59,65 Q61,73 61,83 Q59.6,92 55,97 Q59,91 59,82 Q59,72 57,66 Z', LT) +
      `<path d="M42,70 Q50,74 58,70" stroke="#0d0906" stroke-width="1.1" fill="none" opacity=".7"/>` +
      body2('M42,88 L58,88 L60,102 Q50,106 40,102 Z', '#241a0e') +
      `<path d="M44,90 L43,101 M50,90 L50,103 M56,90 L57,101" stroke="#0e0a06" stroke-width="1" fill="none" opacity=".7"/>` +
      `<rect x="40" y="84" width="20" height="4" rx="2" fill="#33240f"/>` +
      buckle(50, 86, 4.4, 3.4) +
      // голова: крупная, клиновидное рыло, рваные уши-плавники, рожки-бугорки
      `<circle cx="50" cy="44" r="11" fill="#1a140c"/>` +
      body2('M42,38 Q39,44 41,50 Q40,44 43.4,39 Z', SH) +
      body2('M56,37 Q60,42 59.4,49 Q58,42 54.6,38 Z', LT) +
      body2('M39,42 L28,34 L32,44 L28,48 Z', '#1a140c') +
      body2('M61,42 L72,34 L68,44 L72,48 Z', '#241a10') +
      `<path d="M31.4,42 L38,43 M68.6,42 L62,43" stroke="#0e0a06" stroke-width="1" fill="none"/>` +
      body2('M45,33.6 L46.6,30 L48,33.4 Z M52,33.4 L53.4,30 L55,33.6 Z', '#241a10') +
      body2('M44,48 Q50,52 56,48 L55,53 Q50,55.6 45,53 Z', '#171009') +
      `<path d="M46,49.6 l-1,3 M54,49.6 l1,3" stroke="#d8cba8" stroke-width="1.6" stroke-linecap="round"/>` +
      eye(45.6, 42.6, 1.4, '#ffd05a') + eye(54.4, 42.6, 1.4, '#ffd05a') +
      body2('M49,45.6 L51,45.6 L50,47.6 Z', SOCK) +
      `<circle cx="42.6" cy="46.6" r=".7" fill="#241a10"/><circle cx="57.4" cy="46.6" r=".7" fill="#241a10"/>` +
      // правая рука — ятаган (контракт)
      '<g class="dd-arm-r" style="transform-origin:60px 68px;animation-duration:12.9s;animation-delay:-6.0s">' +
      limb('M60,68 L70,62 L74,56', 4.5) +
      `<circle cx="74.4" cy="55.4" r="2" fill="#1a140c"/>` +
      `<g transform="translate(74,55) rotate(38)">` +
      `<path d="M-.8,-.5 Q-2,-7 1.8,-13 Q.4,-7 .8,-.5 Z" fill="#2c2317" stroke="#b08d4a" stroke-width=".8"/>` +
      `<path d="M-2.6,-.8 Q0,-2.4 2.6,-.8 Q0,-1.6 -2.6,-.8 Z" fill="#8a6a30"/>` +
      `<rect x="-.9" y="-.5" width="1.8" height="4" rx=".8" fill="#3a2a14"/>` +
      `<circle cx="0" cy="4.2" r="1.1" fill="#8a6a30"/>` +
      `</g></g>` +
      // левая рука — баклер r7 (контракт)
      '<g class="dd-arm-l" style="transform-origin:40px 68px;animation-duration:15.6s;animation-delay:-2.1s">' +
      limb('M40,68 L32,76', 4.5) +
      `<circle cx="28" cy="80" r="7.4" fill="#241a10" stroke="#5a4322" stroke-width="1.2"/>` +
      `<circle cx="28" cy="80" r="2.4" fill="#2c2214" stroke="#8a6a30" stroke-width=".9"/>` +
      rivet(24, 76.6) + rivet(32, 76.6) + rivet(28, 85) +
      '</g>' +
      rim('M59,65 Q61,73 61,83', .45) + rim('M45,34.6 Q50,32.6 55,34.6', .3),

    // ══ ОРК: масивный торс, наплечник-шкура, клыки-бивни, секира с зарубками ══
    orc: () => sh(40) +
      limb('M42,98 L40,118 L38,134', 9) + limb('M58,98 L60,118 L62,134', 9) +
      `<path d="M32,134 L44,134 M56,134 L68,134" stroke="#17110b" stroke-width="4.4" stroke-linecap="round"/>` +
      // торс: клин-клин + грудинная перетяжка + пояс с сумкой
      body('M32,56 Q50,46 68,56 L72,80 Q70,98 50,102 Q30,98 28,80 Z') +
      body2('M32,58 Q29,70 29,80 Q31,92 38,99 Q32,90 32,78 Q32,66 35,59 Z', SH) +
      body2('M66,57 Q70,68 71,79 Q69,91 62,98 Q67,90 68,79 Q68,67 64,58 Z', LT) +
      body2('M38,62 Q50,68 62,62 Q60,72 50,74 Q40,72 38,62 Z', SH) +
      `<path d="M36,64 Q50,71 64,64" stroke="#33240f" stroke-width="3.4" fill="none"/>` +
      stitch('M37.4,65.6 Q50,72 62.6,65.6') +
      rivet(40, 66) + rivet(60, 66) +
      `<rect x="34" y="88" width="32" height="6" rx="3" fill="#3a2a14"/>` +
      buckle(50, 91, 6, 5) +
      `<rect x="62" y="92" width="9" height="9" rx="2" fill="#2c2012" stroke="#3a2c14" stroke-width="1"/>` +
      // наплечник-шкура: пластина + ремень + строчка + заклёпки
      body2('M28,58 Q34,47 47,51 L45,64 Q34,67 28,62 Z', '#2c2012') +
      body2('M30,59 Q36,51 45,52.6 Q37,54 32.6,60 Z', '#3a2c14') +
      `<path d="M30,61 L44,56.6" stroke="#4a3a1c" stroke-width="2.2"/>` +
      stitch('M31,63 L43,58.6') +
      rivet(32, 59.6) + rivet(43, 55.6) +
      // голова: низкая челюсть с бивнями, надбровный гребень, маленькие уши
      `<circle cx="50" cy="34" r="11" fill="#1d150d"/>` +
      body2('M42,28 Q50,25 58,28 Q50,29.6 42,30.6 Z', SH) +
      `<path d="M39,32 L34,30 L39,36 Z M61,32 L66,30 L61,36 Z" fill="#1d150d"/>` +
      body2('M42,38 Q50,44 58,38 Q56,46 50,47 Q44,46 42,38 Z', '#171009') +
      `<path d="M44.6,40.6 L43.4,35.6 M55.4,40.6 L56.6,35.6" stroke="#d8cba8" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M46,42.6 Q50,44.6 54,42.6" stroke="#0a0704" stroke-width="1.4" fill="none"/>` +
      eye(45.6, 33.6, 1.4, '#ff6a3a') + eye(54.4, 33.6, 1.4, '#ff6a3a') +
      body2('M43.6,30.6 L48.6,29.6 L48.4,31.4 L43.8,32.2 Z', SH) +
      body2('M56.4,30.6 L51.4,29.6 L51.6,31.4 L56.2,32.2 Z', SH) +
      // правая рука — секира: древко с обмоткой, зарубленная голова, навершие (контракт)
      '<g class="dd-arm-r" style="transform-origin:66px 62px;animation-duration:15.6s;animation-delay:-3.3s">' +
      limb('M66,62 L78,54 L84,46', 6.5) +
      `<path d="M80,50 L88,30" stroke="#3a2a14" stroke-width="4.4" stroke-linecap="round"/>` +
      `<path d="M82.6,44 L86.4,45.4 M84,40 L87.8,41.4 M85.4,36 L89,37.4" stroke="#241a0e" stroke-width="1.6" fill="none"/>` +
      `<circle cx="88.6" cy="28.6" r="2" fill="#3a2a14"/>` +
      blade('M84,26 L98,20 Q100,28 96,36 L86,34 Z') +
      `<path d="M96.4,22.6 Q99,28 95.6,34.4" stroke="#d8b45a" stroke-width="1" fill="none" opacity=".6"/>` +
      `<path d="M88,24.6 L86.6,28.6 M91.6,23 L90.4,27" stroke="#241a10" stroke-width="1.2" fill="none"/>` +
      rivet(86.6, 30.6) +
      '</g>' +
      // левая рука — кулак с обмоткой (контракт)
      '<g class="dd-arm-l" style="transform-origin:34px 62px;animation-duration:17.7s;animation-delay:-8.4s">' +
      limb('M34,62 L26,76', 6.5) +
      `<path d="M22,78 Q20,84 24,88 Q30,90 32,84 Q32,78 28,76 Z" fill="#17110b"/>` +
      `<path d="M23,80 L31,84 M22,84 L30,88" stroke="#33240f" stroke-width="1.4" fill="none"/>` +
      '</g>' +
      rim('M68,56 Q72,68 71,79', .45) + rim('M96,22 Q99,28 96,34', .4),

    // ══ ХОБГОБЛИН: дисциплина — шлем-гребень, кольчуга-ряды, kite-щит, длинный меч ══
    hobgoblin: () => sh(32) +
      limb('M44,96 L42,116 L40,133', 7) + limb('M56,96 L58,116 L60,133', 7) +
      body2('M34.6,128 L46,128 L46,136 L33.6,136 Z') + body2('M54,128 L65.4,128 L66.4,136 L54,136 Z') +
      `<path d="M36.6,122 L45,119 M55,119 L63.4,122" stroke="#0d0906" stroke-width="1.4" fill="none"/>` +
      // кольчуга: ряды-фигуры колец + пластины
      body('M38,60 Q50,54 62,60 L64,84 Q62,98 50,100 Q38,98 36,84 Z') +
      `<g fill="none" stroke="#0d0906" stroke-width=".9" opacity=".55">` +
      `<path d="M39,66 q2.8,2.4 5.5,0 q2.7,2.4 5.5,0 q2.8,2.4 5.5,0 q2.7,2.4 5.5,0 q2.6,2.2 5,0"/>` +
      `<path d="M38,72 q2.8,2.4 5.6,0 q2.7,2.4 5.5,0 q2.8,2.4 5.6,0 q2.7,2.4 5.4,0 q2.6,2.2 5,0"/>` +
      `<path d="M38,78 q2.8,2.4 5.6,0 q2.7,2.4 5.5,0 q2.8,2.4 5.6,0 q2.7,2.4 5.4,0 q2.6,2.2 5,0"/>` +
      `<path d="M39,84 q2.8,2.4 5.5,0 q2.7,2.4 5.5,0 q2.8,2.4 5.5,0 q2.7,2.4 5.5,0"/>` +
      `<path d="M40,90 q2.7,2.4 5.4,0 q2.7,2.4 5.4,0 q2.7,2.4 5.4,0 q2.7,2.4 5.4,0"/>` +
      `</g>` +
      body2('M38,62 Q36,72 36,84 Q38,93 43,98 Q38.4,92 38.4,82 Q38.4,71 40.4,63 Z', SH) +
      body2('M61,61 Q63,71 63,83 Q61.6,92 57,97 Q60.6,91 60.6,82 Q60.6,71 58.6,62 Z', LT) +
      `<circle cx="38" cy="62" r="6" fill="#2c2214"/><circle cx="62" cy="62" r="6" fill="#33271a"/>` +
      rivet(35.6, 60) + rivet(40.4, 60) + rivet(59.6, 60) + rivet(64.4, 60) +
      `<rect x="38" y="86" width="24" height="4.6" rx="2" fill="#33240f"/>` +
      buckle(50, 88.3, 5, 4) +
      // шлем: конический + гребень-коробчатый + визор-щель + щёки
      body2('M41,42 Q41,26 50,23 Q59,26 59,42 L56,45 Q50,41 44,45 Z', '#241a10') +
      body2('M48,23.6 L52,23.6 L51.4,17 L48.6,17 Z', '#5a2018') +
      body2('M48.6,17 L51.4,17 L51,14.6 L49,14.6 Z', '#3a1410') +
      body2('M41.4,37 L44.6,37.6 L44,44 L41.8,42.6 Z', '#2c2214') +
      body2('M58.6,37 L55.4,37.6 L56,44 L58.2,42.6 Z', '#33271a') +
      `<rect x="42.6" y="34.6" width="14.8" height="3.2" rx="1.5" fill="#0a0704"/>` +
      eye(46.6, 36.2, 1.1, '#ffb066') + eye(53.4, 36.2, 1.1, '#ffb066') +
      rivet(43, 30) + rivet(57, 30) +
      // правая рука — длинный меч (контракт)
      '<g class="dd-arm-r" style="transform-origin:62px 64px;animation-duration:14.3s;animation-delay:-1.2s">' +
      limb('M62,64 L72,56 L76,48', 5.5) +
      `<circle cx="76.4" cy="47.4" r="2.3" fill="#241a10"/>` +
      swordAt(77, 47, 41, 24, 1.4) +
      '</g>' +
      // левая рука — kite-щит: пластина + кромка + босс + заклёпки (контракт)
      '<g class="dd-arm-l" style="transform-origin:38px 64px;animation-duration:16.3s;animation-delay:-5.1s">' +
      limb('M38,64 L30,72', 5.5) +
      body2('M19,58 Q28,52 35,60 L35,80 Q30,94 26,98 Q20,90 18,76 Z', '#241a10') +
      body2('M20,60 Q23,56 26.6,55.6 L25,94 Q21.6,88 19.8,76 Z', SH) +
      body2('M29.6,55.6 Q33.6,56.8 34.4,60.4 L34.4,80 Q31,92 27.4,96.6 Q30.6,82 30.6,68 Z', LT) +
      `<path d="M20.6,61 Q27,56 33.4,62" stroke="#5a4322" stroke-width="1.3" fill="none"/>` +
      `<circle cx="26.4" cy="72" r="3.2" fill="#2c2214" stroke="#8a6a30" stroke-width="1"/>` +
      `<circle cx="26.4" cy="72" r="1" fill="#8a6a30"/>` +
      rivet(22, 63) + rivet(31, 63) + rivet(26, 90) +
      '</g>' +
      rim('M62,60 Q64,72 63,83', .45) + rim('M50,24.6 Q56,26 58,30', .35),

    // ══ ГУЛЬ: худой, длинные руки-когти, оскал, ввалившиеся глаза ══
    ghoul: () => sh(28) +
      limb('M44,98 L41,118 L39,134', 6) + limb('M56,98 L59,118 L61,134', 6) +
      `<path d="M34,134 L43,134 M57,134 L66,134" stroke="#17110b" stroke-width="3.6" stroke-linecap="round"/>` +
      // торс: рваная набедренная повязка + тощие пластины
      body2('M38,60 Q50,52 62,60 L64,82 Q60,98 50,100 Q40,98 36,82 Z', '#221a12') +
      body2('M38,62 Q36,72 36,82 Q38,92 43,98 Q38.4,91 38.4,81 Q38.4,70 40.4,63 Z', SH) +
      body2('M61,61 Q63,70 63,82 Q61.6,91 56,97 Q60,90 60,81 Q60,70 58,62 Z', '#33291a') +
      `<path d="M41,70 Q44,74 43,80 M57,69 Q55,74 56,80" stroke="#0d0906" stroke-width="1.2" fill="none" opacity=".7"/>` +
      body2('M42,88 L58,88 L60,100 Q50,104 40,100 Z', '#241a0e') +
      `<path d="M44,90 L43,99 M50,90 L50,101 M56,90 L57,99" stroke="#0e0a06" stroke-width="1" fill="none" opacity=".7"/>` +
      // голова: удлианный череп, оскал с зубами, ввалинные глаза
      `<ellipse cx="50" cy="42" rx="9.5" ry="11" fill="#221a12"/>` +
      body2('M43,35 Q41,42 43,49 Q42,42 45,36 Z', SH) +
      body2('M55,34 Q59,40 58,48 Q57,40 53,35 Z', '#33291a') +
      `<ellipse cx="46" cy="39.6" rx="2.2" ry="2.6" fill="${SOCK}"/>` +
      `<ellipse cx="54" cy="39.6" rx="2.2" ry="2.6" fill="${SOCK}"/>` +
      eye(46, 39.6, 1, '#d8e8a0') + eye(54, 39.6, 1, '#d8e8a0') +
      body2('M49.4,43.4 L50.6,43.4 L50,46 Z', SOCK) +
      `<path d="M43,47 Q50,52 57,47 Q55,54 50,54.6 Q45,54 43,47 Z" fill="#0d0906"/>` +
      `<path d="M45,48.6 l1,3 M47.6,50 l.8,3 M50.4,50.4 v3.2 M53.2,49.8 l-.8,3 M55.6,48.4 l-1,3" stroke="#c8b898" stroke-width="1.2"/>` +
      `<path d="M42,34 Q40,30 42.6,28 M58,34 Q60,30 57.4,28" stroke="#221a12" stroke-width="1.8" fill="none"/>` +
      // руки: длинные, с серпами когтей (контракты)
      '<g class="dd-arm-l" style="transform-origin:40px 66px;animation-duration:13.6s;animation-delay:-6.6s">' +
      limb('M40,66 L30,78 L26,92', 5) +
      `<path d="M26,92 l-3.4,5 M26,92 l-.6,6 M26,92 l2.6,5.4" stroke="#b8a888" stroke-width="1.5" fill="none" stroke-linecap="round"/>` +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:60px 66px;animation-duration:15.0s;animation-delay:-2.7s">' +
      limb('M60,66 L70,78 L74,92', 5) +
      `<path d="M74,92 l3.4,5 M74,92 l.6,6 M74,92 l-2.6,5.4" stroke="#b8a888" stroke-width="1.5" fill="none" stroke-linecap="round"/>` +
      '</g>' +
      rim('M61,61 Q63,70 63,82', .45) + rim('M55,34 Q58,38 57.6,44', .3),

    // ══ ГАРПИЯ: птичье тело-ряды пера, двухслойные крылья, талионы, женское лицо ══
    harpy: () => sh(28) +
      // крылья: два слоя-яруса (контракты)
      '<g class="dd-wing-l" style="transform-origin:40px 64px;animation-duration:17.0s;animation-delay:-3.6s">' +
      body2('M40,64 Q26,44 12,40 Q20,50 14,58 Q24,54 20,66 Q30,60 28,72 Q36,66 40,72 Z', '#1a140c') +
      body2('M38,64 Q28,50 18,45 Q24,52 20,60 Q28,56 26,66 Q33,62 38,68 Z', '#241a10') +
      `<path d="M40,64 Q27,46 14,41" stroke="#3a2c18" stroke-width="1" fill="none"/>` +
      `<path d="M24,52 L20,60 M30,56 L27,64" stroke="#0e0a06" stroke-width=".9" fill="none" opacity=".7"/>` +
      '</g>' +
      '<g class="dd-wing-r" style="transform-origin:60px 64px;animation-duration:17.0s;animation-delay:-3.6s">' +
      body2('M60,64 Q74,44 88,40 Q80,50 86,58 Q76,54 80,66 Q70,60 72,72 Q64,66 60,72 Z', '#241a10') +
      body2('M62,64 Q72,50 82,45 Q76,52 80,60 Q72,56 74,66 Q67,62 62,68 Z', '#2e2214') +
      `<path d="M60,64 Q73,46 86,41" stroke="#4a3a20" stroke-width="1" fill="none"/>` +
      `<path d="M76,52 L80,60 M70,56 L73,64" stroke="#0e0a06" stroke-width=".9" fill="none" opacity=".7"/>` +
      '</g>' +
      // хвост: веер пера
      body2('M46,96 L40,116 L46,112 L50,120 L54,112 L60,116 L54,96 Z', '#1a140c') +
      `<path d="M46,100 L43,112 M50,100 L50,116 M54,100 L57,112" stroke="#0e0a06" stroke-width="1" fill="none"/>` +
      // птичьи ноги + талионы
      limb('M45,94 L43,112 L44,126', 4.5, '#1a140c') + limb('M55,94 L57,112 L56,126', 4.5, '#1a140c') +
      `<path d="M44,126 l-4,4 M44,126 l0,5 M44,126 l4,4 M44,126 l-2,-4.6 M56,126 l4,4 M56,126 l0,5 M56,126 l-4,4 M56,126 l2,-4.6" stroke="#c9b48a" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
      // тело: ряды пера-фигур + воротник
      body2('M42,64 Q50,58 58,64 L57,86 Q50,94 43,86 Z', '#1a140c') +
      `<g fill="#241a10"><path d="M44,68 q3,2.6 6,0 q-3,3.4 -6,0 Z"/><path d="M50,68 q3,2.6 6,0 q-3,3.4 -6,0 Z"/><path d="M43,74 q3.5,3 7,0 q-3.5,3.8 -7,0 Z"/><path d="M50,74 q3.5,3 7,0 q-3.5,3.8 -7,0 Z"/><path d="M44,80 q3,2.6 6,0 q-3,3.4 -6,0 Z"/><path d="M50,80 q3,2.6 6,0 q-3,3.4 -6,0 Z"/></g>` +
      body2('M43,62 Q50,57 57,62 L56,66 Q50,62 44,66 Z', '#2e2214') +
      // руки-когти (контракты)
      '<g class="dd-arm-l" style="transform-origin:42px 70px;animation-duration:13.6s;animation-delay:-4.8s">' +
      limb('M42,70 L34,78 L32,88', 4.5) + claws(29, 88) +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:58px 70px;animation-duration:15.6s;animation-delay:-0.9s">' +
      limb('M58,70 L66,78 L68,88', 4.5) + claws(65, 88) +
      '</g>' +
      // голова: женское лицо + волосы + перо
      `<circle cx="50" cy="50" r="8" fill="#1a140c"/>` +
      body2('M44,46 Q46,42 50,42 Q54,42 56,46 Q50,43.6 44,46 Z', '#241a10') +
      hair('M44,46 Q40,54 42,62 M56,46 Q60,54 58,62', 2.2, '#160f08') +
      eye(47, 49.6, 1.2, '#ffd05a') + eye(53, 49.6, 1.2, '#ffd05a') +
      `<path d="M47.6,54 Q50,55.6 52.4,54" stroke="#0a0704" stroke-width="1" fill="none"/>` +
      `<path d="M55,42 Q60,36 64,36 Q60,40 57,44 Z" fill="#3a1c14"/>` +
      rim('M56,44 Q58,50 57,56', .35) + rim('M86,41 L80,60', .3),

    // ══ ПРИЗРАК: паранджа-лохмотья, пустое лицо, тянущаяся кисть, дым-хвосты ══
    specter: () => sh(20, 50) +
      '<g opacity="0.88">' +
      // саван: рваный подгиб-языки + боковые лентки
      body2('M36,44 Q50,28 64,44 L70,94 Q66,102 62,96 L58,110 L54,98 L50,114 L46,98 L42,110 L38,96 Q34,102 30,94 Z', '#1a1620') +
      body2('M36,46 Q33.6,64 33,84 Q33,94 36.6,100 Q34,90 34.6,76 Q35,60 38.4,48 Z', '#0a080c') +
      body2('M63,45 Q66,60 67.4,78 Q68.4,90 65.6,98 Q67.4,86 65.6,72 Q64.6,58 61.6,47 Z', '#2e2a3e') +
      // дым-хвосты: две лентки вниз
      `<path d="M42,108 Q40,118 43,126 Q41,128 40,126 Q37,116 40,106 Z" fill="#1a1620" opacity=".6"/>` +
      `<path d="M57,106 Q60,116 57,124 Q59,126 60,124 Q63,114 60,104 Z" fill="#1a1620" opacity=".5"/>` +
      // капюшон + пустое лицо
      body2('M40,44 Q40,24 50,22 Q60,24 60,44 Q55,37 50,37 Q45,37 40,44 Z', '#141018') +
      `<ellipse cx="50" cy="44" rx="8" ry="9.4" fill="#0a080c"/>` +
      eye(46.5, 43, 1.6, '#9fd0ff') + eye(53.5, 43, 1.6, '#9fd0ff') +
      `<path d="M46,49 Q50,51.4 54,49" stroke="#0a080c" stroke-width="1.2" fill="none"/>` +
      // вытянутая рука-кисть (контракт)
      '<g class="dd-arm-r" style="transform-origin:62px 58px;animation-duration:18.4s;animation-delay:-7.2s">' +
      limb('M62,58 L76,64 L84,60', 4.6, '#1a1620') +
      `<path d="M84,60 l6,-2 M84,60 l6,2 M84,60 l4.6,4 M84,60 l2,-4.6" stroke="#1a1620" stroke-width="1.8" stroke-linecap="round"/>` +
      `<path d="M76,64 L82,61" stroke="#2e2a3e" stroke-width="1" opacity=".5"/>` +
      '</g>' +
      '</g>' +
      rim('M64,44 L70,94', .3, '#5a6a9a') + rim('M50,23 Q58,25 60,34', .3, '#5a6a9a'),

    // ══ ЭРИНИЯ: осиное брюхо-жало, прозрачные крылья, усики-антенны, женский торс ══
    erinni: () => sh(26) +
      // хвост-жало: кольцо + подъём + жало-игла (dd-tail 44,112)
      '<g class="dd-tail" style="transform-origin:44px 112px;animation-duration:12.8s;animation-delay:-4.2s">' +
      body2('M22,128 Q18,118 30,113 Q44,109 52,115 Q58,121 50,127 Q38,131 28,130 Q23,129 22,128 Z', '#1a140c') +
      `<path d="M44,115 Q56,109 54,97 Q52,85 60,77" fill="none" stroke="#1a140c" stroke-width="10" stroke-linecap="round"/>` +
      `<path d="M44,115 Q56,109 54,97 Q52,85 60,77" fill="none" stroke="#241c10" stroke-width="5" stroke-linecap="round" opacity=".5"/>` +
      // сегментные кольца брюха (фигуры)
      `<path d="M47,112.6 l5,-2.6 M51,104 l5,-2.2 M53.4,94 l5,-2.6 M55.6,84 l4.6,-2.8" stroke="#0e0a06" stroke-width="1.6" fill="none"/>` +
      // жало: игла + свечение
      body2('M60,77 L67,64 L63.4,68 Z', '#241a10') +
      `<path d="M60,77 L66.6,64.6" stroke="#8aff6a" stroke-width="1.1" opacity=".75" filter="url(#ddGlow)"/>` +
      '</g>' +
      // крылья: прозрачные с жилкой (контракты)
      '<g class="dd-wing-l" style="transform-origin:42px 58px;animation-duration:12.2s;animation-delay:-1.5s">' +
      `<path d="M42,58 Q28,40 34,27 Q42,35 46,52 Z" fill="#2a2014" opacity="0.8"/>` +
      `<path d="M42,58 Q30,42 35,29" stroke="#4a3a20" stroke-width=".9" fill="none"/>` +
      `<path d="M38,44 Q36,38 36.6,32" stroke="#4a3a20" stroke-width=".7" fill="none" opacity=".7"/>` +
      '</g>' +
      '<g class="dd-wing-r" style="transform-origin:58px 58px;animation-duration:12.2s;animation-delay:-1.5s">' +
      `<path d="M58,58 Q72,40 66,27 Q58,35 54,52 Z" fill="#2a2014" opacity="0.8"/>` +
      `<path d="M58,58 Q70,42 65,29" stroke="#4a3a20" stroke-width=".9" fill="none"/>` +
      `<path d="M62,44 Q64,38 63.4,32" stroke="#4a3a20" stroke-width=".7" fill="none" opacity=".7"/>` +
      '</g>' +
      // торс: женская фигура с хитиновыми пластинами
      body('M41,60 Q50,54 59,60 L60,74 Q57,86 55,94 Q50,98 45,94 Q43,86 40,74 Z') +
      body2('M41.6,62 Q40,70 41,80 Q43,90 46,95 Q42.4,88 42.4,78 Q42.4,68 44,63 Z', SH) +
      body2('M58.4,61 Q59.6,70 58.6,80 Q56.6,90 53.6,95 Q57,88 57,78 Q57,68 55.6,62 Z', LT) +
      body2('M44,66 Q50,70 56,66 Q54,72 50,73 Q46,72 44,66 Z', SH) +
      `<path d="M45,78 Q50,81 55,78 M46,86 Q50,88.6 54,86" stroke="#0d0906" stroke-width="1.1" fill="none" opacity=".7"/>` +
      // голова: женское лицо, длинные волосы, antennae-усики
      `<circle cx="50" cy="44" r="8" fill="#1a140c"/>` +
      body2('M44,39 Q46,36 50,36 Q54,36 56,39 Q50,37 44,39 Z', '#241a10') +
      hair('M43,42 Q38,52 40,62 M57,42 Q62,52 60,62', 2.4, '#160f08') +
      `<path d="M46,37 Q42,28 46,23 M54,37 Q58,28 54,23" stroke="#241a10" stroke-width="1.8" fill="none"/>` +
      `<circle cx="46" cy="23" r=".9" fill="#8aff6a" opacity=".8"/><circle cx="54" cy="23" r=".9" fill="#8aff6a" opacity=".8"/>` +
      eye(47, 43, 1.5, '#8aff6a') + eye(53, 43, 1.5, '#8aff6a') +
      `<path d="M47,48 Q50,50 53,48" stroke="#0a0704" stroke-width="1.1" fill="none"/>` +
      // руки с когтями (контракты)
      '<g class="dd-arm-l" style="transform-origin:41px 64px;animation-duration:14.3s;animation-delay:-4.2s">' +
      limb('M41,64 L33,72', 4.5) + claws(30, 73) +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:59px 64px;animation-duration:15.6s;animation-delay:-8.1s">' +
      limb('M59,64 L67,72', 4.5) + claws(64, 73) +
      '</g>' +
      rim('M58,61 Q59.6,70 58.6,80', .4),

    // ══ ГУЛЬ-ТРУПОЕД: бледнее и худее гуля, широкая ухмылка, щуплые пластины ══
    ghast: () => sh(26) +
      limb('M44,100 L40,118 L38,134', 5.5, '#241d16') + limb('M56,100 L60,118 L62,134', 5.5, '#241d16') +
      `<path d="M33,134 L42,134 M58,134 L67,134" stroke="#17110b" stroke-width="3.4" stroke-linecap="round"/>` +
      // торс: бледная кожа + рёбра-проступь + лоскуты
      body2('M38,58 Q50,50 62,58 L64,82 Q60,100 50,102 Q40,100 36,82 Z', '#241d16') +
      body2('M38,60 Q36,70 36,82 Q38,92 42,99 Q37.4,91 37.4,80 Q37.4,68 40.4,61 Z', SH) +
      body2('M61,59 Q63,70 63,80 Q62,91 57,98 Q60.6,90 60.6,80 Q60.6,68 58.6,60 Z', '#3a3428') +
      `<path d="M41,68 Q45,66 47,69 M53,67 Q57,65.6 59,68.4" stroke="#0d0906" stroke-width="1.2" fill="none" opacity=".6"/>` +
      body2('M42,90 L58,90 L59,100 Q50,104 41,100 Z', '#1c1610') +
      `<path d="M44,92 L43,99 M50,92 L50,101 M56,92 L57,99" stroke="#0e0a06" stroke-width=".9" fill="none" opacity=".7"/>` +
      // голова: удлиненная, широкая ухмылка, светящиеся глаза
      `<ellipse cx="50" cy="40" rx="9" ry="11.5" fill="#2a2218"/>` +
      body2('M43,33 Q41,40 43,47 Q42,40 45,34 Z', SH) +
      body2('M55,32 Q59,38 58,46 Q57,38 53,33 Z', '#3a3428') +
      `<ellipse cx="46" cy="37" rx="2" ry="2.4" fill="${SOCK}"/>` +
      `<ellipse cx="54" cy="37" rx="2" ry="2.4" fill="${SOCK}"/>` +
      eye(46, 37, 1.1, '#e8f0a0') + eye(54, 37, 1.1, '#e8f0a0') +
      body2('M49.4,41 L50.6,41 L50,43.6 Z', SOCK) +
      `<path d="M42,45 Q50,52 58,45 Q56,53 50,54 Q44,53 42,45 Z" fill="#0d0906"/>` +
      `<path d="M44.4,46.8 l1,3.4 M47.4,48.6 l.6,3.4 M50.6,49 v3.4 M53.6,48.4 l-.6,3.4 M56,46.6 l-1,3.4" stroke="#d8c8a8" stroke-width="1.2"/>` +
      `<path d="M42,32 Q40,28 42.6,26 M58,32 Q60,28 57.4,26" stroke="#2a2218" stroke-width="1.6" fill="none"/>` +
      // руки: длинные, когти (контракты)
      '<g class="dd-arm-l" style="transform-origin:40px 64px;animation-duration:14.3s;animation-delay:-2.4s">' +
      limb('M40,64 L26,74 L20,88', 4.6, '#241d16') + claws(18, 88, '#c8b898') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:60px 64px;animation-duration:16.3s;animation-delay:-6.3s">' +
      limb('M60,64 L74,74 L80,88', 4.6, '#241d16') + claws(78, 88, '#c8b898') +
      '</g>' +
      rim('M62,58 L64,82', .4, '#8a9a6a'),

    // ══ МУМИЯ (раунд 4): бинты-ПЛАСТИНЫ-перевязь, лохмотья-концы, проклятая поднятая рука, развязывающаяся лента ══
    mummy: () => sh(28) +
      // ноги в бинтах: диагональные пластины-перевязи (фигуры, не линии)
      limb('M44,96 L42,116 L40,134', 8) + limb('M56,96 L58,116 L60,134', 8) +
      body2('M39,101 L49,105 L48,109 L38,105 Z', '#3a3020') +
      body2('M39,111 L49,115 L48,119 L39,115 Z', '#332a1c') +
      body2('M40,121 L49,125 L48,129 L40,125 Z', '#3a3020') +
      body2('M52,101 L61,104 L60,108 L51,104 Z', '#332a1c') +
      body2('M52,111 L61,114 L60,118 L52,114 Z', '#3a3020') +
      body2('M52,121 L60,124 L59,128 L52,124 Z', '#332a1c') +
      // торс: бинт-перевязь пластинами + свет/тен + вертикальный нахлест
      body('M35,54 Q50,46 65,54 L67,82 Q65,98 50,100 Q35,98 33,82 Z') +
      body2('M35,56 Q33,69 33,82 Q35,92 41,98 Q35.6,90 35.6,80 Q35.6,68 37.6,57 Z', SH) +
      body2('M64,55 Q66,68 66,81 Q64.6,91 58,97 Q62.6,89 62.6,80 Q62.6,68 60.6,56 Z', LT) +
      body2('M35,60 L65,64 L64,69 L34,65 Z', '#3a3020') +
      body2('M34,70 L66,68 L66,73 L34,75 Z', '#332a1c') +
      body2('M34,80 L66,82 L65,87 L34,85 Z', '#3a3020') +
      body2('M36,90 L64,88 L63,93 L37,95 Z', '#332a1c') +
      body2('M45,52 L41,100 L45,100 L48,52 Z', '#2a2418') +
      body2('M55,50 L59,100 L55,100 L52,50 Z', '#2a2418') +
      // лохмотья-концы бинтов (фигуры) у плеча и бедра + хвосты
      body2('M33,64 L26,60 L27,65 L33,68 Z', '#3a3020') +
      body2('M67,76 L74,73 L73,78 L67,80 Z', '#332a1c') +
      '<path d="M26,62 Q22,64 21,68 M74,75 Q77,78 76,82" stroke="#3a3020" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      // голова: повязана, крест-перевязь, глаз-щель, светящиеся глаза, челюсть-бинт
      body2('M40,36 Q40,25 50,24.6 Q60,25 60,36 Q60,46 50,47.6 Q40,46 40,36 Z', '#2a2418') +
      body2('M41,30 L59,33 L58.6,36.4 L41,33.6 Z', '#3a3020') +
      body2('M41,38 L59,36.6 L59,40 L41,41.4 Z', '#332a1c') +
      body2('M45,26 L52,46 L49,46.6 L43,27 Z', '#332a1c') +
      body2('M44,32.6 L56,34 L55.6,37 L44,35.6 Z', '#0a0704') +
      eye(47.4, 34.4, 1.1, '#a8d08a') + eye(53.2, 34.2, 1.1, '#a8d08a') +
      body2('M46,42 Q50,44.6 54,42 L53.4,45.6 Q50,47 46.6,45 Z', '#171009') +
      // правая рука — проклятая поднятая + ленты-фигуры (контракт)
      '<g class="dd-arm-r" style="transform-origin:62px 60px;animation-duration:17.0s;animation-delay:-5.7s">' +
      limb('M62,60 L74,50 L80,40', 6.5) +
      body2('M70,54 L78,46 L80,49 L72,57 Z', '#3a3020') +
      '<path d="M78,44 Q87,52 83,63 M74,48 Q81,58 75,67" stroke="#3a3020" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      body2('M78.4,37.4 Q82,34 84,36.6 Q82,38.6 79.6,39.4 Z', '#2a2418') +
      '</g>' +
      // левая рука — опущена, развязывающаяся лента (контракт)
      '<g class="dd-arm-l" style="transform-origin:38px 60px;animation-duration:15.0s;animation-delay:-1.8s">' +
      limb('M38,60 L30,72', 6.5) +
      body2('M34,64 L40,68 L38,71 L32,67 Z', '#332a1c') +
      '<path d="M32,70 Q23,80 27,93 M30,74 Q26,84 31,92" stroke="#3a3020" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      '</g>' +
      rim('M64,54 L66,82', .45) + rim('M42,26 Q50,23 58,26', .4),

    // ══ ТРОЛЛЬ: горбатая спина, бородавки-фигуры, руки до земли, нижняя челюсть ══
    troll: () => sh(40) +
      limb('M40,104 L36,120 L34,136', 10) + limb('M60,104 L64,120 L66,136', 10) +
      `<path d="M28,136 L38,136 M62,136 L72,136" stroke="#17110b" stroke-width="4.6" stroke-linecap="round"/>` +
      // горбастый торс: пик горба + пластины
      body('M28,64 Q50,42 72,64 L76,92 Q72,110 50,112 Q28,110 24,92 Z') +
      body2('M28,66 Q24.6,78 24.6,90 Q26.6,102 34,109 Q28.4,100 28.4,88 Q28.4,75 31,67 Z', SH) +
      body2('M70,65 Q74.4,76 75.4,88 Q73.4,100 66,108 Q71,99 71.4,88 Q71.4,76 68,66 Z', LT) +
      body2('M42,48 Q50,44 58,48 Q54,54 50,54.6 Q46,54 42,48 Z', SH) +
      // бородавки: фигуры-куполы с бликом
      `<circle cx="38" cy="80" r="2.6" fill="#241c12"/><circle cx="37.4" cy="79.2" r=".8" fill="#33291a"/>` +
      `<circle cx="58" cy="72" r="2.2" fill="#241c12"/><circle cx="57.4" cy="71.2" r=".7" fill="#33291a"/>` +
      `<circle cx="64" cy="92" r="2.8" fill="#241c12"/><circle cx="63.4" cy="91.2" r=".9" fill="#33291a"/>` +
      `<circle cx="44" cy="98" r="2" fill="#241c12"/><circle cx="40" cy="70" r="1.6" fill="#241c12"/>` +
      // складки шеи
      `<path d="M42,60 Q50,64 58,60 M44,66 Q50,69 56,66" stroke="#0d0906" stroke-width="1.3" fill="none" opacity=".7"/>` +
      // руки почти до земли (контракты)
      '<g class="dd-arm-l" style="transform-origin:30px 68px;animation-duration:16.3s;animation-delay:-7.5s">' +
      limb('M30,68 L20,88 L22,110', 8) + claws(20, 110, '#b8a888') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:70px 68px;animation-duration:17.7s;animation-delay:-3.0s">' +
      limb('M70,68 L80,88 L78,110', 8) + claws(76, 110, '#b8a888') +
      '</g>' +
      // голова: крупная, нижняя челюсть-кирка, зубы, малые глаза
      `<ellipse cx="50" cy="46" rx="13" ry="12" fill="#1d1810"/>` +
      body2('M40,38 Q38,44 40,52 Q39,44 42.6,39 Z', SH) +
      body2('M57,37 Q62,43 61,52 Q60,43 55,38 Z', LT) +
      `<path d="M40,52 Q50,66 60,52 Q56,60 50,60 Q44,60 40,52 Z" fill="#161208"/>` +
      `<path d="M44,54.6 l1.6,-4.4 M50,56.6 l0,-4.4 M56,54.6 l-1.6,-4.4" stroke="#c8b898" stroke-width="1.8"/>` +
      eye(44, 42, 1.8, '#8fd06a') + eye(56, 42, 1.8, '#8fd06a') +
      body2('M41.4,38.6 L46.4,37.6 L46.2,39.4 L41.8,40.2 Z', SH) +
      body2('M58.6,38.6 L53.6,37.6 L53.8,39.4 L58.2,40.2 Z', SH) +
      rim('M72,64 L76,92', .45) + rim('M57,36 Q61,40 60.6,46', .3),

    // ══ ОГНЕННЫЙ ЭЛЕМЕНТАЛЬ: четыре яруса пламени + ядро-лицо + угольки ══
    fireelemental: () => sh(20, 50) +
      '<g class="dd-flame">' +
      // внешний ярус: тёмный контур пламени
      `<path d="M50,8 Q58,28 68,40 Q80,56 76,78 Q84,94 74,110 Q66,126 50,130 Q34,126 26,110 Q16,94 24,78 Q20,56 32,40 Q42,28 50,8 Z" fill="#3a1408" opacity="0.9"/>` +
      // второй ярус: medio
      `<path d="M50,26 Q56,42 64,52 Q72,66 68,82 Q74,96 64,108 Q56,120 50,122 Q44,120 36,108 Q26,96 32,82 Q28,66 36,52 Q44,42 50,26 Z" fill="#7a2c08"/>` +
      // языки-фигуры по краям (детализация)
      `<path d="M32,40 Q28,32 30,24 Q34,32 36,40 Z" fill="#7a2c08" opacity=".8"/>` +
      `<path d="M68,40 Q72,32 70,24 Q66,32 64,40 Z" fill="#7a2c08" opacity=".8"/>` +
      // третий ярус: горячий
      `<path d="M50,48 Q54,60 60,68 Q64,80 58,92 Q54,102 50,106 Q46,102 42,92 Q36,80 40,68 Q46,60 50,48 Z" fill="#c85a10"/>` +
      // ядро: белый жар
      `<path d="M50,66 Q53,76 55,84 Q54,94 50,98 Q46,94 45,84 Q47,76 50,66 Z" fill="#f0a030"/>` +
      `<path d="M50,78 Q51.6,84 51,90 Q50,93 49,90 Q48.4,84 50,78 Z" fill="#ffe9a8"/>` +
      `</g>` +
      // угольки
      `<circle cx="30" cy="60" r="1.6" fill="#ff8a30" class="dd-ember"/><circle cx="72" cy="52" r="1.4" fill="#ff8a30" class="dd-ember2"/><circle cx="64" cy="100" r="1.6" fill="#ffb050" class="dd-ember"/><circle cx="36" cy="104" r="1.3" fill="#ffb050" class="dd-ember2"/><circle cx="50" cy="30" r="1.2" fill="#ffcf5a" class="dd-ember2"/>` +
      // ядро-лицо: два белых глаза + тень-рот
      eye(45, 66, 2.2, '#fff0c0') + eye(55, 66, 2.2, '#fff0c0') +
      `<path d="M46,74 Q50,77 54,74" stroke="#3a1408" stroke-width="1.4" fill="none" opacity=".8"/>`,

    // ══ ОГР: жирный торс со складками, наплечник-шкура, дубина с шипами ══
    ogre: () => sh(38) +
      // жирные ноги с плоскими ступнями и пальцами
      limb('M42,106 L40,122 L38,134', 10) + limb('M58,106 L60,122 L62,134', 10) +
      `<path d="M30,134 L42,134 M58,134 L70,134" stroke="#17110b" stroke-width="4.6" stroke-linecap="round"/>` +
      `<path d="M33,132 l0,-2.4 M37,132 l0,-2.6 M61,132 l0,-2.4 M66,132 l0,-2.6" stroke="#0e0a06" stroke-width="1.2" fill="none"/>` +
      // торс: живот-сферы + складки + пупок
      body('M30,62 Q50,50 70,62 Q78,84 70,104 Q50,114 30,104 Q22,84 30,62 Z') +
      body2('M30,64 Q26.6,76 26.6,88 Q28.6,99 36,105 Q30.4,96 30.4,85 Q30.4,73 33,65 Z', SH) +
      body2('M68,63 Q72.4,75 72.4,87 Q70.6,99 64,105 Q69,97 69.4,86 Q69.4,74 66,64 Z', LT) +
      body2('M38,84 Q50,92 62,84 Q60,94 50,95 Q40,94 38,84 Z', SH) +
      `<path d="M36,80 Q50,88 64,80 M38,94 Q50,101 62,94" stroke="#0e0a06" stroke-width="1.6" fill="none"/>` +
      `<circle cx="50" cy="88" r="1.8" fill="#0e0a06"/>` +
      // набедренная повязка + пояс + сумка
      body2('M40,100 L60,100 L62,116 Q50,120 38,116 Z', '#241a0e') +
      `<path d="M44,102 L43,115 M50,102 L50,117 M56,102 L57,115" stroke="#0e0a06" stroke-width="1" fill="none" opacity=".7"/>` +
      `<rect x="32" y="96" width="36" height="6" rx="3" fill="#3a2a14"/>` +
      buckle(50, 99, 6, 5) +
      `<rect x="62" y="100" width="9" height="9" rx="2" fill="#2c2012" stroke="#3a2c14" stroke-width="1"/>` +
      // шкура-наплечник: пластина + ремень + строчка + заклёпки
      body2('M28,58 Q34,48 46,52 L44,64 Q34,66 28,62 Z', '#2c2012') +
      body2('M30,59 Q36,51 44,53 Q37,54.6 32.6,60 Z', '#3a2c14') +
      `<path d="M30,60 L44,56" stroke="#3a2c14" stroke-width="2.2"/>` +
      stitch('M31,62 L43,58') +
      rivet(32, 58) + rivet(42, 54) +
      // маленькая голова: уши, морщина лба, клыки из нижней челюсти
      `<circle cx="50" cy="42" r="11" fill="#1d150d"/>` +
      body2('M42,36 Q39,42 41,48 Q40,41 43.6,37 Z', SH) +
      body2('M56,35 Q60,40 59,47 Q58,40 54.6,36 Z', LT) +
      `<path d="M39,40 L34,38 L39,44 Z M61,40 L66,38 L61,44 Z" fill="#1d150d"/>` +
      `<path d="M43,34 Q50,32 57,34" stroke="#0a0704" stroke-width="1.2" fill="none"/>` +
      eye(45, 40, 1.5, '#ffb066') + eye(55, 40, 1.5, '#ffb066') +
      `<path d="M43,48 Q50,52 57,48" stroke="#0a0704" stroke-width="1.5" fill="none"/>` +
      `<path d="M45,49 l-1,-4.4 M55,49 l1,-4.4" stroke="#d8cba8" stroke-width="2.2" stroke-linecap="round"/>` +
      // правая рука — дубища: толстая, шипы, обмотка (контракт)
      '<g class="dd-arm-r" style="transform-origin:68px 66px;animation-duration:15.6s;animation-delay:-4.8s">' +
      limb('M68,66 L80,56 L86,46', 8) +
      `<path d="M82,50 Q76,32 88,24 Q99,22 99,36 Q97,48 88,52 Z" fill="#241a10"/>` +
      body2('M84,48 Q79,34 88,26.6 Q82,34 85.6,46 Z', SH) +
      body2('M92,26 Q97.6,26 97.6,34 Q96,42 90,48 Q95,40 94.4,30 Z', LT) +
      `<path d="M82,50 Q76,32 88,24" stroke="#3a2c18" stroke-width="1.4" fill="none"/>` +
      `<circle cx="88" cy="32" r="2.2" fill="#3a2c18"/><circle cx="94" cy="38" r="2" fill="#3a2c18"/><circle cx="89" cy="45" r="1.8" fill="#3a2c18"/><circle cx="85" cy="38" r="1.6" fill="#3a2c18"/>` +
      `<path d="M81,48 l5,3 M83,44 l5,3" stroke="#33240f" stroke-width="2" fill="none"/>` +
      '</g>' +
      // левая рука — кулак с обмоткой (контракт)
      '<g class="dd-arm-l" style="transform-origin:32px 66px;animation-duration:17.0s;animation-delay:-0.9s">' +
      limb('M32,66 L24,80', 8) +
      `<path d="M20,82 Q18,88 22,92 Q28,94 30,88 Q30,82 26,80 Z" fill="#17110b"/>` +
      `<path d="M21,84 l8,4 M20,88 l8,4" stroke="#33240f" stroke-width="1.4" fill="none"/>` +
      '</g>' +
      rim('M70,62 Q78,84 70,104', .45),

    // ══ ОБОРОТЕНЬ: digitigrade, волчий воротник-щетина, морда с клыками ══
    werewolf: () => sh(32) +
      // digitigrade ноги
      limb('M42,98 L36,112 L42,124 L38,134', 8) + limb('M58,98 L64,112 L58,124 L62,134', 8) +
      `<path d="M34,134 L42,134 M58,134 L66,134" stroke="#17110b" stroke-width="3.8" stroke-linecap="round"/>` +
      // пригнутое тело + щетина-ряды
      body('M32,60 Q50,48 68,60 L72,84 Q68,102 50,104 Q32,102 28,84 Z') +
      body2('M32,62 Q29,73 29,84 Q31,95 38,101 Q32.4,93 32.4,83 Q32.4,71 35,63 Z', SH) +
      body2('M66,61 Q70,72 71,83 Q69,94 62,101 Q67,93 67.4,83 Q67.4,71 64,62 Z', LT) +
      `<path d="M36,58 L40,50 L44,58 L48,48 L52,58 L56,48 L60,58 L64,52" stroke="#17110b" stroke-width="2.4" fill="none"/>` +
      `<path d="M38,66 Q50,72 62,66 M40,76 Q50,81 60,76" stroke="#0d0906" stroke-width="1.2" fill="none" opacity=".6"/>` +
      // волчья голова: морда-клин, уши, клыки
      body2('M38,44 Q38,30 50,28 Q62,30 62,44 Q62,52 54,54 L46,54 Q38,52 38,44 Z', '#1a140c') +
      body2('M40,36 Q38,42 40,48 Q39,41 42.6,37 Z', SH) +
      body2('M58,35 Q62,40 61,47 Q60,40 56,36 Z', LT) +
      `<path d="M42,30 L38,18 L48,26 Z M58,30 L62,18 L52,26 Z" fill="#1a140c"/>` +
      `<path d="M43.4,27.4 L41,21.4 L46,25 Z M56.6,27.4 L59,21.4 L54,25 Z" fill="#241a10"/>` +
      body2('M44,46 Q50,44 56,46 L55,52 Q50,54 45,52 Z', '#171009') +
      `<path d="M46,50 L54,50 L50,56 Z" fill="#0a0704"/>` +
      `<path d="M46,52 l1.6,3.4 M50,53.4 l0,3.8 M54,52 l-1.6,3.4" stroke="#d8cba8" stroke-width="1.4"/>` +
      `<circle cx="50" cy="47.6" r="1.4" fill="#0a0704"/>` +
      eye(44, 40, 1.7, '#ffd05a') + eye(56, 40, 1.7, '#ffd05a') +
      // руки с когтями (контракты)
      '<g class="dd-arm-l" style="transform-origin:34px 64px;animation-duration:12.9s;animation-delay:-2.1s">' +
      limb('M34,64 L24,78 L22,92', 7) + claws(20, 92) +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:66px 64px;animation-duration:14.3s;animation-delay:-6.0s">' +
      limb('M66,64 L76,78 L78,92', 7) + claws(76, 92) +
      '</g>' +
      rim('M68,60 L72,84', .45) + rim('M56,29 Q61,32 61.6,38', .35),

    // ══ ДРАКОН (белый/ледяной): расправленные крылья, S-шея, рогатая голова, иней ══
    dragon: () => sh(38, 50) +
      // хвост: изгиб вправо с шипами-гребнем и жалом
      limb('M60,102 Q76,108 84,96 Q88,88 84,82', 6, '#141a20') +
      `<path d="M64,100 L66,94 M72,102 L74,96 M80,100 L83,95 M85,92 L89,89" stroke="#1a2026" stroke-width="2" fill="none"/>` +
      body2('M84,82 L91,77 L86,86 Z', '#141a20') +
      // задние лапы + когти
      limb('M46,100 L42,116 L44,131', 8, '#1a2026') + limb('M58,100 L62,116 L60,131', 8, '#1a2026') +
      claws(40, 130, '#a8c0d0') + claws(57, 130, '#a8c0d0') +
      // торс/грудь + брюшные пластины-фигуры
      body('M40,62 Q52,54 64,64 L66,88 Q60,104 48,104 Q38,100 36,84 Z') +
      body2('M40,64 Q37,74 37,84 Q39,96 46,102 Q40,94 40,82 Q40,70 43,65 Z', SH) +
      body2('M62,65 Q65,74 65,86 Q63,96 57,102 Q61,94 61,84 Q61,72 59,66 Z', '#2a343e') +
      `<path d="M44,72 Q52,76 60,72 M44,80 Q52,84 60,80 M45,88 Q52,92 59,88" stroke="#0e141a" stroke-width="1.2" fill="none" opacity=".6"/>` +
      // крылья (контракты WL/WR 19.7)
      '<g class="dd-wing-l" style="transform-origin:40px 66px;animation-duration:19.7s;animation-delay:-3.9s">' +
      body2('M40,66 Q22,48 6,52 Q14,58 8,66 Q18,62 14,72 Q24,66 22,76 Q32,70 40,76 Z', '#141a20') +
      `<path d="M40,66 Q24,52 10,53 M40,68 Q28,60 18,64 M40,70 Q32,66 26,72" stroke="#2a343e" stroke-width="1.1" fill="none"/>` +
      `<path d="M8,52 L3,47 M14,58 L8,56" stroke="#141a20" stroke-width="1.6" stroke-linecap="round"/>` +
      rim('M40,66 Q22,48 6,52', .4, '#5a8aaa') +
      '</g>' +
      '<g class="dd-wing-r" style="transform-origin:60px 66px;animation-duration:19.7s;animation-delay:-3.9s">' +
      body2('M60,66 Q78,48 94,52 Q86,58 92,66 Q82,62 86,72 Q76,66 78,76 Q68,70 60,76 Z', '#1a2026') +
      `<path d="M60,66 Q76,52 90,53 M60,68 Q72,60 82,64 M60,70 Q68,66 74,72" stroke="#33404c" stroke-width="1.1" fill="none"/>` +
      `<path d="M92,52 L97,47 M86,58 L92,56" stroke="#1a2026" stroke-width="1.6" stroke-linecap="round"/>` +
      rim('M60,66 Q78,48 94,52', .45, '#5a8aaa') +
      '</g>' +
      // S-шея + рогатая голова с инеем у челюсти
      limb('M46,64 Q40,52 42,42 Q44,34 50,32', 7, '#1a2026') +
      body2('M36,30 Q34,22 42,20 Q52,18 56,24 L54,32 Q46,28 40,32 Z', '#1a2026') +
      body2('M36,28 Q29,26 27,30 Q31,33 36,32 Z', '#141a20') +
      `<path d="M42,20 L38,11 M48,19 L48,10 M53,21 L58,13" stroke="#1a2026" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
      eye(41, 26, 1.6, '#bfe8ff') +
      `<path d="M29,31 L24,32 M31,33 L27,36" stroke="#7ab8d0" stroke-width="1" opacity=".55" fill="none"/>` +
      `<circle cx="27" cy="33" r="1.3" fill="#7ab8d0" opacity=".22"/><circle cx="24" cy="36" r="1" fill="#7ab8d0" opacity=".18"/>` +
      // передняя лапа
      limb('M44,72 L36,82 L38,92', 5.5, '#1a2026') + claws(35, 91, '#a8c0d0') +
      rim('M64,64 L66,88', .4, '#5a8aaa'),

    // ══ ОГНЕННЫЙ ВЕЛИКАН: магмовые трещины, рогатый шлем, пылающий меч ══
    firegiant: () => sh(44, 50) +
      // ноги: массивные, обмотаны
      limb('M42,102 L40,120 L38,134', 11, '#241a14') + limb('M58,102 L60,120 L62,134', 11, '#241a14') +
      `<path d="M30,134 L44,134 M56,134 L70,134" stroke="#171009" stroke-width="5" stroke-linecap="round"/>` +
      // торс: скалистая кожа + магмовые трещины-фигуры (свет)
      body('M30,58 Q50,46 70,58 L74,84 Q70,104 50,106 Q30,104 26,84 Z') +
      body2('M30,60 Q26.6,72 26.6,84 Q28.6,96 36,103 Q30.4,94 30.4,82 Q30.4,68 33,61 Z', SH) +
      body2('M68,59 Q72.4,71 72.4,83 Q70.6,95 63,103 Q68,94 68.4,82 Q68.4,68 65,60 Z', '#3a2a1c') +
      // магма-трещины: светящиеся линии-фигуры
      `<path d="M40,66 L44,76 L40,86 M56,64 L52,74 L57,84 M48,78 L46,90 L50,98" stroke="#ff6a20" stroke-width="1.6" fill="none" opacity=".8" filter="url(#ddGlow)"/>` +
      `<path d="M40,66 L44,76 L40,86 M56,64 L52,74 L57,84" stroke="#ffcf5a" stroke-width=".7" fill="none" opacity=".7"/>` +
      // нагрудник-камень + заклёпки
      body2('M38,62 Q50,58 62,62 L60,74 Q50,70 40,74 Z', '#2c2218') +
      rivet(41, 65) + rivet(59, 65) +
      // пояс + сумка
      `<rect x="32" y="90" width="36" height="6" rx="3" fill="#3a2a14"/>` +
      buckle(50, 93, 6, 5) +
      // голова + рогатый шлем
      `<circle cx="50" cy="40" r="11" fill="#241a14"/>` +
      body2('M42,34 Q39,40 41,46 Q40,39 43.6,35 Z', SH) +
      body2('M56,33 Q60,38 59,45 Q58,38 54.6,34 Z', '#3a2a1c') +
      body2('M40,34 Q40,26 50,24 Q60,26 60,34 L57,32 Q50,29 43,32 Z', '#2c2218') +
      `<path d="M41,30 L34,20 M59,30 L66,20" stroke="#2c2218" stroke-width="3" fill="none" stroke-linecap="round"/>` +
      `<path d="M34,20 L31,16 M66,20 L69,16" stroke="#3a2a1c" stroke-width="2" stroke-linecap="round"/>` +
      eye(45, 38, 1.6, '#ff8a30') + eye(55, 38, 1.6, '#ff8a30') +
      `<path d="M44,46 Q50,49 56,46" stroke="#0a0704" stroke-width="1.6" fill="none"/>` +
      `<path d="M46,46.6 l1,3 M54,46.6 l-1,3" stroke="#ff8a30" stroke-width="1.4" opacity=".7"/>` +
      // правая рука — ПЫЛАЮЩИЙ меч (dd-flame, контракт R 16.3)
      '<g class="dd-arm-r" style="transform-origin:70px 64px;animation-duration:16.3s;animation-delay:-6.9s">' +
      limb('M70,64 L82,56 L88,48', 8, '#241a14') +
      `<circle cx="88.4" cy="47.4" r="2.6" fill="#241a14"/>` +
      '<g transform="translate(89,47) rotate(40)">' +
      '<g class="dd-flame">' +
      `<path d="M-1.4,0 L-1,-16 L0,-22 L1,-16 L1.4,0 Z" fill="url(#ddFlame)" filter="url(#ddFlameGlow)"/>` +
      `<path d="M0,-6 Q2,-10 0,-15 Q-2,-10 0,-6 Z" fill="#ffe9a8" opacity=".9"/>` +
      `<path d="M-3,-4 Q-5,-8 -3,-12" stroke="#ff8a30" stroke-width="1" fill="none" opacity=".7"/>` +
      `<path d="M3,-4 Q5,-8 3,-12" stroke="#ff8a30" stroke-width="1" fill="none" opacity=".7"/>` +
      `</g>` +
      `<path d="M-4,0 Q0,-2 4,0 Q0,-1.2 -4,0 Z" fill="#8a6a30"/>` +
      `<rect x="-1.2" y="0" width="2.4" height="5" rx="1" fill="#3a2a14"/>` +
      `</g></g>` +
      // левая рука — кулак (контракт L 18.4)
      '<g class="dd-arm-l" style="transform-origin:30px 64px;animation-duration:18.4s;animation-delay:-3.3s">' +
      limb('M30,64 L22,78', 8, '#241a14') +
      `<path d="M18,80 Q16,86 20,90 Q26,92 28,86 Q28,80 24,78 Z" fill="#171009"/>` +
      `<path d="M20,80 Q22,84 21,88" stroke="#ff6a20" stroke-width="1" fill="none" opacity=".6"/>` +
      '</g>' +
      rim('M70,58 Q74,71 72,83', .4) + rim('M96,22 Q99,28 96,34', 0),

    // ══ ВРОК (шумящий демон): шипастый воротник-крикун, крылья-нетопырь ══
    vrock: () => sh(30) +
      // тонкие птичьи ноги + талионы
      limb('M45,96 L42,114 L44,128', 5, '#1a141e') + limb('M55,96 L58,114 L56,128', 5, '#1a141e') +
      `<path d="M44,128 l-4,4 M44,128 l0,5 M44,128 l4,4 M56,128 l4,4 M56,128 l0,5 M56,128 l-4,4" stroke="#b8a0c8" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
      // торс + воронка-ворота на груди
      body('M40,58 Q50,52 60,58 L62,82 Q58,98 50,100 Q42,98 38,82 Z') +
      body2('M40,60 Q38,70 38,82 Q40,92 45,98 Q40.4,90 40.4,80 Q40.4,68 42.4,61 Z', SH) +
      body2('M59,59 Q61,69 61,81 Q59.6,91 54,97 Q58.6,90 58.6,80 Q58.6,68 56.6,60 Z', '#2a2030') +
      `<path d="M46,66 Q50,72 54,66 Q52,74 50,74.6 Q48,74 46,66 Z" fill="#0d0906"/>` +
      // ШИПАСТЫЙ ВОРОТНИК-крикун: ring из острых шипов (деталь vrok)
      body2('M38,56 Q50,50 62,56 L60,62 Q50,57 40,62 Z', '#3a2438') +
      `<path d="M40,57 L36,50 M44,55 L42,47 M50,54 L50,45 M56,55 L58,47 M60,57 L64,50" stroke="#3a2438" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
      `<path d="M36,50 L34,46 M42,47 L41,43 M50,45 L50,41 M58,47 L59,43 M64,50 L66,46" stroke="#4a3048" stroke-width="1.4" stroke-linecap="round"/>` +
      // крылья-нетопыри (контракты WL/WR 16.3, пивот 40/60,58)
      '<g class="dd-wing-l" style="transform-origin:40px 58px;animation-duration:16.3s;animation-delay:-4.2s">' +
      body2('M40,58 Q26,42 14,44 Q20,50 14,56 Q22,54 18,62 Q26,58 40,66 Z', '#241a26') +
      `<path d="M40,58 Q28,46 16,45 M40,60 Q30,54 20,56" stroke="#3a2c3e" stroke-width="1" fill="none"/>` +
      rim('M40,58 Q26,42 14,44', .35, '#7a5a9a') +
      '</g>' +
      '<g class="dd-wing-r" style="transform-origin:60px 58px;animation-duration:16.3s;animation-delay:-4.2s">' +
      body2('M60,58 Q74,42 86,44 Q80,50 86,56 Q78,54 82,62 Q74,58 60,66 Z', '#2a2030') +
      `<path d="M60,58 Q72,46 84,45 M60,60 Q70,54 80,56" stroke="#42344a" stroke-width="1" fill="none"/>` +
      rim('M60,58 Q74,42 86,44', .4, '#7a5a9a') +
      '</g>' +
      // руки-когти (контракты AL 40,60 14.3 / AR 60,60 15.6)
      '<g class="dd-arm-l" style="transform-origin:40px 60px;animation-duration:14.3s;animation-delay:-5.4s">' +
      limb('M40,60 L32,70 L30,82', 4.5, '#1a141e') + claws(27, 82, '#b8a0c8') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:60px 60px;animation-duration:15.6s;animation-delay:-1.8s">' +
      limb('M60,60 L68,70 L70,82', 4.5, '#1a141e') + claws(67, 82, '#b8a0c8') +
      '</g>' +
      // голова: острая морда, уши-рога, клыки, фиолетовые глаза
      body2('M42,40 Q42,32 50,31 Q58,32 58,40 L55,46 Q50,43 45,46 Z', '#1a141e') +
      `<path d="M43,34 L36,26 M57,34 L64,26" stroke="#1a141e" stroke-width="2.6" fill="none" stroke-linecap="round"/>` +
      `<path d="M36,26 L33,22 M64,26 L67,22" stroke="#241a26" stroke-width="1.6" stroke-linecap="round"/>` +
      body2('M45,44 Q50,48 55,44 L54,48 Q50,50 46,48 Z', '#0d0906') +
      `<path d="M46,45.6 l1,3 M54,45.6 l-1,3" stroke="#d8c0e8" stroke-width="1.3"/>` +
      eye(46, 38, 1.5, '#d06aff') + eye(54, 38, 1.5, '#d06aff') +
      rim('M58,32 L58,40', .35, '#7a5a9a'),

    // ══ ХЭЗРОУ: раздутое тело-жаба, бородавки, малые глаза на макушке ══
    hezrou: () => sh(38) +
      // лапы-жабьи: широкие, перепонки
      limb('M38,104 L32,120 L34,134', 10, '#20281a') + limb('M62,104 L68,120 L66,134', 10, '#20281a') +
      `<path d="M28,134 L40,134 M60,134 L72,134" stroke="#171009" stroke-width="4.6" stroke-linecap="round"/>` +
      `<path d="M31,132 l-2,3 M35,132 l0,3 M39,132 l2,3 M61,132 l-2,3 M65,132 l0,3 M69,132 l2,3" stroke="#171009" stroke-width="1.4" fill="none"/>` +
      // раздутое брюхо-сфера + складки + бородавки
      body('M28,62 Q50,48 72,62 Q80,86 70,106 Q50,116 30,106 Q20,86 28,62 Z') +
      body2('M28,64 Q24.6,76 24.6,88 Q26.6,100 34,107 Q28.4,98 28.4,86 Q28.4,72 31,65 Z', SH) +
      body2('M70,63 Q74.4,75 74.4,87 Q72.6,99 66,107 Q71,98 71.4,86 Q71.4,73 68,64 Z', '#2c3624') +
      `<path d="M34,84 Q50,94 66,84 M36,96 Q50,104 64,96" stroke="#141a10" stroke-width="1.6" fill="none"/>` +
      `<circle cx="40" cy="76" r="2.6" fill="#2c3624"/><circle cx="39.4" cy="75.2" r=".8" fill="#3a4630"/>` +
      `<circle cx="60" cy="80" r="2.2" fill="#2c3624"/><circle cx="59.4" cy="79.2" r=".7" fill="#3a4630"/>` +
      `<circle cx="50" cy="92" r="2.4" fill="#2c3624"/><circle cx="45" cy="70" r="1.8" fill="#2c3624"/><circle cx="56" cy="72" r="1.6" fill="#2c3624"/>` +
      // руки: толстые, перепончатые когти (контракты AL 32,70 15.0 / AR 68,70 16.3)
      '<g class="dd-arm-l" style="transform-origin:32px 70px;animation-duration:15.0s;animation-delay:-6.6s">' +
      limb('M32,70 L22,84 L24,100', 7, '#20281a') +
      `<path d="M24,100 l-4,5 M24,100 l0,6 M24,100 l4,5 M24,100 l-2,-4.6" stroke="#a8b088" stroke-width="1.5" fill="none" stroke-linecap="round"/>` +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:68px 70px;animation-duration:16.3s;animation-delay:-2.7s">' +
      limb('M68,70 L78,84 L76,100', 7, '#20281a') +
      `<path d="M76,100 l4,5 M76,100 l0,6 M76,100 l-4,5 M76,100 l2,-4.6" stroke="#a8b088" stroke-width="1.5" fill="none" stroke-linecap="round"/>` +
      '</g>' +
      // голова: широкая, приплюснутая, МАЛЫЕ глаза на макушке, пасть-рот
      body2('M38,52 Q38,42 50,41 Q62,42 62,52 L60,60 Q50,56 40,60 Z', '#232a1a') +
      body2('M40,46 Q38,52 40,58 Q39,51 42.6,47 Z', SH) +
      `<circle cx="44" cy="44" r="1.6" fill="#0d0906"/><circle cx="56" cy="44" r="1.6" fill="#0d0906"/>` +
      eye(44, 44, 1.1, '#ffb03a') + eye(56, 44, 1.1, '#ffb03a') +
      `<path d="M28,44 L34,42 M72,44 L66,42" stroke="#232a1a" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
      // пасть: широкая ухмылка с зубами
      `<path d="M40,56 Q50,62 60,56 Q58,60 50,60.6 Q42,60 40,56 Z" fill="#0d0906"/>` +
      `<path d="M43,57.4 l1,2.6 M47,58.6 l.6,2.6 M53,58.6 l-.6,2.6 M57,57.4 l-1,2.6" stroke="#c8d0a8" stroke-width="1.2"/>` +
      rim('M70,63 Q74.4,75 74.4,87', .4, '#8a9a5a'),

    // ══ КОРNUГОН (cornugon): рогатый дьявол, копыта, кулак + краб-клешня, шипастый хвост ══
    cornugon: () => sh(34) +
      // хвост: шипастый с жалом (статичный изгиб)
      `<path d="M62,104 Q76,112 82,102 Q86,94 82,88" fill="none" stroke="#1d130c" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M66,104 L68,99 M74,106 L76,101 M81,102 L85,99" stroke="#2c1c12" stroke-width="1.8" fill="none"/>` +
      body2('M82,88 L88,84 L83,92 Z', '#1d130c') +
      // ноги-копыта
      limb('M44,100 L42,118 L42,132', 8, '#1d130c') + limb('M56,100 L58,118 L58,132', 8, '#1d130c') +
      `<path d="M38,132 L46,132 L46,136 L38,136 Z M54,132 L62,132 L62,136 L54,136 Z" fill="#0a0704"/>` +
      // мускулистый торс + пластины-кубыши
      body('M34,58 Q50,48 66,58 L68,82 Q64,102 50,104 Q36,102 32,82 Z') +
      body2('M34,60 Q31,71 31,82 Q33,94 40,101 Q34.4,92 34.4,81 Q34.4,69 37,61 Z', SH) +
      body2('M65,59 Q68,70 68,81 Q66,93 59,100 Q64.6,92 64.6,81 Q64.6,69 62,60 Z', '#2c1810') +
      `<path d="M40,68 Q50,72 60,68 M40,78 Q50,82 60,78 M42,88 Q50,91 58,88" stroke="#0e0a06" stroke-width="1.3" fill="none" opacity=".7"/>` +
      body2('M38,60 Q44,56 48,60 L46,68 Q42,66 38,66 Z', '#241a10') +
      body2('M62,60 Q56,56 52,60 L54,68 Q58,66 62,66 Z', '#241a10') +
      // левая рука — кулак (контракт L 34,60 14.3)
      '<g class="dd-arm-l" style="transform-origin:34px 60px;animation-duration:14.3s;animation-delay:-3.9s">' +
      limb('M34,60 L26,72', 7, '#1d130c') +
      `<path d="M22,74 Q20,80 24,84 Q30,86 32,80 Q32,74 28,72 Z" fill="#17100b"/>` +
      `<path d="M24,76 l6,4 M23,80 l6,4" stroke="#2c1c12" stroke-width="1.3" fill="none"/>` +
      '</g>' +
      // правая рука — КРАБ-клешня (контракт R 66,60 17.0)
      '<g class="dd-arm-r" style="transform-origin:66px 60px;animation-duration:17.0s;animation-delay:-7.5s">' +
      limb('M66,60 L78,54', 7, '#1d130c') +
      // клешня: два рога-чувашка
      body2('M78,54 Q88,46 92,52 Q88,54 84,58 Z', '#2c1c12') +
      body2('M78,54 Q86,58 88,66 Q82,64 78,60 Z', '#241610') +
      `<path d="M84,58 Q90,52 92,52" stroke="#3a2418" stroke-width="1" fill="none"/>` +
      `<circle cx="80" cy="55" r="1.6" fill="#0a0704"/>` +
      '</g>' +
      // голова: задние рога, клыки, глаза
      `<circle cx="50" cy="40" r="10.5" fill="#1d130c"/>` +
      body2('M42,34 Q39,40 41,46 Q40,39 43.6,35 Z', SH) +
      body2('M56,33 Q60,38 59,45 Q58,38 54.6,34 Z', '#2c1810') +
      `<path d="M42,32 L34,22 M58,32 L66,22" stroke="#1d130c" stroke-width="3" fill="none" stroke-linecap="round"/>` +
      `<path d="M34,22 Q31,18 32,14 M66,22 Q69,18 68,14" stroke="#2c1c12" stroke-width="2.2" fill="none" stroke-linecap="round"/>` +
      eye(45, 38, 1.5, '#ff5a3a') + eye(55, 38, 1.5, '#ff5a3a') +
      `<path d="M44,46 Q50,49 56,46" stroke="#0a0704" stroke-width="1.5" fill="none"/>` +
      `<path d="M45,46.6 l1,3.4 M55,46.6 l-1,3.4" stroke="#d8cba8" stroke-width="1.6"/>` +
      rim('M66,58 L68,82', .4) + rim('M66,22 L68,14', .35),

    // ══ ГЛАБРЕЗУ: 4 руки (верх-когти, низ-клешни), крылья, усики-лицо ══
    glabrezu: () => sh(34) +
      // задние ноги + копыта
      limb('M44,102 L42,118 L42,132', 8, '#1c1626') + limb('M56,102 L58,118 L58,132', 8, '#1c1626') +
      `<path d="M38,132 L46,132 L46,136 L38,136 Z M54,132 L62,132 L62,136 L54,136 Z" fill="#0a0704"/>` +
      // торс + брюшные пластины
      body('M36,56 Q50,48 64,56 L66,84 Q62,104 50,106 Q38,104 34,84 Z') +
      body2('M36,58 Q33,70 33,84 Q35,96 42,103 Q36.4,94 36.4,82 Q36.4,68 39,59 Z', SH) +
      body2('M63,57 Q66,69 66,83 Q64,95 57,102 Q62.6,93 62.6,82 Q62.6,68 60,58 Z', '#2a2038') +
      `<path d="M40,70 Q50,74 60,70 M40,80 Q50,84 60,80 M42,90 Q50,93 58,90" stroke="#0e0a14" stroke-width="1.3" fill="none" opacity=".7"/>` +
      // крылья (контракты WL/WR 17.7, пивот 32/68,54)
      '<g class="dd-wing-l" style="transform-origin:32px 54px;animation-duration:17.7s;animation-delay:-5.1s">' +
      body2('M32,54 Q18,40 8,44 Q14,50 8,56 Q16,54 12,62 Q22,58 32,64 Z', '#241c30') +
      `<path d="M32,54 Q20,44 10,45 M32,56 Q22,52 14,55" stroke="#33294a" stroke-width="1" fill="none"/>` +
      rim('M32,54 Q18,40 8,44', .35, '#7a5aaa') +
      '</g>' +
      '<g class="dd-wing-r" style="transform-origin:68px 54px;animation-duration:17.7s;animation-delay:-5.1s">' +
      body2('M68,54 Q82,40 92,44 Q86,50 92,56 Q84,54 88,62 Q78,58 68,64 Z', '#2a2038') +
      `<path d="M68,54 Q80,44 90,45 M68,56 Q78,52 86,55" stroke="#3a2e52" stroke-width="1" fill="none"/>` +
      rim('M68,54 Q82,40 92,44', .4, '#7a5aaa') +
      '</g>' +
      // ВЕРХНЯЯ пара рук — когти (контракты ALверх 32,58 15.0 / ARверх 68,58 16.3)
      '<g class="dd-arm-l" style="transform-origin:32px 58px;animation-duration:15.0s;animation-delay:-2.4s">' +
      limb('M32,58 L22,66 L20,76', 5, '#1c1626') + claws(17, 76, '#a898c8') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:68px 58px;animation-duration:16.3s;animation-delay:-8.1s">' +
      limb('M68,58 L78,66 L80,76', 5, '#1c1626') + claws(77, 76, '#a898c8') +
      '</g>' +
      // НИЖНЯЯ пара рук — клешни (контракты ALниз 30,76 18.4 / ARниз 70,76 18.4)
      '<g class="dd-arm-l" style="transform-origin:30px 76px;animation-duration:18.4s;animation-delay:-6.0s">' +
      limb('M30,76 L22,86', 5.5, '#1c1626') +
      body2('M22,86 Q14,88 12,94 Q18,92 22,90 Z', '#241c30') +
      body2('M22,86 Q20,94 24,98 Q24,92 24,88 Z', '#1c1626') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:70px 76px;animation-duration:18.4s;animation-delay:-6.0s">' +
      limb('M70,76 L78,86', 5.5, '#1c1626') +
      body2('M78,86 Q86,88 88,94 Q82,92 78,90 Z', '#2a2038') +
      body2('M78,86 Q80,94 76,98 Q76,92 76,88 Z', '#1c1626') +
      '</g>' +
      // голова: маленькая, усики-мантия, рога, глаза
      `<circle cx="50" cy="42" r="9" fill="#1c1626"/>` +
      body2('M43,36 Q41,42 43,48 Q42,41 45,37 Z', SH) +
      `<path d="M44,34 L38,26 M56,34 L62,26" stroke="#1c1626" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
      eye(46, 40, 1.5, '#c89aff') + eye(54, 40, 1.5, '#c89aff') +
      // усики-пальпи (лицо-амфипод)
      `<path d="M46,48 Q44,54 46,58 M50,49 Q50,55 50,59 M54,48 Q56,54 54,58" stroke="#1c1626" stroke-width="2" fill="none" stroke-linecap="round"/>` +
      `<path d="M46,58 l-1.6,2.4 M50,59 l0,2.6 M54,58 l1.6,2.4" stroke="#2a2038" stroke-width="1.2" fill="none"/>` +
      rim('M66,56 L66,84', .4, '#7a5aaa'),
    // ══ НАЛФЕШНИ: чревоугодное чудовище-кабан, клыки-бивни вверх, крылья-нетопырь ══
    nalfeshnee: () => sh(42) +
      // копыта
      limb('M42,106 L40,122 L40,133', 10, '#241208') + limb('M58,106 L60,122 L60,133', 10, '#241208') +
      `<path d="M35,133 L44,133 L44,136 L35,136 Z M56,133 L65,133 L65,136 L56,136 Z" fill="#0a0704"/>` +
      // чрево-сфера + складки + пупок
      body('M28,60 Q50,46 72,60 Q80,86 70,106 Q50,116 30,106 Q20,86 28,60 Z') +
      body2('M28,62 Q24.6,74 24.6,88 Q26.6,100 34,107 Q28.4,98 28.4,86 Q28.4,72 31,63 Z', SH) +
      body2('M70,61 Q74.4,73 74.4,87 Q72.6,99 66,107 Q71,98 71.4,86 Q71.4,72 68,62 Z', '#3a2010') +
      `<path d="M34,84 Q50,94 66,84 M36,96 Q50,104 64,96" stroke="#140a04" stroke-width="1.6" fill="none"/>` +
      `<circle cx="50" cy="90" r="1.8" fill="#140a04"/>` +
      // крылья (контракты WL/WR 18.4, пивот 30/70,58)
      '<g class="dd-wing-l" style="transform-origin:30px 58px;animation-duration:18.4s;animation-delay:-3.3s">' +
      body2('M30,58 Q16,42 6,46 Q12,52 6,58 Q14,56 10,64 Q20,60 30,66 Z', '#241208') +
      `<path d="M30,58 Q18,46 8,47 M30,60 Q20,54 12,57" stroke="#331a0c" stroke-width="1" fill="none"/>` +
      rim('M30,58 Q16,42 6,46', .35, '#7a4a20') +
      '</g>' +
      '<g class="dd-wing-r" style="transform-origin:70px 58px;animation-duration:18.4s;animation-delay:-3.3s">' +
      body2('M70,58 Q84,42 94,46 Q88,52 94,58 Q86,56 90,64 Q80,60 70,66 Z', '#2c1608') +
      `<path d="M70,58 Q82,46 92,47 M70,60 Q80,54 88,57" stroke="#3a2010" stroke-width="1" fill="none"/>` +
      rim('M70,58 Q84,42 94,46', .4, '#7a4a20') +
      '</g>' +
      // короткие руки-когти (контракты AL 30,66 15.6 / AR 70,66 17.0)
      '<g class="dd-arm-l" style="transform-origin:30px 66px;animation-duration:15.6s;animation-delay:-4.5s">' +
      limb('M30,66 L22,76 L22,86', 6, '#241208') + claws(19, 86, '#d8cba8') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:70px 66px;animation-duration:17.0s;animation-delay:-9.0s">' +
      limb('M70,66 L78,76 L78,86', 6, '#241208') + claws(75, 86, '#d8cba8') +
      '</g>' +
      // голова-кабан: тяжёлая, рыло, КЛЫКИ-бивни вверх, малые глаза, уши
      body2('M38,48 Q38,38 50,37 Q62,38 62,48 L60,58 Q50,54 40,58 Z', '#241208') +
      body2('M40,42 Q38,48 40,54 Q39,47 42.6,43 Z', SH) +
      body2('M58,41 Q62,46 61,53 Q60,46 56,42 Z', '#3a2010') +
      `<path d="M40,40 L34,34 M60,40 L66,34" stroke="#241208" stroke-width="2.6" fill="none" stroke-linecap="round"/>` +
      // рыло + ноздри
      body2('M44,52 Q50,50 56,52 L55,58 Q50,60 45,58 Z', '#1c0e06') +
      `<circle cx="47.4" cy="55" r=".9" fill="#0a0704"/><circle cx="52.6" cy="55" r=".9" fill="#0a0704"/>` +
      // клыки-бивни ВВЕРХ из нижней челюсти
      `<path d="M44,56 L41,46 M56,56 L59,46" stroke="#d8cba8" stroke-width="2.6" fill="none" stroke-linecap="round"/>` +
      `<path d="M41,46 L40.4,42 M59,46 L59.6,42" stroke="#f0e6c8" stroke-width="1.4" stroke-linecap="round"/>` +
      eye(45, 45, 1.3, '#ff7a3a') + eye(55, 45, 1.3, '#ff7a3a') +
      rim('M70,61 Q74.4,73 74.4,87', .4, '#7a4a20'),

    // ══ ЛЕДЯНОЙ ДЬЯВОЛ: хитиновые шпоры-льдинки, жало-хвост, морозное пламя ══
    icedevil: () => sh(30) +
      // хвост-жало (dd-tail 56,100 12.6)
      '<g class="dd-tail" style="transform-origin:56px 100px;animation-duration:12.6s;animation-delay:-4.8s">' +
      `<path d="M56,100 Q70,104 78,94 Q84,86 80,78" fill="none" stroke="#22323c" stroke-width="5.5" stroke-linecap="round"/>` +
      `<path d="M60,100 L62,95 M68,100 L71,95 M76,94 L80,91" stroke="#1e2c36" stroke-width="1.8" fill="none"/>` +
      body2('M80,78 L86,72 L81,82 Z', '#3a5a6a') +
      `<path d="M80,78 L85,73" stroke="#7ab8d0" stroke-width="1" opacity=".7"/>` +
      '</g>' +
      // ноги + копыта
      limb('M44,100 L42,118 L42,132', 7.5, '#22323c') + limb('M56,100 L58,118 L58,132', 7.5, '#22323c') +
      `<path d="M38,132 L46,132 L46,136 L38,136 Z M54,132 L62,132 L62,136 L54,136 Z" fill="#0a0704"/>` +
      // торс + ледяные шпоры-грива на спине/плечах
      body('M36,58 Q50,50 64,58 L66,84 Q62,102 50,104 Q38,102 34,84 Z') +
      body2('M36,60 Q33,71 33,84 Q35,95 42,101 Q36.4,93 36.4,82 Q36.4,69 39,61 Z', SH) +
      body2('M63,59 Q66,70 66,83 Q64,94 57,101 Q62.6,93 62.6,82 Q62.6,69 60,60 Z', '#2c4252') +
      // шпоры-льдинки (фигуры-треугольники) по спине
      `<path d="M36,60 L30,52 L38,58 Z M38,70 L31,64 L39,68 Z M40,82 L34,78 L41,80 Z" fill="#3a5a6a"/>` +
      `<path d="M64,60 L70,52 L62,58 Z M62,70 L69,64 L61,68 Z" fill="#4a6a7c"/>` +
      `<path d="M30,52 L34,58 M64,58 L70,52" stroke="#7ab8d0" stroke-width=".8" opacity=".6"/>` +
      // руки-когти льда (контракты AL 38,60 14.3 / AR 62,60 15.6)
      '<g class="dd-arm-l" style="transform-origin:38px 60px;animation-duration:14.3s;animation-delay:-6.9s">' +
      limb('M38,60 L30,70 L28,80', 5, '#22323c') + claws(25, 80, '#a8d8ea') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:62px 60px;animation-duration:15.6s;animation-delay:-2.1s">' +
      limb('M62,60 L70,70 L72,80', 5, '#22323c') + claws(69, 80, '#a8d8ea') +
      '</g>' +
      // голова: рога, морозное дыхание (dd-ember холодный), глаза
      `<circle cx="50" cy="42" r="9.5" fill="#1e2c36"/>` +
      body2('M43,36 Q41,42 43,48 Q42,41 45,37 Z', SH) +
      `<path d="M43,34 L36,24 M57,34 L64,24" stroke="#1e2c36" stroke-width="2.8" fill="none" stroke-linecap="round"/>` +
      `<path d="M36,24 L33,20 M64,24 L67,20" stroke="#2c4252" stroke-width="1.8" stroke-linecap="round"/>` +
      eye(46, 40, 1.5, '#9fd0ff') + eye(54, 40, 1.5, '#9fd0ff') +
      `<path d="M45,47 Q50,50 55,47" stroke="#0a0704" stroke-width="1.4" fill="none"/>` +
      // морозное выдыхание: холодные угольки
      `<circle cx="42" cy="50" r="1.5" fill="#9fd0ff" opacity=".5" class="dd-ember"/><circle cx="38" cy="52" r="1.2" fill="#bfe8ff" opacity=".4" class="dd-ember2"/><circle cx="45" cy="53" r="1" fill="#7ab8d0" opacity=".45" class="dd-ember2"/>` +
      rim('M64,58 L66,84', .4, '#5a8aaa') + rim('M36,24 L33,20', .35, '#7ab8d0'),

    // ══РЫЦАРЬ СМЕРТИ: чёрные латы, клык-шлем, зелёный клинок, руны-иероглифы══
    deathknight: () => sh(34) +
      // ноги-латные + набедренные пластины
      limb('M44,96 L42,116 L40,133', 8, '#14100e') + limb('M56,96 L58,116 L60,133', 8, '#14100e') +
      body2('M36,92 L48,92 L46,104 L38,104 Z', '#1a1512') + body2('M52,92 L64,92 L62,104 L54,104 Z', '#171310') +
      `<path d="M34,128 L46,128 L46,136 L33,136 Z M54,128 L66,128 L67,136 L54,136 Z" fill="#0a0704"/>` +
      // торс-кираса + пластины
      body('M36,56 Q50,48 64,56 L66,80 Q62,96 50,98 Q38,96 34,80 Z') +
      body2('M36,58 Q33,68 33,80 Q35,90 42,96 Q36.4,88 36.4,78 Q36.4,66 39,59 Z', SH) +
      body2('M63,57 Q66,67 66,79 Q64,89 57,95 Q62.6,87 62.6,78 Q62.6,66 60,58 Z', '#241e1a') +
      `<path d="M50,58 L50,92" stroke="#0a0704" stroke-width="1.2" opacity=".7"/>` +
      `<path d="M40,66 Q50,70 60,66 M40,76 Q50,80 60,76" stroke="#0a0704" stroke-width="1.1" fill="none" opacity=".6"/>` +
      // плащ-лохмотья сзади
      body2('M36,58 Q30,74 32,94 L36,88 L38,98 L42,90 Q38,74 40,60 Z', '#1a1214') +
      body2('M64,58 Q70,74 68,94 L64,88 L62,98 L58,90 Q62,74 60,60 Z', '#150e10') +
      // правая рука — двуручный меч с зелёным лезвием (контракт R 64,58 17.0)
      '<g class="dd-arm-r" style="transform-origin:64px 58px;animation-duration:17.0s;animation-delay:-4.8s">' +
      limb('M64,58 L76,50 L82,42', 6, '#14100e') +
      `<circle cx="82.4" cy="41.4" r="2.4" fill="#14100e"/>` +
      `<g transform="translate(83,41) rotate(38)">` +
      `<path d="M-1.6,0 L-1.2,-20 L0,-27 L1.2,-20 L1.6,0 Z" fill="#171310" stroke="#9fffb0" stroke-width=".9" stroke-linejoin="round"/>` +
      `<path d="M0,-4 L0,-24" stroke="#9fffb0" stroke-width=".8" opacity=".7" filter="url(#ddGlow)"/>` +
      `<path d="M-4,0 Q0,-2 4,0 Q0,-1.2 -4,0 Z" fill="#2a2418"/>` +
      `<rect x="-1.3" y="0" width="2.6" height="6" rx="1" fill="#241a10"/>` +
      `<circle cx="0" cy="7.2" r="1.5" fill="#5a8a5a"/>` +
      `</g></g>` +
      // левая рука — щит с руной (контракт L 36,58 15.6)
      '<g class="dd-arm-l" style="transform-origin:36px 58px;animation-duration:15.6s;animation-delay:-8.4s">' +
      limb('M36,58 L28,66', 6, '#14100e') +
      body2('M18,56 Q28,50 34,60 L34,80 Q28,92 25,96 Q18,86 16,72 Z', '#1a1512') +
      body2('M19,58 Q22,54 25.6,53.6 L24,92 Q20.6,86 18.6,72 Z', SH) +
      `<path d="M20.6,60 Q26,55 31.4,61" stroke="#3a3226" stroke-width="1.2" fill="none"/>` +
      // руна-иероглиф (светящийся знак)
      `<path d="M25,66 L25,80 M25,66 L29,71 M25,73 L29,78" stroke="#5a8a5a" stroke-width="1.4" fill="none" filter="url(#ddGlow)"/>` +
      rivet(20, 62) + rivet(30, 62) + rivet(25, 90) +
      '</g>' +
      // шлем-клык с зелёной щелью + рога
      body2('M41,40 Q41,24 50,22 Q59,24 59,40 L56,44 Q50,40 44,44 Z', '#171310') +
      body2('M42,36 L45,36.6 L44.4,43 L42.4,41.6 Z', '#1d1814') +
      body2('M58,36 L55,36.6 L55.6,43 L57.6,41.6 Z', '#201a16') +
      `<path d="M43,33 L36,24 M57,33 L64,24" stroke="#171310" stroke-width="2.8" fill="none" stroke-linecap="round"/>` +
      `<rect x="43" y="33" width="14" height="3" rx="1.4" fill="#0a0704"/>` +
      eye(46.6, 34.5, 1.2, '#8aff9a') + eye(53.4, 34.5, 1.2, '#8aff9a') +
      `<path d="M46,40 Q50,43 54,40" stroke="#0a0704" stroke-width="1.2" fill="none"/>` +
      // души-угольки (dd-ember зелёные)
      `<circle cx="30" cy="70" r="1.5" fill="#8aff9a" opacity=".5" class="dd-ember"/><circle cx="72" cy="60" r="1.3" fill="#8aff9a" opacity=".45" class="dd-ember2"/><circle cx="50" cy="100" r="1.2" fill="#8aff9a" opacity=".4" class="dd-ember"/>` +
      rim('M63,57 Q66,67 66,79', .4, '#5a8a5a') + rim('M36,24 L33,20', 0),

    // ══ ПИТ-ФЕНД (pitfiend): огненная грива, венец-рога, крылья, хвост с жалом ══
    pitfiend: () => sh(40) +
      // хвост с жалом (dd-tail 58,104 12.6)
      '<g class="dd-tail" style="transform-origin:58px 104px;animation-duration:12.6s;animation-delay:-6.3s">' +
      `<path d="M58,104 Q74,110 82,98 Q88,88 84,80" fill="none" stroke="#2a1210" stroke-width="6" stroke-linecap="round"/>` +
      `<path d="M62,104 L64,98 M72,106 L75,100 M81,100 L86,97" stroke="#20100e" stroke-width="2" fill="none"/>` +
      body2('M84,80 L90,74 L85,84 Z', '#2a1210') +
      `<path d="M84,80 L89,75" stroke="#ff6a30" stroke-width="1" opacity=".6"/>` +
      '</g>' +
      // ноги-копыта
      limb('M42,104 L40,120 L40,133', 10, '#2a1210') + limb('M58,104 L60,120 L60,133', 10, '#2a1210') +
      `<path d="M35,133 L44,133 L44,136 L35,136 Z M56,133 L65,133 L65,136 L56,136 Z" fill="#0a0704"/>` +
      // могучий торс + грудная пластина
      body('M32,58 Q50,46 68,58 L72,84 Q68,106 50,108 Q32,106 28,84 Z') +
      body2('M32,60 Q28.6,72 28.6,84 Q30.6,98 38,105 Q32.4,96 32.4,83 Q32.4,69 35,61 Z', SH) +
      body2('M67,59 Q71.4,71 71.4,83 Q69.6,97 62,105 Q67.6,96 67.6,83 Q67.6,69 64,60 Z', '#3a1a14') +
      body2('M40,64 Q50,60 60,64 L58,78 Q50,74 42,78 Z', '#241010') +
      `<path d="M40,70 Q50,74 60,70 M42,82 Q50,86 58,82" stroke="#140808" stroke-width="1.4" fill="none" opacity=".7"/>` +
      // крылья (контракты WL/WR 18.4, пивот 32/68,54)
      '<g class="dd-wing-l" style="transform-origin:32px 54px;animation-duration:18.4s;animation-delay:-2.7s">' +
      body2('M32,54 Q16,38 4,42 Q10,48 4,54 Q12,52 8,60 Q18,56 32,62 Z', '#241012') +
      `<path d="M32,54 Q18,42 6,43 M32,56 Q20,50 10,53" stroke="#331416" stroke-width="1" fill="none"/>` +
      rim('M32,54 Q16,38 4,42', .35, '#8a3a20') +
      '</g>' +
      '<g class="dd-wing-r" style="transform-origin:68px 54px;animation-duration:18.4s;animation-delay:-2.7s">' +
      body2('M68,54 Q84,38 96,42 Q90,48 96,54 Q88,52 92,60 Q82,56 68,62 Z', '#2c1214') +
      `<path d="M68,54 Q82,42 94,43 M68,56 Q80,50 90,53" stroke="#3a1618" stroke-width="1" fill="none"/>` +
      rim('M68,54 Q84,38 96,42', .4, '#8a3a20') +
      '</g>' +
      // руки-когти (контракты AL 30,58 15.6 / AR 70,58 17.0)
      '<g class="dd-arm-l" style="transform-origin:30px 58px;animation-duration:15.6s;animation-delay:-5.1s">' +
      limb('M30,58 L20,68 L18,80', 6, '#2a1210') + claws(15, 80, '#d8b48a') +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:70px 58px;animation-duration:17.0s;animation-delay:-9.3s">' +
      limb('M70,58 L80,68 L82,80', 6, '#2a1210') + claws(79, 80, '#d8b48a') +
      '</g>' +
      // ОГНЕННАЯ ГРИВА (dd-flame) вокруг головы
      '<g class="dd-flame" style="transform-origin:50px 40px">' +
      `<path d="M38,44 Q34,34 38,26 Q40,34 42,30 Q42,22 46,18 Q46,26 50,22 Q50,14 54,18 Q54,26 58,22 Q60,28 62,26 Q64,34 60,44 Z" fill="#7a2c08" opacity=".85"/>` +
      `<path d="M42,42 Q40,34 44,28 Q45,34 48,31 Q48,24 51,27 Q52,32 55,29 Q57,34 56,42 Z" fill="#c85a10" opacity=".8"/>` +
      `</g>` +
      // голова: венец-рога, клыки, глаза
      `<circle cx="50" cy="40" r="10" fill="#20100e"/>` +
      body2('M42,34 Q40,40 42,46 Q41,39 44.6,35 Z', SH) +
      `<path d="M42,32 L34,20 M50,30 L50,18 M58,32 L66,20" stroke="#20100e" stroke-width="3" fill="none" stroke-linecap="round"/>` +
      `<path d="M34,20 L31,15 M50,18 L50,13 M66,20 L69,15" stroke="#2c1210" stroke-width="2" stroke-linecap="round"/>` +
      eye(45.5, 38, 1.6, '#ff4a2a') + eye(54.5, 38, 1.6, '#ff4a2a') +
      `<path d="M44,46 Q50,49 56,46" stroke="#0a0704" stroke-width="1.5" fill="none"/>` +
      `<path d="M45,46.6 l1,3.4 M55,46.6 l-1,3.4" stroke="#d8b48a" stroke-width="1.6"/>` +
      // угольки
      `<circle cx="34" cy="52" r="1.4" fill="#ff8a30" opacity=".5" class="dd-ember"/><circle cx="68" cy="48" r="1.2" fill="#ff8a30" opacity=".45" class="dd-ember2"/>`,

    // ══ ПАДАЛЬЩИК: сгорбленный падальщик-гиена, висячее рыло, ржавые когти ══
    padalshchik: () => sh(30) +
      // тонкие задние ноги
      limb('M44,100 L40,116 L42,132', 6, '#171009') + limb('M56,100 L60,116 L58,132', 6, '#171009') +
      `<path d="M38,132 L46,132 M54,132 L62,132" stroke="#0a0704" stroke-width="3.4" stroke-linecap="round"/>` +
      // сгорбленный торс: горб + тощие пластины
      body('M36,62 Q50,48 66,60 Q72,80 64,98 Q50,104 38,98 Q30,80 36,62 Z') +
      body2('M36,64 Q32,74 32,84 Q34,94 40,99 Q35,92 35,82 Q35,70 38,65 Z', SH) +
      body2('M64,62 Q69,72 69,84 Q67,94 60,99 Q65,92 65,82 Q65,70 62,63 Z', '#2a1c12') +
      // горб-пик
      body2('M44,52 Q52,46 60,52 Q54,50 48,54 Z', '#241a10') +
      `<path d="M42,70 Q46,74 45,80 M58,68 Q55,74 56,80" stroke="#0d0906" stroke-width="1.2" fill="none" opacity=".7"/>` +
      // рваная шкура-накидка
      body2('M38,62 Q34,72 36,84 L40,80 L42,88 Q38,74 40,64 Z', '#1c1410') +
      // руки-когти (контракты AL 36,72 14.2 / AR 64,72 15.8)
      '<g class="dd-arm-l" style="transform-origin:36px 72px;animation-duration:14.2s;animation-delay:-4.4s">' +
      limb('M36,72 L28,84 L28,96', 5, '#171009') +
      `<path d="M28,96 l-3,4 M28,96 l0,5 M28,96 l3,4" stroke="#8a7a5a" stroke-width="1.5" fill="none" stroke-linecap="round"/>` +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:64px 72px;animation-duration:15.8s;animation-delay:-9.1s">' +
      limb('M64,72 L72,84 L72,96', 5, '#171009') +
      `<path d="M72,96 l3,4 M72,96 l0,5 M72,96 l-3,4" stroke="#8a7a5a" stroke-width="1.5" fill="none" stroke-linecap="round"/>` +
      '</g>' +
      // голова: висячее рыло-гиена, малые глаза, уши, клыки
      body2('M40,52 Q40,44 48,43 Q56,43 57,50 L54,58 Q46,60 42,56 Z', '#171009') +
      body2('M42,54 Q38,58 36,64 Q40,62 43,58 Z', '#1c1410') +  // рыло вниз
      `<path d="M36,64 Q34,66 33,64" stroke="#0a0704" stroke-width="1.4" fill="none"/>` +
      `<path d="M42,44 L38,38 M54,44 L58,38" stroke="#171009" stroke-width="2.2" fill="none" stroke-linecap="round"/>` +
      eye(45, 49, 1.3, '#ffb03a') +
      `<path d="M40,57 Q44,60 48,58" stroke="#0a0704" stroke-width="1.2" fill="none"/>` +
      `<path d="M41,57.6 l.8,2.6 M45,58.6 l0,2.6" stroke="#c8b898" stroke-width="1.2"/>` +
      rim('M64,62 Q69,72 69,84', .4),

    // ══ ХРУСТАЛЬНАЯ СИРЕНА: гранёный призменный корпус, ядро, осколки ══
    sirena: () => sh(24) +
      // кристаллические ноги-иглы
      `<path d="M45,100 L42,118 L44,132 L46,118 Z" fill="#1a2430"/>` +
      `<path d="M55,100 L58,118 L56,132 L54,118 Z" fill="#22303f"/>` +
      `<path d="M44,104 L43,120 M56,104 L57,120" stroke="#3d5a78" stroke-width=".7" opacity=".6"/>` +
      // корпус-призма: гранёные пластины
      body2('M40,56 L50,50 L60,56 L62,78 L50,100 L38,78 Z', '#1a2430') +
      body2('M50,50 L60,56 L62,78 L50,86 Z', '#22303f') +
      body2('M40,56 L50,50 L50,86 L38,78 Z', '#16202c') +
      // грани-блики
      `<path d="M50,52 L58,58 L50,64 Z" fill="#2c4258"/>` +
      `<path d="M42,60 L48,66 L42,72 Z" fill="#22303f" opacity=".8"/>` +
      `<path d="M50,50 L50,86" stroke="#3d5a78" stroke-width=".8" opacity=".6"/>` +
      `<path d="M40,56 L60,56 M38,78 L62,78" stroke="#3d5a78" stroke-width=".7" opacity=".5"/>` +
      // ЯДРО-сердечник (свечение)
      `<circle cx="50" cy="70" r="5" fill="#7fd4ff" opacity=".85" filter="url(#ddGlow)"/>` +
      `<circle cx="50" cy="70" r="2.4" fill="#dff4ff"/>` +
      `<circle cx="48.6" cy="68.6" r="1" fill="#ffffff"/>` +
      // руки-осколки (контракты AL 40,56 13.6 / AR 60,56 15.2)
      '<g class="dd-arm-l" style="transform-origin:40px 56px;animation-duration:13.6s;animation-delay:-3.2s">' +
      `<path d="M40,56 L30,64 L26,74 L31,66 Z" fill="#22303f"/>` +
      `<path d="M30,64 L27,72" stroke="#3d5a78" stroke-width=".8" opacity=".6"/>` +
      '</g>' +
      '<g class="dd-arm-r" style="transform-origin:60px 56px;animation-duration:15.2s;animation-delay:-8.8s">' +
      `<path d="M60,56 L70,64 L74,74 L69,66 Z" fill="#2c4258"/>` +
      `<path d="M70,64 L73,72" stroke="#3d5a78" stroke-width=".8" opacity=".6"/>` +
      '</g>' +
      // голова-корона: кристаллические иглы
      body2('M44,48 L50,38 L56,48 L50,54 Z', '#22303f') +
      `<path d="M46,42 L43,32 M50,40 L50,28 M54,42 L57,32" stroke="#2c4258" stroke-width="2" fill="none" stroke-linecap="round"/>` +
      `<path d="M43,32 L42,27 M50,28 L50,23 M57,32 L58,27" stroke="#3d5a78" stroke-width="1.2" stroke-linecap="round"/>` +
      eye(47, 46, 1.3, '#bfeaff') + eye(53, 46, 1.3, '#bfeaff') +
      // парящие осколки + угольки
      `<path d="M28,50 L31,46 L33,51 L30,54 Z" fill="#2c4258" opacity=".7"/><path d="M70,44 L73,40 L75,45 L72,48 Z" fill="#22303f" opacity=".7"/><path d="M32,88 L35,85 L36,90 Z" fill="#2c4258" opacity=".6"/>` +
      `<circle cx="30" cy="60" r="1.2" fill="#7fd4ff" opacity=".5" class="dd-ember"/><circle cx="72" cy="58" r="1" fill="#bfeaff" opacity=".45" class="dd-ember2"/>` +
      rim('M60,56 L62,78', .4, '#5a8aaa') + rim('M50,38 L50,28', .4, '#7ab8d0'),

    // ══ РЖАВЫЙ БАРОН: живые латы без тела, ржавчина, тлеющий визор ══
    rustedbaron: () => sh(30) +
      // ноги-поножи + набедренные пластины
      limb('M44,94 L42,114 L40,132', 8.5, '#2a2620') + limb('M56,94 L58,114 L60,132', 8.5, '#2a2620') +
      body2('M36,90 L48,90 L46,102 L38,102 Z', '#2e2a22') + body2('M52,90 L64,90 L62,102 L54,102 Z', '#2a2620') +
      `<path d="M34,128 L46,128 L46,136 L33,136 Z M54,128 L66,128 L67,136 L54,136 Z" fill="#211d17"/>` +
      `<path d="M38,110 L46,108 M54,108 L62,110" stroke="#171310" stroke-width="1.4" fill="none"/>` +
      // кираса + ржавые пятна + заклёпки
      body('M36,54 Q50,46 64,54 L66,80 Q62,94 50,96 Q38,94 34,80 Z') +
      body2('M36,56 Q33,66 33,80 Q35,90 42,95 Q36.4,87 36.4,77 Q36.4,65 39,57 Z', SH) +
      body2('M63,55 Q66,65 66,79 Q64,89 57,94 Q62.6,86 62.6,77 Q62.6,65 60,56 Z', '#332e25') +
      `<circle cx="42" cy="66" r="2.6" fill="#5a3a1a" opacity=".55"/><circle cx="58" cy="74" r="2.2" fill="#5a3a1a" opacity=".5"/><circle cx="48" cy="86" r="2" fill="#5a3a1a" opacity=".45"/><circle cx="60" cy="62" r="1.6" fill="#5a3a1a" opacity=".5"/>` +
      `<path d="M50,56 L50,90" stroke="#171310" stroke-width="1.1" opacity=".7"/>` +
      rivet(40, 60) + rivet(60, 60) + rivet(40, 84) + rivet(60, 84) +
      // наплечники-паuli
      `<circle cx="36" cy="56" r="7" fill="#2e2a22"/><circle cx="64" cy="56" r="7" fill="#332e25"/>` +
      `<path d="M31,54 Q36,50 41,54 M59,54 Q64,50 69,54" stroke="#171310" stroke-width="1" fill="none"/>` +
      // правая рука — полуторный меч (контракт R 66,60 16.4)
      '<g class="dd-arm-r" style="transform-origin:66px 60px;animation-duration:16.4s;animation-delay:-7.7s">' +
      limb('M66,60 L76,54 L80,48', 6, '#2a2620') +
      `<circle cx="80.4" cy="47.4" r="2.3" fill="#2a2620"/>` +
      `<g transform="translate(81,47) rotate(30)">` +
      `<path d="M-1.4,0 L-1.1,-17 L0,-23 L1.1,-17 L1.4,0 Z" fill="#2c2317" stroke="#8a6a30" stroke-width=".85" stroke-linejoin="round"/>` +
      `<path d="M0,-3 L0,-20" stroke="#5a3a1a" stroke-width=".9" opacity=".6"/>` +
      `<path d="M-3.4,0 Q0,-1.8 3.4,0 Q0,-1 -3.4,0 Z" fill="#5a4322"/>` +
      `<rect x="-1.2" y="0" width="2.4" height="5.4" rx="1" fill="#3a2a14"/>` +
      `<circle cx="0" cy="6.4" r="1.4" fill="#8a6a30"/>` +
      `</g></g>` +
      // левая рука-латная кисть (контракт L 34,60 14.8)
      '<g class="dd-arm-l" style="transform-origin:34px 60px;animation-duration:14.8s;animation-delay:-2.6s">' +
      limb('M34,60 L26,70', 6, '#2a2620') +
      `<path d="M24,70 l-3,3 M24,70 l0,4.4 M24,70 l3,3" stroke="#4a4238" stroke-width="1.5" fill="none" stroke-linecap="round"/>` +
      `<circle cx="25" cy="70" r="2.2" fill="#2e2a22"/>` +
      '</g>' +
      // шлем с тлеющим визором + рога-наросты ржавчины
      body2('M41,38 Q41,22 50,20 Q59,22 59,38 L56,42 Q50,38 44,42 Z', '#2a2620') +
      body2('M42,34 L45,34.6 L44.4,41 L42.4,39.6 Z', '#332e25') +
      body2('M58,34 L55,34.6 L55.6,41 L57.6,39.6 Z', '#3a342a') +
      `<rect x="43" y="30" width="14" height="3.2" rx="1.5" fill="#0a0704"/>` +
      `<path d="M44,31.6 L56,31.6" stroke="#ff7a2a" stroke-width="1.6" filter="url(#ddGlow)"/>` +
      `<path d="M43,26 L37,18 M57,26 L63,18" stroke="#2a2620" stroke-width="2.6" fill="none" stroke-linecap="round"/>` +
      `<circle cx="50" cy="24" r="1.4" fill="#5a3a1a" opacity=".6"/>` +
      rim('M63,55 Q66,65 66,79', .4) + rim('M37,18 L34,15', 0),

    // ══ ПАДШИЙ ЕРАРХ: мантия, капюшон, костяное лицо, палица + кадило ══
    erarkh: () => sh(30) +
      // мантия-подол + пластины складок
      body2('M34,60 Q50,52 66,60 L72,110 Q66,120 60,112 L54,122 L50,114 L46,122 L40,112 Q34,120 28,110 Z', '#1a1420') +
      body2('M34,62 Q31,80 30,100 Q30,110 34,116 Q31,106 32,92 Q33,74 37,64 Z', SH) +
      body2('M65,61 Q68,78 69,98 Q69,108 65,114 Q68,104 67,90 Q66,74 62,63 Z', '#2a2034') +
      `<path d="M42,66 Q40,86 41,106 M50,68 Q50,88 50,110 M58,66 Q60,86 59,106" stroke="#0d0a12" stroke-width="1.2" fill="none" opacity=".6"/>` +
      // пояс-вериги + узел
      `<path d="M38,84 Q50,88 62,84" stroke="#3a2f1a" stroke-width="2.4" fill="none"/>` +
      `<circle cx="50" cy="86" r="2" fill="#6a5a30"/>` +
      // капюшон + костяное лицо
      body2('M38,58 Q37,44 42,38 L58,38 Q63,44 62,58 L56,52 L44,52 Z', '#221a2c') +
      body2('M40,36 Q40,18 50,16 Q60,18 60,36 Q55,29 50,29 Q45,29 40,36 Z', '#221a2c') +
      fold('M43,22 Q41,29 43,35 M57,22 Q59,29 57,35', .4) +
      `<ellipse cx="50" cy="42" rx="7.5" ry="9" fill="#0c0810"/>` +
      // костяное лицо: скулы, глазницы, teeth
      `<path d="M44,40 Q46,38 48,40 M52,40 Q54,38 56,40" stroke="#c9c0a8" stroke-width="1.2" fill="none"/>` +
      `<ellipse cx="46.5" cy="41" rx="2" ry="2.3" fill="#0a0704"/><ellipse cx="53.5" cy="41" rx="2" ry="2.3" fill="#0a0704"/>` +
      eye(46.5, 41, 1, '#c05aff') + eye(53.5, 41, 1, '#c05aff') +
      `<path d="M49.4,44 L50.6,44 L50,46.6 Z" fill="#c9c0a8"/>` +
      `<path d="M45,48 Q50,50.6 55,48" stroke="#c9c0a8" stroke-width="1.2" fill="none"/>` +
      `<path d="M46.6,48.8 v1.8 M48.6,49.6 v1.8 M50.6,49.8 v1.8 M52.6,49.4 v1.8" stroke="#c9c0a8" stroke-width="1"/>` +
      // правая рука — палица-молот (контракт R 62,56 15.6)
      '<g class="dd-arm-r" style="transform-origin:62px 56px;animation-duration:15.6s;animation-delay:-6.2s">' +
      limb('M62,56 L72,62 L76,70', 5.5, '#1a1420') +
      `<circle cx="76.4" cy="70.4" r="2.2" fill="#1a1420"/>` +
      `<path d="M76,70 L84,84" stroke="#3a2f1a" stroke-width="3.4" stroke-linecap="round"/>` +
      `<circle cx="86" cy="88" r="5" fill="#2e2a22"/>` +
      body2('M83,85 Q84,83 87,83.6 Q84.6,85 84,87 Z', '#3a342a') +
      `<path d="M82,86 L90,90 M82,90 L90,86" stroke="#171310" stroke-width="1" fill="none"/>` +
      rivet(86, 88, '#5a4a28') +
      '</g>' +
      // левая рука — кадило на цепях (dd-ember2 дым) (контракт L 38,56 17.2)
      '<g class="dd-arm-l" style="transform-origin:38px 56px;animation-duration:17.2s;animation-delay:-10.4s">' +
      limb('M38,56 L30,64', 5.5, '#1a1420') +
      `<path d="M30,64 L26,72" stroke="#6a5a30" stroke-width="1" fill="none"/>` +
      `<path d="M28,66 L24,66 M28,68 L24,69" stroke="#6a5a30" stroke-width=".8"/>` +
      // чаша-кадило
      `<path d="M20,72 Q24,68 28,72 L26,80 Q24,82 22,80 Z" fill="#3a2f1a"/>` +
      `<path d="M20.6,73 Q24,70 27.4,73" stroke="#6a5a30" stroke-width="1" fill="none"/>` +
      `<circle cx="24" cy="72" r="1.4" fill="#c05aff" opacity=".6" filter="url(#ddGlow)"/>` +
      `<circle cx="22" cy="66" r="1.2" fill="#c05aff" opacity=".4" class="dd-ember2"/><circle cx="26" cy="64" r="1" fill="#c05aff" opacity=".35" class="dd-ember2"/>` +
      '</g>' +
      rim('M65,61 Q68,78 69,98', .35, '#7a5aaa') + rim('M60,18 L60,36', .3, '#7a5aaa'),

    // ══ ПАУКИ (×4 палитры): новая геометрия — см. spiderBody выше ══
    spider: () => spiderBody(SPIDER_PALS.brown),
    spiderVenom: () => spiderBody(SPIDER_PALS.venom),
    spiderToxic: () => spiderBody(SPIDER_PALS.toxic),
    spiderSilver: () => spiderBody(SPIDER_PALS.silver)
  };

  return {
    has: k => !!ART[k],
    inner: k => (ART[k] ? ART[k]() : ''),
    svg: k => `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMax meet">${ART[k] ? ART[k]() : ''}</svg>`,
    keys: Object.keys(ART)
  };
})();

window.SpritesR1 = SpritesR1;
window.__r1miss = []; // раунд 3: без string-surgery — якоря не нужны
})();

// ===== sprites-r2.js (verbatim module copy, rounds 3-4) =====
(function () {

(function () {
  'use strict';

  // ── хелперы 1:1 по визуальному контракту js/sprites.js ──
  var sh = function (rx, cx) { return '<ellipse cx="' + (cx || 50) + '" cy="136" rx="' + (rx || 32) + '" ry="4.5" fill="url(#ddShadow)"/>'; };
  var limb = function (d, w, c) { return '<path d="' + d + '" fill="none" stroke="' + (c || '#17110b') + '" stroke-width="' + (w || 7) + '" stroke-linecap="round"/>'; };
  var body2 = function (d, f) { return '<path d="' + d + '" fill="' + (f || '#1d150d') + '"/>'; };
  var eye = function (x, y, r, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 2) + '" fill="' + (c || '#ffd05a') + '" filter="url(#ddGlow)"/>'; };
  var rim = function (d, o) { return '<path d="' + d + '" fill="none" stroke="#9a6a28" stroke-width="1.4" opacity="' + (o || 0.5) + '" stroke-linecap="round"/>'; };
  var blade = function (d) { return '<path d="' + d + '" fill="#2c2317" stroke="#b08d4a" stroke-width="0.9" stroke-linejoin="round"/>'; };

  var ART = {

    // КОБОЛЬД (CR 1/8, стайная тварь): горбатый ящероглавый карлик — крупная голова
    // со щучьим рылом, ушные плавники, рожки-лохмотья, набедренная повязка, кинжал.
    // Контракт оригинала: dd-tail 11.4s/-3.3s, dd-arm-r 12.9s/-1.8s, dd-arm-l 15.0s/-5.7s.
    kobold: function () {
      return sh(22) +
        // хвост — у основания толстый, к кончику сужается, кольца
        '<g class="dd-tail" style="transform-origin:46px 102px;animation-duration:11.4s;animation-delay:-3.3s">' +
        limb('M46,102 Q32,112 22,108 Q12,103 13,93', 5, '#1a140c') +
        limb('M22,108 Q14,104 15,96', 3, '#1a140c') +
        '<path d="M36,106 l1,-3.4 M27,108 l0,-3.4 M19,104 l-1,-3.2" stroke="#0e0a06" stroke-width="1.2" fill="none" opacity=".8"/>' +
        '<path d="M44,100 Q32,108 24,105" stroke="#3f3018" stroke-width="1.4" fill="none" opacity=".4"/>' +
        '</g>' +
        // digitigrade-ноги с широкими ступнями
        limb('M45,100 L42,113 L45,123 L41,132', 5.5) + limb('M56,100 L59,113 L56,123 L60,132', 5.5) +
        '<path d="M36,132 L45,132 M56,132 L65,132" stroke="#17110b" stroke-width="3.2" stroke-linecap="round"/>' +
        // горбатое худое тело (спина горбом — лор: копал шахты, живёт в подземелье)
        body2('M40,66 Q46,55 60,61 L63,84 Q60,100 50,103 Q40,101 38,85 Z', '#1a140c') +
        // тональный объём: тень слева, тёплый свет справа
        '<path d="M40,68 Q38,78 39,88 Q41,97 46,101 Q41,94 41,85 Q41,75 43,68 Z" fill="#0a0705" opacity=".5"/>' +
        '<path d="M59,62 Q62,72 62,83 Q61,93 56,100 Q60,92 60,82 Q60,71 57,63 Z" fill="#4a3418" opacity=".38"/>' +
        // набедренная повязка с лохмотьями + пояс
        body2('M39,86 L61,86 L59,100 Q50,105 41,100 Z', '#241a0e') +
        '<path d="M42,100 l2,-6 M50,103 l0,-6.5 M57,100 l-2,-6" stroke="#191208" stroke-width="1.6" fill="none"/>' +
        '<rect x="41" y="84" width="19" height="3.6" rx="1.8" fill="#33240f"/>' +
        // шея (связывает крупную голову с горбатым торсом)
        limb('M53,47 L55,61', 7.5, '#1a140c') +
        // голова: череп + щучье рыло вперёд, челюсть с зубами
        body2('M44,44 Q41,30 53,27 Q64,25 67,32 L67,40 Q59,47 49,49 Q44,48 44,44 Z', '#1a140c') +
        body2('M62,33 L77,31 L76,41 L61,43 Z', '#1a140c') +
        '<path d="M62,40 Q69,41 75,38" stroke="#0a0704" stroke-width="1.2" fill="none"/>' +
        '<path d="M65,40 l1,2.6 M69,39.6 l1,2.6 M73,38.6 l1,2.4" stroke="#d8cba8" stroke-width="1" fill="none"/>' +
        // ушные плавники + рожки-лохмотья
        '<path d="M45,36 L34,27 L43,42 Z" fill="#1a140c"/>' +
        '<path d="M45,36 L38,30 L43,40 Z" fill="#0a0705" opacity=".4"/>' +
        '<path d="M64,29 L72,20 L66,33 Z" fill="#1a140c"/>' +
        '<path d="M49,28 Q46,19 51,15 M58,26 Q61,17 66,17" stroke="#241a10" stroke-width="2.4" fill="none"/>' +
        // глаз-янтарь + надбровье + тёплая кость черепа справа
        '<path d="M52,31 Q58,29 63,32" stroke="#0a0704" stroke-width="1.3" fill="none"/>' +
        eye(58, 35, 1.6, '#ffd05a') +
        '<path d="M62,28 Q66,31 66,37 Q64,31 60,29 Z" fill="#4a3418" opacity=".35"/>' +
        '<path d="M47,33 Q45,39 47,45 Q45,39 48,34 Z" fill="#0a0705" opacity=".45"/>' +
        // кинжал в правой руке
        '<g class="dd-arm-r" style="transform-origin:60px 66px;animation-duration:12.9s;animation-delay:-1.8s">' +
        limb('M60,66 L70,61', 5) +
        '<path d="M68,59 L73,62" stroke="#3a2a14" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="67.4" cy="60.4" r="1.6" fill="#8a6a30"/>' +
        '<path d="M71.5,57 L75.5,63" stroke="#8a6a30" stroke-width="1.8" stroke-linecap="round"/>' +
        blade('M73,60 L84,50 L87,43 L81,47 L75,55 Z') +
        '<path d="M76,57 L85,46" stroke="#d8b45a" stroke-width=".7" opacity=".6" fill="none"/>' +
        '</g>' +
        // когтистая левая рука
        '<g class="dd-arm-l" style="transform-origin:40px 66px;animation-duration:15.0s;animation-delay:-5.7s">' +
        limb('M40,66 L32,72', 5) +
        '<path d="M30,72 l-3,2 M31,74 l-2,3 M32,75 l-1,3.4" stroke="#3a2a1a" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
        '</g>' +
        rim('M60,61 L63,84', 0.45);
    },

    // АНАКОНДА (легаси-ключ; слот игры — «Гигантский паук», но ключ/арт = змея):
    // гигантский удав: мощное кольцо-виток на земле, поднимающаяся S-кривая тела,
    // голова К ЛЕВОЙ стороны (к игроку) — вертикальный щелевидный зрачок, оливковые
    // пятна, брюшные щитки, раздвоенный язык. Контракт: dd-head 15.6s/-5.4s.
    anaconda: function () {
      return sh(30, 44) +
        // виток на земле — замкнутое кольцо из толстого штриха (round join)
        '<path d="M62,122 Q72,112 56,106 Q36,100 24,108 Q13,116 25,126 Q41,135 58,130 Q69,126 62,122 Z" fill="none" stroke="#20160b" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>' +
        // внутренняя тень витка + тёплый свет по верхнему краю
        '<path d="M56,110 Q40,105 28,111 Q20,117 28,123" fill="none" stroke="#0d0906" stroke-width="4" stroke-linecap="round" opacity=".55"/>' +
        '<path d="M60,116 Q50,108 36,106 Q24,106 18,113" fill="none" stroke="#3f3018" stroke-width="2.4" stroke-linecap="round" opacity=".4"/>' +
        // брюшные щитки витка
        '<path d="M30,127 l4,-3 M40,131 l4,-3 M52,131 l4,-3.4 M60,126 l3,-3.4" stroke="#3f3018" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>' +
        // поднимающееся тело: сужающаяся S-кривая вверх и влево к шее
        '<path d="M52,110 Q64,100 62,88" fill="none" stroke="#20160b" stroke-width="12.5" stroke-linecap="round"/>' +
        '<path d="M62,88 Q60,74 50,68" fill="none" stroke="#20160b" stroke-width="10.5" stroke-linecap="round"/>' +
        '<path d="M50,68 Q40,62 42,52" fill="none" stroke="#20160b" stroke-width="8.5" stroke-linecap="round"/>' +
        '<path d="M42,52 Q44,45 50,42" fill="none" stroke="#20160b" stroke-width="6.5" stroke-linecap="round"/>' +
        // подсветка факела вдоль правого хребта
        '<path d="M58,106 Q66,96 65,86 Q64,74 55,66 Q46,60 46,52" fill="none" stroke="#3f3018" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>' +
        // оливковые пятна анаконды + тёмные вкрапления
        '<ellipse cx="59" cy="98" rx="3.4" ry="2.2" fill="#4a3a1c" opacity=".5" transform="rotate(-70 59 98)"/>' +
        '<ellipse cx="60" cy="82" rx="3.4" ry="2.2" fill="#4a3a1c" opacity=".5" transform="rotate(-8 60 82)"/>' +
        '<ellipse cx="50" cy="70" rx="3.2" ry="2" fill="#4a3a1c" opacity=".5" transform="rotate(35 50 70)"/>' +
        '<ellipse cx="43" cy="57" rx="2.6" ry="1.7" fill="#4a3a1c" opacity=".45" transform="rotate(70 43 57)"/>' +
        '<ellipse cx="52" cy="90" rx="1.7" ry="1.1" fill="#0a0704" opacity=".7" transform="rotate(-75 52 90)"/>' +
        '<ellipse cx="55" cy="76" rx="1.6" ry="1" fill="#0a0704" opacity=".7" transform="rotate(20 55 76)"/>' +
        '<ellipse cx="46" cy="63" rx="1.5" ry="1" fill="#0a0704" opacity=".65" transform="rotate(60 46 63)"/>' +
        // голова — клин СМОТРИТ ВЛЕВО (к игроку), щелевидный зрачок, язык
        '<g class="dd-head" style="transform-origin:50px 42px;animation-duration:15.6s;animation-delay:-5.4s">' +
        body2('M52,46 Q46,36 36,33 Q24,30 18,37 Q15,43 23,48 Q33,53 44,51 Q50,50 52,46 Z', '#20160b') +
        '<path d="M28,34 Q38,31 47,36" stroke="#0c0805" stroke-width="1.2" fill="none" opacity=".8"/>' +
        '<path d="M23,47 Q34,48 45,44" stroke="#0c0805" stroke-width="1.3" fill="none"/>' +
        '<path d="M27,45 Q31,47 35,46" stroke="#0c0805" stroke-width=".9" fill="none" opacity=".6"/>' +
        '<circle cx="19.5" cy="40" r=".9" fill="#0c0805"/>' +
        '<ellipse cx="31" cy="39.5" rx="2.8" ry="2.1" fill="#ffd05a" filter="url(#ddGlow)"/>' +
        '<path d="M31,37.6 L31,41.4" stroke="#1a0d05" stroke-width="1.1"/>' +
        '<path d="M18,44 L11,46 M11,46 l-4,-2.4 M11,46 l-4,2.4" stroke="#a03028" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
        '<path d="M40,34 Q48,36 51,42" stroke="#3f3018" stroke-width="1.6" fill="none" opacity=".5"/>' +
        rim('M36,33 Q24,30 18,37', 0.4) +
        '</g>';
    },

    // ВАСИЛИСК (CR 3, каменный взгляд): приземнистый четырёхногий ящер, тяжёлый хвост,
    // каменный венец-шипы по хребту и голове; ПЕРЕДНЯЯ ЛАПА УЖЕ ОКАМЕНЕНА (серая,
    // с трещиной) — деталь-история каменного взгляда. Контракт: dd-head 13.6s/-3.6s.
    basilisk: function () {
      return sh(32) +
        // хвост — тяжёлый, сужается к спирально свёрнутому кончику
        '<path d="M30,104 Q16,108 10,100 Q6,92 13,87" fill="none" stroke="#1a1610" stroke-width="9" stroke-linecap="round"/>' +
        '<path d="M13,87 Q18,84 20,88" fill="none" stroke="#1a1610" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M28,101 Q17,104 12,98" stroke="#3f3a2a" stroke-width="1.6" fill="none" opacity=".4"/>' +
        // приземнистое тело: от хвоста к шее
        body2('M26,96 Q30,82 48,78 Q66,74 75,84 L76,95 Q62,108 44,111 Q29,110 26,96 Z', '#1a1610') +
        // тональный объём
        '<path d="M27,97 Q28,86 40,81 Q31,86 30,96 Q30,104 38,108 Q29,106 27,97 Z" fill="#0a0705" opacity=".5"/>' +
        '<path d="M72,82 Q76,88 75,95 Q72,102 64,107 Q71,100 72,92 Q72,86 69,83 Z" fill="#3f3a28" opacity=".35"/>' +
        // брюшные щитки
        '<path d="M34,106 l5,-2 M44,108 l5,-2 M54,106 l5,-2.4 M64,102 l5,-2.6" stroke="#3a3428" stroke-width="1.5" stroke-linecap="round" opacity=".6"/>' +
        // каменные пластины вдоль хребта — отсылка к каменному взгляду
        '<path d="M38,82 L44,75 L51,81 L45,86 Z M54,78 L60,71 L67,77 L61,82 Z M68,79 L73,73 L78,80 L73,84 Z" fill="#3a3f44" opacity=".9"/>' +
        '<path d="M38,82 L44,75 L51,81 M54,78 L60,71 L67,77 M68,79 L73,73 L78,80" stroke="#5a6168" stroke-width=".9" fill="none" opacity=".85"/>' +
        // четыре лапы; ПЕРЕДНЯЯ левая — каменная (трофей взгляда)
        limb('M36,100 L30,110 L32,122', 5) + limb('M48,104 L46,114 L44,126', 5) +
        limb('M60,104 L62,114 L64,124', 5, '#3a3f44') + limb('M70,98 L76,108 L74,118', 5) +
        '<path d="M29,122 l-3,2 M32,122 l0,3 M35,122 l3,2 M41,126 l-3,2 M44,126 l0,3 M47,126 l3,2 M61,124 l-3,2 M64,124 l0,3 M67,124 l3,2 M71,118 l-3,2 M74,118 l0,3 M77,118 l3,2" stroke="#241f16" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
        '<path d="M60,106 L62,113 M61,112 l2,1" stroke="#5a6168" stroke-width="1" fill="none" opacity=".9"/>' +
        // голова: маленький череп, каменный венец, красный глаз, раздвоенный язык
        '<g class="dd-head" style="transform-origin:75px 86px;animation-duration:13.6s;animation-delay:-3.6s">' +
        body2('M72,88 Q70,77 80,73 Q90,69 94,75 Q95,82 88,86 Q80,90 74,91 Z', '#1a1610') +
        '<path d="M77,74 L80,65 L83,73 L86,64 L89,72 L92,66 L93,74 Z" fill="#3a3f44"/>' +
        '<path d="M80,65 L83,73 M86,64 L89,72" stroke="#5a6168" stroke-width=".8" fill="none" opacity=".85"/>' +
        '<path d="M75,85 Q83,85 90,81" stroke="#0a0704" stroke-width="1.2" fill="none"/>' +
        '<path d="M84,83 l1,2.4 M87.5,82 l1,2.2" stroke="#d8cba8" stroke-width=".9" fill="none"/>' +
        '<path d="M93,79 l6,1.2 l-5,2 M98.5,80 l3,-1.6 M98.5,80 l3,1.6" stroke="#8a2a20" stroke-width="1.2" fill="none"/>' +
        eye(86, 77, 1.7, '#ff4a2a') +
        '<path d="M89,71 Q93,73 93,78 Q91,73 88,72 Z" fill="#3f3a28" opacity=".4"/>' +
        '</g>' +
        rim('M75,84 L76,95', 0.4);
    },

    // ПЕПЕЛЬНЫЙ ЧЕРВЬ (CR 2, глотает тлеющие угли и лопается от них): поднимающаяся
    // S-кривая сегментированный червь; хитиновые сегменты = ТОНАЛЬНЫЕ ПЛАСТИНЫ (фигура),
    // вентральные трещины светятся углями, во рте — тлеющий комок; вместо глаз —
    // два тлеющих огонька. Контракт: dd-ember/dd-ember2 (оригинал статичен по позе).
    ashworm: function () {
      return sh(30, 42) +
        // тело: сужающаяся S-кривая от основания к голове (сегменты убывают)
        '<path d="M28,130 Q20,110 30,94" fill="none" stroke="#241a14" stroke-width="17" stroke-linecap="round"/>' +
        '<path d="M30,94 Q42,76 58,71" fill="none" stroke="#241a14" stroke-width="14" stroke-linecap="round"/>' +
        '<path d="M58,71 Q74,66 79,54" fill="none" stroke="#241a14" stroke-width="11" stroke-linecap="round"/>' +
        '<path d="M79,54 Q82,46 79,40" fill="none" stroke="#241a14" stroke-width="8.5" stroke-linecap="round"/>' +
        // хитиновые сегменты — поперечные пластины по внешнему (верхнему) краю
        '<path d="M22,116 Q30,112 36,116 M24,102 Q32,98 38,102 M29,90 Q37,86 43,90 M38,80 Q46,76 52,80 M50,73 Q58,69 64,73 M62,69 Q70,65 75,68 M72,62 Q78,58 82,60" stroke="#33241a" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".85"/>' +
        '<path d="M23,110 Q31,106 37,110 M26,96 Q34,92 40,96 M33,85 Q41,81 47,85 M44,77 Q52,73 58,77 M56,72 Q64,68 70,71 M68,66 Q74,62 78,64" stroke="#171009" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>' +
        // вентральные трещины-угли (внутренний край) — свечение недр
        '<path d="M31,126 Q28,116 32,106 M36,96 Q44,84 54,78 M60,76 Q70,70 75,60" fill="none" stroke="#c85a10" stroke-width="2" stroke-linecap="round" opacity=".55"/>' +
        '<path d="M30,120 Q29,112 31,104" fill="none" stroke="#ff8a30" stroke-width=".9" stroke-linecap="round" opacity=".5"/>' +
        '<ellipse cx="44" cy="88" rx="2" ry="1.3" fill="#ff8a30" opacity=".65" transform="rotate(-40 44 88)"/>' +
        '<ellipse cx="66" cy="70" rx="1.7" ry="1.1" fill="#ff8a30" opacity=".6" transform="rotate(-20 66 70)"/>' +
        // тлеющие угли вдоль тела (аним-контракт dd-ember)
        '<circle cx="34" cy="112" r="1.7" fill="#ff8a30" class="dd-ember"/>' +
        '<circle cx="52" cy="82" r="1.5" fill="#ff8a30" class="dd-ember2"/>' +
        '<circle cx="72" cy="64" r="1.3" fill="#ffb03a" class="dd-ember"/>' +
        // голова: тупой череп с мандибулами + тлеющий комок во рту
        body2('M70,44 Q68,33 78,30 Q88,28 90,35 Q91,42 84,46 Q76,49 70,44 Z', '#1c120c') +
        '<path d="M71,42 l-7,4 M74,46 l-4,6 M85,45 l6,3 M83,48 l3,6" stroke="#3a2a1a" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="76" cy="43" rx="3" ry="2" fill="#ff8a30" opacity=".7" filter="url(#ddGlow)"/>' +
        '<circle cx="76.5" cy="36" r="1.2" fill="#ff5a1a" filter="url(#ddGlow)"/>' +
        '<circle cx="84" cy="35" r="1.2" fill="#ff5a1a" filter="url(#ddGlow)"/>' +
        '<path d="M74,32 Q80,29 86,32" stroke="#0a0704" stroke-width="1.1" fill="none" opacity=".7"/>' +
        // тёплый rim по внешнему правому краю тела
        rim('M62,66 Q74,60 80,50 Q83,44 81,38', 0.45) + rim('M34,88 Q44,74 58,68', 0.35);
    }
  };

  window.SpritesR2 = {
    has: function (k) { return !!ART[k]; },
    inner: function (k) { return ART[k] ? ART[k]() : ''; },
    svg: function (k, cls) { return ART[k] ? '<svg class="dd-sp ' + (cls || '') + '" viewBox="0 0 100 140" preserveAspectRatio="xMidYMax meet">' + ART[k]() + '</svg>' : ''; },
    keys: Object.keys(ART)
  };
  window.SpritesR2 = window.SpritesR2;
})();
})();

// ===== sprites-r4.js (verbatim module copy, rounds 3-4) =====
(function () {
'use strict';
const SpritesR4 = (function () {
  // ── хелперы 1:1 из js/sprites.js (:9-44) ──
  const sh = (rx = 32, cx = 50) =>
    `<ellipse cx="${cx}" cy="136" rx="${rx}" ry="5" fill="url(#ddShadow)"/>`;
  const limb = (d, w = 7, c = '#17110b') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const body = d => `<path d="${d}" fill="url(#ddBody)"/>`;
  const body2 = (d, f = '#1d150d') => `<path d="${d}" fill="${f}"/>`;
  const eye = (x, y, r = 2, c = '#ff4a2a') =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" filter="url(#ddGlow)"/>`;
  const blade = d =>
    `<path d="${d}" fill="#2c2317" stroke="#b08d4a" stroke-width="0.9" stroke-linejoin="round"/>`;
  const rim = (d, o = 0.5) =>
    `<path d="${d}" fill="none" stroke="#9a6a28" stroke-width="1.1" opacity="${o}" stroke-linecap="round"/>`;
  const fold = (d, o = 0.5, w = 1) =>
    `<path d="${d}" fill="none" stroke="#000" stroke-width="${w}" opacity="${o}" stroke-linecap="round"/>`;
  const stitch = (d, c = 'rgba(154,106,40,.45)') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width=".8" stroke-dasharray="2.4 2.2"/>`;
  const rivet = (x, y, c = '#8a6a30') => `<circle cx="${x}" cy="${y}" r=".9" fill="${c}" opacity=".9"/>`;
  const buckle = (x, y, w = 5.4, h = 4.2, c = '#8a6a30') =>
    `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="1" fill="rgba(10,7,4,.6)" stroke="${c}" stroke-width="1"/>`;

  // ── палитры раунда 3 ──
  const K = {
    SH: '#0a0705', LT: '#4a3418',
    stone: '#2a2418', stoneLt: '#3a3226', stoneDp: '#171310',
    wood: '#241a0e', wood2: '#2c2012', woodD: '#171009', woodL: '#332614',
    plankA: '#1d150d', plankB: '#241a0e', plankC: '#191208',
    iron: '#3a3226', ironLt: '#5a4a28', ironD: '#211d17',
    dark: '#050403', dark2: '#0a0704'
  };

  // ══ каменная арка (общая база для четырёх дверей): клинчатые камни замкового
  //    камня, тоновые пластины (право — свет факела, лево — тень), перемычка-кейстоун ══
  const archFrame = () =>
    // каменная масса арки (сплошная, проём режется поверх)
    body2('M18,136 L18,42 Q50,6 82,42 L82,136 Z', K.stone) +
    // тональные пластины камня: левый пирс — тень, правый — свет, замковый камень — перемычка
    body2('M18,136 L18,42 Q30,14 44,10.6 Q30,20 24,44 L24,136 Z', K.stoneDp) +
    body2('M82,136 L82,42 Q72,16 58,10.8 Q72,20 77,44 L77,136 Z', K.stoneLt) +
    body2('M43.6,24.7 L50,23.6 L56.4,24.7 L54.6,32.6 L50,31.8 L45.4,32.6 Z', K.stoneLt) +
    // швы клинчатых камней (фигурные раскладки, не штрихи-узоры)
    `<path d="M25.7,34.4 L32.5,40.1 M34,28.5 L38.5,35.5 M66,28.5 L61.5,35.5 M74.3,34.4 L67.5,40.1 M18,52 L27,52 M82,52 L73,52 M18,76 L27,76 M82,76 L73,76 M18,100 L27,100 M82,100 L73,100 M18,124 L27,124 M82,124 L73,124" stroke="${K.dark2}" stroke-width="1.1" fill="none" opacity=".8"/>` +
    // блик кромки перемычки и правого пилона
    rim('M56.4,24.7 L50,23.6', .4) + rim('M82,42 L82,136', .35) +
    // порог: ступень перед проёмом
    body2('M24,132 L76,132 L78,136 L22,136 Z', K.stoneDp) +
    body2('M24,132 L76,132 L75,133.4 L25,133.4 Z', K.stoneLt);

  // тёмный проём с глубиной коридора (общая база закрытых/открытых/запертых)
  const opening = () =>
    body2('M27,136 L27,46 Q50,18 73,46 L73,136 Z', K.dark) +
    // дальняя арка коридора —second план глубины
    body2('M36,136 L36,58 Q50,40 64,58 L64,136 Z', K.dark2) +
    // тёплый отсвет у пола справа (факел из комнаты падает внутрь)
    `<path d="M64,136 L64,120 Q60,128 58,136 Z" fill="#1a140c" opacity=".55"/>`;

  const ART = {
    // ══ КОСТИ: череп с челюстью и трещиной, рёбра-дуги, бедро-крестец, позвонки ══
    bones: () =>
      `<ellipse cx="50" cy="132" rx="30" ry="4" fill="url(#ddShadow)"/>` +
      // череп: краниум-фигура + световая пластина справа + скулные дуги
      body2('M27,124 Q26,113 34,111 Q42,113 41,124 L39,127 L29,127 Z', '#2a2114') +
      body2('M36,112.5 Q41,115 41,124 L39,127 L36.5,127 Q39.5,120 37.5,113.5 Z', '#3a2f1c') +
      body2('M27.6,120 Q26.9,115.5 30.4,112.8 Q28.4,116 28.9,120.4 Z', '#171009') +
      // глазницы + носовое отверстие (фигуры)
      `<ellipse cx="31.4" cy="119.6" rx="2.1" ry="2.4" fill="#0a0704"/>` +
      `<ellipse cx="37.4" cy="119.6" rx="2.1" ry="2.4" fill="#0a0704"/>` +
      body2('M34,122 l1.4,0 l-.7,2.4 Z', '#0a0704') +
      // трещина по краниуму
      `<path d="M33,111.4 L34.6,114.6 L33.6,117.4" stroke="#171009" stroke-width=".9" fill="none"/>` +
      // зубы: ряд фигурных прямоугольников
      `<path d="M30,126.4 h7.6 M31.2,126.4 v2 M33,126.4 v2.2 M34.8,126.4 v2.2 M36.6,126.4 v2" stroke="#0a0704" stroke-width="1"/>` +
      // нижняя челюсть: отдельная кость на шарнирах
      body2('M29.6,129.4 Q34,132.6 38.6,129.4 L38,132 Q34,134.4 30.2,132 Z', '#241c12') +
      `<circle cx="29.8" cy="128.6" r="1.1" fill="#3a2f1c"/><circle cx="38.4" cy="128.6" r="1.1" fill="#3a2f1c"/>` +
      // рёбра: три пары дуг-фигур + грудина
      body2('M48,116 Q56,112 62,118 L60,120 Q55,115 49,118.6 Z', '#2a2114') +
      body2('M47,121 Q56,116.5 63.5,123 L61.5,125 Q55,119.5 48,123.6 Z', '#2a2114') +
      body2('M47.5,126.5 Q56,122.5 63,128.5 L61,130.5 Q55,125.5 48.5,129 Z', '#241c12') +
      body2('M46.4,116.6 L48.6,116 L49.4,129 L47.2,129.4 Z', '#3a2f1c') +
      // бедро-крестец: две кости с мыщелками
      body2('M56,133 L74,124.4 L75.4,127 L57.4,135.6 Z', '#2a2114') +
      `<circle cx="74.6" cy="124.4" r="1.7" fill="#3a2f1c"/><circle cx="76.6" cy="126.6" r="1.5" fill="#241c12"/>` +
      `<circle cx="56.2" cy="134.4" r="1.7" fill="#241c12"/><circle cx="58.2" cy="136" r="1.4" fill="#171009"/>` +
      body2('M60,135.4 L70,131 L71,133.4 L61,137.4 Z', '#241c12') +
      // позвонки: три тела с отростками
      body2('M43,131.6 h3.4 v3 h-3.4 Z M47.4,132.4 h3.4 v3 h-3.4 Z M51.8,131.8 h3.2 v3 h-3.2 Z', '#241c12') +
      `<path d="M44.7,131.6 v-2 M49.1,132.4 v-2 M53.4,131.8 v-2" stroke="#2a2114" stroke-width="1.4"/>` +
      rim('M41,124 Q42,115 34,111.4', .3) + rim('M62,118 L63.5,123', .3),

    // ══ ЗНАМЯ: шест с шариками, полотнище в три складки-фигуры, клёпаная эмблема ══
    banner: () =>
      // поперечина + шарфики + кольцо подвеса
      `<rect x="27" y="4" width="46" height="3.2" rx="1.4" fill="${K.wood}"/>` +
      `<circle cx="27" cy="5.6" r="2.2" fill="#8a6a30"/><circle cx="73" cy="5.6" r="2.2" fill="#8a6a30"/>` +
      `<circle cx="50" cy="9.4" r="1.6" fill="none" stroke="#8a6a30" stroke-width="1"/>` +
      // полотнище: рваный подгиб из трёх зубцов
      body2('M34,8 L66,8 L66,84 L59,77 L50,87 L41,77 L34,84 Z', '#3a1418') +
      // складки-ФИГУРЫ: левая тень, центральная свет, правая середина
      body2('M34.6,9 L40,9 L39,80.6 L34.6,78 Z', '#24090c') +
      body2('M46.6,9 L53,9 L52,84.4 L47.6,84.4 Z', '#5a2028') +
      body2('M59.6,9 L65.4,9 L65,80 L60,78.6 Z', '#24090c') +
      // подтёк тени под эмблемой (глубина ткани)
      body2('M40,44 Q50,50 60,44 L60,47 Q50,53 40,47 Z', '#24090c') +
      // эмблема: клёпаное кольцо + крест-наплывник (фигуры, не штрих)
      `<circle cx="50" cy="32" r="9.4" fill="none" stroke="#8a6a30" stroke-width="1.7"/>` +
      `<circle cx="50" cy="32" r="7.6" fill="none" stroke="#5a4322" stroke-width=".7"/>` +
      `<rect x="48.9" y="24.6" width="2.2" height="14.8" fill="#8a6a30"/>` +
      `<rect x="42.6" y="30.9" width="14.8" height="2.2" fill="#8a6a30"/>` +
      `<circle cx="50" cy="32" r="1.7" fill="#d8b45a"/>` +
      rivet(43, 25) + rivet(57, 25) + rivet(43, 39) + rivet(57, 39) +
      // бахрома на зубцах
      `<path d="M41,77 L40,82 M50,87 L50,92 M59,77 L60,82" stroke="#24090c" stroke-width="1.6" stroke-linecap="round"/>` +
      rim('M66,8 L66,84', .35) + rim('M50,8.6 L64,8.6', .3),

    // ══ ПАУТИНА: два яруса нитей + рванный конец + роса ══
    web: () =>
      `<g stroke="#3a3428" stroke-width="1" fill="none" opacity="0.7">` +
      // радиальные нити от угла
      `<path d="M0,0 L46,9 M0,0 L39,27 M0,0 L25,40 M0,0 L9,46 M0,0 L18,15"/>` +
      // внешняя спираль
      `<path d="M46,9 Q31,14 39,27 Q25,30 25,40 Q15,38 9,46"/>` +
      // внутренняя спираль (гуще) + рваная нить, свисающая вниз
      `<path d="M30,6.5 Q21,12 26,19 Q15,22 13,30 Q7,28 3,34"/>` +
      `<path d="M25,40 Q22.5,46 25.5,51 Q23,54 24.5,58" opacity=".8"/>` +
      // притянута к краям: якорные нити
      `<path d="M46,9 L52,7 M39,27 L45,29 M9,46 L7,52" opacity=".6"/>` +
      `</g>` +
      // роса: блики на узлах (фигуры, лёгкое свечение не нужно — достаточно тона)
      `<circle cx="24" cy="13.4" r=".9" fill="#cfe0ea" opacity=".5"/>` +
      `<circle cx="12.4" cy="24.6" r=".8" fill="#cfe0ea" opacity=".42"/>` +
      `<circle cx="33.6" cy="9.4" r=".7" fill="#cfe0ea" opacity=".38"/>` +
      `<circle cx="7.6" cy="33.4" r=".7" fill="#cfe0ea" opacity=".34"/>` +
      `<circle cx="18.6" cy="35.4" r=".6" fill="#cfe0ea" opacity=".3"/>`,

    // ══ ДВЕРЬ (проход): арка + проём + кольцо на правом пилоне ══
    door: () =>
      archFrame() + opening() +
      // паутина в углу проёма ( намёк на обитателей)
      `<path d="M27,46 Q31,50 29,56 M27,52 Q32,54 33,60 M29,47.4 Q34,47 37,50" stroke="#3a3428" stroke-width=".8" fill="none" opacity=".5"/>` +
      // кольцо-ручка на правом пилоне: скрепа + кольцо
      `<rect x="76.4" y="86" width="4.6" height="7" rx="1.4" fill="${K.iron}"/>` +
      rivet(78.7, 88) + rivet(78.7, 91) +
      `<circle cx="78.7" cy="97" r="3.6" fill="none" stroke="${K.ironLt}" stroke-width="1.6"/>` +
      `<path d="M76.2,95.4 Q78.7,93.4 81.2,95.4" stroke="#8a7448" stroke-width=".8" fill="none" opacity=".7"/>`,

    // ══ ДВЕРЬ ЗАКРЫТА: арка + пять досок с фоном дерева + два железных пояса ══
    door_closed: () =>
      archFrame() +
      // доски: следуют кривой апки; чередование тонов = фигура, не штрих
      body2('M27,46 L36,36.6 L36,136 L27,136 Z', K.plankA) +
      body2('M36,36.6 L45,33.4 L45,136 L36,136 Z', K.plankB) +
      body2('M45,33.4 L55,33.4 L55,136 L45,136 Z', K.plankC) +
      body2('M55,33.4 L64,36.6 L64,136 L55,136 Z', K.plankB) +
      body2('M64,36.6 L73,46 L73,136 L64,136 Z', K.plankA) +
      // фактура: сучки и волокна (короткие фигурные штрихи по доскам)
      `<path d="M31,64 q1.6,-1.4 3,0 q-1.4,1.6 -3,0 Z M40,88 q1.4,-1.2 2.6,0 q-1.2,1.4 -2.6,0 Z M49.6,60 q1.6,-1.4 3,0 q-1.4,1.6 -3,0 Z M59,104 q1.4,-1.2 2.6,0 q-1.2,1.4 -2.6,0 Z M67.6,74 q1.4,-1.2 2.6,0 q-1.2,1.4 -2.6,0 Z" fill="${K.dark2}" opacity=".7"/>` +
      `<path d="M31.4,96 L31.4,112 M40.4,60 L40.4,74 M49.9,92 L49.9,110 M59.4,66 L59.4,80 M68.4,98 L68.4,114" stroke="${K.dark2}" stroke-width=".7" opacity=".55" fill="none"/>` +
      // швы между досками
      `<path d="M36,36.6 L36,136 M45,33.4 L45,136 M55,33.4 L55,136 M64,36.6 L64,136" stroke="${K.dark2}" stroke-width="1.2" fill="none"/>` +
      // железные пояса с заклёпками и бликом кромки
      `<rect x="26" y="60" width="48" height="4.4" fill="${K.iron}"/>` +
      `<rect x="26" y="60" width="48" height="1.1" fill="${K.ironLt}" opacity=".7"/>` +
      rivet(30, 62.2) + rivet(42, 62.2) + rivet(58, 62.2) + rivet(70, 62.2) +
      `<rect x="26" y="104" width="48" height="4.4" fill="${K.iron}"/>` +
      `<rect x="26" y="104" width="48" height="1.1" fill="${K.ironLt}" opacity=".7"/>` +
      rivet(30, 106.2) + rivet(42, 106.2) + rivet(58, 106.2) + rivet(70, 106.2) +
      // кольцо-ручка + скважина замка
      `<rect x="60.6" y="86.6" width="4.4" height="6.4" rx="1.3" fill="${K.iron}"/>` +
      rivet(62.8, 88.6) +
      `<circle cx="62.8" cy="97" r="3.4" fill="none" stroke="${K.ironLt}" stroke-width="1.5"/>` +
      `<circle cx="50" cy="92" r="1.5" fill="${K.dark2}"/><path d="M50,93 l0,3.4" stroke="${K.dark2}" stroke-width="1.6"/>`,

    // ══ ДВЕРЬ ОТКРЫТА: створка распахнута наружу (петли справа), искры в глубине ══
    door_open: () =>
      archFrame() +
      // проём: глубина + слабое свечение из коридора + искры (dd-ember)
      body2('M27,136 L27,46 Q50,18 73,46 L73,136 Z', K.dark) +
      body2('M36,136 L36,58 Q50,40 64,58 L64,136 Z', K.dark2) +
      `<ellipse cx="50" cy="122" rx="14" ry="8" fill="#1a140c" opacity=".5"/>` +
      `<circle cx="44" cy="112" r="1.2" fill="#5a4a28" class="dd-ember"/>` +
      `<circle cx="56" cy="106" r="1" fill="#5a4a28" class="dd-ember2"/>` +
      // тёплый отсвет на пороге изнутри
      `<ellipse cx="52" cy="133" rx="16" ry="3" fill="#241a0c" opacity=".45"/>` +
      // створка наружу: перспективный четырёхугольник + доски-пластины + волокна
      body2('M73,46 L89,38 L89,126 L73,136 Z', K.plankA) +
      body2('M73,46 L81,42 L81,131 L73,136 Z', K.plankB) +
      body2('M81,42 L88.4,38.4 L88.4,126.4 L81,131 Z', K.plankC) +
      `<path d="M77.4,44 L77.4,133.4 M84.6,40.4 L84.6,128.4" stroke="${K.dark2}" stroke-width="1" fill="none" opacity=".8"/>` +
      `<path d="M75.4,70 q1.4,-1.2 2.6,0 q-1.2,1.4 -2.6,0 Z M83.6,96 q1.4,-1.2 2.6,0 q-1.2,1.4 -2.6,0 Z" fill="${K.dark2}" opacity=".7"/>` +
      // петли-накладки к косяку (створка распахнута наружу) + блик кромки
      `<rect x="72" y="56" width="9" height="3.4" rx="1.2" fill="${K.iron}" transform="rotate(-4 76.5 57.7)"/>` +
      `<rect x="72" y="112" width="9" height="3.4" rx="1.2" fill="${K.iron}" transform="rotate(3 76.5 113.7)"/>` +
      rivet(74, 57.4) + rivet(79, 56.8) + rivet(74, 113.4) + rivet(79, 114) +
      // кольцо на створке
      `<circle cx="84.4" cy="86" r="2.8" fill="none" stroke="${K.ironLt}" stroke-width="1.4"/>` +
      rim('M89,38 L89,126', .3),

    // ══ ДВЕРЬ ЗАПЕРТА: три широких доски + нахлёст-брусья крестом + тяжёлый замок ══
    door_locked: () =>
      archFrame() +
      body2('M27,46 L43,34.4 L43,136 L27,136 Z', K.plankA) +
      body2('M43,34.4 L57,34.4 L57,136 L43,136 Z', K.plankB) +
      body2('M57,34.4 L73,46 L73,136 L57,136 Z', K.plankC) +
      `<path d="M43,34.4 L43,136 M57,34.4 L57,136" stroke="${K.dark2}" stroke-width="1.3" fill="none"/>` +
      `<path d="M35,62 q1.6,-1.4 3,0 q-1.4,1.6 -3,0 Z M50,96 q1.6,-1.4 3,0 q-1.4,1.6 -3,0 Z M65,70 q1.4,-1.2 2.6,0 q-1.2,1.4 -2.6,0 Z" fill="${K.dark2}" opacity=".7"/>` +
      `<path d="M31,84 L31,104 M50,58 L50,76 M68,100 L68,118" stroke="${K.dark2}" stroke-width=".7" opacity=".5" fill="none"/>` +
      // нахлёст-брусья крестом (как закладка сундук_в_склапе): rivets по углам
      `<rect x="24" y="66" width="52" height="5" rx="2" fill="${K.iron}" transform="rotate(-8 50 68)"/>` +
      `<rect x="24" y="66" width="52" height="1.2" fill="${K.ironLt}" opacity=".7" transform="rotate(-8 50 68)"/>` +
      `<rect x="24" y="102" width="52" height="5" rx="2" fill="${K.iron}" transform="rotate(6 50 104)"/>` +
      `<rect x="24" y="102" width="52" height="1.2" fill="${K.ironLt}" opacity=".6" transform="rotate(6 50 104)"/>` +
      rivet(28, 70) + rivet(72, 64.6) + rivet(28, 100.6) + rivet(72, 106) +
      // тяжёлый навесной замок: корпус-фигура с фасками + скоба с бликом + скважина
      body2('M42,80 L58,80 L58,94 L42,94 Z', '#4a3c22') +
      body2('M42,80 L58,80 L57,82 L43,82 Z', '#6a5a34') +
      body2('M42,92 L58,92 L58,94 L42,94 Z', '#2c2414') +
      body2('M54.6,82 L57,82.4 L57,91.6 L54.6,92 Z', '#3a3020') +
      `<path d="M45,80 Q45,71.6 50,71.6 Q55,71.6 55,80" fill="none" stroke="#4a3c22" stroke-width="3"/>` +
      `<path d="M46.6,79 Q46.6,73.2 50,73.2 Q53.4,73.2 53.4,79" fill="none" stroke="#7a6a40" stroke-width=".9" opacity=".8"/>` +
      `<circle cx="50" cy="86" r="2" fill="${K.dark2}"/><path d="M50,87 l0,4" stroke="${K.dark2}" stroke-width="2"/>` +
      // скоба врезана в брусся: тень под замком
      body2('M42,94 L58,94 L56,96.6 L44,96.6 Z', K.dark2) +
      rim('M58,80 L58,94', .35),

    // ══ КУЗНЕЦ: фартук с инструментами и ожогами, молот на плече, клещи ══
    smith: () => sh(36) +
      // ноги в кожаных сапогах
      limb('M43,100 L41,120 L39,134', 9) + limb('M57,100 L59,120 L61,134', 9) +
      body2('M33.4,127 L46,127 L46,136 L32.4,136 Z', '#241a0e') +
      body2('M54,127 L66.6,127 L67.6,136 L54,136 Z', '#241a0e') +
      `<path d="M35,121 L45,118 M55,118 L65,121" stroke="#0d0906" stroke-width="1.6" fill="none"/>` +
      `<path d="M36.4,130 L44.6,130 M55.4,130 L65,130" stroke="#3a2a14" stroke-width="1.2" fill="none"/>` +
      // могучий торс: тональные пластины (лево-тень, право-свет)
      body('M33,54 Q50,46 67,54 L70,80 Q67,100 50,102 Q33,100 30,80 Z') +
      body2('M33,56 Q30.4,68 30.4,80 Q32,92 38.6,99.6 Q33.4,91 33.4,80 Q33.4,68 35.6,57 Z', K.SH) +
      body2('M66,55 Q68.6,67 68.6,79 Q67.4,91 61.4,99 Q65.6,90 65.6,79 Q65.6,67 63.6,56 Z', K.LT) +
      // закатанные рукава-валики на плечах
      `<circle cx="34.6" cy="57.6" r="5" fill="#2c2012"/><circle cx="65.4" cy="57.6" r="5" fill="#2c2012"/>` +
      `<path d="M31.4,56 Q34.6,53.6 38,56 M62,56 Q65.4,53.6 68.6,56" stroke="#3a2c14" stroke-width="1.2" fill="none"/>` +
      // фартук: кожаный, с ожогами, петлями инструментов и нагрудником
      body2('M38,58 L62,58 L64,98 Q50,104 36,98 Z', '#2c2012') +
      body2('M38.6,60 L44,60 L42.6,99.6 L37.4,97 Z', K.SH) +
      body2('M56,60 L61.4,60 L62.6,97 L57.4,99.6 Z', '#3a2c14') +
      `<path d="M42.6,58 L45.6,51.6 M57.4,58 L54.4,51.6" stroke="#2c2012" stroke-width="2.6" fill="none"/>` +
      stitch('M39.4,60.6 L60.6,60.6') +
      `<circle cx="44" cy="76" r="1.7" fill="#171009"/><circle cx="55.6" cy="88" r="1.4" fill="#171009"/><circle cx="47.6" cy="93" r="1.2" fill="#171009"/>` +
      // петли инструментов + клещи в петле
      `<rect x="41" y="86" width="3.4" height="6" rx="1" fill="#241a0e"/><rect x="48.4" y="86" width="3.4" height="6" rx="1" fill="#241a0e"/><rect x="55.8" y="86" width="3.4" height="6" rx="1" fill="#241a0e"/>` +
      `<path d="M50.1,86 L50.1,80 M48.6,86 L47.6,81.4" stroke="#3a3226" stroke-width="1.4" fill="none"/>` +
      // пояс поверх фартука + пряжка + сумка
      `<rect x="35" y="97" width="30" height="5" rx="2.2" fill="#3a2a14"/>` +
      buckle(50, 99.5, 6, 4.6) +
      `<rect x="63" y="99" width="8" height="9" rx="2" fill="#241a0e" stroke="#3a2c14" stroke-width="1"/>` +
      // голова: лысеющий череп, рыжая борода-фигура с косичкой
      `<circle cx="50" cy="36" r="10" fill="#241a10"/>` +
      body2('M41.6,32 Q44,26.6 50,26.2 Q56,26.6 58.4,32 Q54,28.8 50,28.8 Q46,28.8 41.6,32 Z', '#1a1208') +
      body2('M41,40 Q40,52 50,54.6 Q60,52 59,40 Q54,46 50,46 Q46,46 41,40 Z', '#5a2a18') +
      body2('M54.6,42.6 Q58.4,46.6 57.4,51 Q55.4,47 52.8,44.6 Z', '#7a3a20') +
      body2('M43.4,42.6 Q41.6,46.6 42.6,51 Q44.6,47 47.2,44.6 Z', '#3a1a10') +
      `<circle cx="50" cy="55.6" r="1.6" fill="#5a2a18"/><path d="M47.6,55 L52.4,55" stroke="#3a2a14" stroke-width="1.2"/>` +
      `<path d="M44.6,33.4 Q50,31.6 55.4,33.4" stroke="#0d0906" stroke-width="1.1" fill="none"/>` +
      eye(46.4, 35.4, 1.2, '#ffb066') + eye(53.6, 35.4, 1.2, '#ffb066') +
      body2('M49.2,38.4 l1.6,.2 l.2,2.6 l-1.8,-.2 Z', '#171009') +
      `<path d="M46.6,43.4 Q50,45 53.4,43.4" stroke="#0a0704" stroke-width="1.2" fill="none"/>` +
      // правая рука — молот на плече (контракт dd-arm-r)
      '<g class="dd-arm-r" style="transform-origin:66px 58px;animation-duration:17.7s;animation-delay:-5.1s">' +
      limb('M66,58 L76,48 L78,38', 7) +
      `<circle cx="78" cy="37.4" r="2.6" fill="#241a10"/>` +
      `<rect x="74" y="14" width="4" height="26" rx="2" fill="#332614" transform="rotate(10 76 27)"/>` +
      `<path d="M74.6,32.6 L78.6,31.4 M75.2,36.6 L79.2,35.4" stroke="#241a0e" stroke-width="1.4" fill="none"/>` +
      blade('M68,6 L90,10 L88,20 L66,16 Z') +
      // фаски головки: свет сверху, тень снизу, клин-буты слева
      `<path d="M68.6,7 L89,10.8 L88.4,12.6 L68,8.8 Z" fill="#4a3a20"/>` +
      `<path d="M66.8,14.6 L87.6,18.4 L87.2,20 L66.4,16.4 Z" fill="${K.SH}"/>` +
      `<path d="M68,6 L64.6,9 L66,16 L68,16 Z" fill="#241c10"/>` +
      rivet(70.4, 12.6) +
      rim('M68,6 L90,10', .45) +
      '</g>' +
      // левая рука — клещи (контракт dd-arm-l)
      '<g class="dd-arm-l" style="transform-origin:34px 58px;animation-duration:15.6s;animation-delay:-1.5s">' +
      limb('M34,58 L26,70', 7) +
      `<circle cx="25.4" cy="71" r="2.6" fill="#241a10"/>` +
      `<path d="M25,72 L18.6,84.6 M26.6,72.6 L30.6,84.6" stroke="${K.iron}" stroke-width="2.2" fill="none" stroke-linecap="round"/>` +
      `<circle cx="25.6" cy="77.6" r="1.5" fill="${K.ironLt}"/>` +
      `<path d="M18.6,84.6 L17.4,88 M30.6,84.6 L31.6,88" stroke="${K.ironLt}" stroke-width="1.4" fill="none"/>` +
      '</g>' +
      rim('M67,54 L70,80', .5) + rim('M58,28.4 Q60,32 59.6,36', .35),

    // ══ СТРАЖНИК: кирас-шлем с назальником, табарда с городским знаком, копьё + баклер ══
    guard: () => sh(30) +
      limb('M44,100 L42,120 L40,134', 7.5) + limb('M56,100 L58,120 L60,134', 7.5) +
      body2('M34.6,128 L46,128 L46,136 L33.6,136 Z', '#241a0e') +
      body2('M54,128 L65.4,128 L66.4,136 L54,136 Z', '#241a0e') +
      `<path d="M36.6,122 L45,119 M55,119 L63.4,122" stroke="#0d0906" stroke-width="1.4" fill="none"/>` +
      // торс в стёганке + пластины
      body('M37,56 Q50,50 63,56 L65,80 Q63,98 50,100 Q37,98 35,80 Z') +
      body2('M37,58 Q34.8,69 34.8,80 Q36.4,91 41.6,98 Q37.4,90 37.4,80 Q37.4,69 39.4,59 Z', K.SH) +
      body2('M62,57 Q64.2,68 64.2,79 Q63,90 58.4,98 Q62,90 62,80 Q62,69 60,58 Z', K.LT) +
      // горжет-ошейник
      body2('M42,52 Q50,56.4 58,52 L58,56.4 Q50,60.8 42,56.4 Z', '#332e25') +
      `<path d="M43,53.6 Q50,57.4 57,53.6" stroke="#4a4438" stroke-width=".9" fill="none"/>` +
      // табарда с городским знаком-щитом (фигура + крест-вставка)
      body2('M42,58 L58,58 L60,94 Q50,100 40,94 Z', '#2a3444') +
      body2('M42.6,60 L46,60 L44.6,95.6 L41.4,93.4 Z', '#1c2430') +
      body2('M54,60 L57.4,60 L58.6,93.4 L55.4,95.6 Z', '#3a4a60') +
      body2('M45.6,65.6 L54.4,65.6 L54.4,75 Q50,79.4 45.6,75 Z', '#8a9ab0') +
      `<rect x="49.1" y="66.6" width="1.8" height="11.4" fill="#2a3444"/>` +
      `<rect x="45.6" y="70.4" width="8.8" height="1.8" fill="#2a3444"/>` +
      rivet(44, 63) + rivet(56, 63) +
      stitch('M43,59.6 L57,59.6', 'rgba(138,154,176,.4)') +
      // шлем: чашка-кивет с назалом и щёками + гребень-ребро
      body2('M40,38 Q40,24 50,22 Q60,24 60,38 L58,42 Q50,38 42,42 Z', '#241a10') +
      body2('M38.4,38.4 L61.6,38.4 L60,42.6 L40,42.6 Z', '#2c2214') +
      body2('M48.6,42 L51.4,42 L51,50 L49,50 Z', '#1d150d') +
      body2('M41,42.4 L44.6,42.8 L44,49 L41.4,47.6 Z', '#241a10') +
      body2('M59,42.4 L55.4,42.8 L56,49 L58.6,47.6 Z', '#2c2214') +
      `<path d="M44,26.4 Q50,23.4 56,26.4" stroke="#3a3226" stroke-width="1.6" fill="none"/>` +
      rivet(41.6, 40.4) + rivet(58.4, 40.4) +
      `<rect x="42.4" y="35.6" width="15.2" height="3" rx="1.4" fill="#0a0704"/>` +
      eye(46.4, 37.1, 1.1, '#ffd88a') + eye(53.6, 37.1, 1.1, '#ffd88a') +
      // правая рука — копьё (контракт dd-arm-r): древко с обмоткой, наконечник, шпор
      '<g class="dd-arm-r" style="transform-origin:62px 60px;animation-duration:18.4s;animation-delay:-6.6s">' +
      limb('M62,60 L70,54', 5.5) +
      `<circle cx="70.6" cy="53.4" r="2.4" fill="#241a10"/>` +
      `<rect x="71" y="10" width="3" height="96" rx="1.4" fill="#332614"/>` +
      `<path d="M71.4,44 L73.6,42.6 M71.4,48 L73.6,46.6 M71.4,64 L73.6,62.6" stroke="#241a0e" stroke-width="1.3" fill="none"/>` +
      blade('M72.5,10 L68,2 L77,2 Z') +
      `<path d="M73.2,8.6 L75.6,3" stroke="#d8b45a" stroke-width=".7" opacity=".6" fill="none"/>` +
      body2('M71,106 L74,106 L72.5,112.4 Z', '#241c10') +
      '</g>' +
      // левая рука — батлер на предплечье (контракт dd-arm-l)
      '<g class="dd-arm-l" style="transform-origin:38px 60px;animation-duration:16.3s;animation-delay:-2.7s">' +
      limb('M38,60 L30,70', 5.5) +
      `<circle cx="26.6" cy="74" r="6.4" fill="#241a10" stroke="#5a4322" stroke-width="1.2"/>` +
      `<circle cx="26.6" cy="74" r="2.2" fill="#3a2c14" stroke="#8a6a30" stroke-width=".9"/>` +
      rivet(22.6, 71.4) + rivet(30.6, 71.4) + rivet(26.6, 78.6) +
      `<path d="M21.4,71 Q26.6,67.6 31.8,71" stroke="#4a3a20" stroke-width=".9" fill="none"/>` +
      '</g>' +
      rim('M63,56 L65,80', .45) + rim('M56,26.6 Q59,30 59.4,34', .35),

    // ══ ТРАВНИЦА: шаль-накидка, пояс с сумками, ступка в левой, пучок трав ══
    herbalist: () => sh(28) +
      // сюртук: фигура + подкладка-полу + тональные пластины
      body2('M36,58 Q50,50 64,58 L68,120 Q50,128 32,120 Z', '#242c1a') +
      body2('M45.6,60 L54.4,60 L56.4,121.6 Q50,124.6 43.6,121.6 Z', '#1a2012') +
      body2('M37,61 Q34.6,90 33.6,118.6 L38.6,120.6 Q39.6,90 41.6,62.6 Z', '#141a0e') +
      body2('M60.6,61 Q63.6,90 64.8,118.6 L60,120.8 Q59,90 57.4,62.8 Z', '#3a4a28') +
      `<path d="M40,66 Q38,92 39.4,116 M60,66 Q62,92 60.6,116" stroke="#141a0e" stroke-width="1.2" fill="none" opacity=".8"/>` +
      stitch('M35,118 Q50,126 65,118', 'rgba(106,138,56,.4)') +
      // шаль-накидка поверх плеч + кисть
      body2('M37.6,58 Q50,51 62.4,58 L60.4,67 Q50,61 39.6,67 Z', '#2c3420') +
      body2('M52,58.6 Q58,56.6 62.4,58 L60.4,67 Q56.6,64.6 52.6,63.6 Z', '#3a4a28') +
      `<path d="M40.6,64.6 L40,67.4 M44.6,62.6 L44.2,65.4 M55.4,62.6 L55.8,65.4 M59.4,64.6 L60,67.4" stroke="#1a2012" stroke-width="1.2" fill="none"/>` +
      // пояс + сумки + ветка в поясе
      `<rect x="40" y="76" width="20" height="4" rx="2" fill="#33240f"/>` +
      buckle(50, 78, 4.8, 3.6) +
      `<rect x="41.6" y="80" width="6.4" height="7" rx="1.6" fill="#241a0e" stroke="#3a2c14" stroke-width=".9"/>` +
      `<rect x="52.4" y="80" width="6" height="6" rx="1.5" fill="#241a0e" stroke="#3a2c14" stroke-width=".9"/>` +
      `<path d="M58.4,76 L61.6,70 M60,73 L62.6,71.6" stroke="#4a6a28" stroke-width="1.2" fill="none"/>` +
      // голова: платок с узлом и хвостом, мягкое лицо
      `<circle cx="50" cy="40" r="9" fill="#241a10"/>` +
      body2('M40,42 Q38,26 50,24 Q62,26 60,42 Q55,36 50,36 Q45,36 40,42 Z', '#2c3420') +
      body2('M53,25.6 Q60,28 60,42 Q57.6,38.4 54.6,37 Q58,32 56,26.6 Z', '#3a4a28') +
      body2('M59.6,40 L63.4,44.6 L61.6,45.6 L58.6,42.4 Z', '#2c3420') +
      `<path d="M61.6,45.6 Q63.6,50 62,54" stroke="#2c3420" stroke-width="1.6" fill="none"/>` +
      `<path d="M43.6,44 Q50,47 56.4,44" stroke="#0a0704" stroke-width="1.2" fill="none"/>` +
      eye(46.6, 39.4, 1.2, '#a8d08a') + eye(53.4, 39.4, 1.2, '#a8d08a') +
      body2('M48.6,41.6 l1.4,.2 l.2,2 l-1.6,-.2 Z', '#171009') +
      `<path d="M44.6,36.6 Q46.6,35.4 48.4,36.4 M51.6,36.4 Q53.4,35.4 55.4,36.6" stroke="#0d0906" stroke-width=".9" fill="none"/>` +
      // правая рука — пучок трав (контракт dd-arm-r)
      '<g class="dd-arm-r" style="transform-origin:62px 62px;animation-duration:15.6s;animation-delay:-3.9s">' +
      limb('M62,62 L72,70 L74,78', 5) +
      `<circle cx="74.4" cy="78.6" r="2.2" fill="#241a10"/>` +
      `<path d="M74,79 L78.6,70.4 M74,79 L80.6,74.6 M74,79 L76,68.6 M74,79 L71.6,71.6" stroke="#4a6a28" stroke-width="1.7" fill="none" stroke-linecap="round"/>` +
      // листья-фигуры на стеблях
      body2('M78.6,70.4 l3,-2.2 l-1,3.4 Z', '#6a8a38') +
      body2('M80.6,74.6 l3.4,-1 l-1.6,3 Z', '#6a8a38') +
      body2('M76,68.6 l1.4,-3.4 l1.6,3 Z', '#6a8a38') +
      body2('M71.6,71.6 l-2.6,-2.4 l.6,3.4 Z', '#5a7a30') +
      `<path d="M72.6,80.6 Q74.4,82 76.2,80.6" stroke="#3a2a14" stroke-width="1.4" fill="none"/>` +
      `<circle cx="74.4" cy="81.6" r="1.5" fill="#3a2c14"/>` +
      '</g>' +
      // левая рука — ступка с пестиком (контракт dd-arm-l)
      '<g class="dd-arm-l" style="transform-origin:38px 62px;animation-duration:17.0s;animation-delay:-8.1s">' +
      limb('M38,62 L30,72', 5) +
      `<circle cx="29.4" cy="72.6" r="2.2" fill="#241a10"/>` +
      body2('M22.6,74.6 Q28,70.6 33.4,74.6 L32.2,81 Q28,84.4 23.8,81 Z', '#2a2418') +
      `<path d="M23.6,75.6 Q28,72.6 32.4,75.6" stroke="#3a3226" stroke-width="1" fill="none"/>` +
      `<path d="M28.6,73.6 L31.6,67.6" stroke="#332614" stroke-width="2" stroke-linecap="round"/>` +
      '</g>' +
      rim('M64,58 L68,120', .4) + rim('M56.6,28 Q59.4,32 59.8,38', .3)
  };

  return {
    has: k => !!ART[k],
    inner: k => (ART[k] ? ART[k]() : ''),
    svg: k => `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMax meet">${ART[k] ? ART[k]() : ''}</svg>`,
    keys: Object.keys(ART)
  };
})();

window.SpritesR4 = SpritesR4;
window.__r4miss = []; // раунд 3: без string-surgery — якоря не нужны, массив пуст по построению
})();

// ===== sprites-lore.js (verbatim module copy, rounds 3-4) =====
(function () {
'use strict';

const SpritesLore = (function () {
  // ── хелперы 1:1 из js/sprites.js ──
  const sh = (rx = 32, cx = 50) =>
    `<ellipse cx="${cx}" cy="136" rx="${rx}" ry="5" fill="url(#ddShadow)"/>`;
  const limb = (d, w = 7, c = '#17110b') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const body2 = (d, f = '#1d150d') => `<path d="${d}" fill="${f}"/>`;
  const eye = (x, y, r = 2, c = '#ff4a2a') =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" filter="url(#ddGlow)"/>`;
  const rim = (d, o = 0.5) =>
    `<path d="${d}" fill="none" stroke="#9a6a28" stroke-width="1.1" opacity="${o}" stroke-linecap="round"/>`;
  const buckle = (x, y, w = 5.4, h = 4.2, c = '#8a6a30') =>
    `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="1" fill="rgba(10,7,4,.6)" stroke="${c}" stroke-width="1"/>`;
  const rivet = (x, y, c = '#8a6a30') => `<circle cx="${x}" cy="${y}" r=".9" fill="${c}" opacity=".9"/>`;

  // ── палитра: лор «green snakes» × родная тёмная гамма игры ──
  const P = {
    deep:   '#0e1412', // глубокая тень (левые борта, подборы)
    base:   '#16211f', // база змеиных масс
    mid:    '#1a2426', // середина (хвост)
    mid2:   '#1e2a28', // светлая середина (виток, лицо, правые руки)
    skin:   '#1c2826', // кожа торса
    skinSh: '#101a18', // тень кожи
    skinLt: '#283634', // свет кожи
    lit:    '#243230', // освещённые пластины
    lit2:   '#2e3d3a', // самые светлые пластины (щитки, шипы)
    armL:   '#141d1b', // левые руки (в тени)
    horn:   '#141d1b', // рога
    leather:'#3a2a14', // ремни (родное дерево)
    metal:  '#8a6a30', metal2: '#b08d4a', metal3: '#d8b45a',
    steel:  '#2c2317', // сталь клинка (контракт оригинала)
    bone:   '#d8cba8', // клыки
    glow:   '#6affc8', // мятное свечение — идентичность марилита в игре
    rim:    '#9a6a28'  // тёплый rim факела
  };

  // ── ятаган-серп: лор «highly decorated weapons … scimitars».
  // Изогнутый полумесяц-клинок, гарда-планка с шариками, кожаная рукоять,
  // навершие-сфера с мятным самоцветом (ювелирная линия лора).
  // (hx, hy) — кисть; ang — поворот от вертикали; len — длина клинка.
  const scimitar = (hx, hy, ang, len = 14) => {
    const t = len;
    return `<g transform="translate(${hx},${hy}) rotate(${ang})">` +
      // клинок: полумесяц, выпуклый режущий край справа, изгиб кончика вверх
      `<path d="M-0.9,-0.6 Q-2,${-t * 0.53} 2.4,${-t} Q0.4,${-t * 0.5} 0.9,-0.6 Z" fill="${P.steel}" stroke="${P.metal2}" stroke-width=".85" stroke-linejoin="round"/>` +
      // блик на режущем крае
      `<path d="M0.35,${-t * 0.48} Q0.5,${-t * 0.25} 0.72,-0.9" fill="none" stroke="${P.metal3}" stroke-width=".6" opacity=".55"/>` +
      // гарда: изогнутая планка с шариками на концах
      `<path d="M-3.3,-1 Q0,-3.2 3.3,-1 Q0,-2 -3.3,-1 Z" fill="${P.metal}"/>` +
      `<circle cx="-3.3" cy="-1.35" r=".8" fill="${P.metal2}"/>` +
      `<circle cx="3.3" cy="-1.35" r=".8" fill="${P.metal2}"/>` +
      // рукоять (кожа) + навершие-сфера с самоцветом
      `<rect x="-.95" y="-.8" width="1.9" height="4.6" rx=".8" fill="${P.leather}"/>` +
      `<circle cx="0" cy="4.6" r="1.25" fill="${P.metal}"/>` +
      `<circle cx="0" cy="4.6" r=".55" fill="${P.glow}"/>` +
      `</g>`;
  };

  // браслеты на запястье: два металлических обруча (лор «bangles»)
  const bangles = (x1, y1, x2, y2, r = 1.9) =>
    `<circle cx="${x1}" cy="${y1}" r="${r}" fill="none" stroke="${P.metal2}" stroke-width=".85"/>` +
    `<circle cx="${x2}" cy="${y2}" r="${r * 0.92}" fill="none" stroke="${P.metal}" stroke-width=".85"/>`;

  const marilith = () =>
    sh(40) +
    // ══ НИЖНЯЯ ПОЛОВИНА: гигантская змея (лор-цитата 2) ══
    // виток, задний (база) + левая тень / правый свет
    body2('M16,133 Q12,114 33,106 Q53,99 71,107 Q88,115 84,131 Q83,136 50,136 Q17,136 16,133 Z', P.base) +
    body2('M16,133 Q12,114 33,106 Q36,105 39,104.4 Q22,112 19,124 Q18,130 20.5,134.2 Q17.5,134 16,133 Z', P.deep) +
    body2('M71,107 Q88,115 84,131 Q83,134.5 80,135.2 Q84.5,118 67.5,108.6 Q69,107.6 71,107 Z', P.lit) +
    // спинной гребень: 4 шипа по верхним дугам (фланкируют подъём торса)
    body2('M32,106.5 l2,-4.4 l2.5,3.8 Z', P.lit) +
    body2('M38,103.4 l2.1,-4.4 l2.5,3.8 Z', P.lit) +
    body2('M61.5,103.2 l2.1,-4.2 l2.4,3.6 Z', P.lit2) +
    body2('M67.5,106 l2,-4 l2.3,3.5 Z', P.lit2) +
    // виток, передний (светлее — тон-ступень к заднему)
    body2('M25,130 Q23,116 39,110 Q54,105 66,111 Q77,117 75,129 Q74,133 50,133 Q26,133 25,130 Z', P.mid2) +
    body2('M25,130 Q23,116 39,110 Q42,109 45,108.8 Q33,113.5 29,120.5 Q27,126 28.4,131.4 Q26,131 25,130 Z', P.deep) +
    body2('M66,111 Q77,117 75,129 Q74.2,132 71.4,132.6 Q73.6,119.5 63.8,112.4 Q64.9,111.6 66,111 Z', P.lit) +
    // чешуйки-пластины на переднем витке (правый свет / левая тень)
    body2('M62,126.5 l2.6,-.8 l.6,2.2 l-2.6,.8 Z', P.lit) +
    body2('M68,125 l2.4,-.7 l.5,2 l-2.4,.7 Z', P.lit) +
    body2('M33,124.5 l2.4,.8 l-.5,2.1 l-2.4,-.8 Z', P.deep) +
    // брюшные щитки: ряд эллипсов по нижней кромке (фигуры, не штрихи)
    body2('M27.6,134.4 q2.6,-2.4 5.4,-.3 q-2.4,2.5 -5.4,.3 Z', P.lit) +
    body2('M34.6,135 q2.6,-2.4 5.4,-.3 q-2.4,2.5 -5.4,.3 Z', P.lit) +
    body2('M41.6,135.4 q2.6,-2.4 5.4,-.3 q-2.4,2.5 -5.4,.3 Z', P.lit) +
    body2('M48.6,135.5 q2.6,-2.4 5.4,-.3 q-2.4,2.5 -5.4,.3 Z', P.lit2) +
    body2('M55.6,135.4 q2.6,-2.4 5.4,-.3 q-2.4,2.5 -5.4,.3 Z', P.lit2) +
    body2('M62.6,135 q2.6,-2.4 5.4,-.3 q-2.4,2.5 -5.4,.3 Z', P.lit2) +
    body2('M69.4,134.3 q2.6,-2.3 5.2,-.3 q-2.3,2.4 -5.2,.3 Z', P.lit2) +
    // warm rim по правой дуге витка (факел справа-сверху)
    rim('M71,107 Q88,115 84.5,130', .45) +
    // ══ ХВОСТ-КНУТ через перед виток (лор-цитата 3), dd-tail ══
    '<g class="dd-tail" style="transform-origin:76px 119px;animation-duration:12.4s;animation-delay:-2.6s">' +
    // тёмная нижняя кромка (объём)
    body2('M77,120.6 Q58,124 40,122.6 Q33,118.6 26.6,112.6 L27.3,112.3 Q34,118 40.6,121.7 Q58,123 77,119.8 Z', P.deep) +
    // тело хвоста: корень справа (x77), провис до (55,122), кончик-кнут вверх-влево (27,113.2)
    body2('M77,115.4 Q58,120.6 40,119.4 Q32,118 26.6,112.6 Q33,118.6 40,122.6 Q58,124 77,120.6 Z', P.mid) +
    // освещённая верхняя кромка хвоста (отделяет от витка)
    `<path d="M77,115.4 Q58,120.6 40,119.4 Q32,118 26.6,112.6" fill="none" stroke="${P.lit2}" stroke-width="1.4" opacity=".9"/>` +
    // dorsal-шипы хвоста
    body2('M62,119.8 l1.7,-3.4 l2,2.7 Z', P.lit) +
    body2('M50,120.6 l1.6,-3.2 l1.9,2.5 Z', P.lit) +
    body2('M38,119.2 l1.4,-3 l1.7,2.3 Z', P.lit) +
    rim('M77,115.4 Q68,118.2 60.5,120.2', .4) +
    '</g>' +
    // ══ ПОДЪЁМ ТОРСА из витка (S-колонна) ══
    body2('M42.5,112 Q40,98 44.5,88 Q46.5,82 46.5,77 L53.5,77 Q53.5,82 55.5,88 Q60,98 57.5,112 Q50,116.5 42.5,112 Z', P.base) +
    body2('M42.5,112 Q40,98 44.5,88 Q46.5,82 46.5,77 L49.5,77 Q48.4,84 46.4,90 Q44,99 45.6,113 Q43.6,112.6 42.5,112 Z', P.deep) +
    body2('M52.8,79.5 Q53,86 54.8,92 Q57,101 55,113.5 Q56.6,113 57.5,112 Q59.6,99 56.6,90.5 Q54.6,84.5 54.6,79.5 Z', P.lit) +
    // чешуйки-пластины на правом борту подъёма (yuan-ti-намёк, лор-цитата 5)
    body2('M52.6,92 l2.6,-.8 l.6,2.2 l-2.6,.8 Z', P.lit2) +
    body2('M51.6,100 l2.8,-.8 l.6,2.4 l-2.8,.8 Z', P.lit2) +
    body2('M50.8,108 l2.8,-.6 l.5,2.2 l-2.8,.6 Z', P.lit2) +
    rim('M54.6,80 Q57,90 56.8,102', .4) +
    // посадка колонны торса в виток: тень-подбор (иначе столб «висит»)
    `<path d="M41.5,111 Q50,116.8 58.5,111 Q56.5,117.8 50,118.8 Q43.5,117.8 41.5,111 Z" fill="${P.deep}" opacity=".55"/>` +
    // ══ ТОРС: женственная фигура от пояса вверх (лор-цитата 1) ══
    body2('M41.8,55 Q50,50.5 58.2,55 L59,64 Q57.5,71 56.3,77.5 Q50,80.5 43.7,77.5 Q42.5,71 41,64 Z', P.skin) +
    // тень слева / свет справа (тональные пластины, урок v6)
    body2('M41.8,55 Q43.6,53.2 45.8,52.4 Q43.6,56.5 43,62.5 Q42.4,69.5 43.2,75 Q43.6,77.4 44.2,78.6 Q42.6,76 41.8,71.5 Q40.9,64 41,58 Z', P.skinSh) +
    body2('M58.2,55 Q59,60.5 58.6,66 Q58,72 56.6,77.5 Q55.6,78.3 54.6,78.7 Q56,72 56.4,66 Q56.8,59 56,53.4 Q57.2,53.8 58.2,55 Z', P.skinLt) +
    // тень под ключицами (грудь — намёк пластиной, без анатомии)
    body2('M45.5,58.5 Q50,63.5 54.5,58.5 Q50,61.5 45.5,58.5 Z', P.base) +
    // талия: сужающая тень
    body2('M44.8,71 Q50,74 55.2,71 Q54.2,75.5 50,76.8 Q45.8,75.5 44.8,71 Z', P.skinSh) +
    // ремень + заклёпки
    `<path d="M44,72.5 Q50,75 56,72.5" fill="none" stroke="${P.leather}" stroke-width="1.9" stroke-linecap="round"/>` +
    rivet(46.2, 73.6, P.metal2) + rivet(53.8, 73.6, P.metal2) +
    // нагрудная перетяжка (кожаный ремень через плечо) + пряжка с самоцветом
    `<path d="M45.2,55.5 L55.4,72.5" fill="none" stroke="${P.leather}" stroke-width="2.4" stroke-linecap="round"/>` +
    buckle(50.3, 64.2, 4.6, 3.8, P.metal2) +
    eye(50.3, 64.2, .85, P.glow) +
    // ожерелье: дуга + металлические бусины (лор «jewelry»)
    `<path d="M46,55.2 Q50,58.4 54,55.2" fill="none" stroke="${P.metal}" stroke-width=".9"/>` +
    `<circle cx="46" cy="55.2" r=".55" fill="${P.metal2}"/>` +
    `<circle cx="54" cy="55.2" r=".55" fill="${P.metal2}"/>` +
    // чешуйки на правом плече (yuan-ti-намёк)
    body2('M55.4,55.4 l2.2,-.7 l.5,1.9 l-2.2,.7 Z', P.lit) +
    body2('M53.4,57.4 l2,-.6 l.4,1.7 l-2,.6 Z', P.lit) +
    rim('M58,55 Q59,62 58.4,70 Q57.8,75 56.4,78', .5) +
    // ══ ШЕСТЬ РУК (лор-цитата 1) ══
    // левая верхняя — поднята, держит ятаган; нарукаж-браслет
    '<g class="dd-arm-l" style="transform-origin:44.5px 56px;animation-duration:13.8s;animation-delay:-2.2s">' +
    limb('M44.5,56 Q38.5,53.5 36,50.5 Q33,47 31,43.5', 4.2, P.armL) +
    `<circle cx="37.4" cy="52" r="2.1" fill="none" stroke="${P.metal}" stroke-width=".9"/>` +
    `<circle cx="31" cy="43.5" r="2" fill="${P.armL}"/>` +
    scimitar(31, 43.5, -32, 14) +
    '</g>' +
    // левая средняя — открытая, браслеты (ювелирная линия лора)
    '<g class="dd-arm-l" style="transform-origin:43.5px 64px;animation-duration:14.5s;animation-delay:-6.4s">' +
    limb('M43.5,64 Q37,67.5 34,67 Q30.8,66 28.5,64', 4.2, P.armL) +
    bangles(30.8, 65, 32.6, 65.9) +
    `<circle cx="28.5" cy="64" r="2" fill="${P.armL}"/>` +
    '</g>' +
    // левая нижняя — опущена, открытая, браслеты
    '<g class="dd-arm-l" style="transform-origin:44.5px 72px;animation-duration:15.2s;animation-delay:-1.1s">' +
    limb('M44.5,72 Q40,77 38,80.5 Q35.6,84.5 34.2,88', 4.2, P.armL) +
    bangles(36.4, 84.6, 35.2, 86.4) +
    `<circle cx="34.2" cy="88" r="2" fill="${P.armL}"/>` +
    '</g>' +
    // правая верхняя — поднята, ятаган; нарукаж; rim
    '<g class="dd-arm-r" style="transform-origin:55.5px 56px;animation-duration:13.8s;animation-delay:-5s">' +
    limb('M55.5,56 Q61.5,53.5 64,50.5 Q67,47 69,43.5', 4.2, P.mid2) +
    `<circle cx="62.6" cy="52" r="2.1" fill="none" stroke="${P.metal2}" stroke-width=".9"/>` +
    `<circle cx="69" cy="43.5" r="2" fill="${P.mid2}"/>` +
    scimitar(69, 43.5, 32, 14) +
    rim('M64,50.5 Q67,47 69,43.5', .4) +
    '</g>' +
    // правая средняя — прямая атака вперёд, ятаган горизонтально
    '<g class="dd-arm-r" style="transform-origin:56.5px 64px;animation-duration:14.5s;animation-delay:-8.8s">' +
    limb('M56.5,64 Q63,67 66,66 Q69.4,64.8 72,63.2', 4.2, P.mid2) +
    `<circle cx="72" cy="63.2" r="2" fill="${P.mid2}"/>` +
    scimitar(72, 63.2, 85, 15) +
    '</g>' +
    // правая нижняя — опущена, открытая, браслеты; rim
    '<g class="dd-arm-r" style="transform-origin:55.5px 72px;animation-duration:15.2s;animation-delay:-3.7s">' +
    limb('M55.5,72 Q60.5,77 62.5,80.5 Q64.6,84.5 65.6,88', 4.2, P.mid2) +
    bangles(63.6, 84.6, 64.8, 86.4) +
    `<circle cx="65.6" cy="88" r="2" fill="${P.mid2}"/>` +
    rim('M62.5,80.5 Q64.6,84.5 65.6,88', .35) +
    '</g>' +
    // ══ ГОЛОВА (dd-head): рога, клыки, чешуйки, мятные глаза ══
    '<g class="dd-head" style="transform-origin:50px 50px;animation-duration:12.6s;animation-delay:-4.1s">' +
    // шея + чешуйки (yuan-ti-намёк)
    body2('M47.2,46.5 L47,52.5 L53,52.5 L52.8,46.5 Z', P.base) +
    body2('M47.6,48.6 l2,-.5 l.3,1.6 l-2,.5 Z', P.lit) +
    body2('M50.4,49.6 l2,-.5 l.3,1.6 l-2,.5 Z', P.lit) +
    // рога: серпы от висков вверх (правый — со светлой кромкой)
    body2('M44.2,29.5 Q41.5,25.5 43.8,19.2 Q44.3,23.5 46.8,27.5 Z', P.horn) +
    body2('M55.8,29.5 Q58.5,25.5 56.2,19.2 Q55.7,23.5 53.2,27.5 Z', P.mid) +
    rim('M56.2,19.2 Q58.5,25.5 55.8,29.5', .5) +
    // череп: женское сердце-овал, тень слева / свет справа
    body2('M43.6,32.5 Q44,26.5 50,25.4 Q56,26.5 56.4,32.5 L56,39.6 Q54.4,46.4 50,47.6 Q45.6,46.4 44,39.6 Z', P.mid2) +
    body2('M44,31 Q44.8,27 49,25.7 Q46,28.5 45.4,33 Q45,38.5 45.8,43 Q46.2,45 46.8,46.6 Q45.2,45 44.4,41 Q43.6,36.5 44,31 Z', P.deep) +
    body2('M55,29 Q56.2,33 55.9,38 Q55.4,43.4 53.6,46.6 Q52.8,47.2 52,47.5 Q53.9,43.8 54.4,38.6 Q54.9,33.8 54.2,29.6 Q54.6,29.2 55,29 Z', P.lit2) +
    // надбровные пластины (демоническая строгость, но тонкие — «attractive»)
    body2('M45.6,34.6 L48.6,33.9 L48.4,35.3 L45.8,36 Z', P.deep) +
    body2('M54.4,34.6 L51.4,33.9 L51.6,35.3 L54.2,36 Z', P.deep) +
    // диадема: металлическая лента на лбу + центральный самоцвет (ювелирная линия лора)
    `<path d="M44.8,31.2 Q50,29.3 55.2,31.2" fill="none" stroke="${P.metal}" stroke-width="1.1"/>` +
    `<rect x="48.7" y="29.2" width="2.6" height="2.3" rx=".7" fill="rgba(10,7,4,.6)" stroke="${P.metal2}" stroke-width=".8"/>` +
    `<circle cx="50" cy="30.35" r=".75" fill="${P.glow}"/>` +
    // глаза: мятное свечение — идентичность марилита в игре
    eye(47.5, 37.2, 1.25, P.glow) + eye(52.5, 37.2, 1.25, P.glow) +
    // тень переносицы (фигура, не штрих)
    body2('M49.4,38.4 l1.3,.2 l.2,3.2 l-1.4,-.2 Z', P.deep) +
    // чешуйки на щеках (yuan-ti-намёк): левая — в тени, правые — у света
    body2('M44.8,39.4 l1.7,.5 l-.3,1.8 l-1.7,-.5 Z', P.mid) +
    body2('M53.8,40.6 l1.9,-.6 l.4,1.8 l-1.9,.6 Z', P.lit) +
    body2('M54.3,43.2 l1.6,-.5 l.3,1.6 l-1.6,.5 Z', P.lit) +
    // рот + клыки (кость)
    `<path d="M47.6,43.6 Q50,45.2 52.4,43.6" fill="none" stroke="#0a0f0d" stroke-width="1.1" stroke-linecap="round"/>` +
    body2('M48.3,44.1 l.75,1.7 l.85,-1.45 Z', P.bone) +
    body2('M51.7,44.1 l-.75,1.7 l-.85,-1.45 Z', P.bone) +
    // тень под нижней губой: подбородок читается фигурой
    body2('M46.8,45.4 Q50,46.8 53.2,45.4 Q51.8,47 50,47.2 Q48.2,47 46.8,45.4 Z', P.deep) +
    rim('M56.2,32 Q56.4,38 55.4,43', .45) +
    '</g>';

  const ART = { marilith };

  return {
    has: k => !!ART[k],
    inner: k => (ART[k] ? ART[k]() : ''),
    svg: k => `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMax meet">${ART[k] ? ART[k]() : ''}</svg>`,
    keys: Object.keys(ART)
  };
})();

window.SpritesLore = SpritesLore;
})();

// ===== sprites-b4.js (verbatim module copy, rounds 3-4) =====
(function () {
'use strict';

const SpritesB4 = (function () {
  // ── хелперы 1:1 из js/sprites.js ──
  const sh = (rx = 32, cx = 50) =>
    `<ellipse cx="${cx}" cy="136" rx="${rx}" ry="5" fill="url(#ddShadow)"/>`;
  const limb = (d, w = 7, c = '#17110b') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const body = d => `<path d="${d}" fill="url(#ddBody)"/>`;
  const body2 = (d, f = '#1d150d') => `<path d="${d}" fill="${f}"/>`;
  const eye = (x, y, r = 2, c = '#ff4a2a') =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" filter="url(#ddGlow)"/>`;
  const blade = d =>
    `<path d="${d}" fill="#2c2317" stroke="#b08d4a" stroke-width="0.9" stroke-linejoin="round"/>`;
  const rim = (d, o = 0.5) =>
    `<path d="${d}" fill="none" stroke="#9a6a28" stroke-width="1.1" opacity="${o}" stroke-linecap="round"/>`;
  const buckle = (x, y, w = 5.4, h = 4.2, c = '#8a6a30') =>
    `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="1" fill="rgba(10,7,4,.6)" stroke="${c}" stroke-width="1"/>`;
  const rivet = (x, y, c = '#8a6a30') => `<circle cx="${x}" cy="${y}" r=".9" fill="${c}" opacity=".9"/>`;
  const hair = (d, w = 2.6, c = '#241a10') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

  // группа руки с контрактом dd-arm-l/r (пивот/длительность/задержка — от оригинала)
  const armG = (side, pv, dur, del, inner) =>
    '<g class="dd-arm-' + side + '" style="transform-origin:' + pv[0] + 'px ' + pv[1] +
    'px;animation-duration:' + dur + 's;animation-delay:' + del + 's">' + inner + '</g>';

  const ART = {

    // ══ СУНДУК: крышка-купол, железные полосы с заклёпками, свечение из щели ══
    chest: () => sh(30) +
      // корпус: передник + левая тень + правый свет
      body2('M22,84 L78,84 L78,124 Q78,130 72,130 L28,130 Q22,130 22,124 Z', '#241a0e') +
      body2('M22,84 L33,84 L33,130 L28,130 Q22,130 22,124 Z', '#1d150d') +
      body2('M67,84 L78,84 L78,124 Q78,130 72,130 L67,130 Z', '#2c2012') +
      // стыки досок корпуса
      `<path d="M23,101 L77,101 M23,115 L77,115" stroke="#171009" stroke-width="1.1" fill="none"/>` +
      // крышка: купол + две тональные пластины (тень слева, свет справа)
      body2('M22,84 Q24,62 50,60 Q76,62 78,84 Z', '#2c2012') +
      body2('M22,84 Q24,62 50,60 Q40,65 35,74 Q32,80 32,84 Z', '#241a0e') +
      body2('M56,60.8 Q68,64 73,74 Q76,80 76.6,84 L78,84 Q76,62 50,60 Z', '#332614') +
      // тень под крышкой
      `<rect x="22" y="82" width="56" height="4.6" fill="#171009"/>` +
      // железные полосы с бликом и заклёпками
      `<rect x="33" y="63" width="5" height="65" fill="#3a3226"/>` +
      `<rect x="62" y="63" width="5" height="65" fill="#3a3226"/>` +
      `<rect x="33" y="63" width="1.5" height="65" fill="#4a4234"/>` +
      `<rect x="62" y="63" width="1.5" height="65" fill="#4a4234"/>` +
      rivet(35.5, 70, '#5a5040') + rivet(35.5, 92, '#5a5040') + rivet(35.5, 118, '#5a5040') +
      rivet(64.5, 70, '#5a5040') + rivet(64.5, 92, '#5a5040') + rivet(64.5, 118, '#5a5040') +
      // замочная склянка с ключевым отверстием
      `<rect x="44" y="80" width="12" height="15" rx="2.4" fill="#5a4a28"/>` +
      `<rect x="45.4" y="81.4" width="9.2" height="12.2" rx="1.8" fill="none" stroke="#3a2c14" stroke-width="1"/>` +
      `<circle cx="50" cy="86.4" r="2.2" fill="#0a0704"/>` +
      `<path d="M50,88 l0,4.4" stroke="#0a0704" stroke-width="1.8"/>` +
      // свечение из щели под крышкой: rect, а НЕ линия — у горизонтальной линии
      // bbox нулевой высоты и процентный фильтр ddGlow схлопывается в ноль
      `<rect x="24" y="83.8" width="18.5" height="1.2" fill="#e8b04a" filter="url(#ddGlow)" opacity="0.7"/>` +
      `<rect x="57.5" y="83.8" width="18.5" height="1.2" fill="#e8b04a" filter="url(#ddGlow)" opacity="0.7"/>` +
      // угловые накладки
      body2('M22,120 l6,0 l0,6 q-4,0 -6,-4 Z', '#3a3226') +
      body2('M78,120 l-6,0 l0,6 q4,0 6,-4 Z', '#3a3226') +
      rim('M78,84 L78,124', 0.4) + rim('M64,62.8 Q72,67 75.4,76', 0.35),

    // ══ ФОНТАН: каменная чаша с резьбой, свечением-водой, струя и капли ══
    fountain: () => sh(34) +
      // колонна постамента
      body2('M44,96 L44,74 L56,74 L56,96 Z', '#2a2418') +
      body2('M44,96 L44,74 L48,74 L48,96 Z', '#201b12') +
      // чаша: левая тень, правый свет, резьба
      body2('M24,96 L76,96 L71,124 Q68,131 50,131 Q32,131 29,124 Z', '#2a2418') +
      body2('M24,96 L36,96 L33,128 Q30,127 29,124 Z', '#201b12') +
      body2('M64,96 L76,96 L71,124 Q68,131 50,131 Q60,128 63,120 Z', '#332c1e') +
      `<path d="M34,104 Q50,110 66,104 M36,114 Q50,119 64,114" stroke="#201b12" stroke-width="1.4" fill="none"/>` +
      // обод + вода (три тона, свечение)
      `<ellipse cx="50" cy="96" rx="26" ry="7.4" fill="#1a1610"/>` +
      `<ellipse cx="50" cy="95" rx="22" ry="5.8" fill="#1a3a44" filter="url(#ddGlow)"/>` +
      `<ellipse cx="50" cy="94.2" rx="14" ry="3.4" fill="#3a7a88" opacity="0.85"/>` +
      `<ellipse cx="44" cy="93.6" rx="5" ry="1.2" fill="#5aaabb" opacity="0.5"/>` +
      // струя: два тона
      `<path d="M50,74 Q43,60 50,48 Q57,60 50,74 Z" fill="#5aaabb" opacity="0.85" filter="url(#ddGlow)"/>` +
      `<path d="M50,66 Q47,58 50,51 Q53,58 50,66 Z" fill="#8ad0e0" opacity="0.7"/>` +
      // капли (анимационный контракт dd-ember / dd-ember2)
      `<circle cx="41" cy="58" r="1.6" fill="#8ad0e0" class="dd-ember"/>` +
      `<circle cx="59" cy="54" r="1.4" fill="#8ad0e0" class="dd-ember2"/>` +
      `<circle cx="50" cy="42" r="1.6" fill="#aae0f0" class="dd-ember"/>` +
      rim('M76,96 L71,124', 0.4),

    // ══ КУПЕЦ: фигура в капюшоне, рюкзак, фонарь на палке, кот ══
    merchant: () => sh(32) +
      // ноги
      limb('M44,102 L42,120 L40,134', 7.5) + limb('M56,102 L58,120 L60,134', 7.5) +
      // торс-плащ со складками
      body('M36,58 Q50,50 64,58 L66,84 Q64,102 50,104 Q36,102 34,84 Z') +
      `<path d="M42,62 Q40,80 42,98 M50,58 Q49,80 50,100 M58,62 Q60,80 58,98" stroke="#0f0a06" stroke-width="1.2" fill="none" opacity="0.7"/>` +
      // рюкзак: корпус, клапан, ремни, пряжка
      body2('M62,58 Q77,56 79,74 Q79,92 66,94 Z', '#241a0e') +
      body2('M62,58 Q74,57 77,68 Q70,72 63,70 Z', '#2c2012') +
      `<path d="M64,66 L77,71 M64,78 L77,83" stroke="#3a2c14" stroke-width="1.6"/>` +
      buckle(70, 74.5, 4, 3.2, '#5a4a28') +
      rivet(66, 62, '#5a4a28') + rivet(74, 88, '#5a4a28') +
      // ремень через грудь к рюкзаку
      `<path d="M45,57 Q54,66 63,64" stroke="#3a2c14" stroke-width="1.8" fill="none"/>` +
      // капюшон: две пластины + тёмное лицо
      body2('M37,42 Q37,22 50,20 Q63,22 63,42 Q56,35 50,35 Q44,35 37,42 Z', '#191208') +
      body2('M37,42 Q37,22 50,20 Q42,26 40,34 Q39,39 39,42 Z', '#120d06') +
      `<ellipse cx="50" cy="42" rx="8" ry="9" fill="#0d0906"/>` +
      eye(47, 42, 1.2, '#e8c46a') + eye(53, 42, 1.2, '#e8c46a') +
      // рука с палкой и фонарём
      limb('M38,64 L28,72', 5.5) +
      `<path d="M28,72 L25,80" stroke="#3a2c14" stroke-width="2"/>` +
      `<rect x="19" y="80" width="12" height="14" rx="2" fill="#241a0e" stroke="#5a4a28" stroke-width="1.2"/>` +
      `<rect x="21.6" y="83" width="6.8" height="8" rx="1" fill="#e8b04a" filter="url(#ddGlow)"/>` +
      `<path d="M25,80 L25,94 M21,87 L29,87" stroke="#241a0e" stroke-width="0.9" opacity="0.8"/>` +
      `<path d="M23,80 Q25,76 27,80" fill="none" stroke="#5a4a28" stroke-width="1.4"/>` +
      // кот: тело, уши, глаза, хвост
      body2('M12,128 Q10,119 17,117 Q24,115 26,122 Q28,129 23,131 L12,131 Z', '#14100a') +
      `<path d="M15,117.5 L14,112 L18.5,115.5 Z M22.5,116 L25,111 L26,117 Z" fill="#14100a"/>` +
      eye(17.5, 121.5, 0.9, '#a8e05a') + eye(22.5, 121.5, 0.9, '#a8e05a') +
      `<path d="M26,126 Q31,124 30,118" stroke="#14100a" stroke-width="2" fill="none" stroke-linecap="round"/>`,

    // ══ ФАКЕЛ: обмотанная рукоять, железная чаша, трёхслойное пламя ══
    torch: () =>
      // рукоять + обмотка
      `<rect x="46" y="70" width="8" height="46" rx="3" fill="#241a0e"/>` +
      `<path d="M46,80 l8,-3 M46,88 l8,-3 M46,96 l8,-3 M46,104 l8,-3" stroke="#1d150d" stroke-width="1.6"/>` +
      // железная чаша с окантовкой и заклёпками
      `<path d="M41,70 L59,70 L54.6,86 L45.4,86 Z" fill="#2c2012"/>` +
      `<rect x="41" y="68" width="18" height="4" rx="1.6" fill="#3a3226"/>` +
      rivet(44, 70, '#5a5040') + rivet(56, 70, '#5a5040') +
      // пламя: три слоя (контракт dd-flame)
      `<g class="dd-flame">` +
      `<path d="M50,24 Q60,42 63,54 Q66,66 50,72 Q34,66 37,54 Q40,42 50,24 Z" fill="#7a2c08"/>` +
      `<path d="M50,38 Q56,50 57.6,58 Q58.6,66 50,69 Q41.4,66 42.4,58 Q44,50 50,38 Z" fill="#c85a10"/>` +
      `<path d="M50,50 Q53.4,56 53.2,62 Q52.4,66.4 50,67 Q47.6,66.4 46.8,62 Q46.6,56 50,50 Z" fill="#f0b040"/>` +
      `</g>` +
      // искры (контракт)
      `<circle cx="39" cy="32" r="1.4" fill="#ff8a30" class="dd-ember"/>` +
      `<circle cx="61" cy="28" r="1.2" fill="#ff8a30" class="dd-ember2"/>` +
      rim('M59,70 L54.6,86', 0.4),

    // ══ КОСТИ: череп с челюстью, рёбра, длинные кости ══
    bones: () =>
      `<ellipse cx="50" cy="132" rx="30" ry="4" fill="url(#ddShadow)"/>` +
      // череп: мозговой корпус + челюсть
      body2('M27,120 Q26,110 34,108 Q42,110 41,120 Q40,126 34,127 Q28,126 27,120 Z', '#2a2114') +
      body2('M29,126 L39,126 L38,131.4 Q34,133.4 30,131.4 Z', '#241c12') +
      `<circle cx="31" cy="118" r="2" fill="#0a0704"/><circle cx="37" cy="118" r="2" fill="#0a0704"/>` +
      `<path d="M33,121.6 l2,0 l0,2.4 l-2,0 Z" fill="#0a0704"/>` +
      `<path d="M30,128.8 h8" stroke="#0a0704" stroke-width="1.1"/>` +
      // рёбра: три дуги
      `<path d="M52,112 Q60,114 58,122 M57,110 Q66,113 63,121 M62,109 Q71,112 68,120" stroke="#2a2114" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
      // длинные кости с головками
      limb('M46,130 L68,122', 3.4, '#2a2114') + limb('M50,134 L74,129', 3, '#241c12') +
      `<circle cx="68" cy="122" r="2.2" fill="#2a2114"/><circle cx="74" cy="129" r="2" fill="#241c12"/>` +
      rim('M40.4,114 Q41,109.4 35.6,108.2', 0.3),

    // ══ ЗНАМЯ: шест с навершиями, полотно со складками, солнечная эмблема ══
    banner: () =>
      // шест + навершия
      `<path d="M28,4 L72,4 L72,8 L28,8 Z" fill="#241a0e"/>` +
      `<circle cx="28" cy="6" r="2.6" fill="#5a4a28"/><circle cx="72" cy="6" r="2.6" fill="#5a4a28"/>` +
      // полотно: основа + левая тень + правый свет
      body2('M34,8 L66,8 L66,86 L58,78 L50,88 L42,78 L34,86 Z', '#3a1418') +
      body2('M34,8 L41,8 L41,84 L34,86 Z', '#2c0f12') +
      body2('M59,8 L66,8 L66,86 L59,80 Z', '#4a1c20') +
      // подгиб низа
      `<path d="M36,82 L42,76 L50,85 L58,76 L64,82" stroke="#241a10" stroke-width="1" fill="none" opacity="0.8"/>` +
      // эмблема: кольцо + ядро + лучи (солнце)
      `<circle cx="50" cy="34" r="9" fill="none" stroke="#8a6a30" stroke-width="1.6"/>` +
      `<circle cx="50" cy="34" r="3.4" fill="#8a6a30" opacity="0.85"/>` +
      `<path d="M50,21.6 L50,25.4 M50,42.6 L50,46.4 M37.6,34 L41.4,34 M58.6,34 L62.4,34 M41.4,25.4 L44,28 M58.6,25.4 L56,28 M41.4,42.6 L44,40 M58.6,42.6 L56,40" stroke="#8a6a30" stroke-width="1.3"/>` +
      rim('M66,8 L66,86', 0.35),

    // ══ ПАУТИНА: угловая, плотные радиальные и спиральные нити ══
    web: () =>
      `<g stroke="#3a3428" stroke-width="1" fill="none" opacity="0.7">` +
      // радиальные нити
      `<path d="M0,0 L46,8 M0,0 L40,24 M0,0 L26,38 M0,0 L10,46 M0,0 L2,50"/>` +
      // спиральные нити (три кольца)
      `<path d="M46,8 Q32,12 40,24 Q26,27 26,38 Q15,37 10,46 Q5,42 2,50"/>` +
      `<path d="M32,6 Q24,10 28,17 Q18,19 17,27 Q9,26 6,33"/>` +
      `<path d="M18,4 Q12,7 14,12 Q7,13 6,19"/>` +
      `</g>` +
      // роса
      `<circle cx="28" cy="17" r="0.9" fill="#5a5040" opacity="0.8"/><circle cx="17" cy="27" r="0.8" fill="#5a5040" opacity="0.8"/>`,

    // ══ ДВЕРЬ: арочный проём, замковый камень, ручка ══
    door: () =>
      // косяк + светлая пластина правой колонны
      body2('M20,136 L20,40 Q50,8 80,40 L80,136 Z', '#241a0e') +
      body2('M74,44 Q74,40 72,37 L80,40 L80,136 L74,136 Z', '#2c2012') +
      // тёмный проём
      body2('M26,136 L26,44 Q50,16 74,44 L74,136 Z', '#0a0704') +
      // арка + замковый камень НА вершине арки ( apex кривой Q ≈ y30, не y16 )
      `<path d="M26,44 Q50,16 74,44" fill="none" stroke="#3a2c14" stroke-width="2"/>` +
      body2('M45.4,32.6 L54.6,32.6 L56,25.4 Q50,23.6 44,25.4 Z', '#3a2c14') +
      // ручка с бликом
      `<circle cx="66" cy="92" r="3" fill="#5a4a28"/>` +
      `<circle cx="65.2" cy="91.2" r="1" fill="#8a7a4a"/>` +
      rim('M80,40 L80,136', 0.4) + rim('M73.5,43 Q64,31.5 51,30.2', 0.35),

    // ══ ДВЕРЬ ЗАКРЫТА: створка из досок, железные полосы, заклёпки ══
    door_closed: () =>
      body2('M20,136 L20,40 Q50,8 80,40 L80,136 Z', '#241a0e') +
      body2('M26,136 L26,44 Q50,16 74,44 L74,136 Z', '#0a0704') +
      // створка + стыки досок
      body2('M28,136 L28,45 Q50,19 72,45 L72,136 Z', '#1d150d') +
      `<path d="M36,38 L36,136 M44,33 L44,136 M52,32 L52,136 M60,34 L60,136 M68,40 L68,136" stroke="#171009" stroke-width="1.4"/>` +
      // железные полосы с заклёпками
      `<rect x="27" y="60" width="46" height="4.4" fill="#3a3226"/>` +
      `<rect x="27" y="104" width="46" height="4.4" fill="#3a3226"/>` +
      rivet(31, 62.2, '#5a5040') + rivet(50, 62.2, '#5a5040') + rivet(69, 62.2, '#5a5040') +
      rivet(31, 106.2, '#5a5040') + rivet(50, 106.2, '#5a5040') + rivet(69, 106.2, '#5a5040') +
      // ручка
      `<circle cx="66" cy="92" r="3" fill="#5a4a28"/>` +
      `<circle cx="65.2" cy="91.2" r="1" fill="#8a7a4a"/>` +
      rim('M80,40 L80,136', 0.4),

    // ══ ДВЕРЬ ОТКРЫТА: распахнутая створка, глубина коридора, искры ══
    door_open: () =>
      // косяк + правая колонна
      body2('M20,136 L20,40 Q50,8 80,40 L80,136 Z', '#241a0e') +
      body2('M74,44 Q74,40 72,37 L80,40 L80,136 L74,136 Z', '#2c2012') +
      // очень тёмный проём
      body2('M26,136 L26,44 Q50,16 74,44 L74,136 Z', '#050403') +
      `<path d="M26,44 Q50,16 74,44" fill="none" stroke="#3a2c14" stroke-width="2"/>` +
      // слабое свечение из глубины коридора
      `<ellipse cx="50" cy="122" rx="15" ry="9" fill="#241a0e" opacity="0.5"/>` +
      `<ellipse cx="50" cy="126" rx="8" ry="4" fill="#2c2012" opacity="0.45"/>` +
      // искры (контракт dd-ember / dd-ember2)
      `<circle cx="44" cy="112" r="1.2" fill="#5a4a28" class="dd-ember"/>` +
      `<circle cx="56" cy="106" r="1" fill="#5a4a28" class="dd-ember2"/>` +
      // створка, распахнутая наружу (петли справа): тон коры, как у косяка,
      // иначе створка сливается с тёмным фоном превью-стенда
      body2('M74,44 L89,35 L89,127 L74,136 Z', '#241a0e') +
      body2('M74,44 L80,40.4 L80,131.6 L74,136 Z', '#171009') +
      `<path d="M83,38 L83,130 M87,36 L87,128" stroke="#171009" stroke-width="1.3"/>` +
      `<circle cx="81" cy="88" r="2.4" fill="#5a4a28"/>` +
      rim('M80,40 L80,136', 0.4) + rim('M89,35 L89,127', 0.3),

    // ══ ДВЕРЬ ЗАПЕРТА: накладные планки, тяжёлый замок, заклёпки ══
    door_locked: () =>
      body2('M20,136 L20,40 Q50,8 80,40 L80,136 Z', '#241a0e') +
      body2('M26,136 L26,44 Q50,16 74,44 L74,136 Z', '#0a0704') +
      // створка + доски
      body2('M28,136 L28,45 Q50,19 72,45 L72,136 Z', '#1d150d') +
      `<path d="M36,38 L36,136 M50,32 L50,136 M64,38 L64,136" stroke="#171009" stroke-width="1.4"/>` +
      // накладные железные планки (слегка повёрнуты)
      `<rect x="23" y="64" width="54" height="5" rx="2" fill="#3a3226" transform="rotate(-8 50 66)"/>` +
      `<rect x="23" y="100" width="54" height="5" rx="2" fill="#3a3226" transform="rotate(6 50 102)"/>` +
      rivet(28, 68, '#5a5040') + rivet(72, 62, '#5a5040') + rivet(28, 106, '#5a5040') + rivet(72, 100, '#5a5040') +
      // тяжёлый навесной замок: дужка, корпус, скважина
      `<path d="M44,80 Q44,71 50,71 Q56,71 56,80" fill="none" stroke="#4a3c22" stroke-width="3"/>` +
      `<rect x="41" y="79" width="18" height="15" rx="3" fill="#4a3c22"/>` +
      `<rect x="42.6" y="80.6" width="14.8" height="11.8" rx="2" fill="none" stroke="#33291a" stroke-width="1"/>` +
      `<circle cx="50" cy="85.4" r="2" fill="#0a0704"/>` +
      `<path d="M50,86.6 l0,4.2" stroke="#0a0704" stroke-width="1.8"/>` +
      rim('M80,40 L80,136', 0.4),

    // ══ ТРАКТИРЩИК БРАН: фартук, усы, проседь, кружка в руке ══
    tavernkeeper: () => sh(32) +
      // ноги
      limb('M44,102 L42,120 L40,134', 7.5) + limb('M56,102 L58,120 L60,134', 7.5) +
      // торс + фартук (тень/свет/карман/лямки)
      body('M36,56 Q50,48 64,56 L66,82 Q64,100 50,102 Q36,100 34,82 Z') +
      body2('M39,60 L61,60 L63,96 Q50,103 37,96 Z', '#3a2c14') +
      body2('M39,60 L45,60 L44,99 Q40,98 37,96 Z', '#2c2012') +
      `<path d="M44,78 L56,78 L55,88 Q50,90.4 45,88 Z" fill="#2c2012"/>` +
      `<path d="M44,60 L44,53 M56,60 L56,53" stroke="#3a2c14" stroke-width="2.4"/>` +
      // голова: проседь на висках, усы, рот
      `<circle cx="50" cy="38" r="10" fill="#241a10"/>` +
      // проседь: седины ВНИЗ вдоль висков, тон на тон светлее головы —
      // ярче не надо: серые «уши»/«рога» на силуэте читались как отдельный предмет
      hair('M41.6,33 Q40.8,36.5 41.6,39.8 M58.4,33 Q59.2,36.5 58.4,39.8', 2.2, '#2f2519') +
      `<path d="M43,44 Q50,47.4 57,44 Q54,48.4 50,48.4 Q46,48.4 43,44 Z" fill="#3a2c18"/>` +
      `<path d="M44,42 Q50,44.4 56,42" stroke="#0a0704" stroke-width="1.4" fill="none"/>` +
      eye(46, 37, 1.2, '#e8c46a') + eye(54, 37, 1.2, '#e8c46a') +
      // правая рука — кружка (контракт dd-arm-r)
      armG('r', [64, 60], 16.3, -2.4,
        limb('M64,60 L74,68 L76,76', 6) +
        `<path d="M70,76 L82,76 L80,90 L72,90 Z" fill="#3a2c14"/>` +
        `<path d="M71.6,77.8 L80.4,77.8 L78.8,88 L73.2,88 Z" fill="#2c2012"/>` +
        `<path d="M82,78 Q88,80 86,86 Q84,90 80,88" fill="none" stroke="#3a2c14" stroke-width="2.4"/>` +
        `<ellipse cx="76" cy="76" rx="6" ry="2" fill="#5a4420"/>` +
        `<ellipse cx="76" cy="75.4" rx="3.8" ry="1.1" fill="#7a6230"/>`
      ) +
      // левая рука на поясе (контракт dd-arm-l)
      armG('l', [36, 60], 15.0, -7.8,
        limb('M36,60 L27,71 L33,82', 6)
      ) +
      rim('M64,56 L66,82', 0.45),

    // ══ КУЗНЕЦ: кожаный фартук, рыжая борода, молот на плече ══
    smith: () => sh(36) +
      limb('M43,100 L41,120 L39,134', 9) + limb('M57,100 L59,120 L61,134', 9) +
      // могучий торс + кожаный фартук (тень/свет/карман)
      body('M33,54 Q50,46 67,54 L70,80 Q67,100 50,102 Q33,100 30,80 Z') +
      body2('M37,58 L63,58 L65,98 Q50,105 35,98 Z', '#2c2012') +
      body2('M37,58 L44,58 L42,101 Q38,100 35,98 Z', '#241a0e') +
      `<path d="M44,86 L56,86 L55,94 Q50,96.4 45,94 Z" fill="#241a0e"/>` +
      // лямки + кольцо на фартуке
      `<path d="M42,58 L42,51 M58,58 L58,51" stroke="#2c2012" stroke-width="2.6"/>` +
      `<circle cx="50" cy="74" r="4" fill="none" stroke="#5a4a28" stroke-width="1.2"/>` +
      // голова: рыжая борода (основа + блик), уста
      `<circle cx="50" cy="36" r="10" fill="#241a10"/>` +
      `<path d="M41,39 Q40,52 50,54.4 Q60,52 59,39 Q54,45.6 50,45.6 Q46,45.6 41,39 Z" fill="#5a2a18"/>` +
      body2('M41,39 Q42,50 50,52.6 Q45.4,47.6 44.2,41.4 Z', '#6a3a22') +
      `<path d="M42,30 Q40,24 44,22 M58,30 Q60,24 56,22" stroke="#241a10" stroke-width="2.6" fill="none"/>` +
      `<path d="M45,41 Q50,43.2 55,41" stroke="#0a0704" stroke-width="1.4" fill="none"/>` +
      eye(46, 35, 1.2, '#ffb066') + eye(54, 35, 1.2, '#ffb066') +
      // молот на плече (контракт dd-arm-r): рукоять + голова с клинком
      armG('r', [66, 58], 17.7, -5.1,
        limb('M66,58 L76,48 L78,38', 7) +
        `<rect x="74" y="14" width="4" height="26" rx="2" fill="#332614" transform="rotate(10 76 27)"/>` +
        blade('M67,5 L90,9 L88,20 L65,16 Z') +
        body2('M70,8 L87,11 L86.4,13.8 L69.6,11 Z', '#3a2f1e')
      ) +
      // левая рука опущена (контракт dd-arm-l)
      armG('l', [34, 58], 15.6, -1.5,
        limb('M34,58 L26,70', 7)
      ) +
      rim('M67,54 L70,80', 0.5),

    // ══ СТРАЖНИК: табарда с знаком, шлем с назальем, копьё ══
    guard: () => sh(30) +
      limb('M44,100 L42,120 L40,134', 7.5) + limb('M56,100 L58,120 L60,134', 7.5) +
      // торс + табарда (тень/свет/знак/наплечники)
      body('M37,56 Q50,50 63,56 L65,80 Q63,98 50,100 Q37,98 35,80 Z') +
      body2('M41,58 L59,58 L61,94 Q50,101 39,94 Z', '#2a3444') +
      body2('M41,58 L47,58 L45,97 Q42,96 39,94 Z', '#222b3a') +
      `<path d="M50,64 L50,80 M43,71 L57,71" stroke="#8a9ab0" stroke-width="1.8"/>` +
      `<circle cx="50" cy="71" r="2.6" fill="#8a9ab0" opacity="0.9"/>` +
      body2('M36,56 q-3,4 -1,8 q3.4,1.4 6.4,-.8 q.8,-4.4 -1.8,-7.2 Z', '#3a2c14') +
      body2('M64,56 q3,4 1,8 q-3.4,1.4 -6.4,-.8 q-.8,-4.4 1.8,-7.2 Z', '#3a2c14') +
      // шлем: полусфера, светлая пластина, назаль, щель
      `<circle cx="50" cy="38" r="9.5" fill="#1d150d"/>` +
      body2('M40,38 Q40,24 50,22 Q60,24 60,38 L58,42 Q50,38 42,42 Z', '#241a10') +
      body2('M50,22 Q57,23.4 58.6,30 Q59,34 58.4,38 L60,38 Q60,24 50,22 Z', '#2c2012') +
      `<rect x="42" y="35.6" width="16" height="3.2" rx="1.4" fill="#0a0704"/>` +
      `<rect x="48.8" y="35.6" width="2.4" height="7" rx="1" fill="#241a10"/>` +
      eye(46, 37.2, 1.1, '#ffd88a') + eye(54, 37.2, 1.1, '#ffd88a') +
      // копьё (контракт dd-arm-r): древко, острая накладка, навершие-рукоять
      armG('r', [62, 60], 18.4, -6.6,
        limb('M62,60 L70,54', 5.5) +
        `<rect x="71" y="10" width="3" height="96" rx="1.4" fill="#332614"/>` +
        `<rect x="69.8" y="52" width="5.4" height="3.4" rx="1.2" fill="#5a4a28"/>` +
        blade('M72.5,10 L68,1.6 L77,1.6 Z')
      ) +
      armG('l', [38, 60], 16.3, -2.7,
        limb('M38,60 L30,70', 5.5)
      ) +
      rim('M63,56 L65,80', 0.45),

    // ══ ТРАВНИЦА: длинный сюртук, платок, пучок трав ══
    herbalist: () => sh(28) +
      // длинный сюртук: тень/свет/швы/полы/пуговицы
      body2('M36,58 Q50,50 64,58 L68,120 Q50,129 32,120 Z', '#242c1a') +
      body2('M36,58 Q43,53.6 50,53 L48,124 Q40,123 34,119 Z', '#1e2516') +
      `<path d="M42,64 Q40,92 42,116 M58,64 Q60,92 58,116" stroke="#1a2012" stroke-width="1.4" fill="none"/>` +
      `<path d="M50,60 L50,122" stroke="#1a2012" stroke-width="1.2"/>` +
      rivet(50, 68, '#5a6a38') + rivet(50, 80, '#5a6a38') + rivet(50, 92, '#5a6a38') +
      `<path d="M33,118 Q50,126 67,118" stroke="#1a2012" stroke-width="1.6" fill="none"/>` +
      // голова: платок (основа+тень), узел, лицо
      `<circle cx="50" cy="40" r="9" fill="#241a10"/>` +
      body2('M40,42 Q38,26 50,24 Q62,26 60,42 Q55,36 50,36 Q45,36 40,42 Z', '#2c3420') +
      body2('M40,42 Q38,26 50,24 Q43,28 41.6,35 Q41,39 41,42 Z', '#242c1a') +
      `<circle cx="58.6" cy="41.6" r="2" fill="#2c3420"/>` +
      `<path d="M44,44 Q50,47 56,44" stroke="#0a0704" stroke-width="1.3" fill="none"/>` +
      eye(46.5, 39, 1.2, '#a8d08a') + eye(53.5, 39, 1.2, '#a8d08a') +
      // правая рука — пучок трав (контракт dd-arm-r): стебли, листья, обвязка
      armG('r', [62, 62], 15.6, -3.9,
        limb('M62,62 L72,70 L74,78', 5) +
        `<path d="M74,78 L78,69 M74,78 L81,74 M74,78 L76,67" stroke="#4a6a28" stroke-width="2" stroke-linecap="round"/>` +
        `<path d="M78,69 l3.4,-2.4 M81,74 l3.4,-1.2 M76,67 l2.4,-3.4" stroke="#6a8a38" stroke-width="1.4" stroke-linecap="round"/>` +
        `<path d="M80.6,67.4 q2.2,1.4 .8,3.2 M83.8,72.6 q1.6,1.8 -.6,3 M77.8,64.2 q2.4,.8 1.6,3.2" fill="#4a6a28" stroke="none"/>` +
        `<path d="M71,77 L78,79.4 L76.6,85.4 Q74,87.4 71.4,84.8 Z" fill="#3a2c14"/>` +
        rivet(74.4, 81.4, '#8a6a30')
      ) +
      armG('l', [38, 62], 17.0, -8.1,
        limb('M38,62 L30,72', 5)
      ) +
      rim('M64,58 L68,120', 0.4),

    // ══ РЕБЁНОК: большая голова, туника, деревянный меч ══
    child: () => sh(20) +
      // тонкие ножки
      limb('M45,106 L44,122 L43,134', 5.5) + limb('M55,106 L56,122 L57,134', 5.5) +
      // туника (тень/свет) + пояс + пряжка + подгиб
      body2('M40,66 Q50,60 60,66 L62,92 Q50,100 38,92 Z', '#2c2414') +
      body2('M40,66 Q45,62.8 50,62.4 L49,97 Q43,96 38,92 Z', '#241c10') +
      `<rect x="39" y="85" width="22" height="3.6" rx="1.7" fill="#3a2c14"/>` +
      buckle(50, 86.8, 4, 3, '#5a4a28') +
      `<path d="M41,94 Q50,98 59,94" stroke="#241c10" stroke-width="1.2" fill="none"/>` +
      // большая голова: чёлка, рыжий локон, улыбка, большие глаза
      `<circle cx="50" cy="48" r="12" fill="#241a10"/>` +
      `<path d="M40,44 Q42,34 50,34 Q58,34 60,44 Q55,39 50,39 Q45,39 40,44 Z" fill="#1a140c"/>` +
      hair('M50,34 q2.4,-3.4 5.4,-2.2', 1.6, '#1a140c') +
      `<path d="M44,54 Q50,58 56,54" stroke="#0a0704" stroke-width="1.5" fill="none"/>` +
      eye(46, 47, 1.5, '#ffd88a') + eye(54, 47, 1.5, '#ffd88a') +
      // деревянный меч поднят вверх (контракт dd-arm-r): клинок, гарда, остриё
      armG('r', [60, 70], 13.0, -2.1,
        limb('M60,70 L68,62', 4.5) +
        `<rect x="66" y="34" width="3.4" height="30" rx="1.6" fill="#3a2c14" transform="rotate(18 68 49)"/>` +
        `<rect x="63.6" y="56.6" width="8.4" height="2.6" rx="1.2" fill="#3a2c14" transform="rotate(18 68 49)"/>` +
        `<path d="M66.2,34 L67.7,30.4 L69.2,34 Z" fill="#3a2c14" transform="rotate(18 68 49)"/>`
      ) +
      armG('l', [40, 70], 14.3, -6.3,
        limb('M40,70 L34,80', 4.5)
      ) +
      rim('M60,66 L62,92', 0.35)

  };

  return {
    has: k => !!ART[k],
    inner: k => (ART[k] ? ART[k]() : ''),
    svg: k => `<svg viewBox="0 0 100 140" preserveAspectRatio="xMidYMax meet">${ART[k] ? ART[k]() : ''}</svg>`,
    keys: Object.keys(ART)
  };
})();

window.SpritesB4 = SpritesB4;
})();

// ===== sprites-tavern.js (verbatim module copy, rounds 3-4) =====
(function () {
const SpritesTavern = (function () {
  const W1 = '#1e1509', W2 = '#241a0e', ST = '#2a1d10';
  const TIM = '#241a10', TIM2 = '#2e2012', TIMD = '#120c06';
  const WOOD = '#33240f', WOOD2 = '#3a2a14', WOODD = '#1a1208';
  const BONE = '#3a2f1c', BONE_D = '#2a2114';

  const inner = () =>
    // ── ЗАДНЯЯ СТЕНА: штукатурка + timber-frame ──
    `<rect x="0" y="0" width="480" height="214" fill="${W1}"/>` +
    `<rect x="0" y="0" width="480" height="66" fill="${W2}" opacity=".55"/>` +
    // тональные пятна штукатурки
    `<path d="M40,60 Q60,52 84,60 Q64,66 44,64 Z M250,96 Q272,88 296,96 Q274,102 254,100 Z M60,150 Q80,144 100,150 Q80,156 62,154 Z" fill="${ST}" opacity=".4"/>` +
    // timber-frame: стойки + обвязки + раскосы
    `<rect x="14" y="0" width="12" height="214" fill="${TIM}"/>` +
    `<rect x="150" y="0" width="12" height="214" fill="${TIM}"/>` +
    `<rect x="300" y="0" width="12" height="214" fill="${TIM}"/>` +
    `<rect x="452" y="0" width="12" height="214" fill="${TIM}"/>` +
    `<rect x="0" y="34" width="480" height="12" fill="${TIM}"/>` +
    `<rect x="0" y="120" width="480" height="10" fill="${TIM}"/>` +
    `<path d="M26,46 L62,118 M150,118 L186,46 M312,46 L348,118 M452,118 L416,46" stroke="${TIM}" stroke-width="8" fill="none"/>` +
    // светлые кромки timber (тёплый rim сверху)
    `<path d="M26,0 V214 M162,0 V214 M312,0 V214 M464,0 V214" stroke="${WOOD}" stroke-width="1.6" fill="none" opacity=".55"/>` +
    `<path d="M0,34 H480 M0,46 H480" stroke="${WOOD}" stroke-width="1.2" fill="none" opacity=".45"/>` +
    `<path d="M0,120 H480" stroke="${WOOD}" stroke-width="1" fill="none" opacity=".35"/>` +

    // ── ОКНО с луной (между очагом и баром, на стене) ──
    `<rect x="158" y="48" width="48" height="48" fill="#16202a"/>` +
    `<circle cx="176" cy="62" r="6" fill="#cfd8e2" opacity=".45"/>` +
    `<circle cx="178.6" cy="60.4" r="5" fill="#16202a" opacity=".8"/>` +
    `<path d="M182,48 V96 M158,72 H206" stroke="${TIM}" stroke-width="4"/>` +
    `<rect x="154" y="44" width="56" height="56" fill="none" stroke="${TIM}" stroke-width="5"/>` +
    `<rect x="150" y="96" width="64" height="5" fill="${TIM}"/>` +
    // лунная полоса на полу под окном
    `<path d="M160,214 L150,240 L200,240 L192,214 Z" fill="#2a3a4a" opacity=".12"/>` +

    // ── ОЧАГ (слева): кирпичная кладка, полка, топка, огонь ──
    `<rect x="34" y="0" width="104" height="120" fill="${W2}"/>` +
    `<path d="M34,30 H138 M34,60 H138 M34,90 H138 M60,0 V30 M96,0 V30 M60,30 V60 M96,30 V60 M60,60 V90 M96,60 V90" stroke="${TIMD}" stroke-width="1.4" fill="none" opacity=".6"/>` +
    `<rect x="26" y="118" width="120" height="10" fill="${WOOD}"/>` +
    `<rect x="26" y="128" width="120" height="4" fill="${TIMD}"/>` +
    `<rect x="34" y="132" width="104" height="82" fill="${W2}"/>` +
    `<path d="M34,150 H138 M34,170 H138 M34,190 H138 M52,132 V150 M86,132 V150 M120,132 V150 M52,150 V170 M86,150 V170 M120,150 V170 M52,170 V190 M86,170 V190 M120,170 V190" stroke="${TIMD}" stroke-width="1.2" fill="none" opacity=".55"/>` +
    // топка
    `<path d="M52,214 L52,162 Q52,148 66,148 L106,148 Q120,148 120,162 L120,214 Z" fill="#0a0603"/>` +
    // тёплое свечение топке + полу
    `<ellipse cx="86" cy="196" rx="42" ry="26" fill="url(#ddFlameGlow)" opacity=".75"/>` +
    `<ellipse cx="90" cy="222" rx="60" ry="14" fill="url(#ddFlameGlow)" opacity=".22"/>` +
    // поленья
    `<path d="M62,208 L110,204 M64,203 L108,209" stroke="${TIM}" stroke-width="6" stroke-linecap="round"/>` +
    //языки пламени (dd-flame)
    `<g class="dd-flame"><path d="M86,206 Q75,190 82,175 Q86,167 84,159 Q93,170 90,181 Q96,172 94,161 Q103,176 96,191 Q92,200 86,206 Z" fill="url(#ddFlame)"/></g>` +
    `<g class="dd-flame" style="animation-delay:-.5s"><path d="M73,206 Q67,196 71,185 Q76,192 78,198 Q80,190 78,183 Q85,192 82,201 Q80,205 73,206 Z" fill="#ff8a2a"/></g>` +
    `<g class="dd-flame" style="animation-delay:-.9s"><path d="M99,206 Q94,196 98,185 Q102,193 100,200 Q103,192 100,185 Q107,196 102,204 Q101,206 99,206 Z" fill="#b34a12"/></g>` +
    // угольки (dd-ember)
    `<circle class="dd-ember" cx="80" cy="180" r="1.4" fill="#ffd05a"/>` +
    `<circle class="dd-ember2" cx="93" cy="176" r="1.2" fill="#ff8a2a"/>` +
    `<circle class="dd-ember" cx="87" cy="172" r="1" fill="#ffd05a" style="animation-delay:-1.1s"/>` +
    // полка очага: свечи + блюдо
    `<rect x="40" y="104" width="4" height="14" fill="${BONE}"/><g class="dd-flame"><path d="M42,104 Q40,99 42,95 Q44,99 42,104 Z" fill="#ffd05a"/></g>` +
    `<rect x="120" y="104" width="4" height="14" fill="${BONE}"/><g class="dd-flame" style="animation-delay:-.4s"><path d="M122,104 Q120,99 122,95 Q124,99 122,104 Z" fill="#ffd05a"/></g>` +
    `<circle cx="86" cy="111" r="7" fill="${BONE_D}"/><circle cx="86" cy="111" r="4" fill="${BONE}"/>` +

    // ── БОЧКИ (у очага, на полу) ──
    `<ellipse cx="164" cy="182" rx="16" ry="21" fill="${TIM2}"/>` +
    `<path d="M150,172 H178 M150,190 H178" stroke="${WOOD2}" stroke-width="3"/>` +
    `<ellipse cx="164" cy="163" rx="12" ry="5" fill="${WOOD}"/>` +
    `<ellipse cx="164" cy="182" rx="16" ry="21" fill="none" stroke="${TIMD}" stroke-width="1.4"/>` +
    `<ellipse cx="190" cy="192" rx="13" ry="17" fill="${TIM}"/>` +
    `<path d="M179,184 H201 M179,199 H201" stroke="${WOOD}" stroke-width="2.4"/>` +

    // ── СТОЛ СО СКАМЬЯМИ (центр) + посуда ──
    `<ellipse cx="240" cy="212" rx="60" ry="9" fill="${TIMD}" opacity=".5"/>` +
    `<ellipse cx="240" cy="177" rx="52" ry="12" fill="${WOOD}"/>` +
    `<ellipse cx="240" cy="174" rx="52" ry="12" fill="${WOOD2}"/>` +
    `<path d="M240,186 v22 M224,208 h32" stroke="${TIM}" stroke-width="6" fill="none"/>` +
    `<rect x="184" y="196" width="42" height="6" rx="2" fill="${TIM2}"/>` +
    `<path d="M190,202 v12 M220,202 v12" stroke="${TIM}" stroke-width="4"/>` +
    `<rect x="256" y="196" width="42" height="6" rx="2" fill="${TIM2}"/>` +
    `<path d="M262,202 v12 M292,202 v12" stroke="${TIM}" stroke-width="4"/>` +
    // кружки + блюдо + свеча на столе
    `<rect x="216" y="162" width="9" height="11" rx="2" fill="${BONE}"/><path d="M225,165 q5,1 5,4.5 q0,3.5 -5,4.5" stroke="${BONE}" stroke-width="2" fill="none"/>` +
    `<rect x="252" y="162" width="9" height="11" rx="2" fill="${WOOD}"/><path d="M261,165 q5,1 5,4.5 q0,3.5 -5,4.5" stroke="${WOOD}" stroke-width="2" fill="none"/>` +
    `<circle cx="238" cy="168" r="6" fill="${BONE_D}"/><circle cx="238" cy="168" r="3.4" fill="${BONE}"/>` +
    `<rect x="231" y="152" width="3.4" height="14" fill="${BONE}"/><g class="dd-flame" style="animation-delay:-.7s"><path d="M232.7,152 Q231,147.6 232.7,144 Q234.4,147.6 232.7,152 Z" fill="#ffd05a"/></g>` +

    // ── ЛЮСТРА над столом ──
    `<path d="M240,0 V16" stroke="${TIMD}" stroke-width="2.4"/>` +
    `<circle cx="240" cy="22" r="6" fill="none" stroke="${TIM}" stroke-width="3"/>` +
    `<path d="M240,22 L214,32 M240,22 L266,32 M240,22 V38" stroke="${TIM}" stroke-width="2.4" fill="none"/>` +
    `<rect x="210" y="28" width="4" height="8" fill="${BONE}"/><rect x="262" y="28" width="4" height="8" fill="${BONE}"/><rect x="238" y="36" width="4" height="8" fill="${BONE}"/>` +
    `<g class="dd-flame"><path d="M212,28 Q210,23 212,19 Q214,23 212,28 Z" fill="#ffd05a"/></g>` +
    `<g class="dd-flame" style="animation-delay:-.3s"><path d="M264,28 Q262,23 264,19 Q266,23 264,28 Z" fill="#ffd05a"/></g>` +
    `<g class="dd-flame" style="animation-delay:-.6s"><path d="M240,36 Q238,31 240,27 Q242,31 240,36 Z" fill="#ffd05a"/></g>` +
    `<ellipse cx="240" cy="32" rx="34" ry="15" fill="url(#ddFlameGlow)" opacity=".3"/>` +

    // ── БАКЕНБАУТ/щит + блюдо + пучок трав на стене ──
    `<path d="M258,100 L282,100 L282,116 Q282,128 270,132 Q258,128 258,116 Z" fill="${TIM}"/>` +
    `<path d="M270,100 V132 M258,112 H282" stroke="${WOOD}" stroke-width="2" fill="none" opacity=".7"/>` +
    `<circle cx="300" cy="112" r="8" fill="${BONE_D}"/><circle cx="300" cy="112" r="4.6" fill="${BONE}"/>` +
    `<path d="M146,120 q2,10 0,18 M150,120 q3,9 1,17 M142,121 q1,9 -1,16" stroke="${TIM2}" stroke-width="2.4" fill="none"/>` +

    // ── БАР (справа): полки, бутылки, стойка, фонарь ──
    `<rect x="316" y="86" width="150" height="8" fill="${WOOD}"/>` +
    `<rect x="316" y="94" width="150" height="3" fill="${TIMD}"/>` +
    `<path d="M330,86 v-14 q0,-4 3,-4 q3,0 3,4 v14 Z" fill="#24322a"/>` +
    `<path d="M344,86 v-18 q0,-4 3,-4 q3,0 3,4 v18 Z" fill="${BONE_D}"/>` +
    `<path d="M360,86 v-12 q0,-3 3,-3 q3,0 3,3 v12 Z" fill="${WOOD}"/>` +
    `<rect x="376" y="70" width="10" height="16" rx="2" fill="${TIM}"/>` +
    `<path d="M398,86 v-16 q0,-4 3,-4 q3,0 3,4 v16 Z" fill="#24322a"/>` +
    `<rect x="414" y="72" width="12" height="14" rx="2" fill="${BONE_D}"/>` +
    `<circle cx="440" cy="79" r="7" fill="${WOOD}"/>` +
    `<rect x="322" y="76" width="8" height="10" rx="1.5" fill="${BONE}"/>` +
    `<rect x="452" y="76" width="8" height="10" rx="1.5" fill="${BONE}"/>` +
    // стойка
    `<rect x="312" y="150" width="156" height="10" fill="${WOOD}"/>` +
    `<rect x="312" y="160" width="156" height="54" fill="${W2}"/>` +
    `<path d="M330,160 V214 M352,160 V214 M374,160 V214 M396,160 V214 M418,160 V214 M440,160 V214" stroke="${TIMD}" stroke-width="2" fill="none"/>` +
    `<rect x="312" y="160" width="156" height="4" fill="${TIMD}"/>` +
    // предметы на стойке: кружка, книга, свеча
    `<rect x="330" y="138" width="10" height="12" rx="2" fill="${BONE}"/><path d="M340,141 q6,1 6,5 q0,4 -6,5" stroke="${BONE}" stroke-width="2" fill="none"/>` +
    `<rect x="352" y="142" width="26" height="8" rx="1" fill="${BONE_D}" transform="rotate(-4 365 146)"/>` +
    `<rect x="398" y="134" width="4" height="16" fill="${BONE}"/><g class="dd-flame"><path d="M400,134 Q398,129 400,125 Q402,129 400,134 Z" fill="#ffd05a"/></g>` +
    // подвешенный фонарь над баром
    `<path d="M384,0 V26" stroke="${TIMD}" stroke-width="2"/>` +
    `<path d="M374,26 h20 l-3,6 h-14 Z" fill="${TIM}"/>` +
    `<rect x="376" y="32" width="16" height="20" rx="3" fill="${TIM}"/>` +
    `<rect x="379" y="35" width="10" height="14" rx="2" fill="#ffb648" opacity=".9"/>` +
    `<ellipse cx="384" cy="42" rx="16" ry="12" fill="url(#ddFlameGlow)" opacity=".45"/>` +
    `<path d="M376,52 h16 M384,52 v6" stroke="${TIM}" stroke-width="2"/>` +

    // ── ПАУЧИЙ угол + тени-лужи на полу ──
    `<path d="M0,0 L44,0 M0,0 L0,44 M0,0 L30,30 M0,0 L44,14 M0,0 L14,44" stroke="${BONE_D}" stroke-width="1" fill="none" opacity=".5"/>` +
    `<path d="M8,20 Q14,22 20,20 M8,20 Q10,26 8,32 M20,20 Q18,26 20,32" stroke="${BONE_D}" stroke-width=".8" fill="none" opacity=".4"/>` +
    `<ellipse cx="240" cy="214" rx="70" ry="8" fill="${TIMD}" opacity=".4"/>` +
    `<ellipse cx="390" cy="216" rx="80" ry="8" fill="${TIMD}" opacity=".4"/>` +
    `<ellipse cx="164" cy="206" rx="26" ry="6" fill="${TIMD}" opacity=".45"/>`;

  return { inner: inner, viewBox: '0 0 480 270', keys: ['tavern'] };
})();
window.SpritesTavern = SpritesTavern;
})();
// ── ROUND-4 OVERRIDE: подмена ТОЛЬКО курируемых ключей + фон таверны ──
// Витрина gallery-final.html: first-match по цепочке модулей в её порядке
// (R1 → R2 → R4 → Lore → B4). Все не-курируемые ключи уходят в origInner /
// origSvg — байт-в-байт как до замены. Ловушка замыкания: оригинальный
// Sprites.svg строит разметку через ALL[key]() напрямую (не через Sprites.inner),
// поэтому svg переопределяется целиком, а не только inner.
(function () {
  // 27 курируемых ключей витрины (дословный порядок gallery-final.html CUR)
  var CUR = ['bandit', 'ghoul', 'hobgoblin', 'harpy', 'anaconda', 'spider',
    'spiderVenom', 'spiderToxic', 'spiderSilver', 'specter', 'ghast', 'zombie',
    'mummy', 'marilith', 'chest', 'fountain', 'merchant', 'torch',
    'tavernkeeper', 'child', 'banner', 'bones', 'door', 'door_closed',
    'door_open', 'door_locked', 'guard'];
  // Цепочка first-match витрины (минимальное подмножество: R3/B1-B3 не нужны —
  // ни один курируемый ключ не падает первым на них; относительный порядок сохранён)
  var MODS = [window.SpritesR1, window.SpritesR2, window.SpritesR4,
    window.SpritesLore, window.SpritesB4].filter(Boolean);
  var NEW = {};
  for (var i = 0; i < CUR.length; i++) {
    var k = CUR[i];
    for (var j = 0; j < MODS.length; j++) {
      if (MODS[j].has(k)) { NEW[k] = MODS[j].inner(k); break; }
    }
  }
  var origHas = Sprites.has, origInner = Sprites.inner, origSvg = Sprites.svg;
  Sprites.has = function (k) { return NEW[k] !== undefined || origHas(k); };
  Sprites.inner = function (k) { return NEW[k] !== undefined ? NEW[k] : origInner(k); };
  Sprites.svg = function (k, cls) {
    if (NEW[k] !== undefined) {
      // обёртка дословно как в оригинальном Sprites.svg (:1857-1858)
      return '<svg class="dd-sp ' + (cls || '') + '" viewBox="0 0 100 140" preserveAspectRatio="xMidYMax meet">' + NEW[k] + '</svg>';
    }
    return origSvg(k, cls);
  };
  if (window.SpritesTavern) {
    // обёртка дословно как в оригинальном Sprites.tavernScene (:1867):
    // класс tv-scene обязателен — ui.js ищет его при вставке фона (.tavern-bg)
    Sprites.tavernScene = function () {
      return '<svg class="tv-scene" viewBox="' + window.SpritesTavern.viewBox + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + window.SpritesTavern.inner() + '</svg>';
    };
  }
})();