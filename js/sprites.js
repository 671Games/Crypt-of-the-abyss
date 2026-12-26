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

  const VAMPIRE_ART = (function () {
  // палитры раунда 4
  const SH = '#0a0705', SOCK = '#0a0704';
  // палитра вампира: база плаща/платья — уровень читаемости зомби (#2b1e12),
  // кожа бледная серо-оливковая, акцентная ткань — тёмно-бордовая (кровяная)
  const SKIN = '#57503e', SKIN_D = '#3a3426', SKIN_L = '#6e6650', SKIN_E = '#4a4436';
  const COAT = '#2b1e12', COAT_D = '#171009', COAT_L = '#3a2a16', COAT_H = '#46331c';
  const BLOOD = '#4a1a12', BLOOD_D = '#2a0e0a';
  const EYE = '#ff3a22', FANG = '#d8cba8', CLAW = '#c9b48a', HAIR = '#160f08';
  // контракты рук: пивоты/тайминги как у гуманоидов игры
  const TL = 'transform-origin:40px 58px;animation-duration:15.6s;animation-delay:-6.6s';
  const TR = 'transform-origin:60px 58px;animation-duration:17.0s;animation-delay:-2.7s';
  const FL = 'transform-origin:42px 58px;animation-duration:14.3s;animation-delay:-4.2s';
  const FR = 'transform-origin:58px 58px;animation-duration:16.3s;animation-delay:-8.1s';

  // ══ ТЕЛО ВАМПИРА (мужчина): всё ДО рук ══
  const M_PRE = () => sh(30) +
    // ноги: широкая стойка, тонкие голени, тёмные ботинки
    limb('M45.4,100 L42.4,118 L40.4,132', 6, '#241a10') +
    limb('M54.6,100 L57.6,118 L59.6,132', 6, '#241a10') +
    body2('M36,129 L46,129 L46,136 L35,136 Z', '#171009') +
    body2('M54,129 L64,129 L65,136 L54,136 Z', '#171009') +
    // пальто: основная масса, подол-рваный зигзаг (языки-фигуры)
    body2('M35,52 Q50,44 65,52 L67,78 Q67.6,92 66,102 L61.4,110 L57.6,99 L53.4,111 L49.6,100 L45.4,111 L41.4,99 L37.4,109 L33.6,102 Q32,92 33,78 Z', COAT) +
    // тональные пластины: тень слева-снизу, свет справа-сверху, плечо
    body2('M35.4,55 Q32.8,68 33.2,80 Q33.8,92 36.8,101 Q34,90 34.4,79 Q34.6,66 37.6,56.6 Z', SH) +
    body2('M64.2,53.4 Q66.8,66 66.6,79 Q66.2,90 63.4,99.6 Q65.6,88 65.2,77 Q65,64 62.6,55 Z', COAT_L) +
    body2('M42,48.6 Q50,45.2 58,48.6 Q51,47.2 46,50.4 Z', COAT_H) +
    // складки-пластины по подолу (фигуры, не линии)
    body2('M39.6,86 L37.6,103 L40.2,103 L42,87 Z', 'rgba(10,7,5,.5)') +
    body2('M58.6,86 L60.6,103 L58,103 L56.2,87 Z', 'rgba(74,52,24,.32)') +
    body2('M49.2,84 L48.2,104 L50.8,104 L51,84 Z', 'rgba(10,7,5,.4)') +
    // воротник-«крылья»: две заострённые створки за головой; читаются на
    // тёмном — светлая внешняя сторона, внутренняя грань в свете факела,
    // тёплый rim по правой кромке и холодная по левой
    body2('M43,50 Q50,46 57,50 L55,54.6 Q50,51.6 45,54.6 Z', '#120c07') +
    body2('M40,55 L31,32 L45,49 Z', '#241a10') +
    body2('M40.5,52 L34,37 L43.5,48.5 Z', '#3a2a16') +
    body2('M60,55 L69,32 L55,49 Z', '#241a10') +
    body2('M59.5,52 L66,37 L56.5,48.5 Z', COAT_H) +
    // полочки пальто + бордовый жилет с тёмной средней планкой и пуговицами
    body2('M44.2,54 L48.4,55.4 L47.4,72 L43.2,64 Z', '#241a10') +
    body2('M55.8,54 L51.6,55.4 L52.6,72 L56.8,64 Z', '#2a2014') +
    body2('M46.4,55.4 L53.6,55.4 L52.8,80 Q50,83 47.2,80 Z', BLOOD) +
    body2('M49.2,56.4 L50.8,56.4 L50.4,80.4 L49.6,80.4 Z', BLOOD_D) +
    rivet(50, 60) + rivet(50, 66) + rivet(50, 72) +
    // пояс с пряжкой
    '<rect x="39.6" y="82" width="20.8" height="4.4" rx="2" fill="#2c2012"/>' +
    buckle(50, 84.2, 5.2, 4);

  // ══ ТЕЛО ВАМПИРА (мужчина): всё ПОСЛЕ рук — голова и rim-кромки ══
  const M_POST = () =>
    // голова: облыселая, худая; уши = широкий «серп» с основанием под черепом
    body2('M47,40.5 L46,31.5 L32,26.5 Z', SKIN_E) +
    '<path d="M43.5,36.5 L36,29.5" stroke="#2e2a1e" stroke-width="1.2" fill="none" stroke-linecap="round"/>' +
    body2('M53,40.5 L54,31.5 L68,26.5 Z', SKIN) +
    `<path d="M56.5,36.5 L64,29.5" stroke="${SKIN_D}" stroke-width="1.2" fill="none" stroke-linecap="round"/>` +
    // череп: лицо, сужающееся к подбородку
    body2('M41.6,38.4 Q41,29.6 50,29 Q59,29.6 58.4,38.4 Q58,46.4 53.2,50.4 Q50,52.2 46.8,50.4 Q42,46.4 41.6,38.4 Z', SKIN) +
    body2('M42.2,35 Q41.4,43 45,49.4 Q42,44 42.6,36.6 Z', SKIN_D) +
    body2('M56.8,33.4 Q58.6,40 57,47.4 Q59,41 58.2,34.8 Z', SKIN_L) +
    // надбровье + ввалившиеся глазницы + красные светящиеся глаза
    body2('M43.4,36.8 Q50,34.4 56.6,36.8 Q50,36 44.4,38.2 Z', SKIN_D) +
    `<ellipse cx="46.4" cy="39.4" rx="2.3" ry="1.9" fill="#14110a"/>` +
    `<ellipse cx="53.6" cy="39.4" rx="2.3" ry="1.9" fill="#14110a"/>` +
    eye(46.4, 39.4, 1.15, EYE) + eye(53.6, 39.4, 1.15, EYE) +
    // впалые щёки, нос-клиныш
    body2('M43.4,42.6 Q45.4,45.6 47.6,47 Q44.6,46 43,43.8 Z', SKIN_D) +
    body2('M56.6,42.6 Q54.6,45.6 52.4,47 Q55.4,46 57,43.8 Z', SKIN_E) +
    body2('M49.2,41.4 L50.8,41.4 L50,45.4 Z', SKIN_D) +
    // оскал: тёмная линия рта + два клыка сверху
    '<path d="M45.8,47.4 Q50,50 54.2,47.4" stroke="#14110a" stroke-width="1.4" fill="none"/>' +
    `<path d="M47.2,48.2 L47.9,52.2 M52.8,48.2 L52.1,52.2" stroke="${FANG}" stroke-width="1.6" stroke-linecap="round" fill="none"/>` +
    rim('M57.2,31.6 Q59,38 57.4,45.6', .4) +
    // читаемость на тёмном: тёплый rim справа + холодная лунная кромка слева
    rim('M64.4,53.4 Q66.8,66 66.6,79 Q66.2,90 63.6,99.6', .55) +
    rim('M60,55 L68.6,33', .5) +
    '<path d="M35.4,55 Q32.8,68 33.2,80 Q33.8,92 36.4,101" stroke="#5a6a72" stroke-width="1" fill="none" opacity=".3"/>' +
    '<path d="M40,55 L31.4,33" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".3"/>';

  // ══ ТЕЛО ВАМПИРШИ (женщина): всё ДО рук ══
  const F_PRE = () => sh(28) +
    // ступни из-под подола
    body2('M44,132 L50,132 L50,136 L43.4,136 Z', '#171009') +
    body2('M52,132 L57.6,132 L58,136 L51.6,136 Z', '#171009') +
    // платье: юбка от талии клином, подол-рваный зигзаг (фигуры)
    body2('M42,74 Q38,92 35.4,108 Q33.4,121 34.8,129.6 L39,124.6 L42,132.6 L46,125.6 L50,133.6 L54,125.6 L58,132.6 L61,124.6 L65.2,129.6 Q66.6,121 64.6,108 Q62,92 58,74 Z', COAT) +
    body2('M42.4,76 Q38.6,94 36.4,110 Q34.8,121 35.6,128.6 Q37,118 38.6,105 Q40.2,89 44.4,77.4 Z', SH) +
    body2('M56.8,75.4 Q60.4,92 62.8,108 Q64.4,119 63.8,127.6 Q62.8,116 60.8,103 Q58.8,87 55.4,76.4 Z', COAT_L) +
    // складки-пластины по юбке
    body2('M46.4,80 L43.6,119 L46.2,119 L48.4,80 Z', 'rgba(10,7,5,.45)') +
    body2('M52.4,80 L55.2,119 L52.8,119 L51,80 Z', 'rgba(10,7,5,.4)') +
    body2('M55.8,82 L58.6,117 L56.6,117 L54.2,82 Z', 'rgba(74,52,24,.28)') +
    // лиф: узкие плечи, бордовая панель со шнуровкой-крестами
    body2('M41.4,54 Q50,47.6 58.6,54 L57.8,76 Q50,80.4 42.2,76 Z', '#241a10') +
    body2('M42,56 Q40.8,66 42.4,74.4 Q40.6,66 41.2,58 Z', SH) +
    body2('M58,55.6 Q59.4,66 57.8,74.4 Q59.2,65 58.6,57.6 Z', COAT_H) +
    body2('M46.2,55 L53.8,55 L52.9,76 Q50,78.2 47.1,76 Z', BLOOD) +
    stitch('M47.2,58.4 L52.8,62 M52.8,58.4 L47.2,62 M47.2,64.4 L52.8,68 M52.4,64.4 L47.4,68 M47.8,70 L52.2,73 M52.2,70 L47.8,73') +
    // кушак на талии + заклёпка
    body2('M42.4,74.4 L57.6,74.4 L56.8,79.4 Q50,82.4 43.2,79.4 Z', BLOOD_D) +
    rivet(50, 77.6) +
    // воротник-«крылья» с бордовой изнанкой: светлая внешняя сторона +
    // внутренняя грань в свете факела (на тёмном фон не сливаются)
    body2('M43,50 Q50,46 57,50 L55,54.6 Q50,51.6 45,54.6 Z', '#120c07') +
    body2('M41,55 L30.6,30 L45,49 Z', '#241a10') +
    body2('M41.5,52 L33.6,35.4 L43.5,48.5 Z', '#3a2a16') +
    body2('M59,55 L69.4,30 L55,49 Z', '#241a10') +
    body2('M58.5,52 L66.4,35.4 L56.5,48.5 Z', COAT_H) +
    `<path d="M41.6,51.6 L34.2,36.2 M58.4,51.6 L65.8,36.2" stroke="${BLOOD}" stroke-width="1.1" fill="none" opacity=".8"/>` +
    // волосы: затылочные пластины на плечи; читаются на тёмном — база
    // светлее чёрного + тёплые пряди-кромки по контуру
    body2('M41.4,32 Q37.6,48 39.8,70 L45.5,67 Q42.6,48 44.8,35 Z', '#1d150c') +
    body2('M58.6,32 Q62.4,48 60.2,70 L54.5,67 Q57.4,48 55.2,35 Z', '#1d150c') +
    '<path d="M41.4,32 Q37.6,48 39.8,70 M58.6,32 Q62.4,48 60.2,70" stroke="#4a3a22" stroke-width="1.1" fill="none" opacity=".55"/>';

  // ══ ТЕЛО ВАМПИРШИ (женщина): всё ПОСЛЕ рук — голова, волосы, rim-кромки ══
  const F_POST = () =>
    // голова: уши (за черепом) — те же широкие у основания заострённые
    body2('M47,40.5 L46,31.5 L32,26.5 Z', SKIN_E) +
    '<path d="M43.5,36.5 L36,29.5" stroke="#2e2a1e" stroke-width="1.1" fill="none" stroke-linecap="round"/>' +
    body2('M53,40.5 L54,31.5 L68,26.5 Z', SKIN) +
    `<path d="M56.5,36.5 L64,29.5" stroke="${SKIN_D}" stroke-width="1.1" fill="none" stroke-linecap="round"/>` +
    // лицо: подбородок острее
    body2('M42.6,38.4 Q42.2,30 50,29.4 Q57.8,30 57.4,38.4 Q57,45.8 52.8,49.8 Q50,51.6 47.2,49.8 Q43,45.8 42.6,38.4 Z', SKIN) +
    body2('M43.2,35 Q42.4,43 45.6,48.8 Q42.8,43.6 43.6,36.6 Z', SKIN_D) +
    body2('M56.4,33.6 Q58,40 56.6,46.8 Q58.4,40.6 57.6,35 Z', SKIN_L) +
    // волосы: шапочка + заострённый мыс линии роста + пряди у лица
    body2('M42.8,34.6 Q43.2,28.8 50,28.4 Q56.8,28.8 57.2,34.6 Q53.6,30.8 50,31 Q46.4,30.8 42.8,34.6 Z', HAIR) +
    `<path d="M47.4,30.8 L50,34.2 L52.6,30.8 Z" fill="${HAIR}"/>` +
    strand('M43.8,30.6 Q50,28.2 56.2,30.6', '#4a3a22', 1.1) +
    hair('M43.8,32.6 Q41.4,42 43.2,52 M56.2,32.6 Q58.6,42 56.8,52', 2.4, HAIR) +
    strand('M45.4,31.6 Q44,38 45,44 M54.6,31.6 Q56,38 55,44', '#241a10', 1) +
    strand('M44.6,33 Q42.8,42 44,50 M55.4,33 Q57.2,42 56,50', '#3a2a18', .9) +
    // надбровье, глазницы, красные глаза
    body2('M44,36.8 Q50,34.6 56,36.8 Q50,36.2 45,38.2 Z', SKIN_D) +
    `<ellipse cx="46.6" cy="39.4" rx="2.2" ry="1.8" fill="#14110a"/>` +
    `<ellipse cx="53.4" cy="39.4" rx="2.2" ry="1.8" fill="#14110a"/>` +
    eye(46.6, 39.4, 1.1, EYE) + eye(53.4, 39.4, 1.1, EYE) +
    // щёки, нос, тёмные губы, клыки
    body2('M44,42.8 Q45.8,45.6 47.8,46.8 Q45.2,45.8 43.6,44 Z', SKIN_D) +
    body2('M56,42.8 Q54.2,45.6 52.2,46.8 Q54.8,45.8 56.4,44 Z', SKIN_E) +
    body2('M49.4,41.6 L50.6,41.6 L50,45.2 Z', SKIN_D) +
    `<path d="M47,47.2 Q50,49 53,47.2" stroke="${BLOOD}" stroke-width="1.3" fill="none"/>` +
    `<path d="M48,47.8 L48.5,50.8 M52,47.8 L51.5,50.8" stroke="${FANG}" stroke-width="1.2" stroke-linecap="round" fill="none"/>` +
    rim('M56.8,31.8 Q58.4,38 57,45', .4) +
    // читаемость на тёмном: тёплый rim справа + холодная лунная кромка слева
    rim('M62.8,108 Q64.8,120 64,127.6', .5) +
    rim('M59,55 L69,31.6', .5) +
    '<path d="M42.4,76 Q38.6,94 36.4,110 Q35,120 35.4,127" stroke="#5a6a72" stroke-width="1" fill="none" opacity=".3"/>' +
    '<path d="M41,55 L31.2,31.6" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".3"/>';

  // ══ РУКИ: фабрика поз. мужчина — рукав+манжета+кисть; женщина — голая кожа ══
  // поза 'up': правая (viewer-left) поднята с растопыренными когтями
  const ARMS_M = {
    up: () =>
      '<g class="dd-arm-l" style="' + TL + '">' +
      limb('M40,58 L31.4,50 L26.6,42.6', 6, COAT) +
      rim('M41,55.8 L32.4,48 L27.8,41.4', .5) +
      body2('M24.4,44.8 L29.2,41.4 L31,44 L26.2,47.6 Z', '#241a10') +
      body2('M22,35 Q25.6,31.8 29.4,35.6 Q30,39.8 26.8,42.4 Q22.6,41.2 22,35 Z', SKIN) +
      body2('M22.8,35.8 Q24.4,33.8 26.8,34 Q24.4,35 23.4,36.8 Z', SKIN_D) +
      `<path d="M23,34.4 L17.4,26 M25,33.4 L21.6,23.6 M27.2,33.2 L25.8,22.8 M29.2,34.4 L29,26.2 M22.2,38.2 L16.4,35.8" stroke="${CLAW}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
      '</g>' +
      '<g class="dd-arm-r" style="' + TR + '">' +
      limb('M60,58 L68.6,68 L72,79.4', 6, COAT) +
      rim('M61.8,59.6 L69.8,69 L73,78.6', .45) +
      body2('M69.4,76.8 L74.2,75.2 L75.4,78 L70.6,79.8 Z', '#241a10') +
      body2('M70.6,81 Q74.4,79.6 76,83.6 Q75.4,87.6 72.4,88.4 Q69.8,85.6 70.6,81 Z', SKIN) +
      `<path d="M71,87.6 L68.6,96 M73,88.2 L72.4,97.2 M75,87.6 L77.6,95.2 M70.4,84 L65.4,86.4" stroke="${CLAW}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
      '</g>',
    // «зов»: правая опущена вперёд-вниз, один длинный коготь тянется вперёд
    beckon: () =>
      '<g class="dd-arm-l" style="' + TL + '">' +
      limb('M40,58 L33,68 L29,76', 6, COAT) +
      rim('M41,59.6 L34.2,68.6 L30.2,76', .45) +
      body2('M27,74.6 L31.6,73.2 L32.8,76 L28.2,77.6 Z', '#241a10') +
      body2('M26.4,76.4 Q29.8,75.2 31.4,78 Q31,81.6 28.2,82.4 Q25.6,80 26.4,76.4 Z', SKIN) +
      `<path d="M27,81 L20.6,88.4 M29,82 L26.6,86.6 M30.6,80.6 L30,84.6" stroke="${CLAW}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
      '</g>' +
      '<g class="dd-arm-r" style="' + TR + '">' +
      limb('M60,58 L66,70 L65,84', 6, COAT) +
      rim('M61.6,59.6 L67.2,70.4 L66.2,83', .45) +
      body2('M62.8,82 L67.6,81.4 L68,84.2 L63.2,85 Z', '#241a10') +
      body2('M62.6,84.6 Q66.2,83.6 67.8,86.6 Q67.2,90.4 64.2,91 Q61.6,88.4 62.6,84.6 Z', SKIN) +
      `<path d="M63,90.4 L61,97.6 M65,91 L64.6,98.6 M66.8,90.2 L69,96.8 M62.4,87 L58.6,89.4" stroke="${CLAW}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
      '</g>',
    // «планёр»: обе руки в стороны, когти раскрыты вниз-наружу
    glide: () =>
      '<g class="dd-arm-l" style="' + TL + '">' +
      limb('M40,58 L31,64 L25,72', 6, COAT) +
      rim('M40.8,56.6 L32,62.6 L26.2,70.6', .45) +
      body2('M23,70.4 L27.6,68.8 L29,71.6 L24.4,73.4 Z', '#241a10') +
      body2('M21.6,72.6 Q25,71.2 27,74 Q26.8,77.8 23.8,78.8 Q21,76.4 21.6,72.6 Z', SKIN) +
      `<path d="M22.4,77.8 L17.6,84.2 M24,78.6 L21.6,86 M26,78 L26.6,86 M27.4,76.6 L31.4,82 M21.8,74.8 L17.2,77.2" stroke="${CLAW}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
      '</g>' +
      '<g class="dd-arm-r" style="' + TR + '">' +
      limb('M60,58 L69,64 L75,72', 6, COAT) +
      rim('M59.2,56.6 L68,62.6 L73.8,70.6', .45) +
      body2('M72.4,68.8 L77,70.4 L75.6,73.4 L71,71.6 Z', '#241a10') +
      body2('M73.4,72.6 Q76.8,71.2 78.8,74 Q78.6,77.8 75.6,78.8 Q72.8,76.4 73.4,72.6 Z', SKIN) +
      `<path d="M77.6,77.8 L82.4,84.2 M76,78.6 L78.4,86 M74,78 L73.4,86 M72.6,76.6 L68.6,82 M78.2,74.8 L82.8,77.2" stroke="${CLAW}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
      '</g>',
    // «дворецкий»: руки сложены замком перед поясом, когти из-под замка
    butler: () =>
      '<g class="dd-arm-l" style="' + TL + '">' +
      limb('M40,58 L37,70 L44,80', 6, COAT) +
      rim('M41.6,59.8 L38.8,70.4 L45.4,79.4', .4) +
      body2('M42.4,78.4 L46.8,76.8 L48.2,79.6 L43.8,81.4 Z', '#241a10') +
      '</g>' +
      '<g class="dd-arm-r" style="' + TR + '">' +
      limb('M60,58 L63,70 L56,80', 6, COAT) +
      rim('M58.4,59.8 L61.2,70.4 L54.6,79.4', .4) +
      body2('M53.2,76.8 L57.6,78.4 L56.2,81.4 L51.8,79.6 Z', '#241a10') +
      body2('M44.4,79.6 Q50,77.2 55.6,79.6 Q56.4,84.4 50,86 Q43.6,84.4 44.4,79.6 Z', SKIN) +
      '<path d="M47.4,80.6 Q48.4,82.6 48,84.4 M52.6,80.6 Q51.6,82.6 52,84.4" stroke="#3a3426" stroke-width="1" fill="none"/>' +
      `<path d="M46.4,85.4 L44.4,90.8 M49,86.2 L48.2,91.8 M52,86 L53,91.6 M54.6,85.2 L56.4,90.4" stroke="${CLAW}" stroke-width="1.5" fill="none" stroke-linecap="round"/>` +
      '</g>',
    // «клыки»: правая опущена вдоль тела, левая к губам — рисуется ПОСЛЕ головы
    fangs: () =>
      '<g class="dd-arm-l" style="' + TL + '">' +
      limb('M40,58 L35,70 L34,84', 6, COAT) +
      rim('M41.4,59.8 L36.4,70.6 L35.4,83', .45) +
      body2('M31.8,82 L36.6,81.4 L37,84.2 L32.2,85 Z', '#241a10') +
      body2('M31.6,84.6 Q35.2,83.6 36.8,86.6 Q36.2,90.4 33.2,91 Q30.6,88.4 31.6,84.6 Z', SKIN) +
      `<path d="M32,90.4 L30,97.6 M34,91 L33.6,98.6 M35.8,90.2 L38,96.8 M31.4,87 L27.6,89.4" stroke="${CLAW}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
      '</g>'
  };
  const ARMS_M_POST = {
    fangs: () =>
      '<g class="dd-arm-r" style="' + TR + '">' +
      limb('M60,58 L67,66 L60,52', 6, COAT) +
      rim('M61.6,57.4 L68,65 L61.6,52.6', .45) +
      body2('M58.4,50.6 L63,49.4 L64,52.2 L59.4,53.6 Z', '#241a10') +
      body2('M56.6,48.4 Q60,47 62,49.6 Q61.8,53.4 58.8,54.4 Q56,52 56.6,48.4 Z', SKIN) +
      `<path d="M57.4,53.4 L54.6,56.6 M59,54 L57.6,57.6 M60.6,53.2 L60.6,57" stroke="${CLAW}" stroke-width="1.5" fill="none" stroke-linecap="round"/>` +
      '</g>'
  };

  const ARMS_F = {
    up: () =>
      '<g class="dd-arm-l" style="' + FL + '">' +
      limb('M42,58 L35,48.6 L30.2,40.4', 4.6, SKIN) +
      rim('M42.8,56.2 L35.8,47.2 L31.4,40', .45) +
      body2('M26,33.8 Q29.4,31.2 32.2,34.4 Q32.6,38 29.8,39.8 Q26.2,38.8 26,33.8 Z', SKIN) +
      `<path d="M26.8,33 L22.6,24.6 M28.8,32.2 L26.4,23.4 M30.8,32.6 L30.8,23.8 M32.4,34.4 L33.4,26.8 M26.4,37 L21,35.6" stroke="${CLAW}" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
      '</g>' +
      '<g class="dd-arm-r" style="' + FR + '">' +
      limb('M58,58 L64.2,70 L66,81.4', 4.6, SKIN) +
      rim('M59.6,59.6 L65.4,70.6 L67,80.6', .4) +
      body2('M64.4,83 Q67.8,82 69.4,85 Q68.8,88.4 66,89 Q63.8,86.6 64.4,83 Z', SKIN) +
      `<path d="M64.8,88.6 L62.8,96.2 M66.8,89.2 L66.4,97.4 M68.6,88.2 L71.2,95.4 M64.2,85 L60,87.4" stroke="${CLAW}" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
      '</g>',
    beckon: () =>
      '<g class="dd-arm-l" style="' + FL + '">' +
      limb('M42,58 L35,68 L31,76', 4.6, SKIN) +
      rim('M43,59.6 L36.2,68.6 L32.2,76', .45) +
      body2('M28.4,74.8 Q31.6,73.6 33.2,76.2 Q32.8,79.6 30.2,80.4 Q27.6,78.2 28.4,74.8 Z', SKIN) +
      `<path d="M29,79.4 L23.4,86 M30.8,80 L28.6,84.2 M32.2,78.8 L31.6,82.4" stroke="${CLAW}" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
      '</g>' +
      '<g class="dd-arm-r" style="' + FR + '">' +
      limb('M58,58 L64,70 L63,84', 4.6, SKIN) +
      rim('M59.4,59.6 L65.2,70.4 L64.2,83', .4) +
      body2('M60.6,83.6 Q64,82.6 65.6,85.4 Q65,89 62.2,89.6 Q59.6,87.2 60.6,83.6 Z', SKIN) +
      `<path d="M61,89 L59.2,95.8 M62.8,89.6 L62.4,96.8 M64.6,88.8 L66.6,95 M60.4,86 L57,88.2" stroke="${CLAW}" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
      '</g>',
    glide: () =>
      '<g class="dd-arm-l" style="' + FL + '">' +
      limb('M42,58 L33,64 L27,72', 4.6, SKIN) +
      rim('M42.8,56.6 L34,62.6 L28.2,70.6', .45) +
      body2('M23.6,71.4 Q26.8,70.2 28.6,72.8 Q28.4,76.4 25.6,77.4 Q22.9,75 23.6,71.4 Z', SKIN) +
      `<path d="M24.4,76.4 L20,82.4 M25.8,77.2 L23.6,83.8 M27.6,76.6 L28.2,83.8 M28.8,75.4 L32.4,80.8 M23.8,73.6 L19.6,75.8" stroke="${CLAW}" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
      '</g>' +
      '<g class="dd-arm-r" style="' + FR + '">' +
      limb('M58,58 L67,64 L73,72', 4.6, SKIN) +
      rim('M57.2,56.6 L66,62.6 L71.8,70.6', .45) +
      body2('M71.4,72.8 Q73.2,70.2 76.4,71.4 Q77.1,75 74.4,77.4 Q71.6,76.4 71.4,72.8 Z', SKIN) +
      `<path d="M75.6,76.4 L80,82.4 M74.2,77.2 L76.4,83.8 M72.4,76.6 L71.8,83.8 M71.2,75.4 L67.6,80.8 M76.2,73.6 L80.4,75.8" stroke="${CLAW}" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
      '</g>',
    butler: () =>
      '<g class="dd-arm-l" style="' + FL + '">' +
      limb('M42,58 L39,70 L46,80', 4.6, SKIN) +
      rim('M43.4,59.8 L40.8,70.4 L47.2,79.4', .4) +
      '</g>' +
      '<g class="dd-arm-r" style="' + FR + '">' +
      limb('M58,58 L61,70 L54,80', 4.6, SKIN) +
      rim('M56.6,59.8 L59.2,70.4 L52.8,79.4', .4) +
      body2('M44.4,79.6 Q50,77.2 55.6,79.6 Q56.4,84.4 50,86 Q43.6,84.4 44.4,79.6 Z', SKIN) +
      '<path d="M47.4,80.6 Q48.4,82.6 48,84.4 M52.6,80.6 Q51.6,82.6 52,84.4" stroke="#3a3426" stroke-width="1" fill="none"/>' +
      `<path d="M46.4,85.4 L44.4,90.8 M49,86.2 L48.2,91.8 M52,86 L53,91.6 M54.6,85.2 L56.4,90.4" stroke="${CLAW}" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
      '</g>',
    fangs: () =>
      '<g class="dd-arm-l" style="' + FL + '">' +
      limb('M42,58 L37,70 L36,84', 4.6, SKIN) +
      rim('M43.2,59.6 L38.4,70.6 L37.4,83', .45) +
      body2('M33.6,83.6 Q37,82.6 38.6,85.4 Q38,89 35.2,89.6 Q32.6,87.2 33.6,83.6 Z', SKIN) +
      `<path d="M34,89 L32.2,95.8 M35.8,89.6 L35.4,96.8 M37.6,88.8 L39.6,95 M33.4,86 L30,88.2" stroke="${CLAW}" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
      '</g>'
  };
  const ARMS_F_POST = {
    fangs: () =>
      '<g class="dd-arm-r" style="' + FR + '">' +
      limb('M58,58 L65,66 L58,52', 4.6, SKIN) +
      rim('M59.4,57.4 L66,65 L59.6,52.6', .45) +
      body2('M56.4,48.2 Q59.6,46.9 61.4,49.4 Q61.2,53 58.4,54 Q55.8,51.7 56.4,48.2 Z', SKIN) +
      `<path d="M57.2,53 L54.6,56.2 M58.6,53.6 L57.4,57.2 M60,52.8 L60,56.6" stroke="${CLAW}" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
      '</g>'
  };

  // сборка спрайта: тело-до + руки-до + тело-после + (для fangs) руки-после
  const build = (gender, pose) => {
    const pre = gender === 'm' ? M_PRE() : F_PRE();
    const post = gender === 'm' ? M_POST() : F_POST();
    const arms = gender === 'm' ? ARMS_M[pose]() : ARMS_F[pose]();
    const over = gender === 'm'
      ? (ARMS_M_POST[pose] ? ARMS_M_POST[pose]() : '')
      : (ARMS_F_POST[pose] ? ARMS_F_POST[pose]() : '');
    return pre + arms + post + over;
  };

  const POSES = ['up', 'beckon', 'glide', 'butler', 'fangs'];
  const ART = {};
  for (const p of POSES) {
    const suf = p === 'up' ? '' : '-' + p;
    ART['vampire' + suf] = () => build('m', p);
    ART['vampire-f' + suf] = () => build('f', p);
  }
    return ART;
  })();
  const enemies = {
    ...VAMPIRE_ART,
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
dragon_red: () => sh(44, 50) +
      // задние лапы и хвост
      limb('M30,104 L26,118 L22,130', 7) + limb('M64,104 L70,118 L74,130', 7) +
      `<path d="M70,100 Q88,104 92,92 Q94,82 88,78" fill="none" stroke="#2a1416" stroke-width="8" stroke-linecap="round"/>` +
      // туловище
      body2('M26,84 Q28,66 50,64 Q72,62 74,84 Q74,100 50,104 Q26,102 26,84 Z', '#2a1416') +
      // крылья
      '<g class="dd-wing-l" style="transform-origin:40px 66px;animation-duration:19.7s;animation-delay:-3.9s">' +
      body2('M40,66 Q28,40 8,34 Q18,44 12,54 Q24,52 20,64 Q32,60 40,72 Z', '#200f10') +
      `<path d="M40,66 Q26,44 10,36" stroke="#4a2422" stroke-width="1.2" fill="none"/>` +
      '</g>' +
      '<g class="dd-wing-r" style="transform-origin:60px 66px;animation-duration:19.7s;animation-delay:-3.9s">' +
      body2('M60,66 Q72,40 92,34 Q82,44 88,54 Q76,52 80,64 Q68,60 60,72 Z', '#200f10') +
      `<path d="M60,66 Q74,44 90,36" stroke="#4a2422" stroke-width="1.2" fill="none"/>` +
      '</g>' +
      // шея и голова
      `<path d="M40,68 Q34,50 40,38 Q44,28 52,26" fill="none" stroke="#2a1416" stroke-width="10" stroke-linecap="round"/>` +
      body2('M46,30 Q44,20 54,18 Q66,16 68,24 Q68,32 58,34 Q50,36 46,30 Z', '#2a1416') +
      `<path d="M50,18 L46,8 L54,14 Z M60,16 L60,6 L64,14 Z" fill="#200f10"/>` +
      `<path d="M64,26 L74,28 L64,32 Z" fill="#200f10"/>` +
      eye(58, 24, 1.8, '#ffb050') +
      // передние лапы
      limb('M36,92 L32,108 L30,124', 6) + limb('M58,92 L62,108 L64,124', 6) +
      rim('M74,84 Q74,100 50,104', 0.4, '#c05a30') + rim('M46,30 Q50,22 58,20', 0.5, '#c05a30'),
dragon_bronze: () => sh(44, 50) +
      // задние лапы и хвост
      limb('M30,104 L26,118 L22,130', 7) + limb('M64,104 L70,118 L74,130', 7) +
      `<path d="M70,100 Q88,104 92,92 Q94,82 88,78" fill="none" stroke="#241c10" stroke-width="8" stroke-linecap="round"/>` +
      // туловище
      body2('M26,84 Q28,66 50,64 Q72,62 74,84 Q74,100 50,104 Q26,102 26,84 Z', '#241c10') +
      // крылья
      '<g class="dd-wing-l" style="transform-origin:40px 66px;animation-duration:19.7s;animation-delay:-3.9s">' +
      body2('M40,66 Q28,40 8,34 Q18,44 12,54 Q24,52 20,64 Q32,60 40,72 Z', '#1c150c') +
      `<path d="M40,66 Q26,44 10,36" stroke="#4a3c22" stroke-width="1.2" fill="none"/>` +
      '</g>' +
      '<g class="dd-wing-r" style="transform-origin:60px 66px;animation-duration:19.7s;animation-delay:-3.9s">' +
      body2('M60,66 Q72,40 92,34 Q82,44 88,54 Q76,52 80,64 Q68,60 60,72 Z', '#1c150c') +
      `<path d="M60,66 Q74,44 90,36" stroke="#4a3c22" stroke-width="1.2" fill="none"/>` +
      '</g>' +
      // шея и голова
      `<path d="M40,68 Q34,50 40,38 Q44,28 52,26" fill="none" stroke="#241c10" stroke-width="10" stroke-linecap="round"/>` +
      body2('M46,30 Q44,20 54,18 Q66,16 68,24 Q68,32 58,34 Q50,36 46,30 Z', '#241c10') +
      `<path d="M50,18 L46,8 L54,14 Z M60,16 L60,6 L64,14 Z" fill="#1c150c"/>` +
      `<path d="M64,26 L74,28 L64,32 Z" fill="#1c150c"/>` +
      eye(58, 24, 1.8, '#ffe090') +
      // передние лапы
      limb('M36,92 L32,108 L30,124', 6) + limb('M58,92 L62,108 L64,124', 6) +
      rim('M74,84 Q74,100 50,104', 0.4, '#c08434') + rim('M46,30 Q50,22 58,20', 0.5, '#c08434'),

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

  const TOMB_ART = (function () {
    const ST_L = '#565b66', ST_M = '#454a55', ST_D = '#3a3e47', ST_X = '#2c2f36', ST_C = '#23262c';
    const GLD = '#7a5c28', GLD_L = '#8a6a2f', GLD_D = '#4a3818';
    const CRIM = '#5c1512', CRIM_D = '#380d0b', BONE = '#b8ae98', BONE_L = '#c9bfa8';
    const EYE = '#ff3b26';
    const defsCol = '<defs><linearGradient id="tombColG" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0" stop-color="' + ST_L + '"/><stop offset="0.5" stop-color="#42474f"/>' +
      '<stop offset="1" stop-color="#2b2e35"/></linearGradient></defs>';
    const defsEye = '<defs><radialGradient id="tombEyeG">' +
      '<stop offset="0" stop-color="' + EYE + '" stop-opacity=".8"/>' +
      '<stop offset="1" stop-color="' + EYE + '" stop-opacity="0"/></radialGradient></defs>';
    const defsFlame = '<defs><linearGradient id="tombFlame" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#ffd76a"/><stop offset="1" stop-color="#ff8c1a"/></linearGradient>' +
      '<radialGradient id="tombFlG"><stop offset="0" stop-color="#ffb347" stop-opacity=".55"/>' +
      '<stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs>';
    const defsUrn = '<defs><linearGradient id="tombUrnG" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0" stop-color="#4a4f5a"/><stop offset="1" stop-color="#2b2e35"/></linearGradient></defs>';
    const defsPg = '<defs><linearGradient id="tombPgA" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#241c14"/><stop offset="1" stop-color="#120d09"/></linearGradient>' +
      '<linearGradient id="tombPgB" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#1c1610"/><stop offset="1" stop-color="#0e0a07"/></linearGradient></defs>';
    // candle: rect wax + drip + flame (glow + teardrop + core)
    const candle = (x, top, h) =>
      '<rect x="' + (x - 2.2) + '" y="' + top + '" width="4.4" height="' + h + '" rx="1.6" fill="#d8cfc0"/>' +
      '<rect x="' + (x - 2.2) + '" y="' + top + '" width="1.5" height="' + h + '" rx="1" fill="#b8ae9c" opacity=".7"/>' +
      '<path d="M' + (x + 2) + ' ' + (top + 3) + ' q2 3 0 6 q-2 -2 0 -6 Z" fill="#d8cfc0" opacity=".9"/>' +
      '<ellipse cx="' + x + '" cy="' + (top - 6) + '" rx="6" ry="8.5" fill="url(#tombFlG)" opacity=".5"/>' +
      '<path d="M' + x + ' ' + (top - 11) + ' Q' + (x + 3.2) + ' ' + (top - 5) + ' ' + x + ' ' + (top - 1) +
      ' Q' + (x - 3.2) + ' ' + (top - 5) + ' ' + x + ' ' + (top - 11) + ' Z" fill="url(#tombFlame)"/>' +
      '<path d="M' + x + ' ' + (top - 7.5) + ' Q' + (x + 1.5) + ' ' + (top - 4) + ' ' + x + ' ' + (top - 2) +
      ' Q' + (x - 1.5) + ' ' + (top - 4) + ' ' + x + ' ' + (top - 7.5) + ' Z" fill="#fff3c4" opacity=".9"/>';
    return {
      // ── Колонна склепа: узкая, во всём боксе (капитель сверху, база снизу) ──
      tomb_column: () => defsCol +
        '<rect x="30" y="132" width="40" height="8" fill="' + ST_X + '"/>' +
        '<rect x="33" y="125" width="34" height="8" fill="' + ST_D + '"/>' +
        '<rect x="36" y="119" width="28" height="7" fill="' + ST_M + '"/>' +
        '<rect x="33" y="125" width="34" height="2" fill="' + ST_L + '"/>' +
        '<rect x="40" y="20" width="20" height="100" fill="url(#tombColG)"/>' +
        '<rect x="44.6" y="24" width="1.6" height="92" fill="#31353d"/>' +
        '<rect x="49.4" y="24" width="1.6" height="92" fill="#31353d"/>' +
        '<rect x="54.2" y="24" width="1.6" height="92" fill="#31353d"/>' +
        '<rect x="40" y="20" width="1.8" height="100" fill="#5a5f6a"/>' +
        '<rect x="58.2" y="20" width="1.8" height="100" fill="' + ST_C + '"/>' +
        '<path d="M50 52 L47.6 68 L50.6 82 L47 98 L49.6 110" stroke="#1c1f24" stroke-width="1.2" fill="none"/>' +
        '<rect x="36" y="14" width="28" height="6" fill="' + ST_M + '"/>' +
        '<rect x="33" y="8" width="34" height="6" fill="' + ST_D + '"/>' +
        '<rect x="38" y="3" width="24" height="5" fill="#4a4f5a"/>' +
        '<rect x="33" y="8" width="34" height="1.6" fill="' + ST_L + '"/>' +
        '<rect x="36" y="14" width="28" height="1.6" fill="' + ST_L + '"/>' +
        '<path d="M40 20 L36 14 L43 14 Z" fill="#31353d"/>' +
        '<path d="M60 20 L64 14 L57 14 Z" fill="#31353d"/>',
      // ── Портрет предка A: бледный вельможа с тлеющими глазами, витые углы рамы ──
      tomb_portrait_a: () => defsPg + defsEye +
        '<rect x="6" y="4" width="88" height="132" fill="' + GLD_D + '"/>' +
        '<rect x="10" y="8" width="80" height="124" fill="' + GLD + '"/>' +
        '<rect x="14" y="12" width="72" height="116" fill="#3a2c14"/>' +
        '<rect x="18" y="16" width="64" height="108" fill="#6a5024"/>' +
        '<circle cx="14" cy="14" r="4" fill="' + GLD_L + '"/><circle cx="14" cy="14" r="1.9" fill="' + GLD_D + '"/>' +
        '<circle cx="86" cy="14" r="4" fill="' + GLD_L + '"/><circle cx="86" cy="14" r="1.9" fill="' + GLD_D + '"/>' +
        '<circle cx="14" cy="130" r="4" fill="' + GLD_L + '"/><circle cx="14" cy="130" r="1.9" fill="' + GLD_D + '"/>' +
        '<circle cx="86" cy="130" r="4" fill="' + GLD_L + '"/><circle cx="86" cy="130" r="1.9" fill="' + GLD_D + '"/>' +
        '<rect x="22" y="20" width="56" height="100" fill="url(#tombPgA)"/>' +
        '<path d="M26 120 Q34 100 50 98 Q66 100 74 120 Z" fill="#14100c"/>' +
        '<path d="M42 102 L50 110 L58 102 L54 98 L50 102 L46 98 Z" fill="#2a2118"/>' +
        '<path d="M38 52 Q38 34 50 34 Q62 34 62 52 Q62 74 50 82 Q38 74 38 52 Z" fill="#b8a48e"/>' +
        '<path d="M38 52 Q38 34 50 34 Q53 34 55 36 Q45 40 43 52 Q43 66 50 78 Q40 70 38 52 Z" fill="#8a7660" opacity=".7"/>' +
        '<path d="M36 50 Q36 30 50 30 Q64 30 64 50 Q62 40 56 37 Q50 35 44 37 Q38 40 36 50 Z" fill="#8a8378"/>' +
        '<ellipse cx="45" cy="54" rx="3.2" ry="2.4" fill="#241a12"/>' +
        '<ellipse cx="55" cy="54" rx="3.2" ry="2.4" fill="#241a12"/>' +
        '<circle cx="45" cy="54" r="4.2" fill="url(#tombEyeG)" opacity=".55"/>' +
        '<circle cx="55" cy="54" r="4.2" fill="url(#tombEyeG)" opacity=".55"/>' +
        '<circle cx="45" cy="54" r="1.2" fill="' + EYE + '"/>' +
        '<circle cx="55" cy="54" r="1.2" fill="' + EYE + '"/>' +
        '<path d="M50 56 L48 64 L51 65" stroke="#7a6650" stroke-width="1" fill="none"/>' +
        '<path d="M45 70 Q50 72 55 70" stroke="#5c4438" stroke-width="1.2" fill="none"/>' +
        '<path d="M22 20 L36 20 M22 20 L22 34 M22 20 L33 31" stroke="#6a6258" stroke-width=".6" opacity=".6" fill="none"/>',
      // ── Портрет предка B: фигура в капюшоне, готический верх рамы ──
      tomb_portrait_b: () => defsPg + defsEye +
        '<path d="M6 44 Q6 6 50 6 Q94 6 94 44 L94 134 L6 134 Z" fill="' + GLD_D + '"/>' +
        '<path d="M10 45 Q10 10 50 10 Q90 10 90 45 L90 130 L10 130 Z" fill="' + GLD + '"/>' +
        '<path d="M14 46 Q14 14 50 14 Q86 14 86 46 L86 126 L14 126 Z" fill="#3a2c14"/>' +
        '<path d="M18 47 Q18 18 50 18 Q82 18 82 47 L82 122 L18 122 Z" fill="url(#tombPgB)"/>' +
        '<path d="M32 122 Q30 78 50 46 Q70 78 68 122 Z" fill="#171310"/>' +
        '<path d="M36 122 Q35 82 50 54 Q51 82 48 122 Z" fill="#221b15" opacity=".8"/>' +
        '<path d="M40 74 Q40 60 50 60 Q60 60 60 74 Q60 90 50 96 Q40 90 40 74 Z" fill="#3a2f26"/>' +
        '<circle cx="46" cy="74" r="4.6" fill="url(#tombEyeG)" opacity=".6"/>' +
        '<circle cx="54" cy="74" r="4.6" fill="url(#tombEyeG)" opacity=".6"/>' +
        '<circle cx="46" cy="74" r="1.4" fill="' + EYE + '"/>' +
        '<circle cx="54" cy="74" r="1.4" fill="' + EYE + '"/>' +
        '<circle cx="50" cy="52" r="2.8" fill="' + BONE + '" opacity=".85"/>' +
        '<circle cx="48.9" cy="51.6" r=".7" fill="#241a12"/><circle cx="51.1" cy="51.6" r=".7" fill="#241a12"/>',
      // ── Канделябр: тройная ножка, колонна, три дуги, пять свечей ──
      tomb_candelabra: () => defsFlame +
        '<path d="M50 106 L30 134 L37 136 L50 116 L63 136 L70 134 Z" fill="#23262b"/>' +
        '<ellipse cx="50" cy="135" rx="22" ry="4.5" fill="#3a3e47"/>' +
        '<ellipse cx="50" cy="133.5" rx="22" ry="3.6" fill="#1a1d21"/>' +
        '<rect x="47" y="52" width="6" height="58" fill="#3a3e47"/>' +
        '<rect x="47" y="52" width="2" height="58" fill="#4a4f5a"/>' +
        '<ellipse cx="50" cy="84" rx="6" ry="3" fill="#3a3e47"/>' +
        '<ellipse cx="50" cy="66" rx="4.5" ry="2.4" fill="#3a3e47"/>' +
        '<path d="M50 58 Q34 58 30 45 L34 44 Q37 54 50 54 Z" fill="#23262b"/>' +
        '<path d="M50 58 Q66 58 70 45 L66 44 Q63 54 50 54 Z" fill="#23262b"/>' +
        '<path d="M25 43 L35 43 L33 49 L27 49 Z" fill="#3a3e47"/>' +
        '<path d="M45 49 L55 49 L53 55 L47 55 Z" fill="#3a3e47"/>' +
        '<path d="M65 43 L75 43 L73 49 L67 49 Z" fill="#3a3e47"/>' +
        candle(30, 30, 13) + candle(70, 30, 13) + candle(50, 36, 13) +
        candle(40, 42, 9) + candle(60, 42, 9),
      // ── Урна с костями: каменная амфора + бедренная кость + череп ──
      tomb_urn: () => defsUrn +
        '<path d="M28 78 Q20 81 20 92 Q20 104 30 109 Q25 120 30 130 Q35 138 47 138 Q59 138 64 130 Q69 120 64 109 Q74 104 74 92 Q74 81 66 78 Z" fill="url(#tombUrnG)"/>' +
        '<path d="M28 78 Q20 81 20 92 Q20 104 30 109 L33 107 Q26 103 26 92 Q26 84 31 80 Z" fill="#6a6f7a" opacity=".6"/>' +
        '<rect x="30" y="68" width="34" height="11" rx="2" fill="#3a3e47"/>' +
        '<ellipse cx="47" cy="68" rx="15" ry="4" fill="#23262b"/>' +
        '<path d="M62 72 L70 66 L72 74 L64 78 Z" fill="#2c2f36"/>' +
        '<path d="M40 84 L44 98 L40 112 L44 126" stroke="#1c1f24" stroke-width="1.3" fill="none"/>' +
        '<path d="M76 122 q-3 -5 2 -7 q4 -2 6 2 l12 7 q5 -1 6 3 q1 5 -4 6 q-5 1 -6 -3 l-12 -7 q-4 2 -4 -1 Z" fill="' + BONE + '"/>' +
        '<path d="M76 122 q-3 -5 2 -7 q4 -2 6 2" stroke="#8a8068" stroke-width="1" fill="none"/>' +
        '<path d="M80 96 Q80 84 89 84 Q98 84 98 96 Q98 104 93 107 L93 112 Q89 115 85 112 L85 107 Q80 104 80 96 Z" fill="' + BONE_L + '"/>' +
        '<path d="M80 96 Q80 84 89 84 Q85 86 83 92 Q82 100 85 106 Q81 103 80 96 Z" fill="#9a9078" opacity=".7"/>' +
        '<ellipse cx="85.6" cy="96" rx="2.8" ry="3.4" fill="#241a12"/>' +
        '<ellipse cx="92.4" cy="96" rx="2.8" ry="3.4" fill="#241a12"/>' +
        '<path d="M88 101 L90 101 L89 104 Z" fill="#241a12"/>' +
        '<path d="M86 108 L86 112 M89 108.5 L89 112.5 M92 108 L92 112" stroke="#8a8068" stroke-width="1" fill="none"/>',
    };
  })();
  const props = {
    ...TOMB_ART,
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

    coff: () =>
      sh(26) +
      // каменное подножие
      body2('M31,130 L69,130 L71,136 L29,136 Z', '#241d13') +
      body2('M31,130 L69,130 L68,131.8 L32,131.8 Z', '#3a3226') +
      // тело гроба: вертикальный шестиугольник (плечи сверху, сужение к подножию)
      body2('M50,12 L63.5,31 L65.5,112 L61,130 L39,130 L34.5,112 L36.5,31 Z', '#2a2014') +
      // тональные пластины: тень слева, свет факела справа
      body2('M50,12 L36.5,31 L34.5,112 L39,130 L43.5,130 L40,112 L38.5,32.5 L50,16.5 Z', '#1d150c') +
      body2('M50,12 L63.5,31 L65.5,112 L61,130 L56.5,130 L60,112 L61.5,32.5 L50,16.5 Z', '#3a2c18') +
      // доски-стыки (вертикальные швы)
      `<path d="M43.6,25.5 L42.2,128 M50,19 L50,129 M56.4,25.5 L57.8,128" stroke="#171009" stroke-width=".9" fill="none" opacity=".65"/>` +
      // контур крышки (вдавленный) + багровая щель — гроб не пуст
      `<path d="M50,16.5 L61,32.5 L62.8,110 L59,126.5 L41,126.5 L37.2,110 L39,32.5 Z" fill="none" stroke="#120c07" stroke-width="1.2"/>` +
      `<path d="M50,18.8 L59.4,32.6 M50,18.8 L40.6,32.6" stroke="#5a1410" stroke-width=".9" fill="none" opacity=".55"/>` +
      `<path d="M41.4,124.6 L58.6,124.6" stroke="#5a1410" stroke-width=".9" fill="none" opacity=".45"/>` +
      `<ellipse cx="50" cy="23.5" rx="6.5" ry="2.2" fill="#5a1410" opacity=".3" filter="url(#ddGlow)"/>` +
      // резной готический крест на верхней панели + тёплый блик правой грани
      body2('M48.4,38 L51.6,38 L51.6,47.6 L58.4,47.6 L58.4,50.8 L51.6,50.8 L51.6,66 L48.4,66 L48.4,50.8 L41.6,50.8 L41.6,47.6 L48.4,47.6 Z', '#171009') +
      `<path d="M51.6,38 L51.6,47.6 L58.4,47.6 M51.6,50.8 L51.6,66" stroke="#6a5a38" stroke-width=".7" fill="none" opacity=".45"/>` +
      // железные полосы ×3 с заклёпками (блик по верхней кромке каждой)
      body2('M35.6,70 L64.4,70 L64.6,74.4 L35.4,74.4 Z', '#3a3a42') +
      body2('M35.6,70 L64.4,70 L64.4,71.4 L35.6,71.4 Z', '#4a4a52') +
      body2('M35,96 L65,96 L65.2,100.4 L34.8,100.4 Z', '#3a3a42') +
      body2('M35,96 L65,96 L65,97.4 L35,97.4 Z', '#4a4a52') +
      body2('M36.2,118 L63.8,118 L64,122.2 L36,122.2 Z', '#3a3a42') +
      body2('M36.2,118 L63.8,118 L63.8,119.4 L36.2,119.4 Z', '#4a4a52') +
      rivet(38.4, 72.2) + rivet(61.6, 72.2) +
      rivet(37.8, 98.2) + rivet(62.2, 98.2) +
      rivet(38.8, 120.1) + rivet(61.2, 120.1) +
      // читаемость на тёмном: тёплый rim справа + холодная лунная кромка слева
      rim('M63.5,31 L65.5,112 L61,130', .5) +
      rim('M50,12 L63.5,31', .4) +
      `<path d="M36.5,31 L34.5,112 L39,130" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".3"/>` +
      `<path d="M50,12 L36.5,31" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".28"/>`,

    door_tavern: () =>
      // каменная арка — база door/door_open (R4): масса + тональные пластины + кейстон + швы
      // v=20261221c: левый пирс #171310 → #241d13 + тёплый rim левой кромки (зеркало
      // правого) — левый столбик был невидим на тёмном фоне (та же причина, что в archFrame R4)
      body2('M18,136 L18,42 Q50,6 82,42 L82,136 Z', '#2a2418') +
      body2('M18,136 L18,42 Q30,14 44,10.6 Q30,20 24,44 L24,136 Z', '#241d13') +
      body2('M82,136 L82,42 Q72,16 58,10.8 Q72,20 77,44 L77,136 Z', '#3a3226') +
      body2('M43.6,24.7 L50,23.6 L56.4,24.7 L54.6,32.6 L50,31.8 L45.4,32.6 Z', '#3a3226') +
      `<path d="M25.7,34.4 L32.5,40.1 M34,28.5 L38.5,35.5 M66,28.5 L61.5,35.5 M74.3,34.4 L67.5,40.1 M18,52 L27,52 M82,52 L73,52 M18,76 L27,76 M82,76 L73,76 M18,100 L27,100 M82,100 L73,100 M18,124 L27,124 M82,124 L73,124" stroke="#0a0704" stroke-width="1.1" fill="none" opacity=".8"/>` +
      rim('M56.4,24.7 L50,23.6', .4) + rim('M18,42 L18,136', .35) + rim('M82,42 L82,136', .35) +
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

    // ── Ковёр гробницы (v=20261221h): напольный элемент — собственный viewBox 320×130
    // с preserveAspectRatio="none" (прецедент tavernScene): размеры задаёт контейнер
    // в ui.js (renderTombDecor), ковёр растягивается по всей ширине «дорожки».
    // Багровое полотно + потускневшая золотая кайма с ромбами + медальон + потёртости.
    tombCarpet: () =>
      `<svg class="dd-sp tomb-carpet" viewBox="0 0 320 130" preserveAspectRatio="none">` +
      `<defs><linearGradient id="tombCarpG" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="#5c1512"/><stop offset="1" stop-color="#380d0b"/></linearGradient></defs>` +
      `<path d="M112 2 L208 2 L316 126 L4 126 Z" fill="url(#tombCarpG)"/>` +
      `<path d="M120 10 L200 10 L296 116 L24 116 Z" stroke="#7a5c28" stroke-width="2" fill="none" opacity=".85"/>` +
      `<path d="M128 18 L192 18 L276 106 L44 106 Z" stroke="#5c4520" stroke-width="1.2" fill="none" opacity=".7"/>` +
      [[132, 30], [188, 30], [110, 60], [210, 60], [84, 92], [236, 92]].map(pt =>
        `<path d="M${pt[0]} ${pt[1] - 5} L${pt[0] + 5} ${pt[1]} L${pt[0]} ${pt[1] + 5} L${pt[0] - 5} ${pt[1]} Z" fill="#7a5c28" opacity=".6"/>`).join('') +
      `<path d="M160 44 L186 64 L160 84 L134 64 Z" stroke="#8a6a2f" stroke-width="1.6" fill="none" opacity=".55"/>` +
      `<path d="M160 52 L176 64 L160 76 L144 64 Z" fill="#4a1210" opacity=".8"/>` +
      `<path d="M60 100 Q90 92 120 102 Q96 112 60 100 Z" fill="#2a0a08" opacity=".5"/>` +
      `<path d="M210 40 Q230 34 246 44 Q228 50 210 40 Z" fill="#2a0a08" opacity=".4"/>` +
      `</svg>`,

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
    stone: '#2a2418', stoneLt: '#3a3226', stoneDp: '#171310', stoneSh: '#241d13',
    wood: '#241a0e', wood2: '#2c2012', woodD: '#171009', woodL: '#332614',
    plankA: '#1d150d', plankB: '#241a0e', plankC: '#191208',
    iron: '#3a3226', ironLt: '#5a4a28', ironD: '#211d17',
    dark: '#050403', dark2: '#0a0704'
  };

  const archFrame = () =>
    // каменная масса арки (сплошная, проём режется поверх)
    body2('M18,136 L18,42 Q50,6 82,42 L82,136 Z', K.stone) +
    // тональные пластины камня: левый пирс — тень (поднята v=c), правый — свет, замковый камень — перемычка
    body2('M18,136 L18,42 Q30,14 44,10.6 Q30,20 24,44 L24,136 Z', K.stoneSh) +
    body2('M82,136 L82,42 Q72,16 58,10.8 Q72,20 77,44 L77,136 Z', K.stoneLt) +
    body2('M43.6,24.7 L50,23.6 L56.4,24.7 L54.6,32.6 L50,31.8 L45.4,32.6 Z', K.stoneLt) +
    // швы клинчатых камней (фигурные раскладки, не штрихи-узоры)
    `<path d="M25.7,34.4 L32.5,40.1 M34,28.5 L38.5,35.5 M66,28.5 L61.5,35.5 M74.3,34.4 L67.5,40.1 M18,52 L27,52 M82,52 L73,52 M18,76 L27,76 M82,76 L73,76 M18,100 L27,100 M82,100 L73,100 M18,124 L27,124 M82,124 L73,124" stroke="${K.dark2}" stroke-width="1.1" fill="none" opacity=".8"/>` +
    // блик кромки перемычки и КРОМЕК ОБОИХ пилонов (левый добавлен v=c)
    rim('M56.4,24.7 L50,23.6', .4) + rim('M18,42 L18,136', .35) + rim('M82,42 L82,136', .35) +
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
(function () {




(function () {
  'use strict';

  const sh = (rx = 32, cx = 50) =>
    `<ellipse cx="${cx}" cy="136.6" rx="${rx}" ry="4.4" fill="rgba(0,0,0,.5)"/>`;
  const limb = (d, w = 7, c = '#17110b') =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const body2 = (d, f = '#1d150d') => `<path d="${d}" fill="${f}"/>`;
  const strand = (d, c = '#0f0a06', w = 1.3) =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;

  const SKIN = '#6b6355', SKIN_E = '#57503f';   // дроу: тёмная кожа (канон c)
  // ЕДИНАЯ тональная лестница (то же семейство, что в Approved-каноне: одно
  // семейство теней / света / линий на ВСЁ тело — вердикт 2026-12-23)
  const SH1 = 'rgba(52,47,36,.2)';    // мягкая тень (единая плотность)
  const SH2 = 'rgba(44,39,30,.4)';    // глубокая тень
  const LINEC = 'rgba(44,39,30,.5)';  // тонкая линия прорисовки
  const LT1 = 'rgba(150,142,122,.28)'; // мягкий свет
  const LT2 = 'rgba(172,164,142,.38)'; // яркий свет
  const DOT = '#3f3f46';              // точка-сосок §8 (под бронёй не рисуется)
  // КРУГ 79 (вердикт: «броню темной эльфийки перекрась в мрачно-лиловые
  // цвета»): БРОНЯ и юбка МРАЧНО-ЛИЛОВЫЕ (десатурированный тёмный лиловый
  // с ещё более тёмным подтоном); золото окантовок/понож/диадемы НЕ тронуто
  // КРУГ 80 (вердикт: «головной обруч, сапоги и наручи перерисуй в цвета с
  // elf-warrior»): фурнитура в цветах воительницы — диадема серебро #c9c4b0
  // с лазурным самоцветом (канон c), поножи/сапоги сталь MET #8d887a,
  // наручи кожа LEATH #5a4632 (добавлена в палитру); лиловая броня и золотая
  // окантовка пластин НЕ тронуты
  // КРУГ 81 (вердикт: «замени оставшиеся золотые детали на серебрянные»):
  // SILVER/SILVER_L = СЕРЕБРО (имена SILVER_* вместо исторических GOLD_*):
  // вся окантовка пластин (ворота/грудь/талия/наплечники/тассеты/подгиб
  // юбки/кромки наколенников), бант хвоста и кольцо обойма копья — серебро
  const ARM = '#5f4b78', ARM_D = '#453757', SILVER = '#c9c4b0', SILVER_L = '#ece8dc',
    WOOD = '#6b4e34', WOOD2 = '#7a5a3a', LEATH = '#5a4632', LEATH_D = '#463524',
    MET = '#8d887a', MET_L = '#cfcabb';
  const HAIR = '#a9a494', HAIR_L = '#cfcabb', HAIR_M = '#8d887a', HAIR_SH = '#6f6a5c';  // серебро дроу
  const TL = 'transform-origin:41.5px 57px;animation-duration:14.3s;animation-delay:-6.1s';
  const TR = 'transform-origin:58.5px 57px;animation-duration:16.1s;animation-delay:-2.8s';

  // ── ВОЛОСЫ СЗАДИ
  // КРУГ 76: ВЫСОКИЙ ХВОСТ вместо длинных прямых волос (референс): собран
  // на макушке золотым бантом, струится влево двумя массами + прядями;
  // backing за боками шеи — канон круга 23; тонкие пряди за шеей — канон
  // 62/70/71 (внутри масс, вдали от кромок)
  const HAIR_BACK = () =>
    body2('M49.5,24.8 Q44.5,21.5 38.5,23.5 Q32.5,26.5 29.8,33.5 Q33.5,31.5 36.5,33.5 Q33.5,39.5 32.0,46.5 Q36.5,42.5 39.5,39.5 Q40.5,33.5 44.5,30.5 Q47.0,28.8 49.5,28.2 Z', HAIR_M) +
    body2('M48.0,26.0 Q44.0,24.0 39.5,26.0 Q35.5,28.5 34.0,34.0 Q36.5,32.5 38.5,33.5 Q36.5,38.0 35.8,42.5 Q38.5,40.0 40.5,37.5 Q41.5,32.5 45.0,30.0 Q46.8,28.9 48.0,28.4 Z', HAIR) +
    strand('M46.0,27.0 Q40.0,26.5 35.0,30.5 Q32.0,34.0 30.5,40.0', HAIR_L, .8) +
    strand('M44.0,29.5 Q39.5,30.0 36.5,34.0 Q34.5,37.5 33.8,42.0', HAIR_SH, .7) +
    body2('M47.8,25.6 Q49.6,24.4 51.4,25.6 Q49.6,26.8 47.8,25.6 Z', SILVER) +
    body2('M46.6,39.5 Q46.2,46 46.3,54.0 L47.9,54.6 Q47.5,46 47.9,39.5 Z', HAIR_M) +
    body2('M53.4,39.5 Q53.8,46 53.7,54.0 L52.1,54.6 Q52.5,46 52.1,39.5 Z', HAIR_M) +
    strand('M47.0,42 Q46.4,48 46.6,53.5', 'rgba(44,39,30,.22)', .4) +
    strand('M53.0,42 Q53.6,48 53.4,53.5', 'rgba(44,39,30,.22)', .4);

  const LEGS = () =>
    body2('M41.9,85.5 L49.6,85.5 Q48.4,94 47.2,102 Q46.0,110 45.7,117 L45.8,131.6 Q45.9,134.8 44.7,136 L40.7,136 Q40.3,134.2 41.3,133.4 Q42.3,132.6 42.5,131.4 L42.8,117 Q42.7,108 42.5,102 Q42.1,94 41.9,85.5 Z', SKIN) +
    body2('M49.4,87.0 Q48.4,94 47.2,102 Q46.0,110 45.7,116.8 L45.2,116.6 Q45.7,110 46.7,101.9 Q47.8,94 48.8,87.2 Z', SH1) +
    body2('M58.1,85.5 L50.4,85.5 Q51.6,94 52.8,102 Q54.0,110 54.3,117 L54.2,131.6 Q54.1,134.8 55.3,136 L59.3,136 Q59.7,134.2 58.7,133.4 Q57.7,132.6 57.5,131.4 L57.2,117 Q57.3,108 57.5,102 Q57.9,94 58.1,85.5 Z', SKIN) +
    body2('M50.6,87.0 Q51.6,94 52.8,102 Q54.0,110 54.3,116.8 L54.8,116.6 Q54.3,110 53.3,101.9 Q52.2,94 51.2,87.2 Z', SH1);

  // ── ТАЗ: единая масса; КРУГ 57: таза УКОРОЧЕН по вертикали — линия паха
  // поднята с y92.5 на y86.5 (высота таза 70.8-86.5 = 15.7 против 21.7):
  // расстояние «верх таза → пах» больше не огромное; ширина бёдер сохранена
  // (наружные кромки 41.6-42.0 на y75.6-86.5); пах = узкая треугольная
  // выемка (50,83.5); боковые SH2-полосы УБРАНЫ («ремешки» — диагноз зума
  // 2026-12-23); остаётся только мягкая выемка паха
  const HIPS = () =>
    body2('M45.2,70.8 Q42.4,72.2 41.8,75.6 Q41.2,79.5 41.6,82.5 Q42.0,85.0 41.9,86.5 L58.1,86.5 Q58.0,85.0 58.4,82.5 Q58.8,79.5 58.2,75.6 Q57.6,72.2 54.8,70.8 Z', SKIN) +
    // КРУГ 60 v2: «щит» лобка (широкая SH1-пластина с швом) читался
    // наклеенной пластиной — ЗАМЕНЁН тонкими сливерами SH2 по внутренним
    // кромкам бёдер в паху (прежний одобренный стиль сливеров, под новый
    // пах y85.5-90.6)
    body2('M49.4,85.6 Q49.0,88.0 49.2,90.6 L49.9,90.6 Q49.6,88.0 50.0,85.8 Z', SH2) +
    body2('M50.6,85.6 Q51.0,88.0 50.8,90.6 L50.1,90.6 Q50.4,88.0 50.0,85.8 Z', SH2);

  // ── ТОРС + ШЕЯ: новая база (плечи 44.6/55.4 на y53.2, талия 55.2/44.8 на
  // y74.5); YOKE-масса связывает шею с торсом и перекрывает дыры фона по
  // бокам шеи (диагноз зума 2026-12-23); шея ЧИСТАЯ колонна (§4); боковые
  // тени-полосы убраны («ремешки»); пупок — единственная деталь живота
  const TORSO = () =>
    body2('M47.6,52.5 Q45.0,52.9 42.4,53.6 Q41.8,55.1 42.0,57.5 Q42.0,59.5 42.4,61.0 Q42.6,64.0 42.9,66.5 Q43.5,69.5 43.8,71.5 Q44.4,73.5 44.8,74.5 L55.2,74.5 Q55.6,73.5 56.2,71.5 Q56.5,69.5 57.1,66.5 Q57.4,64.0 57.6,61.0 Q58.0,59.5 58.0,57.5 Q58.2,55.1 57.6,53.6 Q55.0,52.9 52.4,52.5 Q50,53.3 47.6,52.5 Z', SKIN) +
    '<ellipse cx="50" cy="71.6" rx=".42" ry=".72" fill="' + SH2 + '"/>' +
    body2('M48.0,46.6 L47.6,54.0 Q50,55.4 52.4,54.0 L52.0,46.6 Q50,47.6 48.0,46.6 Z', SKIN);

  const CHEST = (band = false) => '<g class="dd-chest" style="transform-origin:50px 59px;animation-name:ddChestHopFlat">' +
    body2('M42.9,62.8 Q46.2,70.4 49.8,63.4 Q46.2,67.4 42.9,62.8 Z', '#524b3f') +
    // боковые линии ПО РЕФЕРЕНСУ (круг 32, вердикт: «что-то еще не так,
    // кажется неестественным. Именно в этих боковых линиях. Посмотри
    // референс» + скетч торса): в скетче бок груди — НЕ висячая скобка, а
    // НЕПРЕРЫВНАЯ линия: подмышка (под шаром дельты) → наружная сторона
    // груди → слияние с наружным концом под-грудной складки; штрих .12 в
    // цвете тени #524b3f; висячие скобки кругов 27-31 убраны как
    // неестественные
    // КРУГ 33 (вердикт: «Хорошо, убери угловатость и шум»): боковая линия
    // = ОДНА гладкая дуга (излом двух Q-сегментов в (43.1,60.9) и хвостик
    // за концом свода УБРАНЫ); конец точно в наружном конце под-грудного
    // свода (43.4,61.6) — касательные сходятся, слияние гладкое
    // КРУГ 38: начало дуги = НОВАЯ подмышка из-под колпачка дельты (43.3 на
    // y58.8); форма рецепта сохранена: ОДИН Q, конец = наружный конец свода
    '<path d="M44.1,56.6 Q43.0,60.0 42.9,62.8" stroke="#524b3f" stroke-width=".12" fill="none"/>' +
    '<circle cx="46.0" cy="63.8" r=".8" fill="' + DOT + '"/>' +
    '<circle cx="54.0" cy="63.8" r=".8" fill="' + DOT + '"/>' +
    // правая сторона — зеркало
    body2('M57.1,62.8 Q53.8,70.4 50.2,63.4 Q53.8,67.4 57.1,62.8 Z', '#524b3f') +
    '<path d="M55.9,56.6 Q57.0,60.0 57.1,62.8" stroke="#524b3f" stroke-width=".12" fill="none"/>' +
    // КРУГ 83: ПОВЯЗКА внутри группы dd-chest (после точек и зеркала):
    // при отскоке ddChestHopFlat чаша, точки и повязка двигаются ОДНИМ
    // трансформом — соски не «выпрыгивают» из ленты
    (band ? BAND() : '') +
    '</g>';

  // ── РУКИ: НОВАЯ поза — elbows мягко разведены от корпуса, предплечья к
  // бедрам; эстетичная кисть: КОРОТКИЕ подвёрнутые пальцы со скруглёнными
  // торцами (диагноз зума 2026-12-23: длинные разведённые пальцы читались
  // «щупальцами»), большой палец по внутренней кромке; колпачок плеча узкий
  // (нижняя линия чаши начинается под ним, в подмышке); внутренняя тень SH1;
  // римы/оснастка отсутствуют по построению
  const ARMS = () =>
    '<g class="dd-arm-l" style="' + TL + '">' +
    // колпачок дельты НИЖЕ линии плеча торса (круг 21: плечо рисует торс,
    // колпачок смыкается с его кромкой с нахлёстом ~0.9 — щели нет)
    // дельта НА ВЫСОТЕ плеча (круг 26: в круге 25 колпачок опустился на
    // уровень груди и дал «выступ» на боковине): шар округляет плечевую
    // точку y57.4-62.0 с нахлёстом ~0.95 на кромку торса; рука от y59.0
    // дельта у УГЛА плеча торса (y53.6-58.4, нахлёст ~0.8 на кромку) —
    // drow-канон: дельтоидная масса сглаживает корень руки у торса, без
    // полки на уровне груди
    // КРУГ 38: колпачок дельты поверх НОВОЙ плечевой точки (42.8 на y56.0):
    // верх слит со скатом трапеции, наружная кромка перетекает в руку,
    // нижняя кромка = подмышка (боковая дуга выходит из-под неё)
    // КРУГ 39: колпачок дельты сливается со скатом ВЕРХОМ ВЫШЕ его линии
    // (верх 52.8-53.6 против ската 53.2-55.4 на нахлёсте) — без выемки-
    // «дыры» между шеей и плечом; низ колпачка = подмышка
    // КРУГ 41 (вердикт: «плечи сильно выпирают, сгладь»): колпачок дельты
    // БОЛЬШЕ НЕ ВЫПирает — верх ВРОВЕНЬ со скатом (51.6-52.0 против ската
    // 51.9-52.6 на нахлёсте, над линией плеча не выглядывает), наружная
    // кромка подтянута внутрь (~1 юнит: 40.4 против 39.4 круга 40);
    // рука и сливер подтянуты следом
    // КРУГ 42 (вердикт: «сглаживай ещё»): колпачок дельты опущен и подтянут
    // ещё на ~0.6 — верх ВРОВЕНЬ со скатом (52.0-52.4 против 51.9-52.6),
    // наружная кромка 40.8/59.2 против 40.4/59.6 круга 41; рука/сливер/
    // подмышечная дуга подтянуты следом
    // КРУГ 45: колпачок дельты слева УБРАН (дельта в контуре торса, круг 45)
    // КРУГ 43 (вердикт: «из руки торчит кость? видимо это осталось старое
    // что-то? и она теперь выпирает. убери, чтобы плечо было корректным как
    // на фото»): ТОРЧАЩАЯ «КОСТЬ» = круглый торец (linecap round) обводки
    // руки: начало y55.4 сидело ВЫШЕ колпачка дельты и полуокружность
    // r2.1 торчала наружу силуэта плеча; начало ОПУЩЕНО под колпачок
    // (42.6/57.4) — торец целиком внутри дельты, контур плеча непрерывен
    // КРУГ 44 (вердикт: «Стало хуже, откатывай… вот так выглядит по формам
    // тело… сравни и поправь» + фото торса): путь руки круга 43 ОТКАЧАН и
    // ПЕРЕСТРОЕН ПО ФОТО: контур дельта→плечо→рука НЕПРЕРЫВЕН (наружная
    // кромка руки 40.3 на y62 против колпачка 40.8 — плавное продолжение,
    // без ступени), плечо сходит на нет к локтю (41.8 на y66), forearm
    // уже и висит С ЗАЗОРОМ от таза (внутренняя кромка 43.6-43.9 против
    // боковины 44.6-44.8), запястье 41.5 на y76 под кистью
    // КРУГ 46: путь руки следует ПРЯМОЙ кромке дельты (наружная кромка
    // руки 41.4-41.8 на y58-68 = кромка торса, ступени нет), локоть
    // сходит на нет, предплечье УЖЕ и висит С ЗАЗОРОМ от таза (внутренняя
    // кромка 44.5-43.7 против боковины 43.6-44.8); сливер = тень ВНУТРЕННЕЙ
    // кромки руки (44.0-45.6), не наружной
    // КРУГ 48 (вердикт: «темно серые линии на груди (они видимо с рук),
    // убери их, и скорректируй руки, т.к. они теперь сливаются с телом»):
    // линии = сливеры SH1, после переноса руки внутрь легшие на бок груди
    // (x44.0-45.6); УБРАНЫ с груди и перенесены НА РУКУ по канону b: рука
    // опущена СНАРУЖИ боковины торса (наружная кромка 38.2-40.3 при
    // боковине 41.2-41.6 = силуэт руки отдельной массой, как в b), тёмная
    // тень SH1 сидит на внутренней стороне руки (x40.9-43.3, свод груди
    // начинается с 43.4 — на груди линий нет), дельтоидная масса укорочена
    // и спрятана под кромку торса (выступ ≤1.0, канон круга 47 не тронут)
    // КРУГ 58: дельтоидная масса укорочена под новую боковину (выступ ≤1.0)
    // КРУГ 59: дельтоидные массы опущены следом за верхом торса (+1.5)
    body2('M41.4,56.1 Q43.4,55.7 44.2,57.9 Q43.4,60.1 41.8,59.9 Q40.6,57.9 41.4,56.1 Z', SKIN) +
    limb('M42.6,55.6 Q41.2,61.5 40.6,67.5 Q40.2,72.8 40.5,77.5', 4.2, SKIN) +
    body2('M43.1,58.5 Q42.3,63.0 42.4,68.0 Q42.4,72.5 42.7,76.5 L42.35,76.5 Q42.05,72.5 42.05,68.0 Q41.95,63.0 42.75,58.7 Z', SH2) +
    // КРУГ 78 (директива: «копье перенеси в руку, в которой сейчас щит»):
    // ЛЕВАЯ кисть = КУЛАК на древке копья — зеркало правого кулака crimson
    // (масса центром на оси запястья 40.5, три фаланги-валика поперёк
    // древка с тёмными бороздами, большой палец сверху поперёк)
    // КРУГ 79 (вердикт: «копьё за телом… перенеси на передний план»): в
    // группе руки остаются МАССА ЛАДОНИ и контур (они ЗА древком); фаланги
    // и большой палец вынесены в GRIP_L() и рисуются ПОСЛЕ копья (пальцы
    // поверх древка = правильный хват)
    body2('M41.8,75.4 Q42.6,78.0 41.9,80.8 Q40.5,82.6 38.4,82.1 Q37.0,81.2 37.0,78.8 Q37.1,76.5 38.4,75.5 Q40.1,74.8 41.8,75.4 Z', SKIN) +
    body2('M42.1,76.4 Q42.5,79.3 41.9,81.9 L41.55,81.9 Q42.15,79.3 41.75,76.6 Z', SH2) +
    body2('M38.6,67.6 Q40.5,67.0 42.5,67.6 Q42.7,71.4 42.4,74.8 Q40.5,75.4 38.7,74.8 Q38.4,71.4 38.6,67.6 Z', LEATH) +
    '<path d="M38.7,67.9 Q40.5,67.3 42.4,67.9" stroke="' + MET_L + '" stroke-width=".55" fill="none" opacity=".85"/>' +
    '<path d="M38.8,72.6 Q40.5,72.2 42.3,72.6" stroke="' + LEATH_D + '" stroke-width=".5" fill="none"/>' +
    '</g>' +
    '<g class="dd-arm-r" style="' + TR + '">' +
    // КРУГ 48: дельтоидная масса справа — та же укороченная под кромку
    // торса (выступ ≤1.0), канон b; рука и тень SH1 — зеркало левой
    body2('M58.6,56.1 Q56.6,55.7 55.8,57.9 Q56.6,60.1 58.2,59.9 Q59.4,57.9 58.6,56.1 Z', SKIN) +
    limb('M57.4,55.6 Q58.8,61.5 59.4,67.5 Q59.8,72.8 59.5,77.5', 4.2, SKIN) +
    body2('M56.9,58.5 Q57.7,63.0 57.6,68.0 Q57.6,72.5 57.3,76.5 L57.65,76.5 Q57.95,72.5 57.95,68.0 Q58.05,63.0 57.25,58.7 Z', SH2) +
    // КРУГ 78: ПРАВАЯ кисть = ОТКРЫТАЯ ладонь канона 63 (зеркало левой из
    // crimson): масса центром на оси запястья 59.5, четыре пальца шагом 1.0
    // с подворотом внутрь, большой палец внутри короче, контуры SH2 0.35
    '<path d="M58.5,81.7 Q58.4,83.9 58.3,85.8 M59.5,81.9 Q59.4,84.4 59.3,86.6 M60.5,81.8 Q60.4,84.0 60.3,86.0 M61.5,81.6 Q61.5,83.3 61.4,84.8" stroke="rgba(44,39,30,.55)" stroke-width="1.15" fill="none" stroke-linecap="round"/>' +
    '<path d="M58.0,77.8 Q57.3,79.2 57.5,81.2" stroke="rgba(44,39,30,.55)" stroke-width="1" fill="none" stroke-linecap="round"/>' +
    '<path d="M58.5,81.7 Q58.4,83.9 58.3,85.8 M59.5,81.9 Q59.4,84.4 59.3,86.6 M60.5,81.8 Q60.4,84.0 60.3,86.0 M61.5,81.6 Q61.5,83.3 61.4,84.8" stroke="' + SKIN + '" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '<path d="M58.0,77.8 Q57.3,79.2 57.5,81.2" stroke="' + SKIN + '" stroke-width=".65" fill="none" stroke-linecap="round"/>' +
    body2('M59.5,75.8 Q61.6,76.1 62.1,78.1 Q62.4,80.5 61.4,82.1 Q59.5,82.9 57.8,82.1 Q57.0,80.0 57.3,77.9 Q57.8,76.0 59.5,75.8 Z', SKIN) +
    body2('M57.3,76.5 Q57.0,79.5 57.6,82.2 L57.95,82.2 Q57.45,79.5 57.65,76.5 Z', SH2) +
    body2('M58.0,82.2 Q57.9,84.0 57.8,85.8 L58.15,85.8 Q58.25,84.0 58.35,82.2 Z', SH2) +
    strand('M61.7,77.4 Q62.1,79.4 61.6,81.4', LT2, .5) +
    // КРУГ 98: правая НАРУЧА ВНУТРИ группы dd-arm-r (прыгает с рукой)
    body2('M57.5,67.6 Q59.5,67.0 61.4,67.6 Q61.6,71.4 61.3,74.8 Q59.5,75.4 57.6,74.8 Q57.3,71.4 57.5,67.6 Z', LEATH) +
    '<path d="M57.6,67.9 Q59.5,67.3 61.3,67.9" stroke="' + MET_L + '" stroke-width=".55" fill="none" opacity=".85"/>' +
    '<path d="M57.7,72.6 Q59.5,72.2 61.2,72.6" stroke="' + LEATH_D + '" stroke-width=".5" fill="none"/>' +
    '</g>';

  const FACE = {
    calm: {
      browL: 'M44.9,36.6 Q46.7,35.3 48.3,36.4',
      browR: 'M51.7,36.4 Q53.3,35.3 55.1,36.6',
      lidL: 'M44.3,38.5 Q46.8,36.9 49.3,38.3 Q46.8,40.1 44.3,38.5 Z',
      lidR: 'M50.7,38.3 Q53.2,36.9 55.7,38.5 Q53.2,40.1 50.7,38.5 Z',
      lash: 'M44.4,38.1 Q46.8,36.8 49.1,38.0 M50.9,38.0 Q53.2,36.8 55.6,38.1',
      iris: 1.25, spark: .62,
      lipTop: 'M47.9,46.0 Q49.0,45.5 50,45.9 Q51.0,45.5 52.1,46.0',
      lipLow: 'M48.2,46.3 Q50,48.2 51.8,46.3 Q50,47.4 48.2,46.3 Z',
      lipLowC: 'rgba(52,47,36,.3)'
    },
    smile: {
      browL: 'M44.9,36.3 Q46.7,35.0 48.3,36.1',
      browR: 'M51.7,36.1 Q53.3,35.0 55.1,36.3',
      lidL: 'M44.3,38.6 Q46.8,37.1 49.3,38.4 Q46.8,40.2 44.3,38.6 Z',
      lidR: 'M50.7,38.4 Q53.2,37.1 55.7,38.6 Q53.2,40.2 50.7,38.4 Z',
      lash: 'M44.4,38.2 Q46.8,37.0 49.1,38.1 M50.9,38.1 Q53.2,37.0 55.6,38.2',
      iris: 1.25, spark: .62,
      lipTop: 'M47.9,45.8 Q49.0,46.2 50,46.0 Q51.0,46.2 52.1,45.8',
      lipLow: 'M48.4,46.4 Q50,48.0 51.6,46.4 Q50,47.2 48.4,46.4 Z',
      lipLowC: 'rgba(52,47,36,.3)'
    },
  };

  const HEAD = (expr = 'calm') => {
    const F = FACE[expr] || FACE.calm;
    return '<g class="dd-ear-l">' +
    body2('M46.8,33.6 Q40.6,30.8 34.2,27.2 Q37.6,33.6 47.0,40.4 Z', SKIN_E) +
    '<path d="M44.0,33.4 Q40.2,31.0 36.2,28.0" stroke="#3a362e" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    // КРУГ 76: холодная кромка уха ЗАМЕНЕНА на тёплую тень (серая #5a6a72 на
    // светлой коже блондинки читалась металлическим шипом вместо уха)
    '<path d="M47.0,40.4 Q40.6,33.6 34.2,27.2" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".32"/>' +
    '</g><g class="dd-ear-r">' +
    body2('M53.2,33.6 Q59.4,30.8 65.8,27.2 Q62.4,33.6 53.0,40.4 Z', SKIN) +
    '<path d="M56.0,33.4 Q59.8,31.0 63.8,28.0" stroke="#4a4335" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '</g>' +
    body2('M43.4,36.5 Q43.0,28.6 50,28.0 Q57.0,28.6 56.6,36.5 Q56.3,43.0 53.1,46.4 L50,49.6 L46.9,46.4 Q43.7,43.0 43.4,36.5 Z', SKIN) +
    body2('M43.9,34.5 Q43.4,40.5 45.9,45.9 Q43.9,41.3 44.4,35.9 Z', SH2) +
    body2('M56.1,32.1 Q57.7,38.1 56.3,44.7 Q58.1,38.5 57.3,32.5 Z', LT1) +
    body2('M47.8,47.6 L50,49.6 L52.2,47.6 Q50,48.7 47.8,47.6 Z', SH2) +
    body2('M50,25.6 Q44.6,26.4 41.0,30.4 Q39.4,33.6 39.8,37.2 Q42.2,32.0 46.4,29.8 Q48.6,28.8 50,28.0 Z', HAIR) +
    body2('M50,25.6 Q55.4,26.4 59.0,30.4 Q60.6,33.6 60.2,37.2 Q57.8,32.0 53.6,29.8 Q51.4,28.8 50,28.0 Z', HAIR) +
    body2('M47.6,27.0 Q50,25.2 52.4,27.0 Q50,28.2 47.6,27.0 Z', HAIR) +
    strand('M50,26.4 Q49.8,28.6 50,30.6', 'rgba(44,39,30,.25)', .5) +
    '<path d="M45.4,28.0 Q50,25.2 54.6,28.0" stroke="#8d887a" stroke-width=".7" fill="none" opacity=".55"/>' +
    '<path d="M55,26.6 Q58.8,30.6 60.2,37.2" stroke="rgba(207,202,187,.45)" stroke-width=".8" fill="none"/>' +
    '<path d="M45,26.6 Q41.2,30.6 39.8,37.2" stroke="#5a6a72" stroke-width=".7" fill="none" opacity=".3"/>' +
    // КРУГ 62: тонкие пряди-тоны по шапке (от пробора к вискам) — тёмные и
    // светлые, ВНУТРИ полосы шапки (объём не тронут)
    strand('M48.6,27.0 Q45.6,28.6 43.4,31.6 Q41.8,34.2 41.2,37.0', 'rgba(44,39,30,.3)', .5) +
    strand('M51.4,27.0 Q54.4,28.6 56.6,31.6 Q58.2,34.2 58.8,37.0', 'rgba(44,39,30,.3)', .5) +
    strand('M49.4,26.4 Q46.8,28.2 45.2,30.6 Q44.2,32.4 43.6,34.2', 'rgba(207,202,187,.35)', .4) +
    strand('M50.6,26.4 Q53.2,28.2 55.0,30.8 Q56.2,32.8 56.8,34.6', 'rgba(207,202,187,.35)', .4) +
    // диадема с самоцветом (канон; свечение БЕЗ размытия — векторные ореолы);
    // КРУГ 76 (референс): диадема ЗОЛОТАЯ, самоцвет РУБИН (глаза остаются
    // лазурными — канон светящихся глаз не трогаем)
    // КРУГ 80: диадема В ЦВЕТАХ elf-warrior/канона c — серебро #c9c4b0 и
    // лазурный самоцвет #9fd8f2 (золото+рубин crimson здесь заменены)
    '<path d="M43.6,32.4 Q50,30.2 56.4,32.4" stroke="#c9c4b0" stroke-width="1.1" fill="none" opacity=".9"/>' +
    '<circle cx="50" cy="31.4" r="2.7" fill="#9fd8f2" opacity=".16"/>' +
    '<circle cx="50" cy="31.4" r="1.8" fill="#9fd8f2" opacity=".3"/>' +
    '<rect x="-1.1" y="-1.1" width="2.2" height="2.2" transform="translate(50,31.4) rotate(45)" fill="#9fd8f2"/>' +
    strand(F.browL, '#3f3a30', .8) +
    strand(F.browR, '#3f3a30', .8) +
    // глаза: ореолы → веко-миндаль → радужка → блики → линия ресниц → уголки
    // КРУГ 55: ВНЕШНИЙ широкий ореол глаза УБРАН (лазурная подложка размывала
    // черты); внутренний ореол у́же и оставлен (канон светящихся глаз)
    '<ellipse cx="46.8" cy="38.6" rx="2.0" ry="1.3" fill="#9fd8f2" opacity=".25"/>' +
    '<ellipse cx="53.2" cy="38.6" rx="2.0" ry="1.3" fill="#9fd8f2" opacity=".25"/>' +
    '<path d="' + F.lidL + '" fill="#1c1a15"/>' +
    '<path d="' + F.lidR + '" fill="#1c1a15"/>' +
    '<circle cx="46.8" cy="38.6" r="' + F.iris + '" fill="#9fd8f2"/>' +
    '<circle cx="53.2" cy="38.6" r="' + F.iris + '" fill="#9fd8f2"/>' +
    '<circle cx="46.8" cy="38.6" r="' + F.spark + '" fill="#eaf9ff"/>' +
    '<circle cx="53.2" cy="38.6" r="' + F.spark + '" fill="#eaf9ff"/>' +
    '<circle cx="46.3" cy="38.1" r=".34" fill="#ffffff"/>' +
    '<circle cx="53.3" cy="38.1" r=".34" fill="#ffffff"/>' +
    '<path d="' + F.lash + '" stroke="#14120e" stroke-width="1.1" fill="none"/>' +
    '<path d="M44.3,38.3 L42.9,37.3 M55.7,38.3 L57.1,37.3" stroke="#14120e" stroke-width=".8" fill="none"/>' +
    // нос и губы (мягкий V-подбородок ниже)
    body2('M49.7,40.8 L50.3,40.8 L50,43.0 Z', SH2) +
    '<path d="M49.1,43.5 Q50,44.2 50.9,43.5" stroke="#3a362e" stroke-width=".6" fill="none"/>' +
    // ГУБЫ: дроу — приглушённые канона 55 (тон тени кожи, не красные)
    '<path d="' + F.lipTop + '" stroke="#4a4335" stroke-width=".7" fill="none"/>' +
    body2(F.lipLow, F.lipLowC) +
    // передние пряди ТОЛЬКО у висков, до линии челюсти (волнистые)
    // КРУГ 56: корни прядей-висков опущены следом за шапкой (y27.6→29.6);
    // концы у линии челюсти не тронуты (канон: пряди до челюсти, не на грудь)
    strand('M45.2,29.6 Q43.8,34.0 44.2,38.6 Q44.6,42.6 43.4,45.6', HAIR, 2.0) +
    strand('M54.8,29.6 Q56.2,34.0 55.8,38.6 Q55.4,42.6 56.6,45.6', HAIR, 2.0) +
    strand('M55.8,30.4 Q57.2,34.6 56.8,38.8 Q56.5,41.6 57.0,44.0', 'rgba(207,202,187,.5)', .9) +
    strand('M44.4,30.6 Q43.2,35.6 43.6,40.6 Q43.8,43.4 43.2,45.0', 'rgba(44,39,30,.3)', .55) +
    strand('M55.6,30.6 Q56.8,35.6 56.4,40.6 Q56.2,43.4 56.8,45.0', 'rgba(44,39,30,.3)', .55) +
    strand('M56.6,31.0 Q57.8,35.8 57.4,40.8 Q57.2,43.4 57.4,45.0', 'rgba(207,202,187,.35)', .45);
  };

  // ── СНАРЯЖЕНИЕ (круг 78: щит УБРАН по директиве; копьё — ЗЕРКАЛО crimson:
  // остриём вверх, в ЛЕВОЙ кулаке — руке, что раньше держала щит)
  // КОРЕНЬ КАНОНА 77: остриё ВВЕРХ — симметричный лист по оси древка,
  // золотое кольцо-обойма у основания, древко сверху вниз до тыльника у
  // бедра; кулак обхватывает древко на уровне талии (остриём вверх)
  const SPEAR = () =>
    body2('M39.4,12.8 Q37.1,16.8 37.6,21.8 Q38.2,25.6 39.4,26.8 Q40.6,25.6 41.2,21.8 Q41.7,16.8 39.4,12.8 Z', MET) +
    '<path d="M39.4,14.5 L39.4,25.5" stroke="' + MET_L + '" stroke-width=".5" fill="none" opacity=".7"/>' +
    '<path d="M38.4,17.5 Q38.2,21 38.8,24.5" stroke="' + MET_L + '" stroke-width=".45" fill="none" opacity=".6"/>' +
    body2('M40.4,26.0 Q39.4,25.4 38.4,26.0 Q38.6,28.2 39.4,28.8 Q40.2,28.2 40.4,26.0 Z', LEATH_D) +
    '<path d="M40.3,27.6 Q39.4,27.2 38.5,27.6" stroke="' + SILVER + '" stroke-width=".5" fill="none" opacity=".85"/>' +
    limb('M39.4,26.5 Q39.1,50 39.7,78 Q39.3,100 38.6,118', 1.1, WOOD) +
    body2('M39.1,117.5 Q39.4,119.5 39.0,121.5 L38.0,121.2 Q38.3,119.4 38.1,117.6 Z', LEATH_D);
  // ЮБКА (круг 77, вердикт: «надень на девочку юбку»): тканевое полотно от
  //-под края кираса (72.0, нахлёст под 72.5) до середины бедра (97-99.5),
  // А-образный разлет чуть шире таза; золотой подгиб по низу + три складки
  // (центральная и боковые); тассеты рисуются ПОСЛЕ — на юбке
  const SKIRT = () =>
    body2('M43.8,72.0 Q50,73.2 56.2,72.0 Q58.6,84 59.2,97 Q50,99.5 40.8,97 Q41.4,84 43.8,72.0 Z', ARM) +
    '<path d="M41.0,96.6 Q50,99.0 59.0,96.6" stroke="' + SILVER + '" stroke-width=".7" fill="none" opacity=".9"/>' +
    strand('M46.5,74.0 Q45.8,86 45.2,96.5', ARM_D, .6) +
    strand('M53.5,74.0 Q54.2,86 54.8,96.5', ARM_D, .6) +
    strand('M50,74.5 Q50,86 50,97.5', ARM_D, .5);
  // КИРАС: пластина по торсу (грудь канона НЕ рисуется — dd-chest не
  // вызывается, правило «за одеждой — не поверх»); золотая окантовка ворота,
  // под груью и талии; наплечники — пластины по дельтоидам; тассеты —
  // на бёдрах с золотой кромкой
  const ARMOR_T = () =>
    body2('M42.6,55.2 Q45.0,54.0 47.6,53.4 Q50,54.2 52.4,53.4 Q55.0,54.0 57.4,55.2 Q58.0,57.8 57.8,61.0 Q57.4,64.5 57.0,67.0 Q56.4,70.0 55.8,72.5 L44.2,72.5 Q43.6,70.0 43.0,67.0 Q42.6,64.5 42.2,61.0 Q42.0,57.8 42.6,55.2 Z', ARM) +
    '<path d="M44.6,55.0 Q47.2,54.2 50,54.8 Q52.8,54.2 55.4,55.0" stroke="' + SILVER + '" stroke-width=".7" fill="none" opacity=".9"/>' +
    '<path d="M43.4,62.6 Q46.6,64.6 49.8,63.0 M50.2,63.0 Q53.4,64.6 56.6,62.6" stroke="' + SILVER + '" stroke-width=".6" fill="none" opacity=".85"/>' +
    '<path d="M44.2,72.5 L55.8,72.5" stroke="' + SILVER + '" stroke-width=".8" fill="none" opacity=".9"/>' +
    body2('M44.0,58.0 Q46.4,62.4 49.4,59.6 Q46.4,61.6 44.0,58.0 Z', ARM_D) +
    body2('M56.0,58.0 Q53.6,62.4 50.6,59.6 Q53.6,61.6 56.0,58.0 Z', ARM_D) +
    body2('M41.4,54.8 Q43.2,53.9 44.8,54.9 Q45.2,57.6 44.6,60.4 Q43.0,61.2 41.5,60.4 Q40.9,57.6 41.4,54.8 Z', ARM) +
    '<path d="M41.5,60.2 Q43.0,61.0 44.6,60.2" stroke="' + SILVER + '" stroke-width=".6" fill="none" opacity=".85"/>' +
    body2('M58.6,54.8 Q56.8,53.9 55.2,54.9 Q54.8,57.6 55.4,60.4 Q57.0,61.2 58.5,60.4 Q59.1,57.6 58.6,54.8 Z', ARM) +
    '<path d="M55.4,60.2 Q57.0,61.0 58.5,60.2" stroke="' + SILVER + '" stroke-width=".6" fill="none" opacity=".85"/>';
  // ТАССЕТЫ (круг 78: ВЫНЕДЕНЫ из ARMOR_T — в варианте «без нагрудника»
  // кираса нет, а нагрудные бёдра на юбке остаются в ОБЕИХ вариантах);
  // тон ARM_D — на красном полотне юбки (круг 77б)
  const TASSET = () =>
    body2('M42.2,86.5 Q45.8,86.2 49.4,86.5 Q49.8,91.0 49.4,96.5 Q45.8,97.0 42.4,96.5 Q41.8,91.0 42.2,86.5 Z', ARM_D) +
    '<path d="M42.4,96.3 Q45.8,96.8 49.4,96.3" stroke="' + SILVER + '" stroke-width=".6" fill="none" opacity=".85"/>' +
    body2('M50.6,86.5 Q54.2,86.2 57.8,86.5 Q58.2,91.0 57.6,96.5 Q54.2,97.0 50.6,96.5 Q50.2,91.0 50.6,86.5 Z', ARM_D) +
    '<path d="M50.6,96.3 Q54.2,96.8 57.6,96.3" stroke="' + SILVER + '" stroke-width=".6" fill="none" opacity=".85"/>';
  // НАКОЛЕННИКИ на коленях обеих ног (круг 77), ПОНОЖИ и САПОГИ в цветах
  // elf-warrior (круг 80). КРУГ 98 (вердикт: «доспех на руке остается висеть
  // в воздухе»): ОБЕ НАРУЧИ (кожа LEATH #5a4632, ремень LEATH_D, блик MET_L —
  // цвета круга 80) ПЕРЕНЕСЕНЫ В ГРУППЫ dd-arm-l/r — прыгают с рукой; здесь
  // только статичная броня ног
  const ARMOR_L = () =>
    body2('M42.7,106.0 Q44.5,105.5 46.3,106.0 Q46.5,109.8 46.3,113.6 Q44.5,114.1 42.8,113.6 Q42.5,109.8 42.7,106.0 Z', ARM) +
    '<path d="M42.9,113.4 Q44.5,113.9 46.2,113.4" stroke="' + SILVER + '" stroke-width=".55" fill="none" opacity=".85"/>' +
    body2('M53.7,106.0 Q55.5,105.5 57.3,106.0 Q57.5,109.8 57.3,113.6 Q55.5,114.1 53.8,113.6 Q53.5,109.8 53.7,106.0 Z', ARM) +
    '<path d="M53.9,113.4 Q55.5,113.9 57.2,113.4" stroke="' + SILVER + '" stroke-width=".55" fill="none" opacity=".85"/>' +
    // КРУГ 80: ПОНОЖИ И САПОГИ В ЦВЕТАХ elf-warrior — сталь MET #8d887a,
    // ремни LEATH_D, блик MET_L (золото здесь заменено; наколенники и
    // золотая окантовка пластин — нет)
    body2('M42.6,118.5 Q44.2,118.0 45.8,118.5 Q46.0,126 45.8,132.5 Q44.2,133.0 42.7,132.5 Q42.4,126 42.6,118.5 Z', MET) +
    '<path d="M42.7,122.0 Q44.2,121.6 45.7,122.0 M42.7,128.0 Q44.2,127.6 45.7,128.0" stroke="' + LEATH_D + '" stroke-width=".5" fill="none"/>' +
    '<path d="M42.7,118.8 Q44.2,118.3 45.7,118.8" stroke="' + MET_L + '" stroke-width=".5" fill="none" opacity=".8"/>' +
    body2('M54.2,118.5 Q55.8,118.0 57.4,118.5 Q57.6,126 57.4,132.5 Q55.8,133.0 54.3,132.5 Q54.0,126 54.2,118.5 Z', MET) +
    '<path d="M54.3,122.0 Q55.8,121.6 57.3,122.0 M54.3,128.0 Q55.8,127.6 57.3,128.0" stroke="' + LEATH_D + '" stroke-width=".5" fill="none"/>' +
    '<path d="M54.3,118.8 Q55.8,118.3 57.3,118.8" stroke="' + MET_L + '" stroke-width=".5" fill="none" opacity=".8"/>' +
    body2('M40.6,132.6 Q42.6,131.8 44.8,132.6 Q46.0,134.5 44.8,136 L40.6,136 Q40.2,134.3 40.6,132.6 Z', MET) +
    body2('M59.4,132.6 Q57.4,131.8 55.2,132.6 Q54.0,134.5 55.2,136 L59.4,136 Q59.8,134.3 59.4,132.6 Z', MET);
  // КРУГ 79: ХВАТ — фаланги-валики и большой палец левого кулака ПОСЛЕ
  // копья (древко на переднем плане, пальцы поверх него); масса ладони
  // осталась в ARMS за древком — ладонь сзади, пальцы сверху = хват
  const GRIP_L = () =>
    strand('M41.4,77.9 Q39.4,77.5 37.4,78.1', 'rgba(44,39,30,.38)', .5) +
    strand('M41.3,79.5 Q39.3,79.1 37.3,79.7', 'rgba(44,39,30,.38)', .5) +
    strand('M41.2,81.1 Q39.2,80.7 37.4,81.3', 'rgba(44,39,30,.38)', .5) +
    strand('M41.5,77.0 Q39.5,76.6 37.5,77.2', SKIN, 1.3) +
    strand('M41.4,78.7 Q39.4,78.3 37.4,78.9', SKIN, 1.3) +
    strand('M41.3,80.3 Q39.3,79.9 37.5,80.5', SKIN, 1.2) +
    strand('M41.7,78.6 Q40.0,80.0 38.2,79.4', SKIN, 1.3) +
    strand('M41.6,79.6 Q40.0,80.9 38.4,80.2', 'rgba(44,39,30,.35)', .5) +
    strand('M38.1,76.4 Q37.4,78.4 37.9,80.6', LT2, .5);

  // ── СБОРКА (круг 79): тень → волосы сзади (хвост) → ноги → таз → торс →
  // юбка → [bare ? ГРУДЬ КАНОНА CHEST() : КИРАС+НАПЛЕЧНИКИ] → тассеты →
  // руки (левая кулак, правая открытая) → наручи/наколенники/поножи →
  // голова → КОПЬЁ НА ПЕРЕДНЕМ ПЛАНЕ (древко поверх уха/предплечья, как
  // посох магички) → ХВАТ (пальцы левого кулака поверх древка); ЩИТА НЕТ
  // КРУГ 60: ГОЛОВА + ВОЛОСЫ СЗАДИ опущены ОДНОЙ группой translate(0,1.5)
  const ELF2 = (expr = 'calm', bare = false, band = false) => sh(26) +
    '<g transform="translate(0,1.5)">' + HAIR_BACK() + '</g>' +
    LEGS() +
    HIPS() +
    TORSO() +
    SKIRT() +
    (bare ? CHEST(band) : ARMOR_T()) +
    TASSET() +
    ARMS() +
    ARMOR_L() +
    '<g transform="translate(0,1.5)">' + HEAD(expr) + '</g>' +
    SPEAR() +
    GRIP_L();

  // ПОВЯЗКА (круг 81: «прикрой соски узкой горизонтальной нагрудной
  // повязкой; повязка должна заканчиваться не перекрывая руки»): концы
  // 43.8/56.2 ОБРЫВАЮТСЯ у внутренних кромок рук (43.3/56.7 — зазор ~0.5).
  // КРУГ 82 (вердикт: «повязка должна быть уже (раза в 4), и темнее по
  // цвету»): ВЫСОТА В 4 РАЗА УЖЕ — 6.6 → 1.7 юнита (62.6-64.6, по линии
  // точек §8 63.8); ЦВЕТ ТЕМНЕЕ — тёмная кожа LEATH_D #463524 (серебро
  // убрано с повязки; светлый верхний штрих LEATH .45 для читаемости).
  // КРУГ 83: BAND() вызывается ВНУТРИ CHEST(band) — внутри группы dd-chest
  // (один отскок-трансформ на чашу+точки+повязку, «намертво приклеено»)
  const BAND = () =>
    body2('M43.8,62.6 Q50,63.3 56.2,62.6 Q56.4,63.6 56.2,64.6 Q50,65.3 43.8,64.6 Q43.6,63.6 43.8,62.6 Z', LEATH_D) +
    '<path d="M44.2,62.9 Q50,63.6 55.8,62.9" stroke="' + LEATH + '" stroke-width=".45" fill="none" opacity=".7"/>';

  const ART = {
    'elf-drow': () => ELF2('calm', false),
    'elf-drow-bare': () => ELF2('calm', true),
    'elf-drow-band': () => ELF2('calm', true, true)
  };

  window.SpritesElfDrow = {
    has: k => !!ART[k],
    inner: k => (ART[k] ? ART[k]() : ''),
    keys: Object.keys(ART)
  };
})();
})();

// ===== sprites-drow.js (verbatim module copy, cave of drow elves) =====
(function () {
'use strict';

const SpritesDrow = (function () {
  // ── helper-конструкторы (1:1 из js/sprites.js) ──
  const sh = (rx = 32, cx = 50) =>
    `<ellipse cx="${cx}" cy="136" rx="${rx}" ry="5" fill="url(#ddShadow)"/>`;
  const limb = (d, w = 7, c = '#17110b') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const body2 = (d, f = '#1d150d') => `<path d="${d}" fill="${f}"/>`;
  const rim = (d, o = 0.5) =>
    `<path d="${d}" fill="none" stroke="#9a6a28" stroke-width="1.1" opacity="${o}" stroke-linecap="round"/>`;
  const stitch = (d, c = 'rgba(154,106,40,.45)') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width=".8" stroke-dasharray="2.4 2.2"/>`;
  const rivet = (x, y, c = '#8a6a30') => `<circle cx="${x}" cy="${y}" r=".9" fill="${c}" opacity=".9"/>`;
  const buckle = (x, y, w = 5.4, h = 4.2, c = '#8a6a30') =>
    `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="1" fill="rgba(10,7,4,.6)" stroke="${c}" stroke-width="1"/>`;
  const strand = (d, c = '#0f0a06', w = 1.3) =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  // палитра дроу: тёмная мшистая кожа доспеха (читаемость ≈ зомби), бледная
  // тёплая кожа, серебряные волосы, лазурные глаза, серебряная фурнитура
  const LEATHER = '#28301d', LEATHER_D = '#151b0e', LEATHER_L = '#3d4a2b';
  const SKIN = '#6b6355', SKIN_D = '#4a4335', SKIN_L = '#847b69', SKIN_E = '#57503f';
  const HAIR = '#a9a494', HAIR_L = '#cfcabb', HAIR_M = '#8d887a', HAIR_SH = '#6f6a5c';
  const BOOT = '#211910', BOOT_C = '#2e2315';
  const SKIRT_G = { main: '#28301d', sh: 'rgba(10,7,5,.5)', lt: 'rgba(122,142,88,.2)', slit: '#0d120a' };
  const SKIRT_LILAC = { main: '#3b2b4d', sh: 'rgba(8,5,12,.55)', lt: 'rgba(150,120,195,.22)', slit: '#170f22' };
  // контракты рук: пивоты/тайминги как у гуманоидов игры
  const TL = 'transform-origin:40px 58px;animation-duration:14.9s;animation-delay:-5.6s';
  const TR = 'transform-origin:60px 58px;animation-duration:16.7s;animation-delay:-3.4s';

  const LEGS_W = { rx: 27, sl: 'M39.4,96.6 L47,96.6 L46.2,136 L37.8,136 Z', sc: 'M38.8,96.6 L47.6,96.6 L47.2,102 L39.2,102 Z', ss: 'M38.9,110 L46.5,110', sr: [45.6, 110], se: 'M39.4,96.6 L37.8,136', sr2: 'M53,96.6 L60.6,96.6 L62.2,136 L53.8,136 Z', rc: 'M52.4,96.6 L61.2,96.6 L60.8,102 L52.8,102 Z', rs: 'M53.5,110 L61.1,110', rr: [60.2, 110], re: 'M60.6,96.6 L62.2,136' };
  // LEGS_T итерация 11: стволы сапог ВЫПРЯМЛЕНЫ (параллельные боковые кромки,
  // ровные отвороты и заклёпки — «пропорции ног более ровными и аккуратными»)
  const LEGS_T = { rx: 24, sl: 'M40.4,96.6 L46,96.6 L44.6,136 L39,136 Z', sc: 'M40,96.6 L46.4,96.6 L46.1,101.6 L40.1,101.6 Z', ss: 'M40.6,110 L45.6,110', sr: [45, 110], se: 'M40.4,96.6 L39,136', sr2: 'M54,96.6 L59.6,96.6 L58.2,136 L52.6,136 Z', rc: 'M53.6,96.6 L60,96.6 L59.7,101.6 L53.7,101.6 Z', rs: 'M54.4,110 L59.4,110', rr: [54.6, 110], re: 'M59.6,96.6 L58.2,136' };
  const LEGS_A = { rx: 24, sl: 'M41.2,96.6 L46.8,96.6 L46,110 L45.2,124 L45.4,132.6 L44.8,136 L39.4,136 L39.8,133.4 Q40.2,132.4 41.2,132.2 L41.6,124 L41.4,110 Z', sr: [43.8, 110], se: 'M41.2,96.6 L41.6,110 L41.2,132', sr2: 'M53.2,96.6 L58.8,96.6 L58.6,110 L58.4,124 L58.8,132.2 L60.6,136 L55.2,136 L54.6,132.6 L54.8,124 L54,110 Z', rr: [56.2, 110], re: 'M58.8,96.6 L58.4,110 L58.8,132' };
  const LEGS_B = { rx: 22, sl: 'M41.6,96.6 L46.4,96.6 Q46.9,104 46.1,111.5 Q45.3,119 44.9,126.5 L45.0,132.4 Q45.2,135.2 44.2,136 L39.8,136 L40.1,133.6 Q40.6,132.3 41.6,132.0 L41.9,124.5 Q41.5,112 41.6,96.6 Z', sr: [43.9, 110], se: 'M41.6,96.6 Q41.5,112 41.9,124.5 L41.6,132', sr2: 'M58.4,96.6 L53.6,96.6 Q53.1,104 53.9,111.5 Q54.7,119 55.1,126.5 L55.0,132.4 Q54.8,135.2 55.8,136 L60.2,136 L59.9,133.6 Q59.4,132.3 58.4,132.0 L58.1,124.5 Q58.5,112 58.4,96.6 Z', rr: [56.1, 110], re: 'M58.4,96.6 Q58.5,112 58.1,124.5 L58.4,132' };
  const LEGS = (L, bareTop) => sh(L.rx) +
    body2(L.sl, BOOT) +
    (bareTop ? '' : body2(L.sc, BOOT_C)) +
    (bareTop ? '' : `<path d="${L.ss}" stroke="#0d0906" stroke-width="1.1" fill="none"/>`) +
    rivet(L.sr[0], L.sr[1]) +
    `<path d="${L.se}" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".34"/>` +
    body2(L.sr2, BOOT) +
    (bareTop ? '' : body2(L.rc, BOOT_C)) +
    (bareTop ? '' : `<path d="${L.rs}" stroke="#0d0906" stroke-width="1.1" fill="none"/>`) +
    rivet(L.rr[0], L.rr[1]) +
    rim(L.re, .45);
  const LEGS_SKIRT = (P, L) => LEGS(L) +
    // ── юбка-туника: клин от пояса, средняя панель-разрез, стёжка по подолу
    body2('M41.2,77.4 Q50,81.4 58.8,77.4 L60.4,92 Q55,97.8 50,96.6 Q45,97.8 39.6,92 Z', P.main) +
    body2('M41.4,79.4 Q40,86 39.9,91.6 Q41.6,94.8 44,96 Q40.8,90.4 42.6,80.6 Z', P.sh) +
    body2('M58.6,79.4 Q60,86 60.1,91.4 Q58.4,94.6 56,95.8 Q59.2,90.2 57.4,80.6 Z', P.lt) +
    body2('M46.9,80.4 L53.1,80.4 L52.3,95.4 Q50,96.6 47.7,95.4 Z', 'rgba(10,7,5,.35)') +
    stitch('M47.2,82 L47.9,94.6 M52.8,82 L52.1,94.6', 'rgba(201,196,176,.22)') +
    stitch('M40.6,90.6 Q50,96.4 59.4,90.6', 'rgba(201,196,176,.22)') +
    `<path d="M43.4,88 L42.6,94.6 M56.6,88 L57.4,94.6" stroke="${P.slit}" stroke-width="1" fill="none" opacity=".55"/>`;

  const GEAR_BELT_BAG = (bx, bw, px) =>
    '<rect x="' + bx + '" y="77.4" width="' + bw + '" height="4.4" rx="2" fill="#33240f"/>' +
    buckle(50, 79.6, 5.2, 4) +
    '<rect x="' + px + '" y="82" width="6.6" height="6.2" rx="1.6" fill="#241a10" stroke="#3a2a14" stroke-width=".9"/>' +
    `<path d="M${px},84.4 L${px + 6.6},84.4" stroke="#3a2a14" stroke-width=".9" fill="none"/>`;
  const GEAR_BASE = () =>
    // ── шея (итерация 11, директива «добавь шею»): колонна от челюсти к
    // ключицам, тень слева-снизу и свет справа-сверху, чёткая тень-подбородок;
    // ложится ПОСЛЕ торса и ДО воротника-горгета (горжет обнимает основание)
    // шея (итерация 14, директива: «сделай остальным эльфийкам такую же шею,
    // как у рыцаря»): ЕДИНАЯ узкая шея рыцаря 47.2-53.4 с трапециевидным
    // основанием, слитым с торсом (канон §4)
    body2('M47.2,49.4 L46.6,56.2 Q50,57.6 53.4,56.2 L52.8,49.4 Q50,51.4 47.2,49.4 Z', SKIN) +
    body2('M47.2,49.4 L46.6,56.2 Q48,56.9 49,56.7 Q47.6,54 48,50.4 Z', SKIN_D) +
    body2('M52.8,49.4 L53.4,56.2 Q52,56.9 51,56.7 Q52.4,54 52,50.4 Z', SKIN_L) +
    body2('M47.6,50.6 Q50,52.2 52.4,50.6 Q50,53.2 47.6,50.6 Z', 'rgba(10,7,5,.4)') +
    // ── перевязь: левое плечо → правое бедро (колчан за спиной)
    '<path d="M44,56 L59.5,83" stroke="#33240f" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<path d="M44.4,56.8 L59,82" stroke="rgba(154,106,40,.3)" stroke-width=".8" stroke-dasharray="2.4 2.2" fill="none"/>' +
    // ── воротник-«крылья»: небольшой, но осинный (род лордов дроу)
    // ── горжет-полоса УБРАНА (итерация 12: она разрывала шею и тело на
    // сегменты); крылья-створки воротника по плечам оставлены как были
    body2('M42.8,54.4 L36.8,41 L46.2,50.6 Z', '#161d0f') +
    body2('M43.2,52.4 L38.6,43.4 L45,50.6 Z', '#1f2814') +
    '<path d="M42.8,54.4 L36.8,41" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".3"/>' +
    body2('M57.2,54.4 L63.2,41 L53.8,50.6 Z', '#1a2212') +
    body2('M56.8,52.4 L61.4,43.4 L55,50.6 Z', '#2c3620') +
    rim('M57.2,54.4 L63.2,41', .5) +
    // ── стрелы колчана за спиной: три ствола, оперение двухтоновое (серебро
    // + тень), нули светлые; основания уходят за плечо/волосы
    '<path d="M57.6,50 L59.4,27" stroke="#4a3a20" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
    '<path d="M58.2,36.4 L60.4,36.9 L61.2,26.6 L59,26.1 Z" fill="#a9a494"/>' +
    '<path d="M59.9,26.4 L61.2,26.6 L60.4,36.9 L59.3,36.6 Z" fill="#767161"/>' +
    '<circle cx="59.4" cy="26.4" r=".8" fill="#d8d3c2"/>' +
    '<path d="M60,51 L62.8,25" stroke="#54421f" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
    '<path d="M60.8,34.6 L63,35 L64,24.4 L61.8,24 Z" fill="#b6b1a1"/>' +
    '<path d="M62.7,24.2 L64,24.4 L63,35 L61.9,34.7 Z" fill="#767161"/>' +
    '<circle cx="62.8" cy="24.4" r=".8" fill="#d8d3c2"/>' +
    '<path d="M61.4,50 L65,28.5" stroke="#4a3a20" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
    '<path d="M62.8,36.6 L64.9,36 L66.4,26.6 L64.3,27.2 Z" fill="#a9a494"/>' +
    '<path d="M65.3,26.9 L66.4,26.6 L64.9,36 L63.8,35.7 Z" fill="#767161"/>' +
    '<circle cx="65" cy="27.8" r=".8" fill="#d8d3c2"/>' +
    // ── волосы: затылочные пластины на плечи (левая — в тени, правая — в свете
    // факела) + кромочные пряди
    body2('M42,33 Q38.8,48 40,64 L44.6,61.5 Q42.6,48 44.4,36 Z', HAIR_M) +
    body2('M58,33 Q61.2,48 60,64 L55.4,61.5 Q57.4,48 55.6,36 Z', HAIR) +
    '<path d="M42,33 Q38.8,48 40,64" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".3"/>' +
    '<path d="M58,33 Q61.2,48 60,64" stroke="#d8d3c2" stroke-width="1" fill="none" opacity=".45"/>';

  // ═══ ГОЛОВА (общая): уши, лицо, шапочка, диадема, глаза, пряди, коса, rim ══
  const POST = (sharpChin) => {
    const chin = sharpChin
      ? 'M42.9,38.4 Q42.5,30 50,29.4 Q57.5,30 57.1,38.4 Q56.8,45.4 53.4,48.8 L50,52 L46.6,48.8 Q43.2,45.4 42.9,38.4 Z'
      : 'M42.9,38.4 Q42.5,30 50,29.4 Q57.5,30 57.1,38.4 Q56.8,45.4 53.6,48.9 Q50,51.5 46.4,48.9 Q43.2,45.4 42.9,38.4 Z';
    // ВАЖНО: скобка после return — иначе ASI вставляет точку с запятой после
    // return и билдер вернёт undefined (урок итерации 16)
    return (
    '<g class="dd-ear-l">' +
    body2('M46,32.6 Q39.5,29.2 33.5,26.8 Q40.5,33.6 46.8,41 Z', SKIN_E) +
    '<path d="M44.6,33.6 Q39.5,31 35.5,29" stroke="#3a362e" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '<path d="M46.8,41 Q40.5,33.6 33.5,26.8" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".32"/>' +
    '</g><g class="dd-ear-r">' +
    body2('M54,32.6 Q60.5,29.2 66.5,26.8 Q59.5,33.6 53.2,41 Z', SKIN) +
    '<path d="M55.4,33.6 Q60.5,31 64.5,29" stroke="#4a4335" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    rim('M54,32.6 Q60.5,29.2 66.5,26.8', .42) +
    '</g>' +
    body2(chin, SKIN) +
    body2('M43.2,35 Q42.4,43 45.6,48.8 Q42.8,43.6 43.6,36.6 Z', SKIN_D) +
    body2('M56.4,33.6 Q58,40 56.6,46.8 Q58.4,40.6 57.6,35 Z', SKIN_L) +
    '<ellipse cx="45.8" cy="43.8" rx="1.8" ry="1.2" fill="rgba(132,123,105,.38)" transform="rotate(-14 45.8 43.8)"/>' +
    '<ellipse cx="54.2" cy="43.8" rx="1.8" ry="1.2" fill="rgba(132,123,105,.42)" transform="rotate(14 54.2 43.8)"/>' +
    // ── волосы: шапочка с центральным пробором (левая половина в тени, правая
    // — в свете факела) + блики
    body2('M42.8,34.8 Q43.2,28.8 50,28.4 L50,31.2 Q46.2,31 42.8,34.8 Z', HAIR) +
    body2('M57.2,34.8 Q56.8,28.8 50,28.4 L50,31.2 Q53.8,31 57.2,34.8 Z', HAIR_L) +
    '<path d="M50,28.6 L50,31.4" stroke="#6f6a5c" stroke-width=".8" fill="none"/>' +
    '<path d="M44.6,30.6 Q46.8,29.2 49.2,29.8" stroke="#d8d3c2" stroke-width=".9" fill="none" opacity=".55"/>' +
    '<path d="M55.4,30.6 Q53.2,29.2 50.8,29.8" stroke="#e8e4d4" stroke-width=".9" fill="none" opacity=".5"/>' +
    // ── диадема с лазурным самоцветом (свечение ddGlow)
    '<path d="M43.4,35.4 Q50,33 56.6,35.4" stroke="#c9c4b0" stroke-width="1.1" fill="none" opacity=".9"/>' +
    // самоцвет диадемы: свечение векторными ореолами (без фильтра-размытия)
    '<circle cx="50" cy="34.2" r="2.7" fill="#9fd8f2" opacity=".16"/>' +
    '<circle cx="50" cy="34.2" r="1.8" fill="#9fd8f2" opacity=".3"/>' +
    '<rect x="-1.1" y="-1.1" width="2.2" height="2.2" transform="translate(50,34.2) rotate(45)" fill="#9fd8f2"/>' +
    // ── мягкие тонкие брови; глаза крупнее, мягкий миндаль с ресничной
    // линией сверху и внешним хвостиком; лазурное свечение; более полные губы
    // (арка купидона + нижняя половина) — женственные черты
    strand('M44.8,37.6 Q46.6,36.3 48.2,37.4', '#8d887a', .8) +
    strand('M51.8,37.4 Q53.4,36.3 55.2,37.6', '#8d887a', .8) +
    // ── ГЛАЗА ЧЁТКИЕ И ВЫРАЗИТЕЛЬНЫЕ (итерация 11): свечение БЕЗ размытого
    // фильтра ddGlow — векторные концентрические ореолы + резкая радужка с
    // ярким ядром и бликом + чёткая ресничная кромка; «размытие» убрано
    '<ellipse cx="46.7" cy="39.4" rx="3.2" ry="2.1" fill="#9fd8f2" opacity=".14"/>' +
    '<ellipse cx="53.3" cy="39.4" rx="3.2" ry="2.1" fill="#9fd8f2" opacity=".14"/>' +
    '<ellipse cx="46.7" cy="39.4" rx="2.1" ry="1.4" fill="#9fd8f2" opacity=".3"/>' +
    '<ellipse cx="53.3" cy="39.4" rx="2.1" ry="1.4" fill="#9fd8f2" opacity=".3"/>' +
    '<path d="M44.3,39.3 Q46.6,37.9 48.9,39.1 Q46.6,40.7 44.3,39.3 Z" fill="#1c1a15"/>' +
    '<path d="M51.1,39.1 Q53.4,37.9 55.7,39.3 Q53.4,40.7 51.1,39.3 Z" fill="#1c1a15"/>' +
    '<circle cx="46.7" cy="39.4" r="1.1" fill="#9fd8f2"/>' +
    '<circle cx="53.3" cy="39.4" r="1.1" fill="#9fd8f2"/>' +
    '<circle cx="46.7" cy="39.4" r=".55" fill="#eaf9ff"/>' +
    '<circle cx="53.3" cy="39.4" r=".55" fill="#eaf9ff"/>' +
    '<circle cx="46.3" cy="39" r=".3" fill="#ffffff"/>' +
    '<circle cx="52.9" cy="39" r=".3" fill="#ffffff"/>' +
    '<path d="M44.4,38.9 Q46.6,37.7 48.8,38.8 M51.2,38.8 Q53.4,37.7 55.6,38.9" stroke="#14120e" stroke-width=".9" fill="none"/>' +
    '<path d="M44.3,39.1 L42.9,38.1 M55.7,39.1 L57.1,38.1" stroke="#14120e" stroke-width=".8" fill="none"/>' +
    '<path d="M45.4,40.9 Q46.7,41.5 48,40.9 M52,40.9 Q53.3,41.5 54.6,40.9" stroke="rgba(207,202,187,.35)" stroke-width=".6" fill="none"/>' +
    // ── мягкий нос и более полные губы
    body2('M49.6,41.8 L50.4,41.8 L50,44.4 Z', SKIN_D) +
    '<path d="M49,44.9 Q50,45.6 51,44.9" stroke="#3a362e" stroke-width=".6" fill="none"/>' +
    '<path d="M47.4,47.1 Q48.7,46.4 50,47 Q51.3,46.4 52.6,47.1" stroke="#755250" stroke-width=".9" fill="none"/>' +
    '<path d="M47.7,47.5 Q50,49.5 52.3,47.5" stroke="rgba(122,85,82,.85)" stroke-width="1.2" fill="none"/>' +
    '<path d="M48.6,48.6 Q50,49.4 51.4,48.6" stroke="rgba(150,110,105,.4)" stroke-width=".6" fill="none"/>' +
    // ── пряди у лица (серебристые, две тона)
    strand('M44.8,31.4 Q43.2,37 43.8,43.6', HAIR_M, 1.5) +
    strand('M55.2,31.4 Q56.8,37 56.2,43.6', HAIR, 1.5) +
    strand('M46.8,30.6 Q45.4,35 45.8,40.4', 'rgba(216,211,194,.55)', .9) +
    strand('M53.2,30.6 Q54.6,35 54.2,40.4', 'rgba(232,228,212,.5)', .9) +
    // ── коса на левом плече (визитная карточка Сильваны): пять сегментов-фигур
    // в два тона, складки-штрихи, блики, серебряная стяжка конца
    // коса сдвинута к боку торса (-2.5 по x, итерация 5): форма левой груди
    // остаётся видимой, коса по-прежнему прикрывает грудь у края
    body2('M40.7,46.5 Q43.1,46.2 43.9,48.6 Q43.3,51.2 41.1,51.4 Q39.9,49 40.7,46.5 Z', HAIR) +
    body2('M40.9,50.8 Q43.3,50.6 44.1,53 Q43.5,55.6 41.3,55.8 Q40.1,53.4 40.9,50.8 Z', HAIR_M) +
    body2('M41.1,55.2 Q43.5,55 44.3,57.4 Q43.7,60 41.5,60.2 Q40.3,57.8 41.1,55.2 Z', HAIR) +
    body2('M41.3,59.6 Q43.7,59.4 44.5,61.8 Q43.9,64.4 41.7,64.6 Q40.5,62.2 41.3,59.6 Z', HAIR_M) +
    body2('M41.5,64 Q43.7,63.8 44.3,66.2 Q43.7,69.6 42.3,71 Q40.7,68.6 40.9,66.2 Z', HAIR) +
    '<path d="M41.1,49 Q42.5,49.5 43.5,49 M41.3,53.4 Q42.7,53.9 43.7,53.4 M41.5,57.8 Q42.9,58.3 43.9,57.8 M41.7,62.2 Q43.1,62.7 44.1,62.2" stroke="#6f6a5c" stroke-width=".7" fill="none"/>' +
    '<path d="M42.1,47.4 Q42.9,47 43.5,47.6 M42.3,51.8 Q43.1,51.4 43.7,52 M42.5,56.2 Q43.3,55.8 43.9,56.4 M42.7,60.6 Q43.5,60.2 44.1,60.8" stroke="#d8d3c2" stroke-width=".6" fill="none" opacity=".5"/>' +
    '<rect x="40.7" y="67.4" width="4" height="1.7" rx=".8" fill="#c9c4b0" transform="rotate(-6 42.7 68.2)"/>' +
    // ── читаемость на тёмном: тёплый rim справа + холодная лунная кромка слева
    rim('M56.8,31.8 Q58.4,38 57,45', .4) +
    rim('M58.8,77.4 L60.4,92', .45) +
    '<path d="M41.2,79 Q40,86 39.9,91.6" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".28"/>'
    );
  };

  const POST17 = () =>
    '<g class="dd-ear-l">' +
    body2('M46,32.6 Q39.5,29.2 33.5,26.8 Q40.5,33.6 46.8,41 Z', SKIN_E) +
    '<path d="M44.6,33.6 Q39.5,31 35.5,29" stroke="#3a362e" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '<path d="M46.8,41 Q40.5,33.6 33.5,26.8" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".32"/>' +
    '</g><g class="dd-ear-r">' +
    body2('M54,32.6 Q60.5,29.2 66.5,26.8 Q59.5,33.6 53.2,41 Z', SKIN) +
    '<path d="M55.4,33.6 Q60.5,31 64.5,29" stroke="#4a4335" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    rim('M54,32.6 Q60.5,29.2 66.5,26.8', .42) +
    '</g>' +
    // ── лицо: подбородок-точка (итерация 16); щёчные пластины ТОЩЕ (молодость:
    // без запавших скул)
    body2('M42.9,38.4 Q42.5,30 50,29.4 Q57.5,30 57.1,38.4 Q56.8,45.4 53.4,48.8 L50,52 L46.6,48.8 Q43.2,45.4 42.9,38.4 Z', SKIN) +
    body2('M43.4,36.2 Q42.9,42.4 45.4,48 Q43.4,43.4 43.9,37.6 Z', SKIN_D) +
    body2('M56.4,33.6 Q58,40 56.6,46.8 Q58.4,40.6 57.6,35 Z', SKIN_L) +
    // ── румянец ТЁПЛЫЙ розовый (молодость; серый = «возрастные пятна»)
    '<ellipse cx="45.9" cy="44.2" rx="2" ry="1.3" fill="rgba(146,104,92,.4)" transform="rotate(-14 45.9 44.2)"/>' +
    '<ellipse cx="54.1" cy="44.2" rx="2" ry="1.3" fill="rgba(150,108,96,.42)" transform="rotate(14 54.1 44.2)"/>' +
    // ── шапочка ШИРЕ И ВЫШЕ (объём) с центральным пробором + блики
    body2('M41.4,35.4 Q41.8,28 50,27.4 L50,31.2 Q45.6,31 41.4,35.4 Z', HAIR) +
    body2('M58.6,35.4 Q58.2,28 50,27.4 L50,31.2 Q54.4,31 58.6,35.4 Z', HAIR_L) +
    '<path d="M50,27.6 L50,31.4" stroke="#6f6a5c" stroke-width=".8" fill="none"/>' +
    '<path d="M44,30.2 Q46.6,28.8 49.2,29.4" stroke="#d8d3c2" stroke-width=".9" fill="none" opacity=".55"/>' +
    '<path d="M56,30.2 Q53.4,28.8 50.8,29.4" stroke="#e8e4d4" stroke-width=".9" fill="none" opacity=".5"/>' +
    // ── подложочный ОБЪЁМ за головой (пышность): левая пластина в тени,
    // правая в свете факела, кромочные штрихи
    body2('M41.4,31.6 Q37.2,44 38.4,62 L43.8,59.6 Q41.2,45 43.4,33.6 Z', HAIR_SH) +
    body2('M58.6,31.6 Q62.8,44 61.6,62 L56.2,59.6 Q58.8,45 56.6,33.6 Z', HAIR_M) +
    '<path d="M41.4,31.6 Q37.2,44 38.4,62" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".3"/>' +
    '<path d="M58.6,31.6 Q62.8,44 61.6,62" stroke="#d8d3c2" stroke-width="1" fill="none" opacity=".4"/>' +
    // ── диадема с лазурным самоцветом (свечение векторными ореолами)
    '<path d="M43.4,35.4 Q50,33 56.6,35.4" stroke="#c9c4b0" stroke-width="1.1" fill="none" opacity=".9"/>' +
    '<circle cx="50" cy="34.2" r="2.7" fill="#9fd8f2" opacity=".16"/>' +
    '<circle cx="50" cy="34.2" r="1.8" fill="#9fd8f2" opacity=".3"/>' +
    '<rect x="-1.1" y="-1.1" width="2.2" height="2.2" transform="translate(50,34.2) rotate(45)" fill="#9fd8f2"/>' +
    // ── брови мягкие, чуть толще (молодость)
    strand('M44.8,37.6 Q46.6,36.3 48.2,37.4', '#8d887a', .9) +
    strand('M51.8,37.4 Q53.4,36.3 55.2,37.6', '#8d887a', .9) +
    // ── ГЛАЗА КРУПНЕЕ (молодость): ореолы шире, радужка и ядро крупнее,
    // ресничная кромка и хвостики сохранены
    '<ellipse cx="46.7" cy="39.4" rx="3.5" ry="2.3" fill="#9fd8f2" opacity=".14"/>' +
    '<ellipse cx="53.3" cy="39.4" rx="3.5" ry="2.3" fill="#9fd8f2" opacity=".14"/>' +
    '<ellipse cx="46.7" cy="39.4" rx="2.3" ry="1.5" fill="#9fd8f2" opacity=".3"/>' +
    '<ellipse cx="53.3" cy="39.4" rx="2.3" ry="1.5" fill="#9fd8f2" opacity=".3"/>' +
    '<path d="M44.1,39.3 Q46.6,37.7 49.1,39.1 Q46.6,40.9 44.1,39.3 Z" fill="#1c1a15"/>' +
    '<path d="M50.9,39.1 Q53.4,37.7 55.9,39.1 Q53.4,40.9 50.9,39.3 Z" fill="#1c1a15"/>' +
    '<circle cx="46.7" cy="39.4" r="1.25" fill="#9fd8f2"/>' +
    '<circle cx="53.3" cy="39.4" r="1.25" fill="#9fd8f2"/>' +
    '<circle cx="46.7" cy="39.4" r=".62" fill="#eaf9ff"/>' +
    '<circle cx="53.3" cy="39.4" r=".62" fill="#eaf9ff"/>' +
    '<circle cx="46.2" cy="38.9" r=".34" fill="#ffffff"/>' +
    '<circle cx="53.4" cy="38.9" r=".34" fill="#ffffff"/>' +
    '<path d="M44.2,38.9 Q46.6,37.6 48.9,38.8 M51.1,38.8 Q53.4,37.6 55.8,38.9" stroke="#14120e" stroke-width=".95" fill="none"/>' +
    '<path d="M44.1,39.1 L42.7,38.1 M55.9,39.1 L57.3,38.1" stroke="#14120e" stroke-width=".8" fill="none"/>' +
    '<path d="M45.4,40.9 Q46.7,41.5 48,40.9 M52,40.9 Q53.3,41.5 54.6,40.9" stroke="rgba(207,202,187,.35)" stroke-width=".6" fill="none"/>' +
    // ── мягкий нос и ГУБЫ С МАССОЙ (полная нижняя половина — молодость)
    body2('M49.6,41.8 L50.4,41.8 L50,44.4 Z', SKIN_D) +
    '<path d="M49,44.9 Q50,45.6 51,44.9" stroke="#3a362e" stroke-width=".6" fill="none"/>' +
    '<path d="M47.4,47.1 Q48.7,46.4 50,47 Q51.3,46.4 52.6,47.1" stroke="#755250" stroke-width=".9" fill="none"/>' +
    body2('M47.6,47.4 Q50,50 52.4,47.4 Q50,48.8 47.6,47.4 Z', 'rgba(122,85,82,.45)') +
    '<path d="M47.7,47.5 Q50,49.5 52.3,47.5" stroke="rgba(122,85,82,.85)" stroke-width="1.2" fill="none"/>' +
    '<path d="M48.6,48.6 Q50,49.4 51.4,48.6" stroke="rgba(150,110,105,.4)" stroke-width=".6" fill="none"/>' +
    // ── пряди у лица чуть толще + СВОБОДНЫЕ ЛОКОНЫ по плечам (пышность)
    strand('M44.8,31.4 Q43.2,37 43.8,43.6', HAIR_M, 1.7) +
    strand('M55.2,31.4 Q56.8,37 56.2,43.6', HAIR, 1.7) +
    strand('M46.8,30.6 Q45.4,35 45.8,40.4', 'rgba(216,211,194,.55)', .9) +
    strand('M53.2,30.6 Q54.6,35 54.2,40.4', 'rgba(232,228,212,.5)', .9) +
    strand('M56.6,31.8 Q59.8,42 58.6,55', HAIR, 1.7) +
    strand('M58,33.4 Q60.8,44 59.8,53.6', HAIR_L, .8) +
    strand('M43.4,31.8 Q40.6,40 41.4,50', HAIR_M, 1.5) +
    // ── коса на левом плече ТОЛЩЕ (сегменты шире, стяжка шире)
    body2('M40.2,46.2 Q43.4,45.9 44.5,48.6 Q43.8,51.6 41,51.8 Q39.4,49 40.2,46.2 Z', HAIR) +
    body2('M40.4,50.6 Q43.6,50.4 44.7,53 Q44,56 41.2,56.2 Q39.6,53.4 40.4,50.6 Z', HAIR_M) +
    body2('M40.6,55 Q43.8,54.8 44.9,57.4 Q44.2,60.4 41.4,60.6 Q39.8,57.8 40.6,55 Z', HAIR) +
    body2('M40.8,59.4 Q44,59.2 45.1,61.8 Q44.4,64.8 41.6,65 Q40,62.2 40.8,59.4 Z', HAIR_M) +
    body2('M41,63.8 Q44,63.6 44.9,66.2 Q44.2,69.8 42.6,71.2 Q40.6,68.6 40.8,66.2 Z', HAIR) +
    '<path d="M40.6,49 Q42.2,49.5 43.4,49 M40.8,53.4 Q42.4,53.9 43.6,53.4 M41,57.8 Q42.6,58.3 43.8,57.8 M41.2,62.2 Q42.8,62.7 44,62.2" stroke="#6f6a5c" stroke-width=".7" fill="none"/>' +
    '<path d="M41.6,47.4 Q42.6,47 43.4,47.6 M41.8,51.8 Q42.8,51.4 43.6,52 M42,56.2 Q43,55.8 43.8,56.4 M42.2,60.6 Q43.2,60.2 44,60.8" stroke="#d8d3c2" stroke-width=".6" fill="none" opacity=".5"/>' +
    '<rect x="40.2" y="67.6" width="4.8" height="1.8" rx=".9" fill="#c9c4b0" transform="rotate(-6 42.6 68.4)"/>' +
    // ── читаемость на тёмном: тёплый rim справа; кромки ГОЛЫХ БЁДР по новому
    // силуэту бёдер (кромки юбки удалены — на голых ногах это были «линии
    // не в цвет»)
    rim('M56.8,31.8 Q58.4,38 57,45', .4) +
    '<path d="M41.2,78 L40.4,96.6" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".28"/>' +
    rim('M58.8,78 L59.6,96.6', .45);

  const HEAD18 = () =>
    // ── уши в группах подёргивания (синхронно, канон §2)
    '<g class="dd-ear-l">' +
    body2('M46.2,32.8 Q39.8,29.4 33.8,27 Q40.6,33.8 47,41.2 Z', SKIN_E) +
    '<path d="M44.8,33.8 Q39.8,31.2 35.8,29.2" stroke="#3a362e" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '<path d="M47,41.2 Q40.6,33.8 33.8,27" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".32"/>' +
    '</g><g class="dd-ear-r">' +
    body2('M53.8,32.8 Q60.2,29.4 66.2,27 Q59.4,33.8 53,41.2 Z', SKIN) +
    '<path d="M55.2,33.8 Q60.2,31.2 64.2,29.2" stroke="#4a4335" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    rim('M53.8,32.8 Q60.2,29.4 66.2,27', .42) +
    '</g>' +
    // ── лицо: подбородок-точка (50,52); тонкие щёчные пластины (молодость);
    // тёплый розовый румянец (не серый)
    body2('M43,38.4 Q42.6,30 50,29.4 Q57.4,30 57,38.4 Q56.7,45.2 53.4,48.8 L50,52 L46.6,48.8 Q43.3,45.2 43,38.4 Z', SKIN) +
    body2('M43.5,36.4 Q43,42.4 45.5,47.8 Q43.5,43.2 44,37.8 Z', SKIN_D) +
    body2('M56.3,34 Q57.9,40 56.5,46.6 Q58.3,40.4 57.5,34.4 Z', SKIN_L) +
    '<ellipse cx="45.9" cy="44.2" rx="2" ry="1.3" fill="rgba(146,104,92,.4)" transform="rotate(-14 45.9 44.2)"/>' +
    '<ellipse cx="54.1" cy="44.2" rx="2" ry="1.3" fill="rgba(150,108,96,.42)" transform="rotate(14 54.1 44.2)"/>' +
    // ── шапочка ШИРЕ И ВЫШЕ (объём) + пробор + блики
    body2('M41.6,35.2 Q42,28 50,27.4 L50,31.2 Q45.8,31 41.6,35.2 Z', HAIR) +
    body2('M58.4,35.2 Q58,28 50,27.4 L50,31.2 Q54.2,31 58.4,35.2 Z', HAIR_L) +
    '<path d="M50,27.6 L50,31.4" stroke="#6f6a5c" stroke-width=".8" fill="none"/>' +
    '<path d="M44.2,30.2 Q46.8,28.8 49.2,29.4" stroke="#d8d3c2" stroke-width=".9" fill="none" opacity=".55"/>' +
    '<path d="M55.8,30.2 Q53.2,28.8 50.8,29.4" stroke="#e8e4d4" stroke-width=".9" fill="none" opacity=".5"/>' +
    // ── диадема с лазурным самоцветом (векторные ореолы, без размытия)
    '<path d="M43.4,35.2 Q50,32.8 56.6,35.2" stroke="#c9c4b0" stroke-width="1.1" fill="none" opacity=".9"/>' +
    '<circle cx="50" cy="34" r="2.7" fill="#9fd8f2" opacity=".16"/>' +
    '<circle cx="50" cy="34" r="1.8" fill="#9fd8f2" opacity=".3"/>' +
    '<rect x="-1.1" y="-1.1" width="2.2" height="2.2" transform="translate(50,34) rotate(45)" fill="#9fd8f2"/>' +
    // ── брови мягкие, чуть толще
    strand('M44.8,37.4 Q46.6,36.1 48.2,37.2', '#8d887a', .9) +
    strand('M51.8,37.2 Q53.4,36.1 55.2,37.4', '#8d887a', .9) +
    // ── ГЛАЗА КРУПНЫЕ: ореолы + резкая радужка + ядро + блик + ресничная кромка
    '<ellipse cx="46.7" cy="39.4" rx="3.5" ry="2.3" fill="#9fd8f2" opacity=".14"/>' +
    '<ellipse cx="53.3" cy="39.4" rx="3.5" ry="2.3" fill="#9fd8f2" opacity=".14"/>' +
    '<ellipse cx="46.7" cy="39.4" rx="2.3" ry="1.5" fill="#9fd8f2" opacity=".3"/>' +
    '<ellipse cx="53.3" cy="39.4" rx="2.3" ry="1.5" fill="#9fd8f2" opacity=".3"/>' +
    '<path d="M44.1,39.3 Q46.6,37.7 49.1,39.1 Q46.6,40.9 44.1,39.3 Z" fill="#1c1a15"/>' +
    '<path d="M50.9,39.1 Q53.4,37.7 55.9,39.1 Q53.4,40.9 50.9,39.3 Z" fill="#1c1a15"/>' +
    '<circle cx="46.7" cy="39.4" r="1.25" fill="#9fd8f2"/>' +
    '<circle cx="53.3" cy="39.4" r="1.25" fill="#9fd8f2"/>' +
    '<circle cx="46.7" cy="39.4" r=".62" fill="#eaf9ff"/>' +
    '<circle cx="53.3" cy="39.4" r=".62" fill="#eaf9ff"/>' +
    '<circle cx="46.2" cy="38.9" r=".34" fill="#ffffff"/>' +
    '<circle cx="53.4" cy="38.9" r=".34" fill="#ffffff"/>' +
    '<path d="M44.2,38.9 Q46.6,37.6 48.9,38.8 M51.1,38.8 Q53.4,37.6 55.8,38.9" stroke="#14120e" stroke-width=".95" fill="none"/>' +
    '<path d="M44.1,39.1 L42.7,38.1 M55.9,39.1 L57.3,38.1" stroke="#14120e" stroke-width=".8" fill="none"/>' +
    // ── короткий нос и ГУБЫ С МАССОЙ (полная нижняя половина)
    body2('M49.6,41.8 L50.4,41.8 L50,44.2 Z', SKIN_D) +
    '<path d="M49,44.7 Q50,45.4 51,44.7" stroke="#3a362e" stroke-width=".6" fill="none"/>' +
    '<path d="M47.4,47 Q48.7,46.3 50,46.9 Q51.3,46.3 52.6,47" stroke="#755250" stroke-width=".9" fill="none"/>' +
    body2('M47.6,47.3 Q50,49.9 52.4,47.3 Q50,48.7 47.6,47.3 Z', 'rgba(122,85,82,.45)') +
    '<path d="M47.7,47.4 Q50,49.4 52.3,47.4" stroke="rgba(122,85,82,.85)" stroke-width="1.2" fill="none"/>' +
    // ── пряди у лица + свободные локоны по плечам (пышность)
    strand('M44.8,31.2 Q43.2,36.8 43.8,43.4', HAIR_M, 1.7) +
    strand('M55.2,31.2 Q56.8,36.8 56.2,43.4', HAIR, 1.7) +
    strand('M46.8,30.4 Q45.4,34.8 45.8,40.2', 'rgba(216,211,194,.55)', .9) +
    strand('M53.2,30.4 Q54.6,34.8 54.2,40.2', 'rgba(232,228,212,.5)', .9) +
    strand('M56.6,31.6 Q59.8,42 58.6,55', HAIR, 1.7) +
    strand('M58,33.2 Q60.8,44 59.8,53.6', HAIR_L, .8) +
    strand('M43.4,31.6 Q40.6,40 41.4,50', HAIR_M, 1.5) +
    // ── коса на левом плече: толстые сегменты + складки + стяжка
    body2('M40.2,46.2 Q43.4,45.9 44.5,48.6 Q43.8,51.6 41,51.8 Q39.4,49 40.2,46.2 Z', HAIR) +
    body2('M40.4,50.6 Q43.6,50.4 44.7,53 Q44,56 41.2,56.2 Q39.6,53.4 40.4,50.6 Z', HAIR_M) +
    body2('M40.6,55 Q43.8,54.8 44.9,57.4 Q44.2,60.4 41.4,60.6 Q39.8,57.8 40.6,55 Z', HAIR) +
    body2('M40.8,59.4 Q44,59.2 45.1,61.8 Q44.4,64.8 41.6,65 Q40,62.2 40.8,59.4 Z', HAIR_M) +
    body2('M41,63.8 Q44,63.6 44.9,66.2 Q44.2,69.8 42.6,71.2 Q40.6,68.6 40.8,66.2 Z', HAIR) +
    '<path d="M40.6,49 Q42.2,49.5 43.4,49 M40.8,53.4 Q42.4,53.9 43.6,53.4 M41,57.8 Q42.6,58.3 43.8,57.8 M41.2,62.2 Q42.8,62.7 44,62.2" stroke="#6f6a5c" stroke-width=".7" fill="none"/>' +
    '<rect x="40.2" y="67.6" width="4.8" height="1.8" rx=".9" fill="#c9c4b0" transform="rotate(-6 42.6 68.4)"/>' +
    // ── читаемость: тёплый rim справа + холодная кромка слева; кромки голых бёдер
    rim('M56.9,31.6 Q58.5,38 57.1,45', .4) +
    '<path d="M40.4,79 Q40,88 40.7,96.6" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".28"/>' +
    rim('M59.6,79 L59.3,96.6', .45);

  const HEAD20 = () =>
    // ── уши в группах подёргивания (синхронно, канон §2)
    '<g class="dd-ear-l">' +
    body2('M46.2,32.8 Q39.8,29.4 33.8,27 Q40.6,33.8 47,41.2 Z', SKIN_E) +
    '<path d="M44.8,33.8 Q39.8,31.2 35.8,29.2" stroke="#3a362e" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '<path d="M47,41.2 Q40.6,33.8 33.8,27" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".32"/>' +
    '</g><g class="dd-ear-r">' +
    body2('M53.8,32.8 Q60.2,29.4 66.2,27 Q59.4,33.8 53,41.2 Z', SKIN) +
    '<path d="M55.2,33.8 Q60.2,31.2 64.2,29.2" stroke="#4a4335" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    rim('M53.8,32.8 Q60.2,29.4 66.2,27', .42) +
    '</g>' +
    // ── лицо: подбородок-точка (50,52); тонкие щёчные пластины; тёплый румянец
    body2('M43,38.4 Q42.6,30 50,29.4 Q57.4,30 57,38.4 Q56.7,45.2 53.4,48.8 L50,52 L46.6,48.8 Q43.3,45.2 43,38.4 Z', SKIN) +
    body2('M43.5,36.4 Q43,42.4 45.5,47.8 Q43.5,43.2 44,37.8 Z', SKIN_D) +
    body2('M56.3,34 Q57.9,40 56.5,46.6 Q58.3,40.4 57.5,34.4 Z', SKIN_L) +
    '<ellipse cx="45.9" cy="44.2" rx="2" ry="1.3" fill="rgba(146,104,92,.4)" transform="rotate(-14 45.9 44.2)"/>' +
    '<ellipse cx="54.1" cy="44.2" rx="2" ry="1.3" fill="rgba(150,108,96,.42)" transform="rotate(14 54.1 44.2)"/>' +
    // ── ПЫШНАЯ крона: выше (y26.4) и шире (40.6-59.4), волнистый верхний край,
    // пробор, блики + складки-штрихи объёма
    body2('M40.6,35.4 Q40.8,26.8 50,26.4 L50,31.2 Q45.2,31 40.6,35.4 Z', HAIR) +
    body2('M59.4,35.4 Q59.2,26.8 50,26.4 L50,31.2 Q54.8,31 59.4,35.4 Z', HAIR_L) +
    '<path d="M50,26.6 L50,31.4" stroke="#6f6a5c" stroke-width=".8" fill="none"/>' +
    '<path d="M43.4,29.6 Q46.4,27.9 49.2,28.7" stroke="#d8d3c2" stroke-width=".9" fill="none" opacity=".55"/>' +
    '<path d="M56.6,29.6 Q53.6,27.9 50.8,28.7" stroke="#e8e4d4" stroke-width=".9" fill="none" opacity=".5"/>' +
    '<path d="M44.6,27.8 Q46.6,26.7 48.6,27.4 M51.4,27.4 Q53.4,26.7 55.4,27.8" stroke="#8d887a" stroke-width=".7" fill="none" opacity=".6"/>' +
    // ── диадема с лазурным самоцветом (векторные ореолы, без размытия)
    '<path d="M43.4,35.2 Q50,32.8 56.6,35.2" stroke="#c9c4b0" stroke-width="1.1" fill="none" opacity=".9"/>' +
    '<circle cx="50" cy="34" r="2.7" fill="#9fd8f2" opacity=".16"/>' +
    '<circle cx="50" cy="34" r="1.8" fill="#9fd8f2" opacity=".3"/>' +
    '<rect x="-1.1" y="-1.1" width="2.2" height="2.2" transform="translate(50,34) rotate(45)" fill="#9fd8f2"/>' +
    // ── брови мягкие, чуть толще
    strand('M44.8,37.4 Q46.6,36.1 48.2,37.2', '#8d887a', .9) +
    strand('M51.8,37.2 Q53.4,36.1 55.2,37.4', '#8d887a', .9) +
    // ── ГЛАЗА КРУПНЫЕ: ореолы + резкая радужка + ядро + блик + ресничная кромка
    '<ellipse cx="46.7" cy="39.4" rx="3.5" ry="2.3" fill="#9fd8f2" opacity=".14"/>' +
    '<ellipse cx="53.3" cy="39.4" rx="3.5" ry="2.3" fill="#9fd8f2" opacity=".14"/>' +
    '<ellipse cx="46.7" cy="39.4" rx="2.3" ry="1.5" fill="#9fd8f2" opacity=".3"/>' +
    '<ellipse cx="53.3" cy="39.4" rx="2.3" ry="1.5" fill="#9fd8f2" opacity=".3"/>' +
    '<path d="M44.1,39.3 Q46.6,37.7 49.1,39.1 Q46.6,40.9 44.1,39.3 Z" fill="#1c1a15"/>' +
    '<path d="M50.9,39.1 Q53.4,37.7 55.9,39.1 Q53.4,40.9 50.9,39.3 Z" fill="#1c1a15"/>' +
    '<circle cx="46.7" cy="39.4" r="1.25" fill="#9fd8f2"/>' +
    '<circle cx="53.3" cy="39.4" r="1.25" fill="#9fd8f2"/>' +
    '<circle cx="46.7" cy="39.4" r=".62" fill="#eaf9ff"/>' +
    '<circle cx="53.3" cy="39.4" r=".62" fill="#eaf9ff"/>' +
    '<circle cx="46.2" cy="38.9" r=".34" fill="#ffffff"/>' +
    '<circle cx="53.4" cy="38.9" r=".34" fill="#ffffff"/>' +
    '<path d="M44.2,38.9 Q46.6,37.6 48.9,38.8 M51.1,38.8 Q53.4,37.6 55.8,38.9" stroke="#14120e" stroke-width=".95" fill="none"/>' +
    '<path d="M44.1,39.1 L42.7,38.1 M55.9,39.1 L57.3,38.1" stroke="#14120e" stroke-width=".8" fill="none"/>' +
    // ── короткий нос и ГУБЫ С МАССОЙ (полная нижняя половина)
    body2('M49.6,41.8 L50.4,41.8 L50,44.2 Z', SKIN_D) +
    '<path d="M49,44.7 Q50,45.4 51,44.7" stroke="#3a362e" stroke-width=".6" fill="none"/>' +
    '<path d="M47.4,47 Q48.7,46.3 50,46.9 Q51.3,46.3 52.6,47" stroke="#755250" stroke-width=".9" fill="none"/>' +
    body2('M47.6,47.3 Q50,49.9 52.4,47.3 Q50,48.7 47.6,47.3 Z', 'rgba(122,85,82,.45)') +
    '<path d="M47.7,47.4 Q50,49.4 52.3,47.4" stroke="rgba(122,85,82,.85)" stroke-width="1.2" fill="none"/>' +
    // ── пряди у лица + ВОЛНИСТЫЕ локон-каскады по плечам с подворотами-завитками
    strand('M44.8,31.2 Q43.2,36.8 43.8,43.4', HAIR_M, 1.7) +
    strand('M55.2,31.2 Q56.8,36.8 56.2,43.4', HAIR, 1.7) +
    strand('M46.8,30.4 Q45.4,34.8 45.8,40.2', 'rgba(216,211,194,.55)', .9) +
    strand('M53.2,30.4 Q54.6,34.8 54.2,40.2', 'rgba(232,228,212,.5)', .9) +
    strand('M56.8,31.4 Q60.6,39 59,47 Q57.8,53.5 60,59.5', HAIR, 1.8) +
    strand('M60,59.5 Q61.2,62 59.6,63.6', HAIR, 1.2) +
    strand('M58.2,33 Q61.4,42 60,50 Q59,55 60.8,58.4', HAIR_L, .8) +
    strand('M43.2,31.4 Q39.6,39 41.2,47 Q42.4,52.5 40.4,57.5', HAIR_M, 1.6) +
    strand('M40.4,57.5 Q39.2,60 40.6,61.8', HAIR_M, 1.1) +
    // ── коса на левом плече: толстые сегменты + складки + стяжка (сохранена)
    body2('M40.2,46.2 Q43.4,45.9 44.5,48.6 Q43.8,51.6 41,51.8 Q39.4,49 40.2,46.2 Z', HAIR) +
    body2('M40.4,50.6 Q43.6,50.4 44.7,53 Q44,56 41.2,56.2 Q39.6,53.4 40.4,50.6 Z', HAIR_M) +
    body2('M40.6,55 Q43.8,54.8 44.9,57.4 Q44.2,60.4 41.4,60.6 Q39.8,57.8 40.6,55 Z', HAIR) +
    body2('M40.8,59.4 Q44,59.2 45.1,61.8 Q44.4,64.8 41.6,65 Q40,62.2 40.8,59.4 Z', HAIR_M) +
    body2('M41,63.8 Q44,63.6 44.9,66.2 Q44.2,69.8 42.6,71.2 Q40.6,68.6 40.8,66.2 Z', HAIR) +
    '<path d="M40.6,49 Q42.2,49.5 43.4,49 M40.8,53.4 Q42.4,53.9 43.6,53.4 M41,57.8 Q42.6,58.3 43.8,57.8 M41.2,62.2 Q42.8,62.7 44,62.2" stroke="#6f6a5c" stroke-width=".7" fill="none"/>' +
    '<rect x="40.2" y="67.6" width="4.8" height="1.8" rx=".9" fill="#c9c4b0" transform="rotate(-6 42.6 68.4)"/>' +
    // ── читаемость: тёплый rim справа + холодная кромка слева; кромки УЗКИХ бёдер
    rim('M56.9,31.6 Q58.5,38 57.1,45', .4) +
    '<path d="M40.8,79 Q40.4,87 41.2,96.6" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".28"/>' +
    rim('M59.2,79 Q59.6,87 58.8,96.6', .45);

  // ═══ ИТЕРАЦИЯ 21 — ГОЛОВА 20 + rim-штрихи бёдер под НОВЫЙ УЗКИЙ силуэт
  // (бёдра уменьшены под размер пояса 42.8-57.2: внешняя кромка 42.8 у линии
  // бёдер → 41.8 к колену). Всё остальное байт-в-байт как в HEAD20.
  const HEAD21 = () =>
    // ── уши в группах подёргивания (синхронно, канон §2)
    '<g class="dd-ear-l">' +
    body2('M46.2,32.8 Q39.8,29.4 33.8,27 Q40.6,33.8 47,41.2 Z', SKIN_E) +
    '<path d="M44.8,33.8 Q39.8,31.2 35.8,29.2" stroke="#3a362e" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '<path d="M47,41.2 Q40.6,33.8 33.8,27" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".32"/>' +
    '</g><g class="dd-ear-r">' +
    body2('M53.8,32.8 Q60.2,29.4 66.2,27 Q59.4,33.8 53,41.2 Z', SKIN) +
    '<path d="M55.2,33.8 Q60.2,31.2 64.2,29.2" stroke="#4a4335" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    rim('M53.8,32.8 Q60.2,29.4 66.2,27', .42) +
    '</g>' +
    // ── лицо: подбородок-точка (50,52); тонкие щёчные пластины; тёплый румянец
    body2('M43,38.4 Q42.6,30 50,29.4 Q57.4,30 57,38.4 Q56.7,45.2 53.4,48.8 L50,52 L46.6,48.8 Q43.3,45.2 43,38.4 Z', SKIN) +
    body2('M43.5,36.4 Q43,42.4 45.5,47.8 Q43.5,43.2 44,37.8 Z', SKIN_D) +
    body2('M56.3,34 Q57.9,40 56.5,46.6 Q58.3,40.4 57.5,34.4 Z', SKIN_L) +
    '<ellipse cx="45.9" cy="44.2" rx="2" ry="1.3" fill="rgba(146,104,92,.4)" transform="rotate(-14 45.9 44.2)"/>' +
    '<ellipse cx="54.1" cy="44.2" rx="2" ry="1.3" fill="rgba(150,108,96,.42)" transform="rotate(14 54.1 44.2)"/>' +
    // ── ПЫШНАЯ крона: выше (y26.4) и шире (40.6-59.4), волнистый верхний край,
    // пробор, блики + складки-штрихи объёма
    body2('M40.6,35.4 Q40.8,26.8 50,26.4 L50,31.2 Q45.2,31 40.6,35.4 Z', HAIR) +
    body2('M59.4,35.4 Q59.2,26.8 50,26.4 L50,31.2 Q54.8,31 59.4,35.4 Z', HAIR_L) +
    '<path d="M50,26.6 L50,31.4" stroke="#6f6a5c" stroke-width=".8" fill="none"/>' +
    '<path d="M43.4,29.6 Q46.4,27.9 49.2,28.7" stroke="#d8d3c2" stroke-width=".9" fill="none" opacity=".55"/>' +
    '<path d="M56.6,29.6 Q53.6,27.9 50.8,28.7" stroke="#e8e4d4" stroke-width=".9" fill="none" opacity=".5"/>' +
    '<path d="M44.6,27.8 Q46.6,26.7 48.6,27.4 M51.4,27.4 Q53.4,26.7 55.4,27.8" stroke="#8d887a" stroke-width=".7" fill="none" opacity=".6"/>' +
    // ── диадема с лазурным самоцветом (векторные ореолы, без размытия)
    '<path d="M43.4,35.2 Q50,32.8 56.6,35.2" stroke="#c9c4b0" stroke-width="1.1" fill="none" opacity=".9"/>' +
    '<circle cx="50" cy="34" r="2.7" fill="#9fd8f2" opacity=".16"/>' +
    '<circle cx="50" cy="34" r="1.8" fill="#9fd8f2" opacity=".3"/>' +
    '<rect x="-1.1" y="-1.1" width="2.2" height="2.2" transform="translate(50,34) rotate(45)" fill="#9fd8f2"/>' +
    // ── брови мягкие, чуть толще
    strand('M44.8,37.4 Q46.6,36.1 48.2,37.2', '#8d887a', .9) +
    strand('M51.8,37.2 Q53.4,36.1 55.2,37.4', '#8d887a', .9) +
    // ── ГЛАЗА КРУПНЫЕ: ореолы + резкая радужка + ядро + блик + ресничная кромка
    '<ellipse cx="46.7" cy="39.4" rx="3.5" ry="2.3" fill="#9fd8f2" opacity=".14"/>' +
    '<ellipse cx="53.3" cy="39.4" rx="3.5" ry="2.3" fill="#9fd8f2" opacity=".14"/>' +
    '<ellipse cx="46.7" cy="39.4" rx="2.3" ry="1.5" fill="#9fd8f2" opacity=".3"/>' +
    '<ellipse cx="53.3" cy="39.4" rx="2.3" ry="1.5" fill="#9fd8f2" opacity=".3"/>' +
    '<path d="M44.1,39.3 Q46.6,37.7 49.1,39.1 Q46.6,40.9 44.1,39.3 Z" fill="#1c1a15"/>' +
    '<path d="M50.9,39.1 Q53.4,37.7 55.9,39.1 Q53.4,40.9 50.9,39.3 Z" fill="#1c1a15"/>' +
    '<circle cx="46.7" cy="39.4" r="1.25" fill="#9fd8f2"/>' +
    '<circle cx="53.3" cy="39.4" r="1.25" fill="#9fd8f2"/>' +
    '<circle cx="46.7" cy="39.4" r=".62" fill="#eaf9ff"/>' +
    '<circle cx="53.3" cy="39.4" r=".62" fill="#eaf9ff"/>' +
    '<circle cx="46.2" cy="38.9" r=".34" fill="#ffffff"/>' +
    '<circle cx="53.4" cy="38.9" r=".34" fill="#ffffff"/>' +
    '<path d="M44.2,38.9 Q46.6,37.6 48.9,38.8 M51.1,38.8 Q53.4,37.6 55.8,38.9" stroke="#14120e" stroke-width=".95" fill="none"/>' +
    '<path d="M44.1,39.1 L42.7,38.1 M55.9,39.1 L57.3,38.1" stroke="#14120e" stroke-width=".8" fill="none"/>' +
    // ── короткий нос и ГУБЫ С МАССОЙ (полная нижняя половина)
    body2('M49.6,41.8 L50.4,41.8 L50,44.2 Z', SKIN_D) +
    '<path d="M49,44.7 Q50,45.4 51,44.7" stroke="#3a362e" stroke-width=".6" fill="none"/>' +
    '<path d="M47.4,47 Q48.7,46.3 50,46.9 Q51.3,46.3 52.6,47" stroke="#755250" stroke-width=".9" fill="none"/>' +
    body2('M47.6,47.3 Q50,49.9 52.4,47.3 Q50,48.7 47.6,47.3 Z', 'rgba(122,85,82,.45)') +
    '<path d="M47.7,47.4 Q50,49.4 52.3,47.4" stroke="rgba(122,85,82,.85)" stroke-width="1.2" fill="none"/>' +
    // ── пряди у лица + ВОЛНИСТЫЕ локон-каскады по плечам с подворотами-завитками
    strand('M44.8,31.2 Q43.2,36.8 43.8,43.4', HAIR_M, 1.7) +
    strand('M55.2,31.2 Q56.8,36.8 56.2,43.4', HAIR, 1.7) +
    strand('M46.8,30.4 Q45.4,34.8 45.8,40.2', 'rgba(216,211,194,.55)', .9) +
    strand('M53.2,30.4 Q54.6,34.8 54.2,40.2', 'rgba(232,228,212,.5)', .9) +
    strand('M56.8,31.4 Q60.6,39 59,47 Q57.8,53.5 60,59.5', HAIR, 1.8) +
    strand('M60,59.5 Q61.2,62 59.6,63.6', HAIR, 1.2) +
    strand('M58.2,33 Q61.4,42 60,50 Q59,55 60.8,58.4', HAIR_L, .8) +
    strand('M43.2,31.4 Q39.6,39 41.2,47 Q42.4,52.5 40.4,57.5', HAIR_M, 1.6) +
    strand('M40.4,57.5 Q39.2,60 40.6,61.8', HAIR_M, 1.1) +
    // ── коса на левом плече: толстые сегменты + складки + стяжка (сохранена)
    body2('M40.2,46.2 Q43.4,45.9 44.5,48.6 Q43.8,51.6 41,51.8 Q39.4,49 40.2,46.2 Z', HAIR) +
    body2('M40.4,50.6 Q43.6,50.4 44.7,53 Q44,56 41.2,56.2 Q39.6,53.4 40.4,50.6 Z', HAIR_M) +
    body2('M40.6,55 Q43.8,54.8 44.9,57.4 Q44.2,60.4 41.4,60.6 Q39.8,57.8 40.6,55 Z', HAIR) +
    body2('M40.8,59.4 Q44,59.2 45.1,61.8 Q44.4,64.8 41.6,65 Q40,62.2 40.8,59.4 Z', HAIR_M) +
    body2('M41,63.8 Q44,63.6 44.9,66.2 Q44.2,69.8 42.6,71.2 Q40.6,68.6 40.8,66.2 Z', HAIR) +
    '<path d="M40.6,49 Q42.2,49.5 43.4,49 M40.8,53.4 Q42.4,53.9 43.6,53.4 M41,57.8 Q42.6,58.3 43.8,57.8 M41.2,62.2 Q42.8,62.7 44,62.2" stroke="#6f6a5c" stroke-width=".7" fill="none"/>' +
    '<rect x="40.2" y="67.6" width="4.8" height="1.8" rx=".9" fill="#c9c4b0" transform="rotate(-6 42.6 68.4)"/>' +
    // ── читаемость: тёплый rim справа + холодная кромка слева; кромки УЗКИХ бёдер
    // (итерация 21: бёдра под размер пояса 42.8-57.2)
    rim('M56.9,31.6 Q58.5,38 57.1,45', .4) +
    '<path d="M42.8,79 Q42.2,87 41.8,96.6" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".28"/>' +
    rim('M57.2,79 Q57.8,87 58.2,96.6', .45);

  const CASC24 = (short) =>
    (short ?
    body2('M43,29 Q37.5,36 38,45 Q37.2,53 39.5,60 Q38.8,63 41.5,64.5 L46.5,61 Q44.5,48 45.5,38 Q46,33 47,30 Z', HAIR_SH) +
    body2('M57,29 Q62.5,36 62,45 Q62.8,53 60.5,60 Q61.2,63 58.5,64.5 L53.5,61 Q55.5,48 54.5,38 Q54,33 53,30 Z', HAIR) +
    '<path d="M43,29 Q37.5,36 38,45 Q37.2,53 39.5,60" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".3"/>' +
    '<path d="M57,29 Q62.5,36 62,45 Q62.8,53 60.5,60" stroke="#d8d3c2" stroke-width="1" fill="none" opacity=".4"/>' +
    '<path d="M40.5,40 Q39.5,48 40.5,55 Q40,58 41.5,62" stroke="rgba(10,7,5,.35)" stroke-width=".8" fill="none"/>' +
    '<path d="M59.5,40 Q60.5,48 59.5,55 Q60,58 58.5,62" stroke="rgba(216,211,194,.4)" stroke-width=".8" fill="none"/>'
    :
    body2('M43,29 Q37.5,36 38,46 Q37,56 39.5,64 Q38.5,70 41,74 L47,70 Q44.5,56 45.5,42 Q46,34 47,30 Z', HAIR_SH) +
    body2('M57,29 Q62.5,36 62,46 Q63,56 60.5,64 Q61.5,70 59,74 L53,70 Q55.5,56 54.5,42 Q54,34 53,30 Z', HAIR) +
    '<path d="M43,29 Q37.5,36 38,46 Q37,56 39.5,64 Q38.5,70 41,74" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".3"/>' +
    '<path d="M57,29 Q62.5,36 62,46 Q63,56 60.5,64 Q61.5,70 59,74" stroke="#d8d3c2" stroke-width="1" fill="none" opacity=".4"/>' +
    '<path d="M40.5,40 Q39.5,50 40.5,60 Q39.8,67 41.8,72" stroke="rgba(10,7,5,.35)" stroke-width=".8" fill="none"/>' +
    '<path d="M59.5,40 Q60.5,50 59.5,60 Q60.2,67 58.2,72" stroke="rgba(216,211,194,.4)" stroke-width=".8" fill="none"/>'
    );

  // КРУГ 93 (директор: «drow опусти прическу чуть ниже, над лбом дырка»):
  // флаг hairLow — ВНУТРЕННЯЯ кромка шапки (линия роста волос) опущена до
  // 30.4-30.8 (была 27.6-29.4 = ВЫШЕ верха лица 29.4 → между кромкой и
  // лбом ФОН = «дырка»); силуэт/apex 25.4 не тронуты, опущена только
  // передняя кромка — нахлёст на лицо ~1 юнит. Сохранённый drow-v24
  // (HEAD24(false)) байт-в-байт без флага
  const HEAD24 = (short, hairLow) =>
    '<g class="dd-ear-l">' +
    body2('M46.2,32.8 Q39.8,29.4 33.8,27 Q40.6,33.8 47,41.2 Z', SKIN_E) +
    '<path d="M44.8,33.8 Q39.8,31.2 35.8,29.2" stroke="#3a362e" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '<path d="M47,41.2 Q40.6,33.8 33.8,27" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".32"/>' +
    '</g><g class="dd-ear-r">' +
    body2('M53.8,32.8 Q60.2,29.4 66.2,27 Q59.4,33.8 53,41.2 Z', SKIN) +
    '<path d="M55.2,33.8 Q60.2,31.2 64.2,29.2" stroke="#4a4335" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    rim('M53.8,32.8 Q60.2,29.4 66.2,27', .42) +
    '</g>' +
    // ── лицо (канон: подбородок-точка, румянец, крупные глаза, губы с массой)
    body2('M43,38.4 Q42.6,30 50,29.4 Q57.4,30 57,38.4 Q56.7,45.2 53.4,48.8 L50,52 L46.6,48.8 Q43.3,45.2 43,38.4 Z', SKIN) +
    body2('M43.5,36.4 Q43,42.4 45.5,47.8 Q43.5,43.2 44,37.8 Z', SKIN_D) +
    body2('M56.3,34 Q57.9,40 56.5,46.6 Q58.3,40.4 57.5,34.4 Z', SKIN_L) +
    '<ellipse cx="45.9" cy="44.2" rx="2" ry="1.3" fill="rgba(146,104,92,.4)" transform="rotate(-14 45.9 44.2)"/>' +
    '<ellipse cx="54.1" cy="44.2" rx="2" ry="1.3" fill="rgba(150,108,96,.42)" transform="rotate(14 54.1 44.2)"/>' +
    // ── ВЕРХ ПО РЕФЕРАНСУ (half-up): ЦЕНТРАЛЬНЫЙ пробор + два мягких свупа
    // от пробора по форме головы (объём скромный, без купола); скрутка-сборка
    // задней части намечена дугой; ЦВЕТ = база HAIR по всей макушке +
    // световой штрих справа и холодная кромка слева (эталон нижней правой
    // части); тонкие пряди у висков
    (hairLow ?
    body2('M50,25.4 Q45,26 41.4,30 Q39.8,33.4 40.2,37 Q42.8,33.6 46.8,30.8 Q48.8,30.6 50,30.4 Z', HAIR) +
    body2('M50,25.4 Q55,26 58.6,30 Q60.2,34.4 59.8,38 Q57.2,33.6 53.2,30.8 Q51.2,30.6 50,30.4 Z', HAIR) +
    '<path d="M50,25.8 L50,30.4" stroke="#6f6a5c" stroke-width=".7" fill="none"/>'
    :
    body2('M50,25.4 Q45,26 41.4,30 Q39.8,33.4 40.2,37 Q42.6,31.6 46.8,29.4 Q48.8,28.4 50,27.6 Z', HAIR) +
    body2('M50,25.4 Q55,26 58.6,30 Q60.2,33.4 59.8,37 Q57.4,31.6 53.2,29.4 Q51.2,28.4 50,27.6 Z', HAIR) +
    '<path d="M50,25.8 L50,30.6" stroke="#6f6a5c" stroke-width=".7" fill="none"/>') +
    '<path d="M45.6,27.4 Q50,24.6 54.4,27.4" stroke="#8d887a" stroke-width=".7" fill="none" opacity=".55"/>' +
    '<path d="M55,26 Q58.6,30 59.8,37" stroke="rgba(216,211,194,.45)" stroke-width=".8" fill="none"/>' +
    '<path d="M45,26 Q41.4,30 40.2,37" stroke="#5a6a72" stroke-width=".7" fill="none" opacity=".3"/>' +
    strand('M45.4,29 Q43.8,32.6 43.6,36.4', HAIR, 1.1) +
    strand('M54.6,29 Q56.2,32.6 56.4,36.4', HAIR, 1.1) +
    // ── диадема с лазурным самоцветом (векторные ореолы, без размытия)
    '<path d="M43.4,35.2 Q50,32.8 56.6,35.2" stroke="#c9c4b0" stroke-width="1.1" fill="none" opacity=".9"/>' +
    '<circle cx="50" cy="34" r="2.7" fill="#9fd8f2" opacity=".16"/>' +
    '<circle cx="50" cy="34" r="1.8" fill="#9fd8f2" opacity=".3"/>' +
    '<rect x="-1.1" y="-1.1" width="2.2" height="2.2" transform="translate(50,34) rotate(45)" fill="#9fd8f2"/>' +
    // ── брови, глаза, нос, губы (канон лица)
    strand('M44.8,37.4 Q46.6,36.1 48.2,37.2', '#8d887a', .9) +
    strand('M51.8,37.2 Q53.4,36.1 55.2,37.4', '#8d887a', .9) +
    '<ellipse cx="46.7" cy="39.4" rx="3.5" ry="2.3" fill="#9fd8f2" opacity=".14"/>' +
    '<ellipse cx="53.3" cy="39.4" rx="3.5" ry="2.3" fill="#9fd8f2" opacity=".14"/>' +
    '<ellipse cx="46.7" cy="39.4" rx="2.3" ry="1.5" fill="#9fd8f2" opacity=".3"/>' +
    '<ellipse cx="53.3" cy="39.4" rx="2.3" ry="1.5" fill="#9fd8f2" opacity=".3"/>' +
    '<path d="M44.1,39.3 Q46.6,37.7 49.1,39.1 Q46.6,40.9 44.1,39.3 Z" fill="#1c1a15"/>' +
    '<path d="M50.9,39.1 Q53.4,37.7 55.9,39.1 Q53.4,40.9 50.9,39.3 Z" fill="#1c1a15"/>' +
    '<circle cx="46.7" cy="39.4" r="1.25" fill="#9fd8f2"/>' +
    '<circle cx="53.3" cy="39.4" r="1.25" fill="#9fd8f2"/>' +
    '<circle cx="46.7" cy="39.4" r=".62" fill="#eaf9ff"/>' +
    '<circle cx="53.3" cy="39.4" r=".62" fill="#eaf9ff"/>' +
    '<circle cx="46.2" cy="38.9" r=".34" fill="#ffffff"/>' +
    '<circle cx="53.4" cy="38.9" r=".34" fill="#ffffff"/>' +
    '<path d="M44.2,38.9 Q46.6,37.6 48.9,38.8 M51.1,38.8 Q53.4,37.6 55.8,38.9" stroke="#14120e" stroke-width=".95" fill="none"/>' +
    '<path d="M44.1,39.1 L42.7,38.1 M55.9,39.1 L57.3,38.1" stroke="#14120e" stroke-width=".8" fill="none"/>' +
    body2('M49.6,41.8 L50.4,41.8 L50,44.2 Z', SKIN_D) +
    '<path d="M49,44.7 Q50,45.4 51,44.7" stroke="#3a362e" stroke-width=".6" fill="none"/>' +
    '<path d="M47.4,47 Q48.7,46.3 50,46.9 Q51.3,46.3 52.6,47" stroke="#755250" stroke-width=".9" fill="none"/>' +
    body2('M47.6,47.3 Q50,49.9 52.4,47.3 Q50,48.7 47.6,47.3 Z', 'rgba(122,85,82,.45)') +
    '<path d="M47.7,47.4 Q50,49.4 52.3,47.4" stroke="rgba(122,85,82,.85)" stroke-width="1.2" fill="none"/>' +
    // ── ПРИЧЁСКИВАЮЩИЕ ПРЯДИ ПО РЕФЕРАНСУ: мягкие S-волны от висков;
    // short=true — ДО ПЛЕЧА (концы y62-65.6 с завитками), short=false —
    // длинная итерация 24 (до груди y74-78); правая отведена на юнит
    // наружу (грудь свободна); левая в тени (HAIR_M-подложка), правая у
    // факела (световой блик)
    (short ?
    strand('M44.8,29.6 Q41.6,36 42.8,43 Q43.8,49 41.6,55 Q40.4,59 41.6,62', HAIR, 2.4) +
    strand('M41.6,62 Q40.4,64.2 41.8,65.6', HAIR, 1.5) +
    strand('M45.6,30.4 Q43.2,36 44.2,43 Q45,49 43.2,55 Q42.4,59 43.4,62', HAIR_M, 1.2) +
    strand('M56.1,29.6 Q59.5,36 58.3,43 Q57.3,49 59.5,55 Q60.7,59 59.5,62', HAIR, 2.4) +
    strand('M59.5,62 Q60.7,64.2 59.3,65.6', HAIR, 1.5) +
    strand('M55.3,30.4 Q57.7,36 56.7,43 Q55.9,49 57.7,55 Q58.5,59 57.3,62', 'rgba(216,211,194,.5)', .9)
    :
    strand('M44.8,29.6 Q41.6,36 42.8,43 Q43.8,49 41.4,55 Q39.6,61 41.6,67 Q42.8,71 41.4,74', HAIR, 2.4) +
    strand('M41.4,74 Q40,76.4 41.6,78', HAIR, 1.5) +
    strand('M45.6,30.4 Q43.2,36 44.2,43 Q45,49 43,55 Q42,61 43.4,66', HAIR_M, 1.2) +
    strand('M56.1,29.6 Q59.5,36 58.3,43 Q57.3,49 59.7,55 Q61.5,61 59.5,67 Q58.3,71 59.7,74', HAIR, 2.4) +
    strand('M59.7,74 Q61.1,76.4 59.5,78', HAIR, 1.5) +
    strand('M55.3,30.4 Q57.7,36 56.7,43 Q55.9,49 57.9,55 Q58.9,61 57.5,66', 'rgba(216,211,194,.5)', .9)
    ) +
    // ── читаемость: тёплый rim справа + холодная кромка слева; кромки бёдер
    rim('M56.9,31.6 Q58.5,38 57.1,45', .4) +
    '<path d="M42.8,79 Q42.2,87 41.8,96.6" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".28"/>' +
    rim('M57.2,79 Q57.8,87 58.2,96.6', .45);

  const V18 = (legsAngle) => LEGS(legsAngle ? LEGS_A : LEGS_T, true) +
    // ── бёдра СКРУГЛЁННЫ (канон дуэлянтки-9): верх-снаружи Q-угол, плавная
    // кромка с расклешением и сужением к колену; тень соударения + шов
    body2('M48.4,73.8 L44.4,73.8 Q40.8,74.9 40.4,79 Q40,88 40.7,96.6 L47.6,96.6 Q48.2,88 48.4,80 Q48.5,76.6 48.4,73.8 Z', SKIN) +
    body2('M40.5,86 Q40.1,94 40.8,96.6 L42,96.6 Q41.4,90 41.6,86.2 Z', SKIN_D) +
    body2('M51.6,73.8 L55.6,73.8 Q59.2,74.9 59.6,79 Q60,88 59.3,96.6 L52.4,96.6 Q51.8,88 51.6,80 Q51.5,76.6 51.6,73.8 Z', SKIN) +
    body2('M59.5,86 Q59.9,94 59.2,96.6 L58,96.6 Q58.6,90 58.4,86.2 Z', SKIN_D) +
    body2('M48.2,86 L51.8,86 L52,96.6 L48,96.6 Z', SKIN_D) +
    '<path d="M50,88 L50,96.2" stroke="rgba(10,7,5,.4)" stroke-width=".8" fill="none"/>' +
    // ── торс: плечи 44/56, талия 55.2/44.8 на пупке; боковые пластины тона
    body2('M44,53.8 Q50,54.8 56,53.8 L58.6,63 Q56.4,68.4 55.4,73 Q55,76 55.4,78 L44.6,78 Q45,76 44.6,73 Q43.6,68.4 41.4,63 Z', SKIN) +
    body2('M44.4,55.6 Q43,63 43.6,71 Q44.2,75.6 45.6,77.6 Q43.6,72 44.4,64 Q44.4,58.6 45.6,56.2 Z', SKIN_D) +
    body2('M55.6,55.6 Q57,63 56.4,71 Q55.8,75.6 54.4,77.6 Q56.4,72 55.6,64 Q55.6,58.6 54.4,56.2 Z', SKIN_L) +
    '<path d="M50,74.6 L50,75.8" stroke="#4a4335" stroke-width=".8" fill="none"/>' +
    // ── грудь §4: верх ГЛАДКИЙ; прорисовка внизу: массы, полукруги, ареолы, шов
    body2('M42.6,57.2 Q46.2,55.8 49.4,57.6 Q50.4,61.4 48.8,65 Q44.8,65.8 42.8,62.8 Q42,59.8 42.6,57.2 Z', 'rgba(74,67,53,.26)') +
    body2('M57.4,57.2 Q53.8,55.8 50.6,57.6 Q49.6,61.4 51.2,65 Q55.2,65.8 57.2,62.8 Q58,59.8 57.4,57.2 Z', 'rgba(132,123,105,.3)') +
    '<path d="M49.8,65 Q48.8,67.8 45.8,67.8 Q43,67.6 42.6,64.6" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    '<path d="M50.2,65 Q51.2,67.8 54.2,67.8 Q57,67.6 57.4,64.6" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    body2('M49.6,58.4 Q50,61.2 49.7,64.4 L50.3,64.4 Q50,61.2 50.4,58.4 Z', 'rgba(10,7,5,.4)') +
    DOTS_CRISP() +
    GEAR_BELT_BAG(42.8, 14.4, 41.6) +
    strap(43.6, 90) + strap(46.8, 93.5) + strap(50, 95) + strap(53.2, 93.5) + strap(56.4, 90) +
    // ── шея ЧИСТАЯ (канон §4: ноль горизонтальных меток; подчелюстного
    // полумесяца нет — это была «складка» итерации 14)
    body2('M47.2,49.4 L46.6,56.2 Q50,57.6 53.4,56.2 L52.8,49.4 Q50,51.4 47.2,49.4 Z', SKIN) +
    body2('M47.2,49.4 L46.6,56.2 Q48,56.9 49,56.7 Q47.6,54 48,50.4 Z', SKIN_D) +
    body2('M52.8,49.4 L53.4,56.2 Q52,56.9 51,56.7 Q52.4,54 52,50.4 Z', SKIN_L) +
    // ── перевязь колчана: левое плечо → правое бедро
    '<path d="M44.6,55.4 L59.2,82.6" stroke="#33240f" stroke-width="2.8" fill="none" stroke-linecap="round"/>' +
    '<path d="M45,56.2 L58.7,81.8" stroke="rgba(154,106,40,.3)" stroke-width=".8" stroke-dasharray="2.4 2.2" fill="none"/>' +
    // ── воротник-«крылья»: компактная новая форма
    body2('M43,54.2 L37.6,42.4 L46.4,50.8 Z', '#161d0f') +
    body2('M43.4,52.4 L39.2,44.4 L45.2,50.8 Z', '#1f2814') +
    '<path d="M43,54.2 L37.6,42.4" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".3"/>' +
    body2('M57,54.2 L62.4,42.4 L53.6,50.8 Z', '#1a2212') +
    body2('M56.6,52.4 L60.8,44.4 L54.8,50.8 Z', '#2c3620') +
    rim('M57,54.2 L62.4,42.4', .5) +
    // ── стрелы колчана за спиной: новая раскладка трёх стволов под разными
    // углами, оперение двухтоновое, нули светлые
    '<path d="M57.8,50.5 L60.2,27.5" stroke="#4a3a20" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
    '<path d="M59,37 L61.2,37.4 L62,27 L59.8,26.6 Z" fill="#a9a494"/>' +
    '<path d="M60.7,26.8 L62,27 L61.2,37.4 L60.1,37.2 Z" fill="#767161"/>' +
    '<circle cx="60.2" cy="27.5" r=".8" fill="#d8d3c2"/>' +
    '<path d="M60.2,51 L63.6,25.6" stroke="#54421f" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
    '<path d="M61.6,35.2 L63.8,35.6 L64.8,25 L62.6,24.6 Z" fill="#b6b1a1"/>' +
    '<path d="M63.5,24.8 L64.8,25 L63.8,35.6 L62.7,35.3 Z" fill="#767161"/>' +
    '<circle cx="63.6" cy="25.6" r=".8" fill="#d8d3c2"/>' +
    '<path d="M61.6,50.5 L65.8,29" stroke="#4a3a20" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
    '<path d="M63.4,37 L65.5,36.4 L67,27 L64.9,27.6 Z" fill="#a9a494"/>' +
    '<path d="M65.9,27.3 L67,27 L65.5,36.4 L64.4,36.1 Z" fill="#767161"/>' +
    '<circle cx="65.8" cy="29" r=".8" fill="#d8d3c2"/>' +
    // ── затылочный объём волос на плечи (пышность): левая в тени, правая в свете
    body2('M41.6,32 Q37.6,45 38.8,63 L44.2,60.4 Q41.6,45.6 43.8,34 Z', HAIR_SH) +
    body2('M58.4,32 Q62.4,45 61.2,63 L55.8,60.4 Q58.4,45.6 56.2,34 Z', HAIR) +
    '<path d="M41.6,32 Q37.6,45 38.8,63" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".3"/>' +
    '<path d="M58.4,32 Q62.4,45 61.2,63" stroke="#d8d3c2" stroke-width="1" fill="none" opacity=".4"/>' +
    HEAD18() +
    V2_ARMS();

  const V20 = () => LEGS(LEGS_B, true) +
    // ── бёдра СКРУГЛЁННЫ И УЖЕ К КОЛЕНУ: плавное сужение, тень соударения + шов
    body2('M48.4,73.8 L44.6,73.8 Q41.2,74.9 40.8,79 Q40.4,87 41.2,96.6 L47.4,96.6 Q48.1,88 48.3,80 Q48.4,76.6 48.4,73.8 Z', SKIN) +
    body2('M40.9,86 Q40.6,94 41.3,96.6 L42.5,96.6 Q41.8,90 42,86.2 Z', SKIN_D) +
    body2('M51.6,73.8 L55.4,73.8 Q58.8,74.9 59.2,79 Q59.6,87 58.8,96.6 L52.6,96.6 Q51.9,88 51.7,80 Q51.6,76.6 51.6,73.8 Z', SKIN) +
    body2('M59.1,86 Q59.4,94 58.7,96.6 L57.5,96.6 Q58.2,90 58,86.2 Z', SKIN_D) +
    body2('M48.2,86 L51.8,86 L52,96.6 L48,96.6 Z', SKIN_D) +
    '<path d="M50,88 L50,96.2" stroke="rgba(10,7,5,.4)" stroke-width=".8" fill="none"/>' +
    // ── торс: плечи 44/56, талия 55.2/44.8 на пупке; боковые пластины тона
    body2('M44,53.8 Q50,54.8 56,53.8 L58.6,63 Q56.4,68.4 55.4,73 Q55,76 55.4,78 L44.6,78 Q45,76 44.6,73 Q43.6,68.4 41.4,63 Z', SKIN) +
    body2('M44.4,55.6 Q43,63 43.6,71 Q44.2,75.6 45.6,77.6 Q43.6,72 44.4,64 Q44.4,58.6 45.6,56.2 Z', SKIN_D) +
    body2('M55.6,55.6 Q57,63 56.4,71 Q55.8,75.6 54.4,77.6 Q56.4,72 55.6,64 Q55.6,58.6 54.4,56.2 Z', SKIN_L) +
    '<path d="M50,74.6 L50,75.8" stroke="#4a4335" stroke-width=".8" fill="none"/>' +
    // ── грудь §4: верх ГЛАДКИЙ; прорисовка внизу: массы, полукруги, ареолы, шов
    body2('M42.6,57.2 Q46.2,55.8 49.4,57.6 Q50.4,61.4 48.8,65 Q44.8,65.8 42.8,62.8 Q42,59.8 42.6,57.2 Z', 'rgba(74,67,53,.26)') +
    body2('M57.4,57.2 Q53.8,55.8 50.6,57.6 Q49.6,61.4 51.2,65 Q55.2,65.8 57.2,62.8 Q58,59.8 57.4,57.2 Z', 'rgba(132,123,105,.3)') +
    '<path d="M49.8,65 Q48.8,67.8 45.8,67.8 Q43,67.6 42.6,64.6" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    '<path d="M50.2,65 Q51.2,67.8 54.2,67.8 Q57,67.6 57.4,64.6" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    body2('M49.6,58.4 Q50,61.2 49.7,64.4 L50.3,64.4 Q50,61.2 50.4,58.4 Z', 'rgba(10,7,5,.4)') +
    DOTS_CRISP() +
    GEAR_BELT_BAG(42.8, 14.4, 41.6) +
    strap(43.6, 90) + strap(46.8, 93.5) + strap(50, 95) + strap(53.2, 93.5) + strap(56.4, 90) +
    // ── шея ЧИСТАЯ (канон §4: ноль горизонтальных меток)
    body2('M47.2,49.4 L46.6,56.2 Q50,57.6 53.4,56.2 L52.8,49.4 Q50,51.4 47.2,49.4 Z', SKIN) +
    body2('M47.2,49.4 L46.6,56.2 Q48,56.9 49,56.7 Q47.6,54 48,50.4 Z', SKIN_D) +
    body2('M52.8,49.4 L53.4,56.2 Q52,56.9 51,56.7 Q52.4,54 52,50.4 Z', SKIN_L) +
    // ── перевязь колчана: левое плечо → правое бедро
    '<path d="M44.6,55.4 L59.2,82.6" stroke="#33240f" stroke-width="2.8" fill="none" stroke-linecap="round"/>' +
    '<path d="M45,56.2 L58.7,81.8" stroke="rgba(154,106,40,.3)" stroke-width=".8" stroke-dasharray="2.4 2.2" fill="none"/>' +
    // ── воротник-«крылья»: компактная новая форма
    body2('M43,54.2 L37.6,42.4 L46.4,50.8 Z', '#161d0f') +
    body2('M43.4,52.4 L39.2,44.4 L45.2,50.8 Z', '#1f2814') +
    '<path d="M43,54.2 L37.6,42.4" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".3"/>' +
    body2('M57,54.2 L62.4,42.4 L53.6,50.8 Z', '#1a2212') +
    body2('M56.6,52.4 L60.8,44.4 L54.8,50.8 Z', '#2c3620') +
    rim('M57,54.2 L62.4,42.4', .5) +
    // ── стрелы колчана за спиной: три ствола, оперение двухтоновое, нули светлые
    '<path d="M57.8,50.5 L60.2,27.5" stroke="#4a3a20" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
    '<path d="M59,37 L61.2,37.4 L62,27 L59.8,26.6 Z" fill="#a9a494"/>' +
    '<path d="M60.7,26.8 L62,27 L61.2,37.4 L60.1,37.2 Z" fill="#767161"/>' +
    '<circle cx="60.2" cy="27.5" r=".8" fill="#d8d3c2"/>' +
    '<path d="M60.2,51 L63.6,25.6" stroke="#54421f" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
    '<path d="M61.6,35.2 L63.8,35.6 L64.8,25 L62.6,24.6 Z" fill="#b6b1a1"/>' +
    '<path d="M63.5,24.8 L64.8,25 L63.8,35.6 L62.7,35.3 Z" fill="#767161"/>' +
    '<circle cx="63.6" cy="25.6" r=".8" fill="#d8d3c2"/>' +
    '<path d="M61.6,50.5 L65.8,29" stroke="#4a3a20" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
    '<path d="M63.4,37 L65.5,36.4 L67,27 L64.9,27.6 Z" fill="#a9a494"/>' +
    '<path d="M65.9,27.3 L67,27 L65.5,36.4 L64.4,36.1 Z" fill="#767161"/>' +
    '<circle cx="65.8" cy="29" r=".8" fill="#d8d3c2"/>' +
    // ── ПЫШНЫЙ затылочный каскад: широкие волнистые пластины до середины
    // спины (левая в тени, правая в свете факела), два волновых изгиба + складки
    body2('M41.8,31.6 Q36.4,43 37.6,55 Q36.6,62 39.4,67.6 L44.8,64.2 Q41.6,50 44,33.6 Z', HAIR_SH) +
    body2('M58.2,31.6 Q63.6,43 62.4,55 Q63.4,62 60.6,67.6 L55.2,64.2 Q58.4,50 56,33.6 Z', HAIR) +
    '<path d="M41.8,31.6 Q36.4,43 37.6,55 Q36.6,62 39.4,67.6" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".3"/>' +
    '<path d="M58.2,31.6 Q63.6,43 62.4,55 Q63.4,62 60.6,67.6" stroke="#d8d3c2" stroke-width="1" fill="none" opacity=".4"/>' +
    '<path d="M40.4,40 Q39,48 40,56 Q39.2,61 40.8,65.4" stroke="rgba(10,7,5,.35)" stroke-width=".8" fill="none"/>' +
    '<path d="M59.6,40 Q61,48 60,56 Q60.8,61 59.2,65.4" stroke="rgba(216,211,194,.4)" stroke-width=".8" fill="none"/>' +
    HEAD20() +
    V2_ARMS();

  const DOTS_CRISP = () =>
    '<circle cx="46" cy="66.2" r=".85" fill="#3f3f46"/>' +
    '<circle cx="54" cy="66.2" r=".85" fill="#3f3f46"/>';

  // КРУГ 91 (директор: «drow elf-knight elf-duelist прикрой соски тонкой
  // темной повязкой как у elf-mage»): ТОНКАЯ ТЁМНАЯ ПОВЯЗКА — под-грудная
  // лента по образцу бант-ремешка mage (та же геометрия, приподнята на 0.4,
  // чтобы перекрывать точки cy66.2), ВНУТРИ dd-chest после точек (прыгает
  // вместе с грудью, правило круга 83/88); флаг band — у сохранённых ключей
  // V21 повязки НЕТ (байт-в-байт)
  // ВЕРХ ленты приподнят до 63.6/66.4 (зум круга 91: на x46/54 старая Q-дуга
  // сажила НИЖЕ верха точек cy66.2 и кончики точек выглядывали из-под ленты)
  // КРУГ 92 (директор: «сделай повязку тоньше, ровно такой ширины, чтобы
  // прикрывались соски, но не больше»): ЛЕНТА УЖЕНА до ~2 юнитов: верх
  // 64.45/66.45, низ 66.6/68.2 — покрытие точки cy66.2 r.85 (65.35-67.05)
  // с полем ~0.15-0.2 по краям, без лишней ткани (было ~5 юнитов)
  const BAND_DROW = () =>
    body2('M42.6,64.45 Q50,66.45 57.4,64.45 L57.6,66.6 Q50,68.2 42.4,66.6 Z', LEATHER_D) +
    '<path d="M42.6,64.95 Q50,66.95 57.4,64.95" stroke="rgba(207,202,187,.45)" stroke-width=".5" fill="none"/>';

  const CHEST_DROW = (big, band) => '<g class="dd-chest">' +
    (big ?
    body2('M42.2,56.8 Q46.4,55.2 49.6,57.4 Q50.8,62.2 49.2,66.2 Q44.6,67.2 42.4,63.6 Q41.6,59.8 42.2,56.8 Z', 'rgba(74,67,53,.26)') +
    body2('M57.8,56.8 Q53.6,55.2 50.4,57.4 Q49.2,62.2 50.8,66.2 Q55.4,67.2 57.6,63.6 Q58.4,59.8 57.8,56.8 Z', 'rgba(132,123,105,.3)') +
    '<path d="M49.9,66.2 Q48.8,69.2 45.6,69.2 Q42.8,69 42.4,65.8" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    '<path d="M50.1,66.2 Q51.2,69.2 54.4,69.2 Q57.2,69 57.6,65.8" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    body2('M49.6,58.4 Q50,61.6 49.7,65.6 L50.3,65.6 Q50,61.6 50.4,58.4 Z', 'rgba(10,7,5,.4)') +
    DOTS_CRISP() + (band ? BAND_DROW() : '')
    :
    body2('M42.6,57.2 Q46.2,55.8 49.4,57.6 Q50.4,61.4 48.8,65 Q44.8,65.8 42.8,62.8 Q42,59.8 42.6,57.2 Z', 'rgba(74,67,53,.26)') +
    body2('M57.4,57.2 Q53.8,55.8 50.6,57.6 Q49.6,61.4 51.2,65 Q55.2,65.8 57.2,62.8 Q58,59.8 57.4,57.2 Z', 'rgba(132,123,105,.3)') +
    '<path d="M49.8,65 Q48.8,67.8 45.8,67.8 Q43,67.6 42.6,64.6" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    '<path d="M50.2,65 Q51.2,67.8 54.2,67.8 Q57,67.6 57.4,64.6" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    body2('M49.6,58.4 Q50,61.2 49.7,64.4 L50.3,64.4 Q50,61.2 50.4,58.4 Z', 'rgba(10,7,5,.4)') +
    DOTS_CRISP() + (band ? BAND_DROW() : '')
    ) +
    '</g>';

  const V21 = (thin, curly, bigChest, shortHair, band, hairLow) => LEGS(LEGS_B, true) +
    // ── бёдра УМЕНЬШЕНЫ ПОД ПОЯС: скруглённый верх, кромки 42.8/57.2 у
    // линии бёдер, плавное сужение к колену; тень соударения + шов
    body2('M48.4,73.8 L44.8,73.8 Q42.6,74.9 42.8,79 Q42.2,87 41.8,96.6 L48.2,96.6 Q48.5,88 48.4,80 Q48.4,76.6 48.4,73.8 Z', SKIN) +
    body2('M42.7,86 Q42.2,94 41.9,96.6 L43.1,96.6 Q42.6,90 42.8,86.2 Z', SKIN_D) +
    body2('M51.6,73.8 L55.2,73.8 Q57.4,74.9 57.2,79 Q57.8,87 58.2,96.6 L51.8,96.6 Q51.5,88 51.6,80 Q51.6,76.6 51.6,73.8 Z', SKIN) +
    body2('M57.3,86 Q57.8,94 58.1,96.6 L56.9,96.6 Q57.4,90 57.2,86.2 Z', SKIN_D) +
    body2('M48.2,86 L51.8,86 L52,96.6 L48,96.6 Z', SKIN_D) +
    '<path d="M50,88 L50,96.2" stroke="rgba(10,7,5,.4)" stroke-width=".8" fill="none"/>' +
    // ── торс: плечи 44/56, талия 55.2/44.8 на пупке; боковые пластины тона
    body2('M44,53.8 Q50,54.8 56,53.8 L58.6,63 Q56.4,68.4 55.4,73 Q55,76 55.4,78 L44.6,78 Q45,76 44.6,73 Q43.6,68.4 41.4,63 Z', SKIN) +
    body2('M44.4,55.6 Q43,63 43.6,71 Q44.2,75.6 45.6,77.6 Q43.6,72 44.4,64 Q44.4,58.6 45.6,56.2 Z', SKIN_D) +
    body2('M55.6,55.6 Q57,63 56.4,71 Q55.8,75.6 54.4,77.6 Q56.4,72 55.6,64 Q55.6,58.6 54.4,56.2 Z', SKIN_L) +
    '<path d="M50,74.6 L50,75.8" stroke="#4a4335" stroke-width=".8" fill="none"/>' +
    // ── грудь §4 в группе dd-chest (анимация отскока): верх ГЛАДКИЙ; массы,
    // полукруги под-грудью, средний шов, ареолы — всё вместе подпрыгивает;
    // размер через CHEST_DROW(bigChest)
    CHEST_DROW(bigChest, band) +
    GEAR_BELT_BAG(42.8, 14.4, 41.6) +
    strap(43.6, 90) + strap(46.8, 93.5) + strap(50, 95) + strap(53.2, 93.5) + strap(56.4, 90) +
    // ── шея ЧИСТАЯ (канон §4: ноль горизонтальных меток)
    body2('M47.2,49.4 L46.6,56.2 Q50,57.6 53.4,56.2 L52.8,49.4 Q50,51.4 47.2,49.4 Z', SKIN) +
    body2('M47.2,49.4 L46.6,56.2 Q48,56.9 49,56.7 Q47.6,54 48,50.4 Z', SKIN_D) +
    body2('M52.8,49.4 L53.4,56.2 Q52,56.9 51,56.7 Q52.4,54 52,50.4 Z', SKIN_L) +
    // ── перевязь колчана: левое плечо → правое бедро
    '<path d="M44.6,55.4 L59.2,82.6" stroke="#33240f" stroke-width="2.8" fill="none" stroke-linecap="round"/>' +
    '<path d="M45,56.2 L58.7,81.8" stroke="rgba(154,106,40,.3)" stroke-width=".8" stroke-dasharray="2.4 2.2" fill="none"/>' +
    // ── воротник-«крылья»: компактная новая форма
    body2('M43,54.2 L37.6,42.4 L46.4,50.8 Z', '#161d0f') +
    body2('M43.4,52.4 L39.2,44.4 L45.2,50.8 Z', '#1f2814') +
    '<path d="M43,54.2 L37.6,42.4" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".3"/>' +
    body2('M57,54.2 L62.4,42.4 L53.6,50.8 Z', '#1a2212') +
    body2('M56.6,52.4 L60.8,44.4 L54.8,50.8 Z', '#2c3620') +
    rim('M57,54.2 L62.4,42.4', .5) +
    // ── стрелы колчана за спиной: три ствола, оперение двухтоновое, нули светлые
    '<path d="M57.8,50.5 L60.2,27.5" stroke="#4a3a20" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
    '<path d="M59,37 L61.2,37.4 L62,27 L59.8,26.6 Z" fill="#a9a494"/>' +
    '<path d="M60.7,26.8 L62,27 L61.2,37.4 L60.1,37.2 Z" fill="#767161"/>' +
    '<circle cx="60.2" cy="27.5" r=".8" fill="#d8d3c2"/>' +
    '<path d="M60.2,51 L63.6,25.6" stroke="#54421f" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
    '<path d="M61.6,35.2 L63.8,35.6 L64.8,25 L62.6,24.6 Z" fill="#b6b1a1"/>' +
    '<path d="M63.5,24.8 L64.8,25 L63.8,35.6 L62.7,35.3 Z" fill="#767161"/>' +
    '<circle cx="63.6" cy="25.6" r=".8" fill="#d8d3c2"/>' +
    '<path d="M61.6,50.5 L65.8,29" stroke="#4a3a20" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
    '<path d="M63.4,37 L65.5,36.4 L67,27 L64.9,27.6 Z" fill="#a9a494"/>' +
    '<path d="M65.9,27.3 L67,27 L65.5,36.4 L64.4,36.1 Z" fill="#767161"/>' +
    '<circle cx="65.8" cy="29" r=".8" fill="#d8d3c2"/>' +
    // ── причёска: curly=true — НОВАЯ пышная (CASC23+HEAD23, итерация 23);
    // curly=false — прежний каскад + HEAD21 (сохранённые ключи байт-в-байт)
    (curly ? CASC24(shortHair) :
    body2('M41.8,31.6 Q36.4,43 37.6,55 Q36.6,62 39.4,67.6 L44.8,64.2 Q41.6,50 44,33.6 Z', HAIR_SH) +
    body2('M58.2,31.6 Q63.6,43 62.4,55 Q63.4,62 60.6,67.6 L55.2,64.2 Q58.4,50 56,33.6 Z', HAIR) +
    '<path d="M41.8,31.6 Q36.4,43 37.6,55 Q36.6,62 39.4,67.6" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".3"/>' +
    '<path d="M58.2,31.6 Q63.6,43 62.4,55 Q63.4,62 60.6,67.6" stroke="#d8d3c2" stroke-width="1" fill="none" opacity=".4"/>' +
    '<path d="M40.4,40 Q39,48 40,56 Q39.2,61 40.8,65.4" stroke="rgba(10,7,5,.35)" stroke-width=".8" fill="none"/>' +
    '<path d="M59.6,40 Q61,48 60,56 Q60.8,61 59.2,65.4" stroke="rgba(216,211,194,.4)" stroke-width=".8" fill="none"/>' ) +
    (curly ? HEAD24(shortHair, hairLow) : HEAD21()) +
    (thin ? V2_ARMS_THIN() : V2_ARMS());

  const BOW = () =>
    // дуга, рекурсивные концы, тугая; серебряные ромбы-инлеи; тёплый rim по
    // верхней плечевой части дуги, холодная кромка по нижней
    '<path d="M27,22 Q13,63 27,104" fill="none" stroke="#4a3618" stroke-width="2.6" stroke-linecap="round"/>' +
    '<path d="M26,24 Q12.6,63 26,102" fill="none" stroke="#6a5024" stroke-width=".7" stroke-linecap="round" opacity=".5"/>' +
    '<path d="M27,22 Q29.6,18.4 28,14.6" fill="none" stroke="#4a3618" stroke-width="1.9" stroke-linecap="round"/>' +
    '<path d="M27,104 Q29.6,107.6 28,111.4" fill="none" stroke="#4a3618" stroke-width="1.9" stroke-linecap="round"/>' +
    '<path d="M28,14.6 L28,111.4" stroke="#cfc8b0" stroke-width=".6" fill="none" opacity=".75"/>' +
    '<rect x="-1.5" y="-1.5" width="3" height="3" transform="translate(21.8,42.5) rotate(45)" fill="#c9c4b0" opacity=".85"/>' +
    '<rect x="-1.5" y="-1.5" width="3" height="3" transform="translate(21.8,83.5) rotate(45)" fill="#c9c4b0" opacity=".85"/>' +
    rim('M25.9,23.4 Q19.6,37 18.6,51', .4) +
    '<path d="M19.4,72 Q21,88 26.2,101.6" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".3"/>';

  // ═══ ИТЕРАЦИЯ 1 (сохранена): курчатый жилет + рукав с луком на плечевом уровне ═══
  const V1_PRE = () => LEGS_SKIRT(SKIRT_G, LEGS_W) +
    // ── торс: приталенный жилет, тональные пластины, корсажная панель с
    // серебряной шнуровкой-крестами, наплечники (левый — холодный, правый —
    // в свете факела)
    DOTS_CRISP() +
    body2('M41.4,54 Q50,48.6 58.6,54 L59.8,70 Q58,79 50,81 Q42,79 40.2,70 Z', LEATHER) +
    body2('M41.6,56 Q40.2,66 40.8,74 Q42,79 45,80.6 Q41.4,76 41.8,68 Q41.8,60 43.2,56.8 Z', LEATHER_D) +
    body2('M58.4,55.6 Q59.8,66 59.2,74 Q58,79 55,80.6 Q58.6,76 58.2,68 Q58.2,60 56.8,56.6 Z', LEATHER_L) +
    body2('M43.4,50.8 Q50,47.8 56.6,50.8 Q50,49.6 45.6,52.4 Z', '#4d5c37') +
    body2('M46.6,55 L53.4,55 L52.6,79 Q50,80.8 47.4,79 Z', '#1b2213') +
    stitch('M47.6,58.4 L52.4,62.4 M52.4,58.4 L47.6,62.4 M47.6,65 L52.4,69 M52.4,65 L47.6,69 M48,71.4 L52,75 M52,71.4 L48,75', 'rgba(201,196,176,.4)') +
    rivet(47.4, 56.6) + rivet(52.6, 56.6) +
    body2('M39.8,54.6 Q42,50.6 46.6,51.4 L45.8,56.6 Q42.4,55.6 40.2,57.2 Z', '#1a2212') +
    '<path d="M39.8,54.6 Q42,50.6 46.6,51.4" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".28"/>' +
    rivet(43.4, 53.8) +
    body2('M60.2,54.6 Q58,50.6 53.4,51.4 L54.2,56.6 Q57.6,55.6 59.8,57.2 Z', '#28321b') +
    rim('M60.2,54.6 Q58,50.6 53.4,51.4', .45) +
    rivet(56.6, 53.8) +
    GEAR_BELT_BAG(40.4, 19.2, 39.6) + GEAR_BASE();
  const V1_ARMS = () =>
    '<g class="dd-arm-l" style="' + TL + '">' +
    // рукав + манжета-наплечье + шов локтя; тёплый rim по верхней кромке
    limb('M40,58 L31,55 L23,59', 4.6, LEATHER) +
    rim('M40.6,56.4 L31.4,53.6', .45) +
    '<path d="M29.6,53.8 L31.8,56.6" stroke="#151b0e" stroke-width=".9" fill="none"/>' +
    // наруч (брасер) на предплечье
    body2('M24.4,54.4 L30,52.8 L31.6,57 L26,58.8 Z', '#1b2213') +
    '<path d="M24.8,54.2 L30.2,52.8" stroke="#4d5c37" stroke-width=".8" fill="none" opacity=".5"/>' +
    rivet(28.4, 55.6) +
    // лук итерации 1: центр кисти (18.75,68)
    '<path d="M25,18 Q11,59 25,100" fill="none" stroke="#4a3618" stroke-width="2.6" stroke-linecap="round"/>' +
    '<path d="M24,20 Q10.6,59 24,98" fill="none" stroke="#6a5024" stroke-width=".7" stroke-linecap="round" opacity=".5"/>' +
    '<path d="M25,18 Q27.6,14.4 26,10.6" fill="none" stroke="#4a3618" stroke-width="1.9" stroke-linecap="round"/>' +
    '<path d="M25,100 Q27.6,103.6 26,107.4" fill="none" stroke="#4a3618" stroke-width="1.9" stroke-linecap="round"/>' +
    '<path d="M26,10.6 L26,107.4" stroke="#cfc8b0" stroke-width=".6" fill="none" opacity=".75"/>' +
    '<rect x="-1.5" y="-1.5" width="3" height="3" transform="translate(19.8,38.5) rotate(45)" fill="#c9c4b0" opacity=".85"/>' +
    '<rect x="-1.5" y="-1.5" width="3" height="3" transform="translate(19.8,79.5) rotate(45)" fill="#c9c4b0" opacity=".85"/>' +
    rim('M24.4,20 Q16.8,33.6 15.4,48.6', .4) +
    '<path d="M16,68 Q18,84 24.2,97.8" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".3"/>' +
    // обмотка рукояти + кисть поверх (пальцы-штрихи, блик костяшек)
    body2('M15.6,54.6 L20,55 L19.6,63.4 L15.2,63 Z', '#33240f') +
    '<path d="M15.7,57.4 L20,57.8 M15.5,60.4 L19.8,60.8" stroke="#241a10" stroke-width=".8" fill="none"/>' +
    body2('M14.8,56.9 Q18,55.4 20.4,57.7 Q21.2,61.1 18.6,62.9 Q15,62.4 14,59.5 Z', SKIN) +
    body2('M14.4,60 Q16.4,62.4 19,62.6 Q16,63 14.2,61.2 Z', SKIN_D) +
    '<path d="M15.4,58.2 L20,57.6 M15.2,59.8 L20.2,59.3 M15.8,61.4 L19.8,61" stroke="#454138" stroke-width=".7" fill="none" stroke-linecap="round"/>' +
    '<path d="M15.6,57 Q17.6,56.2 19.4,57.2" stroke="rgba(207,202,187,.4)" stroke-width=".7" fill="none"/>' +
    '</g>' +
    '<g class="dd-arm-r" style="' + TR + '">' +
    limb('M60,58 L64.8,68 L65.2,77.6', 4.6, LEATHER) +
    rim('M61.6,59.2 L65.8,68.2', .45) +
    body2('M62.8,71 L68,70.4 L68.4,75.4 L63.2,76 Z', '#1b2213') +
    '<path d="M63.2,70.8 L68,70.4" stroke="#4d5c37" stroke-width=".8" fill="none" opacity=".5"/>' +
    rivet(65.6, 73) +
    // расслабленная кисть у бедра, пальцы свободны
    body2('M62.8,77.6 Q66.2,76.6 68,79.4 Q67.4,83 64.6,83.8 Q62,81.2 62.8,77.6 Z', SKIN) +
    '<path d="M63.8,82.8 L63.2,87 M65.6,83.4 L65.6,87.8 M67.2,82.6 L68.6,86.6" stroke="#57524a" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
    '<path d="M64,83.6 L63.6,86.4 M65.8,84.2 L65.8,87 M67.2,83.4 L68.2,86" stroke="#454138" stroke-width=".6" fill="none" stroke-linecap="round"/>' +
    '</g>';

  // ═══ ИТЕРАЦИЯ 2 (сохранена): открытый наряд + естественная рука с луком ═══
  const V2_PRE = () => LEGS_SKIRT(SKIRT_G, LEGS_W) +
    // ── голый торс: кожа от открытых плеч до пояса; тональные пластины,
    // ключицы, тень под корсажем, пупок
    body2('M42,52.5 Q50,47.5 58,52.5 L58.8,64 Q57.6,72 56.8,78 L43.2,78 Q42.4,72 41.2,64 Z', SKIN) +
    body2('M42.2,54.5 Q41,64 41.6,72 Q42.4,76 44,77.6 Q41.8,72 42.2,64 Q42.2,58 43.4,55 Z', SKIN_D) +
    body2('M57.8,54.5 Q59,64 58.4,72 Q57.6,76 56,77.6 Q58.2,72 57.8,64 Q57.8,58 56.6,55 Z', SKIN_L) +
    '<path d="M45.6,53.6 Q50,55.2 54.4,53.6" stroke="rgba(10,7,5,.3)" stroke-width=".8" fill="none"/>' +
    body2('M43.8,70.6 Q50,73.2 56.2,70.6 Q50,74.8 43.8,70.6 Z', 'rgba(10,7,5,.35)') +
    '<path d="M50,74.2 L50,75.6" stroke="#4a4335" stroke-width=".9" fill="none"/>' +
    // ── корсаж: кожаный нагрудник до подгрудья, серебряная шнуровка-кресты,
    // светлая кромка нижнего среза
    DOTS_CRISP() +
    body2('M43,54 Q50,50.5 57,54 L57.6,64 Q56,70.4 50,71.4 Q44,70.4 42.4,64 Z', LEATHER) +
    body2('M43.2,56 Q42.2,64 42.8,68.6 Q44,70.6 46,71.4 Q43,68 43.4,62 Q43.4,58.6 44.4,56.2 Z', LEATHER_D) +
    body2('M56.8,55.6 Q57.8,64 57.2,68.6 Q56,70.6 54,71.4 Q57,68 56.6,62 Q56.6,58.6 55.6,56.2 Z', LEATHER_L) +
    body2('M46.8,55.4 L53.2,55.4 L52.5,70 Q50,71.4 47.5,70 Z', '#1b2213') +
    stitch('M47.7,58 L52.3,61.6 M52.3,58 L47.7,61.6 M47.7,64 L52.3,67.6 M52.3,64 L47.7,67.6', 'rgba(201,196,176,.4)') +
    rivet(47.5, 56.6) + rivet(52.5, 56.6) +
    stitch('M43.4,69.6 Q50,72.6 56.6,69.6', 'rgba(201,196,176,.3)') +
    // ── перамки-подвязки по открытым плечам (вместо наплечников куртки)
    '<path d="M46.8,55.2 Q45,52 42.8,51.4" stroke="#33240f" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
    '<path d="M53.2,55.2 Q55,52 57.2,51.4" stroke="#33240f" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
    rivet(46.6, 55) + rivet(53.4, 55) +
    GEAR_BELT_BAG(40.4, 19.2, 39.6) + GEAR_BASE();
  const V2_ARMS = () =>
    '<g class="dd-arm-l" style="' + TL + '">' +
    // лук рисуется ПЕРЕД рукой: тетива уходит за предплечье (естественная
    // глубина), кисть перекрывает рукоять
    BOW() +
    // голая рука: тёмная подложка даёт кромку на коже торса; локоть вниз-
    // наружу, кисть вперёд — естественный держательный жест
    limb('M40,58 L33,66 L26,63', 5.4, SKIN_D) +
    limb('M40,58 L33,66 L26,63', 4.4, SKIN) +
    rim('M40.6,56.6 L33.8,64.4', .4) +
    rim('M33.2,64.2 L26.8,61.6', .4) +
    // наруч на предплечье
    body2('M27,61.6 L32.4,60.4 L33.6,64.6 L28.2,66 Z', '#33240f') +
    '<path d="M27.4,61.4 L32.6,60.4" stroke="rgba(154,106,40,.4)" stroke-width=".8" fill="none"/>' +
    rivet(30.6, 63) +
    // обмотка рукояти + кисть поверх (пальцы-штрихи, блик костяшек)
    body2('M18.6,58.6 L23,59 L22.6,67.4 L18.2,67 Z', '#33240f') +
    '<path d="M18.7,61.4 L23,61.8 M18.5,64.4 L22.8,64.8" stroke="#241a10" stroke-width=".8" fill="none"/>' +
    body2('M21,60 Q24.2,58.6 26.6,60.9 Q27.4,64.3 24.8,66.1 Q21.2,65.6 20.2,62.7 Z', SKIN) +
    body2('M20.6,63 Q22.6,65.4 25.2,65.6 Q22.2,66 20.4,64.2 Z', SKIN_D) +
    '<path d="M21.6,61.2 L26.2,60.6 M21.4,62.8 L26.4,62.3 M22,64.4 L26,64" stroke="#4a4335" stroke-width=".7" fill="none" stroke-linecap="round"/>' +
    '<path d="M21.8,60 Q23.8,59.2 25.6,60.2" stroke="rgba(207,202,187,.4)" stroke-width=".7" fill="none"/>' +
    '</g>' +
    '<g class="dd-arm-r" style="' + TR + '">' +
    // голая правая рука опущена у бедра
    limb('M60,58 L64.8,68 L65.2,77.6', 5.4, SKIN_D) +
    limb('M60,58 L64.8,68 L65.2,77.6', 4.4, SKIN) +
    rim('M61.8,59.4 L66,68.4', .45) +
    body2('M62.8,71 L68,70.4 L68.4,75.4 L63.2,76 Z', '#33240f') +
    '<path d="M63.2,70.8 L68,70.4" stroke="rgba(154,106,40,.4)" stroke-width=".8" fill="none"/>' +
    rivet(65.6, 73) +
    // кисть: ладонь-масса + ЧЕТЫРЕ ровных tapered-пальца (тёмная подложка даёт
    // чистую кромку между пальцами, кожа поверх — аккуратный расслабленный жест)
    body2('M62.8,77.6 Q66.2,76.6 68,79.4 Q67.4,83 64.6,83.8 Q62,81.2 62.8,77.6 Z', SKIN) +
    // итерация 12 («пальцы тоньше на 50% каждый»): подложка 2.2→1.1, кожа 1.4→0.7
    '<path d="M63.4,82.4 L62.9,87.4 M65.1,83.1 L65.1,88.2 M66.8,82.9 L67.3,87.8 M68.3,82.2 L69.2,86.8" stroke="#4a4335" stroke-width="1.1" fill="none" stroke-linecap="round"/>' +
    '<path d="M63.4,82.4 L62.9,87.4 M65.1,83.1 L65.1,88.2 M66.8,82.9 L67.3,87.8 M68.3,82.2 L69.2,86.8" stroke="#6b6355" stroke-width=".7" fill="none" stroke-linecap="round"/>' +
    '</g>';

  const V2_ARMS_THIN = () =>
    '<g class="dd-arm-l" style="' + TL + '">' +
    BOW() +
    body2('M40.4,55.4 Q43.6,55.0 44.4,58.4 Q43.6,61.6 40.8,61.4 Q38.9,58.4 40.4,55.4 Z', SKIN) +
    limb('M40,58 L33,66 L26,63', 4.2, SKIN_D) +
    limb('M40,58 L33,66 L26,63', 3.4, SKIN) +
    rim('M40.4,57.0 L33.6,64.6', .4) +
    rim('M33.0,64.4 L26.6,61.8', .4) +
    body2('M28.4,61.6 L32.4,63.4 L30.6,67.4 L26.6,65.6 Z', '#33240f') +
    '<path d="M28.6,61.9 L32.2,63.6" stroke="rgba(154,106,40,.4)" stroke-width=".8" fill="none"/>' +
    rivet(29.5, 64.5) +
    body2('M18.6,58.6 L23,59 L22.6,67.4 L18.2,67 Z', '#33240f') +
    '<path d="M18.7,61.4 L23,61.8 M18.5,64.4 L22.8,64.8" stroke="#241a10" stroke-width=".8" fill="none"/>' +
    body2('M20.8,60.6 Q23.8,59.4 26.0,61.4 Q26.8,64.4 24.4,65.9 Q21.2,65.4 20.4,62.9 Z', SKIN) +
    body2('M20.6,63.2 Q22.6,65.4 25.0,65.6 Q22.2,66.0 20.4,64.4 Z', SKIN_D) +
    '<path d="M21.6,61.2 L26.2,60.6 M21.4,62.8 L26.4,62.3 M22,64.4 L26,64" stroke="#4a4335" stroke-width=".7" fill="none" stroke-linecap="round"/>' +
    '<path d="M21.8,60 Q23.8,59.2 25.6,60.2" stroke="rgba(207,202,187,.4)" stroke-width=".7" fill="none"/>' +
    '</g>' +
    '<g class="dd-arm-r" style="' + TR + '">' +
    body2('M59.6,55.4 Q56.4,55.0 55.6,58.4 Q56.4,61.6 59.2,61.4 Q61.1,58.4 59.6,55.4 Z', SKIN) +
    limb('M60,58 Q61.8,63.2 63.0,67.8 Q63.8,72.6 63.4,77.4', 4.2, SKIN_D) +
    limb('M60,58 Q61.8,63.2 63.0,67.8 Q63.8,72.6 63.4,77.4', 3.4, SKIN) +
    rim('M61.2,59.0 Q62.6,63.4 63.9,67.6', .45) +
    body2('M61.1,75.9 L60.9,71.3 L65.3,71.2 L65.5,75.8 Z', '#33240f') +
    '<path d="M61.1,71.6 L65.3,71.5" stroke="rgba(154,106,40,.4)" stroke-width=".8" fill="none"/>' +
    rivet(63.2, 73.5) +
    // (тонкая тёмная подложка + кожа-ядро, round-cap) — не когти и не
    // «гребень»; корни ПОД маской кисти (крепление), мягкие арки кисти
    // внутрь, длины разведены (средний длиннее, мизинец короткий), большой
    // палец по внутренней кромке и потоньше; ладонь утончена, крона У
    // запястья УЗЕНА до 61.6-64.9 при костяшках 60.2-65.9 (запястье у́же
    // костяшек — кисть на черенке; координаты после сдвига руки к телу),
    // корни всех пальцев ПОД маской, тень по внутренней кромке, блик по
    // правой
    '<path d="M61.8,80.6 Q61.0,83.0 60.9,85.6 M63.3,81.0 Q62.7,84.6 63.2,88.4 M64.8,80.8 Q64.6,84.0 65.4,87.0 M64.9,80.2 Q65.6,82.4 66.3,84.8" stroke="' + SKIN_D + '" stroke-width="1.15" fill="none" stroke-linecap="round"/>' +
    '<path d="M60.9,78.4 Q59.9,80.0 59.6,82.2" stroke="' + SKIN_D + '" stroke-width="1" fill="none" stroke-linecap="round"/>' +
    '<path d="M61.8,80.6 Q61.0,83.0 60.9,85.6 M63.3,81.0 Q62.7,84.6 63.2,88.4 M64.8,80.8 Q64.6,84.0 65.4,87.0 M64.9,80.2 Q65.6,82.4 66.3,84.8" stroke="' + SKIN + '" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '<path d="M60.9,78.4 Q59.9,80.0 59.6,82.2" stroke="' + SKIN + '" stroke-width=".65" fill="none" stroke-linecap="round"/>' +
    body2('M61.6,77.0 Q64.0,76.4 64.9,78.6 Q65.9,81.8 62.9,83.5 Q60.4,82.3 60.2,79.5 Q60.6,77.8 61.6,77.0 Z', SKIN) +
    body2('M60.9,78.6 Q60.5,81.0 61.4,82.9 Q60.2,81.2 60.4,78.8 Z', SKIN_D) +
    '<path d="M64.6,78.0 Q65.4,80.0 64.8,82.2" stroke="rgba(207,202,187,.35)" stroke-width=".6" fill="none"/>' +
    '</g>';

  const V3_PRE = () => LEGS_SKIRT(SKIRT_LILAC, LEGS_W) +
    // ── голый торс: кожа от открытых плеч до пояса; ключицы, мягкая тень
    // под грудью и пупок — брони на груди нет
    body2('M42,52.5 Q50,47.5 58,52.5 L58.8,64 Q57.6,72 56.8,78 L43.2,78 Q42.4,72 41.2,64 Z', SKIN) +
    body2('M42.2,54.5 Q41,64 41.6,72 Q42.4,76 44,77.6 Q41.8,72 42.2,64 Q42.2,58 43.4,55 Z', SKIN_D) +
    body2('M57.8,54.5 Q59,64 58.4,72 Q57.6,76 56,77.6 Q58.2,72 57.8,64 Q57.8,58 56.6,55 Z', SKIN_L) +
    '<path d="M45.6,53.6 Q50,55.2 54.4,53.6" stroke="rgba(10,7,5,.3)" stroke-width=".8" fill="none"/>' +
    '<path d="M45.4,59.8 Q47.6,61.4 49.8,60.4 M50.2,60.4 Q52.4,61.4 54.6,59.8" stroke="rgba(10,7,5,.28)" stroke-width=".9" fill="none"/>' +
    body2('M44.6,70.8 Q50,73.4 55.4,70.8 Q50,74.6 44.6,70.8 Z', 'rgba(10,7,5,.28)') +
    '<path d="M50,74.2 L50,75.6" stroke="#4a4335" stroke-width=".9" fill="none"/>' +
    GEAR_BELT_BAG(40.4, 19.2, 39.6) + GEAR_BASE();

  const V4_PRE = () => LEGS_SKIRT(SKIRT_LILAC, LEGS_T) +
    // ── голый торс: талия (56.4/43.6) уже груди; ключицы, талия-тень, пупок
    body2('M42,52.5 Q50,47.5 58,52.5 L58.8,64 Q57.4,71 56.4,78 L43.6,78 Q42.6,71 41.2,64 Z', SKIN) +
    body2('M42.2,54.5 Q41,64 41.6,72 Q42.4,76 44.4,77.6 Q41.8,72 42.2,64 Q42.2,58 43.4,55 Z', SKIN_D) +
    body2('M57.8,54.5 Q59,64 58.4,72 Q57.6,76 55.6,77.6 Q58.2,72 57.8,64 Q57.8,58 56.6,55 Z', SKIN_L) +
    '<path d="M45.6,53.6 Q50,55.2 54.4,53.6" stroke="rgba(10,7,5,.3)" stroke-width=".8" fill="none"/>' +
    // ── груди: тональные пластины-формы (правило «деталь = ФИГУРА»): левая в
    // тени (краевая тень + блик сверху), правая в свете факела (краевой блик);
    // под каждой — полукруглая тень под грудью; между — межгрудая щель
    body2('M44.4,56.8 Q47.2,55.8 49.4,57.6 Q49.8,60.8 48,62.6 Q45,62.8 43.6,60.4 Z', SKIN) +
    body2('M43.8,58.4 Q44.2,61 46,62.4 Q44.4,61.4 43.4,59.4 Z', SKIN_D) +
    body2('M44.2,61.8 Q46.8,63.6 49.6,62.8 Q46.8,64.8 44,63.2 Z', 'rgba(10,7,5,.42)') +
    body2('M45.6,56.8 Q47.6,56.2 49,57.4 Q47.2,57 45.8,57.8 Z', SKIN_L) +
    body2('M55.6,56.8 Q52.8,55.8 50.6,57.6 Q50.2,60.8 52,62.6 Q55,62.8 56.4,60.4 Z', SKIN) +
    body2('M56.2,58.4 Q55.8,61 54,62.4 Q55.6,61.4 56.6,59.4 Z', SKIN_D) +
    body2('M50.4,62.8 Q53.2,63.6 55.8,61.8 Q53.2,64.8 50.4,63.2 Z', 'rgba(10,7,5,.42)') +
    body2('M51,57.4 Q52.4,56.2 54.4,56.6 Q52.6,56.8 51.4,58 Z', SKIN_L) +
    body2('M55.8,57.4 Q56.4,60 55.2,62.2 Q56.6,60.2 56.2,57.6 Z', SKIN_L) +
    body2('M49.5,57.8 Q50,59.8 49.6,61.8 L50.4,61.8 Q50,59.8 50.5,57.8 Z', 'rgba(10,7,5,.3)') +
    // ── тень талии и пупок
    body2('M44.6,70.8 Q50,73.4 55.4,70.8 Q50,74.6 44.6,70.8 Z', 'rgba(10,7,5,.28)') +
    '<path d="M50,74.2 L50,75.6" stroke="#4a4335" stroke-width=".9" fill="none"/>' +
    GEAR_BELT_BAG(40.4, 19.2, 39.6) + GEAR_BASE();

  const V5_PRE = () => LEGS(LEGS_T) +
    // ── лиловая юбка: верх = талия, клин раскрывается только к подолу
    body2('M43.6,77.4 Q50,81 56.4,77.4 L60.4,92 Q55,97.8 50,96.6 Q45,97.8 39.6,92 Z', SKIRT_LILAC.main) +
    body2('M43.4,79.2 Q42,86 41.9,91.4 Q43.6,94.6 45.6,95.8 Q42.6,90 44.4,80.2 Z', SKIRT_LILAC.sh) +
    body2('M56.6,79.2 Q58,86 58.1,91.4 Q56.4,94.6 54.4,95.8 Q57.4,90 55.6,80.2 Z', SKIRT_LILAC.lt) +
    body2('M46.9,80.4 L53.1,80.4 L52.3,95.4 Q50,96.6 47.7,95.4 Z', 'rgba(10,7,5,.35)') +
    stitch('M47.2,82 L47.9,94.6 M52.8,82 L52.1,94.6', 'rgba(201,196,176,.22)') +
    stitch('M40.6,90.6 Q50,96.4 59.4,90.6', 'rgba(201,196,176,.22)') +
    `<path d="M44.4,88 L43.6,94.6 M55.6,88 L56.4,94.6" stroke="${SKIRT_LILAC.slit}" stroke-width="1" fill="none" opacity=".55"/>` +
    // ── голый торс: впадина талии глубже (56.2/43.8), ключицы, талия-тень, пупок
    body2('M42.6,53 Q50,48 57.4,53 L58.8,64 Q56.8,70 56.2,78 L43.8,78 Q43.2,70 41.2,64 Z', SKIN) +
    body2('M42.8,55 Q41.6,64 42.2,72 Q43,76 44.8,77.6 Q42.4,72 42.8,64 Q42.8,58 44,55.6 Z', SKIN_D) +
    body2('M57.2,55 Q58.4,64 57.8,72 Q57,76 55.2,77.6 Q57.6,72 57.2,64 Q57.2,58 56,55.6 Z', SKIN_L) +
    '<path d="M45.6,53.8 Q50,55.4 54.4,53.8" stroke="rgba(10,7,5,.3)" stroke-width=".8" fill="none"/>' +
    // ── женская грудь: округлые бугоры-фигуры (правило «деталь = ФИГУРА»);
    // базы бугров на ступень СВЕТЛЕЕ торса (объём читается тоном, а не
    // штрихом): левая — в тени (#6f6757), правая — в свете факела (#7b7260);
    // под каждой — толстая полукруглая тень; затенение внешних краёв; верхний
    // блик; широкая межгрудая щель; точки
    body2('M43.8,56.4 Q47,55.2 49.6,57.2 Q50.2,61 48.2,63.2 Q44.8,63.4 43.2,60.6 Z', '#6f6757') +
    body2('M43.4,57.6 Q43.6,60.6 45.4,62.6 Q43.2,61.4 42.8,58.6 Z', SKIN_D) +
    body2('M43.4,62.4 Q46.6,64.8 50,63.6 Q46.6,66.4 43.2,64.2 Z', 'rgba(10,7,5,.55)') +
    body2('M45,56.4 Q47.4,55.6 49.2,56.8 Q47,56.4 45.4,57.4 Z', SKIN_L) +
    '<circle cx="46.9" cy="60.4" r=".55" fill="#4a4335"/>' +
    body2('M56.2,56.4 Q53,55.2 50.4,57.2 Q49.8,61 51.8,63.2 Q55.2,63.4 56.8,60.6 Z', '#7b7260') +
    body2('M56.6,57.6 Q56.4,60.6 54.6,62.6 Q56.8,61.4 57.2,58.6 Z', SKIN_D) +
    body2('M56.6,62.4 Q53.4,64.8 50,63.6 Q53.4,66.4 56.8,64.2 Z', 'rgba(10,7,5,.55)') +
    body2('M55,56.4 Q52.6,55.6 50.8,56.8 Q53,56.4 54.6,57.4 Z', SKIN_L) +
    body2('M56.4,57 Q57.2,60 55.6,62.6 Q57.4,60.4 56.8,57.4 Z', SKIN_L) +
    '<circle cx="53.1" cy="60.4" r=".55" fill="#4a4335"/>' +
    body2('M49.4,57.2 Q50,60 49.5,62.8 L50.5,62.8 Q50,60 50.6,57.2 Z', 'rgba(10,7,5,.45)') +
    // ── тень талии и пупок
    body2('M44.6,70.8 Q50,73.4 55.4,70.8 Q50,74.6 44.6,70.8 Z', 'rgba(10,7,5,.28)') +
    '<path d="M50,74.2 L50,75.6" stroke="#4a4335" stroke-width=".9" fill="none"/>' +
    GEAR_BELT_BAG(42.8, 14.4, 41.6) + GEAR_BASE();

  // ── кожаная птеруга (полоса от пояса): база + светлая кромка справа +
  // тёмная кромка слева + заклёпка у пояса (x — центр, len — низ полосы)
  // итерация 12 (директива «зеленые детали брони пояса и на руках перерисуй
  // в коричневый цвет, как у ремня колчана»): птеруги и наручи — коричневая
  // гамма #33240f / светлая кромка #4a3a20 вместо мшистой LEATHER
  const strap = (x, len) =>
    body2(`M${x - 1.2},80.6 L${x + 1.2},80.6 L${x + 1},${len} Q${x},${len + 1.8} ${x - 1},${len} Z`, '#33240f') +
    `<path d="M${x + 0.6},81.2 L${x + 0.8},${len - 1.4}" stroke="#4a3a20" stroke-width=".7" opacity=".5" fill="none"/>` +
    `<path d="M${x - 0.7},81.2 L${x - 0.9},${len - 1.4}" stroke="rgba(10,7,5,.45)" stroke-width=".7" fill="none"/>` +
    rivet(x, 82.4);

  const V6_PRE = () => LEGS(LEGS_T) +
    // ── птеруги: тёмная подложка + полосы (короткие по краям, длинные в
    // середине); пояс ложится поверх верхних краёв полос
    body2('M43.4,77.6 Q50,81.2 56.6,77.6 L58.2,87 Q50,90 41.8,87 Z', '#150e08') +
    strap(44, 91) + strap(47, 94.5) + strap(50, 96) + strap(53, 94.5) + strap(56, 91) +
    // ── голый торс: впадина талии, ключицы, талия-тень, пупок
    body2('M42.6,53 Q50,48 57.4,53 L58.8,64 Q56.8,70 56.2,78 L43.8,78 Q43.2,70 41.2,64 Z', SKIN) +
    body2('M42.8,55 Q41.6,64 42.2,72 Q43,76 44.8,77.6 Q42.4,72 42.8,64 Q42.8,58 44,55.6 Z', SKIN_D) +
    body2('M57.2,55 Q58.4,64 57.8,72 Q57,76 55.2,77.6 Q57.6,72 57.2,64 Q57.2,58 56,55.6 Z', SKIN_L) +
    '<path d="M45.6,53.8 Q50,55.4 54.4,53.8" stroke="rgba(10,7,5,.3)" stroke-width=".8" fill="none"/>' +
    body2('M49.5,56.5 Q50,59.5 49.6,63.5 L50.4,63.5 Q50,59.5 50.5,56.5 Z', 'rgba(10,7,5,.4)') +
    body2('M43.8,63 Q46.6,65.6 49.8,64.2 Q46.8,66.8 43.6,64.6 Z', 'rgba(10,7,5,.5)') +
    body2('M56.2,63 Q53.4,65.6 50.2,64.2 Q53.2,66.8 56.4,64.6 Z', 'rgba(10,7,5,.5)') +
    body2('M43.4,61.4 Q44,63.8 45.6,65 Q43.2,64.2 43,61.8 Z', SKIN_D) +
    body2('M56.6,61.4 Q56,63.8 54.4,65 Q56.8,64.2 57,61.8 Z', SKIN_D) +
    '<circle cx="46.8" cy="61.6" r=".5" fill="#4a4335"/>' +
    '<circle cx="53.2" cy="61.6" r=".5" fill="#4a4335"/>' +
    // ── тень талии и пупок
    body2('M44.6,70.8 Q50,73.4 55.4,70.8 Q50,74.6 44.6,70.8 Z', 'rgba(10,7,5,.28)') +
    '<path d="M50,74.2 L50,75.6" stroke="#4a4335" stroke-width=".9" fill="none"/>' +
    GEAR_BELT_BAG(42.8, 14.4, 41.6) + GEAR_BASE();

  const V7_PRE = () => LEGS(LEGS_T) +
    // ── птеруги: скруглённая подложка-бёдра + полосы от пояса
    body2('M43.4,77.6 Q50,81.2 56.6,77.6 L58.9,84.5 Q59.3,88.5 57.4,90.6 Q50,93 42.6,90.6 Q40.7,88.5 41.1,84.5 Z', '#150e08') +
    strap(44, 91) + strap(47, 94.5) + strap(50, 96) + strap(53, 94.5) + strap(56, 91) +
    // ── голый торс: плечи уже/скошеннее, впадина талии, ключицы, талия-тень, пупок
    body2('M43,53.4 Q50,48.6 57,53.4 L58.8,64 Q56.8,70 56.2,78 L43.8,78 Q43.2,70 41.2,64 Z', SKIN) +
    body2('M43.2,55.4 Q42,64 42.6,72 Q43.4,76 45.2,77.6 Q42.8,72 43.2,64 Q43.2,58.4 44.4,56 Z', SKIN_D) +
    body2('M56.8,55.4 Q58,64 57.4,72 Q56.6,76 54.8,77.6 Q57.2,72 56.8,64 Q56.8,58.4 55.6,56 Z', SKIN_L) +
    '<path d="M46,54 Q50,55.6 54,54" stroke="rgba(10,7,5,.3)" stroke-width=".8" fill="none"/>' +
    // ── женская грудь по референсам: левая — бугор-тон + контур чашки по
    // низу-снаружи + двухступенчатая тень + подмышечная тень + ареола/точка
    body2('M43.4,56 Q46.8,54.6 49.7,56.6 Q50.3,60.8 48.4,64 Q44.6,64.4 43,61.2 Z', '#6f6757') +
    '<path d="M43.2,59.4 Q43.6,62.6 45.6,64.2 Q48,65.2 49.8,64.4" stroke="rgba(10,7,5,.5)" stroke-width=".9" fill="none"/>' +
    body2('M43.6,63.2 Q46.6,65.6 49.9,64.4 Q46.8,67.2 43.4,65 Z', 'rgba(10,7,5,.55)') +
    body2('M44,65.4 Q47,67.4 49.8,66.4 Q47,68.6 44,66.8 Z', 'rgba(10,7,5,.3)') +
    body2('M42.9,56.6 Q42.5,59.6 43.4,61.8 Q42.3,59.8 42.5,57 Z', SKIN_D) +
    '<ellipse cx="46.7" cy="60.6" rx="1.15" ry=".95" fill="rgba(74,67,53,.45)"/>' +
    '<circle cx="46.7" cy="60.7" r=".45" fill="#4a4335"/>' +
    // ── правая грудь — зеркально (бугор светлее — в свете факела)
    body2('M56.6,56 Q53.2,54.6 50.3,56.6 Q49.7,60.8 51.6,64 Q55.4,64.4 57,61.2 Z', '#7b7260') +
    '<path d="M56.8,59.4 Q56.4,62.6 54.4,64.2 Q52,65.2 50.2,64.4" stroke="rgba(10,7,5,.5)" stroke-width=".9" fill="none"/>' +
    body2('M56.4,63.2 Q53.4,65.6 50.1,64.4 Q53.2,67.2 56.6,65 Z', 'rgba(10,7,5,.55)') +
    body2('M56,65.4 Q53,67.4 50.2,66.4 Q53,68.6 56,66.8 Z', 'rgba(10,7,5,.3)') +
    body2('M57.1,56.6 Q57.5,59.6 56.6,61.8 Q57.7,59.8 57.5,57 Z', SKIN_D) +
    '<ellipse cx="53.3" cy="60.6" rx="1.15" ry=".95" fill="rgba(74,67,53,.45)"/>' +
    '<circle cx="53.3" cy="60.7" r=".45" fill="#4a4335"/>' +
    // ── межгрудой шов: от грудины до подгрудья, расширяется книзу
    body2('M49.5,56 Q50,59.5 49.4,63.8 L50.6,63.8 Q50,59.5 50.5,56 Z', 'rgba(10,7,5,.45)') +
    '<path d="M48.4,64 Q50,65 51.6,64" stroke="rgba(10,7,5,.35)" stroke-width=".8" fill="none"/>' +
    // ── тень талии и пупок
    body2('M44.6,70.8 Q50,73.4 55.4,70.8 Q50,74.6 44.6,70.8 Z', 'rgba(10,7,5,.28)') +
    '<path d="M50,74.2 L50,75.6" stroke="#4a4335" stroke-width=".9" fill="none"/>' +
    GEAR_BELT_BAG(42.8, 14.4, 41.6) + GEAR_BASE();

  const V8_PRE = () => LEGS(LEGS_T) +
    // ── птеруги: подложка-бёдра шире + полосы от пояса
    body2('M43.4,77.6 Q50,81.2 56.6,77.6 L59.6,85 Q59.9,88.8 57.6,90.8 Q50,93.2 42.4,90.8 Q40.1,88.8 40.4,85 Z', '#150e08') +
    strap(44, 91) + strap(47, 94.5) + strap(50, 96) + strap(53, 94.5) + strap(56, 91) +
    // ── торс: скошенные узкие плечи, глубокая впадина талии на уровне пупка
    body2('M43.4,53.8 Q50,49 56.6,53.8 L58.8,64 Q56.6,69 56,74 Q55.8,76.5 56.2,78 L43.8,78 Q44.2,76.5 44,74 Q43.4,69 41.2,64 Z', SKIN) +
    body2('M43.6,55.8 Q42.4,64 43,72 Q43.6,76 45.2,77.6 Q43,72 43.6,64 Q43.6,58.8 44.8,56.4 Z', SKIN_D) +
    body2('M56.4,55.8 Q57.6,64 57,72 Q56.4,76 54.8,77.6 Q57,72 56.4,64 Q56.4,58.8 55.2,56.4 Z', SKIN_L) +
    // ── грудинная выемка и ключичные линии к плечам
    body2('M49.2,53.8 Q50,54.8 50.8,53.8 Q50,55.4 49.2,53.8 Z', 'rgba(10,7,5,.3)') +
    '<path d="M44.8,54.4 Q47.2,55.6 49.6,54.8 M50.4,54.8 Q52.8,55.6 55.2,54.4" stroke="rgba(10,7,5,.3)" stroke-width=".8" fill="none"/>' +
    // ── левая грудь: капля (полнее снизу-снаружи), подмышечная складка,
    //    ареола наружу, контур чашки, двухступенчатая тень
    body2('M43.2,56.4 Q46.4,54.8 49.6,56.8 Q50.4,60.4 48.6,63.8 Q45,64.6 43.4,62.2 Q42.8,59 43.2,56.4 Z', '#6f6757') +
    body2('M42.8,56.8 Q42.2,59.8 43.2,62 Q42,60 42.4,57.2 Z', SKIN_D) +
    '<path d="M43.4,60 Q43.8,63 45.8,64.4 Q48,65.4 49.8,64.6" stroke="rgba(10,7,5,.5)" stroke-width=".9" fill="none"/>' +
    body2('M43.4,63.6 Q46.2,66.2 49.8,64.8 Q46.4,67.8 43,65.6 Z', 'rgba(10,7,5,.55)') +
    body2('M43.8,65.8 Q46.8,67.8 49.6,66.8 Q46.8,69 43.8,67.2 Z', 'rgba(10,7,5,.3)') +
    '<ellipse cx="46.3" cy="60.2" rx="1.15" ry=".95" fill="rgba(74,67,53,.45)"/>' +
    '<circle cx="46.3" cy="60.3" r=".45" fill="#4a4335"/>' +
    // ── правая грудь — зеркально (масса светлее — в свете факела)
    body2('M56.8,56.4 Q53.6,54.8 50.4,56.8 Q49.6,60.4 51.4,63.8 Q55,64.6 56.6,62.2 Q57.2,59 56.8,56.4 Z', '#7b7260') +
    body2('M57.2,56.8 Q57.8,59.8 56.8,62 Q58,60 57.6,57.2 Z', SKIN_D) +
    '<path d="M56.6,60 Q56.2,63 54.2,64.4 Q52,65.4 50.2,64.6" stroke="rgba(10,7,5,.5)" stroke-width=".9" fill="none"/>' +
    body2('M56.6,63.6 Q53.8,66.2 50.2,64.8 Q53.6,67.8 57,65.6 Z', 'rgba(10,7,5,.55)') +
    body2('M56.2,65.8 Q53.2,67.8 50.4,66.8 Q53.2,69 56.2,67.2 Z', 'rgba(10,7,5,.3)') +
    '<ellipse cx="53.7" cy="60.2" rx="1.15" ry=".95" fill="rgba(74,67,53,.45)"/>' +
    '<circle cx="53.7" cy="60.3" r=".45" fill="#4a4335"/>' +
    // ── межгрудной клин: силён внизу + узел сближения масс
    body2('M49.4,57.5 Q49.8,60.5 49.2,64 L50.8,64 Q50.2,60.5 50.6,57.5 Z', 'rgba(10,7,5,.45)') +
    body2('M49.2,63.2 L50.8,63.2 L50,65.2 Z', 'rgba(10,7,5,.5)') +
    // ── тень талии и пупок
    body2('M44.8,71 Q50,73.6 55.2,71 Q50,74.8 44.8,71 Z', 'rgba(10,7,5,.28)') +
    '<path d="M50,74.4 L50,75.8" stroke="#4a4335" stroke-width=".9" fill="none"/>' +
    GEAR_BELT_BAG(42.8, 14.4, 41.6) + GEAR_BASE();

  const V9_PRE = () => LEGS(LEGS_T) +
    // ── птеруги: бёдра шире + полосы от пояса
    body2('M43.4,77.6 Q50,81.2 56.6,77.6 L60.6,85 Q61,89 58.4,91.2 Q50,93.6 41.6,91.2 Q39,89 39.4,85 Z', '#150e08') +
    strap(43.6, 91) + strap(46.8, 94.5) + strap(50, 96) + strap(53.2, 94.5) + strap(56.4, 91) +
    // ── торс: талия уже (55.2/44.8); боковые пластины без горизонтальных дуг
    body2('M43.4,53.8 Q50,49 56.6,53.8 L58.8,64 Q56.2,69 55.2,73 Q54.9,76 55.4,78 L44.6,78 Q45.1,76 44.8,73 Q43.8,69 41.2,64 Z', SKIN) +
    body2('M43.6,55.8 Q42.4,64 43,72 Q43.6,76 45.2,77.6 Q43,72 43.6,64 Q43.6,58.8 44.8,56.4 Z', SKIN_D) +
    body2('M56.4,55.8 Q57.6,64 57,72 Q56.4,76 54.8,77.6 Q57,72 56.4,64 Q56.4,58.8 55.2,56.4 Z', SKIN_L) +
    '<path d="M50,74.6 L50,75.8" stroke="#4a4335" stroke-width=".8" fill="none"/>' +
    // ── грудинная выемка и ключицы (мягкие)
    body2('M49.2,53.8 Q50,54.8 50.8,53.8 Q50,55.4 49.2,53.8 Z', 'rgba(10,7,5,.25)') +
    '<path d="M44.8,54.4 Q47.2,55.6 49.6,54.8 M50.4,54.8 Q52.8,55.6 55.2,54.4" stroke="rgba(10,7,5,.25)" stroke-width=".7" fill="none"/>' +
    // ── грудь: каплевидные массы-тона + по одной тонкой полукруглой линии
    // под каждой половиной + маленькая средняя линия + мягкие ареолы
    body2('M43.2,56.4 Q46.4,54.8 49.6,56.8 Q50.4,60.4 48.6,63.8 Q45,64.6 43.4,62.2 Q42.8,59 43.2,56.4 Z', '#6f6757') +
    body2('M56.8,56.4 Q53.6,54.8 50.4,56.8 Q49.6,60.4 51.4,63.8 Q55,64.6 56.6,62.2 Q57.2,59 56.8,56.4 Z', '#7b7260') +
    '<path d="M49.7,63.8 Q48.8,66.2 46.2,66.2 Q43.8,66 43.2,63.4" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    '<path d="M50.3,63.8 Q51.2,66.2 53.8,66.2 Q56.2,66 56.8,63.4" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    body2('M49.6,58 Q50,60.5 49.7,63 L50.3,63 Q50,60.5 50.4,58 Z', 'rgba(10,7,5,.4)') +
    '<ellipse cx="46.3" cy="60.2" rx="1.1" ry=".9" fill="rgba(74,67,53,.4)"/>' +
    '<circle cx="46.3" cy="60.3" r=".4" fill="#4a4335"/>' +
    '<ellipse cx="53.7" cy="60.2" rx="1.1" ry=".9" fill="rgba(74,67,53,.4)"/>' +
    '<circle cx="53.7" cy="60.3" r=".4" fill="#4a4335"/>' +
    GEAR_BELT_BAG(42.8, 14.4, 41.6) + GEAR_BASE();

  const V10_PRE = () => LEGS(LEGS_T) +
    // ── птеруги: бёдра шире + полосы от пояса
    body2('M43.4,77.6 Q50,81.2 56.6,77.6 L60.6,85 Q61,89 58.4,91.2 Q50,93.6 41.6,91.2 Q39,89 39.4,85 Z', '#150e08') +
    strap(43.6, 91) + strap(46.8, 94.5) + strap(50, 96) + strap(53.2, 94.5) + strap(56.4, 91) +
    // ── торс: талия уже (55.2/44.8); боковые пластины без горизонтальных дуг
    body2('M43.4,53.8 Q50,49 56.6,53.8 L58.8,64 Q56.2,69 55.2,73 Q54.9,76 55.4,78 L44.6,78 Q45.1,76 44.8,73 Q43.8,69 41.2,64 Z', SKIN) +
    body2('M43.6,55.8 Q42.4,64 43,72 Q43.6,76 45.2,77.6 Q43,72 43.6,64 Q43.6,58.8 44.8,56.4 Z', SKIN_D) +
    body2('M56.4,55.8 Q57.6,64 57,72 Q56.4,76 54.8,77.6 Q57,72 56.4,64 Q56.4,58.8 55.2,56.4 Z', SKIN_L) +
    '<path d="M50,74.6 L50,75.8" stroke="#4a4335" stroke-width=".8" fill="none"/>' +
    // ── верх груди гладкий (кожа до середины груди); массы-тона — только в
    // нижней части, полупрозрачные (без верхних кромок-дуг)
    body2('M43.6,58 Q46.4,56.8 49.4,58.4 Q50.2,61.4 48.6,64 Q45.2,64.8 43.6,62.4 Q43,60.2 43.6,58 Z', 'rgba(74,67,53,.22)') +
    body2('M56.4,58 Q53.6,56.8 50.6,58.4 Q49.8,61.4 51.4,64 Q54.8,64.8 56.4,62.4 Q57,60.2 56.4,58 Z', 'rgba(132,123,105,.26)') +
    // ── низ груди (итерация 9): по одной тонкой полукруглой линии на половину
    '<path d="M49.7,63.8 Q48.8,66.2 46.2,66.2 Q43.8,66 43.2,63.4" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    '<path d="M50.3,63.8 Q51.2,66.2 53.8,66.2 Q56.2,66 56.8,63.4" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    body2('M49.6,58.4 Q50,60.6 49.7,63 L50.3,63 Q50,60.6 50.4,58.4 Z', 'rgba(10,7,5,.4)') +
    '<ellipse cx="46.3" cy="60.6" rx="1.1" ry=".9" fill="rgba(74,67,53,.4)"/>' +
    '<circle cx="46.3" cy="60.7" r=".4" fill="#4a4335"/>' +
    '<ellipse cx="53.7" cy="60.6" rx="1.1" ry=".9" fill="rgba(74,67,53,.4)"/>' +
    '<circle cx="53.7" cy="60.7" r=".4" fill="#4a4335"/>' +
    GEAR_BELT_BAG(42.8, 14.4, 41.6) + GEAR_BASE();

  const V11_PRE = () => LEGS(LEGS_T) +
    // ── птеруги: бёдра шире + полосы от пояса
    body2('M43.4,77.6 Q50,81.2 56.6,77.6 L60.6,85 Q61,89 58.4,91.2 Q50,93.6 41.6,91.2 Q39,89 39.4,85 Z', '#150e08') +
    strap(43.6, 91) + strap(46.8, 94.5) + strap(50, 96) + strap(53.2, 94.5) + strap(56.4, 91) +
    // ── торс: верх опущен под шею (ключичная впадина), талия уже, птеруги шире
    body2('M43.4,53.8 Q50,55.2 56.6,53.8 L58.8,64 Q56.2,69 55.2,73 Q54.9,76 55.4,78 L44.6,78 Q45.1,76 44.8,73 Q43.8,69 41.2,64 Z', SKIN) +
    body2('M43.6,55.8 Q42.4,64 43,72 Q43.6,76 45.2,77.6 Q43,72 43.6,64 Q43.6,58.8 44.8,56.4 Z', SKIN_D) +
    body2('M56.4,55.8 Q57.6,64 57,72 Q56.4,76 54.8,77.6 Q57,72 56.4,64 Q56.4,58.8 55.2,56.4 Z', SKIN_L) +
    // ── ключицы: два чистых коротких штриха от основания шеи к плечам
    '<path d="M46.4,55.4 Q48,56.2 49.5,55.7 M50.5,55.7 Q52,56.2 53.6,55.4" stroke="rgba(10,7,5,.3)" stroke-width=".7" fill="none"/>' +
    '<path d="M50,74.6 L50,75.8" stroke="#4a4335" stroke-width=".8" fill="none"/>' +
    // ── грудь как в итерации 10: гладкий верх + полупрозрачные массы внизу +
    // по одной тонкой полукруглой линии на половину + мягкая ареола + шов
    body2('M43.6,58 Q46.4,56.8 49.4,58.4 Q50.2,61.4 48.6,64 Q45.2,64.8 43.6,62.4 Q43,60.2 43.6,58 Z', 'rgba(74,67,53,.22)') +
    body2('M56.4,58 Q53.6,56.8 50.6,58.4 Q49.8,61.4 51.4,64 Q54.8,64.8 56.4,62.4 Q57,60.2 56.4,58 Z', 'rgba(132,123,105,.26)') +
    '<path d="M49.7,63.8 Q48.8,66.2 46.2,66.2 Q43.8,66 43.2,63.4" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    '<path d="M50.3,63.8 Q51.2,66.2 53.8,66.2 Q56.2,66 56.8,63.4" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    body2('M49.6,58.4 Q50,60.6 49.7,63 L50.3,63 Q50,60.6 50.4,58.4 Z', 'rgba(10,7,5,.4)') +
    '<ellipse cx="46.3" cy="60.6" rx="1.1" ry=".9" fill="rgba(74,67,53,.4)"/>' +
    '<circle cx="46.3" cy="60.7" r=".4" fill="#4a4335"/>' +
    '<ellipse cx="53.7" cy="60.6" rx="1.1" ry=".9" fill="rgba(74,67,53,.4)"/>' +
    '<circle cx="53.7" cy="60.7" r=".4" fill="#4a4335"/>' +
    GEAR_BELT_BAG(42.8, 14.4, 41.6) + GEAR_BASE();

  const V12_PRE = () => LEGS(LEGS_T) +
    // ── птеруги: бёдра шире + полосы от пояса (коричневые с итерации 12)
    body2('M43.4,77.6 Q50,81.2 56.6,77.6 L60.6,85 Q61,89 58.4,91.2 Q50,93.6 41.6,91.2 Q39,89 39.4,85 Z', '#150e08') +
    strap(43.6, 91) + strap(46.8, 94.5) + strap(50, 96) + strap(53.2, 94.5) + strap(56.4, 91) +
    // ── торс: плечи УЖЕ (44/56), верх под шеей, талия уже, птеруги шире
    body2('M44,53.8 Q50,54.8 56,53.8 L58.8,64 Q56.2,69 55.2,73 Q54.9,76 55.4,78 L44.6,78 Q45.1,76 44.8,73 Q43.8,69 41.2,64 Z', SKIN) +
    body2('M44.4,55.8 Q43,64 43.6,72 Q44.2,76 45.6,77.6 Q43.6,72 44.4,64 Q44.4,58.8 45.6,56.4 Z', SKIN_D) +
    body2('M55.6,55.8 Q57,64 56.4,72 Q55.8,76 54.4,77.6 Q56.4,72 55.6,64 Q55.6,58.8 54.4,56.4 Z', SKIN_L) +
    '<path d="M50,74.6 L50,75.8" stroke="#4a4335" stroke-width=".8" fill="none"/>' +
    // ── ГРУДЬ КРУПНЕЕ (итерация 12): гладкий верх сохранён, массы ниже и
    // объёмнее; под-грудь полукруглые линии; мягкие ареолы; средний шов
    body2('M42.8,57.4 Q46.2,56 49.4,57.8 Q50.4,61.6 48.8,65.2 Q44.8,66 42.8,63 Q42,60 42.8,57.4 Z', 'rgba(74,67,53,.26)') +
    body2('M57.2,57.4 Q53.8,56 50.6,57.8 Q49.6,61.6 51.2,65.2 Q55.2,66 57.2,63 Q58,60 57.2,57.4 Z', 'rgba(132,123,105,.3)') +
    '<path d="M49.8,65 Q48.8,67.8 45.8,67.8 Q43,67.6 42.6,64.6" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    '<path d="M50.2,65 Q51.2,67.8 54.2,67.8 Q57,67.6 57.4,64.6" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    body2('M49.6,58.6 Q50,61.4 49.7,64.6 L50.3,64.6 Q50,61.4 50.4,58.6 Z', 'rgba(10,7,5,.4)') +
    DOTS_CRISP() +
    GEAR_BELT_BAG(42.8, 14.4, 41.6) + GEAR_BASE();

  const THIGHS =
    body2('M41.2,78 L48.6,78 L48.2,96.6 L40.4,96.6 Z', SKIN) +
    body2('M58.8,78 L51.4,78 L51.8,96.6 L59.6,96.6 Z', SKIN) +
    body2('M41.2,78 L43.2,78 L42.4,96.6 L40.4,96.6 Z', SKIN_D) +
    body2('M58.8,78 L56.8,78 L57.6,96.6 L59.6,96.6 Z', SKIN_L) +
    body2('M48.6,86 L51.4,86 L51.8,96.6 L48.2,96.6 Z', SKIN_D) +
    '<path d="M50,88 L50,96.2" stroke="rgba(10,7,5,.4)" stroke-width=".8" fill="none"/>';
  const V15_PRE = (bareHips, bareTop) => LEGS(LEGS_T, bareTop) +
    // ── птеруги: бёдра шире талии + коричневые полосы от пояса
    (bareHips ? THIGHS : body2('M43.4,77.6 Q50,81.2 56.6,77.6 L60.6,85 Q61,89 58.4,91.2 Q50,93.6 41.6,91.2 Q39,89 39.4,85 Z', '#150e08')) +
    strap(43.6, 91) + strap(46.8, 94.5) + strap(50, 96) + strap(53.2, 94.5) + strap(56.4, 91) +
    // ── торс: плечи 44/56, талия 55.2/44.8 на уровне пупка, боковые пластины
    body2('M44,53.8 Q50,54.8 56,53.8 L58.8,64 Q56.2,69 55.2,73 Q54.9,76 55.4,78 L44.6,78 Q45.1,76 44.8,73 Q43.8,69 41.2,64 Z', SKIN) +
    body2('M44.4,55.8 Q43,64 43.6,72 Q44.2,76 45.6,77.6 Q43.6,72 44.4,64 Q44.4,58.8 45.6,56.4 Z', SKIN_D) +
    body2('M55.6,55.8 Q57,64 56.4,72 Q55.8,76 54.4,77.6 Q56.4,72 55.6,64 Q55.6,58.8 54.4,56.4 Z', SKIN_L) +
    '<path d="M50,74.6 L50,75.8" stroke="#4a4335" stroke-width=".8" fill="none"/>' +
    // ── грудь §4: верх ГЛАДКИЙ; прорисовка внизу — полупрозрачные массы (левая
    // в тени, правая в свете факела), под-грудные полукруги, мягкие ареолы,
    // маленький средний шов
    body2('M42.8,57.4 Q46.2,56 49.4,57.8 Q50.4,61.6 48.8,65.2 Q44.8,66 42.8,63 Q42,60 42.8,57.4 Z', 'rgba(74,67,53,.26)') +
    body2('M57.2,57.4 Q53.8,56 50.6,57.8 Q49.6,61.6 51.2,65.2 Q55.2,66 57.2,63 Q58,60 57.2,57.4 Z', 'rgba(132,123,105,.3)') +
    '<path d="M49.8,65 Q48.8,67.8 45.8,67.8 Q43,67.6 42.6,64.6" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    '<path d="M50.2,65 Q51.2,67.8 54.2,67.8 Q57,67.6 57.4,64.6" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    body2('M49.6,58.6 Q50,61.4 49.7,64.6 L50.3,64.6 Q50,61.4 50.4,58.6 Z', 'rgba(10,7,5,.4)') +
    DOTS_CRISP() +
    GEAR_BELT_BAG(42.8, 14.4, 41.6) +
    // ── шея: ЧИСТАЯ колонна рыцаря 47.2-53.4 (единая для всех эльфиек),
    // трапециевидное основание слито с торсом; подчелюстного полумесяца на
    // шее НЕТ — это и была «складка» из итерации 14
    body2('M47.2,49.4 L46.6,56.2 Q50,57.6 53.4,56.2 L52.8,49.4 Q50,51.4 47.2,49.4 Z', SKIN) +
    body2('M47.2,49.4 L46.6,56.2 Q48,56.9 49,56.7 Q47.6,54 48,50.4 Z', SKIN_D) +
    body2('M52.8,49.4 L53.4,56.2 Q52,56.9 51,56.7 Q52.4,54 52,50.4 Z', SKIN_L) +
    // ── перевязь: левое плечо → правое бедро (колчан за спиной)
    '<path d="M44,56 L59.5,83" stroke="#33240f" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<path d="M44.4,56.8 L59,82" stroke="rgba(154,106,40,.3)" stroke-width=".8" stroke-dasharray="2.4 2.2" fill="none"/>' +
    // ── воротник-«крылья» (род лордов дроу); горжет-полоса НЕ возвращена
    body2('M42.8,54.4 L36.8,41 L46.2,50.6 Z', '#161d0f') +
    body2('M43.2,52.4 L38.6,43.4 L45,50.6 Z', '#1f2814') +
    '<path d="M42.8,54.4 L36.8,41" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".3"/>' +
    body2('M57.2,54.4 L63.2,41 L53.8,50.6 Z', '#1a2212') +
    body2('M56.8,52.4 L61.4,43.4 L55,50.6 Z', '#2c3620') +
    rim('M57.2,54.4 L63.2,41', .5) +
    // ── стрелы колчана за спиной: три ствола, оперение двухтоновое, нули светлые
    '<path d="M57.6,50 L59.4,27" stroke="#4a3a20" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
    '<path d="M58.2,36.4 L60.4,36.9 L61.2,26.6 L59,26.1 Z" fill="#a9a494"/>' +
    '<path d="M59.9,26.4 L61.2,26.6 L60.4,36.9 L59.3,36.6 Z" fill="#767161"/>' +
    '<circle cx="59.4" cy="26.4" r=".8" fill="#d8d3c2"/>' +
    '<path d="M60,51 L62.8,25" stroke="#54421f" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
    '<path d="M60.8,34.6 L63,35 L64,24.4 L61.8,24 Z" fill="#b6b1a1"/>' +
    '<path d="M62.7,24.2 L64,24.4 L63,35 L61.9,34.7 Z" fill="#767161"/>' +
    '<circle cx="62.8" cy="24.4" r=".8" fill="#d8d3c2"/>' +
    '<path d="M61.4,50 L65,28.5" stroke="#4a3a20" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
    '<path d="M62.8,36.6 L64.9,36 L66.4,26.6 L64.3,27.2 Z" fill="#a9a494"/>' +
    '<path d="M65.3,26.9 L66.4,26.6 L64.9,36 L63.8,35.7 Z" fill="#767161"/>' +
    '<circle cx="65" cy="27.8" r=".8" fill="#d8d3c2"/>' +
    // ── волосы: затылочные пластины на плечи (левая в тени, правая в свете)
    body2('M42,33 Q38.8,48 40,64 L44.6,61.5 Q42.6,48 44.4,36 Z', HAIR_M) +
    body2('M58,33 Q61.2,48 60,64 L55.4,61.5 Q57.4,48 55.6,36 Z', HAIR) +
    '<path d="M42,33 Q38.8,48 40,64" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".3"/>' +
    '<path d="M58,33 Q61.2,48 60,64" stroke="#d8d3c2" stroke-width="1" fill="none" opacity=".45"/>';

  const ART = {
    // итерация 22 — основной ключ: РУКИ ТОНЬШЕ (V2_ARMS_THIN: подложка
    // 4.2, кожа 3.4) поверх модели итерации 21 (бёдра под пояс, анимация
    // груди, эстетичные ноги, пышная причёска)
    drow: () => V21(true, true, true, true, true, true),
    'drow-noband': () => V21(true, true, true, true, false, true),
    'drow-v2': () => V2_PRE() + V2_ARMS() + POST(),
    'drow-v1': () => V1_PRE() + V1_ARMS() + POST()
  };

  return {
    has: k => !!ART[k],
    inner: k => (ART[k] ? ART[k]() : ''),
    keys: Object.keys(ART)
  };
})();

window.SpritesDrow = SpritesDrow;
})();

// ===== sprites-elf-crimson.js (verbatim module copy, cave of drow elves) =====
(function () {




(function () {
  'use strict';

  const sh = (rx = 32, cx = 50) =>
    `<ellipse cx="${cx}" cy="136.6" rx="${rx}" ry="4.4" fill="rgba(0,0,0,.5)"/>`;
  const limb = (d, w = 7, c = '#17110b') =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const body2 = (d, f = '#1d150d') => `<path d="${d}" fill="${f}"/>`;
  const strand = (d, c = '#0f0a06', w = 1.3) =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;

  const SKIN = '#c9a284', SKIN_E = '#b58f6e';
  // ЕДИНАЯ тональная лестница (то же семейство, что в Approved-каноне: одно
  // семейство теней / света / линий на ВСЁ тело — вердикт 2026-12-23)
  const SH1 = 'rgba(52,47,36,.2)';    // мягкая тень (единая плотность)
  const SH2 = 'rgba(44,39,30,.4)';    // глубокая тень
  const LINEC = 'rgba(44,39,30,.5)';  // тонкая линия прорисовки
  const LT1 = 'rgba(150,142,122,.28)'; // мягкий свет
  const LT2 = 'rgba(172,164,142,.38)'; // яркий свет
  const DOT = '#3f3f46';              // точка-сосок §8 (под бронёй не рисуется)
  const ARM = '#8f3b2e', ARM_D = '#6b2a20', GOLD = '#c9a227', GOLD_L = '#e0c060',
    WOOD = '#6b4e34', WOOD2 = '#7a5a3a', LEATH_D = '#463524',
    MET = '#8d887a', MET_L = '#cfcabb';
  const HAIR = '#c2a061', HAIR_L = '#e0c088', HAIR_M = '#9a7a44', HAIR_SH = '#7a5c30';
  const TL = 'transform-origin:41.5px 57px;animation-duration:14.3s;animation-delay:-6.1s';
  const TR = 'transform-origin:58.5px 57px;animation-duration:16.1s;animation-delay:-2.8s';

  // ── ВОЛОСЫ СЗАДИ
  // КРУГ 76: ВЫСОКИЙ ХВОСТ вместо длинных прямых волос (референс): собран
  // на макушке золотым бантом, струится влево двумя массами + прядями;
  // backing за боками шеи — канон круга 23; тонкие пряди за шеей — канон
  // 62/70/71 (внутри масс, вдали от кромок)
  const HAIR_BACK = () =>
    body2('M49.5,24.8 Q44.5,21.5 38.5,23.5 Q32.5,26.5 29.8,33.5 Q33.5,31.5 36.5,33.5 Q33.5,39.5 32.0,46.5 Q36.5,42.5 39.5,39.5 Q40.5,33.5 44.5,30.5 Q47.0,28.8 49.5,28.2 Z', HAIR_M) +
    body2('M48.0,26.0 Q44.0,24.0 39.5,26.0 Q35.5,28.5 34.0,34.0 Q36.5,32.5 38.5,33.5 Q36.5,38.0 35.8,42.5 Q38.5,40.0 40.5,37.5 Q41.5,32.5 45.0,30.0 Q46.8,28.9 48.0,28.4 Z', HAIR) +
    strand('M46.0,27.0 Q40.0,26.5 35.0,30.5 Q32.0,34.0 30.5,40.0', HAIR_L, .8) +
    strand('M44.0,29.5 Q39.5,30.0 36.5,34.0 Q34.5,37.5 33.8,42.0', HAIR_SH, .7) +
    body2('M47.8,25.6 Q49.6,24.4 51.4,25.6 Q49.6,26.8 47.8,25.6 Z', GOLD) +
    body2('M46.6,39.5 Q46.2,46 46.3,54.0 L47.9,54.6 Q47.5,46 47.9,39.5 Z', HAIR_M) +
    body2('M53.4,39.5 Q53.8,46 53.7,54.0 L52.1,54.6 Q52.5,46 52.1,39.5 Z', HAIR_M) +
    strand('M47.0,42 Q46.4,48 46.6,53.5', 'rgba(44,39,30,.22)', .4) +
    strand('M53.0,42 Q53.6,48 53.4,53.5', 'rgba(44,39,30,.22)', .4);

  const LEGS = () =>
    body2('M41.9,85.5 L49.6,85.5 Q48.4,94 47.2,102 Q46.0,110 45.7,117 L45.8,131.6 Q45.9,134.8 44.7,136 L40.7,136 Q40.3,134.2 41.3,133.4 Q42.3,132.6 42.5,131.4 L42.8,117 Q42.7,108 42.5,102 Q42.1,94 41.9,85.5 Z', SKIN) +
    body2('M49.4,87.0 Q48.4,94 47.2,102 Q46.0,110 45.7,116.8 L45.2,116.6 Q45.7,110 46.7,101.9 Q47.8,94 48.8,87.2 Z', SH1) +
    body2('M58.1,85.5 L50.4,85.5 Q51.6,94 52.8,102 Q54.0,110 54.3,117 L54.2,131.6 Q54.1,134.8 55.3,136 L59.3,136 Q59.7,134.2 58.7,133.4 Q57.7,132.6 57.5,131.4 L57.2,117 Q57.3,108 57.5,102 Q57.9,94 58.1,85.5 Z', SKIN) +
    body2('M50.6,87.0 Q51.6,94 52.8,102 Q54.0,110 54.3,116.8 L54.8,116.6 Q54.3,110 53.3,101.9 Q52.2,94 51.2,87.2 Z', SH1);

  // ── ТАЗ: единая масса; КРУГ 57: таза УКОРОЧЕН по вертикали — линия паха
  // поднята с y92.5 на y86.5 (высота таза 70.8-86.5 = 15.7 против 21.7):
  // расстояние «верх таза → пах» больше не огромное; ширина бёдер сохранена
  // (наружные кромки 41.6-42.0 на y75.6-86.5); пах = узкая треугольная
  // выемка (50,83.5); боковые SH2-полосы УБРАНЫ («ремешки» — диагноз зума
  // 2026-12-23); остаётся только мягкая выемка паха
  const HIPS = () =>
    body2('M45.2,70.8 Q42.4,72.2 41.8,75.6 Q41.2,79.5 41.6,82.5 Q42.0,85.0 41.9,86.5 L58.1,86.5 Q58.0,85.0 58.4,82.5 Q58.8,79.5 58.2,75.6 Q57.6,72.2 54.8,70.8 Z', SKIN) +
    // КРУГ 60 v2: «щит» лобка (широкая SH1-пластина с швом) читался
    // наклеенной пластиной — ЗАМЕНЁН тонкими сливерами SH2 по внутренним
    // кромкам бёдер в паху (прежний одобренный стиль сливеров, под новый
    // пах y85.5-90.6)
    body2('M49.4,85.6 Q49.0,88.0 49.2,90.6 L49.9,90.6 Q49.6,88.0 50.0,85.8 Z', SH2) +
    body2('M50.6,85.6 Q51.0,88.0 50.8,90.6 L50.1,90.6 Q50.4,88.0 50.0,85.8 Z', SH2);

  // ── ТОРС + ШЕЯ: новая база (плечи 44.6/55.4 на y53.2, талия 55.2/44.8 на
  // y74.5); YOKE-масса связывает шею с торсом и перекрывает дыры фона по
  // бокам шеи (диагноз зума 2026-12-23); шея ЧИСТАЯ колонна (§4); боковые
  // тени-полосы убраны («ремешки»); пупок — единственная деталь живота
  const TORSO = () =>
    body2('M47.6,52.5 Q45.0,52.9 42.4,53.6 Q41.8,55.1 42.0,57.5 Q42.0,59.5 42.4,61.0 Q42.6,64.0 42.9,66.5 Q43.5,69.5 43.8,71.5 Q44.4,73.5 44.8,74.5 L55.2,74.5 Q55.6,73.5 56.2,71.5 Q56.5,69.5 57.1,66.5 Q57.4,64.0 57.6,61.0 Q58.0,59.5 58.0,57.5 Q58.2,55.1 57.6,53.6 Q55.0,52.9 52.4,52.5 Q50,53.3 47.6,52.5 Z', SKIN) +
    '<ellipse cx="50" cy="71.6" rx=".42" ry=".72" fill="' + SH2 + '"/>' +
    body2('M48.0,46.6 L47.6,54.0 Q50,55.4 52.4,54.0 L52.0,46.6 Q50,47.6 48.0,46.6 Z', SKIN);

  const CHEST = () => '<g class="dd-chest" style="transform-origin:50px 59px;animation-name:ddChestHopFlat">' +
    body2('M42.9,62.8 Q46.2,70.4 49.8,63.4 Q46.2,67.4 42.9,62.8 Z', '#524b3f') +
    // боковые линии ПО РЕФЕРЕНСУ (круг 32, вердикт: «что-то еще не так,
    // кажется неестественным. Именно в этих боковых линиях. Посмотри
    // референс» + скетч торса): в скетче бок груди — НЕ висячая скобка, а
    // НЕПРЕРЫВНАЯ линия: подмышка (под шаром дельты) → наружная сторона
    // груди → слияние с наружным концом под-грудной складки; штрих .12 в
    // цвете тени #524b3f; висячие скобки кругов 27-31 убраны как
    // неестественные
    // КРУГ 33 (вердикт: «Хорошо, убери угловатость и шум»): боковая линия
    // = ОДНА гладкая дуга (излом двух Q-сегментов в (43.1,60.9) и хвостик
    // за концом свода УБРАНЫ); конец точно в наружном конце под-грудного
    // свода (43.4,61.6) — касательные сходятся, слияние гладкое
    // КРУГ 38: начало дуги = НОВАЯ подмышка из-под колпачка дельты (43.3 на
    // y58.8); форма рецепта сохранена: ОДИН Q, конец = наружный конец свода
    '<path d="M44.1,56.6 Q43.0,60.0 42.9,62.8" stroke="#524b3f" stroke-width=".12" fill="none"/>' +
    '<circle cx="46.0" cy="63.8" r=".8" fill="' + DOT + '"/>' +
    '<circle cx="54.0" cy="63.8" r=".8" fill="' + DOT + '"/>' +
    // правая сторона — зеркало
    body2('M57.1,62.8 Q53.8,70.4 50.2,63.4 Q53.8,67.4 57.1,62.8 Z', '#524b3f') +
    '<path d="M55.9,56.6 Q57.0,60.0 57.1,62.8" stroke="#524b3f" stroke-width=".12" fill="none"/>' +
    '</g>';

  // ── РУКИ: НОВАЯ поза — elbows мягко разведены от корпуса, предплечья к
  // бедрам; эстетичная кисть: КОРОТКИЕ подвёрнутые пальцы со скруглёнными
  // торцами (диагноз зума 2026-12-23: длинные разведённые пальцы читались
  // «щупальцами»), большой палец по внутренней кромке; колпачок плеча узкий
  // (нижняя линия чаши начинается под ним, в подмышке); внутренняя тень SH1;
  // римы/оснастка отсутствуют по построению
  const ARMS = () =>
    '<g class="dd-arm-l" style="' + TL + '">' +
    // колпачок дельты НИЖЕ линии плеча торса (круг 21: плечо рисует торс,
    // колпачок смыкается с его кромкой с нахлёстом ~0.9 — щели нет)
    // дельта НА ВЫСОТЕ плеча (круг 26: в круге 25 колпачок опустился на
    // уровень груди и дал «выступ» на боковине): шар округляет плечевую
    // точку y57.4-62.0 с нахлёстом ~0.95 на кромку торса; рука от y59.0
    // дельта у УГЛА плеча торса (y53.6-58.4, нахлёст ~0.8 на кромку) —
    // drow-канон: дельтоидная масса сглаживает корень руки у торса, без
    // полки на уровне груди
    // КРУГ 38: колпачок дельты поверх НОВОЙ плечевой точки (42.8 на y56.0):
    // верх слит со скатом трапеции, наружная кромка перетекает в руку,
    // нижняя кромка = подмышка (боковая дуга выходит из-под неё)
    // КРУГ 39: колпачок дельты сливается со скатом ВЕРХОМ ВЫШЕ его линии
    // (верх 52.8-53.6 против ската 53.2-55.4 на нахлёсте) — без выемки-
    // «дыры» между шеей и плечом; низ колпачка = подмышка
    // КРУГ 41 (вердикт: «плечи сильно выпирают, сгладь»): колпачок дельты
    // БОЛЬШЕ НЕ ВЫПирает — верх ВРОВЕНЬ со скатом (51.6-52.0 против ската
    // 51.9-52.6 на нахлёсте, над линией плеча не выглядывает), наружная
    // кромка подтянута внутрь (~1 юнит: 40.4 против 39.4 круга 40);
    // рука и сливер подтянуты следом
    // КРУГ 42 (вердикт: «сглаживай ещё»): колпачок дельты опущен и подтянут
    // ещё на ~0.6 — верх ВРОВЕНЬ со скатом (52.0-52.4 против 51.9-52.6),
    // наружная кромка 40.8/59.2 против 40.4/59.6 круга 41; рука/сливер/
    // подмышечная дуга подтянуты следом
    // КРУГ 45: колпачок дельты слева УБРАН (дельта в контуре торса, круг 45)
    // КРУГ 43 (вердикт: «из руки торчит кость? видимо это осталось старое
    // что-то? и она теперь выпирает. убери, чтобы плечо было корректным как
    // на фото»): ТОРЧАЩАЯ «КОСТЬ» = круглый торец (linecap round) обводки
    // руки: начало y55.4 сидело ВЫШЕ колпачка дельты и полуокружность
    // r2.1 торчала наружу силуэта плеча; начало ОПУЩЕНО под колпачок
    // (42.6/57.4) — торец целиком внутри дельты, контур плеча непрерывен
    // КРУГ 44 (вердикт: «Стало хуже, откатывай… вот так выглядит по формам
    // тело… сравни и поправь» + фото торса): путь руки круга 43 ОТКАЧАН и
    // ПЕРЕСТРОЕН ПО ФОТО: контур дельта→плечо→рука НЕПРЕРЫВЕН (наружная
    // кромка руки 40.3 на y62 против колпачка 40.8 — плавное продолжение,
    // без ступени), плечо сходит на нет к локтю (41.8 на y66), forearm
    // уже и висит С ЗАЗОРОМ от таза (внутренняя кромка 43.6-43.9 против
    // боковины 44.6-44.8), запястье 41.5 на y76 под кистью
    // КРУГ 46: путь руки следует ПРЯМОЙ кромке дельты (наружная кромка
    // руки 41.4-41.8 на y58-68 = кромка торса, ступени нет), локоть
    // сходит на нет, предплечье УЖЕ и висит С ЗАЗОРОМ от таза (внутренняя
    // кромка 44.5-43.7 против боковины 43.6-44.8); сливер = тень ВНУТРЕННЕЙ
    // кромки руки (44.0-45.6), не наружной
    // КРУГ 48 (вердикт: «темно серые линии на груди (они видимо с рук),
    // убери их, и скорректируй руки, т.к. они теперь сливаются с телом»):
    // линии = сливеры SH1, после переноса руки внутрь легшие на бок груди
    // (x44.0-45.6); УБРАНЫ с груди и перенесены НА РУКУ по канону b: рука
    // опущена СНАРУЖИ боковины торса (наружная кромка 38.2-40.3 при
    // боковине 41.2-41.6 = силуэт руки отдельной массой, как в b), тёмная
    // тень SH1 сидит на внутренней стороне руки (x40.9-43.3, свод груди
    // начинается с 43.4 — на груди линий нет), дельтоидная масса укорочена
    // и спрятана под кромку торса (выступ ≤1.0, канон круга 47 не тронут)
    // КРУГ 58: дельтоидная масса укорочена под новую боковину (выступ ≤1.0)
    // КРУГ 59: дельтоидные массы опущены следом за верхом торса (+1.5)
    body2('M41.4,56.1 Q43.4,55.7 44.2,57.9 Q43.4,60.1 41.8,59.9 Q40.6,57.9 41.4,56.1 Z', SKIN) +
    limb('M42.6,55.6 Q41.2,61.5 40.6,67.5 Q40.2,72.8 40.5,77.5', 4.2, SKIN) +
    body2('M43.1,58.5 Q42.3,63.0 42.4,68.0 Q42.4,72.5 42.7,76.5 L42.35,76.5 Q42.05,72.5 42.05,68.0 Q41.95,63.0 42.75,58.7 Z', SH2) +
    '<path d="M41.5,81.7 Q41.6,83.9 41.7,85.8 M40.5,81.9 Q40.6,84.4 40.7,86.6 M39.5,81.8 Q39.6,84.0 39.7,86.0 M38.5,81.6 Q38.5,83.3 38.6,84.8" stroke="rgba(44,39,30,.55)" stroke-width="1.15" fill="none" stroke-linecap="round"/>' +
    '<path d="M42.0,77.8 Q42.7,79.2 42.5,81.2" stroke="rgba(44,39,30,.55)" stroke-width="1" fill="none" stroke-linecap="round"/>' +
    '<path d="M41.5,81.7 Q41.6,83.9 41.7,85.8 M40.5,81.9 Q40.6,84.4 40.7,86.6 M39.5,81.8 Q39.6,84.0 39.7,86.0 M38.5,81.6 Q38.5,83.3 38.6,84.8" stroke="' + SKIN + '" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '<path d="M42.0,77.8 Q42.7,79.2 42.5,81.2" stroke="' + SKIN + '" stroke-width=".65" fill="none" stroke-linecap="round"/>' +
    body2('M40.5,75.8 Q38.4,76.1 37.9,78.1 Q37.6,80.5 38.6,82.1 Q40.5,82.9 42.2,82.1 Q43.0,80.0 42.7,77.9 Q42.2,76.0 40.5,75.8 Z', SKIN) +
    // КРУГ 64: контур внутренней кромки ладони (76.5-82.2) и указательного
    // пальца против бедра (82.2-85.8) — тот же тон SH2
    body2('M42.7,76.5 Q43.0,79.5 42.4,82.2 L42.05,82.2 Q42.55,79.5 42.35,76.5 Z', SH2) +
    body2('M42.0,82.2 Q42.1,84.0 42.2,85.8 L41.85,85.8 Q41.75,84.0 41.65,82.2 Z', SH2) +
    strand('M38.3,77.4 Q37.9,79.4 38.4,81.4', LT2, .5) +
    '</g>' +
    '<g class="dd-arm-r" style="' + TR + '">' +
    // КРУГ 48: дельтоидная масса справа — та же укороченная под кромку
    // торса (выступ ≤1.0), канон b; рука и тень SH1 — зеркало левой
    body2('M58.6,56.1 Q56.6,55.7 55.8,57.9 Q56.6,60.1 58.2,59.9 Q59.4,57.9 58.6,56.1 Z', SKIN) +
    limb('M57.4,55.6 Q58.8,61.5 59.4,67.5 Q59.8,72.8 59.5,77.5', 4.2, SKIN) +
    body2('M56.9,58.5 Q57.7,63.0 57.6,68.0 Q57.6,72.5 57.3,76.5 L57.65,76.5 Q57.95,72.5 57.95,68.0 Q58.05,63.0 57.25,58.7 Z', SH2) +
    // КРУГ 76 (референс: копьё В РУКЕ): правая кисть = КУЛАК, обхватывающий
    // древко (древко рисуется РАНЬШЕ — видно над/под кулаком и между
    // пальцами): масса кулака центром на оси запястья, 3 фаланги-валика
    // поперёк древка (тёмные борозды между), большой палец сверху поперёк
    // КРУГ 79 (вердикт: «копьё за телом… перенеси на передний план»): в
    // группе руки остаются МАССА ЛАДОНИ и контур (они ЗА древком); фаланги
    // и большой палец вынесены в GRIP() и рисуются ПОСЛЕ копья (пальцы
    // поверх древка = правильный хват)
    body2('M58.2,75.4 Q57.4,78.0 58.1,80.8 Q59.5,82.6 61.6,82.1 Q63.0,81.2 63.0,78.8 Q62.9,76.5 61.6,75.5 Q59.9,74.8 58.2,75.4 Z', SKIN) +
    body2('M57.9,76.4 Q57.5,79.3 58.1,81.9 L58.45,81.9 Q57.85,79.3 58.25,76.6 Z', SH2) +
    body2('M57.5,67.6 Q59.5,67.0 61.4,67.6 Q61.6,71.4 61.3,74.8 Q59.5,75.4 57.6,74.8 Q57.3,71.4 57.5,67.6 Z', ARM) +
    '<path d="M57.6,67.9 Q59.5,67.3 61.3,67.9" stroke="' + GOLD + '" stroke-width=".55" fill="none" opacity=".85"/>' +
    '<path d="M57.7,72.6 Q59.5,72.2 61.2,72.6" stroke="' + ARM_D + '" stroke-width=".5" fill="none"/>' +
    '</g>';

  const FACE = {
    calm: {
      browL: 'M44.9,36.6 Q46.7,35.3 48.3,36.4',
      browR: 'M51.7,36.4 Q53.3,35.3 55.1,36.6',
      lidL: 'M44.3,38.5 Q46.8,36.9 49.3,38.3 Q46.8,40.1 44.3,38.5 Z',
      lidR: 'M50.7,38.3 Q53.2,36.9 55.7,38.5 Q53.2,40.1 50.7,38.5 Z',
      lash: 'M44.4,38.1 Q46.8,36.8 49.1,38.0 M50.9,38.0 Q53.2,36.8 55.6,38.1',
      iris: 1.25, spark: .62,
      lipTop: 'M47.9,46.0 Q49.0,45.5 50,45.9 Q51.0,45.5 52.1,46.0',
      lipLow: 'M48.2,46.3 Q50,48.2 51.8,46.3 Q50,47.4 48.2,46.3 Z',
      lipLowC: 'rgba(146,64,52,.4)'
    },
    smile: {
      browL: 'M44.9,36.3 Q46.7,35.0 48.3,36.1',
      browR: 'M51.7,36.1 Q53.3,35.0 55.1,36.3',
      lidL: 'M44.3,38.6 Q46.8,37.1 49.3,38.4 Q46.8,40.2 44.3,38.6 Z',
      lidR: 'M50.7,38.4 Q53.2,37.1 55.7,38.6 Q53.2,40.2 50.7,38.4 Z',
      lash: 'M44.4,38.2 Q46.8,37.0 49.1,38.1 M50.9,38.1 Q53.2,37.0 55.6,38.2',
      iris: 1.25, spark: .62,
      lipTop: 'M47.9,45.8 Q49.0,46.2 50,46.0 Q51.0,46.2 52.1,45.8',
      lipLow: 'M48.4,46.4 Q50,48.0 51.6,46.4 Q50,47.2 48.4,46.4 Z',
      lipLowC: 'rgba(146,64,52,.4)'
    },
  };

  const HEAD = (expr = 'calm') => {
    const F = FACE[expr] || FACE.calm;
    return '<g class="dd-ear-l">' +
    body2('M46.8,33.6 Q40.6,30.8 34.2,27.2 Q37.6,33.6 47.0,40.4 Z', SKIN_E) +
    '<path d="M44.0,33.4 Q40.2,31.0 36.2,28.0" stroke="#3a362e" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    // КРУГ 76: холодная кромка уха ЗАМЕНЕНА на тёплую тень (серая #5a6a72 на
    // светлой коже блондинки читалась металлическим шипом вместо уха)
    '<path d="M47.0,40.4 Q40.6,33.6 34.2,27.2" stroke="rgba(122,92,48,.45)" stroke-width=".8" fill="none"/>' +
    '</g><g class="dd-ear-r">' +
    body2('M53.2,33.6 Q59.4,30.8 65.8,27.2 Q62.4,33.6 53.0,40.4 Z', SKIN) +
    '<path d="M56.0,33.4 Q59.8,31.0 63.8,28.0" stroke="#4a4335" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '</g>' +
    body2('M43.4,36.5 Q43.0,28.6 50,28.0 Q57.0,28.6 56.6,36.5 Q56.3,43.0 53.1,46.4 L50,49.6 L46.9,46.4 Q43.7,43.0 43.4,36.5 Z', SKIN) +
    body2('M43.9,34.5 Q43.4,40.5 45.9,45.9 Q43.9,41.3 44.4,35.9 Z', SH2) +
    body2('M56.1,32.1 Q57.7,38.1 56.3,44.7 Q58.1,38.5 57.3,32.5 Z', LT1) +
    body2('M47.8,47.6 L50,49.6 L52.2,47.6 Q50,48.7 47.8,47.6 Z', SH2) +
    body2('M50,25.6 Q44.6,26.4 41.0,30.4 Q39.4,33.6 39.8,37.2 Q42.2,32.0 46.4,29.8 Q48.6,28.8 50,28.0 Z', HAIR) +
    body2('M50,25.6 Q55.4,26.4 59.0,30.4 Q60.6,33.6 60.2,37.2 Q57.8,32.0 53.6,29.8 Q51.4,28.8 50,28.0 Z', HAIR) +
    body2('M47.6,27.0 Q50,25.2 52.4,27.0 Q50,28.2 47.6,27.0 Z', HAIR) +
    strand('M50,26.4 Q49.8,28.6 50,30.6', 'rgba(44,39,30,.25)', .5) +
    '<path d="M45.4,28.0 Q50,25.2 54.6,28.0" stroke="#8d887a" stroke-width=".7" fill="none" opacity=".55"/>' +
    '<path d="M55,26.6 Q58.8,30.6 60.2,37.2" stroke="rgba(224,196,140,.45)" stroke-width=".8" fill="none"/>' +
    '<path d="M45,26.6 Q41.2,30.6 39.8,37.2" stroke="rgba(122,92,48,.35)" stroke-width=".7" fill="none"/>' +
    // КРУГ 62: тонкие пряди-тоны по шапке (от пробора к вискам) — тёмные и
    // светлые, ВНУТРИ полосы шапки (объём не тронут)
    strand('M48.6,27.0 Q45.6,28.6 43.4,31.6 Q41.8,34.2 41.2,37.0', 'rgba(44,39,30,.3)', .5) +
    strand('M51.4,27.0 Q54.4,28.6 56.6,31.6 Q58.2,34.2 58.8,37.0', 'rgba(44,39,30,.3)', .5) +
    strand('M49.4,26.4 Q46.8,28.2 45.2,30.6 Q44.2,32.4 43.6,34.2', 'rgba(224,196,140,.35)', .4) +
    strand('M50.6,26.4 Q53.2,28.2 55.0,30.8 Q56.2,32.8 56.8,34.6', 'rgba(224,196,140,.35)', .4) +
    // диадема с самоцветом (канон; свечение БЕЗ размытия — векторные ореолы);
    // КРУГ 76 (референс): диадема ЗОЛОТАЯ, самоцвет РУБИН (глаза остаются
    // лазурными — канон светящихся глаз не трогаем)
    '<path d="M43.6,32.4 Q50,30.2 56.4,32.4" stroke="#c9a227" stroke-width="1.1" fill="none" opacity=".9"/>' +
    '<circle cx="50" cy="31.4" r="2.7" fill="#8a2020" opacity=".16"/>' +
    '<circle cx="50" cy="31.4" r="1.8" fill="#8a2020" opacity=".3"/>' +
    '<rect x="-1.1" y="-1.1" width="2.2" height="2.2" transform="translate(50,31.4) rotate(45)" fill="#a02828"/>' +
    strand(F.browL, '#3f3a30', .8) +
    strand(F.browR, '#3f3a30', .8) +
    // глаза: ореолы → веко-миндаль → радужка → блики → линия ресниц → уголки
    // КРУГ 55: ВНЕШНИЙ широкий ореол глаза УБРАН (лазурная подложка размывала
    // черты); внутренний ореол у́же и оставлен (канон светящихся глаз)
    '<ellipse cx="46.8" cy="38.6" rx="2.0" ry="1.3" fill="#9fd8f2" opacity=".25"/>' +
    '<ellipse cx="53.2" cy="38.6" rx="2.0" ry="1.3" fill="#9fd8f2" opacity=".25"/>' +
    '<path d="' + F.lidL + '" fill="#1c1a15"/>' +
    '<path d="' + F.lidR + '" fill="#1c1a15"/>' +
    '<circle cx="46.8" cy="38.6" r="' + F.iris + '" fill="#9fd8f2"/>' +
    '<circle cx="53.2" cy="38.6" r="' + F.iris + '" fill="#9fd8f2"/>' +
    '<circle cx="46.8" cy="38.6" r="' + F.spark + '" fill="#eaf9ff"/>' +
    '<circle cx="53.2" cy="38.6" r="' + F.spark + '" fill="#eaf9ff"/>' +
    '<circle cx="46.3" cy="38.1" r=".34" fill="#ffffff"/>' +
    '<circle cx="53.3" cy="38.1" r=".34" fill="#ffffff"/>' +
    '<path d="' + F.lash + '" stroke="#14120e" stroke-width="1.1" fill="none"/>' +
    '<path d="M44.3,38.3 L42.9,37.3 M55.7,38.3 L57.1,37.3" stroke="#14120e" stroke-width=".8" fill="none"/>' +
    // нос и губы (мягкий V-подбородок ниже)
    body2('M49.7,40.8 L50.3,40.8 L50,43.0 Z', SH2) +
    '<path d="M49.1,43.5 Q50,44.2 50.9,43.5" stroke="#3a362e" stroke-width=".6" fill="none"/>' +
    // ГУБЫ: КРУГ 76 (референс) — кирпично-КРАСНЫЕ, но в приглушённой тоне
    // (не неоновые): верхняя линия .85, низ — тон .4
    '<path d="' + F.lipTop + '" stroke="rgba(146,64,52,.85)" stroke-width=".7" fill="none"/>' +
    body2(F.lipLow, F.lipLowC) +
    // передние пряди ТОЛЬКО у висков, до линии челюсти (волнистые)
    // КРУГ 56: корни прядей-висков опущены следом за шапкой (y27.6→29.6);
    // концы у линии челюсти не тронуты (канон: пряди до челюсти, не на грудь)
    strand('M45.2,29.6 Q43.8,34.0 44.2,38.6 Q44.6,42.6 43.4,45.6', HAIR, 2.0) +
    strand('M54.8,29.6 Q56.2,34.0 55.8,38.6 Q55.4,42.6 56.6,45.6', HAIR, 2.0) +
    strand('M55.8,30.4 Q57.2,34.6 56.8,38.8 Q56.5,41.6 57.0,44.0', 'rgba(224,196,140,.5)', .9) +
    strand('M44.4,30.6 Q43.2,35.6 43.6,40.6 Q43.8,43.4 43.2,45.0', 'rgba(44,39,30,.3)', .55) +
    strand('M55.6,30.6 Q56.8,35.6 56.4,40.6 Q56.2,43.4 56.8,45.0', 'rgba(44,39,30,.3)', .55) +
    strand('M56.6,31.0 Q57.8,35.8 57.4,40.8 Q57.2,43.4 57.4,45.0', 'rgba(224,196,140,.35)', .45);
  };

  const SHIELD_L = () =>
    '<g transform="rotate(-8 39 79)">' +
    body2('M39,68.5 Q47,71.3 47,79 Q47,86.7 39,89.5 Q31,86.7 31,79 Q31,71.3 39,68.5 Z', WOOD2) +
    '<path d="M39,68.5 Q47,71.3 47,79 Q47,86.7 39,89.5" stroke="' + LEATH_D + '" stroke-width=".8" fill="none"/>' +
    '<path d="M39,89.5 Q31,86.7 31,79 Q31,71.3 39,68.5" stroke="' + LEATH_D + '" stroke-width=".6" fill="none" opacity=".7"/>' +
    '<path d="M36,71.5 Q35.2,79 36,86.5 M42,71.5 Q42.8,79 42,86.5" stroke="' + LEATH_D + '" stroke-width=".5" fill="none" opacity=".5"/>' +
    '<circle cx="39" cy="79" r="2.2" fill="' + MET + '"/>' +
    '<circle cx="38.6" cy="78.5" r=".8" fill="' + MET_L + '" opacity=".8"/>' +
    '</g>' +
    strand('M36.4,84.6 Q38.6,86.6 41.2,86.2', SKIN, 1.2) +
    strand('M37.0,86.0 Q39.0,87.8 41.4,87.4', SKIN, 1.1) +
    strand('M37.6,87.4 Q39.4,88.9 41.2,88.5', 'rgba(44,39,30,.35)', .5) +
    strand('M43.6,74.6 Q44.8,76.6 44.4,78.6', SKIN, 1.1) +
    strand('M44.2,75.4 Q45.2,77.0 44.9,78.4', 'rgba(44,39,30,.3)', .45);
  // КРУГ 77 (вердикт: «копье похоже на тяпку, к тому же она держит его вверх
  // ногами»): Наконечник ВВЕРХ — симметричный лист по оси древка (не боковой
  // «лепесток тяпки» внизу), золотое кольцо-обойма у основания; древко сверху
  // (58.8) вниз до тыльника у бедра; кулак правой руки обхватывает древко
  // на уровне талии — копьё держится ПРАВИЛЬНО (остриём вверх)
  const SPEAR = () =>
    body2('M60.6,12.8 Q62.9,16.8 62.4,21.8 Q61.8,25.6 60.6,26.8 Q59.4,25.6 58.8,21.8 Q58.3,16.8 60.6,12.8 Z', MET) +
    '<path d="M60.6,14.5 L60.6,25.5" stroke="' + MET_L + '" stroke-width=".5" fill="none" opacity=".7"/>' +
    '<path d="M61.6,17.5 Q61.8,21 61.2,24.5" stroke="' + MET_L + '" stroke-width=".45" fill="none" opacity=".6"/>' +
    body2('M59.6,26.0 Q60.6,25.4 61.6,26.0 Q61.4,28.2 60.6,28.8 Q59.8,28.2 59.6,26.0 Z', LEATH_D) +
    '<path d="M59.7,27.6 Q60.6,27.2 61.5,27.6" stroke="' + GOLD + '" stroke-width=".5" fill="none" opacity=".85"/>' +
    limb('M60.6,26.5 Q60.9,50 60.3,78 Q60.7,100 61.4,118', 1.1, WOOD) +
    body2('M60.9,117.5 Q60.6,119.5 61.0,121.5 L62.0,121.2 Q61.7,119.4 61.9,117.6 Z', LEATH_D);
  // ЮБКА (круг 77, вердикт: «надень на девочку юбку»): тканевое полотно от
  //-под края кираса (72.0, нахлёст под 72.5) до середины бедра (97-99.5),
  // А-образный разлет чуть шире таза; золотой подгиб по низу + три складки
  // (центральная и боковые); тассеты рисуются ПОСЛЕ — на юбке
  const SKIRT = () =>
    body2('M43.8,72.0 Q50,73.2 56.2,72.0 Q58.6,84 59.2,97 Q50,99.5 40.8,97 Q41.4,84 43.8,72.0 Z', ARM) +
    '<path d="M41.0,96.6 Q50,99.0 59.0,96.6" stroke="' + GOLD + '" stroke-width=".7" fill="none" opacity=".9"/>' +
    strand('M46.5,74.0 Q45.8,86 45.2,96.5', ARM_D, .6) +
    strand('M53.5,74.0 Q54.2,86 54.8,96.5', ARM_D, .6) +
    strand('M50,74.5 Q50,86 50,97.5', ARM_D, .5);
  // КИРАС: пластина по торсу (грудь канона НЕ рисуется — dd-chest не
  // вызывается, правило «за одеждой — не поверх»); золотая окантовка ворота,
  // под груью и талии; наплечники — пластины по дельтоидам; тассеты —
  // на бёдрах с золотой кромкой
  const ARMOR_T = () =>
    body2('M42.6,55.2 Q45.0,54.0 47.6,53.4 Q50,54.2 52.4,53.4 Q55.0,54.0 57.4,55.2 Q58.0,57.8 57.8,61.0 Q57.4,64.5 57.0,67.0 Q56.4,70.0 55.8,72.5 L44.2,72.5 Q43.6,70.0 43.0,67.0 Q42.6,64.5 42.2,61.0 Q42.0,57.8 42.6,55.2 Z', ARM) +
    '<path d="M44.6,55.0 Q47.2,54.2 50,54.8 Q52.8,54.2 55.4,55.0" stroke="' + GOLD + '" stroke-width=".7" fill="none" opacity=".9"/>' +
    '<path d="M43.4,62.6 Q46.6,64.6 49.8,63.0 M50.2,63.0 Q53.4,64.6 56.6,62.6" stroke="' + GOLD + '" stroke-width=".6" fill="none" opacity=".85"/>' +
    '<path d="M44.2,72.5 L55.8,72.5" stroke="' + GOLD + '" stroke-width=".8" fill="none" opacity=".9"/>' +
    body2('M44.0,58.0 Q46.4,62.4 49.4,59.6 Q46.4,61.6 44.0,58.0 Z', ARM_D) +
    body2('M56.0,58.0 Q53.6,62.4 50.6,59.6 Q53.6,61.6 56.0,58.0 Z', ARM_D) +
    body2('M41.4,54.8 Q43.2,53.9 44.8,54.9 Q45.2,57.6 44.6,60.4 Q43.0,61.2 41.5,60.4 Q40.9,57.6 41.4,54.8 Z', ARM) +
    '<path d="M41.5,60.2 Q43.0,61.0 44.6,60.2" stroke="' + GOLD + '" stroke-width=".6" fill="none" opacity=".85"/>' +
    body2('M58.6,54.8 Q56.8,53.9 55.2,54.9 Q54.8,57.6 55.4,60.4 Q57.0,61.2 58.5,60.4 Q59.1,57.6 58.6,54.8 Z', ARM) +
    '<path d="M55.4,60.2 Q57.0,61.0 58.5,60.2" stroke="' + GOLD + '" stroke-width=".6" fill="none" opacity=".85"/>' +
    // КРУГ 77б: тассеты затемнены в ARM_D — под юбкой того же тона они
    // терялись в ткани и читались мёртвым слоем; тёмная пластина + золотая
    // кромка читаются на красном полотне юбки
    body2('M42.2,86.5 Q45.8,86.2 49.4,86.5 Q49.8,91.0 49.4,96.5 Q45.8,97.0 42.4,96.5 Q41.8,91.0 42.2,86.5 Z', ARM_D) +
    '<path d="M42.4,96.3 Q45.8,96.8 49.4,96.3" stroke="' + GOLD + '" stroke-width=".6" fill="none" opacity=".85"/>' +
    body2('M50.6,86.5 Q54.2,86.2 57.8,86.5 Q58.2,91.0 57.6,96.5 Q54.2,97.0 50.6,96.5 Q50.2,91.0 50.6,86.5 Z', ARM_D) +
    '<path d="M50.6,96.3 Q54.2,96.8 57.6,96.3" stroke="' + GOLD + '" stroke-width=".6" fill="none" opacity=".85"/>';
  // НАКОЛЕННИКИ, ПОНОЖИ и САПОГИ золотые (референс). КРУГ 77: левая наруча
  // УБРАНА (диск щита закрывал левое предплечье); ремень на бедре («красный
  // квадратик») ПЕРЕНЕСЁН на колени как НАКОЛЕННИКИ. КРУГ 98 (вердикт:
  // «доспех на руке остается висеть в воздухе»): правая НАРУЧА перенесена
  // В ГРУППУ dd-arm-r (прыгает с рукой); здесь — только статичная броня ног
  const ARMOR_L = () =>
    body2('M42.7,106.0 Q44.5,105.5 46.3,106.0 Q46.5,109.8 46.3,113.6 Q44.5,114.1 42.8,113.6 Q42.5,109.8 42.7,106.0 Z', ARM) +
    '<path d="M42.9,113.4 Q44.5,113.9 46.2,113.4" stroke="' + GOLD + '" stroke-width=".55" fill="none" opacity=".85"/>' +
    body2('M53.7,106.0 Q55.5,105.5 57.3,106.0 Q57.5,109.8 57.3,113.6 Q55.5,114.1 53.8,113.6 Q53.5,109.8 53.7,106.0 Z', ARM) +
    '<path d="M53.9,113.4 Q55.5,113.9 57.2,113.4" stroke="' + GOLD + '" stroke-width=".55" fill="none" opacity=".85"/>' +
    body2('M42.6,118.5 Q44.2,118.0 45.8,118.5 Q46.0,126 45.8,132.5 Q44.2,133.0 42.7,132.5 Q42.4,126 42.6,118.5 Z', GOLD) +
    '<path d="M42.7,122.0 Q44.2,121.6 45.7,122.0 M42.7,128.0 Q44.2,127.6 45.7,128.0" stroke="' + ARM_D + '" stroke-width=".5" fill="none"/>' +
    '<path d="M42.7,118.8 Q44.2,118.3 45.7,118.8" stroke="' + GOLD_L + '" stroke-width=".5" fill="none" opacity=".8"/>' +
    body2('M54.2,118.5 Q55.8,118.0 57.4,118.5 Q57.6,126 57.4,132.5 Q55.8,133.0 54.3,132.5 Q54.0,126 54.2,118.5 Z', GOLD) +
    '<path d="M54.3,122.0 Q55.8,121.6 57.3,122.0 M54.3,128.0 Q55.8,127.6 57.3,128.0" stroke="' + ARM_D + '" stroke-width=".5" fill="none"/>' +
    '<path d="M54.3,118.8 Q55.8,118.3 57.3,118.8" stroke="' + GOLD_L + '" stroke-width=".5" fill="none" opacity=".8"/>' +
    body2('M40.6,132.6 Q42.6,131.8 44.8,132.6 Q46.0,134.5 44.8,136 L40.6,136 Q40.2,134.3 40.6,132.6 Z', GOLD) +
    body2('M59.4,132.6 Q57.4,131.8 55.2,132.6 Q54.0,134.5 55.2,136 L59.4,136 Q59.8,134.3 59.4,132.6 Z', GOLD);
  // КРУГ 79: ХВАТ — фаланги-валики и большой палец кулака ПОСЛЕ копья
  // (древко на переднем плане, пальцы поверх него); масса ладони осталась
  // в ARMS за древком — ладонь сзади, пальцы сверху = анатомичный хват
  const GRIP = () =>
    strand('M58.6,77.9 Q60.6,77.5 62.6,78.1', 'rgba(44,39,30,.38)', .5) +
    strand('M58.7,79.5 Q60.7,79.1 62.7,79.7', 'rgba(44,39,30,.38)', .5) +
    strand('M58.8,81.1 Q60.8,80.7 62.6,81.3', 'rgba(44,39,30,.38)', .5) +
    strand('M58.5,77.0 Q60.5,76.6 62.5,77.2', SKIN, 1.3) +
    strand('M58.6,78.7 Q60.6,78.3 62.6,78.9', SKIN, 1.3) +
    strand('M58.7,80.3 Q60.7,79.9 62.5,80.5', SKIN, 1.2) +
    strand('M58.3,78.6 Q60.0,80.0 61.8,79.4', SKIN, 1.3) +
    strand('M58.4,79.6 Q60.0,80.9 61.6,80.2', 'rgba(44,39,30,.35)', .5) +
    strand('M61.9,76.4 Q62.6,78.4 62.1,80.6', LT2, .5);

  // ── СБОРКА (круг 81): тень → волосы сзади (хвост) → ноги → таз → торс →
  // юбка → кирас/наплечники/тассеты → руки → наручи/наколенники/поножи →
  // ЩИТ В ЛЕВОЙ РУКЕ НА ПЕРЕДНЕМ ПЛАНЕ (диск ПОВЕРХ кисти: вердикт «рука
  // отображается поверх щита» — кисть и её пальцы за диском, штрихи обхвата
  // внутри SHIELD_L поверх диска) → голова → КОПЬЁ НА ПЕРЕДНЕМ ПЛАНЕ →
  // ХВАТ (пальцы кулака поверх древка); CHEST() НЕ вызывается (грудь под
  // бронёй)
  // КРУГ 60: ГОЛОВА + ВОЛОСЫ СЗАДИ опущены ОДНОЙ группой translate(0,1.5)
  const ELF2 = (expr = 'calm') => sh(26) +
    '<g transform="translate(0,1.5)">' + HAIR_BACK() + '</g>' +
    LEGS() +
    HIPS() +
    TORSO() +
    SKIRT() +
    ARMOR_T() +
    ARMS() +
    ARMOR_L() +
    SHIELD_L() +
    '<g transform="translate(0,1.5)">' + HEAD(expr) + '</g>' +
    SPEAR() +
    GRIP();

  const ART = {
    'elf-crimson': () => ELF2('calm')
  };

  window.SpritesElfCrimson = {
    has: k => !!ART[k],
    inner: k => (ART[k] ? ART[k]() : ''),
    keys: Object.keys(ART)
  };
})();
})();

// ===== sprites-elf-militia.js (verbatim module copy, updated circle 99 mirror + circle 100 face; MILITIA-SPRITE-UPDATE-20261224R) =====
(function () {
'use strict';

const SpritesElfMilitia = (function () {
  // ── helper-конструкторы (1:1 из js/sprites.js) ──
  const sh = (rx = 32, cx = 50) =>
    `<ellipse cx="${cx}" cy="136" rx="${rx}" ry="5" fill="url(#ddShadow)"/>`;
  const limb = (d, w = 7, c = '#17110b') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const body2 = (d, f = '#1d150d') => `<path d="${d}" fill="${f}"/>`;
  const rim = (d, o = 0.5) =>
    `<path d="${d}" fill="none" stroke="#9a6a28" stroke-width="1.1" opacity="${o}" stroke-linecap="round"/>`;
  const stitch = (d, c = 'rgba(154,106,40,.45)') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width=".8" stroke-dasharray="2.4 2.2"/>`;
  const rivet = (x, y, c = '#8a6a30') => `<circle cx="${x}" cy="${y}" r=".9" fill="${c}" opacity=".9"/>`;
  const buckle = (x, y, w = 5.4, h = 4.2, c = '#8a6a30') =>
    `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="1" fill="rgba(10,7,4,.6)" stroke="${c}" stroke-width="1"/>`;
  const strand = (d, c = '#0f0a06', w = 1.3) =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  // палитра ополченца: кожа ЧЕЛОВЕЧЕСКАЯ (тёплый светлый беж — на ступень
  // теплее и светлее дроу-канона); волосы БЛОНДИНКА (тёплая золотистая
  // гамма вместо серебряной); туника — мшистая зелень ПЕРВОЙ ВЕРСИИ
  const SKIN = '#c9a284', SKIN_D = '#a67f5f', SKIN_L = '#dcbba0', SKIN_E = '#b58f6e';
  const HAIR = '#d9b569', HAIR_L = '#f0d9a0', HAIR_M = '#b8934e', HAIR_SH = '#8f7440';
  const TN = '#28301d', TN_D = '#151b0e', TN_L = '#3d4a2b';
  const BOOT = '#211910';
  const ICE = '#9fd8f2';
  // контракты рук: пивоты/тайминги как у гуманоидов игры
  const TL = 'transform-origin:40px 58px;animation-duration:14.9s;animation-delay:-5.6s';
  const TR = 'transform-origin:60px 58px;animation-duration:16.7s;animation-delay:-3.4s';

  // ── ноги: эстетичный канон итерации 20 (LEGS_B лучницы): тонкий ствол с
  // икроножной кривой, угол кнутри к щиколотке, утончённая стопа
  const LEGS_M = () =>
    sh(22) +
    body2('M41.6,96.6 L46.4,96.6 Q46.9,104 46.1,111.5 Q45.3,119 44.9,126.5 L45.0,132.4 Q45.2,135.2 44.2,136 L39.8,136 L40.1,133.6 Q40.6,132.3 41.6,132.0 L41.9,124.5 Q41.5,112 41.6,96.6 Z', BOOT) +
    rivet(43.9, 110) +
    '<path d="M41.6,96.6 Q41.5,112 41.9,124.5 L41.6,132" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".34"/>' +
    body2('M58.4,96.6 L53.6,96.6 Q53.1,104 53.9,111.5 Q54.7,119 55.1,126.5 L55.0,132.4 Q54.8,135.2 55.8,136 L60.2,136 L59.9,133.6 Q59.4,132.3 58.4,132.0 L58.1,124.5 Q58.5,112 58.4,96.6 Z', BOOT) +
    rivet(56.1, 110) +
    rim('M58.4,96.6 Q58.5,112 58.1,124.5 L58.4,132', .45);

  // ── юбка-туника: от пояса 42.8-57.2, лёгкое A-линия-расклешение до
  // волнистого подола 96.8 (поверх верха сапог — бёдра не открываются);
  // тональные пластины вдоль кромок + стёжка подола + складки
  const SKIRT = () =>
    body2('M42.8,74.2 Q50,77.4 57.2,74.2 L58.8,86 Q58.4,93.5 56.5,96.8 Q53,96.2 50,96.4 Q47,96.2 43.5,96.8 Q41.6,93.5 41.2,86 Z', TN) +
    body2('M43,76 Q41.8,86 42.6,94.5 Q43.4,96 44.6,96.4 Q42.4,90 43.6,77.6 Z', 'rgba(10,7,5,.35)') +
    body2('M57,76 Q58.2,86 57.4,94.5 Q56.6,96 55.4,96.4 Q57.6,90 56.4,77.6 Z', 'rgba(122,142,88,.18)') +
    stitch('M43.6,94.8 Q50,97.6 56.4,94.8', 'rgba(201,196,176,.22)') +
    '<path d="M46.4,88 L45.8,95 M53.6,88 L54.2,95" stroke="rgba(10,7,5,.4)" stroke-width=".8" fill="none"/>' +
    rim('M58.8,86 Q58.4,93.5 56.5,96.8', .4);

  // ── затылочный каскад блонда (канон пышности итерации 20): левая в
  // тени, правая в свете факела, волнистые края + складки
  const HAIR_BACK = () =>
    body2('M41.8,31.6 Q36.4,43 37.6,55 Q36.6,62 39.4,67.6 L44.8,64.2 Q41.6,50 44,33.6 Z', HAIR_SH) +
    body2('M58.2,31.6 Q63.6,43 62.4,55 Q63.4,62 60.6,67.6 L55.2,64.2 Q58.4,50 56,33.6 Z', HAIR) +
    '<path d="M41.8,31.6 Q36.4,43 37.6,55 Q36.6,62 39.4,67.6" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".3"/>' +
    '<path d="M58.2,31.6 Q63.6,43 62.4,55 Q63.4,62 60.6,67.6" stroke="#d8d3c2" stroke-width="1" fill="none" opacity=".4"/>' +
    '<path d="M40.4,40 Q39,48 40,56 Q39.2,61 40.8,65.4" stroke="rgba(10,7,5,.35)" stroke-width=".8" fill="none"/>' +
    '<path d="M59.6,40 Q61,48 60,56 Q60.8,61 59.2,65.4" stroke="rgba(240,217,160,.4)" stroke-width=".8" fill="none"/>';

  // ── ГОЛОВА: канон лица круга 55 (БЕЗ МАКИЯЖА) + пышная блонд-крона и
  // локон-каскады; rim-штрихи ГОЛИХ бёдер убраны (туника закрывает бёдра —
  // линии поверх туники были бы «не в цвет»). КРУГ 100 (директива:
  // «приведи к стандарту (меньше косметике, уже губы)»): РУМЯНЕЦ УБРАН —
  // вместо розовых эллипсов канонные скулы-пластины (серо-земляной тон
  // book-c/дуэлянт); ГУБЫ УЖЕ И ПРИВЕДЕНЫ К КАНОНУ: ширина 4.2 вместо 5.2,
  // цвет = предсмешанная тень тона кожи #826b56 (розовый ЗАПРЕЩЁН), верхняя
  // линия #4a4335 .7, ТРЕТИЙ подгубный штрих УБРАН (дубль). Экспрессии:
  // две группы dd-face-calm / dd-face-smile (брови + ресницы + губы),
  // кросс-фейд opacity на витрине (длинный цикл — «не крипово»)
  const HEADM = () =>
    '<g class="dd-ear-l">' +
    body2('M46.2,32.8 Q39.8,29.4 33.8,27 Q40.6,33.8 47,41.2 Z', SKIN_E) +
    '<path d="M44.8,33.8 Q39.8,31.2 35.8,29.2" stroke="#3a362e" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '<path d="M47,41.2 Q40.6,33.8 33.8,27" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".32"/>' +
    '</g><g class="dd-ear-r">' +
    body2('M53.8,32.8 Q60.2,29.4 66.2,27 Q59.4,33.8 53,41.2 Z', SKIN) +
    '<path d="M55.2,33.8 Q60.2,31.2 64.2,29.2" stroke="#4a4335" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    rim('M53.8,32.8 Q60.2,29.4 66.2,27', .42) +
    '</g>' +
    body2('M43,38.4 Q42.6,30 50,29.4 Q57.4,30 57,38.4 Q56.7,45.2 53.4,48.8 L50,52 L46.6,48.8 Q43.3,45.2 43,38.4 Z', SKIN) +
    body2('M43.5,36.4 Q43,42.4 45.5,47.8 Q43.5,43.2 44,37.8 Z', SKIN_D) +
    body2('M56.3,34 Q57.9,40 56.5,46.6 Q58.3,40.4 57.5,34.4 Z', SKIN_L) +
    // КРУГ 100: скулы-пластины вместо румянца (канон 55: румянец ЗАПРЕЩЁН)
    '<ellipse cx="45.9" cy="44.2" rx="1.7" ry="1.15" fill="rgba(132,123,105,.3)" transform="rotate(-14 45.9 44.2)"/>' +
    '<ellipse cx="54.1" cy="44.2" rx="1.7" ry="1.15" fill="rgba(132,123,105,.35)" transform="rotate(14 54.1 44.2)"/>' +
    // пышная крона блонда: выше и шире, волнистый край, пробор, блики
    body2('M40.6,35.4 Q40.8,26.8 50,26.4 L50,31.2 Q45.2,31 40.6,35.4 Z', HAIR) +
    body2('M59.4,35.4 Q59.2,26.8 50,26.4 L50,31.2 Q54.8,31 59.4,35.4 Z', HAIR_L) +
    '<path d="M50,26.6 L50,31.4" stroke="#8f7440" stroke-width=".8" fill="none"/>' +
    '<path d="M43.4,29.6 Q46.4,27.9 49.2,28.7" stroke="#f0d9a0" stroke-width=".9" fill="none" opacity=".55"/>' +
    '<path d="M56.6,29.6 Q53.6,27.9 50.8,28.7" stroke="#f8ecc4" stroke-width=".9" fill="none" opacity=".5"/>' +
    '<path d="M44.6,27.8 Q46.6,26.7 48.6,27.4 M51.4,27.4 Q53.4,26.7 55.4,27.8" stroke="#b8934e" stroke-width=".7" fill="none" opacity=".6"/>' +
    '<ellipse cx="46.7" cy="39.4" rx="3.5" ry="2.3" fill="#9fd8f2" opacity=".14"/>' +
    '<ellipse cx="53.3" cy="39.4" rx="3.5" ry="2.3" fill="#9fd8f2" opacity=".14"/>' +
    '<ellipse cx="46.7" cy="39.4" rx="2.3" ry="1.5" fill="#9fd8f2" opacity=".3"/>' +
    '<ellipse cx="53.3" cy="39.4" rx="2.3" ry="1.5" fill="#9fd8f2" opacity=".3"/>' +
    '<path d="M44.1,39.3 Q46.6,37.7 49.1,39.1 Q46.6,40.9 44.1,39.3 Z" fill="#1c1a15"/>' +
    '<path d="M50.9,39.1 Q53.4,37.7 55.9,39.1 Q53.4,40.9 50.9,39.3 Z" fill="#1c1a15"/>' +
    '<circle cx="46.7" cy="39.4" r="1.25" fill="#9fd8f2"/>' +
    '<circle cx="53.3" cy="39.4" r="1.25" fill="#9fd8f2"/>' +
    '<circle cx="46.7" cy="39.4" r=".62" fill="#eaf9ff"/>' +
    '<circle cx="53.3" cy="39.4" r=".62" fill="#eaf9ff"/>' +
    '<circle cx="46.2" cy="38.9" r=".34" fill="#ffffff"/>' +
    '<circle cx="53.4" cy="38.9" r=".34" fill="#ffffff"/>' +
    body2('M49.6,41.8 L50.4,41.8 L50,44.2 Z', SKIN_D) +
    '<path d="M49,44.7 Q50,45.4 51,44.7" stroke="#3a362e" stroke-width=".6" fill="none"/>' +
    // КРУГ 100: ДВЕ ГРУППЫ ЭКСПРЕССИЙ (кросс-фейд opacity на витрине):
    // спокойное лицо (брови + ресницы с уголками + узкие канонные губы)
    '<g class="dd-face-calm">' +
    strand('M44.8,37.4 Q46.6,36.1 48.2,37.2', '#b8934e', .9) +
    strand('M51.8,37.2 Q53.4,36.1 55.2,37.4', '#b8934e', .9) +
    '<path d="M44.2,38.9 Q46.6,37.6 48.9,38.8 M51.1,38.8 Q53.4,37.6 55.8,38.9" stroke="#14120e" stroke-width=".95" fill="none"/>' +
    '<path d="M44.1,39.1 L42.7,38.1 M55.9,39.1 L57.3,38.1" stroke="#14120e" stroke-width=".8" fill="none"/>' +
    '<path d="M47.9,46.9 Q49,46.4 50,46.8 Q51,46.4 52.1,46.9" stroke="#4a4335" stroke-width=".7" fill="none"/>' +
    body2('M48,47.2 Q50,49.2 52,47.2 Q50,48.4 48,47.2 Z', '#826b56') +
    '</g>' +
    // мягкая улыбка: брови выше и мягче, ресницы ровнее (уголки не вниз),
    // уголки губ ВВЕРХ — тот же канон-цвет и ширина
    '<g class="dd-face-smile">' +
    strand('M44.8,37.0 Q46.6,35.8 48.2,36.9', '#b8934e', .9) +
    strand('M51.8,36.9 Q53.4,35.8 55.2,37.0', '#b8934e', .9) +
    '<path d="M44.2,38.7 Q46.6,37.4 48.9,38.6 M51.1,38.6 Q53.4,37.4 55.8,38.7" stroke="#14120e" stroke-width=".95" fill="none"/>' +
    '<path d="M47.7,46.5 Q50,47.3 52.3,46.5" stroke="#4a4335" stroke-width=".7" fill="none"/>' +
    body2('M48.1,47.4 Q50,49.6 51.9,47.4 Q50,48.6 48.1,47.4 Z', '#826b56') +
    '</g>' +
    // пряди у лица + волнистые локон-каскады с подворотами (блонд)
    strand('M44.8,31.2 Q43.2,36.8 43.8,43.4', HAIR_M, 1.7) +
    strand('M55.2,31.2 Q56.8,36.8 56.2,43.4', HAIR, 1.7) +
    strand('M46.8,30.4 Q45.4,34.8 45.8,40.2', 'rgba(240,217,160,.55)', .9) +
    strand('M53.2,30.4 Q54.6,34.8 54.2,40.2', 'rgba(248,236,196,.5)', .9) +
    strand('M56.8,31.4 Q60.6,39 59,47 Q57.8,53.5 60,59.5', HAIR, 1.8) +
    strand('M60,59.5 Q61.2,62 59.6,63.6', HAIR, 1.2) +
    strand('M58.2,33 Q61.4,42 60,50 Q59,55 60.8,58.4', HAIR_L, .8) +
    strand('M43.2,31.4 Q39.6,39 41.2,47 Q42.4,52.5 40.4,57.5', HAIR_M, 1.6) +
    strand('M40.4,57.5 Q39.2,60 40.6,61.8', HAIR_M, 1.1) +
    // читаемость: тёплый rim справа + холодная кромка слева (по краям
    // туники и лица; кромок голых бёдер НЕТ — туника закрывает бёдра)
    rim('M56.9,31.6 Q58.5,38 57.1,45', .4);

  // ── ЛУК (общая геометрия лучницы): центр кисти (20,63)
  const BOW = () =>
    '<path d="M27,22 Q13,63 27,104" fill="none" stroke="#4a3618" stroke-width="2.6" stroke-linecap="round"/>' +
    '<path d="M26,24 Q12.6,63 26,102" fill="none" stroke="#6a5024" stroke-width=".7" stroke-linecap="round" opacity=".5"/>' +
    '<path d="M27,22 Q29.6,18.4 28,14.6" fill="none" stroke="#4a3618" stroke-width="1.9" stroke-linecap="round"/>' +
    '<path d="M27,104 Q29.6,107.6 28,111.4" fill="none" stroke="#4a3618" stroke-width="1.9" stroke-linecap="round"/>' +
    '<path d="M28,14.6 L28,111.4" stroke="#cfc8b0" stroke-width=".6" fill="none" opacity=".75"/>' +
    '<rect x="-1.5" y="-1.5" width="3" height="3" transform="translate(21.8,42.5) rotate(45)" fill="#c9c4b0" opacity=".85"/>' +
    '<rect x="-1.5" y="-1.5" width="3" height="3" transform="translate(21.8,83.5) rotate(45)" fill="#c9c4b0" opacity=".85"/>' +
    rim('M25.9,23.4 Q19.6,37 18.6,51', .4) +
    '<path d="M19.4,72 Q21,88 26.2,101.6" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".3"/>';

  // ── РУКИ лучницы: голая кожа человеческая (канон модуля); лук и наручи.
  // thin (итерация 2; директива 2026-12-23: «сделай лучницам руки тоньше»):
  // ствол УЩЕЛЁН — подложка 5.4→4.2, кожа 4.4→3.4 (кисти/пальцы/наручи/
  // лук не тронуты); thin=false = итерация 1 байт-в-байт (ключ v1)
  const ARMS = () =>
    '<g class="dd-arm-l" style="' + TL + '">' +
    BOW() +
    limb('M40,58 L33,66 L26,63', 5.4, SKIN_D) +
    limb('M40,58 L33,66 L26,63', 4.4, SKIN) +
    rim('M40.6,56.6 L33.8,64.4', .4) +
    rim('M33.2,64.2 L26.8,61.6', .4) +
    body2('M27,61.6 L32.4,60.4 L33.6,64.6 L28.2,66 Z', '#33240f') +
    '<path d="M27.4,61.4 L32.6,60.4" stroke="rgba(154,106,40,.4)" stroke-width=".8" fill="none"/>' +
    rivet(30.6, 63) +
    body2('M18.6,58.6 L23,59 L22.6,67.4 L18.2,67 Z', '#33240f') +
    '<path d="M18.7,61.4 L23,61.8 M18.5,64.4 L22.8,64.8" stroke="#241a10" stroke-width=".8" fill="none"/>' +
    body2('M21,60 Q24.2,58.6 26.6,60.9 Q27.4,64.3 24.8,66.1 Q21.2,65.6 20.2,62.7 Z', SKIN) +
    body2('M20.6,63 Q22.6,65.4 25.2,65.6 Q22.2,66 20.4,64.2 Z', SKIN_D) +
    '<path d="M21.6,61.2 L26.2,60.6 M21.4,62.8 L26.4,62.3 M22,64.4 L26,64" stroke="#a67f5f" stroke-width=".7" fill="none" stroke-linecap="round"/>' +
    '<path d="M21.8,60 Q23.8,59.2 25.6,60.2" stroke="rgba(240,217,160,.4)" stroke-width=".7" fill="none"/>' +
    '</g>' +
    '<g class="dd-arm-r" style="' + TR + '">' +
    limb('M60,58 L64.8,68 L65.2,77.6', 5.4, SKIN_D) +
    limb('M60,58 L64.8,68 L65.2,77.6', 4.4, SKIN) +
    rim('M61.8,59.4 L66,68.4', .45) +
    body2('M62.8,71 L68,70.4 L68.4,75.4 L63.2,76 Z', '#33240f') +
    '<path d="M63.2,70.8 L68,70.4" stroke="rgba(154,106,40,.4)" stroke-width=".8" fill="none"/>' +
    rivet(65.6, 73) +
    body2('M62.8,77.6 Q66.2,76.6 68,79.4 Q67.4,83 64.6,83.8 Q62,81.2 62.8,77.6 Z', SKIN) +
    '<path d="M63.4,82.4 L62.9,87.4 M65.1,83.1 L65.1,88.2 M66.8,82.9 L67.3,87.8 M68.3,82.2 L69.2,86.8" stroke="#a67f5f" stroke-width="1.1" fill="none" stroke-linecap="round"/>' +
    '<path d="M63.4,82.4 L62.9,87.4 M65.1,83.1 L65.1,88.2 M66.8,82.9 L67.3,87.8 M68.3,82.2 L69.2,86.8" stroke="#c9a284" stroke-width=".7" fill="none" stroke-linecap="round"/>' +
    '</g>';

  const ARMS_THIN = () =>
    '<g class="dd-arm-l" style="' + TL + '">' +
    BOW() +
    body2('M40.4,55.4 Q43.6,55.0 44.4,58.4 Q43.6,61.6 40.8,61.4 Q38.9,58.4 40.4,55.4 Z', SKIN) +
    limb('M40,58 L33,66 L26,63', 4.2, SKIN_D) +
    limb('M40,58 L33,66 L26,63', 3.4, SKIN) +
    rim('M40.4,57.0 L33.6,64.6', .4) +
    rim('M33.0,64.4 L26.6,61.8', .4) +
    body2('M28.4,61.6 L32.4,63.4 L30.6,67.4 L26.6,65.6 Z', '#33240f') +
    '<path d="M28.6,61.9 L32.2,63.6" stroke="rgba(154,106,40,.4)" stroke-width=".8" fill="none"/>' +
    rivet(29.5, 64.5) +
    body2('M18.6,58.6 L23,59 L22.6,67.4 L18.2,67 Z', '#33240f') +
    '<path d="M18.7,61.4 L23,61.8 M18.5,64.4 L22.8,64.8" stroke="#241a10" stroke-width=".8" fill="none"/>' +
    body2('M20.8,60.6 Q23.8,59.4 26.0,61.4 Q26.8,64.4 24.4,65.9 Q21.2,65.4 20.4,62.9 Z', SKIN) +
    body2('M20.6,63.2 Q22.6,65.4 25.0,65.6 Q22.2,66.0 20.4,64.4 Z', SKIN_D) +
    '<path d="M21.6,61.2 L26.2,60.6 M21.4,62.8 L26.4,62.3 M22,64.4 L26,64" stroke="#a67f5f" stroke-width=".7" fill="none" stroke-linecap="round"/>' +
    '<path d="M21.8,60 Q23.8,59.2 25.6,60.2" stroke="rgba(240,217,160,.4)" stroke-width=".7" fill="none"/>' +
    '</g>' +
    '<g class="dd-arm-r" style="' + TR + '">' +
    body2('M59.6,55.4 Q56.4,55.0 55.6,58.4 Q56.4,61.6 59.2,61.4 Q61.1,58.4 59.6,55.4 Z', SKIN) +
    limb('M60,58 Q61.8,63.2 63.0,67.8 Q63.8,72.6 63.4,77.4', 4.2, SKIN_D) +
    limb('M60,58 Q61.8,63.2 63.0,67.8 Q63.8,72.6 63.4,77.4', 3.4, SKIN) +
    rim('M61.2,59.0 Q62.6,63.4 63.9,67.6', .45) +
    body2('M61.1,75.9 L60.9,71.3 L65.3,71.2 L65.5,75.8 Z', '#33240f') +
    '<path d="M61.1,71.6 L65.3,71.5" stroke="rgba(154,106,40,.4)" stroke-width=".8" fill="none"/>' +
    rivet(63.2, 73.5) +
    // (тонкая тёмная подложка + кожа-ядро, round-cap) — не когти и не
    // «гребень»; корни ПОД маской кисти (крепление), мягкие арки кисти
    // внутрь, длины разведены (средний длиннее, мизинец короткий), большой
    // палец по внутренней кромке и потоньше; ладонь утончена, крона У
    // запястья УЗЕНА до 61.6-64.9 при костяшках 60.2-65.9 (запястье у́же
    // костяшек — кисть на черенке; координаты после сдвига руки к телу),
    // корни всех пальцев ПОД маской, тень по внутренней кромке, блик по
    // правой
    '<path d="M61.8,80.6 Q61.0,83.0 60.9,85.6 M63.3,81.0 Q62.7,84.6 63.2,88.4 M64.8,80.8 Q64.6,84.0 65.4,87.0 M64.9,80.2 Q65.6,82.4 66.3,84.8" stroke="' + SKIN_D + '" stroke-width="1.15" fill="none" stroke-linecap="round"/>' +
    '<path d="M60.9,78.4 Q59.9,80.0 59.6,82.2" stroke="' + SKIN_D + '" stroke-width="1" fill="none" stroke-linecap="round"/>' +
    '<path d="M61.8,80.6 Q61.0,83.0 60.9,85.6 M63.3,81.0 Q62.7,84.6 63.2,88.4 M64.8,80.8 Q64.6,84.0 65.4,87.0 M64.9,80.2 Q65.6,82.4 66.3,84.8" stroke="' + SKIN + '" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '<path d="M60.9,78.4 Q59.9,80.0 59.6,82.2" stroke="' + SKIN + '" stroke-width=".65" fill="none" stroke-linecap="round"/>' +
    body2('M61.6,77.0 Q64.0,76.4 64.9,78.6 Q65.9,81.8 62.9,83.5 Q60.4,82.3 60.2,79.5 Q60.6,77.8 61.6,77.0 Z', SKIN) +
    body2('M60.9,78.6 Q60.5,81.0 61.4,82.9 Q60.2,81.2 60.4,78.8 Z', SKIN_D) +
    '<path d="M64.6,78.0 Q65.4,80.0 64.8,82.2" stroke="rgba(240,217,160,.35)" stroke-width=".6" fill="none"/>' +
    '</g>';

  // ── ТОРС: корсаж туники ПО ТЕКУЩЕЙ ФИГУРЕ (плечи 44/56, талия 44.8/55.2
  // на пупке), грудь §4 поверх ткани (верх гладкий, прорисовка внизу) в
  // группе dd-chest, корсажная панель со шнуровкой-крестами ПЕРВОЙ ВЕРСИИ,
  // наплечники, пояс с подсумком, перевязь, стрелы, чистая шея
  const TORSO = () =>
    body2('M44,53.8 Q50,54.8 56,53.8 L57.8,63 Q56,68.4 55.2,73 Q54.9,76 55.2,78 L44.8,78 Q45.1,76 44.8,73 Q44,68.4 42.2,63 Z', TN) +
    body2('M44.4,55.6 Q43,63 43.6,71 Q44.2,75.6 45.6,77.6 Q43.6,72 44.4,64 Q44.4,58.6 45.6,56.2 Z', TN_D) +
    body2('M55.6,55.6 Q57,63 56.4,71 Q55.8,75.6 54.4,77.6 Q56.4,72 55.6,64 Q55.6,58.6 54.4,56.2 Z', TN_L) +
    '<path d="M45.6,54.4 Q50,56.2 54.4,54.4" stroke="' + TN_L + '" stroke-width=".7" fill="none" opacity=".6"/>' +
    // ── грудь §4 поверх туники: верх ГЛАДКИЙ; мягкие массы + под-грудные
    // дуги + средний шов (прорисовка только внизу — канон)
    '<g class="dd-chest">' +
    body2('M42.8,57.2 Q46.2,55.8 49.4,57.6 Q50.4,61.4 48.8,65 Q44.8,65.8 42.8,62.8 Q42,59.8 42.8,57.2 Z', 'rgba(10,7,5,.22)') +
    body2('M57.2,57.2 Q53.8,55.8 50.6,57.6 Q49.6,61.4 51.2,65 Q55.2,65.8 57.2,62.8 Q58,59.8 57.2,57.2 Z', 'rgba(122,142,88,.16)') +
    '<path d="M49.8,65 Q48.8,67.8 45.8,67.8 Q43,67.6 42.6,64.6" stroke="rgba(10,7,5,.45)" stroke-width=".8" fill="none"/>' +
    '<path d="M50.2,65 Q51.2,67.8 54.2,67.8 Q57,67.6 57.4,64.6" stroke="rgba(10,7,5,.45)" stroke-width=".8" fill="none"/>' +
    '<path d="M50,65.4 L50,67.6" stroke="rgba(10,7,5,.35)" stroke-width=".7" fill="none"/>' +
    '</g>' +
    // ── корсажная панель ПЕРВОЙ ВЕРСИИ: тёмная панель + серебряная
    // шнуровка-кресты + заклёпки у ворота
    body2('M47.6,56 L52.4,56 L52,76 L48,76 Z', '#1b2213') +
    stitch('M48.2,58.4 L51.8,62 M51.8,58.4 L48.2,62 M48.2,64.4 L51.8,68 M51.8,64.4 L48.2,68 M48.4,70 L51.6,73.4 M51.6,70 L48.4,73.4', 'rgba(201,196,176,.4)') +
    rivet(47.8, 56.6) + rivet(52.2, 56.6) +
    // ── наплечники ПЕРВОЙ ВЕРСИИ (левый в тени, правый в свете)
    body2('M39.8,54.6 Q42,50.6 46.6,51.4 L45.8,56.6 Q42.4,55.6 40.2,57.2 Z', TN_D) +
    '<path d="M39.8,54.6 Q42,50.6 46.6,51.4" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".28"/>' +
    rivet(43.4, 53.8) +
    body2('M60.2,54.6 Q58,50.6 53.4,51.4 L54.2,56.6 Q57.6,55.6 59.8,57.2 Z', TN) +
    rim('M60.2,54.6 Q58,50.6 53.4,51.4', .45) +
    rivet(56.6, 53.8) +
    // ── пояс с подсумком ПЕРВОЙ ВЕРСИИ (поверх юбки туники)
    '<rect x="42.8" y="77.4" width="14.4" height="4.4" rx="2" fill="#33240f"/>' +
    buckle(50, 79.6, 5.2, 4) +
    '<rect x="41.6" y="82" width="6.6" height="6.2" rx="1.6" fill="#241a10" stroke="#3a2a14" stroke-width=".9"/>' +
    '<path d="M41.6,84.4 L48.2,84.4" stroke="#3a2a14" stroke-width=".9" fill="none"/>' +
    // ── перевязь колчана: левое плечо → правое бедро
    '<path d="M44.6,55.4 L59.2,82.6" stroke="#33240f" stroke-width="2.8" fill="none" stroke-linecap="round"/>' +
    '<path d="M45,56.2 L58.7,81.8" stroke="rgba(154,106,40,.3)" stroke-width=".8" stroke-dasharray="2.4 2.2" fill="none"/>' +
    // ── стрелы колчана за спиной: три ствола, оперение двухтоновое
    '<path d="M57.8,50.5 L60.2,27.5" stroke="#4a3a20" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
    '<path d="M59,37 L61.2,37.4 L62,27 L59.8,26.6 Z" fill="#d9b569"/>' +
    '<path d="M60.7,26.8 L62,27 L61.2,37.4 L60.1,37.2 Z" fill="#8f7440"/>' +
    '<circle cx="60.2" cy="27.5" r=".8" fill="#f0d9a0"/>' +
    '<path d="M60.2,51 L63.6,25.6" stroke="#54421f" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
    '<path d="M61.6,35.2 L63.8,35.6 L64.8,25 L62.6,24.6 Z" fill="#e6c98a"/>' +
    '<path d="M63.5,24.8 L64.8,25 L63.8,35.6 L62.7,35.3 Z" fill="#8f7440"/>' +
    '<circle cx="63.6" cy="25.6" r=".8" fill="#f0d9a0"/>' +
    '<path d="M61.6,50.5 L65.8,29" stroke="#4a3a20" stroke-width="1.3" stroke-linecap="round" fill="none"/>' +
    '<path d="M63.4,37 L65.5,36.4 L67,27 L64.9,27.6 Z" fill="#d9b569"/>' +
    '<path d="M65.9,27.3 L67,27 L65.5,36.4 L64.4,36.1 Z" fill="#8f7440"/>' +
    '<circle cx="65.8" cy="29" r=".8" fill="#f0d9a0"/>' +
    // ── шея ЧИСТАЯ (канон §4: ноль горизонтальных меток)
    body2('M47.2,49.4 L46.6,56.2 Q50,57.6 53.4,56.2 L52.8,49.4 Q50,51.4 47.2,49.4 Z', SKIN) +
    body2('M47.2,49.4 L46.6,56.2 Q48,56.9 49,56.7 Q47.6,54 48,50.4 Z', SKIN_D) +
    body2('M52.8,49.4 L53.4,56.2 Q52,56.9 51,56.7 Q52.4,54 52,50.4 Z', SKIN_L);

  const ART = {
  'elf-militia': () => '<g transform="translate(100,0) scale(-1,1)">' +
    LEGS_M() + SKIRT() + HAIR_BACK() + TORSO() + HEADM() + ARMS_THIN() + '</g>'
  };

  return {
    has: k => !!ART[k],
    inner: k => (ART[k] ? ART[k]() : ''),
    keys: Object.keys(ART)
  };
})();

window.SpritesElfMilitia = SpritesElfMilitia;
})();
// ===== sprites-elf-duelist.js (verbatim module copy, cave of drow elves) =====
(function () {
'use strict';

const SpritesElfDuelist = (function () {
  // ── helper-конструкторы (1:1 из js/sprites.js) ──
  const sh = (rx = 32, cx = 50) =>
    `<ellipse cx="${cx}" cy="136" rx="${rx}" ry="5" fill="url(#ddShadow)"/>`;
  const limb = (d, w = 7, c = '#17110b') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const body2 = (d, f = '#1d150d') => `<path d="${d}" fill="${f}"/>`;
  const rim = (d, o = 0.5) =>
    `<path d="${d}" fill="none" stroke="#9a6a28" stroke-width="1.1" opacity="${o}" stroke-linecap="round"/>`;
  const rivet = (x, y, c = '#8a6a30') => `<circle cx="${x}" cy="${y}" r=".9" fill="${c}" opacity=".9"/>`;
  const strand = (d, c = '#0f0a06', w = 1.3) =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  // палитры: кожа и волосы — канон дроу; новые — чёрная одежда и сталь
  const SKIN = '#6b6355', SKIN_D = '#4a4335', SKIN_L = '#847b69', SKIN_E = '#57503f';
  const HAIR = '#a9a494', HAIR_L = '#cfcabb', HAIR_M = '#8d887a', HAIR_SH = '#6f6a5c';
  const EYE = '#9fd8f2';
  const COAT = '#171310', GARMENT = '#1a1512';
  const STEEL_D = '#26262b', STEEL_M = '#3f3f46', STEEL_L = '#6a6a72', STEEL_E = '#9aa0a8';
  // итерация 6: средний светлый тон стали для пластины наколенника
  const STEEL_C = '#52525b';
  const CHAIN = '#c9c4b0';
  // контракты рук: пивоты/тайминги как у гуманоидов игры
  const TL = 'transform-origin:40px 58px;animation-duration:14.9s;animation-delay:-5.6s';
  const TR = 'transform-origin:60px 58px;animation-duration:16.7s;animation-delay:-3.4s';

  // ═══ ТЕЛО: пальто-подкладка, волосы-задник, ноги, бёдра, торс, топ ═══
  const BODY = (lowBriefs, hipsRound, band = true) =>
    // ── тень и длинное пальто-подкладка: две тёмные панели за ногами до земли
    sh(26) +
    body2('M41.8,51.6 L33.6,116 L39.6,120 L45.2,58 Z', COAT) +
    body2('M41.8,51.6 L33.6,116 L36.4,118 L43.4,56 Z', '#100c09') +
    body2('M58.2,51.6 L66.4,116 L60.4,120 L54.8,58 Z', COAT) +
    body2('M58.2,51.6 L66.4,116 L63.6,118 L56.6,56 Z', '#100c09') +
    rim('M66.4,116 L60.4,120', .35) +
    body2('M44.6,50 Q50,47.6 55.4,50 L54.6,52.6 Q50,50.8 45.4,52.6 Z', COAT) +
    // ── волосы-задник: две массы до y≈96-100 + широкие растёкшиеся пряди
    body2('M42.4,33 Q37.6,58 39.4,92 L44.8,96 Q42.6,62 45,36 Z', HAIR_M) +
    body2('M57.6,33 Q62.4,58 60.6,92 L55.2,96 Q57.4,62 55,36 Z', HAIR) +
    body2('M42.6,36 Q34,62 30.4,96 L33.6,100 L36.4,100 Q39.6,66 45.4,40 Z', HAIR_SH) +
    body2('M57.4,36 Q66,62 69.6,96 L66.4,100 L63.6,100 Q60.4,66 54.6,40 Z', HAIR_M) +
    strand('M58,40 Q64,66 66.6,94', HAIR_L, .9) +
    '<path d="M42.6,36 Q34,62 30.4,96" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".3"/>' +
    body2(lowBriefs ? 'M47.6,87 L52.4,87 L51.6,106 L48.4,106 Z' : 'M47.6,88 L52.4,88 L51.6,106 L48.4,106 Z', SKIN_D) +
    strand('M50,94 L50,104', 'rgba(10,7,5,.4)', .7) +
    body2(hipsRound ? 'M48.6,73.8 L44.6,73.8 Q40.9,74.9 40.5,79.2 Q40.1,89 40.8,99 Q41.1,103.2 41.5,106 L47.9,106 Q48.4,96 48.6,86 Q48.7,79.8 48.6,73.8 Z' : 'M40.8,74 L48.4,74 L47.8,106 L40.8,106 Z', SKIN) +
    body2(hipsRound ? 'M40.6,86 Q40.2,96 40.9,104.4 L42.2,105.2 Q41.5,96 41.7,86.4 Z' : 'M40.8,88 L40.6,104 L42,105 Q41.4,96 42,88.6 Z', SKIN_D) +
    body2(hipsRound ? 'M40.8,97.6 L48,97.6 L47.8,100.8 L41,100.8 Z' : 'M40.4,97.6 L48,97.6 L47.8,100.8 L40.6,100.8 Z', GARMENT) +
    rivet(44, 99.2, CHAIN) +
    body2(hipsRound ? 'M41,102.8 L47.9,102.8 L47.7,105.6 L41.2,105.6 Z' : 'M40.7,102.8 L47.9,102.8 L47.7,105.6 L40.9,105.6 Z', GARMENT) +
    body2(hipsRound ? 'M51.4,73.8 L55.4,73.8 Q59.1,74.9 59.5,79.2 Q59.9,89 59.2,99 Q58.9,103.2 58.5,106 L52.1,106 Q51.6,96 51.4,86 Q51.3,79.8 51.4,73.8 Z' : 'M51.6,74 L59.2,74 L59.2,106 L52.2,106 Z', SKIN) +
    body2(hipsRound ? 'M59.4,86 Q59.8,96 59.1,104.4 L57.8,105.2 Q58.5,96 58.3,86.4 Z' : 'M59.2,88 L59.4,104 L58,105 Q58.6,96 58,88.6 Z', SKIN_D) +
    body2(hipsRound ? 'M52,97.6 L59.2,97.6 L59,100.8 L52.2,100.8 Z' : 'M52,97.6 L59.6,97.6 L59.4,100.8 L52.2,100.8 Z', GARMENT) +
    rivet(56, 99.2, CHAIN) +
    body2(hipsRound ? 'M52.1,102.8 L59,102.8 L58.8,105.6 L52.3,105.6 Z' : 'M52.1,102.8 L59.3,102.8 L59.1,105.6 L52.3,105.6 Z', GARMENT) +
    // поножи: манжета + наколенник с гребнем + голенище + носок
    // ── итерация 5 (директива: «сапоги похожи на копыта»): поножи перестроены
    //    в сапог: расклешённый манжет, наколенник с гребнем, голенище сужается
    //    к щиколотке, стопа с носком наружу и линией каблука
    // ── итерация 6 (директива: «текстуры поехали, детали не стыкуются»):
    //    поножи = ОДИН силуэт-путь (манжет + колено + голенище + стопа), без
    //    ступеней тонов по границам; тональные пластины идут ВДОЛЬ его кромок;
    //    стыки (манжет/колено/лодыжка/носок) — чёткие штрихи, а не сдвиг тона;
    //    наколенник — отдельная чистая пластина со своим гребнем
    body2('M40.2,106 L46.6,106 L46.3,111.5 L45.9,118 L44.8,129.5 L44.8,136 L39.2,136 L39.4,134.2 Q39.6,132.8 40.8,132.2 L41.5,129.5 L41.1,118 L40.5,111.5 Z', STEEL_M) +
    body2('M40.5,111.5 L41.6,111.5 L41.9,118 L42.3,129.5 L41.5,129.5 L41.1,118 Z', STEEL_D) +
    body2('M45.2,111.5 L46.3,111.5 L45.9,118 L44.8,129.5 L44.0,129.5 L45.1,118 Z', STEEL_L) +
    body2('M41.6,112.5 Q43.4,111.6 45.2,112.5 L45.0,117.5 Q43.4,118.8 41.8,117.5 Z', STEEL_C) +
    body2('M43.0,112.8 L43.8,112.8 L43.7,117.2 Q43.4,117.7 43.1,117.2 Z', STEEL_L) +
    '<path d="M40.45,109.6 L46.45,109.6" stroke="rgba(10,7,5,.5)" stroke-width=".7" fill="none"/>' +
    '<path d="M41.2,118.2 L45.8,118.2" stroke="rgba(10,7,5,.45)" stroke-width=".8" fill="none"/>' +
    '<path d="M41.6,129.8 L44.7,129.8" stroke="rgba(10,7,5,.45)" stroke-width=".8" fill="none"/>' +
    '<path d="M39.6,133.6 Q41.5,132.6 44.7,132.8" stroke="rgba(10,7,5,.4)" stroke-width=".7" fill="none"/>' +
    rim('M46.6,106 L46.3,111.5 L45.9,118 L44.8,129.5 L44.8,135', .4) +
    body2('M59.8,106 L53.4,106 L53.7,111.5 L54.1,118 L55.2,129.5 L55.2,136 L60.8,136 L60.6,134.2 Q60.4,132.8 59.2,132.2 L58.5,129.5 L58.9,118 L59.5,111.5 Z', STEEL_M) +
    body2('M59.5,111.5 L58.4,111.5 L58.1,118 L57.7,129.5 L58.5,129.5 L58.9,118 Z', STEEL_D) +
    body2('M54.8,111.5 L53.7,111.5 L54.1,118 L55.2,129.5 L56.0,129.5 L54.9,118 Z', STEEL_L) +
    body2('M58.4,112.5 Q56.6,111.6 54.8,112.5 L55.0,117.5 Q56.6,118.8 58.2,117.5 Z', STEEL_C) +
    body2('M57.0,112.8 L56.2,112.8 L56.3,117.2 Q56.6,117.7 56.9,117.2 Z', STEEL_L) +
    '<path d="M53.55,109.6 L59.55,109.6" stroke="rgba(10,7,5,.5)" stroke-width=".7" fill="none"/>' +
    '<path d="M54.2,118.2 L58.8,118.2" stroke="rgba(10,7,5,.45)" stroke-width=".8" fill="none"/>' +
    '<path d="M55.3,129.8 L58.4,129.8" stroke="rgba(10,7,5,.45)" stroke-width=".8" fill="none"/>' +
    '<path d="M60.4,133.6 Q58.5,132.6 55.3,132.8" stroke="rgba(10,7,5,.4)" stroke-width=".7" fill="none"/>' +
    rim('M59.8,106 L59.5,111.5 L58.9,118 L58.5,129.5 L58.5,135', .45) +
    // ── бёдра: УЗКАЯ седина-трусы (итерация 4: «сузить черную полосу») +
    //    серебряная цепь с подвеской; низ седины y90.5 — короткая, бёдра по
    //    краям голые (high-cut), ноги начинаются от уровня жемчужин (y74)
    body2(lowBriefs ? 'M45.2,77.2 Q50,80.2 54.8,77.2 L55.6,84.6 Q52.8,87.4 50,87.4 Q47.2,87.4 44.4,84.6 Z' : 'M45.2,77.2 Q50,80.2 54.8,77.2 L55.6,86 Q52.8,90.5 50,90.5 Q47.2,90.5 44.4,86 Z', GARMENT) +
    '<circle cx="45.2" cy="78.6" r=".8" fill="#c9c4b0" opacity=".9"/>' +
    '<circle cx="47.6" cy="79.4" r=".8" fill="#c9c4b0" opacity=".9"/>' +
    '<circle cx="50" cy="79.8" r=".9" fill="#c9c4b0" opacity=".9"/>' +
    '<circle cx="52.4" cy="79.4" r=".8" fill="#c9c4b0" opacity=".9"/>' +
    '<circle cx="54.8" cy="78.6" r=".8" fill="#c9c4b0" opacity=".9"/>' +
    '<rect x="-1.1" y="-1.1" width="2.2" height="2.2" transform="translate(50,82) rotate(45)" fill="#c9c4b0" opacity=".9"/>' +
    // ── торс: канон §1 (плечи 44/56, талия 55.2/44.8), боковые пластины, пупок
    body2('M44,53.8 Q50,54.8 56,53.8 L58.8,64 Q56.2,69 55.2,73 Q54.9,76 55.4,78 L44.6,78 Q45.1,76 44.8,73 Q43.8,69 41.2,64 Z', SKIN) +
    body2('M44.4,55.8 Q43,64 43.6,72 Q44.2,76 45.6,77.6 Q43.6,72 44.4,64 Q44.4,58.8 45.6,56.4 Z', SKIN_D) +
    body2('M55.6,55.8 Q57,64 56.4,72 Q55.8,76 54.4,77.6 Q56.4,72 55.6,64 Q55.6,58.8 54.4,56.4 Z', SKIN_L) +
    '<path d="M50,74.6 L50,75.8" stroke="#4a4335" stroke-width=".8" fill="none"/>' +
    '<g class="dd-chest">' +
    strand('M46.8,49.6 L49.2,55.2', GARMENT, 1.2) +
    strand('M53.2,49.6 L50.8,55.2', GARMENT, 1.2) +
    body2('M43.4,55.2 Q46.8,54 49.5,55.6 Q50.4,60 49.4,64.2 Q45.8,65.2 43.6,63 Q42.6,59 43.4,55.2 Z', GARMENT) +
    body2('M56.6,55.2 Q53.2,54 50.5,55.6 Q49.6,60 50.6,64.2 Q54.2,65.2 56.4,63 Q57.4,59 56.6,55.2 Z', GARMENT) +
    body2('M49.3,55.6 L50,57.8 L50.7,55.6 Z', SKIN) +
    '<path d="M43.8,63.4 Q46.2,65 48.8,64.4 M56.2,63.4 Q53.8,65 51.2,64.4" stroke="rgba(154,106,40,.25)" stroke-width=".7" fill="none"/>' +
    // ── под-грудь: по одной тонкой полукруглой линии на половину (канон §4)
    '<path d="M49.8,65 Q48.9,67.8 45.8,67.8 Q43,67.6 42.6,64.8" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    '<path d="M50.2,65 Q51.1,67.8 54.2,67.8 Q57,67.6 57.4,64.8" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    '<circle cx="46.5" cy="66.2" r=".85" fill="#3f3f46"/>' +
    '<circle cx="53.5" cy="66.2" r=".85" fill="#3f3f46"/>' +
    // КРУГ 91 (директор: «прикрой соски тонкой темной повязкой как у
    // elf-mage»): тонкая тёмная повязка COAT с серебряной кромкой (цепь
    // бёдер), ВНУТРИ dd-chest после точек (прыгает вместе с грудью)
    // верх приподнят до 63.6/66.4 (зум круга 91: иначе кончики точек
    // cy66.2 выглядывали из-под ленты на x46/54); КРУГ 92 (директор:
    // «тоньше, ровно чтобы прикрывались соски, но не больше»): лента
    // УЖЕНА до ~2 юнитов (верх 64.45/66.45, низ 66.6/68.2, поле ~0.15-0.2)
    // КРУГ 97 (директива: «варианты без лифчика оставь… рядом с оригиналами»):
    // флаг band — копия без повязки (elf-duelist-noband); по умолчанию true =
    // текущий ключ байт-в-байт
    (band ?
    body2('M42.6,64.45 Q50,66.45 57.4,64.45 L57.6,66.6 Q50,68.2 42.4,66.6 Z', COAT) +
    '<path d="M42.6,64.95 Q50,66.95 57.4,64.95" stroke="rgba(201,196,176,.55)" stroke-width=".5" fill="none"/>' :
    '') +
    '</g>';

  // ═══ РУКИ С СИМИТАРАМИ (группы dd-arm-l/r; клинки качаются с руками) ═══
  const ARMS = () =>
    '<g class="dd-arm-l" style="' + TL + '">' +
    // плечо кожа (тонкое, из-под плеча торса) → чёрная перчатка до кисти;
    // кисть в ладони рукояти; локоть вниз-наружу (канон позы держателя)
    limb('M41.5,58.6 L35,66', 3.2, SKIN_D) +
    limb('M41.5,58.6 L35,66', 2.6, SKIN) +
    limb('M35,66 L28.2,70.2', 4.4, COAT) +
    '<path d="M34.6,64.8 L28.6,69.2" stroke="#5a6a72" stroke-width=".8" opacity=".3" fill="none"/>' +
    body2('M25.6,68.6 Q28.4,67.6 29.6,70 Q29,72.8 26.6,73.4 Q24.8,71.4 25.6,68.6 Z', COAT) +
    // скимитар: лезвия дугой наружу, остриё вниз-наружу; обух тёмный, кромка
    // светлая; гарда и навершие серебряные
    body2('M24.2,74.6 L28.6,76.2 L28,77.8 L23.6,76.2 Z', STEEL_L) +
    // изогнутое лезвие (дуга наружу): база + тёмный обух + светлая кромка
    // итерация 2: клинок УДЛИНЁН («скимитары удлини немного») — остриё y≈108
    body2('M25.8,76.4 Q16.6,86 12.2,107.4 L15.2,108.8 Q21,89 28.4,78.6 Z', STEEL_M) +
    body2('M25.8,76.4 Q16.6,86 12.2,107.4 L13.4,108 Q18.4,87.6 26.8,77.6 Z', STEEL_D) +
    '<path d="M13,107.2 Q18,87.6 26.6,77.4" stroke="#c9c4b0" stroke-width=".8" fill="none" opacity=".8"/>' +
    '<circle cx="26.6" cy="71.4" r="1" fill="#c9c4b0"/>' +
    '</g>' +
    '<g class="dd-arm-r" style="' + TR + '">' +
    limb('M58.5,58.6 L65,66', 3.2, SKIN_D) +
    limb('M58.5,58.6 L65,66', 2.6, SKIN) +
    limb('M65,66 L71.8,70.2', 4.4, COAT) +
    rim('M65.4,64.8 L71.4,69.2', .4) +
    body2('M74.4,68.6 Q71.6,67.6 70.4,70 Q71,72.8 73.4,73.4 Q75.2,71.4 74.4,68.6 Z', COAT) +
    body2('M75.8,74.6 L71.4,76.2 L72,77.8 L76.4,76.2 Z', STEEL_L) +
    body2('M74.2,76.4 Q83.4,86 87.8,107.4 L84.8,108.8 Q79,89 71.6,78.6 Z', STEEL_M) +
    body2('M74.2,76.4 Q83.4,86 87.8,107.4 L86.6,108 Q81.6,87.6 73.2,77.6 Z', STEEL_D) +
    '<path d="M87,107.2 Q82,87.6 73.4,77.4" stroke="#c9c4b0" stroke-width=".8" fill="none" opacity=".8"/>' +
    rim('M87.8,107.4 Q83.4,86 74.2,76.4', .35) +
    '<circle cx="73.4" cy="71.4" r="1" fill="#c9c4b0"/>' +
    '</g>';

  // ═══ ГОЛОВА (канон §4: острый подбородок, шея-трапеция, лазурные глаза) ═══
  const HEAD = () =>
    '<g class="dd-ear-l">' +
    body2('M46,32.6 Q39.5,29.2 33.5,26.8 Q40.5,33.6 46.8,41 Z', SKIN_E) +
    '<path d="M44.6,33.6 Q39.5,31 35.5,29" stroke="#3a362e" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '<path d="M46.8,41 Q40.5,33.6 33.5,26.8" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".32"/>' +
    '</g><g class="dd-ear-r">' +
    body2('M54,32.6 Q60.5,29.2 66.5,26.8 Q59.5,33.6 53.2,41 Z', SKIN) +
    '<path d="M55.4,33.6 Q60.5,31 64.5,29" stroke="#4a4335" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    rim('M54,32.6 Q60.5,29.2 66.5,26.8', .42) +
    '</g>' +
    // ── шея (итерация 7, директива: «сделай остальным эльфийкам такую же шею,
    //    как у рыцаря»): ЕДИНАЯ узкая шея рыцаря 47.2-53.4 с трапециевидным
    //    основанием, слитым с торсом (канон §4)
    body2('M47.2,49.4 L46.6,56.2 Q50,57.6 53.4,56.2 L52.8,49.4 Q50,51.4 47.2,49.4 Z', SKIN) +
    body2('M47.2,49.4 L46.6,56.2 Q48,56.9 49,56.7 Q47.6,54 48,50.4 Z', SKIN_D) +
    body2('M52.8,49.4 L53.4,56.2 Q52,56.9 51,56.7 Q52.4,54 52,50.4 Z', SKIN_L) +
    body2('M47.6,50.6 Q50,52.2 52.4,50.6 Q50,53.2 47.6,50.6 Z', 'rgba(10,7,5,.4)') +
    // ── лицо: острый подбородок, скулы-румянец, тональные пластины
    body2('M42.6,38.4 Q42.2,30 50,29.4 Q57.8,30 57.4,38.4 Q57,45.4 53.4,49 L50,51.8 L46.6,49 Q43,45.4 42.6,38.4 Z', SKIN) +
    body2('M43.2,35 Q42.4,43 45.6,48.8 Q42.8,43.6 43.6,36.6 Z', SKIN_D) +
    body2('M56.4,33.6 Q58,40 56.6,46.8 Q58.4,40.6 57.6,35 Z', SKIN_L) +
    '<ellipse cx="45.8" cy="43.8" rx="1.7" ry="1.15" fill="rgba(132,123,105,.3)" transform="rotate(-14 45.8 43.8)"/>' +
    '<ellipse cx="54.2" cy="43.8" rx="1.7" ry="1.15" fill="rgba(132,123,105,.35)" transform="rotate(14 54.2 43.8)"/>' +
    // ── шапочка с центральным пробором + пряди у лица
    body2('M42.8,34.8 Q43.2,28.8 50,28.4 L50,31.2 Q46.2,31 42.8,34.8 Z', HAIR) +
    body2('M57.2,34.8 Q56.8,28.8 50,28.4 L50,31.2 Q53.8,31 57.2,34.8 Z', HAIR_L) +
    '<path d="M50,28.6 L50,31.4" stroke="#6f6a5c" stroke-width=".8" fill="none"/>' +
    strand('M44.8,31.4 Q43.2,37 43.8,43.6', HAIR_M, 1.5) +
    strand('M55.2,31.4 Q56.8,37 56.2,43.6', HAIR, 1.5) +
    strand('M46.8,30.6 Q45.4,35 45.8,40.4', 'rgba(216,211,194,.55)', .9) +
    strand('M53.2,30.6 Q54.6,35 54.2,40.4', 'rgba(232,228,212,.5)', .9) +
    // ── брови и ГЛАЗА: свечение векторными ореолами (без размытия), резкая
    //    радужка с ядром и бликом, чёткая ресничная кромка (канон §2)
    strand('M44.8,37.4 Q46.6,36.5 48.2,37.2', '#8d887a', .8) +
    strand('M51.8,37.2 Q53.4,36.5 55.2,37.4', '#8d887a', .8) +
    '<ellipse cx="46.7" cy="39.4" rx="3.2" ry="2.1" fill="#9fd8f2" opacity=".14"/>' +
    '<ellipse cx="53.3" cy="39.4" rx="3.2" ry="2.1" fill="#9fd8f2" opacity=".14"/>' +
    '<ellipse cx="46.7" cy="39.4" rx="2.1" ry="1.4" fill="#9fd8f2" opacity=".3"/>' +
    '<ellipse cx="53.3" cy="39.4" rx="2.1" ry="1.4" fill="#9fd8f2" opacity=".3"/>' +
    '<path d="M44.3,39.3 Q46.6,37.9 48.9,39.1 Q46.6,40.7 44.3,39.3 Z" fill="#1c1a15"/>' +
    '<path d="M51.1,39.1 Q53.4,37.9 55.7,39.3 Q53.4,40.7 51.1,39.3 Z" fill="#1c1a15"/>' +
    '<circle cx="46.7" cy="39.4" r="1.1" fill="#9fd8f2"/>' +
    '<circle cx="53.3" cy="39.4" r="1.1" fill="#9fd8f2"/>' +
    '<circle cx="46.7" cy="39.4" r=".55" fill="#eaf9ff"/>' +
    '<circle cx="53.3" cy="39.4" r=".55" fill="#eaf9ff"/>' +
    '<circle cx="46.3" cy="39" r=".3" fill="#ffffff"/>' +
    '<circle cx="52.9" cy="39" r=".3" fill="#ffffff"/>' +
    '<path d="M44.4,38.9 Q46.6,37.7 48.8,38.8 M51.2,38.8 Q53.4,37.7 55.6,38.9" stroke="#14120e" stroke-width=".9" fill="none"/>' +
    '<path d="M44.3,39.1 L42.9,38.1 M55.7,39.1 L57.1,38.1" stroke="#14120e" stroke-width=".8" fill="none"/>' +
    '<path d="M45.4,40.9 Q46.7,41.5 48,40.9 M52,40.9 Q53.3,41.5 54.6,40.9" stroke="rgba(207,202,187,.35)" stroke-width=".6" fill="none"/>' +
    // ── мягкий нос и полные губы
    body2('M49.5,41.6 L50.5,41.6 L50,44.8 Z', SKIN_D) +
    '<path d="M48.9,45 Q50,45.8 51.1,45" stroke="#3a362e" stroke-width=".6" fill="none"/>' +
    '<path d="M47.4,47.1 Q48.7,46.5 50,47.1 Q51.3,46.5 52.6,47.1" stroke="#6a4a48" stroke-width="1" fill="none"/>' +
    '<path d="M47.7,47.5 Q50,49.6 52.3,47.5" stroke="#7a5552" stroke-width="1.3" fill="none"/>' +
    '<path d="M48.6,48.6 Q50,49.4 51.4,48.6" stroke="rgba(150,110,105,.4)" stroke-width=".6" fill="none"/>' +
    // ── читаемость на тёмном: тёплый rim справа + холодная кромка слева
    rim('M56.8,31.8 Q58.4,38 57,45', .4);

  const ART = {
    'elf-duelist': () => '<g transform="translate(0,-2.72) scale(1,1.02)">' + BODY(true, true) + ARMS() + HEAD() + '</g>',
    'elf-duelist-noband': () => '<g transform="translate(0,-2.72) scale(1,1.02)">' + BODY(true, true, false) + ARMS() + HEAD() + '</g>'
  };

  return {
    has: k => !!ART[k],
    inner: k => (ART[k] ? ART[k]() : ''),
    keys: Object.keys(ART)
  };
})();

window.SpritesElfDuelist = SpritesElfDuelist;
})();

// ===== sprites-elf-knight.js (verbatim module copy, cave of drow elves) =====
(function () {
'use strict';

const SpritesElfKnight = (function () {
  // ── helper-конструкторы (1:1 из js/sprites.js) ──
  const sh = (rx = 32, cx = 50) =>
    `<ellipse cx="${cx}" cy="136" rx="${rx}" ry="5" fill="url(#ddShadow)"/>`;
  const limb = (d, w = 7, c = '#17110b') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const body2 = (d, f = '#1d150d') => `<path d="${d}" fill="${f}"/>`;
  const rim = (d, o = 0.5) =>
    `<path d="${d}" fill="none" stroke="#9a6a28" stroke-width="1.1" opacity="${o}" stroke-linecap="round"/>`;
  const rivet = (x, y, c = '#8a6a30') => `<circle cx="${x}" cy="${y}" r=".9" fill="${c}" opacity=".9"/>`;
  const strand = (d, c = '#0f0a06', w = 1.3) =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  // палитры: канон дроу + чёрная сталь брони + золото + лёд
  const SKIN = '#6b6355', SKIN_D = '#4a4335', SKIN_L = '#847b69', SKIN_E = '#57503f';
  const HAIR = '#a9a494', HAIR_L = '#cfcabb', HAIR_M = '#8d887a', HAIR_SH = '#6f6a5c';
  const AR_D = '#14151a', AR_M = '#26282f', AR_L = '#43464f';
  const GOLD = '#8a6a30', GOLD_L = '#c9a04a';
  const ICE = '#9fd8f2', ICE_D = '#5a9cc0';
  const BOOT_C = '#4a3a20';
  // контракты рук: пивоты/тайминги как у гуманоидов игры
  const TL = 'transform-origin:40px 58px;animation-duration:14.9s;animation-delay:-5.6s';
  const TR = 'transform-origin:60px 58px;animation-duration:16.7s;animation-delay:-3.4s';

  // ═══ ТЕЛО: хвост-задник, бёдра, поножи-сапоги, пояс, торс, кираса ═══
  const BODY = (band = true) =>
    sh(26) +
    // ── высокий хвост (задник): гребень на макушке + падающие пластины за
    //    правое плечо до середины спины + блик
    body2('M45.8,26.4 Q50,22.6 54.2,26.4 L53.2,30.4 Q50,28.6 46.8,30.4 Z', HAIR) +
    body2('M52.4,27 Q59.6,34 57.6,54 L53.6,52 Q55.2,36 49.6,29.6 Z', HAIR_M) +
    body2('M57.6,54 Q58.8,66 55.6,76 L52.8,74 Q55,64 53.6,52 Z', HAIR_SH) +
    strand('M53,28 Q58.4,36 56.6,54', HAIR_L, .9) +
    // ── бёдра: колонны ног от y86 + узкая тень соударения (канон §1 низ тела)
    // ── итерация 2: бёдра = ТЁМНЫЕ ЛОСИНЫ брони (как на референсе), а не
    //    кожаные плиты: колонны от y80 под поясом (нет зазора у боков),
    //    тень соударения AR_D + шов; голень закрывают поножи-сапоги
    body2('M47.8,84 L52.2,84 L51.6,99 L48.4,99 Z', AR_D) +
    strand('M50,86 L50,98', 'rgba(10,7,5,.5)', .7) +
    body2('M40.6,80 L48.4,80 L48,99 L40.6,99 Z', AR_M) +
    body2('M40.8,82 L40.6,97.6 L42,98.6 Q41.4,90 42,82.6 Z', AR_D) +
    body2('M51.6,80 L59.4,80 L59.4,99 L52,99 Z', AR_M) +
    body2('M59.2,82 L59.4,97.6 L58,98.6 Q58.6,90 58,82.6 Z', AR_D) +
    // ── поножи-сапоги (канон §7): ОДИН силуэт-путь на ногу + коричневый манжет
    //    + пластины вдоль кромок + шнуровка крест-накрест + наколенник с шипом
    body2('M40.4,98 L46.8,98 L46.4,103.5 L46,110 L44.8,121 L44.8,136 L39.2,136 L39.4,134.2 Q39.6,132.8 40.8,132.2 L41.5,129.5 L41.2,118 L40.8,110 L40.5,103.5 Z', AR_D) +
    body2('M40.4,98 L46.8,98 L46.6,101.6 L40.6,101.6 Z', BOOT_C) +
    body2('M40.5,103.5 L41.6,103.5 L42,118 L41.5,129.5 L40.9,129.5 L40.6,110 Z', AR_D) +
    body2('M45.4,103.5 L46.5,103.5 L46,118 L44.8,129.5 L44,129.5 L45.2,118 Z', AR_L) +
    body2('M41.4,110.5 Q43.4,109.6 45.4,110.5 L45.2,116.5 Q43.4,117.8 41.6,116.5 Z', AR_M) +
    body2('M42.8,111 L44,111 L43.9,116 Q43.4,116.7 42.9,116 Z', AR_L) +
    strand('M41.4,113 L38.8,110.6', AR_D, 1.4) +
    '<path d="M42,103.5 L44.6,106.5 M44.6,103.5 L42,106.5" stroke="#c9c4b0" stroke-width=".6" fill="none" opacity=".8"/>' +
    '<path d="M42,120.5 L44.6,123.5 M44.6,120.5 L42,123.5 M42,125 L44.6,128 M44.6,125 L42,128" stroke="#c9c4b0" stroke-width=".6" fill="none" opacity=".8"/>' +
    '<path d="M40.6,101.6 L46.6,101.6" stroke="rgba(10,7,5,.5)" stroke-width=".7" fill="none"/>' +
    '<path d="M41.6,129.8 L44.7,129.8" stroke="rgba(10,7,5,.45)" stroke-width=".8" fill="none"/>' +
    '<path d="M39.6,133.6 Q41.5,132.6 44.7,132.8" stroke="rgba(10,7,5,.4)" stroke-width=".7" fill="none"/>' +
    rim('M46.8,98 L46.4,103.5 L46,110 L44.8,129.5 L44.8,135', .4) +
    body2('M59.6,98 L53.2,98 L53.6,103.5 L54,110 L55.2,121 L55.2,136 L60.8,136 L60.6,134.2 Q60.4,132.8 59.2,132.2 L58.5,129.5 L58.8,118 L59.2,110 L59.5,103.5 Z', AR_D) +
    body2('M59.6,98 L53.2,98 L53.4,101.6 L59.4,101.6 Z', BOOT_C) +
    body2('M59.5,103.5 L58.4,103.5 L58,118 L58.5,129.5 L59.1,129.5 L59.4,110 Z', AR_D) +
    body2('M54.6,103.5 L53.5,103.5 L54,118 L55.2,129.5 L56,129.5 L54.8,118 Z', AR_L) +
    body2('M58.6,110.5 Q56.6,109.6 54.6,110.5 L54.8,116.5 Q56.6,117.8 58.4,116.5 Z', AR_M) +
    body2('M57.2,111 L56,111 L56.1,116 Q56.6,116.7 57.1,116 Z', AR_L) +
    strand('M58.6,113 L61.2,110.6', AR_D, 1.4) +
    '<path d="M58,103.5 L55.4,106.5 M55.4,103.5 L58,106.5" stroke="#c9c4b0" stroke-width=".6" fill="none" opacity=".8"/>' +
    '<path d="M58,120.5 L55.4,123.5 M55.4,120.5 L58,123.5 M58,125 L55.4,128 M55.4,125 L58,128" stroke="#c9c4b0" stroke-width=".6" fill="none" opacity=".8"/>' +
    '<path d="M53.4,101.6 L59.4,101.6" stroke="rgba(10,7,5,.5)" stroke-width=".7" fill="none"/>' +
    '<path d="M55.3,129.8 L58.4,129.8" stroke="rgba(10,7,5,.45)" stroke-width=".8" fill="none"/>' +
    '<path d="M60.4,133.6 Q58.5,132.6 55.3,132.8" stroke="rgba(10,7,5,.4)" stroke-width=".7" fill="none"/>' +
    rim('M53.2,98 L53.6,103.5 L54,110 L55.2,129.5 L55.2,135', .45) +
    // ── пояс-набедерник: золотая кайма + три пластины-накладки + заклёпки
    body2('M43.2,74.6 Q50,77.6 56.8,74.6 L57.6,80 Q50,83 42.4,80 Z', AR_D) +
    body2('M46.4,80 L48.4,80 L48,86.4 Q47.4,87.4 46.8,86.4 Z', AR_M) +
    body2('M51.6,80 L53.6,80 L53.2,86.4 Q52.6,87.4 52,86.4 Z', AR_M) +
    body2('M49.3,80.6 L50.7,80.6 L50.4,88 L49.6,88 Z', AR_D) +
    rivet(47.4, 81.6) + rivet(52.6, 81.6) + rivet(50, 82.4, GOLD_L) +
    // ── торс: кожа-основа (канон §1), боковые пластины, пупок
    body2('M44,53.8 Q50,54.8 56,53.8 L58.8,64 Q56.2,69 55.2,73 Q54.9,76 55.4,78 L44.6,78 Q45.1,76 44.8,73 Q43.8,69 41.2,64 Z', SKIN) +
    body2('M44.4,55.8 Q43,64 43.6,72 Q44.2,76 45.6,77.6 Q43.6,72 44.4,64 Q44.4,58.8 45.6,56.4 Z', SKIN_D) +
    body2('M55.6,55.8 Q57,64 56.4,72 Q55.8,76 54.4,77.6 Q56.4,72 55.6,64 Q55.6,58.8 54.4,56.4 Z', SKIN_L) +
    '<path d="M50,74.6 L50,75.8" stroke="#4a4335" stroke-width=".8" fill="none"/>' +
    '<path d="M43.4,75 Q50,78 56.6,75" stroke="#9a7a38" stroke-width="1" fill="none" opacity=".95"/>' +
    '<g class="dd-chest">' +
    body2('M42.8,55 Q46.6,53.6 49.6,55.4 Q50.6,60 49.4,64.4 Q45.4,65.4 43,63 Q42,58.8 42.8,55 Z', AR_M) +
    body2('M57.2,55 Q53.4,53.6 50.4,55.4 Q49.4,60 50.6,64.4 Q54.6,65.4 57,63 Q58,58.8 57.2,55 Z', AR_M) +
    '<path d="M44.2,58.6 Q46.6,57.5 48.8,58.8 M44.4,61.8 Q46.8,60.7 49,61.9 M55.8,58.6 Q53.4,57.5 51.2,58.8 M55.6,61.8 Q53.2,60.7 51,61.9" stroke="#8a6a30" stroke-width=".7" fill="none" opacity=".85"/>' +
    '<path d="M49.8,65.4 Q48.8,68.2 45.6,68.2 Q42.8,68 42.4,65.2 M50.2,65.4 Q51.2,68.2 54.4,68.2 Q57.2,68 57.6,65.2" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    '<circle cx="46.2" cy="66.2" r=".85" fill="#3f3f46"/>' +
    '<circle cx="53.8" cy="66.2" r=".85" fill="#3f3f46"/>' +
    // КРУГ 91 (директор: «прикрой соски тонкой темной повязкой как у
    // elf-mage»): тонкая тёмная Steel-повязка с золотой кромкой, ВНУТРИ
    // dd-chest после точек (прыгает вместе с грудью; перекрывает cy66.2)
    // верх приподнят до 63.6/66.4 (зум круга 91: иначе кончики точек
    // cy66.2 выглядывали из-под ленты на x46/54); КРУГ 92 (директор:
    // «тоньше, ровно чтобы прикрывались соски, но не больше»): лента
    // УЖЕНА до ~2 юнитов (верх 64.45/66.45, низ 66.6/68.2, поле ~0.15-0.2)
    // КРУГ 97 (директива: «варианты без лифчика оставь… рядом с оригиналами»):
    // флаг band — копия без повязки (elf-knight-noband); по умолчанию true =
    // текущий ключ байт-в-байт
    (band ?
    body2('M42.6,64.45 Q50,66.45 57.4,64.45 L57.6,66.6 Q50,68.2 42.4,66.6 Z', AR_D) +
    '<path d="M42.6,64.95 Q50,66.95 57.4,64.95" stroke="' + GOLD + '" stroke-width=".5" fill="none" opacity=".8"/>' :
    '') +
    '</g>' +
    // ── наплечники с шипами (статичны на плечах)
    body2('M39.6,52.6 Q42.6,49.6 46.8,50.6 L46,56.4 Q42.4,55.4 40.2,57 Z', AR_M) +
    strand('M40.4,52.2 L36.6,47.6', AR_D, 1.8) +
    '<path d="M39.8,52.8 Q42.6,50.2 46.4,51" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".3"/>' +
    body2('M60.4,52.6 Q57.4,49.6 53.2,50.6 L54,56.4 Q57.6,55.4 59.8,57 Z', AR_M) +
    strand('M59.6,52.2 L63.4,47.6', AR_D, 1.8) +
    rim('M60.2,52.8 Q57.6,50.2 53.6,51', .45);

  // ═══ РУКИ: ледяной меч справа (dd-arm-l), kite-щит слева (dd-arm-r) ═══
  // shieldMode — режим руки со щитом (0/1/2/3; см. dd-arm-r);
  // cleanSword — итерация 8: убрать серые ореольные эллипсы за клинком
  const ARMS = (shieldMode, cleanSword) =>
    '<g class="dd-arm-l" style="' + TL + '">' +
    // рука в стали: плечо + перчатка-наруч; кисть в ладони рукояти меча
    limb('M41.5,58.6 L35,66', 3.4, AR_D) +
    limb('M41.5,58.6 L35,66', 2.4, AR_M) +
    limb('M35,66 L28.2,70.2', 4.2, AR_D) +
    body2('M31.6,64.4 L34.4,63.4 L35.6,67 L32.8,68 Z', GOLD) +
    '<path d="M34.6,64.8 L28.6,69.2" stroke="#5a6a72" stroke-width=".8" opacity=".3" fill="none"/>' +
    body2('M25.6,68.6 Q28.4,67.6 29.6,70 Q29,72.8 26.6,73.4 Q24.8,71.4 25.6,68.6 Z', AR_D) +
    // лёд: векторный ореол (без размытия) + кристальный клинок с гранями и
    // шипами, светлое ядро-кромка, гарда и навершие
    // ── итерация 2: ореол плотнее и уже (серое пятно ушло), клинок ДЛИННЕЕ и
    //    УЗЬЕ (остриё y≈111), шипы мельче, ядро-кромка ярче
    (cleanSword ? '' : '<ellipse cx="20.5" cy="92" rx="4" ry="12" fill="#9fd8f2" opacity=".1"/>' + '<ellipse cx="20.5" cy="92" rx="2.4" ry="9" fill="#9fd8f2" opacity=".16"/>') +
    body2('M24.6,70.6 L29.4,72.6 L28.6,74.6 L23.8,72.6 Z', AR_M) +
    body2('M26.2,72.4 Q21.6,86 17.4,110 L20,111.4 Q24.4,88 29,75.4 Z', ICE) +
    body2('M23.6,80 L21,78.8 L22.8,84.6 Z', ICE) +
    body2('M21,92 L18.4,91 L20.6,96.4 Z', ICE) +
    '<path d="M26.6,74 Q22.2,88 18.6,109" stroke="#5a9cc0" stroke-width=".8" fill="none" opacity=".9"/>' +
    '<path d="M25.4,75 Q21.2,89 18,109.6" stroke="#eaf9ff" stroke-width=".7" fill="none" opacity=".9"/>' +
    '<circle cx="27.4" cy="70" r="1" fill="#c9c4b0"/>' +
    '</g>' +
    '<g class="dd-arm-r" style="' + TR + '">' +
    // ── рука со щитом: shieldMode 0 = прямая рука с кистью поверх щита
    // (итерация 5 и старше), 1 = итерация 6 (локоть согнут, браслет на конце
    // руки — «не по анатомии»), 2 = итерация 7 (запястный браслет + хват
    // пальцами), 3 = итерация 8 (директивы: «убери пальцы со щита, поставь
    // золотую обводку по всему щиту, убери крест — придумай другой символ»):
    // пальцев и кисти на лицевой стороне НЕТ; ЗОЛОТАЯ ОБВОДКА по всему
    // силуэту щита (stroke по контурному пути) + внутренняя тюрерная линия;
    // символ вместо креста — золотой ромб-инкрустация с рубиновым ядром и
    // бликом (эхо самоцвета налобной повязки). cleanSword = итерация 8:
    // серые ореольные эллипсы за ледяным клинком УБРАНЫ (наследуемый артефакт
    // раннего свечения — читались как пятно).
    (shieldMode === 3
      ? limb('M58.5,58.6 L61.8,66.8', 3.4, AR_D) +
        limb('M58.5,58.6 L61.8,66.8', 2.4, AR_M) +
        limb('M61.8,66.8 L64.6,71.8', 4.2, AR_D) +
        body2('M61.9,69.6 L65.5,71.4 L64.6,73.4 L61,71.6 Z', GOLD) +
        rim('M59,60 L61.6,66.4', .45) +
        body2('M64,62 L76.4,58.6 L80,72 Q78,86 70,93 Q63.6,84 62,72 Z', AR_D) +
        '<path d="M64,62 L76.4,58.6 L80,72 Q78,86 70,93 Q63.6,84 62,72 Z" fill="none" stroke="#8a6a30" stroke-width="1.2" opacity=".95"/>' +
        '<path d="M64.6,63 L75.8,60 L79,71.6 Q77.2,84.6 70,91.4" stroke="#8a6a30" stroke-width=".8" fill="none" opacity=".7"/>' +
        '<path d="M70,64.4 L74.6,70.8 L70,77.2 L65.4,70.8 Z" fill="none" stroke="#c9a04a" stroke-width="1" opacity=".95"/>' +
        '<path d="M70,67 L72.5,70.8 L70,74.6 L67.5,70.8 Z" fill="#b03038"/>' +
        '<circle cx="69.3" cy="69.8" r=".35" fill="#ffffff" opacity=".85"/>'
      : shieldMode === 2
      ? limb('M58.5,58.6 L61.8,66.8', 3.4, AR_D) +
        limb('M58.5,58.6 L61.8,66.8', 2.4, AR_M) +
        limb('M61.8,66.8 L64.6,71.8', 4.2, AR_D) +
        body2('M61.9,69.6 L65.5,71.4 L64.6,73.4 L61,71.6 Z', GOLD) +
        rim('M59,60 L61.6,66.4', .45) +
        body2('M64,62 L76.4,58.6 L80,72 Q78,86 70,93 Q63.6,84 62,72 Z', AR_D) +
        '<path d="M64.6,63 L75.8,60 L79,71.6 Q77.2,84.6 70,91.4" stroke="#8a6a30" stroke-width="1" fill="none" opacity=".85"/>' +
        body2('M69.6,68.6 L70.4,68.6 L70.4,78 L69.6,78 Z', GOLD_L) +
        body2('M66.8,71.4 L73.2,71.4 L73.2,72.2 L66.8,72.2 Z', GOLD_L) +
        '<circle cx="67.6" cy="68.2" r=".6" fill="#c9a04a"/>' +
        '<circle cx="72.4" cy="68.2" r=".6" fill="#c9a04a"/>' +
        '<circle cx="70" cy="66.8" r=".6" fill="#c9a04a"/>' +
        // кисть-хват на левом крае щита + пальцы-пластины поверх кромки
        body2('M63,72.2 Q66.4,71.6 67.8,74.2 Q67.2,77.6 64.4,78.2 Q62.2,75.6 63,72.2 Z', AR_D) +
        '<path d="M64.4,73.4 L67,74.2 M64.2,75 L66.8,75.8 M64.4,76.6 L66.6,77.2 M64.8,78 L66.4,78.4" stroke="#43464f" stroke-width="1" fill="none" stroke-linecap="round"/>'
      : shieldMode === 1
      ? limb('M58.5,58.6 L62.6,69.2', 3.4, AR_D) +
        limb('M58.5,58.6 L62.6,69.2', 2.4, AR_M) +
        limb('M62.6,69.2 L69.8,66.8', 4.2, AR_D) +
        body2('M60.6,66.8 L64.2,67.8 L63.2,71.6 L59.6,70.6 Z', GOLD) +
        rim('M59,60 L62.8,68.6', .45) +
        body2('M68.6,64.6 Q72.4,63.8 74.2,66.4 Q73.6,70.2 70.4,71 Q67.8,68.4 68.6,64.6 Z', AR_D) +
        body2('M64,62 L76.4,58.6 L80,72 Q78,86 70,93 Q63.6,84 62,72 Z', AR_D) +
        '<path d="M64.6,63 L75.8,60 L79,71.6 Q77.2,84.6 70,91.4" stroke="#8a6a30" stroke-width="1" fill="none" opacity=".85"/>' +
        body2('M69.6,68.6 L70.4,68.6 L70.4,78 L69.6,78 Z', GOLD_L) +
        body2('M66.8,71.4 L73.2,71.4 L73.2,72.2 L66.8,72.2 Z', GOLD_L) +
        '<circle cx="67.6" cy="68.2" r=".6" fill="#c9a04a"/>' +
        '<circle cx="72.4" cy="68.2" r=".6" fill="#c9a04a"/>' +
        '<circle cx="70" cy="66.8" r=".6" fill="#c9a04a"/>'
      : body2('M64,62 L76.4,58.6 L80,72 Q78,86 70,93 Q63.6,84 62,72 Z', AR_D) +
        '<path d="M64.6,63 L75.8,60 L79,71.6 Q77.2,84.6 70,91.4" stroke="#8a6a30" stroke-width="1" fill="none" opacity=".85"/>' +
        body2('M69.6,68.6 L70.4,68.6 L70.4,78 L69.6,78 Z', GOLD_L) +
        body2('M66.8,71.4 L73.2,71.4 L73.2,72.2 L66.8,72.2 Z', GOLD_L) +
        '<circle cx="67.6" cy="68.2" r=".6" fill="#c9a04a"/>' +
        '<circle cx="72.4" cy="68.2" r=".6" fill="#c9a04a"/>' +
        '<circle cx="70" cy="66.8" r=".6" fill="#c9a04a"/>' +
        limb('M58.5,58.6 L65,66', 3.4, AR_D) +
        limb('M58.5,58.6 L65,66', 2.4, AR_M) +
        limb('M65,66 L71.8,70.2', 4.2, AR_D) +
        body2('M65.6,63.4 L68.4,64.4 L67.2,68 L64.4,67 Z', GOLD) +
        rim('M65.4,64.8 L71.4,69.2', .4) +
        body2('M74.4,68.6 Q71.6,67.6 70.4,70 Q71,72.8 73.4,73.4 Q75.2,71.4 74.4,68.6 Z', AR_D)) +
    '</g>';

  // ═══ ГОЛОВА: канон §4 (подбородок-точка, повязка-металл с рубином, тёплый
  //     румянец), лазурные глаза, высокий хвост-передок: шапочка + пряди ═══
  const HEAD = (circlet) => {
    const band = circlet
      ? body2('M43.6,33.6 Q50,32 56.4,33.6 L56.2,36.4 Q50,35 43.8,36.4 Z', AR_M) +
        '<path d="M43.8,33.8 Q50,32.2 56.2,33.8" stroke="#43464f" stroke-width=".8" fill="none" opacity=".9"/>' +
        '<path d="M43.8,36.2 Q50,34.8 56.2,36.2" stroke="#8a6a30" stroke-width=".7" fill="none" opacity=".85"/>' +
        // рубин: свечение векторными ореолами (без размытия) + ядро + блик
        '<circle cx="50" cy="34.4" r="1.9" fill="#b03038" opacity=".22"/>' +
        '<circle cx="50" cy="34.4" r="1.4" fill="#8a6a30"/>' +
        '<circle cx="50" cy="34.4" r="1" fill="#b03038"/>' +
        '<circle cx="49.7" cy="34.1" r=".3" fill="#ffffff" opacity=".9"/>'
      : body2('M43.6,36.2 Q50,34.6 56.4,36.2 L56.2,38.2 Q50,36.8 43.8,38.2 Z', AR_D) +
        '<path d="M43.8,36.4 Q50,34.8 56.2,36.4" stroke="#8a6a30" stroke-width=".7" fill="none" opacity=".8"/>';
    // ВАЖНО: скобка после return — иначе ASI вставляет точку с запятой после
    // return и билдер вернёт undefined (урок итерации 5)
    return (
    '<g class="dd-ear-l">' +
    body2('M46,32.6 Q39.5,29.2 33.5,26.8 Q40.5,33.6 46.8,41 Z', SKIN_E) +
    '<path d="M44.6,33.6 Q39.5,31 35.5,29" stroke="#3a362e" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '<path d="M46.8,41 Q40.5,33.6 33.5,26.8" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".32"/>' +
    '</g><g class="dd-ear-r">' +
    body2('M54,32.6 Q60.5,29.2 66.5,26.8 Q59.5,33.6 53.2,41 Z', SKIN) +
    '<path d="M55.4,33.6 Q60.5,31 64.5,29" stroke="#4a4335" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    rim('M54,32.6 Q60.5,29.2 66.5,26.8', .42) +
    '</g>' +
    // ── шея (итерация 3, директива: «шею тоньше»): уже на треть (47.2-53.4),
    //    трапециевидное основание сохранено для слития с торсом (канон §4)
    body2('M47.2,49.4 L46.6,56.2 Q50,57.6 53.4,56.2 L52.8,49.4 Q50,51.4 47.2,49.4 Z', SKIN) +
    body2('M47.2,49.4 L46.6,56.2 Q48,56.9 49,56.7 Q47.6,54 48,50.4 Z', SKIN_D) +
    body2('M52.8,49.4 L53.4,56.2 Q52,56.9 51,56.7 Q52.4,54 52,50.4 Z', SKIN_L) +
    body2('M47.6,50.6 Q50,52.2 52.4,50.6 Q50,53.2 47.6,50.6 Z', 'rgba(10,7,5,.4)') +
    // ── лицо: подбородок ОСТРЕЕ (итерация 3, директива: «подбородок острее»)
    //    — чистый сход скул в точку (50,52); скулы-румянец и пластины канона
    body2('M42.9,38.4 Q42.5,30 50,29.4 Q57.5,30 57.1,38.4 Q56.8,45.4 53.4,48.8 L50,52 L46.6,48.8 Q43.2,45.4 42.9,38.4 Z', SKIN) +
    body2('M43.2,35 Q42.4,43 45.6,48.8 Q42.8,43.6 43.6,36.6 Z', SKIN_D) +
    body2('M56.4,33.6 Q58,40 56.6,46.8 Q58.4,40.6 57.6,35 Z', SKIN_L) +
    // ── румянец ТЁПЛЫЙ розовый (канон дроу-17; серый rgba(132,123,105) =
    // наследуемый «возрастной» тон, вычищен ретроактивно во всех версиях)
    '<ellipse cx="45.9" cy="44.2" rx="2" ry="1.3" fill="rgba(146,104,92,.4)" transform="rotate(-14 45.9 44.2)"/>' +
    '<ellipse cx="54.1" cy="44.2" rx="2" ry="1.3" fill="rgba(150,108,96,.42)" transform="rotate(14 54.1 44.2)"/>' +
    // ── шапочка с центральным пробором + пряди у лица (волосы убраны в хвост)
    body2('M42.8,34.8 Q43.2,28.8 50,28.4 L50,31.2 Q46.2,31 42.8,34.8 Z', HAIR) +
    body2('M57.2,34.8 Q56.8,28.8 50,28.4 L50,31.2 Q53.8,31 57.2,34.8 Z', HAIR_L) +
    '<path d="M50,28.6 L50,31.4" stroke="#6f6a5c" stroke-width=".8" fill="none"/>' +
    strand('M44.8,31.4 Q43.2,37 43.8,43.6', HAIR_M, 1.5) +
    strand('M55.2,31.4 Q56.8,37 56.2,43.6', HAIR, 1.5) +
    strand('M46.8,30.6 Q45.4,35 45.8,40.4', 'rgba(216,211,194,.55)', .9) +
    strand('M53.2,30.6 Q54.6,35 54.2,40.4', 'rgba(232,228,212,.5)', .9) +
    // ── налобная повязка / бровь-визор (геометрия в band, итерация 5)
    band +
    // ── ГЛАЗА: свечение векторными ореолами (без размытия), резкая радужка
    //    с ядром и бликом, чёткая ресничная кромка (канон §2)
    '<ellipse cx="46.7" cy="40.4" rx="3.2" ry="2.1" fill="#9fd8f2" opacity=".14"/>' +
    '<ellipse cx="53.3" cy="40.4" rx="3.2" ry="2.1" fill="#9fd8f2" opacity=".14"/>' +
    '<ellipse cx="46.7" cy="40.4" rx="2.1" ry="1.4" fill="#9fd8f2" opacity=".3"/>' +
    '<ellipse cx="53.3" cy="40.4" rx="2.1" ry="1.4" fill="#9fd8f2" opacity=".3"/>' +
    '<path d="M44.3,40.3 Q46.6,38.9 48.9,40.1 Q46.6,41.7 44.3,40.3 Z" fill="#1c1a15"/>' +
    '<path d="M51.1,40.1 Q53.4,38.9 55.7,40.3 Q53.4,41.7 51.1,40.3 Z" fill="#1c1a15"/>' +
    '<circle cx="46.7" cy="40.4" r="1.1" fill="#9fd8f2"/>' +
    '<circle cx="53.3" cy="40.4" r="1.1" fill="#9fd8f2"/>' +
    '<circle cx="46.7" cy="40.4" r=".55" fill="#eaf9ff"/>' +
    '<circle cx="53.3" cy="40.4" r=".55" fill="#eaf9ff"/>' +
    '<circle cx="46.3" cy="40" r=".3" fill="#ffffff"/>' +
    '<circle cx="52.9" cy="40" r=".3" fill="#ffffff"/>' +
    '<path d="M44.4,39.9 Q46.6,38.7 48.8,39.8 M51.2,39.8 Q53.4,38.7 55.6,39.9" stroke="#14120e" stroke-width=".9" fill="none"/>' +
    '<path d="M44.3,40.1 L42.9,39.1 M55.7,40.1 L57.1,39.1" stroke="#14120e" stroke-width=".8" fill="none"/>' +
    '<path d="M45.4,41.9 Q46.7,42.5 48,41.9 M52,41.9 Q53.3,42.5 54.6,41.9" stroke="rgba(207,202,187,.35)" stroke-width=".6" fill="none"/>' +
    // ── мягкий нос и полные губы
    body2('M49.6,41.8 L50.4,41.8 L50,44.4 Z', SKIN_D) +
    '<path d="M49,44.9 Q50,45.6 51,44.9" stroke="#3a362e" stroke-width=".6" fill="none"/>' +
    '<path d="M47.4,47.1 Q48.7,46.4 50,47 Q51.3,46.4 52.6,47.1" stroke="#755250" stroke-width=".9" fill="none"/>' +
    '<path d="M47.7,47.5 Q50,49.5 52.3,47.5" stroke="rgba(122,85,82,.85)" stroke-width="1.2" fill="none"/>' +
    '<path d="M48.6,48.6 Q50,49.4 51.4,48.6" stroke="rgba(150,110,105,.4)" stroke-width=".6" fill="none"/>' +
    // ── читаемость на тёмном: тёплый rim справа + холодная кромка слева
    rim('M56.8,31.8 Q58.4,38 57,45', .4)
    );
  };

  const ART = {
    // итерация 8 — основной ключ (обводка щита + ромб-символ, чистый клинок)
    'elf-knight': () => BODY() + ARMS(3, true) + HEAD(true),
    'elf-knight-noband': () => BODY(false) + ARMS(3, true) + HEAD(true)
  };

  return {
    has: k => !!ART[k],
    inner: k => (ART[k] ? ART[k]() : ''),
    keys: Object.keys(ART)
  };
})();

window.SpritesElfKnight = SpritesElfKnight;
})();

// ===== sprites-elf-mage.js (verbatim module copy, cave of drow elves) =====
(function () {
'use strict';

const SpritesElfMage = (function () {
  // ── helper-конструкторы (1:1 из js/sprites.js) ──
  const sh = (rx = 32, cx = 50) =>
    `<ellipse cx="${cx}" cy="136" rx="${rx}" ry="5" fill="url(#ddShadow)"/>`;
  const limb = (d, w = 7, c = '#17110b') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const body2 = (d, f = '#1d150d') => `<path d="${d}" fill="${f}"/>`;
  const rim = (d, o = 0.5) =>
    `<path d="${d}" fill="none" stroke="#9a6a28" stroke-width="1.1" opacity="${o}" stroke-linecap="round"/>`;
  const stitch = (d, c = 'rgba(154,106,40,.45)') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width=".8" stroke-dasharray="2.4 2.2"/>`;
  const rivet = (x, y, c = '#8a6a30') => `<circle cx="${x}" cy="${y}" r=".9" fill="${c}" opacity=".9"/>`;
  const buckle = (x, y, w = 5.4, h = 4.2, c = '#8a6a30') =>
    `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="1" fill="rgba(10,7,4,.6)" stroke="${c}" stroke-width="1"/>`;
  const strand = (d, c = '#0f0a06', w = 1.3) =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  // палитра мага: кожа ОДНОСТЬЮ СВЕТЛЕЕ канона дроу (реф: белёсая кожа);
  // волосы — серебряная гамма канона; упряжь — чёрная кожа + серебро
  const SKIN = '#7a7263', SKIN_D = '#554e3e', SKIN_L = '#8f8672', SKIN_E = '#665e4c';
  const HAIR = '#a9a494', HAIR_L = '#cfcabb', HAIR_M = '#8d887a', HAIR_SH = '#6f6a5c';
  const GAR = '#1a1512', GAR_D = '#120e0b', GAR_L = '#241d18';
  const SIL = '#c9c4b0', SIL_D = '#9aa0a8';
  const ICE = '#9fd8f2';

  // ── ноги мага (реф: сапоги до колена на КАБУКЕ): ствол эстетичный
  // (канон итерации 20: тонкий, икроножная кривая, угол кнутри к
  // щиколотке), верх сапога y102 (ниже колена — бёдра и голень открыты до
  // канона), манжета-каф + массивный каблук-блок сзади (деталь = фигура)
  const LEGS_M = () =>
    sh(23) +
    // левый сапог: ствол 41.8-46.6 → щиколотка 42.4-45.1, стопа носком
    // наружу, каблук-блок 44.5-47.1 до земли
    body2('M41.8,102 L46.6,102 Q47.1,110 46.3,117 Q45.5,124 45.1,129.5 L46.9,130.2 L47.1,136 L44.5,136 L40.2,136 Q39.4,135.6 39.4,134.6 L39.4,133.4 Q39.8,132.4 40.8,132.2 L42.2,131.9 L42.4,124.5 Q41.6,112 41.8,102 Z', GAR_D) +
    body2('M41.6,102 L46.8,102 L46.7,106.2 L41.7,106.2 Z', GAR) +
    '<path d="M41.7,102.4 L46.7,102.4" stroke="' + SIL_D + '" stroke-width=".7" fill="none" opacity=".7"/>' +
    rivet(44.2, 104.1, SIL_D) +
    '<path d="M45.1,129.5 L46.9,130.2 L47.1,136" stroke="rgba(10,7,5,.5)" stroke-width=".7" fill="none"/>' +
    '<path d="M41.8,102 Q41.6,112 42.2,124.5 L40.8,132.2" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".34"/>' +
    // правый сапог — зеркало (каблук 52.9-55.5, носок наружу вправо)
    body2('M58.2,102 L53.4,102 Q52.9,110 53.7,117 Q54.5,124 54.9,129.5 L53.1,130.2 L52.9,136 L55.5,136 L59.8,136 Q60.6,135.6 60.6,134.6 L60.6,133.4 Q60.2,132.4 59.2,132.2 L57.8,131.9 L57.6,124.5 Q58.4,112 58.2,102 Z', GAR) +
    body2('M58.4,102 L53.2,102 L53.3,106.2 L58.3,106.2 Z', GAR_L) +
    '<path d="M53.3,102.4 L58.3,102.4" stroke="' + SIL + '" stroke-width=".7" fill="none" opacity=".6"/>' +
    rivet(55.8, 104.1, SIL) +
    '<path d="M54.9,129.5 L53.1,130.2 L52.9,136" stroke="rgba(10,7,5,.4)" stroke-width=".7" fill="none"/>' +
    rim('M58.2,102 Q58.4,112 57.8,124.5 L59.2,132.2', .45);

  // ── бёдра (канон §1: скруглённые итерации 9 + узкие к колену итерация 20;
  // голые до верха сапога y102; ремни-гартеры на бёдрах по рефу)
  const HIPS = () =>
    body2('M48.4,73.8 L44.8,73.8 Q42.6,74.9 42.8,79 Q42.2,89 42.6,102 L48.2,102 Q48.5,90 48.4,80 Q48.4,76.6 48.4,73.8 Z', SKIN) +
    body2('M42.7,88 Q42.2,96 42.7,102 L43.9,102 Q43.2,95 43.4,88.4 Z', SKIN_D) +
    body2('M51.6,73.8 L55.2,73.8 Q57.4,74.9 57.2,79 Q57.8,89 57.4,102 L51.8,102 Q51.5,90 51.6,80 Q51.6,76.6 51.6,73.8 Z', SKIN) +
    body2('M57.3,88 Q57.8,96 57.3,102 L56.1,102 Q56.8,95 56.6,88.4 Z', SKIN_D) +
    body2('M48.2,90 L51.8,90 L52,102 L48,102 Z', SKIN_D) +
    '<path d="M50,92 L50,101.6" stroke="rgba(10,7,5,.4)" stroke-width=".8" fill="none"/>' +
    // ремни-гартеры на бёдрах (реф) + диагональные связки от ремня
    body2('M42.5,95.6 L48.4,95.6 L48.4,99.6 L42.6,99.6 Z', GAR) +
    '<path d="M42.6,96 L48.4,96" stroke="' + SIL_D + '" stroke-width=".6" fill="none" opacity=".6"/>' +
    rivet(45.4, 97.6, SIL_D) +
    body2('M51.6,95.6 L57.5,95.6 L57.4,99.6 L51.6,99.6 Z', GAR) +
    '<path d="M51.6,96 L57.4,96" stroke="' + SIL + '" stroke-width=".6" fill="none" opacity=".55"/>' +
    rivet(54.6, 97.6, SIL) +
    '<path d="M44.2,81.4 L44.6,95.6 M55.8,81.4 L55.4,95.6" stroke="' + GAR_D + '" stroke-width="1.6" fill="none"/>';

  // ── затылочные волосы: длинные пластины за плечи до середины спины (реф:
  // волосы падают позади); левая в тени, правая в свете факела
  const HAIR_BACK = () =>
    body2('M42.4,32 Q38.4,48 39.6,68 Q39,78 41,86 L45.4,82 Q42.6,60 44.6,34 Z', HAIR_SH) +
    body2('M57.6,32 Q61.6,48 60.4,68 Q61,78 59,86 L54.6,82 Q57.4,60 55.4,34 Z', HAIR) +
    '<path d="M42.4,32 Q38.4,48 39.6,68 Q39,78 41,86" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".3"/>' +
    '<path d="M57.6,32 Q61.6,48 60.4,68 Q61,78 59,86" stroke="#d8d3c2" stroke-width="1" fill="none" opacity=".4"/>' +
    '<path d="M41.2,42 Q40,52 40.8,62 Q40.2,70 41.6,78" stroke="rgba(10,7,5,.35)" stroke-width=".8" fill="none"/>' +
    '<path d="M58.8,42 Q60,52 59.2,62 Q59.8,70 58.4,78" stroke="rgba(216,211,194,.4)" stroke-width=".8" fill="none"/>';

  // ── ГОЛОВА: канон молодого лица + пышная крона + пряди; БЕЗ диадемы
  // (реф: волосы собраны с пробором), ушки в dd-ear-группах
  const HEADM = () =>
    '<g class="dd-ear-l">' +
    body2('M46.2,32.8 Q39.8,29.4 33.8,27 Q40.6,33.8 47,41.2 Z', SKIN_E) +
    '<path d="M44.8,33.8 Q39.8,31.2 35.8,29.2" stroke="#3a362e" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '<path d="M47,41.2 Q40.6,33.8 33.8,27" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".32"/>' +
    '</g><g class="dd-ear-r">' +
    body2('M53.8,32.8 Q60.2,29.4 66.2,27 Q59.4,33.8 53,41.2 Z', SKIN) +
    '<path d="M55.2,33.8 Q60.2,31.2 64.2,29.2" stroke="#4a4335" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    rim('M53.8,32.8 Q60.2,29.4 66.2,27', .42) +
    '</g>' +
    // лицо: подбородок-точка (50,52); тонкие щёчные пластины; тёплый румянец
    body2('M43,38.4 Q42.6,30 50,29.4 Q57.4,30 57,38.4 Q56.7,45.2 53.4,48.8 L50,52 L46.6,48.8 Q43.3,45.2 43,38.4 Z', SKIN) +
    body2('M43.5,36.4 Q43,42.4 45.5,47.8 Q43.5,43.2 44,37.8 Z', SKIN_D) +
    body2('M56.3,34 Q57.9,40 56.5,46.6 Q58.3,40.4 57.5,34.4 Z', SKIN_L) +
    '<ellipse cx="45.9" cy="44.2" rx="2" ry="1.3" fill="rgba(146,104,92,.4)" transform="rotate(-14 45.9 44.2)"/>' +
    '<ellipse cx="54.1" cy="44.2" rx="2" ry="1.3" fill="rgba(150,108,96,.42)" transform="rotate(14 54.1 44.2)"/>' +
    // пышная крона с центральным пробором (канон пышности) + блики + складки
    body2('M41.2,35.2 Q41.6,27.4 50,27 L50,31.2 Q45.6,31 41.2,35.2 Z', HAIR) +
    body2('M58.8,35.2 Q58.4,27.4 50,27 L50,31.2 Q54.4,31 58.8,35.2 Z', HAIR_L) +
    '<path d="M50,27.2 L50,31.4" stroke="#6f6a5c" stroke-width=".8" fill="none"/>' +
    '<path d="M43.8,29.8 Q46.6,28.2 49.2,29" stroke="#d8d3c2" stroke-width=".9" fill="none" opacity=".55"/>' +
    '<path d="M56.2,29.8 Q53.4,28.2 50.8,29" stroke="#e8e4d4" stroke-width=".9" fill="none" opacity=".5"/>' +
    '<path d="M44.8,28.2 Q46.8,27.1 48.8,27.8 M51.2,27.8 Q53.2,27.1 55.2,28.2" stroke="#8d887a" stroke-width=".7" fill="none" opacity=".6"/>' +
    // брови мягкие; ГЛАЗА КРУПНЫЕ с векторными ореолами (канон §2)
    strand('M44.8,37.4 Q46.6,36.1 48.2,37.2', '#8d887a', .9) +
    strand('M51.8,37.2 Q53.4,36.1 55.2,37.4', '#8d887a', .9) +
    '<ellipse cx="46.7" cy="39.4" rx="3.5" ry="2.3" fill="#9fd8f2" opacity=".14"/>' +
    '<ellipse cx="53.3" cy="39.4" rx="3.5" ry="2.3" fill="#9fd8f2" opacity=".14"/>' +
    '<ellipse cx="46.7" cy="39.4" rx="2.3" ry="1.5" fill="#9fd8f2" opacity=".3"/>' +
    '<ellipse cx="53.3" cy="39.4" rx="2.3" ry="1.5" fill="#9fd8f2" opacity=".3"/>' +
    '<path d="M44.1,39.3 Q46.6,37.7 49.1,39.1 Q46.6,40.9 44.1,39.3 Z" fill="#1c1a15"/>' +
    '<path d="M50.9,39.1 Q53.4,37.7 55.9,39.1 Q53.4,40.9 50.9,39.3 Z" fill="#1c1a15"/>' +
    '<circle cx="46.7" cy="39.4" r="1.25" fill="#9fd8f2"/>' +
    '<circle cx="53.3" cy="39.4" r="1.25" fill="#9fd8f2"/>' +
    '<circle cx="46.7" cy="39.4" r=".62" fill="#eaf9ff"/>' +
    '<circle cx="53.3" cy="39.4" r=".62" fill="#eaf9ff"/>' +
    '<circle cx="46.2" cy="38.9" r=".34" fill="#ffffff"/>' +
    '<circle cx="53.4" cy="38.9" r=".34" fill="#ffffff"/>' +
    '<path d="M44.2,38.9 Q46.6,37.6 48.9,38.8 M51.1,38.8 Q53.4,37.6 55.8,38.9" stroke="#14120e" stroke-width=".95" fill="none"/>' +
    '<path d="M44.1,39.1 L42.7,38.1 M55.9,39.1 L57.3,38.1" stroke="#14120e" stroke-width=".8" fill="none"/>' +
    // короткий нос и ГУБЫ С МАССОЙ
    body2('M49.6,41.8 L50.4,41.8 L50,44.2 Z', SKIN_D) +
    '<path d="M49,44.7 Q50,45.4 51,44.7" stroke="#3a362e" stroke-width=".6" fill="none"/>' +
    '<path d="M47.4,47 Q48.7,46.3 50,46.9 Q51.3,46.3 52.6,47" stroke="#755250" stroke-width=".9" fill="none"/>' +
    body2('M47.6,47.3 Q50,49.9 52.4,47.3 Q50,48.7 47.6,47.3 Z', 'rgba(122,85,82,.45)') +
    '<path d="M47.7,47.4 Q50,49.4 52.3,47.4" stroke="rgba(122,85,82,.85)" stroke-width="1.2" fill="none"/>' +
    // пряди у лица + волнистые локон-каскады с подворотами (канон пышности)
    strand('M44.8,31.2 Q43.2,36.8 43.8,43.4', HAIR_M, 1.7) +
    strand('M55.2,31.2 Q56.8,36.8 56.2,43.4', HAIR, 1.7) +
    strand('M46.8,30.4 Q45.4,34.8 45.8,40.2', 'rgba(216,211,194,.55)', .9) +
    strand('M53.2,30.4 Q54.6,34.8 54.2,40.2', 'rgba(232,228,212,.5)', .9) +
    strand('M56.8,31.4 Q60.2,40 58.8,49 Q57.8,55 59.6,61', HAIR, 1.7) +
    strand('M59.6,61 Q60.6,63.4 59.2,64.8', HAIR, 1.1) +
    strand('M43.2,31.4 Q39.8,40 41.2,49 Q42.2,54.6 40.6,60', HAIR_M, 1.6) +
    strand('M40.6,60 Q39.4,62.4 40.8,64', HAIR_M, 1.1) +
    // читаемость: тёплый rim справа + холодная кромка слева; кромки бёдер
    rim('M56.9,31.6 Q58.5,38 57.1,45', .4) +
    '<path d="M42.8,79 Q42.2,89 42.6,102" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".28"/>' +
    rim('M57.2,79 Q57.8,89 57.4,102', .45);

  // ── торс + упряжь (реф): топ-чашки с серебряной окантовкой в группе
  // dd-chest (канон «грудь всем эльфийкам»), центральная вертикальная
  // пряжка, под-грудный бант-ремешок, лямки на плечи; открытая жизнь с
  // пупком; широкий ремень с подсумками
  const TORSO = () =>
    body2('M44,53.8 Q50,54.8 56,53.8 L58.6,63 Q56.4,68.4 55.4,73 Q55.2,76 55.4,78 L44.6,78 Q44.8,76 44.6,73 Q43.6,68.4 41.4,63 Z', SKIN) +
    body2('M44.4,55.6 Q43,63 43.6,71 Q44.2,76 45.6,77.6 Q43.6,72 44.4,64 Q44.4,58.6 45.6,56.2 Z', SKIN_D) +
    body2('M55.6,55.6 Q57,63 56.4,71 Q55.8,76 54.4,77.6 Q56.4,72 55.6,64 Q55.6,58.6 54.4,56.2 Z', SKIN_L) +
    // пупок (жизь открыта по рефу)
    '<path d="M50,71.6 L50,72.8" stroke="#4a4335" stroke-width=".8" fill="none"/>' +
    // ── упряжь груди в dd-chest: верх чашек ГЛАДКИЙ (канон §4), прорисовка
    // внизу: серебряная окантовка нижне-наружного края, под-грудные дуги,
    // бант-ремешок, центральная пряжка, лямки
    '<g class="dd-chest">' +
    body2('M42.8,56.4 Q46.4,55 49.4,56.8 Q50.2,60.8 48.8,64.6 Q45,65.4 43,62.6 Q42.2,59.4 42.8,56.4 Z', GAR) +
    body2('M57.2,56.4 Q53.6,55 50.6,56.8 Q49.8,60.8 51.2,64.6 Q55,65.4 57,62.6 Q57.8,59.4 57.2,56.4 Z', GAR) +
    '<path d="M43.2,60.6 Q43.6,63.4 45.6,64.8 Q47.6,65.6 49.2,64.8" stroke="' + SIL_D + '" stroke-width=".8" fill="none" opacity=".8"/>' +
    '<path d="M56.8,60.6 Q56.4,63.4 54.4,64.8 Q52.4,65.6 50.8,64.8" stroke="' + SIL + '" stroke-width=".8" fill="none" opacity=".85"/>' +
    '<path d="M44.4,57.2 Q46.6,56.2 48.6,57.4 M55.6,57.2 Q53.4,56.2 51.4,57.4" stroke="rgba(201,196,176,.4)" stroke-width=".7" fill="none"/>' +
    '<path d="M49.8,65 Q48.8,67.6 46,67.6 Q43.4,67.4 43,64.8 M50.2,65 Q51.2,67.6 54,67.6 Q56.6,67.4 57,64.8" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    '<circle cx="46.1" cy="66.2" r=".85" fill="#3f3f46"/>' +
    '<circle cx="53.9" cy="66.2" r=".85" fill="#3f3f46"/>' +
    // бант-ремешок под грудью + серебряная кромка
    body2('M42.6,64.8 Q50,67.6 57.4,64.8 L57.6,68.6 Q50,71.4 42.4,68.6 Z', GAR_D) +
    '<path d="M42.6,65.2 Q50,68 57.4,65.2" stroke="' + SIL_D + '" stroke-width=".7" fill="none" opacity=".7"/>' +
    // центральная вертикальная пряжка-strap от ворота к банту + заклёпки
    body2('M49.2,54.4 L50.8,54.4 L50.6,65 L49.4,65 Z', GAR_D) +
    '<path d="M50,55.4 L50,64.2" stroke="' + SIL_D + '" stroke-width=".6" fill="none" opacity=".6"/>' +
    rivet(50, 56.6, SIL_D) + rivet(50, 63.4, SIL_D) +
    // лямки на плечи
    '<path d="M45.8,55.6 Q44.6,52.8 43.6,51.6 M54.2,55.6 Q55.4,52.8 56.4,51.6" stroke="' + GAR + '" stroke-width="2" fill="none" stroke-linecap="round"/>' +
    '</g>' +
    // ── широкий ремень на бёдрах с серебряной пряжкой и подсумками (реф)
    body2('M42.6,74.2 Q50,77.4 57.4,74.2 L58,80.4 Q50,83.6 42,80.4 Z', GAR) +
    '<path d="M42.8,74.8 Q50,78 57.2,74.8" stroke="' + SIL_D + '" stroke-width=".7" fill="none" opacity=".7"/>' +
    buckle(50, 78.8, 5.4, 4.2, SIL_D) +
    body2('M41.2,77.6 L45.6,77.6 L45.4,83.4 L41.4,83.4 Z', GAR_D) +
    '<path d="M41.4,79.6 L45.4,79.6" stroke="#3a2a14" stroke-width=".8" fill="none"/>' +
    rivet(43.4, 78.6, SIL_D) +
    body2('M54.4,77.6 L58.8,77.6 L58.6,83.4 L54.6,83.4 Z', GAR) +
    '<path d="M54.6,79.6 L58.6,79.6" stroke="#3a2a14" stroke-width=".8" fill="none"/>' +
    rivet(56.6, 78.6, SIL) +
    // ── шея ЧИСТАЯ (канон §4: ноль горизонтальных меток)
    body2('M47.2,49.4 L46.6,56.2 Q50,57.6 53.4,56.2 L52.8,49.4 Q50,51.4 47.2,49.4 Z', SKIN) +
    body2('M47.2,49.4 L46.6,56.2 Q48,56.9 49,56.7 Q47.6,54 48,50.4 Z', SKIN_D) +
    body2('M52.8,49.4 L53.4,56.2 Q52,56.9 51,56.7 Q52.4,54 52,50.4 Z', SKIN_L);

  // ── руки: левая НА ПОЯСЕ (реф: рука на бедре), правая держит посох мага
  const ARMS = () =>
    // левая рука на поясе — СТАТИЧНАЯ группа (без dd-arm-l/TL-анимации)
    '<g>' +
    // голая рука: плечо → локоть вниз-наружу → кисть на поясе; тёмная
    // подложка даёт кромку на коже, кожа поверх
    limb('M41.4,58.6 L34.6,67.4 L40.8,74.8', 5.4, SKIN_D) +
    limb('M41.4,58.6 L34.6,67.4 L40.8,74.8', 4.4, SKIN) +
    rim('M42,57.4 L35.4,65.6', .4) +
    // наруч-брасер на предплечье + заклёпка
    body2('M36.2,69.2 L40,67.6 L41.4,71 L37.6,72.8 Z', GAR) +
    '<path d="M36.6,69 L40,67.8" stroke="' + SIL_D + '" stroke-width=".7" fill="none" opacity=".7"/>' +
    rivet(38.8, 70.2, SIL_D) +
    // кулак на поясе: ладонь-масса + пальцы-штрихи по краю бедра
    body2('M40,73.2 Q43.4,72.4 44.8,75.2 Q44.2,78.6 41.4,79 Q39.2,76.4 40,73.2 Z', SKIN) +
    '<path d="M41,78.6 L41.6,82 M42.8,78.8 L43.4,82.4 M44.4,77.8 L45.4,81.4" stroke="#4a4335" stroke-width="1" fill="none" stroke-linecap="round"/>' +
    '<path d="M40.6,74.4 Q42.6,73.6 44.2,74.8" stroke="rgba(201,196,176,.4)" stroke-width=".7" fill="none"/>' +
    '</g>' +
    '<g class="dd-arm-r dd-mage-arm">' +
    // голая правая рука вниз, кисть на древке посоха
    limb('M58.6,58.6 L63.2,67.6 L63.6,75.6', 5.4, SKIN_D) +
    limb('M58.6,58.6 L63.2,67.6 L63.6,75.6', 4.4, SKIN) +
    rim('M60.2,59.4 L64.4,68', .45) +
    body2('M61.6,69.6 L65.4,69 L65.8,73.2 L62,73.8 Z', GAR) +
    '<path d="M62,69.8 L65.4,69.4" stroke="' + SIL + '" stroke-width=".7" fill="none" opacity=".7"/>' +
    rivet(63.8, 71.4, SIL) +
    // кисть-хват на древке (ладонь в ARMS рисуется ПЕРЕД STAFF — древко
    // поверх ладони, кисть видна вокруг древка): ладонь + пальцы-штрихи
    body2('M61.8,74.4 Q65,73.6 66.4,76.2 Q66,79.6 63.2,80 Q61,77.6 61.8,74.4 Z', SKIN) +
    '<path d="M62.4,79.4 L62.2,83.2 M64,79.8 L64,83.6 M65.6,79 L66,82.8" stroke="#4a4335" stroke-width="1" fill="none" stroke-linecap="round"/>' +
    '<path d="M62.4,75.6 Q64.4,74.8 65.8,76" stroke="rgba(201,196,176,.4)" stroke-width=".7" fill="none"/>' +
    '</g>';

  // посох мага — группа dd-staff (маятник ±19° собственного угла вокруг
  // кисти-хвата 64,76; мир-угол ±15° с учётом противофазной руки dd-mage-
  // arm = ХОД 30°): тёмное древко + серебряные обручи + лазурный кристалл
  // на головке (векторные ореолы, БЕЗ размытия — канон §2). Глубина: посох
  // рисуется ПОСЛЕ торса, но ДО головы и рук — при наклоне влево древко
  // уходит ЗА голову и торс и не перекрывает лицо (стоп-кадр 75% поймал
  // наложение на лицо — правка глубиной порядка рисования); кисть-хват в
  // ARMS поверх древка
  const STAFF = () =>
    '<g class="dd-staff">' +
    '<path d="M64,26 L65,134" stroke="#33240f" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
    '<path d="M64.4,30 L65.4,132" stroke="#4a3a20" stroke-width=".7" fill="none" opacity=".6"/>' +
    '<path d="M63.4,34.6 L65.6,34.6 M63.5,44 L65.7,44" stroke="' + SIL_D + '" stroke-width="1" fill="none" opacity=".8"/>' +
    '<circle cx="63.8" cy="22.4" r="4.4" fill="#9fd8f2" opacity=".14"/>' +
    '<circle cx="63.8" cy="22.4" r="2.9" fill="#9fd8f2" opacity=".26"/>' +
    '<path d="M63.8,17.6 L66.4,22.4 L63.8,27.2 L61.2,22.4 Z" fill="#9fd8f2" opacity=".85"/>' +
    '<path d="M63.8,17.6 L66.4,22.4 L63.8,27.2 L61.2,22.4 Z" fill="none" stroke="#eaf9ff" stroke-width=".7" opacity=".9"/>' +
    '<circle cx="63.8" cy="22.4" r=".7" fill="#ffffff"/>' +
    '<path d="M62.6,20.4 L63.4,19.2" stroke="#eaf9ff" stroke-width=".6" fill="none" opacity=".8"/>' +
    '</g>';

  const ART = {
    'elf-mage': () => LEGS_M() + HIPS() + HAIR_BACK() + TORSO() + HEADM() + ARMS() + STAFF()
  };

  return {
    has: k => !!ART[k],
    inner: k => (ART[k] ? ART[k]() : ''),
    keys: Object.keys(ART)
  };
})();

window.SpritesElfMage = SpritesElfMage;
})();

// ===== sprites-drider-asm.js (verbatim module copy, cave of drow elves) =====
(function () {




(function () {
  'use strict';

  const sh = (rx = 32, cx = 50) =>
    `<ellipse cx="${cx}" cy="136.6" rx="${rx}" ry="4.4" fill="rgba(0,0,0,.5)"/>`;
  const limb = (d, w = 7, c = '#17110b') =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const body2 = (d, f = '#1d150d') => `<path d="${d}" fill="${f}"/>`;
  const strand = (d, c = '#0f0a06', w = 1.3) =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;

  const SKIN = '#6b6355', SKIN_E = '#57503f';
  // ЕДИНАЯ тональная лестница (то же семейство, что в Approved-каноне: одно
  // семейство теней / света / линий на ВСЁ тело — вердикт 2026-12-23)
  const SH1 = 'rgba(52,47,36,.2)';    // мягкая тень (единая плотность)
  const SH2 = 'rgba(44,39,30,.4)';    // глубокая тень
  const LINEC = 'rgba(44,39,30,.5)';  // тонкая линия прорисовки
  const LT1 = 'rgba(150,142,122,.28)'; // мягкий свет
  const LT2 = 'rgba(172,164,142,.38)'; // яркий свет
  const DOT = '#3f3f46';              // точка-сосок §8
  const HAIR = '#a9a494', HAIR_L = '#cfcabb', HAIR_M = '#8d887a', HAIR_SH = '#6f6a5c';
  // КРУГ 84: палитра хитина паука (1:1 из sprites-drider.js)
  const CHIT = '#3f382c', CHIT_D = '#26211a', CHIT_L = '#5c5344';
  const PLATE = '#7a7263', PLATE_L = '#948d7c';
  const CLAW = '#17110b', EYE = '#9fd8f2';
  // КРУГ 86 (директор: «добавь пауку на место глаз сапфиры»): сапфир —
  // глубокий синий камень, светлая грань в семействе лазури диадемы
  const SAPPH = '#2f5fc4', SAPPH_L = '#9fc6ff';
  // КРУГ 85: ПАУТИНА — саван из паутины; КРУГ 86 («именно из нитей»): саван =
  // нити паутины (полотна больше нет), светлое на тёмной коже
  const SILK = '#cfcabb';
  const rivet = (x, y, c = '#8a6a30') =>
    `<circle cx="${x}" cy="${y}" r=".9" fill="${c}" opacity=".9"/>`;
  const TL = 'transform-origin:41.5px 57px;animation-duration:14.3s;animation-delay:-6.1s';
  const TR = 'transform-origin:58.5px 57px;animation-duration:16.1s;animation-delay:-2.8s';

  // ── ВОЛОСЫ СЗАДИ: волнистые массы (серпантин из двух Q-кривых на прядь) до
  // середины бедра с outward-завитками на концах; центровой пробор задают
  // передние части; холодная кромка слева, световой штрих справа (техника
  // Body-волос дуэлянта, НОВАЯ геометрия)
  const HAIR_BACK = () =>
    body2('M44.2,32.2 Q40.2,50 41.2,72 Q42.2,88 40.2,100 L42.7,103.2 L46.2,101 Q45.2,80 46.2,60 Q46.7,44 47.7,34 Z', HAIR_M) +
    body2('M55.8,32.2 Q59.8,50 58.8,72 Q57.8,88 59.8,100 L57.3,103.2 L53.8,101 Q54.8,80 53.8,60 Q53.3,44 52.3,34 Z', HAIR) +
    body2('M44.7,34 Q38.2,48 38.7,66 Q39.2,80 36.7,94 Q35.7,100 36.2,106 L38.7,108 Q39.7,100 40.7,92 Q42.2,78 41.7,64 Q41.2,48 46.7,36 Z', HAIR_SH) +
    body2('M55.3,34 Q61.8,48 61.3,66 Q60.8,80 63.3,94 Q64.3,100 63.8,106 L61.3,108 Q60.3,100 59.3,92 Q57.8,78 58.3,64 Q58.8,48 53.3,36 Z', HAIR_M) +
    // backing за боками шеи (круг 23, диагноз зума): зазор между внутренней
    // кромкой волос и тонкой колонной шеи = тёмная щель фона; волосная масса
    // в тоне HAIR_M заполняет его (волосы падают ЗА шею, колонна рисуется
    // ПОСЛЕ и перекрывает нахлёст)
    body2('M46.6,39.5 Q46.2,46 46.3,54.0 L47.9,54.6 Q47.5,46 47.9,39.5 Z', HAIR_M) +
    body2('M53.4,39.5 Q53.8,46 53.7,54.0 L52.1,54.6 Q52.5,46 52.1,39.5 Z', HAIR_M) +
    // КРУГ 42 (вердикт: «в плечах есть засветы, тоже убери» + красная
    // линия на плече): СВЕТЛЫЕ штрихи волос касались силуэта плеча и давали
    // засветы вдоль кромки (правый световой штрих x60+ и левая холодная
    // кромка x38.5 — ВНЕ колпачков дельт); ОБА ПЕРЕПРОЖЕНЫ ВНУТРИ: ниже
    // y50 идут за колпачком дельты и рукой/торсом (на волосах кромка
    // остаётся как техника, на голом плече — нет)
    strand('M56.2,38 Q58.0,52 58.0,64 Q58.2,80 57.4,96', HAIR_L, .9) +
    '<path d="M44.7,34 Q41.6,46 41.8,60 Q42.0,72 41.4,84" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".3"/>' +
    strand('M45.2,40 Q42.7,56 44.2,74 Q45.2,86 43.2,98', 'rgba(44,39,30,.3)', .8) +
    strand('M54.8,40 Q57.3,56 55.8,74 Q54.8,86 56.8,98', 'rgba(207,202,187,.4)', .8) +
    strand('M46.4,44 Q45.4,60 45.9,76 Q46.3,88 45.0,100', 'rgba(44,39,30,.22)', .4) +
    strand('M53.6,44 Q54.6,60 54.1,76 Q53.7,88 55.0,100', 'rgba(44,39,30,.22)', .4);

  const LEGS = () =>
    body2('M41.9,85.5 L49.6,85.5 Q48.4,94 47.2,102 Q46.0,110 45.7,117 L45.8,131.6 Q45.9,134.8 44.7,136 L40.7,136 Q40.3,134.2 41.3,133.4 Q42.3,132.6 42.5,131.4 L42.8,117 Q42.7,108 42.5,102 Q42.1,94 41.9,85.5 Z', SKIN) +
    body2('M49.4,87.0 Q48.4,94 47.2,102 Q46.0,110 45.7,116.8 L45.2,116.6 Q45.7,110 46.7,101.9 Q47.8,94 48.8,87.2 Z', SH1) +
    body2('M58.1,85.5 L50.4,85.5 Q51.6,94 52.8,102 Q54.0,110 54.3,117 L54.2,131.6 Q54.1,134.8 55.3,136 L59.3,136 Q59.7,134.2 58.7,133.4 Q57.7,132.6 57.5,131.4 L57.2,117 Q57.3,108 57.5,102 Q57.9,94 58.1,85.5 Z', SKIN) +
    body2('M50.6,87.0 Q51.6,94 52.8,102 Q54.0,110 54.3,116.8 L54.8,116.6 Q54.3,110 53.3,101.9 Q52.2,94 51.2,87.2 Z', SH1);

  // ── ТАЗ: единая масса; КРУГ 57: таза УКОРОЧЕН по вертикали — линия паха
  // поднята с y92.5 на y86.5 (высота таза 70.8-86.5 = 15.7 против 21.7):
  // расстояние «верх таза → пах» больше не огромное; ширина бёдер сохранена
  // (наружные кромки 41.6-42.0 на y75.6-86.5); пах = узкая треугольная
  // выемка (50,83.5); боковые SH2-полосы УБРАНЫ («ремешки» — диагноз зума
  // 2026-12-23); остаётся только мягкая выемка паха
  const HIPS = () =>
    body2('M45.2,70.8 Q42.4,72.2 41.8,75.6 Q41.2,79.5 41.6,82.5 Q42.0,85.0 42.2,88.0 Q42.6,91.0 43.6,93.5 L56.4,93.5 Q57.4,91.0 57.8,88.0 Q58.0,85.0 58.4,82.5 Q58.8,79.5 58.2,75.6 Q57.6,72.2 54.8,70.8 Z', SKIN) +
    // КРУГ 60 v2: «щит» лобка (широкая SH1-пластина с швом) читался
    // наклеенной пластиной — ЗАМЕНЁН тонкими сливерами SH2 по внутренним
    // кромкам бёдер в паху (прежний одобренный стиль сливеров, под новый
    // пах y85.5-90.6)
    body2('M49.4,85.6 Q49.0,88.0 49.2,90.6 L49.9,90.6 Q49.6,88.0 50.0,85.8 Z', SH2) +
    body2('M50.6,85.6 Q51.0,88.0 50.8,90.6 L50.1,90.6 Q50.4,88.0 50.0,85.8 Z', SH2);

  // ── ТОРС + ШЕЯ: новая база (плечи 44.6/55.4 на y53.2, талия 55.2/44.8 на
  // y74.5); YOKE-масса связывает шею с торсом и перекрывает дыры фона по
  // бокам шеи (диагноз зума 2026-12-23); шея ЧИСТАЯ колонна (§4); боковые
  // тени-полосы убраны («ремешки»); пупок — единственная деталь живота
  const TORSO = () =>
    body2('M47.6,52.5 Q45.0,52.9 42.4,53.6 Q41.8,55.1 42.0,57.5 Q42.0,59.5 42.4,61.0 Q42.6,64.0 42.9,66.5 Q43.5,69.5 43.8,71.5 Q44.4,73.5 44.8,74.5 L55.2,74.5 Q55.6,73.5 56.2,71.5 Q56.5,69.5 57.1,66.5 Q57.4,64.0 57.6,61.0 Q58.0,59.5 58.0,57.5 Q58.2,55.1 57.6,53.6 Q55.0,52.9 52.4,52.5 Q50,53.3 47.6,52.5 Z', SKIN) +
    '<ellipse cx="50" cy="71.6" rx=".42" ry=".72" fill="' + SH2 + '"/>' +
    body2('M48.0,46.6 L47.6,54.0 Q50,55.4 52.4,54.0 L52.0,46.6 Q50,47.6 48.0,46.6 Z', SKIN);

  const CHEST = (shroud = true) => '<g class="dd-chest" style="transform-origin:50px 59px;animation-name:ddChestHopFlat">' +
    body2('M42.9,62.8 Q46.2,70.4 49.8,63.4 Q46.2,67.4 42.9,62.8 Z', '#524b3f') +
    // боковые линии ПО РЕФЕРЕНСУ (круг 32, вердикт: «что-то еще не так,
    // кажется неестественным. Именно в этих боковых линиях. Посмотри
    // референс» + скетч торса): в скетче бок груди — НЕ висячая скобка, а
    // НЕПРЕРЫВНАЯ линия: подмышка (под шаром дельты) → наружная сторона
    // груди → слияние с наружным концом под-грудной складки; штрих .12 в
    // цвете тени #524b3f; висячие скобки кругов 27-31 убраны как
    // неестественные
    // КРУГ 33 (вердикт: «Хорошо, убери угловатость и шум»): боковая линия
    // = ОДНА гладкая дуга (излом двух Q-сегментов в (43.1,60.9) и хвостик
    // за концом свода УБРАНЫ); конец точно в наружном конце под-грудного
    // свода (43.4,61.6) — касательные сходятся, слияние гладкое
    // КРУГ 38: начало дуги = НОВАЯ подмышка из-под колпачка дельты (43.3 на
    // y58.8); форма рецепта сохранена: ОДИН Q, конец = наружный конец свода
    '<path d="M44.1,56.6 Q43.0,60.0 42.9,62.8" stroke="#524b3f" stroke-width=".12" fill="none"/>' +
    '<circle cx="46.0" cy="63.8" r=".8" fill="' + DOT + '"/>' +
    '<circle cx="54.0" cy="63.8" r=".8" fill="' + DOT + '"/>' +
    // правая сторона — зеркало
    body2('M57.1,62.8 Q53.8,70.4 50.2,63.4 Q53.8,67.4 57.1,62.8 Z', '#524b3f') +
    '<path d="M55.9,56.6 Q57.0,60.0 57.1,62.8" stroke="#524b3f" stroke-width=".12" fill="none"/>' +
    // КРУГ 86 (директор: «саван похож на памперс, сделай его именно из нитей.
    // Нити должны прикрыть соски. Так же вплети саван в анимацию груди, как
    // ты делал ранее с копейщицей»): САВАН = ПАУТИНА ИЗ НИТЕЙ, сплошного
    // полотна больше нет: два «плетёных узла» ровно на точках §8 (46.0/54.0,
    // 63.8) — по 4 нити под 0/45/90/135° + 2 кольца на узел; плотность нитей
    // надёжно прикрывает точку под собой; от узлов нити к краям груди
    // (перекрёстные сорняки от подмышек, нижние нити, провисающий мостик
    // между узлами, 2 свисающие кончика, 2 обрывка); всё ВНУТРИ dd-chest (урок
    // круга 83 / приём копейщицы: нити скачут вместе с грудью, десинхрона нет)
    // КРУГ 94 (директор: «нарисуй еще копию драйдера без лифчика»): флаг
    // shroud — саван-паутина («лифчик» из нитей) рисуется только у ключа
    // 'drider'; копия 'drider-bare' = голая грудь канона (чаши + точки +
    // dd-chest), всё остальное тело идентично оригиналу
    (shroud ?
    strand('M44.5,63.8 L47.5,63.8', 'rgba(207,202,187,.95)', .45) +
    strand('M46,62.3 L46,65.3', 'rgba(207,202,187,.95)', .45) +
    strand('M44.9,62.7 L47.1,64.9', 'rgba(207,202,187,.95)', .45) +
    strand('M44.9,64.9 L47.1,62.7', 'rgba(207,202,187,.95)', .45) +
    '<circle cx="46" cy="63.8" r=".7" fill="none" stroke="rgba(207,202,187,.85)" stroke-width=".45"/>' +
    '<circle cx="46" cy="63.8" r="1.2" fill="none" stroke="rgba(207,202,187,.7)" stroke-width=".3"/>' +
    strand('M52.5,63.8 L55.5,63.8', 'rgba(207,202,187,.95)', .45) +
    strand('M54,62.3 L54,65.3', 'rgba(207,202,187,.95)', .45) +
    strand('M52.9,62.7 L55.1,64.9', 'rgba(207,202,187,.95)', .45) +
    strand('M52.9,64.9 L55.1,62.7', 'rgba(207,202,187,.95)', .45) +
    '<circle cx="54" cy="63.8" r=".7" fill="none" stroke="rgba(207,202,187,.85)" stroke-width=".45"/>' +
    '<circle cx="54" cy="63.8" r="1.2" fill="none" stroke="rgba(207,202,187,.7)" stroke-width=".3"/>' +
    // КРУГ 86б (зум: дуга+боковые нити давали ЗАМКНУТЫЙ ТРЕУГОЛЬНИК = читался
    // как топ): верхние нити заменены ДВУМЯ ПЕРЕКРЁСТНЫМИ сорняками от
    // подмышек к узлам — паутина без замкнутых контуров
    strand('M43.2,57.4 Q48,60.6 53.4,62.4', 'rgba(207,202,187,.75)', .3) +
    strand('M56.8,57.4 Q52,60.6 46.6,62.4', 'rgba(207,202,187,.75)', .3) +
    strand('M47.5,64.2 Q50,65.5 52.5,64.2', 'rgba(207,202,187,.75)', .3) +
    strand('M42.9,59.4 L42.2,58.6', 'rgba(207,202,187,.55)', .22) +
    strand('M57.1,59.4 L57.8,58.6', 'rgba(207,202,187,.55)', .22) : '') +
    '</g>';

  // КРУГ 87 (директор: «поправь нижние нити савана, они поверх рук, а должны
  // быть за руками»): нижние нити + свисающие кончики = отдельный пучок
  // WEB_LOW, рисуется ПЕРЕД руками; своя группа с тем же классом dd-chest и
  // тем же inline-style — скачет В ТАКТ с грудью (те же keyframes, старт
  // вместе с загрузкой), но лежит ПОД предплечьями/замком кистей
  const WEB_LOW = () =>
    strand('M44.9,64.9 Q44.0,67.6 43.4,70.4', 'rgba(207,202,187,.7)', .3) +
    strand('M55.1,64.9 Q56.0,67.6 56.6,70.4', 'rgba(207,202,187,.7)', .3) +
    strand('M43.4,70.4 Q43.8,72.3 43.2,74.1', 'rgba(207,202,187,.6)', .25) +
    strand('M56.6,70.4 Q56.2,72.3 56.8,74.1', 'rgba(207,202,187,.6)', .25);

  // ── РУКИ: НОВАЯ поза — elbows мягко разведены от корпуса, предплечья к
  // бедрам; эстетичная кисть: КОРОТКИЕ подвёрнутые пальцы со скруглёнными
  // торцами (диагноз зума 2026-12-23: длинные разведённые пальцы читались
  // «щупальцами»), большой палец по внутренней кромке; колпачок плеча узкий
  // (нижняя линия чаши начинается под ним, в подмышке); внутренняя тень SH1;
  // римы/оснастка отсутствуют по построению
  const ARMS = () =>
    '<g class="dd-arm-l" style="' + TL + '">' +
    // колпачок дельты НИЖЕ линии плеча торса (круг 21: плечо рисует торс,
    // колпачок смыкается с его кромкой с нахлёстом ~0.9 — щели нет)
    // дельта НА ВЫСОТЕ плеча (круг 26: в круге 25 колпачок опустился на
    // уровень груди и дал «выступ» на боковине): шар округляет плечевую
    // точку y57.4-62.0 с нахлёстом ~0.95 на кромку торса; рука от y59.0
    // дельта у УГЛА плеча торса (y53.6-58.4, нахлёст ~0.8 на кромку) —
    // drow-канон: дельтоидная масса сглаживает корень руки у торса, без
    // полки на уровне груди
    // КРУГ 38: колпачок дельты поверх НОВОЙ плечевой точки (42.8 на y56.0):
    // верх слит со скатом трапеции, наружная кромка перетекает в руку,
    // нижняя кромка = подмышка (боковая дуга выходит из-под неё)
    // КРУГ 39: колпачок дельты сливается со скатом ВЕРХОМ ВЫШЕ его линии
    // (верх 52.8-53.6 против ската 53.2-55.4 на нахлёсте) — без выемки-
    // «дыры» между шеей и плечом; низ колпачка = подмышка
    // КРУГ 41 (вердикт: «плечи сильно выпирают, сгладь»): колпачок дельты
    // БОЛЬШЕ НЕ ВЫПирает — верх ВРОВЕНЬ со скатом (51.6-52.0 против ската
    // 51.9-52.6 на нахлёсте, над линией плеча не выглядывает), наружная
    // кромка подтянута внутрь (~1 юнит: 40.4 против 39.4 круга 40);
    // рука и сливер подтянуты следом
    // КРУГ 42 (вердикт: «сглаживай ещё»): колпачок дельты опущен и подтянут
    // ещё на ~0.6 — верх ВРОВЕНЬ со скатом (52.0-52.4 против 51.9-52.6),
    // наружная кромка 40.8/59.2 против 40.4/59.6 круга 41; рука/сливер/
    // подмышечная дуга подтянуты следом
    // КРУГ 45: колпачок дельты слева УБРАН (дельта в контуре торса, круг 45)
    // КРУГ 43 (вердикт: «из руки торчит кость? видимо это осталось старое
    // что-то? и она теперь выпирает. убери, чтобы плечо было корректным как
    // на фото»): ТОРЧАЩАЯ «КОСТЬ» = круглый торец (linecap round) обводки
    // руки: начало y55.4 сидело ВЫШЕ колпачка дельты и полуокружность
    // r2.1 торчала наружу силуэта плеча; начало ОПУЩЕНО под колпачок
    // (42.6/57.4) — торец целиком внутри дельты, контур плеча непрерывен
    // КРУГ 44 (вердикт: «Стало хуже, откатывай… вот так выглядит по формам
    // тело… сравни и поправь» + фото торса): путь руки круга 43 ОТКАЧАН и
    // ПЕРЕСТРОЕН ПО ФОТО: контур дельта→плечо→рука НЕПРЕРЫВЕН (наружная
    // кромка руки 40.3 на y62 против колпачка 40.8 — плавное продолжение,
    // без ступени), плечо сходит на нет к локтю (41.8 на y66), forearm
    // уже и висит С ЗАЗОРОМ от таза (внутренняя кромка 43.6-43.9 против
    // боковины 44.6-44.8), запястье 41.5 на y76 под кистью
    // КРУГ 46: путь руки следует ПРЯМОЙ кромке дельты (наружная кромка
    // руки 41.4-41.8 на y58-68 = кромка торса, ступени нет), локоть
    // сходит на нет, предплечье УЖЕ и висит С ЗАЗОРОМ от таза (внутренняя
    // кромка 44.5-43.7 против боковины 43.6-44.8); сливер = тень ВНУТРЕННЕЙ
    // кромки руки (44.0-45.6), не наружной
    // КРУГ 48 (вердикт: «темно серые линии на груди (они видимо с рук),
    // убери их, и скорректируй руки, т.к. они теперь сливаются с телом»):
    // линии = сливеры SH1, после переноса руки внутрь легшие на бок груди
    // (x44.0-45.6); УБРАНЫ с груди и перенесены НА РУКУ по канону b: рука
    // опущена СНАРУЖИ боковины торса (наружная кромка 38.2-40.3 при
    // боковине 41.2-41.6 = силуэт руки отдельной массой, как в b), тёмная
    // тень SH1 сидит на внутренней стороне руки (x40.9-43.3, свод груди
    // начинается с 43.4 — на груди линий нет), дельтоидная масса укорочена
    // и спрятана под кромку торса (выступ ≤1.0, канон круга 47 не тронут)
    // КРУГ 58: дельтоидная масса укорочена под новую боковину (выступ ≤1.0)
    // КРУГ 59: дельтоидные массы опущены следом за верхом торса (+1.5)
    body2('M41.4,56.1 Q43.4,55.7 44.2,57.9 Q43.4,60.1 41.8,59.9 Q40.6,57.9 41.4,56.1 Z', SKIN) +
    limb('M42.6,55.6 Q41.2,61.5 40.6,67.5 Q40.2,72.8 40.5,77.5', 4.2, SKIN) +
    body2('M43.1,58.5 Q42.3,63.0 42.4,68.0 Q42.4,72.5 42.7,76.5 L42.35,76.5 Q42.05,72.5 42.05,68.0 Q41.95,63.0 42.75,58.7 Z', SH2) +
    '<path d="M41.5,81.7 Q41.6,83.9 41.7,85.8 M40.5,81.9 Q40.6,84.4 40.7,86.6 M39.5,81.8 Q39.6,84.0 39.7,86.0 M38.5,81.6 Q38.5,83.3 38.6,84.8" stroke="rgba(44,39,30,.55)" stroke-width="1.15" fill="none" stroke-linecap="round"/>' +
    '<path d="M42.0,77.8 Q42.7,79.2 42.5,81.2" stroke="rgba(44,39,30,.55)" stroke-width="1" fill="none" stroke-linecap="round"/>' +
    '<path d="M41.5,81.7 Q41.6,83.9 41.7,85.8 M40.5,81.9 Q40.6,84.4 40.7,86.6 M39.5,81.8 Q39.6,84.0 39.7,86.0 M38.5,81.6 Q38.5,83.3 38.6,84.8" stroke="' + SKIN + '" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '<path d="M42.0,77.8 Q42.7,79.2 42.5,81.2" stroke="' + SKIN + '" stroke-width=".65" fill="none" stroke-linecap="round"/>' +
    body2('M40.5,75.8 Q38.4,76.1 37.9,78.1 Q37.6,80.5 38.6,82.1 Q40.5,82.9 42.2,82.1 Q43.0,80.0 42.7,77.9 Q42.2,76.0 40.5,75.8 Z', SKIN) +
    // КРУГ 64: контур внутренней кромки ладони (76.5-82.2) и указательного
    // пальца против бедра (82.2-85.8) — тот же тон SH2
    body2('M42.7,76.5 Q43.0,79.5 42.4,82.2 L42.05,82.2 Q42.55,79.5 42.35,76.5 Z', SH2) +
    body2('M42.0,82.2 Q42.1,84.0 42.2,85.8 L41.85,85.8 Q41.75,84.0 41.65,82.2 Z', SH2) +
    strand('M38.3,77.4 Q37.9,79.4 38.4,81.4', LT2, .5) +
    '</g>' +
    '<g class="dd-arm-r" style="' + TR + '">' +
    // КРУГ 48: дельтоидная масса справа — та же укороченная под кромку
    // торса (выступ ≤1.0), канон b; рука и тень SH1 — зеркало левой
    body2('M58.6,56.1 Q56.6,55.7 55.8,57.9 Q56.6,60.1 58.2,59.9 Q59.4,57.9 58.6,56.1 Z', SKIN) +
    limb('M57.4,55.6 Q58.8,61.5 59.4,67.5 Q59.8,72.8 59.5,77.5', 4.2, SKIN) +
    body2('M56.9,58.5 Q57.7,63.0 57.6,68.0 Q57.6,72.5 57.3,76.5 L57.65,76.5 Q57.95,72.5 57.95,68.0 Q58.05,63.0 57.25,58.7 Z', SH2) +
    // КРУГ 63: правая кисть — зеркало левой (центр 59.5 = ось запястья)
    '<path d="M58.5,81.7 Q58.4,83.9 58.3,85.8 M59.5,81.9 Q59.4,84.4 59.3,86.6 M60.5,81.8 Q60.4,84.0 60.3,86.0 M61.5,81.6 Q61.5,83.3 61.4,84.8" stroke="rgba(44,39,30,.55)" stroke-width="1.15" fill="none" stroke-linecap="round"/>' +
    '<path d="M58.0,77.8 Q57.3,79.2 57.5,81.2" stroke="rgba(44,39,30,.55)" stroke-width="1" fill="none" stroke-linecap="round"/>' +
    '<path d="M58.5,81.7 Q58.4,83.9 58.3,85.8 M59.5,81.9 Q59.4,84.4 59.3,86.6 M60.5,81.8 Q60.4,84.0 60.3,86.0 M61.5,81.6 Q61.5,83.3 61.4,84.8" stroke="' + SKIN + '" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '<path d="M58.0,77.8 Q57.3,79.2 57.5,81.2" stroke="' + SKIN + '" stroke-width=".65" fill="none" stroke-linecap="round"/>' +
    body2('M59.5,75.8 Q61.6,76.1 62.1,78.1 Q62.4,80.5 61.4,82.1 Q59.5,82.9 57.8,82.1 Q57.0,80.0 57.3,77.9 Q57.8,76.0 59.5,75.8 Z', SKIN) +
    body2('M57.3,76.5 Q57.0,79.5 57.6,82.2 L57.95,82.2 Q57.45,79.5 57.65,76.5 Z', SH2) +
    body2('M58.0,82.2 Q57.9,84.0 57.8,85.8 L58.15,85.8 Q58.25,84.0 58.35,82.2 Z', SH2) +
    strand('M61.7,77.4 Q62.1,79.4 61.6,81.4', LT2, .5) +
    '</g>';

  const FACE = {
    calm: {
      browL: 'M44.9,36.6 Q46.7,35.3 48.3,36.4',
      browR: 'M51.7,36.4 Q53.3,35.3 55.1,36.6',
      lidL: 'M44.3,38.5 Q46.8,36.9 49.3,38.3 Q46.8,40.1 44.3,38.5 Z',
      lidR: 'M50.7,38.3 Q53.2,36.9 55.7,38.5 Q53.2,40.1 50.7,38.5 Z',
      lash: 'M44.4,38.1 Q46.8,36.8 49.1,38.0 M50.9,38.0 Q53.2,36.8 55.6,38.1',
      iris: 1.25, spark: .62,
      lipTop: 'M47.9,46.0 Q49.0,45.5 50,45.9 Q51.0,45.5 52.1,46.0',
      lipLow: 'M48.2,46.3 Q50,48.2 51.8,46.3 Q50,47.4 48.2,46.3 Z',
      lipLowC: 'rgba(52,47,36,.3)'
    },
    smile: {
      browL: 'M44.9,36.3 Q46.7,35.0 48.3,36.1',
      browR: 'M51.7,36.1 Q53.3,35.0 55.1,36.3',
      lidL: 'M44.3,38.6 Q46.8,37.1 49.3,38.4 Q46.8,40.2 44.3,38.6 Z',
      lidR: 'M50.7,38.4 Q53.2,37.1 55.7,38.6 Q53.2,40.2 50.7,38.4 Z',
      lash: 'M44.4,38.2 Q46.8,37.0 49.1,38.1 M50.9,38.1 Q53.2,37.0 55.6,38.2',
      iris: 1.25, spark: .62,
      lipTop: 'M47.9,45.8 Q49.0,46.2 50,46.0 Q51.0,46.2 52.1,45.8',
      lipLow: 'M48.4,46.4 Q50,48.0 51.6,46.4 Q50,47.2 48.4,46.4 Z',
      lipLowC: 'rgba(52,47,36,.3)'
    },
  };

  const HEAD = (expr = 'calm') => {
    const F = FACE[expr] || FACE.calm;
    return '<g class="dd-ear-l">' +
    body2('M46.8,33.6 Q40.6,30.8 34.2,27.2 Q37.6,33.6 47.0,40.4 Z', SKIN_E) +
    '<path d="M44.0,33.4 Q40.2,31.0 36.2,28.0" stroke="#3a362e" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '<path d="M47.0,40.4 Q40.6,33.6 34.2,27.2" stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".32"/>' +
    '</g><g class="dd-ear-r">' +
    body2('M53.2,33.6 Q59.4,30.8 65.8,27.2 Q62.4,33.6 53.0,40.4 Z', SKIN) +
    '<path d="M56.0,33.4 Q59.8,31.0 63.8,28.0" stroke="#4a4335" stroke-width=".8" fill="none" stroke-linecap="round"/>' +
    '</g>' +
    body2('M43.4,36.5 Q43.0,28.6 50,28.0 Q57.0,28.6 56.6,36.5 Q56.3,43.0 53.1,46.4 L50,49.6 L46.9,46.4 Q43.7,43.0 43.4,36.5 Z', SKIN) +
    body2('M43.9,34.5 Q43.4,40.5 45.9,45.9 Q43.9,41.3 44.4,35.9 Z', SH2) +
    body2('M56.1,32.1 Q57.7,38.1 56.3,44.7 Q58.1,38.5 57.3,32.5 Z', LT1) +
    body2('M47.8,47.6 L50,49.6 L52.2,47.6 Q50,48.7 47.8,47.6 Z', SH2) +
    body2('M50,25.6 Q44.6,26.4 41.0,30.4 Q39.4,33.6 39.8,37.2 Q42.2,32.0 46.4,29.8 Q48.6,28.8 50,28.0 Z', HAIR) +
    body2('M50,25.6 Q55.4,26.4 59.0,30.4 Q60.6,33.6 60.2,37.2 Q57.8,32.0 53.6,29.8 Q51.4,28.8 50,28.0 Z', HAIR) +
    body2('M47.6,27.0 Q50,25.2 52.4,27.0 Q50,28.2 47.6,27.0 Z', HAIR) +
    strand('M50,26.4 Q49.8,28.6 50,30.6', 'rgba(44,39,30,.25)', .5) +
    '<path d="M45.4,28.0 Q50,25.2 54.6,28.0" stroke="#8d887a" stroke-width=".7" fill="none" opacity=".55"/>' +
    '<path d="M55,26.6 Q58.8,30.6 60.2,37.2" stroke="rgba(207,202,187,.45)" stroke-width=".8" fill="none"/>' +
    '<path d="M45,26.6 Q41.2,30.6 39.8,37.2" stroke="#5a6a72" stroke-width=".7" fill="none" opacity=".3"/>' +
    // КРУГ 62: тонкие пряди-тоны по шапке (от пробора к вискам) — тёмные и
    // светлые, ВНУТРИ полосы шапки (объём не тронут)
    strand('M48.6,27.0 Q45.6,28.6 43.4,31.6 Q41.8,34.2 41.2,37.0', 'rgba(44,39,30,.3)', .5) +
    strand('M51.4,27.0 Q54.4,28.6 56.6,31.6 Q58.2,34.2 58.8,37.0', 'rgba(44,39,30,.3)', .5) +
    strand('M49.4,26.4 Q46.8,28.2 45.2,30.6 Q44.2,32.4 43.6,34.2', 'rgba(207,202,187,.35)', .4) +
    strand('M50.6,26.4 Q53.2,28.2 55.0,30.8 Q56.2,32.8 56.8,34.6', 'rgba(207,202,187,.35)', .4) +
    // диадема с самоцветом (канон; свечение БЕЗ размытия — векторные ореолы)
    '<path d="M43.6,32.4 Q50,30.2 56.4,32.4" stroke="#c9c4b0" stroke-width="1.1" fill="none" opacity=".9"/>' +
    '<circle cx="50" cy="31.4" r="2.7" fill="#9fd8f2" opacity=".16"/>' +
    '<circle cx="50" cy="31.4" r="1.8" fill="#9fd8f2" opacity=".3"/>' +
    '<rect x="-1.1" y="-1.1" width="2.2" height="2.2" transform="translate(50,31.4) rotate(45)" fill="#9fd8f2"/>' +
    strand(F.browL, '#3f3a30', .8) +
    strand(F.browR, '#3f3a30', .8) +
    // глаза: ореолы → веко-миндаль → радужка → блики → линия ресниц → уголки
    // КРУГ 55: ВНЕШНИЙ широкий ореол глаза УБРАН (лазурная подложка размывала
    // черты); внутренний ореол у́же и оставлен (канон светящихся глаз)
    '<ellipse cx="46.8" cy="38.6" rx="2.0" ry="1.3" fill="#9fd8f2" opacity=".25"/>' +
    '<ellipse cx="53.2" cy="38.6" rx="2.0" ry="1.3" fill="#9fd8f2" opacity=".25"/>' +
    '<path d="' + F.lidL + '" fill="#1c1a15"/>' +
    '<path d="' + F.lidR + '" fill="#1c1a15"/>' +
    '<circle cx="46.8" cy="38.6" r="' + F.iris + '" fill="#9fd8f2"/>' +
    '<circle cx="53.2" cy="38.6" r="' + F.iris + '" fill="#9fd8f2"/>' +
    '<circle cx="46.8" cy="38.6" r="' + F.spark + '" fill="#eaf9ff"/>' +
    '<circle cx="53.2" cy="38.6" r="' + F.spark + '" fill="#eaf9ff"/>' +
    '<circle cx="46.3" cy="38.1" r=".34" fill="#ffffff"/>' +
    '<circle cx="53.3" cy="38.1" r=".34" fill="#ffffff"/>' +
    '<path d="' + F.lash + '" stroke="#14120e" stroke-width="1.1" fill="none"/>' +
    '<path d="M44.3,38.3 L42.9,37.3 M55.7,38.3 L57.1,37.3" stroke="#14120e" stroke-width=".8" fill="none"/>' +
    // нос и губы (мягкий V-подбородок ниже)
    body2('M49.7,40.8 L50.3,40.8 L50,43.0 Z', SH2) +
    '<path d="M49.1,43.5 Q50,44.2 50.9,43.5" stroke="#3a362e" stroke-width=".6" fill="none"/>' +
    // КРУГ 55: ГУБЫ ПРИГЛУШЕННЫ (референс: малозаметные, тон тени кожи, не
    // розовые): верхняя линия SKIN_D .7, низ — тень SH1 без розового
    '<path d="' + F.lipTop + '" stroke="#4a4335" stroke-width=".7" fill="none"/>' +
    body2(F.lipLow, F.lipLowC) +
    // передние пряди ТОЛЬКО у висков, до линии челюсти (волнистые)
    // КРУГ 56: корни прядей-висков опущены следом за шапкой (y27.6→29.6);
    // концы у линии челюсти не тронуты (канон: пряди до челюсти, не на грудь)
    strand('M45.2,29.6 Q43.8,34.0 44.2,38.6 Q44.6,42.6 43.4,45.6', HAIR, 2.0) +
    strand('M54.8,29.6 Q56.2,34.0 55.8,38.6 Q55.4,42.6 56.6,45.6', HAIR, 2.0) +
    strand('M55.8,30.4 Q57.2,34.6 56.8,38.8 Q56.5,41.6 57.0,44.0', 'rgba(207,202,187,.5)', .9) +
    strand('M44.4,30.6 Q43.2,35.6 43.6,40.6 Q43.8,43.4 43.2,45.0', 'rgba(44,39,30,.3)', .55) +
    strand('M55.6,30.6 Q56.8,35.6 56.4,40.6 Q56.2,43.4 56.8,45.0', 'rgba(44,39,30,.3)', .55) +
    strand('M56.6,31.0 Q57.8,35.8 57.4,40.8 Q57.2,43.4 57.4,45.0', 'rgba(207,202,187,.35)', .45);
  };

  const LEG_ONE_S = (dFemur, dTibia, dMeta, dClaw, dRing, dBlick, patX, patY, wFem) =>
    body2(dFemur, CHIT) +
    body2('M' + (patX - 1.6) + ',' + (patY - 1.2) + ' Q' + patX + ',' + (patY - 1.9) + ' ' + (patX + 1.6) + ',' + (patY - 1.1) + ' Q' + (patX + 1.8) + ',' + (patY + .7) + ' ' + patX + ',' + (patY + 1.4) + ' Q' + (patX - 1.7) + ',' + (patY + .8) + ' ' + (patX - 1.6) + ',' + (patY - 1.2) + ' Z', CHIT_D) +
    limb(dTibia, wFem, CHIT) +
    strand(dBlick, CHIT_L, .55) +
    limb(dMeta, 1.4, CHIT_D) +
    strand(dRing, CHIT_D, .8) +
    body2(dClaw, CLAW);

  // КРУГ 85 (директор: «добавь анимации паучьим конечностям»): КАЖДАЯ нога
  // в своей группе .dd-sleg (пивот = корень бедра, inline-style;
  // durations/delays разные — не в унисон); зеркальная копия в DRIDER
  // наследует классы. КРУГ 87 (директор: «жутко и резко... посмотри как
  // двигаются другие пауки в игре»): референс игры — css/style.css ddLegs/
  // ddArmR: ДЛИННОЕ ЗАТИШЬЕ + ДВЕ КОРОТКИЕ ДЁРГАНУЮЩИЕСЯ СЕРИИ (сегменты
  // ~2% цикла), плавный дрейф читается неестественно (урок v=av игры);
  // циклы удлинены до 5.4-6.9 с (покой длиннее), фазы разные
  const LEGS_S_LEFT = () =>
    '<g class="dd-sleg" style="transform-origin:41px 99px;animation-duration:5.4s;animation-delay:-0.6s">' +
    LEG_ONE_S(
      'M42,98 Q34,90 28,84 L26.4,86.4 Q32.6,92.4 40.8,100.2 Z',
      'M27,85 Q22,98 21,110 Q20.6,117 21,122', 'M21,122 Q21.5,126 22.5,129',
      'M22.5,129 Q23.5,132 24.5,134 Q22.6,132 21.6,129.6 Z',
      'M25.6,84 L28.4,86.2', 'M28.2,85 Q23.4,97 22.4,109', 27, 85, 2.4) +
    strand('M33,90 Q31.6,88.6 30.4,87.2', CHIT_D, .5) +
    '</g>' +
    '<g class="dd-sleg" style="transform-origin:39px 103px;animation-duration:6.3s;animation-delay:-3.1s">' +
    LEG_ONE_S(
      'M40,102 Q30,96 24,92 L22.8,94.6 Q28.8,98.8 38.8,104.2 Z',
      'M23,93 Q16,104 14,116 Q13.4,122 13.6,126', 'M13.6,126 Q14,129 14.8,131.5',
      'M14.8,131.5 Q15.4,134 16.2,135.8 Q14.2,134 13.4,131.8 Z',
      'M22.8,91.8 L25.4,94', 'M24.4,92 Q17.4,103 15.4,115', 23, 93, 2.4) +
    strand('M30,100 Q28.4,99 27,97.8', CHIT_D, .5) +
    '</g>' +
    '<g class="dd-sleg" style="transform-origin:39px 107px;animation-duration:5.8s;animation-delay:-1.7s">' +
    LEG_ONE_S(
      'M40,106 Q30,104 24,102 L23.4,104.8 Q29.4,107 39,108.2 Z',
      'M23.6,103 Q15,112 12,122 Q11,127 11,131', 'M11,131 Q11,133 11.2,135',
      'M11.2,135 Q10.6,137 9.6,138.6 Q11.8,137 12.6,135.2 Z',
      'M22.4,101.8 L25,104', 'M25,102 Q16.4,111 13.4,121', 23.6, 103, 2.3) +
    strand('M29,106 Q27.4,105.4 26,104.4', CHIT_D, .5) +
    '</g>' +
    '<g class="dd-sleg" style="transform-origin:40px 112px;animation-duration:6.9s;animation-delay:-4.8s">' +
    LEG_ONE_S(
      'M42,110 Q34,112 28,112 L28,114.8 Q34.4,114.8 42,112.8 Z',
      'M28,113 Q20,120 16,128 Q14.6,131 14.4,133.5', 'M14.4,133.5 Q14.4,135 14.6,136',
      'M14.6,136 Q14,138 13,139.5 Q15.2,138 16,136.4 Z',
      'M27,111.8 L29.4,114', 'M29.4,112 Q21.4,119 17.4,127', 28, 113, 2.2) +
    strand('M33,111 Q31.4,111 30,110.4', CHIT_D, .5) +
    '</g>';

  const ABD_S = () =>
    body2('M50,94 Q68,97 70,112 Q68,127 50,130 Q32,127 30,112 Q32,97 50,94 Z', CHIT) +
    body2('M32,104 Q50,109.4 68,104 Q67,108.8 50,112.8 Q33,108.8 32,104 Z', CHIT_D) +
    strand('M32.6,104.6 Q50,110 67.4,104.6', CHIT_L, .6) +
    body2('M31,114 Q50,119 69,114 Q67.6,118.8 50,122.4 Q32.4,118.8 31,114 Z', CHIT_D) +
    strand('M31.6,114.6 Q50,119.6 68.4,114.6', CHIT_L, .6) +
    body2('M50,98 Q56,104.5 55,112 Q50,118 45,112 Q44,104.5 50,98 Z', PLATE) +
    body2('M50,100.4 Q54.2,105.4 53.6,111 Q50,115.4 46.4,111 Q45.8,105.4 50,100.4 Z', PLATE_L) +
    strand('M50,98.6 L50,116.5', 'rgba(10,7,5,.4)', .7) +
    body2('M50,130 Q32,127 30,112 Q32,97 50,94 Q39,102 37,112 Q37,125 50,130 Z', CHIT_D) +
    // КРУГ 89 (директор: «какая-то золотая нить справа... вычисти их»):
    // тёплая нить-блик rgba(240,217,160) справа УДАЛЕНА (чужая палитра)
    strand('M30.6,108 Q28,109.4 26.4,112', HAIR_SH, .55) +
    strand('M30.4,114 Q27.8,115.8 26.6,118.4', HAIR_SH, .55) +
    strand('M69.4,108 Q72,109.4 73.6,112', HAIR_SH, .55) +
    strand('M69.6,114 Q72.2,115.8 73.4,118.4', HAIR_SH, .55) +
    body2('M47,128.6 Q46.4,131.4 45.6,133 Q47.4,131.2 48,129.2 Z', CHIT_D) +
    body2('M50,129.4 Q50,132.2 50,134 Q50.8,132.2 50.8,129.4 Z', CHIT_D) +
    body2('M53,128.6 Q53.6,131.4 54.4,133 Q52.6,131.2 52,129.2 Z', CHIT_D);

  const CEPH_S = () =>
    body2('M38,96 Q50,91.5 62,96 Q65,103 61,109 Q50,113.5 39,109 Q35,103 38,96 Z', CHIT) +
    strand('M50,93.5 L50,111', 'rgba(10,7,5,.45)', .9) +
    strand('M50.9,94.5 L50.7,110', CHIT_L, .6) +
    body2('M40,97 Q38.6,103 41,108.5 L44,108.5 Q41.6,103 43,97.6 Z', CHIT_L) +
    body2('M41.5,98 Q40.6,103 42.5,107.5 L43.5,107.5 Q42.1,103 43,98.6 Z', PLATE) +
    body2('M60,97 Q61.4,103 59,108.5 L56,108.5 Q58.4,103 57,97.6 Z', CHIT_L) +
    body2('M58.5,98 Q59.4,103 57.5,107.5 L56.5,107.5 Q57.9,103 57,98.6 Z', PLATE) +
    // КРУГ 85 (директор: «убери пауку глаза»): кластер глаз УБРАН; КРУГ 86
    // (директор: «добавь пауку на место глаз сапфиры»): сапфиры НА МЕСТЕ
    // глаз — тот же 8-точечный кластер (анатомия оригинального CEPH_S):
    // крупная передняя пара = огранённые камни с векторным ореолом (без
    // размытия, канон §2) + 6 малых по кругу = одиночные кристаллы
    '<circle cx="47.4" cy="97.6" r="1.7" fill="rgba(64,112,224,.20)"/>' +
    '<circle cx="52.6" cy="97.6" r="1.7" fill="rgba(64,112,224,.20)"/>' +
    '<rect x="-1" y="-1" width="2" height="2" transform="translate(47.4,97.6) rotate(45)" fill="' + SAPPH + '"/>' +
    '<rect x="-1" y="-1" width="2" height="2" transform="translate(52.6,97.6) rotate(45)" fill="' + SAPPH + '"/>' +
    '<rect x="-.45" y="-.45" width=".9" height=".9" transform="translate(47.4,97.6) rotate(45)" fill="' + SAPPH_L + '" opacity=".85"/>' +
    '<rect x="-.45" y="-.45" width=".9" height=".9" transform="translate(52.6,97.6) rotate(45)" fill="' + SAPPH_L + '" opacity=".85"/>' +
    '<circle cx="47.05" cy="97.15" r=".2" fill="#eaf2ff" opacity=".9"/>' +
    '<circle cx="52.25" cy="97.15" r=".2" fill="#eaf2ff" opacity=".9"/>' +
    '<rect x="-.55" y="-.55" width="1.1" height="1.1" transform="translate(44.2,95.6) rotate(45)" fill="' + SAPPH + '" opacity=".9"/>' +
    '<rect x="-.55" y="-.55" width="1.1" height="1.1" transform="translate(55.8,95.6) rotate(45)" fill="' + SAPPH + '" opacity=".9"/>' +
    '<rect x="-.45" y="-.45" width=".9" height=".9" transform="translate(49,94.6) rotate(45)" fill="' + SAPPH + '" opacity=".85"/>' +
    '<rect x="-.45" y="-.45" width=".9" height=".9" transform="translate(51,94.6) rotate(45)" fill="' + SAPPH + '" opacity=".85"/>' +
    '<rect x="-.45" y="-.45" width=".9" height=".9" transform="translate(41.8,98.4) rotate(45)" fill="' + SAPPH + '" opacity=".85"/>' +
    '<rect x="-.45" y="-.45" width=".9" height=".9" transform="translate(58.2,98.4) rotate(45)" fill="' + SAPPH + '" opacity=".85"/>' +
    // КРУГ 87 (директор: «он должен двигать лапами, и жвалами, жутко и
    // резко»): КАЖДОЕ жвало в своей группе .dd-chel-l/r (пивот = основание
    // жвала, inline-style); дёрганые подёргивания по образцу игры (вспышка
    // + долгое затишье), фазы разные — жвалы щёлкают не в такт ногам
    '<g class="dd-chel-l" style="transform-origin:46.5px 109px;animation-duration:4.7s;animation-delay:-1.3s">' +
    limb('M46.5,109 Q45.8,113 45.4,116', 2.4, CHIT_D) +
    body2('M45.4,116 Q44.6,119 43.8,121.5 Q45.6,118.8 46.4,116.6 Z', CLAW) +
    '</g>' +
    '<g class="dd-chel-r" style="transform-origin:53.5px 109px;animation-duration:5.3s;animation-delay:-3.6s">' +
    limb('M53.5,109 Q54.2,113 54.6,116', 2.4, CHIT_D) +
    body2('M54.6,116 Q55.4,119 56.2,121.5 Q54.4,118.8 53.6,116.6 Z', CLAW) +
    '</g>' +
    limb('M41,108 Q38,111 36.5,114.5', 2.2, CHIT) +
    limb('M36.5,114.5 Q35.6,117.5 35.8,120', 1.7, CHIT_D) +
    body2('M34.4,119.6 Q35.6,118.8 36.8,119.6 Q37.2,121.8 35.6,123 Q34,121.8 34.4,119.6 Z', CHIT_D) +
    body2('M35.6,123 Q35,124.6 34.2,125.8 Q35.8,124.6 36.4,123.2 Z', CLAW) +
    strand('M36.8,114 Q35.9,117 36.2,119.6', CHIT_L, .5) +
    limb('M59,108 Q62,111 63.5,114.5', 2.2, CHIT) +
    limb('M63.5,114.5 Q64.4,117.5 64.2,120', 1.7, CHIT_D) +
    body2('M63.2,119.6 Q64.4,118.8 65.6,119.6 Q66,121.8 64.4,123 Q62.8,121.8 63.2,119.6 Z', CHIT_D) +
    body2('M64.4,123 Q65,124.6 65.8,125.8 Q64.2,124.6 63.6,123.2 Z', CLAW) +
    strand('M63.2,114 Q64.1,117 63.8,119.6', CHIT_L, .5) +
    rivet(39.5, 102, CHIT_L) + rivet(60.5, 102, CHIT_L);

  // ── СБОРКА ДРАЙДЕРА (круг 85): тень → волосы (посажены +3, спрятаны за
  // брюшком) → таз (посажен +3) → [паук ×1.12 вокруг земли (50,136):
  // брюшко → ноги ×2 (зеркало) → головогрудь (САПФИРОВЫЕ ГЛАЗА) → шов] →
  // торс → нижние нити савана (ПОД руками, свой dd-chest-такт) → грудь с
  // саваном (посажены +3) → руки-дворецкие НА ПЕРЕДНЕМ ПЛАНЕ (круг 95:
  // вердикт «грудь проходит сквозь руки. руки на передний план» — своды и
  // нити уходят ЗА предплечья, кромка таза/кистей перекрывает грудь) →
  // голова (+3);
  // ПОСАДКА (директор: «девочку насади поглубже, соединение с пауком
  // должно быть на уровне лобка»): человеческая половина опущена на +3 —
  // видимая кожа обрывается кромкой головогруди (~86.2 после масштаба) =
  // уровень лобка; таз уходит глубже под хитин; МАСШТАБ паука ×1.12
  // («самого паука увеличь») вокруг земли (50,136) — ноги остаются на
  // грунте, паук крупнее; НОГ КАНОНА (LEGS) НЕ ВЫЗЫВАЮТСЯ
  const ARMS_MAJORDOMO = () =>
    '<g class="dd-arm-l" style="' + TL + '">' +
    body2('M41.4,56.1 Q43.4,55.7 44.2,57.9 Q43.4,60.1 41.8,59.9 Q40.6,57.9 41.4,56.1 Z', SKIN) +
    // КРУГ 86 (директор: «руки сложенные на животе хороши, но плохо видны,
    // добавь контур, как с лицом»): КОНТУР предплечья = тот же путь шире
    // (4.9 против 4.2) тёмной тенью ПОД кожей — кромка .35 по обеим сторонам;
    // метод тени челюсти/лица (круги 55/64)
    limb('M42.6,55.6 Q41.6,62 43.2,68.5 Q44.8,74 47.6,78.6', 4.9, 'rgba(44,39,30,.5)') +
    limb('M42.6,55.6 Q41.6,62 43.2,68.5 Q44.8,74 47.6,78.6', 4.2, SKIN) +
    // КРУГ 85 (директор: «поиграй с позой рук, например пусть держит руки
    // как вампир-дворецкий»): руки сведены ВПЕРЁД к центру, кисти СОЕДИНЕНЫ
    // В ЗАМОК на уровне пояса (дворецкая стойка): масса замка +
    // три тёмные борозды + два светлых валика фаланг + большой палец поверх
    // КРУГ 85б (зум: горизонтальные борозды замка читались ПОВЯЗКОЙ):
    // заменены ВЕРТИКАЛЬНЫМИ фалангами — борозды сверху вниз (пальцы,
    // сцепленные в замок), светлые валики между, большой палец поперёк
    '</g>' +
    '<g class="dd-arm-r" style="' + TR + '">' +
    body2('M58.6,56.1 Q56.6,55.7 55.8,57.9 Q56.6,60.1 58.2,59.9 Q59.4,57.9 58.6,56.1 Z', SKIN) +
    limb('M57.4,55.6 Q58.4,62 56.8,68.5 Q55.2,74 52.4,78.6', 4.9, 'rgba(44,39,30,.5)') +
    limb('M57.4,55.6 Q58.4,62 56.8,68.5 Q55.2,74 52.4,78.6', 4.2, SKIN) +
    '</g>' +
    // КРУГ 96 (вердикт: «у драйдера нет одной кисти на руке? Что за
    // инвалид?»): масса замка кистей СИДЕЛА внутри группы dd-arm-l, т.е.
    // рисовалась ДО dd-arm-r — правое предплечье (свой слой позже) перекрывало
    // верхний правый квадрант замка: фаланги и большой палец ПРАВОЙ кисти
    // уходили под обрывок предплечья = «кисти нет». Замок вынесен В ОТДЕЛЬНОЙ
    // группе ПОСЛЕ обеих рук: фаланги обеих кистей поверх запястий, обрывки
    // предплечий уходят ПОД массу. Анимация — такт левой руки (TL): замок
    // прыгает вместе с левым предплечьем, в которое он входит
    '<g class="dd-arm-l" style="' + TL + '">' +
    body2('M46.8,77.8 Q50,77.0 53.2,77.8 Q54.0,80.4 53.2,83.0 Q50,84.0 46.8,83.0 Q46.0,80.4 46.8,77.8 Z', SKIN) +
    // КРУГ 86: контур массы замка кистей — тонкая тень по кромке (кисти
    // кожа-по-коже поверх таза, контраста нет; тот же метод, что с лицом)
    '<path d="M46.8,77.8 Q50,77.0 53.2,77.8 Q54.0,80.4 53.2,83.0 Q50,84.0 46.8,83.0 Q46.0,80.4 46.8,77.8 Z" stroke="rgba(44,39,30,.55)" stroke-width=".45" fill="none"/>' +
    strand('M48.2,78.2 Q48.0,80.6 48.3,82.8', 'rgba(44,39,30,.45)', .5) +
    strand('M50,78.0 Q49.9,80.6 50.0,83.0', 'rgba(44,39,30,.45)', .5) +
    strand('M51.8,78.2 Q52.0,80.6 51.7,82.8', 'rgba(44,39,30,.45)', .5) +
    strand('M49.1,78.1 Q49.0,80.6 49.1,82.9', SKIN, .8) +
    strand('M50.9,78.1 Q51.0,80.6 50.9,82.9', SKIN, .8) +
    strand('M47.4,79.0 Q49.6,80.2 52.2,79.2', SKIN, 1.1) +
    strand('M47.6,80.0 Q49.8,81.1 52.0,80.1', 'rgba(44,39,30,.35)', .5) +
    body2('M46.6,78.2 Q46.0,80.6 46.7,83.0 L47.05,83.0 Q46.35,80.6 46.95,78.4 Z', SH2) +
    strand('M53.2,78.8 Q53.8,80.6 53.2,82.6', LT2, .5) +
    '</g>';
  const DRIDER = (expr = 'calm', bare = false) => sh(26) +
    '<g transform="translate(0,3)"><g transform="translate(0,1.5)">' + HAIR_BACK() + '</g></g>' +
    '<g transform="translate(0,3)">' + HIPS() + '</g>' +
    '<g transform="translate(50,136) scale(1.12) translate(-50,-136)">' +
    ABD_S() +
    '<g transform="translate(100,0) scale(-1,1)">' + LEGS_S_LEFT() + '</g>' +
    LEGS_S_LEFT() +
    CEPH_S() +
    strand('M42.5,93 Q50,95.2 57.5,93', CHIT_D, .7) +
    '</g>' +
    '<g transform="translate(0,3)">' + TORSO() +
    (bare ? '' : '<g class="dd-chest" style="transform-origin:50px 59px;animation-name:ddChestHopFlat">' + WEB_LOW() + '</g>') +
    CHEST(!bare) + ARMS_MAJORDOMO() + '</g>' +
    '<g transform="translate(0,3)"><g transform="translate(0,1.5)">' + HEAD(expr) + '</g></g>';

  const ART = {
    'drider': () => DRIDER('calm'),
    'drider-bare': () => DRIDER('calm', true)
  };

  window.SpritesDriderAsm = {
    has: k => !!ART[k],
    inner: k => (ART[k] ? ART[k]() : ''),
    keys: Object.keys(ART)
  };
})();
})();

// ===== sprites-drider.js (verbatim module copy, cave of drow elves) =====
(function () {
'use strict';

const SpritesDrider = (function () {
  // ── helper-конструкторы (1:1 из js/sprites.js) ──
  const sh = (rx = 30, cx = 50) =>
    `<ellipse cx="${cx}" cy="136" rx="${rx}" ry="5" fill="url(#ddShadow)"/>`;
  const limb = (d, w = 7, c = '#17110b') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const body2 = (d, f = '#1d150d') => `<path d="${d}" fill="${f}"/>`;
  const rim = (d, o = 0.5) =>
    `<path d="${d}" fill="none" stroke="#9a6a28" stroke-width="1.1" opacity="${o}" stroke-linecap="round"/>`;
  const strand = (d, c, w = 1) =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const rivet = (x, y, c = '#8a6a30') => `<circle cx="${x}" cy="${y}" r=".9" fill="${c}" opacity=".9"/>`;

  // ── палитры ──
  const SKIN = '#6b6355', SKIN_D = '#4a4335', SKIN_L = '#847b69';
  const HAIR = '#a9a494', HAIR_L = '#cfcabb', HAIR_M = '#8d887a', HAIR_SH = '#6f6a5c';
  const CHIT = '#3f382c', CHIT_D = '#26211a', CHIT_L = '#5c5344';
  const PLATE = '#7a7263', PLATE_L = '#948d7c';
  const CLAW = '#17110b';
  const EYE = '#9fd8f2';

  // ═══ ВЕРХ: тёмная эльфийка (анфас, без одежды; канон §4/§8) ═══

  const HAIR_BACK = () =>
    body2('M50,13.6 Q60.5,16 62.5,29 Q63.5,42 61,54 Q60.2,58 57.5,59 L56.8,46 Q58.5,36 57.5,27 Q55.5,17.5 50,16.4 Q44.5,17.5 42.5,27 Q41.5,36 43.2,46 L42.5,59 Q39.8,58 39,54 Q36.5,42 37.5,29 Q39.5,16 50,13.6 Z', HAIR_M) +
    body2('M50,13.6 Q60.5,16 62.5,29 Q63.5,42 61,54 Q60.2,58 57.5,59 Q59.6,46 58.8,33 Q58,22 50,16.6 Q46.5,16 44.6,18.6 Q47.2,14.8 50,13.6 Z', HAIR_SH) +
    body2('M50,13.6 Q57.5,15 60.2,21.4 Q61.6,25.2 61.8,29 Q60.2,22.6 55.6,19.2 Q52.4,17.2 50,17.2 Q47.6,17.2 44.4,19.2 Q39.8,22.6 38.2,29 Q38.4,25.2 39.8,21.4 Q42.5,15 50,13.6 Z', HAIR) +
    strand('M58.6,28 Q60,40 58.2,51', HAIR, .9) +
    strand('M41.4,28 Q40,40 41.8,51', HAIR_SH, .9);

  const NECK = () =>
    body2('M47.4,40.5 L47,49.5 Q50,51 53,49.5 L52.6,40.5 Q50,42.6 47.4,40.5 Z', SKIN) +
    body2('M47.4,40.5 L47,49.5 Q48,50.2 48.9,50.4 Q47.9,47 48.1,43.2 Z', SKIN_D) +
    body2('M52.6,40.5 L53,49.5 Q52,50.2 51.2,50.4 Q52.2,47 52,43.2 Z', SKIN_L);

  // шея КОРОТКАЯ (директива 2026-12-23: «вытянутая шея» = черта монстра):
  // колонна y42.5-49.5 + скаты трапеции к плечам, чтобы шея не стояла отдельно
  // шея БЕЗ скатов-квадратов (вердикт 2026-12-23: «над грудью два серых
  // размытых квадрата» = фигуры трапеции у шеи): спуск шеи к плечам — мягкие
  // штрихи-тени, не отдельные пластины
  const NECK_E = () =>
    body2('M46.8,42.5 L46.4,49.5 Q50,51.2 53.6,49.5 L53.2,42.5 Q50,44.6 46.8,42.5 Z', SKIN) +
    body2('M46.8,42.5 L46.4,49.5 Q47.6,50.2 48.6,50.4 Q47.5,47 47.7,43.4 Z', SKIN_D) +
    strand('M47.2,45.5 Q46,48 44.6,49.8', 'rgba(10,7,5,.22)', 1.1) +
    strand('M52.8,45.5 Q54,48 55.4,49.8', 'rgba(216,211,194,.16)', 1.1);

  const HEAD = () =>
    body2('M50,17.5 Q57.2,19.5 57.8,28 Q57.4,36.5 50,41.5 Q42.6,36.5 42.2,28 Q42.8,19.5 50,17.5 Z', SKIN) +
    // мягкие щеки (канон: лицо мягкое, не маска)
    body2('M43.4,30 Q44.2,35 47,38 Q44.6,35.6 43.9,31.6 Z', SKIN_D) +
    body2('M56.6,30 Q55.8,35 53,38 Q55.4,35.6 56.1,31.6 Z', 'rgba(10,7,5,.16)') +
    // уши скошенные
    '<g class="dd-ear-l">' +
    body2('M42.6,27.2 Q38.2,25.4 35.2,20.8 Q39,23.6 43.2,25.6 Z', SKIN) +
    strand('M41.4,25.2 Q39,23.6 37.4,22', SKIN_D, .6) +
    '</g>' +
    '<g class="dd-ear-r">' +
    body2('M57.4,27.2 Q61.8,25.4 64.8,20.8 Q61,23.6 56.8,25.6 Z', SKIN) +
    strand('M58.6,25.2 Q61,23.6 62.6,22', SKIN_D, .6) +
    '</g>' +
    // глаза лазурные: веко + ореолы БЕЗ размытия + зрачок-искра
    strand('M44.2,28.4 Q46.8,27.2 49.1,28.3', 'rgba(10,7,5,.5)', .7) +
    strand('M50.9,28.3 Q53.2,27.2 55.8,28.4', 'rgba(10,7,5,.5)', .7) +
    '<ellipse cx="46.8" cy="30.6" rx="3.2" ry="2.1" fill="' + EYE + '" opacity=".14"/>' +
    '<ellipse cx="53.2" cy="30.6" rx="3.2" ry="2.1" fill="' + EYE + '" opacity=".14"/>' +
    '<ellipse cx="46.8" cy="30.6" rx="2.1" ry="1.4" fill="' + EYE + '" opacity=".3"/>' +
    '<ellipse cx="53.2" cy="30.6" rx="2.1" ry="1.4" fill="' + EYE + '" opacity=".3"/>' +
    '<circle cx="46.8" cy="30.6" r="1.1" fill="' + EYE + '"/>' +
    '<circle cx="53.2" cy="30.6" r="1.1" fill="' + EYE + '"/>' +
    '<circle cx="46.4" cy="30.2" r=".35" fill="#eafcff" opacity=".8"/>' +
    '<circle cx="52.8" cy="30.2" r=".35" fill="#eafcff" opacity=".8"/>' +
    // брови тонкие
    strand('M44.4,27.2 Q46.6,26.3 48.6,27', HAIR_SH, .7) +
    strand('M51.4,27 Q53.4,26.3 55.6,27.2', HAIR_SH, .7) +
    // нос: тень + блик кончика
    strand('M50,32.2 Q49.5,34.2 50.4,34.8', 'rgba(10,7,5,.35)', .6) +
    strand('M50.6,34.6 Q51,34.9 51.2,35.2', 'rgba(216,211,194,.3)', .5) +
    // губы: верхняя тёмная + нижняя с бликом
    strand('M48.2,36.8 Q50,37.6 51.8,36.8', '#6a4a48', .9) +
    strand('M48.6,38 Q50,38.8 51.4,38', 'rgba(216,211,194,.35)', .7);

  const HAIR_FRONT = () =>
    // крона: объёмный капюшон-свуп от пробора + блики
    body2('M50,13.2 Q58.8,15 61.4,23.6 Q62.4,27.4 62.2,30.6 Q60,21.6 54.6,18.2 Q51.8,16.8 50,16.8 Q48.2,16.8 45.4,18.2 Q40,21.6 37.8,30.6 Q37.6,27.4 38.6,23.6 Q41.2,15 50,13.2 Z', HAIR) +
    body2('M49.2,14 Q43.2,16 40.8,23.4 Q39.8,27 39.8,30 Q39.4,23 42,18.4 Q45.2,15 49.2,14 Z', HAIR_L) +
    body2('M50.8,14 Q56.8,16 59.2,23.4 Q60.2,27 60.2,30 Q60.6,23 58,18.4 Q54.8,15 50.8,14 Z', HAIR_L) +
    strand('M46.4,15 Q43.4,17.4 42,21.6', HAIR_L, .8) +
    strand('M53.6,15 Q56.6,17.4 58,21.6', 'rgba(232,228,212,.6)', .8) +
    // боковые пряди-занавесы до груди + завитки + тени
    strand('M42,26 Q40.6,33 41.4,40 Q42,45 41.2,50 Q40.8,53 41.4,55.5', HAIR, 2.2) +
    strand('M58,26 Q59.4,33 58.6,40 Q58,45 58.8,50 Q59.2,53 58.6,55.5', HAIR, 2.2) +
    strand('M43.2,28 Q42.2,35 42.8,42 Q43.2,46 42.6,50', HAIR_M, 1.2) +
    strand('M56.8,28 Q57.8,35 57.2,42 Q56.8,46 57.4,50', HAIR_M, 1.2) +
    strand('M57.6,27 Q58.6,34 58,41', 'rgba(216,211,194,.5)', .9) +
    strand('M41.4,55.5 Q40.9,58 41.8,60', HAIR, 1.2) +
    strand('M58.6,55.5 Q59.1,58 58.2,60', HAIR, 1.2);

  const TORSO = () =>
    body2('M43.6,49.5 Q50,47.6 56.4,49.5 Q58,57 56.6,63.5 Q55.4,68.5 55,73 Q56,76.5 55.6,80 L44.4,80 Q44,76.5 45,73 Q44.6,68.5 43.4,63.5 Q42,57 43.6,49.5 Z', SKIN) +
    // дельты
    body2('M43.6,49.5 Q41.2,50.6 40.4,53.8 Q41.4,56 43.9,55.4 Z', SKIN) +
    body2('M56.4,49.5 Q58.8,50.6 59.6,53.8 Q58.6,56 56.1,55.4 Z', SKIN) +
    body2('M43.6,49.5 Q41.2,50.6 40.4,53.8 Q41.2,52 42.6,50.6 Z', SKIN_D) +
    // тональные бока (тень слева, свет справа)
    body2('M44,52 Q42.8,60 43.8,68 Q44.4,72 45.4,74.5 Q43.6,70.5 43.2,62 Q43.2,56 44,52 Z', SKIN_D) +
    body2('M56,52 Q57.2,60 56.2,68 Q55.6,72 54.6,74.5 Q56.4,70.5 56.8,62 Q56.8,56 56,52 Z', SKIN_L) +
    // ключицы
    strand('M46.4,51.8 Q48.6,52.8 49.8,52.6', 'rgba(10,7,5,.3)', .7) +
    strand('M50.2,52.6 Q51.4,52.8 53.6,51.8', 'rgba(10,7,5,.3)', .7) +
    // пупок + блик низа живота
    '<path d="M50,71 L50,72.2" stroke="#4a4335" stroke-width=".8" fill="none"/>' +
    strand('M48.6,73.4 Q50,74.2 51.4,73.4', 'rgba(216,211,194,.22)', .6);

  const CHEST_E = () => '<g class="dd-chest">' +
    body2('M41.6,53.6 Q46.2,51.8 49.6,54.2 Q51,59.4 49.4,64.2 Q44.4,65.4 42,61.4 Q41,57.2 41.6,53.6 Z', 'rgba(74,67,53,.28)') +
    body2('M58.4,53.6 Q53.8,51.8 50.4,54.2 Q49,59.4 50.6,64.2 Q55.6,65.4 58,61.4 Q59,57.2 58.4,53.6 Z', 'rgba(132,123,105,.32)') +
    body2('M42.4,59.4 Q43.8,63 46.6,64.2 Q43.8,62.6 43,59.8 Z', 'rgba(216,211,194,.15)') +
    body2('M57.6,59.4 Q56.2,63 53.4,64.2 Q56.2,62.6 57,59.8 Z', 'rgba(216,211,194,.13)') +
    '<path d="M49.9,64.2 Q48.7,67.6 45.2,67.6 Q42.2,67.4 41.8,63.8" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    '<path d="M50.1,64.2 Q51.3,67.6 54.8,67.6 Q57.8,67.4 58.2,63.8" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    body2('M49.6,55.2 Q50,58.6 49.7,62.8 L50.3,62.8 Q50,58.6 50.4,55.2 Z', 'rgba(10,7,5,.4)') +
    '<circle cx="46.3" cy="64.6" r=".9" fill="#3f3f46"/>' +
    '<circle cx="53.7" cy="64.6" r=".9" fill="#3f3f46"/>' +
    '</g>';

  const CHEST = () => '<g class="dd-chest">' +
    body2('M42.8,55.6 Q46.4,54.2 49.5,56.2 Q50.6,60.4 49.1,64.4 Q45.1,65.2 43,62.2 Q42.2,58.8 42.8,55.6 Z', 'rgba(74,67,53,.3)') +
    body2('M57.2,55.6 Q53.6,54.2 50.5,56.2 Q49.4,60.4 50.9,64.4 Q54.9,65.2 57,62.2 Q57.8,58.8 57.2,55.6 Z', 'rgba(132,123,105,.34)') +
    '<path d="M49.9,64.4 Q49,67.2 46,67.2 Q43.3,67 42.9,64.2" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    '<path d="M50.1,64.4 Q51,67.2 54,67.2 Q56.7,67 57.1,64.2" stroke="rgba(10,7,5,.5)" stroke-width=".8" fill="none"/>' +
    body2('M49.7,57.4 Q50,60.6 49.8,63.8 L50.2,63.8 Q50,60.6 50.3,57.4 Z', 'rgba(10,7,5,.4)') +
    // ТОЧКИ — неотъемлемая часть женской груди (§8); одежды нет — видимы
    '<circle cx="46.6" cy="65.4" r=".85" fill="#3f3f46"/>' +
    '<circle cx="53.4" cy="65.4" r=".85" fill="#3f3f46"/>' +
    '</g>';

  const ARM_L = () =>
    limb('M43.8,51 Q40.8,56 40,61.5 Q39.4,66 40.2,70.5', 3.1, SKIN) +
    body2('M41.6,52 Q39.6,56.5 39,61.5 Q38.6,66 39.4,70.5 Q40.2,66 40.6,61.5 Q41.2,56.5 42.8,52.6 Z', SKIN_D) +
    body2('M38.9,71.6 Q41.4,71 42.5,73.2 Q43.1,76 40.8,77.4 Q38.5,76.6 38.1,74.2 Z', SKIN) +
    // пальцы на панцире (мягкие со скруглёнными торцами) + большой
    strand('M41.2,76.6 Q42.8,79.2 43.4,82.2', SKIN, 1.05) +
    strand('M42.4,75.6 Q44.4,78.2 45.2,81.2', SKIN, 1.05) +
    strand('M43.6,74.6 Q45.8,76.8 46.8,79.8', SKIN, 1.0) +
    strand('M40,77 Q40.4,79.4 41.2,81.2', SKIN, .95) +
    strand('M38.6,73.4 Q37.6,74.8 37.4,76.4', SKIN_D, .9) +
    strand('M42,75 Q43.6,77.4 44.4,80', 'rgba(216,211,194,.3)', .5) +
    // контур кисти и просветы между пальцами (читаемость на тёмном хитине)
    strand('M38.1,74.2 Q38.5,76.6 40.8,77.4', 'rgba(10,7,5,.45)', .6) +
    strand('M41.8,76 Q43,78.4 43.6,81', 'rgba(10,7,5,.35)', .45) +
    strand('M43,75 Q44.8,77.4 45.6,80', 'rgba(10,7,5,.35)', .45) +
    strand('M44.2,74.2 Q46.2,76.2 47.2,79', 'rgba(10,7,5,.35)', .45);

  const ARM_R = () => '<g class="dd-arm-r">' +
    limb('M56.2,51 Q59.6,54.6 60.8,59.5 Q61.6,63 61.4,66.5', 3.1, SKIN) +
    limb('M61.4,66.5 Q62.8,58.5 63.6,51.5 Q64,48.5 64.2,46.5', 2.5, SKIN) +
    body2('M59.4,53 Q61.4,56.6 62,60.5 Q62.6,64 62.4,66.5 Q63,62 62.4,57.5 Q61.6,54 59.8,51.8 Z', SKIN_L) +
    body2('M62.7,44.4 Q64.8,43.3 66.1,45 Q66.9,47.5 65.2,49.2 Q63.1,48.5 62.5,46.3 Z', SKIN) +
    // длинные эльфийские пальцы: мягкие S-дуги с бликами
    strand('M63.1,44.8 Q62,41 62.8,37.6 Q63.2,36 64,34.8', SKIN, 1.0) +
    strand('M64.4,44.1 Q64.2,40 65.2,36.4 Q65.7,34.8 66.5,33.8', SKIN, 1.0) +
    strand('M65.6,44.6 Q66.2,40.6 67.2,37.6 Q67.7,36.2 68.4,35.4', SKIN, 1.0) +
    strand('M66.4,45.8 Q67.6,43 68.8,41', SKIN, .9) +
    strand('M62.9,46.8 Q61.3,45.4 60.5,43.6', SKIN, .9) +
    strand('M63.4,44 Q62.6,40.6 63.4,37.8', 'rgba(216,211,194,.35)', .5) +
    strand('M66,44 Q66.6,40.8 67.6,38', 'rgba(216,211,194,.35)', .5) +
    strand('M61.8,60 Q60.6,63 60.4,65.5', SKIN_D, .7) +
    '</g>';

  // ═══ НИЗ: жуткий паук (детали ФИГУРАМИ) ═══

  // нога-фигура: бедро-пластина + пателла + голик-штрих + блик + коготь +
  // кольцо-сустав; LEFT-комплект 4 ног, правая сторона = зеркало группы
  const LEG_ONE = (dFemur, dKnee, dTibia, dClaw, dRing, dBlick, patX, patY) =>
    body2(dFemur, CHIT) +
    body2('M' + (patX - 1.5) + ',' + (patY - 1.2) + ' Q' + patX + ',' + (patY - 1.8) + ' ' + (patX + 1.5) + ',' + (patY - 1.1) + ' Q' + (patX + 1.7) + ',' + (patY + .6) + ' ' + patX + ',' + (patY + 1.3) + ' Q' + (patX - 1.6) + ',' + (patY + .7) + ' ' + (patX - 1.5) + ',' + (patY - 1.2) + ' Z', CHIT_D) +
    limb(dTibia, 2.0, CHIT) +
    strand(dBlick, CHIT_L, .55) +
    strand(dRing, CHIT_D, .8) +
    body2(dClaw, CLAW);

  const LEGS_LEFT = () =>
    // A: поднятая вверх-наружу с когтями
    LEG_ONE(
      'M39,79 Q30,70 26,60 L28.8,58.4 Q32.4,68 40.6,77.4 Z',
      null, 'M27,59 Q22.5,48 20.5,40', 'M20.5,40 Q18.5,33 16.5,28 Q20,33.5 22,39.5 Z',
      'M25.6,57.6 L28.4,59.8', 'M28.2,58 Q23.6,48 21.6,41', 27, 59) +
    // B: средняя пара к земле
    LEG_ONE(
      'M37,84 Q26,88 20,95 L22.2,97.6 Q27.8,90.6 38.8,86.8 Z',
      null, 'M21,96 Q15.5,106 13.5,116 Q12.8,121 13,124', 'M13,124 Q12,128 10.5,131 Q13.5,128 14.6,124.6 Z',
      'M19.8,94.8 L22.6,97', 'M21.4,95 Q16.4,105 14.6,115', 21, 96) +
    // C: задне-средняя пара к земле
    LEG_ONE(
      'M39,88 Q30,96 26,105 L28.6,106.8 Q31.8,98 40.8,90.8 Z',
      null, 'M27,106 Q23.5,118 22.5,128', 'M22.5,128 Q21.8,131.5 20.6,134 Q23.4,131 24.2,128.4 Z',
      'M25.8,104.8 L28.6,106.8', 'M27.4,105 Q24.2,117 23.4,127', 27, 106) +
    // D: широкая задняя пара из-за брюшка
    LEG_ONE(
      'M32,98 Q22,104 15,111 L17,113.4 Q23.8,106 33.8,100.8 Z',
      null, 'M16,112 Q11,122 9.5,128 Q9,131 9.2,133', 'M9.2,133 Q8,135.5 6.8,137.5 Q9.6,135 10.6,133.6 Z',
      'M14.8,110.8 L17.4,113', 'M16.4,111 Q11.8,121 10.4,128', 16, 112) +
    // щетинки на бёдрах (жуткая текстура)
    strand('M30,72 Q28.6,70.6 27.4,69', CHIT_D, .5) +
    strand('M33,75 Q31.6,73.6 30.4,72.2', CHIT_D, .5) +
    strand('M27,90 Q25.4,89 24,87.8', CHIT_D, .5) +
    strand('M30,97 Q28.4,96 27,94.8', CHIT_D, .5);

  const LEGS = () =>
    LEGS_LEFT() +
    '<g transform="translate(100,0) scale(-1,1)">' + LEGS_LEFT() + '</g>';

  const ABDOMEN = () =>
    body2('M50,86 Q68,90 72,104 Q71,120 58,128 Q50,131 42,128 Q29,120 28,104 Q32,90 50,86 Z', CHIT) +
    // членистость: 4 перекрывающиеся хитиновые полосы (тень + блик-кромка)
    body2('M31,97 Q50,103 69,97 Q68,102 50,107 Q32,102 31,97 Z', CHIT_D) +
    strand('M31.6,97.6 Q50,103.4 68.4,97.6', CHIT_L, .6) +
    body2('M29.6,106 Q50,112 70.4,106 Q69.2,111.5 50,116 Q30.8,111.5 29.6,106 Z', CHIT_D) +
    strand('M30.2,106.6 Q50,112.4 69.8,106.6', CHIT_L, .6) +
    body2('M31,115 Q50,120.5 69,115 Q67.6,120.5 50,124.5 Q32.4,120.5 31,115 Z', CHIT_D) +
    strand('M31.6,115.6 Q50,121 68.4,115.6', CHIT_L, .6) +
    body2('M35,122.5 Q50,127 65,122.5 Q63.4,126.5 50,129.5 Q36.6,126.5 35,122.5 Z', CHIT_D) +
    // дорсальный светлый рисунок (киль-пластина)
    body2('M50,89 Q56.5,95 55.5,104 Q50,110.5 44.5,104 Q43.5,95 50,89 Z', PLATE) +
    body2('M50,91 Q54.5,96 53.8,103 Q50,107.8 46.2,103 Q45.5,96 50,91 Z', PLATE_L) +
    strand('M50,90 L50,108', 'rgba(10,7,5,.4)', .7) +
    // тональные бока + блик справа-сверху
    body2('M50,131 Q29,120 28,104 Q32,90 50,86 Q38,94 35,104 Q34,120 50,131 Z', CHIT_D) +
    body2('M50,86 Q68,90 72,104 Q64,94 55,89.4 Q52,87.4 50,86 Z', CHIT_L) +
    // КРУГ 89 (директор: «какая-то золотая нить справа... вычисти их»):
    // тёплая нить-блик rgba(240,217,160) УДАЛЕНА (остаток чужой палитры)
    // боковые пучки-щетинки
    strand('M29,101 Q26,103 24,107', HAIR_SH, .6) +
    strand('M28.4,105 Q25.4,107.5 23.8,111', HAIR_SH, .6) +
    strand('M29,109 Q26.2,111.5 25,115', HAIR_SH, .6) +
    strand('M71,101 Q74,103 76,107', HAIR_SH, .6) +
    strand('M71.6,105 Q74.6,107.5 76.2,111', HAIR_SH, .6) +
    strand('M71,109 Q73.8,111.5 75,115', HAIR_SH, .6) +
    // спирёры (серии мелких конусов сзади)
    body2('M46,128.5 Q45,131.5 44,133.5 Q46.2,131.5 47.2,129 Z', CHIT_D) +
    body2('M50,129.5 Q50,132.5 50,134.5 Q50.8,132.5 50.8,129.5 Z', CHIT_D) +
    body2('M54,128.5 Q55,131.5 56,133.5 Q53.8,131.5 52.8,129 Z', CHIT_D);

  const CEPHALO = () =>
    body2('M38,78 Q50,73.5 62,78 Q65.5,85 61,91 Q50,95.5 39,91 Q34.5,85 38,78 Z', CHIT) +
    // киль + блик киля
    strand('M50,75.5 L50,93', 'rgba(10,7,5,.45)', .9) +
    strand('M50.9,76.5 L50.7,92', CHIT_L, .6) +
    // передние панцирные пластины (светлые, с внутренним бликом)
    body2('M40,79 Q38.5,85 41,90.5 L44,90.5 Q41.5,85 43,79.6 Z', CHIT_L) +
    body2('M41.5,80 Q40.5,85 42.5,89.5 L43.5,89.5 Q42,85 43,80.6 Z', PLATE) +
    body2('M60,79 Q61.5,85 59,90.5 L56,90.5 Q58.5,85 57,79.6 Z', CHIT_L) +
    body2('M58.5,80 Q59.5,85 57.5,89.5 L56.5,89.5 Q58,85 57,80.6 Z', PLATE) +
    strand('M42,80.5 Q41,85 42.8,89', PLATE_L, .5) +
    strand('M58,80.5 Q59,85 57.2,89', PLATE_L, .5) +
    // КЛАСТЕР лазурных глаз (жуткая деталь + канон расы): средняя пара + 4 малых
    '<circle cx="47.4" cy="80.6" r=".8" fill="' + EYE + '" opacity=".9"/>' +
    '<circle cx="52.6" cy="80.6" r=".8" fill="' + EYE + '" opacity=".9"/>' +
    '<circle cx="47.4" cy="80.6" r="1.5" fill="' + EYE + '" opacity=".18"/>' +
    '<circle cx="52.6" cy="80.6" r="1.5" fill="' + EYE + '" opacity=".18"/>' +
    '<circle cx="44.6" cy="78.8" r=".45" fill="' + EYE + '" opacity=".8"/>' +
    '<circle cx="55.4" cy="78.8" r=".45" fill="' + EYE + '" opacity=".8"/>' +
    '<circle cx="49.2" cy="77.9" r=".4" fill="' + EYE + '" opacity=".7"/>' +
    '<circle cx="50.8" cy="77.9" r=".4" fill="' + EYE + '" opacity=".7"/>' +
    // хелицеры: сегмент + клешня-клык
    limb('M46.5,91 Q45.5,95 45,98', 2.2, CHIT_D) +
    body2('M45,98 Q44.2,101 43.4,103 Q45.2,100.5 46,98.5 Z', CLAW) +
    limb('M53.5,91 Q54.5,95 55,98', 2.2, CHIT_D) +
    body2('M55,98 Q55.8,101 56.6,103 Q54.8,100.5 54,98.5 Z', CLAW) +
    // педипальпы: бедро-голик-тарзус-коготь
    limb('M41,90 Q38,93 36.5,96.5', 2.4, CHIT) +
    limb('M36.5,96.5 Q35.5,99.5 35.8,102.5', 1.8, CHIT_D) +
    body2('M35.8,102.5 Q35.2,104.5 34,106 Q35.6,104.5 36.6,103 Z', CLAW) +
    strand('M36.8,96 Q35.9,99 36.2,102', CHIT_L, .5) +
    limb('M59,90 Q62,93 63.5,96.5', 2.4, CHIT) +
    limb('M63.5,96.5 Q64.5,99.5 64.2,102.5', 1.8, CHIT_D) +
    body2('M64.2,102.5 Q64.8,104.5 66,106 Q64.4,104.5 63.4,103 Z', CLAW) +
    strand('M63.2,96 Q64.1,99 63.8,102', CHIT_L, .5) +
    rivet(39.5, 84, CHIT_L) + rivet(60.5, 84, CHIT_L);

  // переход таза в хитин: каёмка-шов поверх кожи и головогруди
  const SEAM = () =>
    strand('M44.5,79.5 Q50,82.4 55.5,79.5', CHIT_D, 1.1) +
    strand('M45,80.8 Q50,83.4 55,80.8', PLATE, .45) +
    strand('M45.4,78.4 Q50,80.8 54.6,78.4', 'rgba(216,211,194,.2)', .6);

  // читаемость: тёплый rim справа + холодная кромка слева; ГОЛОВНЫЕ кромки
  // отдельно — в эльфийке-активе голова сдвинута на +3 и кромки идут за ней
  const RIMS_HEAD = () =>
    rim('M56.9,19 Q58.8,26 57.6,32', .4) +
    '<path d="M42.8,23 Q41.6,29 42.2,35" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".28"/>';
  const RIMS_TORSO = () =>
    '<path d="M44,52 Q43,60 43.8,68" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".28"/>' +
    rim('M56.6,52 Q57.8,60 56.8,68', .45) +
    rim('M60.6,55 Q62,60 61.6,65', .4);
  const RIMS = () => RIMS_HEAD() + RIMS_TORSO();


  // ── ЭЛЬФИЙКА ОТДЕЛЬНО: полноценная тёмная эльфийка, анфас, без одежды ──
  const HAIR_BACK_E = () =>
    body2('M50,13.6 Q62.5,16 64.5,30 Q65.5,46 62.5,63 Q61.5,69 57.5,70.5 L56.4,50 Q58.4,38 57.4,28 Q55.4,18 50,16.6 Q44.6,18 42.6,28 Q41.6,38 43.6,50 L42.5,70.5 Q38.5,69 37.5,63 Q34.5,46 35.5,30 Q37.5,16 50,13.6 Z', HAIR_M) +
    body2('M50,13.6 Q62.5,16 64.5,30 Q65.5,46 62.5,63 Q61.5,69 57.5,70.5 Q60.2,54 59.4,38 Q58.6,24 50,16.8 Q46.2,16.2 44.2,19 Q47.2,14.8 50,13.6 Z', HAIR_SH) +
    strand('M61.4,30 Q63,46 61,61', HAIR, .9) +
    strand('M38.6,30 Q37,46 39,61', HAIR_SH, .9);

  const TORSO_E = () =>
    // женские пропорции: плечи ЧУТЬ уже бёдер (не мужской V), талия уже груди
    body2('M43.2,49.5 Q50,47.6 56.8,49.5 Q58.2,57 56.8,63.5 Q55.6,68.5 55.2,73 Q57.2,77 58,81 Q57.2,84.6 55,85.6 L45,85.6 Q42.8,84.6 42,81 Q42.8,77 44.8,73 Q44.4,68.5 43.2,63.5 Q41.8,57 43.2,49.5 Z', SKIN) +
    body2('M43.2,49.5 Q41,50.6 40.2,53.8 Q41.2,56 43.5,55.4 Z', SKIN) +
    body2('M56.8,49.5 Q59,50.6 59.8,53.8 Q58.8,56 56.5,55.4 Z', SKIN) +
    body2('M43.2,49.5 Q41,50.6 40.2,53.8 Q40.8,52 42.2,50.6 Z', SKIN_D) +
    body2('M44,52 Q42.8,60 43.8,68 Q44.4,72 45.4,74.5 Q43.6,70.5 43.2,62 Q43.2,56 44,52 Z', SKIN_D) +
    body2('M56,52 Q57.2,60 56.2,68 Q55.6,72 54.6,74.5 Q56.4,70.5 56.8,62 Q56.8,56 56,52 Z', SKIN_L) +
    strand('M46.4,51.8 Q48.6,52.8 49.8,52.6', 'rgba(10,7,5,.3)', .7) +
    strand('M50.2,52.6 Q51.4,52.8 53.6,51.8', 'rgba(10,7,5,.3)', .7) +
    // таз: линия бёдер + паховые тени
    strand('M45,78.6 Q50,80.6 55,78.6', 'rgba(10,7,5,.3)', .7) +
    body2('M46,80 Q45,82.4 45.6,84.6 Q44.4,82.6 44.8,80.2 Z', SKIN_D) +
    body2('M54,80 Q55,82.4 54.4,84.6 Q55.6,82.6 55.2,80.2 Z', SKIN_D) +
    '<path d="M50,71 L50,72.2" stroke="#4a4335" stroke-width=".8" fill="none"/>' +
    strand('M48.6,73.4 Q50,74.2 51.4,73.4', 'rgba(216,211,194,.22)', .6);

  const LEGS_E = () =>
    // левая нога: бедро с лёгкой кривой + колено + голень + стопа (канон
    // «эстетичные тонкие ноги»: плавная кривая, не колонна)
    limb('M46.8,84.6 Q45.6,94 45.4,104', 4.4, SKIN) +
    limb('M45.4,104 Q44.6,114 43.8,122', 3.3, SKIN) +
    body2('M45.2,86 Q43.8,95 43.6,105 Q43.2,115 42.6,122 Q42,115 42.2,105 Q42.4,95 43.8,86 Z', SKIN_D) +
    body2('M44.6,102.6 Q43.6,104.4 43.4,106.8 Q42.8,104.4 43.8,102 Z', SKIN_D) +
    body2('M43.8,122 Q43,126.6 41.6,130.4 Q43.8,131.2 45.8,130.6 Q45.4,126.2 45.2,122.4 Z', SKIN) +
    body2('M43.8,122 Q43,126.6 41.6,130.4 Q42.8,127.2 43.4,122.6 Z', SKIN_D) +
    // правая нога (зеркало)
    limb('M53.2,84.6 Q54.4,94 54.6,104', 4.4, SKIN) +
    limb('M54.6,104 Q55.4,114 56.2,122', 3.3, SKIN) +
    body2('M54.8,86 Q56.2,95 56.4,105 Q56.8,115 57.4,122 Q58,115 57.8,105 Q57.6,95 56.2,86 Z', SKIN_L) +
    body2('M56.2,122 Q57,126.6 58.4,130.4 Q56.2,131.2 54.2,130.6 Q54.6,126.2 54.8,122.4 Z', SKIN) +
    body2('M56.2,122 Q57,126.6 58.4,130.4 Q57.2,127.2 56.6,122.6 Z', SKIN_D) +
    // внутренняя тень бёдер + блик колен + талия-кривая
    strand('M47.8,88 Q47,96 46.8,104', 'rgba(10,7,5,.28)', .8) +
    strand('M52.2,88 Q53,96 53.2,104', 'rgba(10,7,5,.28)', .8) +
    strand('M44,103 Q44.8,104.8 45.6,105.6', 'rgba(216,211,194,.25)', .6) +
    strand('M56,103 Q55.2,104.8 54.4,105.6', 'rgba(216,211,194,.25)', .6) +
    strand('M45.6,86.6 Q47,88.4 48.6,88.8', 'rgba(10,7,5,.3)', .7) +
    strand('M54.4,86.6 Q53,88.4 51.4,88.8', 'rgba(10,7,5,.3)', .7);

  const ARMS_E = () =>
    // левая рука: локоть ВНУЖУ-НАРУЖУ, предплечье к центру (естественная
    // поза, не «колонна манекена»); кисть свободная (канон: мягкие пальцы)
    limb('M43.8,51 Q40.6,55.6 39.4,61 Q38.6,66 39.4,70.5', 3.0, SKIN) +
    limb('M39.4,70.5 Q39.8,75 40.4,79', 2.4, SKIN) +
    body2('M41.8,52 Q39.8,56.5 39.2,62 Q38.8,67 39,71 Q39.8,67 40.2,62 Q40.8,56.5 42.8,52.6 Z', SKIN_D) +
    body2('M39.8,80 Q41.8,79.6 42.6,81.4 Q43,83.8 41.2,85 Q39.4,84.2 39.2,82 Z', SKIN) +
    strand('M40.6,84.6 Q41,87 41.6,89', SKIN, .95) +
    strand('M41.6,84.2 Q42.2,86.6 42.8,88.6', SKIN, .95) +
    strand('M42.4,83.6 Q43.2,85.8 43.8,87.6', SKIN, .9) +
    strand('M39.8,82.4 Q39.2,84 39,85.6', SKIN_D, .8) +
    strand('M41.2,81 Q41.8,84 42.2,86.6', 'rgba(216,211,194,.3)', .5) +
    // правая рука (зеркало)
    limb('M56.2,51 Q59.4,55.6 60.6,61 Q61.4,66 60.6,70.5', 3.0, SKIN) +
    limb('M60.6,70.5 Q60.2,75 59.6,79', 2.4, SKIN) +
    body2('M58.2,52 Q60.2,56.5 60.8,62 Q61.2,67 61,71 Q60.2,67 59.8,62 Q59.2,56.5 57.2,52.6 Z', SKIN_L) +
    body2('M60.2,80 Q58.2,79.6 57.4,81.4 Q57,83.8 58.8,85 Q60.6,84.2 60.8,82 Z', SKIN) +
    strand('M59.4,84.6 Q59,87 58.4,89', SKIN, .95) +
    strand('M58.4,84.2 Q57.8,86.6 57.2,88.6', SKIN, .95) +
    strand('M57.6,83.6 Q56.8,85.8 56.2,87.6', SKIN, .9) +
    strand('M60.2,82.4 Q60.8,84 61,85.6', SKIN_D, .8) +
    strand('M58.8,81 Q58.2,84 57.8,86.6', 'rgba(216,211,194,.3)', .5);

  // РУКИ v2: копия ARMS_E, сдвинутая НАРУЖУ на 1 юнит — при новой ширине чаш
  // рука-в-спереди перекрывала кромку чаши и её тёплая plate давала на груди
  // «лямку»; v2: рука ЗА грудью (рисуется до BREAST2), наружный срез виден
  const ARMS2 = () =>
    limb('M42.8,51 Q39.6,55.6 38.4,61 Q37.6,66 38.4,70.5', 3.0, SKIN) +
    limb('M38.4,70.5 Q38.8,75 39.4,79', 2.4, SKIN) +
    body2('M40.8,52 Q38.8,56.5 38.2,62 Q37.8,67 38,71 Q38.8,67 39.2,62 Q39.8,56.5 41.8,52.6 Z', SKIN_D) +
    body2('M38.8,80 Q40.8,79.6 41.6,81.4 Q42,83.8 40.2,85 Q38.4,84.2 38.2,82 Z', SKIN) +
    strand('M39.6,84.6 Q40,87 40.6,89', SKIN, .95) +
    strand('M40.6,84.2 Q41.2,86.6 41.8,88.6', SKIN, .95) +
    strand('M41.4,83.6 Q42.2,85.8 42.8,87.6', SKIN, .9) +
    strand('M38.8,82.4 Q38.2,84 38,85.6', SKIN_D, .8) +
    strand('M40.2,81 Q40.8,84 41.2,86.6', 'rgba(216,211,194,.3)', .5) +
    limb('M57.2,51 Q60.4,55.6 61.6,61 Q62.4,66 61.6,70.5', 3.0, SKIN) +
    limb('M61.6,70.5 Q61.2,75 60.6,79', 2.4, SKIN) +
    body2('M59.2,52 Q61.2,56.5 61.8,62 Q62.2,67 62,71 Q61.2,67 60.8,62 Q60.2,56.5 58.2,52.6 Z', SKIN_L) +
    body2('M61.2,80 Q59.2,79.6 58.4,81.4 Q58,83.8 59.8,85 Q61.6,84.2 61.8,82 Z', SKIN) +
    strand('M60.4,84.6 Q60,87 59.4,89', SKIN, .95) +
    strand('M59.4,84.2 Q58.8,86.6 58.2,88.6', SKIN, .95) +
    strand('M58.6,83.6 Q57.8,85.8 57.2,87.6', SKIN, .9) +
    strand('M61.2,82.4 Q61.8,84 62,85.6', SKIN_D, .8) +
    strand('M59.8,81 Q59.2,84 58.8,86.6', 'rgba(216,211,194,.3)', .5);

  // ВОЛОСЫ эльфийки-актива (директива 2026-12-23: «какие-то клоки волос
  // спереди» = черта монстра): передних занавесов до груди НЕТ — только крона
  // со свупами от пробора + КОРОТКИЕ пряди-обрамления до челюсти; задняя
  // масса (HAIR_BACK_E) остаётся за плечами
  // ПРИЧЁСКА эльфийки-актива ЦЕЛЬНАЯ (вердикт 2026-12-23 «причёска будто у
  // неё лучевая болезнь» = россыпь тонких прядей спереди): формы-ФИГУРЫ, не
  // штрихи: купол кроны со свупами от пробора + ДВЕ ГЛАДКИЕ S-пряди-занавеса
  // от висков по плечам до груди с завитками (ширина 2.4-3, как у одобренной
  // лучницы итерация 24/25) + задняя масса за плечами; никаких тонких
  // «волосков» и вьющихся бликов спереди
  const HAIR_FRONT_E = () =>
    // купол кроны: два свупа от центрального пробора (фигуры)
    body2('M50,13.4 Q57.6,14.8 60.6,21.4 Q62,24.8 62.2,28.4 Q60.4,21.4 55.4,18 Q52.4,16.2 50,16.2 Q47.6,16.2 44.6,18 Q39.6,21.4 37.8,28.4 Q38,24.8 39.4,21.4 Q42.4,14.8 50,13.4 Z', HAIR) +
    body2('M49.4,14.2 Q43.6,16.2 41.4,22.6 Q40.4,26 40.2,29 Q40,22.6 42.4,18.6 Q45.6,15.2 49.4,14.2 Z', HAIR_L) +
    body2('M50.6,14.2 Q56.4,16.2 58.6,22.6 Q59.6,26 59.8,29 Q60,22.6 57.6,18.6 Q54.4,15.2 50.6,14.2 Z', HAIR_L) +
    strand('M50,14.6 L50,17.6', HAIR_SH, .6) +
    body2('M43.8,26.5 Q44.6,22 48.4,20.2 Q52.4,18.8 55.8,20.6 Q52,19.8 48.8,21.6 Q45.6,23.4 44.8,27 Z', HAIR) +
    body2('M50.6,19.4 Q54.6,19.6 57,22.2 Q54.2,20.8 51.2,21 Z', HAIR_L) +
    strand('M45,25.5 Q47.6,22.6 51,21.8', HAIR_M, .8) +
    strand('M55,21 Q52.6,20.4 50,21', HAIR_L, .7) +
    // левая прядь-занавес: гладкая S-дуга от виска по плечу до груди + завиток
    body2('M42.8,25.6 Q40.6,33 41.4,40.5 Q42,46.5 41,51.5 Q40.4,55 41.2,57.5 Q42,59.4 43.6,59 Q42.6,56.4 43,52 Q43.8,46.5 43.2,40.5 Q42.6,33 44.4,26.6 Z', HAIR) +
    body2('M43.2,27 Q41.6,33.5 42.2,40 Q42.8,46 42,51 Q41.6,54.5 42.2,56.8 Q42.8,55 42.8,51.4 Q43.6,46 43,40 Q42.4,33.5 44,27.6 Z', HAIR_M) +
    body2('M41.2,57.5 Q40.4,60 41.4,62 Q42.6,63 43.6,61.6 Q42.6,60 42.4,58.2 Z', HAIR) +
    // правая прядь-занавес (зеркало)
    body2('M57.2,25.6 Q59.4,33 58.6,40.5 Q58,46.5 59,51.5 Q59.6,55 58.8,57.5 Q58,59.4 56.4,59 Q57.4,56.4 57,52 Q56.2,46.5 56.8,40.5 Q57.4,33 55.6,26.6 Z', HAIR) +
    body2('M56.8,27 Q58.4,33.5 57.8,40 Q57.2,46 58,51 Q58.4,54.5 57.8,56.8 Q57.2,55 57.2,51.4 Q56.4,46 57,40 Q57.6,33.5 56,27.6 Z', HAIR_M) +
    body2('M58.8,57.5 Q59.6,60 58.6,62 Q57.4,63 56.4,61.6 Q57.4,60 57.6,58.2 Z', HAIR) +
    // один световой блик по правой пряди (не россыпь)
    strand('M57.6,28 Q58.6,34 58,41', 'rgba(216,211,194,.45)', .8);

  // ГОЛОВА ОПУЩЕНА на уровень шеи (директива 2026-12-23: «голову опусти на
  // уровень шеи» + набросок): группа головы + передних волос + задней массы
  // сдвинута на +3: подбородок садится на верх шеи, шея становится короткой
  const ELF_FULL = () => sh(26) +
    '<g transform="translate(0,3)">' + HAIR_BACK_E() + '</g>' +
    LEGS_E() +
    TORSO_E() +
    CHEST_E() +
    ARMS_E() +
    NECK_E() +
    '<g transform="translate(0,3)">' + HEAD() + HAIR_FRONT_E() + '</g>' +
    '<g transform="translate(0,3)">' + RIMS_HEAD() + '</g>' +
    RIMS_TORSO();

  // ── ПАУК ОТДЕЛЬНО: анатомия реального паука (тарантул), анфас ──
  // строение:prosoma (головогрудь: киль, панцирные пластины, 8 глаз двумя
  // рядами, хелицеры с клешнями-клыками, педипальпы с тарзус-бульбой) +
  // opisthosoma (брюшко за головогрудью: членистые полосы, дорсальный
  // рисунок, спирёры, щетинки) + 8 суставовчатых ног: бедро-пластина ВВЕРХ-
  // наружу (колено-арка выше линии тела!), пателла-бугор, голик-штрих вниз-
  // наружу, метатарзус + коготь в земле; правая сторона — зеркальная группа.
  const LEG_ONE_S = (dFemur, dTibia, dMeta, dClaw, dRing, dBlick, patX, patY, wFem) =>
    body2(dFemur, CHIT) +
    body2('M' + (patX - 1.6) + ',' + (patY - 1.2) + ' Q' + patX + ',' + (patY - 1.9) + ' ' + (patX + 1.6) + ',' + (patY - 1.1) + ' Q' + (patX + 1.8) + ',' + (patY + .7) + ' ' + patX + ',' + (patY + 1.4) + ' Q' + (patX - 1.7) + ',' + (patY + .8) + ' ' + (patX - 1.6) + ',' + (patY - 1.2) + ' Z', CHIT_D) +
    limb(dTibia, wFem, CHIT) +
    strand(dBlick, CHIT_L, .55) +
    limb(dMeta, 1.4, CHIT_D) +
    strand(dRing, CHIT_D, .8) +
    body2(dClaw, CLAW);

  const LEGS_S_LEFT = () =>
    // передняя пара: вперёд-наружу, колено-арка высоко; КРУГ 90 (директор:
    // «паукам добавь анимации как у драйдера»): группы .dd-sleg — те же
    // пивоты/циклы/фазы, что у ног драйдера (asm-модуль)
    '<g class="dd-sleg" style="transform-origin:41px 99px;animation-duration:5.4s;animation-delay:-0.6s">' +
    LEG_ONE_S(
      'M42,98 Q34,90 28,84 L26.4,86.4 Q32.6,92.4 40.8,100.2 Z',
      'M27,85 Q22,98 21,110 Q20.6,117 21,122', 'M21,122 Q21.5,126 22.5,129',
      'M22.5,129 Q23.5,132 24.5,134 Q22.6,132 21.6,129.6 Z',
      'M25.6,84 L28.4,86.2', 'M28.2,85 Q23.4,97 22.4,109', 27, 85, 2.4) +
    '</g>' +
    // вторая пара: шире, колено на уровне плеч
    '<g class="dd-sleg" style="transform-origin:39px 103px;animation-duration:6.3s;animation-delay:-3.1s">' +
    LEG_ONE_S(
      'M40,102 Q30,96 24,92 L22.8,94.6 Q28.8,98.8 38.8,104.2 Z',
      'M23,93 Q16,104 14,116 Q13.4,122 13.6,126', 'M13.6,126 Q14,129 14.8,131.5',
      'M14.8,131.5 Q15.4,134 16.2,135.8 Q14.2,134 13.4,131.8 Z',
      'M22.8,91.8 L25.4,94', 'M24.4,92 Q17.4,103 15.4,115', 23, 93, 2.4) +
    '</g>' +
    // третья пара: назад-наружу
    '<g class="dd-sleg" style="transform-origin:39px 107px;animation-duration:5.8s;animation-delay:-1.7s">' +
    LEG_ONE_S(
      'M40,106 Q30,104 24,102 L23.4,104.8 Q29.4,107 39,108.2 Z',
      'M23.6,103 Q15,112 12,122 Q11,127 11,131', 'M11,131 Q11,133 11.2,135',
      'M11.2,135 Q10.6,137 9.6,138.6 Q11.8,137 12.6,135.2 Z',
      'M22.4,101.8 L25,104', 'M25,102 Q16.4,111 13.4,121', 23.6, 103, 2.3) +
    '</g>' +
    // четвёртая пара: назад-вниз (опорная)
    '<g class="dd-sleg" style="transform-origin:40px 112px;animation-duration:6.9s;animation-delay:-4.8s">' +
    LEG_ONE_S(
      'M42,110 Q34,112 28,112 L28,114.8 Q34.4,114.8 42,112.8 Z',
      'M28,113 Q20,120 16,128 Q14.6,131 14.4,133.5', 'M14.4,133.5 Q14.4,135 14.6,136',
      'M14.6,136 Q14,138 13,139.5 Q15.2,138 16,136.4 Z',
      'M27,111.8 L29.4,114', 'M29.4,112 Q21.4,119 17.4,127', 28, 113, 2.2) +
    '</g>' +
    // щетинки на бёдрах
    strand('M33,90 Q31.6,88.6 30.4,87.2', CHIT_D, .5) +
    strand('M30,100 Q28.4,99 27,97.8', CHIT_D, .5) +
    strand('M29,106 Q27.4,105.4 26,104.4', CHIT_D, .5) +
    strand('M33,111 Q31.4,111 30,110.4', CHIT_D, .5);

  const ABD_S = () =>
    // брюшко шире головогруди (виднеется по бокам и снизу — как у паука)
    body2('M50,94 Q68,97 70,112 Q68,127 50,130 Q32,127 30,112 Q32,97 50,94 Z', CHIT) +
    body2('M32,104 Q50,109.4 68,104 Q67,108.8 50,112.8 Q33,108.8 32,104 Z', CHIT_D) +
    strand('M32.6,104.6 Q50,110 67.4,104.6', CHIT_L, .6) +
    body2('M31,114 Q50,119 69,114 Q67.6,118.8 50,122.4 Q32.4,118.8 31,114 Z', CHIT_D) +
    strand('M31.6,114.6 Q50,119.6 68.4,114.6', CHIT_L, .6) +
    // дорсальный рисунок: светлые листовидные узлы
    body2('M50,98 Q56,104.5 55,112 Q50,118 45,112 Q44,104.5 50,98 Z', PLATE) +
    body2('M50,100.4 Q54.2,105.4 53.6,111 Q50,115.4 46.4,111 Q45.8,105.4 50,100.4 Z', PLATE_L) +
    strand('M50,98.6 L50,116.5', 'rgba(10,7,5,.4)', .7) +
    body2('M50,130 Q32,127 30,112 Q32,97 50,94 Q39,102 37,112 Q37,125 50,130 Z', CHIT_D) +
    strand('M30.6,108 Q28,109.4 26.4,112', HAIR_SH, .55) +
    strand('M30.4,114 Q27.8,115.8 26.6,118.4', HAIR_SH, .55) +
    strand('M69.4,108 Q72,109.4 73.6,112', HAIR_SH, .55) +
    strand('M69.6,114 Q72.2,115.8 73.4,118.4', HAIR_SH, .55) +
    // спирёры
    body2('M47,128.6 Q46.4,131.4 45.6,133 Q47.4,131.2 48,129.2 Z', CHIT_D) +
    body2('M50,129.4 Q50,132.2 50,134 Q50.8,132.2 50.8,129.4 Z', CHIT_D) +
    body2('M53,128.6 Q53.6,131.4 54.4,133 Q52.6,131.2 52,129.2 Z', CHIT_D);

  const CEPH_S = () =>
    body2('M38,96 Q50,91.5 62,96 Q65,103 61,109 Q50,113.5 39,109 Q35,103 38,96 Z', CHIT) +
    strand('M50,93.5 L50,111', 'rgba(10,7,5,.45)', .9) +
    strand('M50.9,94.5 L50.7,110', CHIT_L, .6) +
    body2('M40,97 Q38.6,103 41,108.5 L44,108.5 Q41.6,103 43,97.6 Z', CHIT_L) +
    body2('M41.5,98 Q40.6,103 42.5,107.5 L43.5,107.5 Q42.1,103 43,98.6 Z', PLATE) +
    body2('M60,97 Q61.4,103 59,108.5 L56,108.5 Q58.4,103 57,97.6 Z', CHIT_L) +
    body2('M58.5,98 Q59.4,103 57.5,107.5 L56.5,107.5 Q57.9,103 57,98.6 Z', PLATE) +
    // 8 глаз двумя рядами (анатомия): средние передние крупные + малые по кругу
    '<circle cx="47.4" cy="97.6" r=".9" fill="' + EYE + '" opacity=".95"/>' +
    '<circle cx="52.6" cy="97.6" r=".9" fill="' + EYE + '" opacity=".95"/>' +
    '<circle cx="47.4" cy="97.6" r="1.7" fill="' + EYE + '" opacity=".18"/>' +
    '<circle cx="52.6" cy="97.6" r="1.7" fill="' + EYE + '" opacity=".18"/>' +
    '<circle cx="44.2" cy="95.6" r=".5" fill="' + EYE + '" opacity=".8"/>' +
    '<circle cx="55.8" cy="95.6" r=".5" fill="' + EYE + '" opacity=".8"/>' +
    '<circle cx="49" cy="94.6" r=".45" fill="' + EYE + '" opacity=".7"/>' +
    '<circle cx="51" cy="94.6" r=".45" fill="' + EYE + '" opacity=".7"/>' +
    '<circle cx="41.8" cy="98.4" r=".45" fill="' + EYE + '" opacity=".7"/>' +
    '<circle cx="58.2" cy="98.4" r=".45" fill="' + EYE + '" opacity=".7"/>' +
    // хелицеры: сегмент + изогнутый клык; КРУГ 90 (директор: «паукам
    // добавь анимации как у драйдера»): КАЖДОЕ жвало в группе .dd-chel-l/r
    // (пивот = основание; те же циклы/фазы, что у драйдера в asm-модуле)
    '<g class="dd-chel-l" style="transform-origin:46.5px 109px;animation-duration:4.7s;animation-delay:-1.3s">' +
    limb('M46.5,109 Q45.8,113 45.4,116', 2.4, CHIT_D) +
    body2('M45.4,116 Q44.6,119 43.8,121.5 Q45.6,118.8 46.4,116.6 Z', CLAW) +
    '</g>' +
    '<g class="dd-chel-r" style="transform-origin:53.5px 109px;animation-duration:5.3s;animation-delay:-3.6s">' +
    limb('M53.5,109 Q54.2,113 54.6,116', 2.4, CHIT_D) +
    body2('M54.6,116 Q55.4,119 56.2,121.5 Q54.4,118.8 53.6,116.6 Z', CLAW) +
    '</g>' +
    // педипальпы: бедро-голик-тарзус-бульба-коготь
    limb('M41,108 Q38,111 36.5,114.5', 2.2, CHIT) +
    limb('M36.5,114.5 Q35.6,117.5 35.8,120', 1.7, CHIT_D) +
    body2('M34.4,119.6 Q35.6,118.8 36.8,119.6 Q37.2,121.8 35.6,123 Q34,121.8 34.4,119.6 Z', CHIT_D) +
    body2('M35.6,123 Q35,124.6 34.2,125.8 Q35.8,124.6 36.4,123.2 Z', CLAW) +
    strand('M36.8,114 Q35.9,117 36.2,119.6', CHIT_L, .5) +
    limb('M59,108 Q62,111 63.5,114.5', 2.2, CHIT) +
    limb('M63.5,114.5 Q64.4,117.5 64.2,120', 1.7, CHIT_D) +
    body2('M63.2,119.6 Q64.4,118.8 65.6,119.6 Q66,121.8 64.4,123 Q62.8,121.8 63.2,119.6 Z', CHIT_D) +
    body2('M64.4,123 Q65,124.6 65.8,125.8 Q64.2,124.6 63.6,123.2 Z', CLAW) +
    strand('M63.2,114 Q64.1,117 63.8,119.6', CHIT_L, .5) +
    rivet(39.5, 102, CHIT_L) + rivet(60.5, 102, CHIT_L);

  const SPIDER_FRONT = () => sh(24) +
    ABD_S() +
    '<g transform="translate(100,0) scale(-1,1)">' + LEGS_S_LEFT() + '</g>' +
    LEGS_S_LEFT() +
    CEPH_S() +
    // КРУГ 89 (директор: «какая-то золотая нить справа (видимо остатки
    // другой модели), вычисти их»): ЗОЛОТАЯ кромка rim #9a6a28 справа на
    // брюшке УДАЛЕНА; холодная левая кромка #5a6a72 (канон дроу) сохранена
    '<path d="M35,98 Q33,103 35,108" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".28"/>';

  const SPIDER_SIDE = () =>
    sh(26) +
    // дальние ноги (тёмный план, ЗА корпусом): три пары сзади-справа;
    // КРУГ 90: каждая пара в группе .dd-sleg (как у драйдера: дёрганые
    // серии + затишье; пивот = корень бедра пары)
    '<g class="dd-sleg" style="transform-origin:56px 100px;animation-duration:5.9s;animation-delay:-2.2s">' +
    limb('M56,100 Q64,94 70,92', 2.0, CHIT_D) +
    limb('M70,92 Q74,102 74,112', 1.6, CHIT_D) +
    limb('M74,112 Q74.2,124 74,132', 1.4, CHIT_D) +
    body2('M74,132 Q73.6,134.6 72.8,136.6 Q74.8,134.6 75.4,132.4 Z', CLAW) +
    '</g>' +
    '<g class="dd-sleg" style="transform-origin:58px 106px;animation-duration:6.6s;animation-delay:-4.1s">' +
    limb('M58,106 Q68,102 76,102', 2.0, CHIT_D) +
    limb('M76,102 Q80,110 80.4,120', 1.6, CHIT_D) +
    limb('M80.4,120 Q80.6,128 80.4,133', 1.4, CHIT_D) +
    body2('M80.4,133 Q80,135.6 79.2,137.6 Q81.2,135.6 81.8,133.4 Z', CLAW) +
    '</g>' +
    '<g class="dd-sleg" style="transform-origin:58px 110px;animation-duration:5.5s;animation-delay:-0.9s">' +
    limb('M58,110 Q68,112 76,114', 1.9, CHIT_D) +
    limb('M76,114 Q80,120 80.6,127', 1.5, CHIT_D) +
    body2('M80.6,127 Q80.4,130 79.6,132.4 Q81.4,130.2 82,128 Z', CLAW) +
    '</g>' +
    // брюшко в профиль: масса сзади-сверху, членистые полосы, дорсальный
    // киль-пластина, спирёры и щетинки на заднем краю
    body2('M62,92 Q76,96 79,108 Q78,122 66,128 Q54,130 48,122 Q44,112 46,102 Q50,92 62,92 Z', CHIT) +
    body2('M48,108 Q62,113 76,108 Q74.6,112.6 62,116 Q49.6,112.6 48,108 Z', CHIT_D) +
    strand('M48.6,108.6 Q62,113.4 75.4,108.6', CHIT_L, .6) +
    body2('M49,116 Q62,120.6 75,116 Q73.8,120.4 62,123.6 Q50.2,120.4 49,116 Z', CHIT_D) +
    strand('M49.6,116.6 Q62,121 74.4,116.6', CHIT_L, .6) +
    body2('M60,96 Q68,102 67,110 Q60,116 54,110 Q53,102 60,96 Z', PLATE) +
    body2('M60,98.4 Q65.6,103.4 64.8,109 Q60,113 56.2,109 Q55.4,103.4 60,98.4 Z', PLATE_L) +
    strand('M60,96.6 L60,114.5', 'rgba(10,7,5,.4)', .7) +
    body2('M76,124 Q78.4,127.6 80.6,130.4 Q77.4,128.6 75,125.6 Z', CHIT_D) +
    body2('M72,127 Q73.4,130.4 74.6,133 Q72,130.8 70.6,128 Z', CHIT_D) +
    strand('M78,104 Q80.6,106 82,109', HAIR_SH, .55) +
    strand('M78.6,110 Q81.2,112.4 82.4,115.4', HAIR_SH, .55) +
    strand('M77.6,116 Q80,119 80.8,122', HAIR_SH, .55) +
    // головогрудь в профиль (киль + пластины); глаза у переднего края
    body2('M36,100 Q38,92 48,90 Q56,90 58,96 Q58,104 54,108 Q44,110 38,108 Q35,104 36,100 Z', CHIT) +
    strand('M40,94 Q50,91.6 56,95.6', CHIT_L, .6) +
    body2('M42,96 Q50,93.6 55,97.6 Q54,103.6 48,105.6 Q43,103.6 42,96 Z', PLATE) +
    strand('M44,98 Q49,96.4 53,99', CHIT_L, .5) +
    '<circle cx="37.4" cy="99.4" r=".7" fill="' + EYE + '" opacity=".95"/>' +
    '<circle cx="38.8" cy="96.4" r=".5" fill="' + EYE + '" opacity=".8"/>' +
    '<circle cx="39.2" cy="102.2" r=".5" fill="' + EYE + '" opacity=".8"/>' +
    // хелицеры (два) + педипальпа вперёд-вниз; КРУГ 90: жвалы в .dd-chel
    '<g class="dd-chel-l" style="transform-origin:38px 108px;animation-duration:4.7s;animation-delay:-1.3s">' +
    limb('M38,108 Q36,114 35,118', 2.2, CHIT_D) +
    body2('M35,118 Q34,122 32.6,125 Q35,122.4 36,119 Z', CLAW) +
    '</g>' +
    '<g class="dd-chel-r" style="transform-origin:41px 109px;animation-duration:5.3s;animation-delay:-3.6s">' +
    limb('M41,109 Q40,114 39.4,117', 1.8, CHIT_D) +
    body2('M39.4,117 Q38.8,120.4 37.8,123 Q39.8,120.6 40.6,118 Z', CLAW) +
    '</g>' +
    limb('M40,110 Q37,114 36,117', 1.5, CHIT) +
    body2('M35.4,116.6 Q34.6,118.4 34,120 Q35.6,118.6 36.4,117.2 Z', CHIT_D) +
    // ближние ноги (яркий план): передняя, вторая, третья, опорная задняя;
    // КРУГ 90: каждая в .dd-sleg (пивот = корень бедра пары, циклы разные)
    '<g class="dd-sleg" style="transform-origin:44px 104px;animation-duration:5.6s;animation-delay:-2.4s">' +
    LEG_ONE_S(
      'M44,104 Q38,96 32,90 L29.8,93 Q36.2,99.6 42.2,107.4 Z',
      'M31,91 Q26,102 25,114 Q24.6,120 25,125', 'M25,125 Q25.4,128 26.2,130.5',
      'M26.2,130.5 Q27,133 28,134.8 Q26,133 25.2,130.8 Z',
      'M29.2,89.4 L32.6,92.4', 'M31,91 Q26.6,101 25.6,113', 30, 91, 2.9) +
    '</g>' +
    '<g class="dd-sleg" style="transform-origin:44px 108px;animation-duration:6.1s;animation-delay:-4.3s">' +
    LEG_ONE_S(
      'M44,108 Q36,104 30,102 L28.2,105.4 Q34.6,108.4 42.6,111.4 Z',
      'M30,103 Q22,112 19,122 Q18,127 18,131', 'M18,131 Q18.2,133.4 18.8,135',
      'M18.8,135 Q18.4,137 17.6,138.4 Q19.6,137 20.2,135.4 Z',
      'M27.8,102 L31.2,105.2', 'M30,103 Q23,111 20.4,121', 29, 103, 2.8) +
    '</g>' +
    '<g class="dd-sleg" style="transform-origin:48px 110px;animation-duration:5.2s;animation-delay:-1.2s">' +
    LEG_ONE_S(
      'M48,110 Q42,112 36,114 L35.6,117.4 Q42.2,115.4 48.4,113.2 Z',
      'M36,115 Q30,122 28,129 Q27.4,132 27.4,134', 'M27.4,134 Q27.4,135.4 27.8,136.4',
      'M27.8,136.4 Q27.2,138 26.4,139.4 Q28.4,138.2 29,136.6 Z',
      'M34.6,113 L37.8,116.2', 'M36,115 Q31,121 29,128', 36, 115, 2.7) +
    '</g>' +
    '<g class="dd-sleg" style="transform-origin:52px 110px;animation-duration:6.8s;animation-delay:-3.5s">' +
    LEG_ONE_S(
      'M52,110 Q48,116 44,120 L45,122.8 Q50,118.4 53.8,113 Z',
      'M45,121 Q41,127 39,132 Q38.4,134.4 38.6,136', 'M38.6,136 Q38.6,137.2 39,138.2',
      'M39,138.2 Q38.2,139.6 37.2,140.6 Q39.4,139.4 40,138 Z',
      'M43.8,118 L47.2,121.4', 'M45,121 Q42,126 40,131', 45, 121, 2.6) +
    '</g>';

  // ── ПАУК В ПОЛУПРОФИЛЕ (круг 89): вид под углом ~30° — брюшко повёрнуто
  // (rotate -18° вокруг своего центра + сдвиг), головогрудь уже и глазами
  // смещена влево; ДАЛЬНИЕ (правые) ноги = сжатое зеркало LEGS_S_LEFT ЗА
  // корпусом (scale .85, стопы выше линии грунта = глубина), БЛИЖНИЕ (левые)
  // = полное LEGS_S_LEFT со сдвигом влево ПЕРЕД краем головогруди
  const SPIDER_3Q = () =>
    sh(26) +
    '<g transform="translate(97,20.4) scale(-0.85,0.85)">' + LEGS_S_LEFT() + '</g>' +
    '<g transform="rotate(-18 60 110) translate(5,0)">' + ABD_S() + '</g>' +
    body2('M40,96 Q50,90 60,96 Q62,104 58,110 Q50,113 42,110 Q38,104 40,96 Z', CHIT) +
    strand('M43,94 Q50,92 57,95', CHIT_L, .6) +
    body2('M44,97 Q50,94.6 56,98.4 Q55,104 49,106 Q44.6,104 44,97 Z', PLATE) +
    '<circle cx="43.6" cy="99" r=".8" fill="' + EYE + '" opacity=".95"/>' +
    '<circle cx="48.4" cy="98.4" r=".8" fill="' + EYE + '" opacity=".95"/>' +
    '<circle cx="41" cy="96.6" r=".45" fill="' + EYE + '" opacity=".8"/>' +
    '<circle cx="45.6" cy="95.2" r=".45" fill="' + EYE + '" opacity=".8"/>' +
    '<circle cx="50.6" cy="95.4" r=".45" fill="' + EYE + '" opacity=".75"/>' +
    // жвалы в .dd-chel (круг 90: анимации как у драйдера)
    '<g class="dd-chel-l" style="transform-origin:43px 109px;animation-duration:4.7s;animation-delay:-1.3s">' +
    limb('M43,109 Q42,114 41.4,117', 2.2, CHIT_D) +
    body2('M41.4,117 Q40.6,120.6 39.4,123.4 Q41.6,120.8 42.6,118 Z', CLAW) +
    '</g>' +
    '<g class="dd-chel-r" style="transform-origin:50px 109px;animation-duration:5.3s;animation-delay:-3.6s">' +
    limb('M50,109 Q50.6,114 51,117', 1.8, CHIT_D) +
    body2('M51,117 Q51.6,120.4 52.6,123 Q50.6,120.6 49.8,118 Z', CLAW) +
    '</g>' +
    limb('M45,110 Q43,114 42,117', 1.5, CHIT) +
    '<g transform="translate(-3,0)">' + LEGS_S_LEFT() + '</g>';

  const TORSO2 = () =>
    // Hourglass-торс: грудь-зона широкая, талия сжата (x44.8-55.2 y69-74),
    // бёдра расширены (x42.4-57.6 y77-85)
    body2('M42.8,49.5 Q50,47.6 57.2,49.5 Q59,56 58.2,62 Q57,66 56.2,69 Q55,71.5 55.2,74 Q56.8,77.5 57.6,81 Q56.8,84.8 54.6,86 L45.4,86 Q43.2,84.8 42.4,81 Q43.2,77.5 44.8,74 Q45,71.5 43.8,69 Q43,66 41.8,62 Q41,56 42.8,49.5 Z', SKIN) +
    body2('M42.8,49.5 Q40.4,50.6 39.6,53.8 Q40.6,56 43.1,55.4 Z', SKIN) +
    body2('M57.2,49.5 Q59.6,50.6 60.4,53.8 Q59.4,56 56.9,55.4 Z', SKIN) +
    body2('M42.8,49.5 Q40.4,50.6 39.6,53.8 Q40.4,52 41.8,50.6 Z', SKIN_D) +
    body2('M43.4,52 Q42.2,60 43.2,68 Q43.8,72 44.8,74.5 Q43,70.5 42.6,62 Q42.6,56 43.4,52 Z', SKIN_D) +
    body2('M56.6,52 Q57.8,60 56.8,68 Q56.2,72 55.2,74.5 Q57,70.5 57.4,62 Q57.4,56 56.6,52 Z', SKIN_L) +
    strand('M46.4,51.8 Q48.6,52.8 49.8,52.6', 'rgba(10,7,5,.3)', .7) +
    strand('M50.2,52.6 Q51.4,52.8 53.6,51.8', 'rgba(10,7,5,.3)', .7) +
    // кривая талии + бёдра: паховые тени, линия бёдер, пупок
    strand('M44.6,68 Q44.2,71 44.8,74', 'rgba(10,7,5,.25)', .8) +
    strand('M55.4,68 Q55.8,71 55.2,74', 'rgba(10,7,5,.25)', .8) +
    strand('M46,78.8 Q50,80.4 54,78.8', 'rgba(10,7,5,.2)', .6) +
    body2('M46,80 Q45,82.4 45.6,84.6 Q44.4,82.6 44.8,80.2 Z', SKIN_D) +
    body2('M54,80 Q55,82.4 54.4,84.6 Q55.6,82.6 55.2,80.2 Z', SKIN_D) +
    // пупок: мягкий ЭЛЛИПС (прямой штрих давал на зуме квадратик)
    '<ellipse cx="50" cy="72" rx=".42" ry=".72" fill="rgba(10,7,5,.45)"/>' +
    strand('M48.6,74.2 Q50,75 51.4,74.2', 'rgba(216,211,194,.2)', .55);

  // ГРУДИ v2: массивные круглые чаши (шире силуэта торса — нависание как у
  // референса), полнота в центре каждой, сосок-точка в ЦЕНТРЕ чаши + ареольный
  // тон, под-грудный сгиб-дуга под каждой, межгрудной шов, блик низа-снаружи
  const BREAST2 = () => '<g class="dd-chest">' +
    body2('M40.6,52.6 Q45.4,50.4 49.8,53.2 Q51.8,58.6 50.4,64.6 Q47.6,68.6 43.4,67.4 Q40,65.6 39.4,60 Q39.2,55.4 40.6,52.6 Z', 'rgba(74,67,53,.3)') +
    body2('M59.4,52.6 Q54.6,50.4 50.2,53.2 Q48.2,58.6 49.6,64.6 Q52.4,68.6 56.6,67.4 Q60,65.6 60.6,60 Q60.8,55.4 59.4,52.6 Z', 'rgba(132,123,105,.34)') +
    body2('M41.4,60 Q42.6,64.6 46,66.2 Q42.8,64.4 42,60.6 Z', 'rgba(216,211,194,.16)') +
    body2('M58.6,60 Q57.4,64.6 54,66.2 Q57.2,64.4 58,60.6 Z', 'rgba(216,211,194,.14)') +
    // под-грудный сгиб: МЯГКАЯ ТЕНЬ-полумесяц под кромкой чаши (тёмная дуга-
    // штрих давала на рендере жёсткую «маску» под грудью — референс: мягко)
    body2('M41.2,64.4 Q43.6,68.9 49.4,68.5 Q44.4,67.6 42.4,64 Z', 'rgba(10,7,5,.2)') +
    body2('M58.8,64.4 Q56.4,68.9 50.6,68.5 Q55.6,67.6 57.6,64 Z', 'rgba(10,7,5,.18)') +
    // наружная кромка чаши: тонкая тень по силуэту — грудь отделяется от руки
    body2('M39.7,54.2 Q39,59.2 39.7,64.2 Q40.3,59.2 40.5,54.8 Z', 'rgba(10,7,5,.25)') +
    body2('M60.3,54.2 Q61,59.2 60.3,64.2 Q59.7,59.2 59.5,54.8 Z', 'rgba(10,7,5,.22)') +
    // межгрудной шов: КОРОЧЕ и тоньше (длинный тёмный шов = «третий глаз»)
    body2('M49.8,55.4 Q50,58.2 49.85,61.4 L50.15,61.4 Q50,58.2 50.2,55.4 Z', 'rgba(10,7,5,.3)') +
    // верхний блик чаши — округлость и полнота
    body2('M42.2,54.6 Q45.2,52.4 48.6,53.6 Q45.2,53.6 43,55.8 Z', 'rgba(216,211,194,.12)') +
    body2('M57.8,54.6 Q54.8,52.4 51.4,53.6 Q54.8,53.6 57,55.8 Z', 'rgba(216,211,194,.1)') +
    // точка-сосок в центре каждой груди (§8): маленькая, БЕЗ ареольного кольца
    // и блика — кольцо + блик на зуме читались как «глаза» на груди
    '<circle cx="45.2" cy="60.8" r="1.4" fill="rgba(122,85,82,.16)"/>' +
    '<circle cx="54.8" cy="60.8" r="1.4" fill="rgba(122,85,82,.16)"/>' +
    '<circle cx="45.2" cy="60.8" r=".8" fill="#3f3f46"/>' +
    '<circle cx="54.8" cy="60.8" r=".8" fill="#3f3f46"/>' +
    '</g>';

  // кромки v2: СТАРЫЕ торсовые кромки (RIMS_TORSO) ложатся ПОВЕРХ новых чаш
  // и на зуме выглядят как «ремешки»/лямки — кромки перерисованы вдоль новой
  // силуэтной кромки ВНЕ зоны чаш: плечо y50-53 и талия/бёдра y70.5-85
  const RIMS_TORSO2 = () =>
    '<path d="M43.2,50 Q42.3,51.6 41.9,53.2" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".28"/>' +
    // кромки талии/бёдер СТЯНУТЫ НА САМУЮ силуэтную кромку (внутреннее
    // положение давало на зуме «ремешок» на бедре); фляр справа УБРАН — в
    // зазоре между бедром и рукой он висел в пустоте
    '<path d="M43.9,70.5 Q43.4,72.5 44,74.5 Q42.8,77.5 42.2,81 Q42,83 42.4,85" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".26"/>' +
    rim('M56.8,50 Q57.7,51.6 58.1,53.2', .4);
    // ЗОЛОТАЯ кромка талии/бёдер справа УДАЛЕНА: при новых бёдрах она ложилась
    // в зазор между бедром и рукой и висела там полосой (урок: кромка либо
    // СТЯНУТА на силуэт, либо убирается вовсе)

  // кромки головы v2: новые волосы ШИРЕ старых — старые кромки (x56.9/x42.8)
  // ложились ВНУТРИ массы волос и давали золотую/синюю полосу на шевелюре;
  // кромки перенесены на внешние края волос по бокам
  // золотая кромка волос справа УБрана вовсе: при любой ширине прически она
  // ложилась то в массе волос, то в фоне за краем (полоса-«лямка» на шевелюре);
  // холодная кромка слева лежит на половине кромки волос — читается как тень,
  // не артефакт
  const RIMS_HEAD2 = () =>
    '<path d="M36.4,24 Q35.2,32 35.8,42" stroke="#5a6a72" stroke-width=".9" fill="none" opacity=".25"/>';

  const LEGS2 = () =>
    // ноги от широкых бёдер: бедро-кривая + колено + голень + стопа
    limb('M45.8,86 Q44.6,96 44.4,106', 4.6, SKIN) +
    limb('M44.4,106 Q44,116 43.4,124', 3.4, SKIN) +
    body2('M44.2,88 Q42.8,97 42.6,106 Q42.2,116 41.8,124 Q41.2,116 41.4,106 Q41.6,97 43,88 Z', SKIN_D) +
    body2('M43.6,104.6 Q42.6,106.4 42.4,108.8 Q41.8,106.4 42.8,104 Z', SKIN_D) +
    body2('M43.4,124 Q42.6,128.6 41.2,132.4 Q43.4,133.2 45.4,132.6 Q45,128.2 44.8,124.4 Z', SKIN) +
    body2('M43.4,124 Q42.6,128.6 41.2,132.4 Q42.4,129.2 43,124.6 Z', SKIN_D) +
    limb('M54.2,86 Q55.4,96 55.6,106', 4.6, SKIN) +
    limb('M55.6,106 Q56,116 56.6,124', 3.4, SKIN) +
    body2('M55.8,88 Q57.2,97 57.4,106 Q57.8,116 58.2,124 Q58.8,116 58.6,106 Q58.4,97 57,88 Z', SKIN_L) +
    body2('M56.6,124 Q57.4,128.6 58.8,132.4 Q56.6,133.2 54.6,132.6 Q55,128.2 55.2,124.4 Z', SKIN) +
    body2('M56.6,124 Q57.4,128.6 58.8,132.4 Q57.6,129.2 57,124.6 Z', SKIN_D) +
    strand('M46.8,90 Q46,98 45.8,106', 'rgba(10,7,5,.28)', .8) +
    strand('M53.2,90 Q54,98 54.2,106', 'rgba(10,7,5,.28)', .8) +
    strand('M43.2,105 Q44,106.8 44.8,107.6', 'rgba(216,211,194,.25)', .6) +
    strand('M56.8,105 Q56,106.8 55.2,107.6', 'rgba(216,211,194,.25)', .6);

  // ВОЛОСЫ v2: длинные ПРЯМЫЕ до поясницы (задняя масса) + крона со свупами
  // и чёлка по лбу + два гладких занавеса перед плечами до груди (референс)
  const HAIR2_BACK = () =>
    body2('M50,13.6 Q63,16 65,32 Q66,50 63.5,66 Q62.5,72 59,74 L57.5,52 Q59.5,38 58.5,28 Q56,18 50,16.6 Q44,18 41.5,28 Q40.5,38 42.5,52 L41,74 Q37.5,72 36.5,66 Q34,50 35,32 Q37,16 50,13.6 Z', HAIR_M) +
    body2('M50,13.6 Q63,16 65,32 Q66,50 63.5,66 Q62.5,72 59,74 Q61.6,56 60.8,38 Q60,23 50,16.8 Q45.8,16.2 43.8,19 Q46.8,14.8 50,13.6 Z', HAIR_SH) +
    body2('M50,13.6 Q59,15 62,22.6 Q63.4,26.6 63.6,31 Q61.8,23.6 56.6,19.8 Q53,17.6 50,17.6 Q47,17.6 43.4,19.8 Q38.2,23.6 36.4,31 Q36.6,26.6 38,22.6 Q41,15 50,13.6 Z', HAIR) +
    strand('M61.6,32 Q63,50 61,64', HAIR, .9) +
    strand('M38.4,32 Q37,50 39,64', HAIR_SH, .9);

  const HAIR2_FRONT = () =>
    body2('M50,13.4 Q57.6,14.8 60.6,21.4 Q62,24.8 62.2,28.4 Q60.4,21.4 55.4,18 Q52.4,16.2 50,16.2 Q47.6,16.2 44.6,18 Q39.6,21.4 37.8,28.4 Q38,24.8 39.4,21.4 Q42.4,14.8 50,13.4 Z', HAIR) +
    body2('M49.4,14.2 Q43.6,16.2 41.4,22.6 Q40.4,26 40.2,29 Q40,22.6 42.4,18.6 Q45.6,15.2 49.4,14.2 Z', HAIR_L) +
    body2('M50.6,14.2 Q56.4,16.2 58.6,22.6 Q59.6,26 59.8,29 Q60,22.6 57.6,18.6 Q54.4,15.2 50.6,14.2 Z', HAIR_L) +
    strand('M50,14.6 L50,17.6', HAIR_SH, .6) +
    // чёлка-свуп по лбу (директива прошлого круга)
    body2('M43.8,26.5 Q44.6,22 48.4,20.2 Q52.4,18.8 55.8,20.6 Q52,19.8 48.8,21.6 Q45.6,23.4 44.8,27 Z', HAIR) +
    body2('M50.6,19.4 Q54.6,19.6 57,22.2 Q54.2,20.8 51.2,21 Z', HAIR_L) +
    // занавесы ПЕРЕД плечами до груди: гладкие широкие S-дуги с завитками
    body2('M42.6,25.5 Q40.2,34 41,44 Q41.6,54 40.6,62 Q40.2,66 41,68.5 Q42,70.5 43.8,70 Q42.6,67 43,62 Q43.8,54 43.2,44 Q42.6,34 44.4,26.5 Z', HAIR) +
    body2('M43.2,27 Q41.4,35 42,44 Q42.6,54 41.8,61 Q41.4,65 42,67.6 Q42.8,66 42.8,61.4 Q43.6,54 43,44 Q42.4,35 44,27.6 Z', HAIR_M) +
    body2('M41,68.5 Q40.2,71 41.2,73 Q42.4,74 43.4,72.6 Q42.4,71 42.2,69.2 Z', HAIR) +
    body2('M57.4,25.5 Q59.8,34 59,44 Q58.4,54 59.4,62 Q59.8,66 59,68.5 Q58,70.5 56.2,70 Q57.4,67 57,62 Q56.2,54 56.8,44 Q57.4,34 55.6,26.5 Z', HAIR) +
    body2('M56.8,27 Q58.6,35 58,44 Q57.4,54 58.2,61 Q58.6,65 58,67.6 Q57.2,66 57.2,61.4 Q56.4,54 57,44 Q57.6,35 56,27.6 Z', HAIR_M) +
    body2('M59,68.5 Q59.8,71 58.8,73 Q57.6,74 56.6,72.6 Q57.6,71 57.8,69.2 Z', HAIR) +
    strand('M57.8,28 Q58.8,34 58.2,41', 'rgba(216,211,194,.45)', .8);

  const ELF_FULL2 = () => sh(26) +
    '<g transform="translate(0,3)">' + HAIR2_BACK() + '</g>' +
    LEGS2() +
    TORSO2() +
    ARMS2() +
    BREAST2() +
    RIMS_TORSO2() +
    NECK_E() +
    '<g transform="translate(0,3)">' + HEAD() + HAIR2_FRONT() + '</g>' +
    '<g transform="translate(0,3)">' + RIMS_HEAD2() + '</g>';

  const ART = {
    'drider-spider': () => SPIDER_FRONT(),
    'drider-spider-side': () => SPIDER_SIDE(),
    'drider-spider-3q': () => SPIDER_3Q(),
    drider: () => sh(30) +
      HAIR_BACK() +
      LEGS() +
      ABDOMEN() +
      CEPHALO() +
      TORSO() +
      CHEST() +
      ARM_L() +
      ARM_R() +
      NECK() +
      HEAD() +
      HAIR_FRONT() +
      SEAM() +
      RIMS()
  };

  return {
    has: k => !!ART[k],
    inner: k => (ART[k] ? ART[k]() : ''),
    keys: Object.keys(ART)
  };
})();

window.SpritesDrider = SpritesDrider;
})();

// ===== sprites-cave-props.js (cave props module, self-IIFE) =====
(function () {
  'use strict';
  // ── helper-конструкторы (1:1 из js/sprites.js) ──
  const sh = (rx = 32, cx = 50) =>
    `<ellipse cx="${cx}" cy="136" rx="${rx}" ry="5" fill="url(#ddShadow)"/>`;
  const limb = (d, w = 7, c = '#17110b') =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const body2 = (d, f = '#1d150d') => `<path d="${d}" fill="${f}"/>`;
  const rim = (d, o = 0.5) =>
    `<path d="${d}" fill="none" stroke="#9a6a28" stroke-width="1.1" opacity="${o}" stroke-linecap="round"/>`;
  const strand = (d, c = '#0f0a06', w = 1.3) =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  // холодная кромка пещеры (лунный/кристальный свет вместо факельного тёплого)
  const crim = (d, o = 0.45, w = 1.1) =>
    `<path d="${d}" fill="none" stroke="#5a6a72" stroke-width="${w}" opacity="${o}" stroke-linecap="round"/>`;
  // дроу-свечение (ритуал/кристаллы/пауки)
  const dglow = (x, y, r, c = '#a878e8', o = 0.8) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}" filter="url(#ddGlow)"/>`;

  // ── сталактит (свисает с потолка: широкое основание у y=0, игла вниз) ──
  const STALACTITE = () =>
    body2('M35,0 L65,0 Q62,22 57,46 Q54,66 52,88 L50,132 L48,86 Q45,64 42,46 Q38,22 35,0 Z', '#211a12') +
    // тональная пластина: тень слева
    body2('M35,0 L44,0 Q42,24 43,48 Q45,72 48,96 L49,128 L48,86 Q45,64 42,46 Q38,22 35,0 Z', '#0f0a06') +
    // холодный блик по правому ребру
    crim('M64,2 Q61,24 56,48 Q53,68 51,90 L50,126', 0.5, 1.2) +
    // боковые наросты
    body2('M36,6 Q30,14 29,26 Q33,20 37,14 Z', '#1a140d') +
    body2('M64,8 Q70,16 71,28 Q67,22 63,15 Z', '#1a140d') +
    // трещины
    strand('M50,10 Q49,40 50,70', '#0a0704', 0.9) +
    strand('M56,30 Q54,52 52,74', '#0a0704', 0.7) +
    strand('M44,26 Q45,48 47,66', 'rgba(90,106,114,.35)', 0.7) +
    // капельница у кончика
    `<circle cx="50" cy="135" r="1" fill="#7f95a0" opacity=".6"/>`;

  // ── сталагмит (растёт из земли) ──
  const STALAGMITE = () =>
    sh(20) +
    body2('M32,136 L68,136 Q64,112 58,88 Q54,68 51,46 L50,30 L48,48 Q45,70 41,90 Q36,114 32,136 Z', '#211a12') +
    body2('M32,136 Q36,114 41,90 Q45,70 48,48 L49,34 L46,52 Q42,76 38,98 Q34,118 30,136 Z', '#0f0a06') +
    crim('M67,134 Q63,112 57,88 Q53,66 50,44 L50,32', 0.5, 1.2) +
    body2('M36,136 Q33,128 34,120 Q38,126 40,134 Z', '#1a140d') +
    body2('M64,136 Q67,128 66,120 Q62,126 60,134 Z', '#1a140d') +
    strand('M50,132 Q51,104 50,76', '#0a0704', 0.9) +
    strand('M56,120 Q54,98 52,80', 'rgba(90,106,114,.3)', 0.7);

  // ── арка дроу (остроконная, с резьбой — мотивы Мензоберранзана) ──
  const DROW_ARCH = () =>
    sh(34) +
    // внутренняя пустота (за аркой — тьма)
    body2('M28,136 L28,54 Q28,47 33,43 L50,27 L67,43 Q72,47 72,54 L72,136 Z', '#0b0812') +
    // каменный обруч: колонны + стрельчатое завершение
    body2('M16,136 L16,50 Q16,41 22,35 L46,12 Q50,8 54,12 L78,35 Q84,41 84,50 L84,136 L72,136 L72,54 Q72,47 67,43 L50,27 L33,43 Q28,47 28,54 L28,136 Z', '#241c12') +
    // тональные пластины колонн
    body2('M16,136 L16,50 Q16,41 22,35 L30,28 L30,40 L24,46 L22,52 L22,136 Z', '#17110b') +
    body2('M84,136 L84,50 Q84,41 78,35 L70,28 L70,40 L76,46 L78,52 L78,136 Z', '#2c2317') +
    // холодные кромки
    crim('M83,52 L83,134', 0.5, 1.1) +
    crim('M52,11 L77,34 Q82,40 82,49', 0.45, 1) +
    crim('M29,55 L29,134', 0.35, 1) +
    // замковый камень
    body2('M44,16 L56,16 L54,26 L46,26 Z', '#2c2317') +
    crim('M55,17 L53,25', 0.4, 0.9) +
    // резьба: паучий эмблема на замке (дроу-свечение)
    `<g opacity=".85">` +
    `<circle cx="50" cy="20.5" r="1.7" fill="#a878e8" filter="url(#ddGlow)"/>` +
    `<path d="M47,18 L44,15.6 M47,21 L43.6,21.6 M47,23 L44.4,25.4 M53,18 L56,15.6 M53,21 L56.4,21.6 M53,23 L55.6,25.4" stroke="#a878e8" stroke-width=".7" fill="none" opacity=".8"/>` +
    `</g>` +
    // руны на колоннах
    `<g stroke="#5a6a72" stroke-width=".8" fill="none" opacity=".55">` +
    `<path d="M20,64 L20,74 M18,68 L22,68 M20,84 L20,94 M18,88 L22,92 M20,104 L20,114"/>` +
    `<path d="M80,64 L80,74 M78,70 L82,66 M80,84 L80,94 M78,90 L82,86 M80,104 L80,114"/>` +
    `</g>` +
    // кладка колонн
    strand('M16,70 L28,70 M16,96 L28,96 M16,120 L28,120', '#0f0a06', 0.8) +
    strand('M72,70 L84,70 M72,96 L84,96 M72,120 L84,120', '#0f0a06', 0.8) +
    // паутина в углах арок
    `<g stroke="#8a8272" stroke-width=".6" fill="none" opacity=".4">` +
    `<path d="M28,54 Q34,58 33,64 M28,60 Q32,62 31.5,66 M72,54 Q66,58 67,64 M72,60 Q68,62 68.5,66"/>` +
    `</g>`;

  // ── вход в пещеру (тёмная расщелина в скале, глубокое фиолетовое свечение) ──
  const CAVE_MOUTH = () =>
    sh(40) +
    // скальный массив
    body2('M6,136 L5,94 Q9,86 6,74 Q11,60 9,48 Q18,30 30,20 Q40,10 50,10 Q62,10 72,20 Q84,31 91,48 Q89,60 94,74 Q91,86 95,94 L94,136 Z', '#1d150d') +
    // тональная тень слева
    body2('M6,136 L5,94 Q9,86 6,74 Q11,60 9,48 Q18,30 30,20 L34,24 Q22,34 15,50 Q12,62 14,74 Q10,88 12,98 L11,136 Z', '#120d08') +
    // провал (чёрная пасть)
    body2('M26,136 L26,76 Q24,60 34,48 Q42,38 50,38 Q58,38 66,48 Q76,60 74,76 L74,136 Z', '#060409') +
    // зубы-сталактиты у свода пасти
    body2('M34,44 L37,58 L40,45 Z', '#17110b') +
    body2('M46,39 L48,54 L51,39 Z', '#17110b') +
    body2('M60,42 L62,56 L65,44 Z', '#17110b') +
    // глубинное свечение ритуала (дроу-магия)
    `<ellipse cx="50" cy="116" rx="17" ry="9" fill="#a878e8" opacity=".16" filter="url(#ddGlow)"/>` +
    `<ellipse cx="50" cy="120" rx="9" ry="4.5" fill="#c8a2f8" opacity=".14" filter="url(#ddGlow)"/>` +
    // холодные кромки скалы
    crim('M93,50 Q88,62 92,74 Q89,86 93,94 L93,132', 0.45, 1.2) +
    crim('M52,11 Q63,11 72,21', 0.4, 1) +
    // трещины скалы
    strand('M18,60 Q22,80 20,104', '#0a0704', 0.9) +
    strand('M80,58 Q77,80 79,102', '#0a0704', 0.9) +
    strand('M30,26 Q38,18 48,15', 'rgba(90,106,114,.3)', 0.8) +
    // паутина у входа
    `<g stroke="#8a8272" stroke-width=".6" fill="none" opacity=".45">` +
    `<path d="M26,76 Q32,80 31,88 M26,82 Q30,84 29.5,88 M26,70 Q33,72 34,78"/>` +
    `<path d="M74,76 Q68,80 69,88 M74,82 Q70,84 70.5,88 M74,70 Q67,72 66,78"/>` +
    `</g>`;

  // ── выход из пещеры (расщелина с холодным светом наружу) ──
  const CAVE_EXIT = () => {
    const defs = '<defs><radialGradient id="caveExitG" cx="0.5" cy="0.62" r="0.72">' +
      '<stop offset="0" stop-color="#e8eef6"/>' +
      '<stop offset="0.55" stop-color="#9fb0c2"/>' +
      '<stop offset="1" stop-color="#5a6a78"/></radialGradient></defs>';
    return sh(40) + defs +
      // скальный массив (тот же силуэт, что и у входа — одна пещера)
      body2('M6,136 L5,94 Q9,86 6,74 Q11,60 9,48 Q18,30 30,20 Q40,10 50,10 Q62,10 72,20 Q84,31 91,48 Q89,60 94,74 Q91,86 95,94 L94,136 Z', '#1d150d') +
      body2('M6,136 L5,94 Q9,86 6,74 Q11,60 9,48 Q18,30 30,20 L34,24 Q22,34 15,50 Q12,62 14,74 Q10,88 12,98 L11,136 Z', '#120d08') +
      // светящийся проём
      `<path d="M26,136 L26,76 Q24,60 34,48 Q42,38 50,38 Q58,38 66,48 Q76,60 74,76 L74,136 Z" fill="url(#caveExitG)"/>` +
      // лучи сквозь проём
      `<g stroke="#f2f6fa" stroke-width="1.1" opacity=".5" fill="none">` +
      `<path d="M42,44 L38,132 M50,40 L50,132 M58,44 L62,132"/>` +
      `</g>` +
      // лужа света на полу пещеры
      `<ellipse cx="50" cy="134" rx="30" ry="6" fill="#cfd8e8" opacity=".22" filter="url(#ddGlow)"/>` +
      // холодные кромки скалы + светлая кромка проёма
      crim('M93,50 Q88,62 92,74 Q89,86 93,94 L93,132', 0.5, 1.2) +
      crim('M27,78 Q25,61 35,49 Q43,39 50,39', 0.65, 1) +
      crim('M73,78 Q75,61 65,49 Q57,39 50,39', 0.5, 1) +
      strand('M18,60 Q22,80 20,104', '#0a0704', 0.9) +
      strand('M80,58 Q77,80 79,102', '#0a0704', 0.9);
  };

  // ── колодец пещеры (каменный, с холодной водой и колодцем на цепях) ──
  const CAVE_WELL = () => {
    const defs = '<defs><radialGradient id="caveWellW" cx="0.5" cy="0.4" r="0.8">' +
      '<stop offset="0" stop-color="#2a5a68"/>' +
      '<stop offset="0.7" stop-color="#16333d"/>' +
      '<stop offset="1" stop-color="#0c1e26"/></radialGradient></defs>';
    return sh(26) + defs +
      // тулово колодца (каменная клеть)
      body2('M30,96 L34,134 L66,134 L70,96 Z', '#241c12') +
      // кладка клети
      strand('M31.5,106 L68.5,106 M32.5,116 L67.5,116 M33.5,126 L66.5,126', '#0f0a06', 0.9) +
      strand('M42,97 L43,133 M58,97 L57,133', '#0f0a06', 0.8) +
      crim('M69,98 L66,132', 0.45, 1.1) +
      // ободьё
      `<ellipse cx="50" cy="96" rx="21" ry="6.4" fill="#2c2317"/>` +
      `<ellipse cx="50" cy="95.4" rx="21" ry="6.2" fill="none" stroke="#5a6a72" stroke-width=".9" opacity=".4"/>` +
      // вода в колодце (холодная, с дроу-мерцанием)
      `<ellipse cx="50" cy="96" rx="15.5" ry="4.4" fill="url(#caveWellW)"/>` +
      `<path d="M40,95 Q45,93.6 50,95 M54,97.4 Q58,96.4 61,97.4" stroke="#5aaabb" stroke-width=".8" fill="none" opacity=".55"/>` +
      `<circle cx="46" cy="96" r=".9" fill="#9fd8e8" opacity=".8" filter="url(#ddGlow)"/>` +
      `<circle cx="56" cy="95.4" r=".7" fill="#9fd8e8" opacity=".6" filter="url(#ddGlow)"/>` +
      // стойки и перекладина
      limb('M32,96 L32,46', 3.4, '#2c2317') +
      limb('M68,96 L68,46', 3.4, '#2c2317') +
      crim('M33.2,50 L33.2,94', 0.4, 0.9) +
      crim('M69.2,50 L69.2,94', 0.4, 0.9) +
      body2('M28,42 L72,42 L72,47 L28,47 Z', '#241c12') +
      crim('M29,42.8 L71,42.8', 0.4, 0.9) +
      // ворон и ведро на верёвке
      limb('M50,47 L50,74', 1, '#6a5a3a') +
      body2('M44,74 L56,74 L54,86 L46,86 Z', '#3a2a14') +
      `<path d="M44.6,77.6 L55.4,77.6 M45.4,82 L54.6,82" stroke="#8a6a30" stroke-width="1" fill="none" opacity=".8"/>` +
      `<path d="M45,74 Q50,68 55,74" stroke="#6a5a3a" stroke-width="1" fill="none"/>`;
  };

  // ── кластер кристаллов (холодное дроу-свечение) ──
  const CAVE_CRYSTAL = () => {
    const defs = '<defs><linearGradient id="caveCryG" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#c8b0f8"/>' +
      '<stop offset="0.45" stop-color="#7a5ab8"/>' +
      '<stop offset="1" stop-color="#2a2044"/></linearGradient></defs>';
    return sh(20) + defs +
      // основание-валун
      body2('M28,136 Q32,126 42,123 L58,123 Q68,126 72,136 Z', '#17110b') +
      // центральный кристалл
      `<path d="M50,48 L57,84 L55,124 L45,124 L43,84 Z" fill="url(#caveCryG)"/>` +
      `<path d="M50,48 L50,124 M50,48 L43,84 M50,48 L57,84" stroke="#e0d0ff" stroke-width=".7" fill="none" opacity=".55"/>` +
      // левый наклонный
      `<g transform="rotate(-14 38 124)">` +
      `<path d="M38,72 L43,98 L42,124 L34,124 L33,98 Z" fill="url(#caveCryG)"/>` +
      `<path d="M38,72 L38,124 M33,98 L43,98" stroke="#e0d0ff" stroke-width=".6" fill="none" opacity=".45"/>` +
      `</g>` +
      // правый наклонный
      `<g transform="rotate(12 62 124)">` +
      `<path d="M62,80 L67,102 L66,124 L58,124 L57,102 Z" fill="url(#caveCryG)"/>` +
      `<path d="M62,80 L62,124 M57,102 L67,102" stroke="#e0d0ff" stroke-width=".6" fill="none" opacity=".45"/>` +
      `</g>` +
      // малый осколок
      `<path d="M70,104 L73,116 L72,126 L67,126 L67,116 Z" fill="url(#caveCryG)"/>` +
      // вершинное свечение
      dglow(50, 50, 1.6, '#c8a2f8', 0.9) +
      dglow(36, 73, 1.2, '#c8a2f8', 0.7) +
      dglow(64, 81, 1.1, '#c8a2f8', 0.7) +
      `<ellipse cx="50" cy="126" rx="20" ry="5" fill="#a878e8" opacity=".14" filter="url(#ddGlow)"/>`;
  };

  // ── ритуальный кокон (паутинный, со свечением; обряд тёмных эльфов) ──
  const RITUAL_COCOON = () => {
    const defs = '<defs><radialGradient id="caveCocoonG" cx="0.5" cy="0.5" r="0.65">' +
      '<stop offset="0" stop-color="#c8a2f8" stop-opacity=".55"/>' +
      '<stop offset="0.6" stop-color="#a878e8" stop-opacity=".3"/>' +
      '<stop offset="1" stop-color="#a878e8" stop-opacity="0"/></radialGradient></defs>';
    return sh(16) + defs +
      // нити к потолку
      limb('M44,0 L47,36', 0.9, '#8a8272') +
      limb('M50,0 L50,32', 1, '#9a9282') +
      limb('M56,0 L53,36', 0.9, '#8a8272') +
      // кокон: тело
      `<ellipse cx="50" cy="74" rx="24" ry="41" fill="#3a3428"/>` +
      // тональные пластины
      `<path d="M50,33 Q34,42 28,62 Q26,78 30,96 Q36,110 50,115 Q40,104 36,88 Q33,72 38,54 Q42,42 50,33 Z" fill="#2a2418"/>` +
      `<path d="M50,33 Q66,42 72,62 Q74,78 70,96 Q64,110 50,115 Q60,104 64,88 Q67,72 62,54 Q58,42 50,33 Z" fill="#4a4438"/>` +
      // витки паутины
      `<g stroke="#9a9282" stroke-width=".8" fill="none" opacity=".55">` +
      `<path d="M30,52 Q50,60 70,52 M27,66 Q50,75 73,66 M27,82 Q50,91 73,82 M30,96 Q50,104 70,96 M36,108 Q50,114 64,108"/>` +
      `<path d="M38,38 Q34,74 40,110 M50,33 Q48,74 50,115 M62,38 Q66,74 60,110"/>` +
      `</g>` +
      // внутреннее свечение ритуала (пульс — CSS .c-pulse)
      `<ellipse class="c-pulse" cx="50" cy="74" rx="15" ry="27" fill="url(#caveCocoonG)" filter="url(#ddGlow)"/>` +
      // тёмный силуэт внутри (жертва обряда — абстрактно)
      `<g opacity=".4" fill="#171020">` +
      `<circle cx="50" cy="58" r="5.4"/>` +
      `<path d="M44,64 Q50,60 56,64 L58,88 Q50,94 42,88 Z"/>` +
      `</g>` +
      // подвески-обережки на нитях
      limb('M42,113 L41,122', 0.7, '#8a8272') +
      limb('M58,113 L59,124', 0.7, '#8a8272') +
      `<circle cx="41" cy="124" r="2" fill="#6a5a3a" stroke="#8a6a30" stroke-width=".6"/>` +
      `<path d="M59,124 L59,129 M57,126.5 L61,126.5" stroke="#6a5a3a" stroke-width="1.1" fill="none"/>` +
      // паучьи нити-уточки по бокам
      `<g stroke="#8a8272" stroke-width=".5" fill="none" opacity=".4">` +
      `<path d="M26,60 Q18,66 14,76 M74,60 Q82,66 86,76 M28,90 Q20,98 18,108 M72,90 Q80,98 82,108"/>` +
      `</g>`;
  };

  const ART = {
    stalactite: STALACTITE,
    stalagmite: STALAGMITE,
    drow_arch: DROW_ARCH,
    cave_mouth: CAVE_MOUTH,
    cave_exit: CAVE_EXIT,
    cave_well: CAVE_WELL,
    cave_crystal: CAVE_CRYSTAL,
    ritual_cocoon: RITUAL_COCOON
  };

  window.SpritesCaveProps = {
    has: k => !!ART[k],
    inner: k => (ART[k] ? ART[k]() : ''),
    keys: Object.keys(ART)
  };
})();
// ── CAVE OVERRIDE: подмена ТОЛЬКО курируемых ключей пещеры тёмных эльфов ──
// Цепочка first-match: ElfDrow → Drow → Crimson → Militia → Duelist → Knight →
// Mage → DriderAsm → Drider → CaveProps. Важно: SpritesDriderAsm ПЕРЕД
// SpritesDrider — у обоих есть ключ 'drider', утверждённая сборка asm (круг 90)
// должна выигрывать first-match. Все не-курируемые ключи уходят в origInner /
// origSvg — байт-в-байт как до замены (прецедент ROUND-4 OVERRIDE).
(function () {
  var CUR2 = ['drow', 'elf-drow', 'elf-drow-band', 'elf-crimson', 'elf-militia',
    'elf-duelist', 'elf-knight', 'elf-mage', 'drider', 'drider-spider',
    'drider-spider-3q', 'cave_mouth', 'cave_exit', 'cave_well', 'stalactite',
    'stalagmite', 'drow_arch', 'cave_crystal', 'ritual_cocoon'];
  var MODS2 = [window.SpritesElfDrow, window.SpritesDrow, window.SpritesElfCrimson,
    window.SpritesElfMilitia, window.SpritesElfDuelist, window.SpritesElfKnight,
    window.SpritesElfMage, window.SpritesDriderAsm, window.SpritesDrider,
    window.SpritesCaveProps].filter(Boolean);
  var NEW2 = {};
  for (var i = 0; i < CUR2.length; i++) {
    var k = CUR2[i];
    for (var j = 0; j < MODS2.length; j++) {
      if (MODS2[j].has(k)) { NEW2[k] = MODS2[j].inner(k); break; }
    }
  }
  var origHas2 = Sprites.has, origInner2 = Sprites.inner, origSvg2 = Sprites.svg;
  Sprites.has = function (k) { return NEW2[k] !== undefined || origHas2(k); };
  Sprites.inner = function (k) { return NEW2[k] !== undefined ? NEW2[k] : origInner2(k); };
  Sprites.svg = function (k, cls) {
    if (NEW2[k] !== undefined) {
      // обёртка дословно как в оригинальном Sprites.svg (и ROUND-4 override)
      return '<svg class="dd-sp ' + (cls || '') + '" viewBox="0 0 100 140" preserveAspectRatio="xMidYMax meet">' + NEW2[k] + '</svg>';
    }
    return origSvg2(k, cls);
  };
})();

// ---- TAVERN-SPRITES-MERGE-20261225A: preview modules verbatim (dnd-sprite-preview) ----
'use strict';

const SpritesTavernkeeper = (function () {
  // ── helper-конструкторы (1:1 из js/sprites.js) ──
  const sh = (rx = 32, cx = 50) =>
    `<ellipse cx="${cx}" cy="136.6" rx="${rx}" ry="4.4" fill="url(#ddShadow)"/>`;
  const limb = (d, w = 7, c = '#17110b') =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const body2 = (d, f = '#1d150d') => `<path d="${d}" fill="${f}"/>`;
  const strand = (d, c = '#0f0a06', w = 1.3) =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const rim = (d, o = 0.5) =>
    `<path d="${d}" fill="none" stroke="#9a6a28" stroke-width="1.1" opacity="${o}" stroke-linecap="round"/>`;
  // холодная лунная кромка (канон §2: левые кромки)
  const rimC = (d, o = 0.3) =>
    `<path d="${d}" fill="none" stroke="#5a6a72" stroke-width="1" opacity="${o}" stroke-linecap="round"/>`;

  // палитра модуля: льняная рубаха + кожаный фартук/пояс + тёмное дерево
  const SKIN = '#c9a284', SKIN_D = '#a08066';
  const HAIR = '#33261a', HAIR_D = '#241a10', HAIR_L = '#4a3a28', GREY = '#4a4034';
  const SHIRT = '#6e5d42', SHIRT_D = '#55462f', SHIRT_L = '#877455';
  const APR = '#3a2c14', APR_D = '#2c2012';
  const LEATH = '#6b4e34', BUCK = '#96703c';
  const PANTS = '#33291c', BOOT = '#2c2114', BOOT_C = '#3a2c1a';
  const WOOD_T = '#4a3620', WOOD_T2 = '#5f4a2c', WOOD_T3 = '#3a2b15';
  const MET = '#8a6a30', MET_L = '#c9a04a';
  const FOAM = '#cbb890';
  const IRIS = '#e8c46a'; // янтарные глаза Брана — идентичность

  // ── НОГИ: штаны + сапоги с отворотами (канон 57/60: кромка, ноги до грунта) ──
  const LEGS = () =>
    limb('M44.2,104 Q43.8,115 43.6,125', 6.4, PANTS) +
    limb('M55.8,104 Q56.2,115 56.4,125', 6.4, PANTS) +
    strand('M41.4,115.4 Q43.6,116.4 45.8,115.4', 'rgba(20,16,10,.4)', .45) +
    strand('M54.2,115.4 Q56.4,116.4 58.6,115.4', 'rgba(20,16,10,.4)', .45) +
    // сапоги: масса + отворот + свет по подошве
    body2('M40.6,124.2 Q43.6,122.8 46.6,124.2 L47,132.4 Q43.6,134.2 40.2,132.4 Z', BOOT) +
    body2('M40.4,123.4 Q43.6,121.8 46.8,123.4 L46.6,126.2 Q43.6,124.8 40.6,126.2 Z', BOOT_C) +
    strand('M40.4,132 Q43.6,133.4 46.8,132', 'rgba(240,217,160,.22)', .5) +
    body2('M53.4,124.2 Q56.4,122.8 59.4,124.2 L59.8,132.4 Q56.4,134.2 53,132.4 Z', BOOT) +
    body2('M53.2,123.4 Q56.4,121.8 59.6,123.4 L59.4,126.2 Q56.4,124.8 53.4,126.2 Z', BOOT_C) +
    strand('M53.2,132 Q56.4,133.4 59.6,132', 'rgba(240,217,160,.22)', .5);

  // ── ШЕЯ (кожа SKIN_D + тень под челюстью; низ уходит-под ворот рубахи) ──
  const NECK = () =>
    body2('M47.2,47.8 L47,55.6 Q50,57.8 53,55.6 L52.8,47.8 Q50,50.4 47.2,47.8 Z', SKIN_D) +
    body2('M47.6,48.8 Q50,51.8 52.4,48.8 Q51.4,53.2 50,53.6 Q48.6,53.2 47.6,48.8 Z', 'rgba(70,50,36,.4)');

  // ── ТОРС: льняная рубаха — силуэт широких плеч с животом, три тона,
  //    ворот, планка с пуговицами-заклёпками, складки у пояса ──
  const TORSO = () =>
    body2('M37,57.6 Q39.6,54.4 44.2,53.4 Q47,52.7 50,52.7 Q53,52.7 55.8,53.4 Q60.4,54.4 63,57.6 Q64.6,64 64.2,71 Q65.4,78.6 64,87 L36,87 Q34.6,78.6 35.8,71 Q35.4,64 37,57.6 Z', SHIRT) +
    // тональные пластины: тень слева-снизу, свет справа-сверху (факел очага)
    body2('M37,57.6 Q35.4,64 35.8,71 Q34.6,78.6 36,87 L41.4,87 Q39.4,79 39.8,71 Q39.4,63 41,56 Q38.6,56.4 37,57.6 Z', 'rgba(28,20,11,.26)') +
    body2('M63,57.6 Q64.6,64 64.2,71 Q65.4,78.6 64,87 L58.8,87 Q60.8,79 60.4,71 Q60.8,63 59.2,56 Q61.6,56.4 63,57.6 Z', 'rgba(240,217,160,.10)') +
    // живот: тень-plates под грудью + свет на выпуклости
    body2('M41.6,70.4 Q50,74.8 58.4,70.4 Q57.4,77.6 50,79 Q42.6,77.6 41.6,70.4 Z', 'rgba(28,20,11,.20)') +
    body2('M55.6,72.6 Q59.6,74.6 61,78.4 Q59.6,81.6 56.6,83 Q59,78.8 57.6,75.4 Z', 'rgba(240,217,160,.09)') +
    // складки рубахи у пояса
    body2('M39.6,79.6 Q41.6,82.8 41.2,86.4 L39.4,86.4 Q38.8,83 38.4,80.4 Z', 'rgba(28,20,11,.20)') +
    body2('M60.4,79.6 Q58.4,82.8 58.8,86.4 L60.6,86.4 Q61.2,83 61.6,80.4 Z', 'rgba(28,20,11,.20)') +
    // ворот: две пластины + тень горловины
    body2('M46.4,53.2 Q48.2,55.8 50.2,56.8 L47.8,58.6 Q45.7,56.6 44.7,54.2 Z', SHIRT_D) +
    body2('M53.6,53.2 Q51.8,55.8 49.8,56.8 L52.2,58.6 Q54.3,56.6 55.3,54.2 Z', SHIRT_L) +
    body2('M48.2,55.2 Q50,57.8 51.8,55.2 Q50,59.8 48.2,55.2 Z', 'rgba(20,14,8,.45)') +
    // планка + пуговицы-заклёпки (светлые кончики — читаемость)
    body2('M48.7,56.6 L51.3,56.6 L51.5,84 L48.5,84 Z', 'rgba(28,20,11,.16)') +
    '<circle cx="50" cy="62" r=".62" fill="' + BUCK + '"/><circle cx="50" cy="62" r=".22" fill="' + APR_D + '"/>' +
    '<circle cx="50" cy="69.5" r=".62" fill="' + BUCK + '"/><circle cx="50" cy="69.5" r=".22" fill="' + APR_D + '"/>' +
    '<circle cx="50" cy="77" r=".62" fill="' + BUCK + '"/><circle cx="50" cy="77" r=".22" fill="' + APR_D + '"/>' +
    // тёплый rim по правой кромке torso
    rim('M64.2,71 Q65.4,78.6 64,87', .5) +
    // холодная лунная кромка по левой
    rimC('M35.8,71 Q34.6,78.6 36,87', .3);

  // ── ФАРТУК (кожаный, канон Брана #3a2c14): подол-пластина, карман с
  //    клапаном, тональные пластины; верх прячется ПОД пояс (рисуется до него) ──
  const APRON = () =>
    body2('M39.5,86.8 L60.5,86.8 L62.2,98 Q63,106.4 61.2,110.8 Q50,114.6 38.8,110.8 Q37,106.4 37.8,98 Z', APR) +
    body2('M39.5,86.8 L44.4,86.8 L43.4,112.6 Q41,112 38.8,110.8 Q37,106.4 37.8,98 Z', 'rgba(15,10,5,.24)') +
    body2('M60.5,86.8 L57.9,86.8 L58.9,112.4 Q60.2,112 61.2,110.8 Q63,106.4 62.2,98 Z', 'rgba(240,217,160,.09)') +
    // подол: тёмная полоса-пластина
    body2('M38.1,105.8 Q50,110.2 61.9,105.8 L61.2,110.8 Q50,114.6 38.8,110.8 Z', APR_D) +
    // карман: клапан + масса + тень под клапаном
    body2('M41.6,92 L49.2,92 L49,94.6 L41.8,94.6 Z', APR) +
    body2('M41.8,94.6 L49,94.6 L48.8,101.4 Q45.3,102.8 42,101.4 Z', APR_D) +
    body2('M41.8,94.6 L49,94.6 L48.9,95.8 L41.9,95.8 Z', 'rgba(15,10,5,.3)') +
    rim('M62.2,98 Q63,106.4 61.2,110.8', .45) +
    rimC('M37.8,98 Q37,106.4 38.8,110.8', .3);

  // ── ПОЯС: кожа + бронзовая пряжка (рамка/ушко/язычок) + хвостик ремня ──
  const BELT = () =>
    body2('M35.8,83.6 Q50,87.8 64.2,83.6 L64.6,89.6 Q50,93.8 35.4,89.6 Z', LEATH) +
    strand('M36,84.2 Q50,88.2 64,84.2', 'rgba(240,217,160,.12)', .45) +
    strand('M35.6,89.4 Q50,93.4 64.4,89.4', 'rgba(15,10,5,.35)', .5) +
    '<rect x="47.3" y="85" width="5.4" height="5" rx=".7" fill="' + BUCK + '"/>' +
    '<rect x="48.1" y="85.8" width="3.8" height="3.4" rx=".4" fill="' + APR_D + '"/>' +
    '<rect x="49.7" y="85.8" width=".7" height="3.4" fill="' + BUCK + '"/>' +
    body2('M53.6,88.8 Q54.8,92.2 54.2,95.6 L52.8,95.2 Q53.2,92.2 52.4,89 Z', LEATH);

  // ── ГОЛОВА: человек — КРУГЛЫЕ уши; лицо канон 55/100 (спокойное, БЕЗ
  //    румянца, губы узкие в тени тона); густые брови, проседь на висках,
  //    усы Брана, морщины-пластины возраста ──
  const HEAD = () =>
    // уши человеческие (округлые мочки)
    body2('M43.3,38.4 Q41.7,38 41.5,39.8 Q41.7,41.6 43.3,41.2 Z', SKIN) +
    body2('M56.7,38.4 Q58.3,38 58.5,39.8 Q58.3,41.6 56.7,41.2 Z', SKIN) +
    strand('M42.2,39 Q42.6,39.8 42.4,40.6', SKIN_D, .3) +
    strand('M57.8,39 Q57.4,39.8 57.6,40.6', SKIN_D, .3) +
    // овал лица канона
    body2('M50,29 Q44.4,29.6 43.2,35 Q42.6,40 43.8,44.6 Q45.2,49 50,50.8 Q54.8,49 56.2,44.6 Q57.4,40 56.8,35 Q55.6,29.6 50,29 Z', SKIN) +
    // тональные пластины лица: тень слева, тёплый свет на скулах
    body2('M43.4,35.4 Q43,40 44.2,44.4 Q45.4,48.2 48,50.2 Q45.6,47.6 44.6,44 Q43.8,39.6 44.2,35 Z', 'rgba(120,92,68,.22)') +
    body2('M44,39.4 Q44.6,42.4 46.4,44.4 Q44.8,42.8 44.2,40 Z', 'rgba(226,178,120,.13)') +
    body2('M56,39.4 Q55.4,42.4 53.6,44.4 Q55.2,42.8 55.8,40 Z', 'rgba(240,217,160,.10)') +
    body2('M45.6,31.6 Q50,30.4 54.4,31.6 Q50,32.8 45.6,31.6 Z', 'rgba(240,217,160,.08)') +
    // брови густые
    strand('M45.3,35.8 Q47.2,34.7 49.1,35.6', HAIR, 1) +
    strand('M50.9,35.6 Q52.8,34.7 54.7,35.8', HAIR, 1) +
    // ГЛАЗА ЯНТАРНЫЕ (идентичность): канон белок/радужка/зрачок/блик + веки
    '<ellipse cx="47.6" cy="38.2" rx="1.5" ry=".95" fill="#e9e3d7"/>' +
    '<ellipse cx="52.4" cy="38.2" rx="1.5" ry=".95" fill="#e9e3d7"/>' +
    '<circle cx="47.6" cy="38.3" r=".8" fill="' + IRIS + '"/>' +
    '<circle cx="52.4" cy="38.3" r=".8" fill="' + IRIS + '"/>' +
    '<circle cx="47.6" cy="38.3" r=".34" fill="#17110b"/>' +
    '<circle cx="52.4" cy="38.3" r=".34" fill="#17110b"/>' +
    '<circle cx="47.35" cy="38" r=".2" fill="rgba(255,244,224,.9)"/>' +
    '<circle cx="52.15" cy="38" r=".2" fill="rgba(255,244,224,.9)"/>' +
    '<path d="M46.1,37.4 Q47.6,36.7 49.1,37.4" stroke="#2a2620" stroke-width=".55" fill="none"/>' +
    '<path d="M50.9,37.4 Q52.4,36.7 53.9,37.4" stroke="#2a2620" stroke-width=".55" fill="none"/>' +
    '<path d="M46.3,36.7 Q47.6,36.1 48.9,36.7" stroke="rgba(92,76,60,.4)" stroke-width=".35" fill="none"/>' +
    '<path d="M51.1,36.7 Q52.4,36.1 53.7,36.7" stroke="rgba(92,76,60,.4)" stroke-width=".35" fill="none"/>' +
    '<path d="M46.5,39.1 Q47.6,39.4 48.7,39.1" stroke="rgba(92,76,60,.3)" stroke-width=".3" fill="none"/>' +
    '<path d="M51.3,39.1 Q52.4,39.4 53.5,39.1" stroke="rgba(92,76,60,.3)" stroke-width=".3" fill="none"/>' +
    // «гусиные лапки» возраста — короткие пластины у внешних углов
    body2('M45.6,38.2 Q44.9,38.6 44.5,39.2 L45,39.5 Q45.5,38.9 46,38.6 Z', 'rgba(120,92,68,.22)') +
    body2('M54.4,38.2 Q55.1,38.6 55.5,39.2 L55,39.5 Q54.5,38.9 54,38.6 Z', 'rgba(120,92,68,.18)') +
    // нос: тень переносицы + пластина кончика + основание
    body2('M49.3,36.6 Q48.7,39.8 48.5,42.2 Q48.4,43.4 49.1,44 L49.7,43.2 Q49.3,40.6 49.8,36.9 Z', 'rgba(120,92,68,.3)') +
    body2('M48.7,42.6 Q50,44.1 51.3,42.6 Q50,43.5 48.7,42.6 Z', 'rgba(110,82,62,.38)') +
    strand('M48.9,43.7 Q50,44.5 51.1,43.7', 'rgba(110,82,62,.45)', .45) +
    // УСЫ Брана: две густые массы + пробор + отблеск + тень под усами
    body2('M50,42.8 Q47,42.6 44.9,43.6 Q43.7,44.8 44.5,46.2 Q46.9,47.1 49.9,46.2 Z', '#3a2c18') +
    body2('M50,42.8 Q53,42.6 55.1,43.6 Q56.3,44.8 55.5,46.2 Q53.1,47.1 50.1,46.2 Z', '#3a2c18') +
    strand('M50,43 L50,45.8', HAIR_D, .45) +
    strand('M51.8,43.5 Q53.8,43.9 54.9,44.9', 'rgba(240,217,160,.16)', .5) +
    body2('M45.1,46 Q47.5,47.1 50,46.4 Q52.5,47.1 54.9,46 Q52.5,47.9 50,47.4 Q47.5,47.9 45.1,46 Z', 'rgba(20,14,8,.28)') +
    // нижняя губа канона (узкая, в тени тона) + подбородочная тень
    body2('M48.8,47.4 Q50,48.4 51.2,47.4 Q50,47.9 48.8,47.4 Z', '#826b56') +
    body2('M47.9,48.6 Q50,50 52.1,48.6 Q50,51 47.9,48.6 Z', 'rgba(120,92,68,.2)') +
    // носогубные складки возраста — пластины
    body2('M46.9,42.4 Q46.1,44 46.3,45.6 L47.1,45.2 Q46.9,43.8 47.5,42.7 Z', 'rgba(120,92,68,.16)') +
    body2('M53.1,42.4 Q53.9,44 53.7,45.6 L52.9,45.2 Q53.1,43.8 52.5,42.7 Z', 'rgba(120,92,68,.16)') +
    // ВОЛОСЫ: шапка-масса с линией роста + боковые массы над ушами
    body2('M41,35.4 Q40.2,27.8 45.2,25.2 Q50,23.4 54.8,25.2 Q59.8,27.8 59,35.4 Q57.6,31.6 54.6,30.4 Q50,29.2 45.4,30.4 Q42.4,31.6 41,35.4 Z', HAIR) +
    body2('M40.9,32.6 Q40.2,36.4 40.8,39.8 L42.6,39.4 Q41.9,36.2 42.5,33 Z', HAIR) +
    body2('M59.1,32.6 Q59.8,36.4 59.2,39.8 L57.4,39.4 Q58.1,36.2 57.5,33 Z', HAIR) +
    // ПРОСЕДЬ: на тон светлее волос (урок: ярче — читается как уши/рога)
    body2('M41.3,33.4 Q40.9,36.2 41.2,38.9 L42.3,38.6 Q41.8,36.1 42.3,33.7 Z', GREY) +
    body2('M58.7,33.4 Q59.1,36.2 58.8,38.9 L57.7,38.6 Q58.2,36.1 57.7,33.7 Z', GREY) +
    // пряди-блики + пробор
    strand('M45.2,27.2 Q43.6,29.6 43.2,32.6', HAIR_L, .55) +
    strand('M54.8,27.2 Q56.4,29.6 56.8,32.6', HAIR_L, .45) +
    strand('M46.8,25.8 Q50,24.7 53.2,25.8', 'rgba(240,217,160,.16)', .6) +
    strand('M46.2,26 Q45.2,28.6 45,31', 'rgba(15,10,6,.35)', .4) +
    // rim волос: тёплый справа / холодный слева
    rim('M56.6,27.6 Q58.8,30 58.9,33.8', .4) +
    rimC('M43.4,27.6 Q41.2,30 41.1,33.8', .3);

  // ── РУКИ: АНИМ-КОНТРАКТ Брана дословно. Левая — кулак на поясе; правая —
  //    с кружкой: кисть за бортом (прецедент оригинала), большой палец
  //    поперёк ближнего борта; всё держимое ВНУТРИ группы руки (правило 98) ──
  const ARMS = () =>
    '<g class="dd-arm-l" style="transform-origin:36px 60px;animation-duration:15.0s;animation-delay:-7.8s">' +
    // дельта НА плечевой точке (канон 108: рука из плеча, не из шеи)
    body2('M36.2,55.8 Q38.4,54.6 40.4,56 Q40.2,58.8 38.4,60 Q36.4,58.8 36.2,55.8 Z', SHIRT) +
    // рукав закатан: ткань до локтя, манжета-вала, предплечье голое
    limb('M38,58.2 Q33.6,62.4 31.4,67', 6.2, SHIRT) +
    strand('M35.6,60.2 Q33,63.4 31.4,66.8', 'rgba(28,20,11,.22)', .7) +
    body2('M29.2,65.6 Q31.6,64.6 33.4,66.4 Q33.2,68.8 31,69.6 Q29,68.6 28.6,67.2 Z', SHIRT_D) +
    strand('M29.6,65.9 Q31.6,65.2 33,66.6', 'rgba(240,217,160,.18)', .5) +
    limb('M31,68 Q31.6,74.4 33.2,79.6', 5, SKIN) +
    strand('M32.6,70.4 Q33.2,75 34.2,78.8', 'rgba(120,92,68,.22)', .5) +
    // кулак на поясе: масса + валики фаланг + большой палец поперёк
    body2('M31.6,79.8 Q34,79 35.8,80.6 Q36.6,83.2 35.2,85.4 Q32.8,86.2 31.2,84.6 Q30.4,81.8 31.6,79.8 Z', SKIN) +
    strand('M32,81.4 Q33.2,81.6 34.4,82.2', SKIN, 1.1) +
    strand('M31.8,82.9 Q33,83.1 34.2,83.7', SKIN, 1.1) +
    strand('M31.7,84.4 Q32.9,84.6 34.1,85.1', SKIN, 1.0) +
    strand('M35.4,80.8 Q34.2,79.9 32.8,80.2', SKIN, 1.15) +
    strand('M32.2,82 Q33.2,82.3 34.2,82.8', 'rgba(90,66,48,.4)', .45) +
    strand('M32,83.5 Q33,83.8 34,84.3', 'rgba(90,66,48,.4)', .45) +
    // холодная кромка по внешней стороне рукава
    rimC('M36.4,59.4 Q32.8,63.2 30.8,67.4', .3) +
    '</g>' +
    '<g class="dd-arm-r" style="transform-origin:64px 60px;animation-duration:16.3s;animation-delay:-2.4s">' +
    body2('M59.6,56 Q61.6,54.6 63.8,55.8 Q63.6,58.8 61.6,60 Q59.8,58.8 59.6,56 Z', SHIRT) +
    limb('M62,58.2 Q65.6,62.4 67.4,66.4', 6.2, SHIRT) +
    strand('M64.4,60.2 Q66.8,63.2 68,66.2', 'rgba(28,20,11,.22)', .7) +
    body2('M65.6,65.2 Q68,64.4 69.8,66.2 Q69.6,68.6 67.4,69.4 Q65.4,68.4 65,66.9 Z', SHIRT_D) +
    strand('M66,65.5 Q68,64.8 69.4,66.2', 'rgba(240,217,160,.18)', .5) +
    // предплечье к борту кружки (кисть обрывается за бортом — как в оригинале)
    limb('M68,67.4 Q71.6,70.2 75.3,73.3', 5, SKIN) +
    strand('M70,68.8 Q72.6,70.8 74.8,72.6', 'rgba(120,92,68,.22)', .5) +
    // КУБОК (tankard): корпус из досок в три тона
    body2('M69.5,73.5 L81.5,73.5 L80.5,89 Q75.5,91.2 70.5,89 Z', WOOD_T) +
    body2('M69.5,73.5 L72.4,73.5 L72,89.8 Q71.1,89.4 70.5,89 Z', WOOD_T3) +
    body2('M73.8,73.7 L76.9,73.7 L76.7,90.4 Q75.4,90.8 74.1,90.4 Z', WOOD_T2) +
    body2('M78.9,73.6 L81.5,73.6 L80.5,89 Q79.7,89.6 78.8,89.9 Z', WOOD_T3) +
    // обручи с заклёпками
    body2('M69.1,76.2 L81.9,76.2 L81.7,78.8 L69.3,78.8 Z', MET) +
    strand('M69.5,76.7 L81.5,76.7', 'rgba(240,217,160,.25)', .4) +
    '<circle cx="70.8" cy="77.5" r=".55" fill="' + MET_L + '"/><circle cx="80.2" cy="77.5" r=".55" fill="' + MET_L + '"/>' +
    body2('M70,84.4 L81,84.4 L80.8,86.8 L70.2,86.8 Z', MET) +
    '<circle cx="71.4" cy="85.6" r=".5" fill="' + MET_L + '"/><circle cx="79.6" cy="85.6" r=".5" fill="' + MET_L + '"/>' +
    // бортик + тёмная глубина + пена с потёком
    '<ellipse cx="75.5" cy="73.3" rx="6.6" ry="2.3" fill="' + WOOD_T2 + '"/>' +
    '<ellipse cx="75.5" cy="73.5" rx="5" ry="1.5" fill="#1d1408"/>' +
    body2('M73.2,72.8 Q73.6,70.4 75.8,70.8 Q77,69.4 78.8,70.4 Q80.2,70.2 80.2,72 Q79,73.2 77,72.8 Q75,73.6 73.2,72.8 Z', FOAM) +
    body2('M80.4,74.5 Q81.4,76.8 80.6,78.8 Q79.7,77 79.6,74.8 Z', FOAM) +
    // ручка справа
    '<path d="M81.5,76 Q87,77 86.6,82 Q86.2,87 81,86.8" fill="none" stroke="' + WOOD_T2 + '" stroke-width="2.6" stroke-linecap="round"/>' +
    strand('M81.9,77.2 Q85.7,78.2 85.4,82 Q85,85.6 81.4,85.6', 'rgba(20,14,6,.3)', 1) +
    // большой палец ПОПЕРЁК ближнего борта (кисть за сосудом)
    body2('M69.9,71.6 Q71.4,70.7 73,71.4 Q72.9,73 71.4,73.4 Q70.1,72.9 69.9,71.6 Z', SKIN) +
    strand('M70.4,71.9 Q71.4,71.4 72.4,71.8', 'rgba(90,66,48,.35)', .35) +
    // тёплый rim по рукаву
    rim('M63.6,59.4 Q66.8,63.2 68.6,67', .4) +
    '</g>';

  const BRAN = () => sh(34) + LEGS() + NECK() + TORSO() + APRON() + BELT() + HEAD() + ARMS();

  const ART = {
    'tavernkeeper': () => BRAN()
  };

  return {
    has: k => !!ART[k],
    inner: k => (ART[k] ? ART[k]() : ''),
    keys: Object.keys(ART),
    viewBox: '0 0 100 140'
  };
})();
window.SpritesTavernkeeper = SpritesTavernkeeper;

'use strict';

const SpritesHumanSword = (function () {
  // ── helper-конструкторы (1:1 из js/sprites.js) ──
  const sh = (rx = 32, cx = 50) =>
    `<ellipse cx="${cx}" cy="136.6" rx="${rx}" ry="4.4" fill="url(#ddShadow)"/>`;
  const limb = (d, w = 7, c = '#17110b') =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const body2 = (d, f = '#1d150d') => `<path d="${d}" fill="${f}"/>`;
  const strand = (d, c = '#0f0a06', w = 1.3) =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;

  // палитра модуля: каштан волос + мшистая туника + кожа + сталь
  const HAIR = '#7b4a2d', HAIR_D = '#5a341e', HAIR_L = '#a06a40';
  const TUNIC = '#4a5d3a', TUNIC_D = '#3b4a2e', TUNIC_L = '#5a7046';
  const LEATH = '#6b4e34', LEATH_D = '#4a3626';
  const PANTS = '#3a342c', BOOT = '#4a3a2a';
  const SKIN = '#c9a284', SKIN_D = '#a08066';
  const MET = '#8d887a', MET_D = '#6e695e', MET_L = '#a8a294';
  const IRIS = '#6b4a2a';
  // предсмешанные цвета канола груди под человеческую кожу (круг 107):
  // свод/боковые линии = SH2C (рецепт book-c 1:1, точки 46.0/54.0 cy 63.8
  // по кругу 67). ТОЧКА §8 (круг 108, вердикт «соски слишком тёмные, как у
  // светлой эльфийки»): тёплый тёмный #7d5c3c — семейство redhair (круг 73,
  // директива «соски перекрась в телесный»), а не сталь #3f3f46
  const SH2C = '#a5836b', DOTC = '#7d5c3c';
  // пивоты рук = ПЛЕЧЕВЫЕ ТОЧКИ (круг 108, вердикт «руки растут ближе к
  // шее»): корни 43.5/56.5 на y58.2 вместо 45/55 у шеи
  // пивоты подняты на 1.4 (круг 110, вердикт «руки все еще не до конца в
  // плечах, подними их»): корни y56.8 = ЛИНИЯ ПЛЕЧ (дельты сидят на них)
  const TL = 'transform-origin:43.5px 57px;animation-duration:14.9s;animation-delay:-5.6s';
  const TR = 'transform-origin:56.5px 57px;animation-duration:16.7s;animation-delay:-3.4s';

  // ── НОГИ: штаны + сапоги (канон 57/60: кромка, ноги до грунта) ──
  const LEGS = () =>
    limb('M46.5,96 Q46,112 45.7,126 L45.5,133', 5, PANTS) +
    limb('M53.5,96 Q54,112 54.3,126 L54.5,133', 5, PANTS) +
    strand('M45,112 Q46.4,112.8 47.8,112', 'rgba(20,16,10,.45)', .45) +
    strand('M52.2,112 Q53.6,112.8 55,112', 'rgba(20,16,10,.45)', .45) +
    body2('M43.7,126 Q45.5,124.6 47.3,126 L47.7,133 Q45.5,134.4 43.5,133.2 Z', BOOT) +
    body2('M52.7,126 Q54.5,124.6 56.3,126 L56.5,133.2 Q54.5,134.4 52.3,133 Z', BOOT) +
    strand('M43.9,132.6 Q45.5,133.6 47.5,132.8', 'rgba(240,217,160,.25)', .4) +
    strand('M52.5,132.8 Q54.5,133.6 56.3,132.6', 'rgba(240,217,160,.25)', .4);

  // ── ГРУДЬ ПО КАНОНУ (рецепт book-c 1:1: чаша-свод + боковые дуги + точка
  //    §8 в центре чаши; группа dd-chest с плоским отскоком ddChestHopFlat) —
  //    вызывается ТОЛЬКО в bare-копии (round 107), как у elf-drow-bare ──
  const CHEST_BARE = () => '<g class="dd-chest" style="transform-origin:50px 59px;animation-name:ddChestHopFlat">' +
    body2('M42.9,62.8 Q46.2,70.4 49.8,63.4 Q46.2,67.4 42.9,62.8 Z', SH2C) +
    '<path d="M44.1,56.6 Q43.0,60.0 42.9,62.8" stroke="' + SH2C + '" stroke-width=".12" fill="none"/>' +
    '<circle cx="46.0" cy="63.8" r=".8" fill="' + DOTC + '"/>' +
    '<circle cx="54.0" cy="63.8" r=".8" fill="' + DOTC + '"/>' +
    body2('M57.1,62.8 Q53.8,70.4 50.2,63.4 Q53.8,67.4 57.1,62.8 Z', SH2C) +
    '<path d="M55.9,56.6 Q57.0,60.0 57.1,62.8" stroke="' + SH2C + '" stroke-width=".12" fill="none"/>' +
    '</g>';

  // ── ТОРС: туника (три тона) + подол ИЛИ голый канон (bare) + кожаный пояс
  //    с пряжкой (пояс остаётся в обоих вариантах — снята ТОЛЬКО туника) ──
  const TORSO = (bare = false) =>
    (bare
      ? // голый торс-канон: силуэт шея→дельта→рибкейдж→талия (скат ~12° по
        // канону кругов 47-59), боковые тени/свет, пупок; грудь CHEST_BARE
        body2('M47.6,52.5 Q45,52.9 42.4,53.6 Q41.8,55.1 42,57.5 Q42,59.5 42.4,61 Q42.6,64 42.9,66.5 Q43.5,69.5 43.8,71.5 Q44.4,74 44.8,76 Q44.4,80 44,84 Q43.8,87 43.6,90 L56.4,90 Q56.2,87 56,84 Q55.6,80 55.2,76 Q55.6,74 56.2,71.5 Q56.5,69.5 57.1,66.5 Q57.4,64 57.6,61 Q58,59.5 58,57.5 Q58.2,55.1 57.6,53.6 Q55,52.9 52.4,52.5 Q50,53.3 47.6,52.5 Z', SKIN) +
        // ТАЗ ШТАНОВ (round 107в, само-вердикт pass-б: КОЖАНАЯ масса таза
        // читалась «фартуком» поверх штанов; логика одежды: штаны начинаются
        // ПОД ПОЯСЕМ — посадка кожаная, V-пах штрихом): пояс перекрывает верх
        body2('M43,86.5 Q50,89.5 57,86.5 L57.4,96 Q54.2,99.4 50,99 Q45.8,99.4 42.6,96 Z', PANTS) +
        strand('M50,96.4 L50,98.6', 'rgba(20,16,10,.5)', .4) +
        strand('M43.4,90 Q46,91.4 48.6,90.8', 'rgba(20,16,10,.35)', .35) +
        strand('M51.4,90.8 Q54,91.4 56.6,90', 'rgba(20,16,10,.35)', .35) +
        body2('M42.4,53.6 Q41.8,55.1 42,57.5 Q42,59.5 42.4,61 Q42.6,64 42.9,66.5 Q43.5,69.5 43.8,71.5 Q44.4,74 44.8,76 Q44.4,80 44,84 Q43.8,88 43.6,92 L43.4,96 L45,96 Q45.2,88 45.4,84 Q45.6,78 45.2,74 Q44.8,70 44.4,66 Q44,60 44.4,55 Q45.8,54 47.6,53.4 Z', 'rgba(120,92,68,.16)') +
        body2('M57.6,53.6 Q58.2,55.1 58,57.5 Q58,59.5 57.6,61 Q57.4,64 57.1,66.5 Q56.5,69.5 56.2,71.5 Q55.6,74 55.2,76 Q55.6,80 56,84 Q56.2,88 56.4,92 L56.6,96 L55,96 Q54.8,88 54.6,84 Q54.4,78 54.8,74 Q55.2,70 55.6,66 Q56,60 55.6,55 Q54.2,54 52.4,53.4 Z', 'rgba(240,217,160,.10)') +
        '<ellipse cx="50" cy="79" rx=".4" ry=".7" fill="rgba(120,92,68,.35)"/>' +
        CHEST_BARE()
      : body2('M43,58 Q41.5,70 42,82 Q42.3,90 42.6,96 L57.4,96 Q57.7,90 58,82 Q58.5,70 57,58 Q53.5,55.4 50,55.4 Q46.5,55.4 43,58 Z', TUNIC) +
        body2('M43,58 Q44.6,58.6 45.6,59.8 Q44.4,70 43.9,82 Q43.4,90 43.2,96 L42.6,96 Q42.3,90 42,82 Q41.5,70 43,58 Z', TUNIC_D) +
        body2('M57,58 Q55.8,58.6 55,59.8 Q56,70 56.4,82 Q56.8,90 57,96 L57.4,96 Q57.7,90 58,82 Q58.5,70 57,58 Z', TUNIC_L) +
        // подол туники
        body2('M42.6,96 L57.4,96 L58.6,104 Q50,107.2 41.4,104 Z', TUNIC) +
        strand('M41.8,103.6 Q50,106.6 58.2,103.6', TUNIC_D, .5) +
        // ворот + шов туники
        strand('M45.4,56.6 Q50,58.6 54.6,56.6', TUNIC_D, .5) +
        strand('M50,58.6 L50,83.4', TUNIC_D, .4)) +
    // пояс: кожа + пряжка бронза + хвостик (оба варианта)
    body2('M42.2,84 Q50,86.6 57.8,84 L58.1,88.4 Q50,91 41.9,88.4 Z', LEATH) +
    '<rect x="48.6" y="85.4" width="2.8" height="2.6" rx=".5" fill="#96703c"/>' +
    '<rect x="49.4" y="86.2" width="1.2" height="1" fill="' + LEATH_D + '"/>' +
    strand('M55.4,88.6 Q56.4,92 55.8,95.2', LEATH, .8) +
    strand('M42.4,84.4 Q50,86.9 57.6,84.4', 'rgba(35,24,14,.45)', .4);

  // ── ГОЛОВА: человек — КРУГЛЫЕ уши; лицо канон 55/100; каштановые волосы ──
  const HEAD = () =>
    // шея + тень под челюстью
    body2('M47.6,48.6 L47.4,55.8 Q50,57.8 52.6,55.8 L52.4,48.6 Q50,50.8 47.6,48.6 Z', SKIN_D) +
    body2('M47.9,49.2 Q50,52 52.1,49.2 Q51.3,53.2 50,53.6 Q48.7,53.2 47.9,49.2 Z', 'rgba(70,50,36,.4)') +
    // УШИ ЧЕЛОВЕКА: округлые мочки (не заострённые — отличие от эльфийского
    // канона)
    body2('M43.3,38.4 Q41.7,38 41.5,39.8 Q41.7,41.6 43.3,41.2 Z', SKIN) +
    body2('M56.7,38.4 Q58.3,38 58.5,39.8 Q58.3,41.6 56.7,41.2 Z', SKIN) +
    strand('M42.2,39 Q42.6,39.8 42.4,40.6', SKIN_D, .3) +
    strand('M57.8,39 Q57.4,39.8 57.6,40.6', SKIN_D, .3) +
    // лицо: овал канона
    body2('M50,29 Q44.4,29.6 43.2,35 Q42.6,40 43.8,44.6 Q45.2,49 50,50.8 Q54.8,49 56.2,44.6 Q57.4,40 56.8,35 Q55.6,29.6 50,29 Z', SKIN) +
    body2('M43.4,35.4 Q43,40 44.2,44.4 Q45.4,48.2 48,50.2 Q45.6,47.6 44.6,44 Q43.8,39.6 44.2,35 Z', 'rgba(120,92,68,.22)') +
    body2('M44,39.4 Q44.6,42.4 46.4,44.4 Q44.8,42.8 44.2,40 Z', 'rgba(226,178,120,.13)') +
    // ВОЛОСЫ КАШТАНОВЫЕ: масса затылка до плеч + шапка + пряди + блик
    body2('M50,24.5 Q42,24 38.5,28.5 Q35.5,32.5 35.5,38 Q36,44 38.5,48 Q40,50.5 42,51.5 L43,45 Q42,38 44,33.5 Q46.5,30 50,29.6 Q53.5,30 56,33.5 Q58,38 57,45 L58,51.5 Q60,50.5 61.5,48 Q64,44 64.5,38 Q64.5,32.5 61.5,28.5 Q58,24 50,24.5 Z', HAIR_D) +
    body2('M44,28.5 Q47,26 50,25.8 Q53,26 56,28.5 Q57.6,31.5 57.9,35 Q56,32 53.5,30.7 Q50,29.9 46.5,30.7 Q44,32 42.1,35 Q42.4,31.5 44,28.5 Z', HAIR) +
    // боковые пряди (круг 106б, само-вердикт: штрихи .9 висели КАБЕЛЯМИ
    // отдельно от массы с круглыми концами) → капли-локоны, СЛИЯННЫЕ с краем
    // массы затылка и суженные к концу
    body2('M41.6,38 Q40.6,44 41.4,50.5 Q42.6,52.5 43.6,50.5 Q44.2,44 43.4,38.5 Z', HAIR) +
    body2('M58.4,38 Q59.4,44 58.6,50.5 Q57.4,52.5 56.4,50.5 Q55.8,44 56.6,38.5 Z', HAIR) +
    strand('M42.5,40 Q42,45 42.5,50', HAIR_L, .4) +
    strand('M57.5,40 Q58,45 57.5,50', HAIR_L, .4) +
    strand('M45,29.2 Q43.6,32.2 43.4,35.6', 'rgba(160,106,64,.55)', .5) +
    strand('M55,29.2 Q56.4,32.2 56.6,35.6', 'rgba(160,106,64,.55)', .5) +
    strand('M46,26.6 Q50,25.5 54,26.6', 'rgba(240,217,160,.25)', .6) +
    strand('M46.4,31 Q45.4,34 45.2,37', 'rgba(90,52,30,.5)', .45) +
    strand('M53.6,31 Q54.6,34 54.8,37', 'rgba(90,52,30,.5)', .45) +
    // брови
    strand('M45.6,35.6 Q47.2,34.9 48.8,35.5', '#5f4632', .55) +
    strand('M51.2,35.5 Q52.8,34.9 54.4,35.6', '#5f4632', .55) +
    // ГЛАЗА КАрие (человек): канон 55 — белок/радужка/блик, верхнее веко
    '<ellipse cx="47.6" cy="38.2" rx="1.5" ry=".95" fill="#e9e3d7"/>' +
    '<ellipse cx="52.4" cy="38.2" rx="1.5" ry=".95" fill="#e9e3d7"/>' +
    '<circle cx="47.6" cy="38.3" r=".8" fill="' + IRIS + '"/>' +
    '<circle cx="52.4" cy="38.3" r=".8" fill="' + IRIS + '"/>' +
    '<circle cx="47.6" cy="38.3" r=".34" fill="#17110b"/>' +
    '<circle cx="52.4" cy="38.3" r=".34" fill="#17110b"/>' +
    '<circle cx="47.35" cy="38" r=".2" fill="rgba(255,244,224,.9)"/>' +
    '<circle cx="52.15" cy="38" r=".2" fill="rgba(255,244,224,.9)"/>' +
    '<path d="M46.2,37.5 Q47.6,36.9 49,37.5" stroke="#2a2620" stroke-width=".5" fill="none"/>' +
    '<path d="M51,37.5 Q52.4,36.9 53.8,37.5" stroke="#2a2620" stroke-width=".5" fill="none"/>' +
    '<path d="M46.4,37 Q47.6,36.4 48.8,37" stroke="rgba(92,76,60,.4)" stroke-width=".35" fill="none"/>' +
    '<path d="M51.2,37 Q52.4,36.4 53.6,37" stroke="rgba(92,76,60,.4)" stroke-width=".35" fill="none"/>' +
    '<path d="M46.5,39.1 Q47.6,39.4 48.7,39.1" stroke="rgba(92,76,60,.3)" stroke-width=".3" fill="none"/>' +
    '<path d="M51.3,39.1 Q52.4,39.4 53.5,39.1" stroke="rgba(92,76,60,.3)" stroke-width=".3" fill="none"/>' +
    // нос: минимум канона
    strand('M49.8,40.6 L49.7,42.8', 'rgba(120,92,68,.35)', .4) +
    strand('M49.1,43.1 Q49.9,43.5 50.7,43.1', 'rgba(110,82,62,.45)', .4) +
    // ГУБЫ канон 55/100: узкие в тени тона, БЕЗ румянца, БЕЗ дубля
    strand('M48.6,45.2 Q50,45.8 51.4,45.2', '#6a5a4c', .6) +
    body2('M48.7,45.8 Q50,46.8 51.3,45.8 Q50,46.4 48.7,45.8 Z', '#826b56');

  // ── РУКИ: левая канон; ПРАВАЯ держит МЕЧ остриём вверх (правило 98:
  //    клинок/гарда/рукоять ВНУТРИ группы руки) ──
  // ── РУКИ: рукав туники ИЛИ голая кожа + колпачок дельты (bare, round 107;
  //    канон: колпачок плеча узкий, ВНУТРИ группы руки) ──
  const ARMS = (bare = false) =>
    '<g class="dd-arm-l" style="' + TL + '">' +
    // колпачок дельты НА плечевой точке (круг 108: рука из плеча, не из шеи;
    // канон: дельта = скруглённая масса поверх плечевой точки, верх слит со
    // скатом, наружу перетекает в руку)
    body2('M42.2,55 Q44.4,54 46,55.4 Q45.8,58.2 44.2,59.4 Q42.4,58.2 42.2,55 Z', bare ? SKIN : TUNIC) +
    limb('M43.5,56.8 Q41,66 40.5,73 Q40,78 40,81.5', 5.2, bare ? SKIN : TUNIC) +
    (bare ? '' : strand('M38.6,79.8 Q40.2,80.7 41.8,79.9', TUNIC_D, .5)) +
    body2('M39.5,80.8 Q41.5,80.2 42.7,81.8 Q43.1,84 41.9,85.4 Q39.9,86 38.8,84.6 Q38.4,82.4 39.5,80.8 Z', SKIN) +
    // КИСТЬ ЛЕВОЙ РУКИ КАНОН 61/63 — ЧЕТЫРЕ пальца (круг 115, вердикт
    // «на руке без меча не хватает пальцев»: было два пальца + большой):
    // три свисающих пальца + большой поперёк + валики фаланг
    strand('M39.4,85 Q39.2,87.2 38.8,88.8', SKIN, .9) +
    strand('M40.7,85.4 Q40.7,87.6 40.5,89.2', SKIN, .9) +
    strand('M42,85.2 Q42.4,87.4 42.6,88.8', SKIN, .9) +
    strand('M38.8,82.6 Q37.7,83.4 37.3,84.6', SKIN, .9) +
    strand('M39.6,84.7 Q40.8,85.3 42,84.9', 'rgba(90,66,48,.35)', .35) +
    strand('M39.5,85.6 Q39.4,86.8 39.2,87.8', 'rgba(90,66,48,.3)', .3) +
    '</g>' +
    '<g class="dd-arm-r" style="' + TR + '">' +
    // дельта правой руки НА плечевой точке (круг 108: рука из плеча, не из
    // шеи; канон: дельта = скруглённая масса поверх плечевой точки)
    body2('M54,55.4 Q55.6,54 57.8,55 Q57.6,58.2 55.8,59.4 Q54.2,58.2 54,55.4 Z', bare ? SKIN : TUNIC) +
    // МЕЧ ЗА РУКОЙ (круг 110, вердикт «меч впереди руки, гарда должна быть
    // позади; впереди меча только пальцы»): слой группы меча СТОИТ ДО
    // предплечья и кулака — гарда/ рукоять/ клинок за кистью, пальцы рисуются
    // ПОВЕРХ меча; клинок ШИРЕ по 106б. КРУГ 115 (вердикт «рука с мечом
    // кажется неестественно вывернутой из-за зазора»): угол меча 14° → 7° —
    // ось меча совпадает с осью предплечья (предплечье чуть наружу, конец
    // 61,78), запястье больше не заламывается; тёмная щель между предплечьем
    // и клинком закрыта наложением (клинок за рукой)
    '<g transform="rotate(7 60.5 84)">' +
    body2('M59.2,78.4 L61.8,78.4 L61.1,38.6 L60.5,36 L59.9,38.6 Z', MET) +
    strand('M60.4,42 L60.4,76', MET_L, .45) +
    strand('M61.3,42 L61.3,74', MET_D, .35) +
    body2('M56.2,78.4 L64.8,78.4 L64.8,80.4 L56.2,80.4 Z', MET_D) +
    strand('M56.6,78.7 L64.4,78.7', MET_L, .3) +
    limb('M60.5,80.2 L60.5,88', 2.2, LEATH_D) +
    '<circle cx="60.5" cy="89.4" r="1.3" fill="' + MET + '"/>' +
    '</g>' +
    // предплечье ПОВЕРХ слоя меча (круг 110: гарда за запястьем) + кромка рукава
    limb('M56.5,56.8 Q59.2,64 60.2,70 Q60.9,74.5 61,78', 5.2, bare ? SKIN : TUNIC) +
    (bare ? '' : strand('M58.6,77 Q60.2,77.9 61.8,77.1', TUNIC_D, .5)) +
    // кулак канона 61-65 на рукояти: валики фаланг + большой палец поперёк
    body2('M58.9,80.6 Q61,80 62.2,81.6 Q62.6,84 61.2,85.4 Q59,86 57.8,84.6 Q57.4,82.2 58.9,80.6 Z', SKIN) +
    strand('M59.2,82.1 Q60.2,82.4 61.2,83', SKIN, 1.1) +
    strand('M59.6,83.6 Q60.6,83.9 61.6,84.5', SKIN, 1.1) +
    strand('M59.4,85.1 Q60.4,85.4 61.4,86', SKIN, 1.0) +
    strand('M57.9,83 Q59.5,81.9 60.9,82.3', SKIN, 1.2) +
    strand('M59.5,82.5 Q60.5,82.8 61.4,83.4', 'rgba(44,39,30,.4)', .45) +
    strand('M59.8,84 Q60.8,84.3 61.7,84.9', 'rgba(44,39,30,.4)', .45) +
    '</g>';

  const SWORDGIRL = (bare = false) => sh(24) + LEGS() + TORSO(bare) + HEAD() + ARMS(bare);

  const ART = {
    'human-sword': () => SWORDGIRL(false),
    'human-sword-bare': () => SWORDGIRL(true)
  };

  return {
    has: k => !!ART[k],
    inner: k => (ART[k] ? ART[k]() : ''),
    keys: Object.keys(ART)
  };
})();

window.SpritesHumanSword = SpritesHumanSword;

(function () {
  var CUR3 = ['tavernkeeper', 'human-sword'];
  var MODS3 = [window.SpritesTavernkeeper, window.SpritesHumanSword].filter(Boolean);
  var NEW3 = {};
  for (var i = 0; i < CUR3.length; i++) {
    var k = CUR3[i];
    for (var j = 0; j < MODS3.length; j++) {
      if (MODS3[j].has(k)) { NEW3[k] = MODS3[j].inner(k); break; }
    }
  }
  var prevHas3 = Sprites.has, prevInner3 = Sprites.inner, prevSvg3 = Sprites.svg;
  Sprites.has = function (k) { return NEW3[k] !== undefined || prevHas3(k); };
  Sprites.inner = function (k) { return NEW3[k] !== undefined ? NEW3[k] : prevInner3(k); };
  Sprites.svg = function (k, cls) {
    if (NEW3[k] !== undefined) {
      return '<svg class="dd-sp ' + (cls || '') + '" viewBox="0 0 100 140" preserveAspectRatio="xMidYMax meet">' + NEW3[k] + '</svg>';
    }
    return prevSvg3(k, cls);
  };
})();

'use strict';

const SpritesPatrons = (function () {
  // ── helper-конструкторы (1:1 из js/sprites.js) ──
  const sh = (rx = 32, cx = 50) =>
    `<ellipse cx="${cx}" cy="136.6" rx="${rx}" ry="4.4" fill="url(#ddShadow)"/>`;
  const limb = (d, w = 7, c = '#17110b') =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const body2 = (d, f = '#1d150d') => `<path d="${d}" fill="${f}"/>`;
  const strand = (d, c = '#0f0a06', w = 1.3) =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const rim = (d, o = 0.5) =>
    `<path d="${d}" fill="none" stroke="#9a6a28" stroke-width="1.1" opacity="${o}" stroke-linecap="round"/>`;
  const rimC = (d, o = 0.3) =>
    `<path d="${d}" fill="none" stroke="#5a6a72" stroke-width="1" opacity="${o}" stroke-linecap="round"/>`;
  // канон глаза 55/100/116: белок + радужка + зрачок + блик + верхнее веко
  const eyeC = (x, y, iris, s = 1) => {
    const rx = (1.5 * s).toFixed(2), ry = (0.95 * s).toFixed(2);
    const ir = (0.8 * s).toFixed(2), pu = (0.34 * s).toFixed(2), bl = (0.2 * s).toFixed(2);
    const lx = (x - 1.5 * s).toFixed(2), mx = x.toFixed(2), rxp = (x + 1.5 * s).toFixed(2);
    const ly = (y - 0.8 * s).toFixed(2), my = (y - 1.5 * s).toFixed(2);
    return `<ellipse cx="${mx}" cy="${y.toFixed(2)}" rx="${rx}" ry="${ry}" fill="#e9e3d7"/>` +
      `<circle cx="${mx}" cy="${(y + 0.1).toFixed(2)}" r="${ir}" fill="${iris}"/>` +
      `<circle cx="${mx}" cy="${(y + 0.1).toFixed(2)}" r="${pu}" fill="#17110b"/>` +
      `<circle cx="${(x - 0.25).toFixed(2)}" cy="${(y - 0.2).toFixed(2)}" r="${bl}" fill="rgba(255,244,224,.9)"/>` +
      `<path d="M${lx},${ly} Q${mx},${my} ${rxp},${ly}" stroke="#2a2620" stroke-width=".55" fill="none"/>`;
  };

  const SKIN = '#c9a284', SKIN_D = '#a08066';
  const PANTS = '#33291c', BOOT = '#2c2114', BOOT_C = '#3a2c1a';
  const LEATH = '#6b4e34', LEATH_D = '#4a3626', BUCK = '#96703c';
  const MET = '#8d887a', MET_D = '#6e695e', MET_L = '#a8a294';
  const WOODH = '#332614';

  // ══════════════ ГРУМ — КУЗНЕЦ (ключ 'smith') ══════════════
  const SM_SHIRT = '#5f5138', SM_SHIRT_D = '#4a3f2a', SM_SHIRT_L = '#77664a';
  const SM_APR = '#2c2012', SM_APR_D = '#201709';
  const RED = '#5a2a18', RED_D = '#42190e', RED_L = '#7a3a22';
  const SMITH = (d2 = false) =>
    sh(36) +
    // ноги мощные + сапоги с отворотами
    limb('M43,100 Q42,116 41,126', 8.5, PANTS) + limb('M57,100 Q58,116 59,126', 8.5, PANTS) +
    strand('M38.4,116 Q41,117.2 43.6,116', 'rgba(20,16,10,.4)', .5) +
    strand('M56.4,116 Q59,117.2 61.6,116', 'rgba(20,16,10,.4)', .5) +
    body2('M38.6,124 Q41.6,122.6 44.6,124 L45,132.6 Q41.6,134.4 38.2,132.6 Z', BOOT) +
    body2('M38.4,123.2 Q41.6,121.6 44.8,123.2 L44.6,126 Q41.6,124.6 38.6,126 Z', BOOT_C) +
    strand('M38.4,132.2 Q41.6,133.6 44.8,132.2', 'rgba(240,217,160,.22)', .5) +
    body2('M55.4,124 Q58.4,122.6 61.4,124 L61.8,132.6 Q58.4,134.4 55,132.6 Z', BOOT) +
    body2('M55.2,123.2 Q58.4,121.6 61.6,123.2 L61.4,126 Q58.4,124.6 55.4,126 Z', BOOT_C) +
    strand('M55.2,132.2 Q58.4,133.6 61.6,132.2', 'rgba(240,217,160,.22)', .5) +
    // шея короткая мощная
    body2('M46.8,46.4 L46.6,52.8 Q50,55 53.4,52.8 L53.2,46.4 Q50,48.8 46.8,46.4 Z', SKIN_D) +
    // торс: широкие плечи, льняная рубаха в три тона + копоть-пластины
    body2('M34,56 Q38,51.6 44,50.8 Q47,50.2 50,50.2 Q53,50.2 56,50.8 Q62,51.6 66,56 Q68.4,64 68,72 Q69,82 67,90 L33,90 Q31,82 32,72 Q31.6,64 34,56 Z', SM_SHIRT) +
    body2('M34,56 Q31.6,64 32,72 Q31,82 33,90 L38.6,90 Q36.4,81 36.8,72 Q36.4,63 38.2,54.6 Q35.6,55 34,56 Z', 'rgba(24,18,10,.28)') +
    body2('M66,56 Q68.4,64 68,72 Q69,82 67,90 L61.6,90 Q63.8,81 63.4,72 Q63.8,63 62,54.6 Q64.6,55 66,56 Z', 'rgba(240,217,160,.10)') +
    body2('M40,62 Q43,66 42.4,70 L40.6,69.6 Q41,66 38.8,63.4 Z', 'rgba(20,14,8,.30)') +
    body2('M59,66 Q61.4,69 61,73 L59.4,72.6 Q59.6,69.6 57.8,67.4 Z', 'rgba(20,14,8,.26)') +
    // ворот + планка
    body2('M46.6,50.6 Q48.4,53 50.2,54 L48,55.6 Q46,53.8 45,51.6 Z', SM_SHIRT_D) +
    body2('M53.4,50.6 Q51.6,53 49.8,54 L52,55.6 Q54,53.8 55,51.6 Z', SM_SHIRT_L) +
    body2('M48.8,54.4 L51.2,54.4 L51.4,74 L48.6,74 Z', 'rgba(24,18,10,.16)') +
    // фартук: нагрудник + юбка + ремни-лямки + кольцо-петля + карман
    body2('M42,50.4 L44.4,50.4 L43.4,57 L41.4,56.4 Z', LEATH) +
    body2('M55.6,50.4 L58,50.4 L58.6,56.4 L56.6,57 Z', LEATH) +
    body2('M40,56 L60,56 L61,76 L39,76 Z', SM_APR) +
    body2('M40,56 L44.6,56 L43.8,76 L39,76 Z', 'rgba(12,8,4,.28)') +
    body2('M60,56 L57.4,56 L58.2,76 L61,76 Z', 'rgba(240,217,160,.08)') +
    body2('M39,76 L61,76 L63,94 Q50,100 37,94 Z', SM_APR) +
    body2('M39,76 L44,76 L43,97.6 Q39.8,96.6 37,94 Z', 'rgba(12,8,4,.26)') +
    body2('M61,76 L58.4,76 L59.2,97.4 Q61.4,96.6 63,94 Z', 'rgba(240,217,160,.08)') +
    body2('M38,74.6 L62,74.6 L62.2,77.6 L37.8,77.6 Z', LEATH_D) +
    '<circle cx="50" cy="66" r="3.4" fill="none" stroke="#5a4a28" stroke-width="1.2"/>' +
    '<circle cx="41.6" cy="58.4" r=".6" fill="' + BUCK + '"/><circle cx="58.4" cy="58.4" r=".6" fill="' + BUCK + '"/>' +
    body2('M43,80 L49.6,80 L49.4,88 Q46.2,89.4 43.2,88 Z', SM_APR_D) +
    body2('M42.6,79.4 L50,79.4 L49.8,81.6 L42.8,81.6 Z', SM_APR) +
    rim('M68,72 Q69,82 67,90', .5) + rimC('M32,72 Q31,82 33,90', .3) +
    // голова: лицо канон 55 + РЫЖАЯ БОРОДА masses + проседь-пряди
    body2('M43.3,38.4 Q41.7,38 41.5,39.8 Q41.7,41.6 43.3,41.2 Z', SKIN) +
    body2('M56.7,38.4 Q58.3,38 58.5,39.8 Q58.3,41.6 56.7,41.2 Z', SKIN) +
    body2('M50,29 Q44.4,29.6 43.2,35 Q42.6,40 43.8,44.6 Q45.2,49 50,50.8 Q54.8,49 56.2,44.6 Q57.4,40 56.8,35 Q55.6,29.6 50,29 Z', SKIN) +
    body2('M43.4,35.4 Q43,40 44.2,44.4 Q45.4,48.2 48,50.2 Q45.6,47.6 44.6,44 Q43.8,39.6 44.2,35 Z', 'rgba(120,92,68,.22)') +
    // борода: две массы от скул к подбородку + усы + тень под низом
    body2('M42.9,37.4 Q42.2,44.6 45,49.6 Q47.4,53.4 50,54 Q52.6,53.4 55,49.6 Q57.8,44.6 57.1,37.4 Q56,43.4 53.8,45.8 Q50,47.8 46.2,45.8 Q44,43.4 42.9,37.4 Z', RED) +
    body2('M43.4,39 Q43.2,45 45.4,49.2 Q46.6,51.4 48,52.6 Q45.8,50 44.8,46.6 Q44,42.6 44.2,39.4 Z', RED_D) +
    strand('M52.4,44.6 Q54.4,46.4 55,49', RED_L, .55) +
    strand('M46.6,46 Q48.4,47.6 50,47.8', RED_L, .5) +
    body2('M45.6,42.4 Q50,41.6 54.4,42.4 Q55.4,44.2 54.2,45.4 Q50,46.2 45.8,45.4 Q44.6,44.2 45.6,42.4 Z', RED) +
    body2('M46.4,45.2 Q50,46.4 53.6,45.2 Q50,47.6 46.4,45.2 Z', RED_D) +
    // брови густые тёмно-рыжие + нос канон
    strand('M45.3,35.6 Q47.2,34.5 49.1,35.4', '#4a2416', 1) +
    strand('M50.9,35.4 Q52.8,34.5 54.7,35.6', '#4a2416', 1) +
    body2('M49.3,36.6 Q48.7,39.8 48.5,42.2 Q48.4,43.4 49.1,44 L49.7,43.2 Q49.3,40.6 49.8,36.9 Z', 'rgba(120,92,68,.3)') +
    body2('M48.7,42.6 Q50,44.1 51.3,42.6 Q50,43.5 48.7,42.6 Z', 'rgba(110,82,62,.38)') +
    eyeC(47.6, 38.2, '#ffb066') + eyeC(52.4, 38.2, '#ffb066') +
    // волосы: тёмная шапка + заусенцы + седины-пряди у висков
    body2('M41.2,34.6 Q40.4,27.4 45.2,25 Q50,23.2 54.8,25 Q59.6,27.4 58.8,34.6 Q57.4,31 54.6,29.8 Q50,28.6 45.4,29.8 Q42.6,31 41.2,34.6 Z', '#241a10') +
    body2('M44.6,25.6 Q46,23.4 48.4,23.2 Q46.6,24.6 45.8,26.2 Z', '#241a10') +
    body2('M53.8,25.4 Q55.4,24 57,24.6 Q55.4,25.4 54.6,26.8 Z', '#241a10') +
    body2('M41.4,33 Q40.9,35.8 41.3,38.4 L42.4,38.1 Q41.9,35.6 42.4,33.3 Z', '#4a4034') +
    body2('M58.6,33 Q59.1,35.8 58.7,38.4 L57.6,38.1 Q58.1,35.6 57.6,33.3 Z', '#4a4034') +
    strand('M46.6,26 Q50,24.9 53.4,26', 'rgba(240,217,160,.14)', .6) +
    rim('M56.6,27.4 Q58.8,29.8 58.8,33.6', .4) + rimC('M43.4,27.4 Q41.2,29.8 41.2,33.6', .3) +
    // левая рука: рукав + манжета + голое предплечье + кулак опущен
    '<g class="dd-arm-l" style="transform-origin:34px 58px;animation-duration:15.6s;animation-delay:-1.5s">' +
    body2('M32.6,54.6 Q35,53.2 37.2,54.6 Q37,57.6 35,58.8 Q32.8,57.6 32.6,54.6 Z', SM_SHIRT) +
    limb('M35,56 Q30.4,61 28.4,66.6', 6.6, SM_SHIRT) +
    body2('M26.4,65 Q28.8,64 30.6,65.8 Q30.4,68.2 28.2,69 Q26.2,68 25.8,66.6 Z', SM_SHIRT_D) +
    limb('M28,67.6 Q27.2,72 26.8,76', 5.4, SKIN) +
    body2('M24.8,75.4 Q27,74.8 28.4,76.2 Q29,78.6 27.6,80.2 Q25.4,80.8 24,79.4 Q23.6,77 24.8,75.4 Z', SKIN) +
    strand('M25,77 Q26,77.2 27.2,77.8', SKIN, 1.05) +
    strand('M24.9,78.5 Q25.9,78.7 27,79.2', SKIN, 1) +
    // КРУГ 118: кожаный наруч на левом предплечье + ремешки
    (d2 ? body2('M25.2,70.4 Q27.4,69.6 29,71 Q28.8,73.4 26.8,74 Q25,73 24.8,71.6 Z', LEATH) +
      strand('M25.4,71.2 Q27,71.6 28.6,72.2', LEATH_D, .45) +
      strand('M25.6,72.8 Q27,73.2 28.4,73.8', LEATH_D, .4) : '') +
    rimC('M33.4,57.4 Q29.6,61.4 27.8,66', .3) +
    '</g>' +
    // правая рука: МОЛОТ НА ПЛЕЧЕ (контракт dd-arm-r), кулак на древке
    '<g class="dd-arm-r" style="transform-origin:66px 58px;animation-duration:17.7s;animation-delay:-5.1s">' +
    body2('M62.8,54.6 Q65,53.2 67.4,54.6 Q67.2,57.6 65,58.8 Q63,57.6 62.8,54.6 Z', SM_SHIRT) +
    limb('M65,56 Q71,51.6 75.4,46.6', 6.6, SM_SHIRT) +
    body2('M73.6,44.6 Q76,43.8 77.6,45.6 Q77.2,48 75,48.6 Q73.2,47.6 73,46.2 Z', SM_SHIRT_D) +
    limb('M76,45.4 Q78,41 79.2,37.4', 5.4, SKIN) +
    // древко + голова молота за кулаком (правило 98: держимое в группе руки)
    limb('M80.4,36.6 L83.6,20.4', 2.6, WOODH) +
    strand('M81,34 L83.2,22.4', 'rgba(240,217,160,.16)', .4) +
    body2('M76.4,12.4 L90.4,14.4 L89.4,24.4 L75.4,22.4 Z', MET) +
    body2('M76.4,12.4 L90.4,14.4 L90,17.4 L76,15.4 Z', MET_L) +
    body2('M75.8,20 L89.8,22 L89.4,24.4 L75.4,22.4 Z', MET_D) +
    body2('M84.6,14.8 Q86.6,17 86,19.6 Q84.4,17.8 83.6,15.6 Z', 'rgba(20,14,8,.25)') +
    // кулак обхватывает древко: валики + большой палец
    body2('M77.6,33.4 Q80,32.6 81.6,34.2 Q82.4,36.8 81,38.6 Q78.6,39.4 77,37.8 Q76.4,35.2 77.6,33.4 Z', SKIN) +
    strand('M78,35 Q79.2,35.2 80.4,35.8', SKIN, 1.1) +
    strand('M77.9,36.5 Q79.1,36.7 80.3,37.3', SKIN, 1.05) +
    strand('M81.2,34.4 Q80,33.4 78.6,33.8', SKIN, 1.15) +
    strand('M78.2,35.6 Q79.2,35.9 80.2,36.4', 'rgba(90,66,48,.4)', .45) +
    // КРУГ 118: кожаный наруч на правом предплечье + обмотки кожи на древке молота
    (d2 ? body2('M76.6,39.4 Q78.6,38.6 80,40 Q79.8,42.2 78,42.8 Q76.4,42 76.2,40.6 Z', LEATH) +
      strand('M76.8,40.2 Q78.2,40.6 79.6,41.2', LEATH_D, .45) +
      body2('M81.2,28.2 L83.4,27.6 L83.8,29.8 L81.6,30.4 Z', LEATH_D) +
      body2('M82,23.6 L84.2,23 L84.6,25.2 L82.4,25.8 Z', LEATH_D) : '') +
    rim('M66.4,55 Q71.4,51 75.6,46.4', .4) +
    '</g>' +
    // КРУГ 118 (статика): завязки фартука, клещи на бедре, межбровные борозды,
    // копоть на шее, ремни-пряжки сапог
    (d2 ? body2('M37.8,75.6 Q34.6,77.6 33.8,81.4 L35,81.8 Q35.8,78.4 38.4,76.8 Z', LEATH) +
      body2('M62.2,75.6 Q65.4,77.6 66.2,81.4 L65,81.8 Q64.2,78.4 61.6,76.8 Z', LEATH) +
      body2('M58.2,78.4 L62.2,78.4 L61.8,86.4 L58.6,86.4 Z', LEATH_D) +
      strand('M59.2,78.4 Q58.6,74.4 59.6,71.4', MET, 1.2) +
      strand('M61,78.4 Q61.6,74.4 60.6,71.4', MET, 1.2) +
      '<circle cx="60.1" cy="78.6" r=".5" fill="' + BUCK + '"/>' +
      body2('M48.9,35.2 L49.5,35.2 L49.4,37.2 L48.8,37.2 Z', 'rgba(120,92,68,.25)') +
      body2('M50.5,35.2 L51.1,35.2 L51.2,37.2 L50.6,37.2 Z', 'rgba(120,92,68,.25)') +
      body2('M47.4,50 Q50,52.2 52.6,50 Q50,53.6 47.4,50 Z', 'rgba(20,14,8,.25)') +
      strand('M38.6,127.6 Q41.6,128.8 44.6,127.6', 'rgba(240,217,160,.18)', .45) +
      '<circle cx="41.6" cy="128.2" r=".4" fill="' + BUCK + '"/>' +
      strand('M55.4,127.6 Q58.4,128.8 61.4,127.6', 'rgba(240,217,160,.18)', .45) +
      '<circle cx="58.4" cy="128.2" r=".4" fill="' + BUCK + '"/>' : '') ;

  // ══════════════ ТИХОН — СТРАЖНИК (ключ 'guard') ══════════════
  const TB = '#2a3444', TB_D = '#1f2733', TB_L = '#3a4658', EMB = '#8a9ab0';
  const TUN = '#1d150d';
  // КРУГ 118: флаг d2 — дополнительная детализация поверх версии 117
  const GUARD = (d2 = false) =>
    sh(30) +
    // ноги + сапоги
    limb('M44,100 Q43,116 42.5,126', 7, PANTS) + limb('M56,100 Q57,116 57.5,126', 7, PANTS) +
    body2('M40.2,124 Q43,122.6 45.8,124 L46.2,132.4 Q43,134.2 39.8,132.4 Z', BOOT) +
    body2('M40,123.2 Q43,121.6 46,123.2 L45.8,126 Q43,124.6 40.2,126 Z', BOOT_C) +
    strand('M40,132 Q43,133.4 46,132', 'rgba(240,217,160,.22)', .5) +
    body2('M54.2,124 Q57,122.6 59.8,124 L60.2,132.4 Q57,134.2 53.8,132.4 Z', BOOT) +
    body2('M54,123.2 Q57,121.6 60,123.2 L59.8,126 Q57,124.6 54.2,126 Z', BOOT_C) +
    strand('M54,132 Q57,133.4 60,132', 'rgba(240,217,160,.22)', .5) +
    // шея + торс: тёмная рубаха под табардой
    body2('M47,46.6 L46.8,53 Q50,55.2 53.2,53 L53,46.6 Q50,49 47,46.6 Z', SKIN_D) +
    body2('M36,56 Q39,52.4 44,51.6 Q47,51 50,51 Q53,51 56,51.6 Q61,52.4 64,56 Q65.6,63 65.2,70 Q66,79 64.6,88 L35.4,88 Q34,79 34.8,70 Q34.4,63 36,56 Z', TUN) +
    body2('M36,56 Q34.4,63 34.8,70 Q34,79 35.4,88 L39.6,88 Q38,79 38.4,70 Q38,62 39.6,54 Q37.4,54.6 36,56 Z', 'rgba(10,8,5,.30)') +
    body2('M64,56 Q65.6,63 65.2,70 Q66,79 64.6,88 L60.6,88 Q62,79 61.6,70 Q62,62 60.4,54 Q62.6,54.6 64,56 Z', 'rgba(240,217,160,.08)') +
    // табарда: пластины + подол + знак-крест ФИГУРОЙ
    body2('M42,57 L58,57 L60,92 Q50,98.4 40,92 Z', TB) +
    body2('M42,57 L46,57 L45,95.6 Q42.2,94.4 40,92 Z', TB_D) +
    body2('M58,57 L55.6,57 L56.4,95.4 Q58.6,94.4 60,92 Z', 'rgba(240,217,160,.08)') +
    body2('M40.6,88.6 Q50,93.4 59.4,88.6 L60,92 Q50,98.4 40,92 Z', TB_D) +
    body2('M48.8,63 L51.2,63 L51.4,81 L48.6,81 Z', EMB) +
    body2('M43.6,70 L56.4,70 L56.4,72.6 L43.6,72.6 Z', EMB) +
    body2('M48.8,63 L50,63 L50,81 L48.6,81 Z', 'rgba(20,26,34,.35)') +
    body2('M42,57 L44.6,57 L44.2,61 L41.8,60.4 Z', TB_D) +
    body2('M55.4,57 L58,57 L58.2,60.4 L55.8,61 Z', TB_D) +
    rim('M59.6,70 Q60.4,80 59.6,90', .4) + rimC('M40.4,70 Q39.6,80 40.4,90', .3) +
    // голова: лицо под шлемом + СЕДИНА-подбородок + щель шлема с глазами
    body2('M43.6,38.6 Q44,44 46,47.4 Q50,50.6 54,47.4 Q56,44 56.4,38.6 Q50,41.8 43.6,38.6 Z', SKIN) +
    body2('M44.4,42 Q44.8,45.6 46.4,48 Q45,45.4 44.9,42.4 Z', 'rgba(90,84,74,.35)') +
    body2('M55.6,42 Q55.2,45.6 53.6,48 Q55,45.4 55.1,42.4 Z', 'rgba(90,84,74,.35)') +
    strand('M48.2,45.8 Q50,46.4 51.8,45.8', 'rgba(60,40,30,.5)', .5) +
    body2('M47.6,47.6 Q50,49.4 52.4,47.6 Q50,50.6 47.6,47.6 Z', 'rgba(120,92,68,.22)') +
    // шлем: купол + бровная лента со щелью + заклёпки + теммяк
    body2('M40.6,36.4 Q40.2,24.6 50,23.4 Q59.8,24.6 59.4,36.4 L58.6,39.6 Q50,35.8 41.4,39.6 Z', '#241a10') +
    body2('M40.6,30 Q42,25.6 50,24.6 Q58,25.6 59.4,30 Q56,27.4 50,27 Q44,27.4 40.6,30 Z', '#2e2315') +
    body2('M41.2,35.6 L58.8,35.6 L58.4,39.2 L41.6,39.2 Z', '#33261a') +
    '<rect x="43.2" y="36.4" width="13.6" height="2.2" rx="1" fill="#0a0704"/>' +
    eyeC(46.6, 37.5, '#ffd88a', .78) + eyeC(53.4, 37.5, '#ffd88a', .78) +
    '<circle cx="42.4" cy="37.4" r=".55" fill="' + BUCK + '"/><circle cx="57.6" cy="37.4" r=".55" fill="' + BUCK + '"/>' +
    body2('M49.3,39.2 L50.7,39.2 L50.5,43.6 L49.5,43.6 Z', '#241a10') +
    strand('M49.9,39.6 L49.9,43.2', 'rgba(240,217,160,.14)', .35) +
    rim('M57,26.4 Q59.2,29.4 59.2,34', .4) + rimC('M43,26.4 Q40.8,29.4 40.8,34', .3) +
    // левая рука опущена (контракт dd-arm-l)
    '<g class="dd-arm-l" style="transform-origin:38px 60px;animation-duration:16.3s;animation-delay:-2.7s">' +
    body2('M34.8,56.4 Q37,55 39.2,56.4 Q39,59.2 37,60.4 Q35,59.2 34.8,56.4 Z', TUN) +
    limb('M37,58 Q32.6,63 30.6,68.4', 5.8, TUN) +
    body2('M28.8,66.8 Q31,66 32.6,67.6 Q32.4,69.8 30.4,70.6 Q28.6,69.6 28.2,68.2 Z', '#17110b') +
    limb('M30.2,69 Q29.8,73 29.6,76.4', 4.8, SKIN) +
    body2('M27.8,75.6 Q29.8,75 31.2,76.4 Q31.8,78.6 30.4,80.2 Q28.4,80.8 27,79.4 Q26.6,77 27.8,75.6 Z', SKIN) +
    strand('M28,77 Q29,77.2 30.2,77.8', SKIN, 1) +
    rimC('M35.4,59 Q31.8,63 30,67.6', .3) +
    '</g>' +
    // правая рука: КОПЬЁ (контракт dd-arm-r): древко + сталь + темляк-обмотка
    '<g class="dd-arm-r" style="transform-origin:62px 60px;animation-duration:18.4s;animation-delay:-6.6s">' +
    body2('M59.8,56.4 Q62,55 64.2,56.4 Q64,59.2 62,60.4 Q60,59.2 59.8,56.4 Z', TUN) +
    limb('M62,58 Q65.6,57.4 68.4,56.8', 5.8, TUN) +
    limb('M72.5,13 L72.5,127', 2.8, WOODH) +
    strand('M71.8,20 L71.8,120', 'rgba(240,217,160,.12)', .4) +
    strand('M73.2,24 L73.2,116', 'rgba(10,8,5,.30)', .4) +
    body2('M72.5,3 L75.6,11 L72.5,14.2 L69.4,11 Z', MET) +
    body2('M72.5,3 L74.2,10.4 L72.5,12.6 Z', MET_L) +
    body2('M70.9,60 L74.1,60 L74.1,66 L70.9,66 Z', LEATH_D) +
    strand('M71,61.6 L74,61.6', 'rgba(240,217,160,.14)', .4) +
    strand('M71,64 L74,64', 'rgba(240,217,160,.14)', .4) +
    body2('M71,126.4 L74,126.4 L73.8,130 L71.2,130 Z', MET_D) +
    // кулак на древке: древко ПОЗАДИ кулака, пальцы поверх
    body2('M67.6,53.4 Q70,52.6 71.6,54.2 Q72.4,56.8 71,58.6 Q68.6,59.4 67,57.8 Q66.4,55.2 67.6,53.4 Z', SKIN) +
    strand('M68,55 Q69.2,55.2 70.4,55.8', SKIN, 1.1) +
    strand('M67.9,56.5 Q69.1,56.7 70.3,57.3', SKIN, 1.05) +
    strand('M71.2,54.4 Q70,53.4 68.6,53.8', SKIN, 1.15) +
    strand('M68.2,55.6 Q69.2,55.9 70.2,56.4', 'rgba(90,66,48,.4)', .45) +
    rim('M63.4,57 Q66.4,56.6 68.6,56.2', .4) +
    '</g>' +
    // КРУГ 118 (статика): перевязь через плечо, пояс с пряжкой, подсумок,
    // подбородочный ремень шлема, заклёпки купола, мешки под глаза,
    // потёртости щёк, ремни-пряжки сапог
    (d2 ? body2('M41.4,56.6 L44,55.8 Q51,65 58.6,73.6 L57,75.4 Q49.2,66.6 41.4,56.6 Z', LEATH_D) +
      '<circle cx="57.6" cy="74.6" r=".5" fill="' + BUCK + '"/>' +
      body2('M36.4,84 Q50,88 63.6,84 L64,88 Q50,92 36,88 Z', LEATH) +
      '<rect x="48.4" y="85.6" width="3.2" height="3.4" rx=".5" fill="' + BUCK + '"/><rect x="49.2" y="86.3" width="1.6" height="2" fill="#4a3626"/>' +
      body2('M58.4,88.6 L64,88.6 L63.6,96 Q61,97.4 58.6,96 Z', LEATH) +
      body2('M58.2,88 L64.2,88 L64,90.6 L58.4,90.6 Z', LEATH_D) +
      body2('M41.6,39.4 Q43,44 44.6,46.4 L43.6,47.2 Q41.8,44.4 40.8,40 Z', '#33261a') +
      body2('M58.4,39.4 Q57,44 55.4,46.4 L56.4,47.2 Q58.2,44.4 59.2,40 Z', '#33261a') +
      '<circle cx="43.5" cy="32.6" r=".4" fill="' + BUCK + '"/><circle cx="46.5" cy="31.4" r=".4" fill="' + BUCK + '"/><circle cx="50" cy="31" r=".4" fill="' + BUCK + '"/><circle cx="53.5" cy="31.4" r=".4" fill="' + BUCK + '"/><circle cx="56.5" cy="32.6" r=".4" fill="' + BUCK + '"/>' +
      body2('M45.8,39.6 Q47.2,40.4 48.6,39.8 Q47.2,41 45.8,40.2 Z', 'rgba(120,92,68,.2)') +
      body2('M54.2,39.8 Q52.8,40.4 51.4,39.8 Q52.8,41 54.2,40.2 Z', 'rgba(120,92,68,.2)') +
      body2('M44.6,41 Q45.2,43.4 46.6,45 Q45,44 44.2,41.8 Z', 'rgba(120,92,68,.18)') +
      body2('M55.4,41 Q54.8,43.4 53.4,45 Q55,44 55.8,41.8 Z', 'rgba(120,92,68,.18)') +
      strand('M40.2,127.6 Q43,128.8 45.8,127.6', 'rgba(240,217,160,.18)', .45) +
      '<circle cx="43" cy="128.2" r=".4" fill="' + BUCK + '"/>' +
      strand('M54.2,127.6 Q57,128.8 59.8,127.6', 'rgba(240,217,160,.18)', .45) +
      '<circle cx="57" cy="128.2" r=".4" fill="' + BUCK + '"/>' : '');

  // ══════════════ МАРТА — ТРАВНИЦА (ключ 'herbalist') ══════════════
  const COAT = '#242c1a', COAT_D = '#1a2012', COAT_L = '#33402a';
  const SCARF = '#2c3420', SCARF_D = '#20281a';
  const HERB = '#4a6a28', HERB_L = '#6a8a38';
  // КРУГ 118: флаг d2 — дополнительная детализация поверх версии 117
  const MARTA = (d2 = false) =>
    sh(28) +
    // сапоги из-под подолов
    body2('M43.4,120 Q46,118.8 48.6,120 L49,131 Q46,132.8 43,131 Z', BOOT) +
    strand('M43.2,130.6 Q46,132 48.8,130.6', 'rgba(240,217,160,.22)', .5) +
    body2('M51.4,120 Q54,118.8 56.6,120 L57,131 Q54,132.8 51,131 Z', BOOT) +
    strand('M51.2,130.6 Q54,132 56.8,130.6', 'rgba(240,217,160,.22)', .5) +
    // сюртук: длинный, три тона + передний шов-пластина + подол-полоса
    body2('M36,56 Q40,51.4 45,50.6 Q47.6,50 50,50 Q52.4,50 55,50.6 Q60,51.4 64,56 Q66,64 66.6,74 Q67.6,92 66.4,110 Q67,118 64.8,122 Q50,127 35.2,122 Q33,118 33.6,110 Q32.4,92 33.4,74 Q34,64 36,56 Z', COAT) +
    body2('M36,56 Q34,64 33.4,74 Q32.4,92 33.6,110 Q33,118 35.2,122 L39.4,122.6 Q37.4,116 38,104 Q37.2,88 37.8,74 Q38,64 39.6,54.4 Q37.4,54.8 36,56 Z', 'rgba(10,14,6,.30)') +
    body2('M64,56 Q66,64 66.6,74 Q67.6,92 66.4,110 Q67,118 64.8,122 L60.8,122.6 Q62.6,116 62,104 Q62.8,88 62.2,74 Q62,64 60.4,54.4 Q62.6,54.8 64,56 Z', 'rgba(240,217,160,.09)') +
    body2('M49.4,58 L50.6,58 L50.8,120 L49.2,120 Z', COAT_D) +
    body2('M35.4,116.4 Q50,121.4 64.6,116.4 L64.8,122 Q50,127 35.2,122 Z', COAT_D) +
    body2('M40,80 Q42.4,84 42,88 L40.2,87.6 Q40.4,84 38.4,81.4 Z', 'rgba(10,14,6,.26)') +
    body2('M58.6,84 Q60.6,87.6 60.2,91.4 L58.6,91 Q58.8,87.6 57.2,85 Z', 'rgba(10,14,6,.22)') +
    // ворот-стойка
    body2('M46.4,50.6 Q48.4,53 50.2,54 L47.8,55.8 Q45.8,53.8 44.8,51.6 Z', COAT_D) +
    body2('M53.6,50.6 Q51.6,53 49.8,54 L52.2,55.8 Q54.2,53.8 55.2,51.6 Z', COAT_L) +
    rim('M66.6,74 Q67.6,92 66.4,110', .4) + rimC('M33.4,74 Q32.4,92 33.6,110', .3) +
    // шея + лицо канон 55 (женское, спокойное)
    body2('M47.4,47 L47.2,53.4 Q50,55.4 52.8,53.4 L52.6,47 Q50,49.4 47.4,47 Z', SKIN_D) +
    body2('M43.3,38.4 Q41.7,38 41.5,39.8 Q41.7,41.6 43.3,41.2 Z', SKIN) +
    body2('M56.7,38.4 Q58.3,38 58.5,39.8 Q58.3,41.6 56.7,41.2 Z', SKIN) +
    body2('M50,29 Q44.4,29.6 43.2,35 Q42.6,40 43.8,44.6 Q45.2,49 50,50.8 Q54.8,49 56.2,44.6 Q57.4,40 56.8,35 Q55.6,29.6 50,29 Z', SKIN) +
    body2('M43.4,35.4 Q43,40 44.2,44.4 Q45.4,48.2 48,50.2 Q45.6,47.6 44.6,44 Q43.8,39.6 44.2,35 Z', 'rgba(120,92,68,.22)') +
    body2('M44,39.4 Q44.6,42.4 46.4,44.4 Q44.8,42.8 44.2,40 Z', 'rgba(226,178,120,.13)') +
    body2('M56,39.4 Q55.4,42.4 53.6,44.4 Q55.2,42.8 55.8,40 Z', 'rgba(240,217,160,.10)') +
    // платок: шапка-обмотка + боковые пластины + хвост за плечо
    body2('M40.4,40 Q38.6,28 44,25 Q50,22.6 56,25 Q61.4,28 59.6,40 Q58,33.6 55,31.2 Q50,29 45,31.2 Q42,33.6 40.4,40 Z', SCARF) +
    body2('M40.6,36 Q40.2,42 41.8,46.6 L43.6,45.8 Q42.2,41.2 42.6,36.4 Z', SCARF) +
    body2('M59.4,36 Q59.8,42 58.2,46.6 L56.4,45.8 Q57.8,41.2 57.4,36.4 Z', SCARF) +
    body2('M58.4,44 Q62.4,50 61.4,56.4 L59.4,55.8 Q60,50.4 56.8,45.6 Z', SCARF_D) +
    body2('M44.6,26.6 Q50,24.4 55.4,26.6 Q50,25.6 44.6,26.6 Z', 'rgba(240,217,160,.10)') +
    strand('M45,30 Q43.6,32.6 43.2,35.4', 'rgba(150,160,120,.18)', .5) +
    // лицо: брови тонкие, глаза зелёные канон, нос, губы канон 55
    strand('M45.6,35.6 Q47.2,34.9 48.8,35.5', '#3a3226', .55) +
    strand('M51.2,35.5 Q52.8,34.9 54.4,35.6', '#3a3226', .55) +
    eyeC(47.6, 38.2, '#a8d08a') + eyeC(52.4, 38.2, '#a8d08a') +
    body2('M49.4,36.8 Q48.8,39.8 48.6,42.2 Q48.5,43.4 49.2,44 L49.8,43.2 Q49.4,40.6 49.9,37 Z', 'rgba(120,92,68,.28)') +
    body2('M48.8,42.8 Q50,44.2 51.2,42.8 Q50,43.6 48.8,42.8 Z', 'rgba(110,82,62,.36)') +
    strand('M48.6,45.2 Q50,45.8 51.4,45.2', '#6a5a4c', .6) +
    body2('M48.7,45.8 Q50,46.8 51.3,45.8 Q50,46.4 48.7,45.8 Z', '#826b56') +
    body2('M47.9,48.4 Q50,49.8 52.1,48.4 Q50,50.8 47.9,48.4 Z', 'rgba(120,92,68,.2)') +
    rim('M56.4,27.4 Q58.6,29.8 58.8,33.4', .4) + rimC('M43.6,27.4 Q41.4,29.8 41.2,33.4', .3) +
    // левая рука опущена (контракт dd-arm-l)
    '<g class="dd-arm-l" style="transform-origin:38px 62px;animation-duration:17.0s;animation-delay:-8.1s">' +
    body2('M34.8,58.4 Q37,57 39.2,58.4 Q39,61.2 37,62.4 Q35,61.2 34.8,58.4 Z', COAT) +
    limb('M37,60 Q32.6,64.6 30.6,70', 5.6, COAT) +
    body2('M28.8,68.4 Q31,67.6 32.6,69.2 Q32.4,71.4 30.4,72.2 Q28.6,71.2 28.2,69.8 Z', COAT_D) +
    limb('M30.2,70.6 Q29.8,74.6 29.8,77.6', 4.8, SKIN) +
    body2('M28,76.8 Q30,76.2 31.4,77.6 Q32,79.8 30.6,81.4 Q28.6,82 27.2,80.6 Q26.8,78.2 28,76.8 Z', SKIN) +
    strand('M28.2,78.2 Q29.2,78.4 30.4,79', SKIN, 1) +
    (d2 ? strand('M28.8,69 Q30.6,68.4 32,69.6', 'rgba(240,217,160,.14)', .4) : '') +
    rimC('M35.4,61 Q31.8,64.8 30,69.2', .3) +
    '</g>' +
    // правая рука: ПУЧОК ТРАВ (контракт dd-arm-r): стебли + листья-фигуры
    '<g class="dd-arm-r" style="transform-origin:62px 62px;animation-duration:15.6s;animation-delay:-3.9s">' +
    body2('M59.2,58.4 Q61.4,57 63.6,58.4 Q63.4,61.2 61.4,62.4 Q59.4,61.2 59.2,58.4 Z', COAT) +
    limb('M62,60 Q67.4,64 70.6,68.6', 5.6, COAT) +
    body2('M69,67 Q71.2,66.2 72.8,67.8 Q72.6,70 70.6,70.8 Q68.8,69.8 68.4,68.4 Z', COAT_D) +
    limb('M71,69 Q73.2,73 74.4,76.6', 4.8, SKIN) +
    strand('M74.6,76 Q76.4,70.6 77.8,66', HERB, 1.5) +
    strand('M75,77 Q78,72.6 80.2,69', HERB, 1.4) +
    strand('M74.2,76.4 Q74.6,70.4 74.8,65.6', HERB, 1.4) +
    body2('M77.8,66 Q79.4,63 82,63.4 Q81,66.4 78.6,67.6 Z', HERB_L) +
    body2('M80.2,69 Q83,67.4 85,69 Q83.2,71.2 80.8,71.2 Z', HERB_L) +
    body2('M74.8,65.6 Q74.4,62.2 76.4,60.4 Q77.6,63 76.4,65.8 Z', HERB_L) +
    body2('M76.6,71.4 Q78.6,70.4 80.2,71.6 Q78.8,73.2 76.8,73 Z', HERB) +
    body2('M72.6,74.6 L76.6,73.4 L77,75.4 L73,76.6 Z', LEATH_D) +
    body2('M72.8,76 Q75,75.4 76.4,76.6 Q77,78.8 75.6,80.4 Q73.6,81 72.2,79.6 Q71.8,77.2 72.8,76 Z', SKIN) +
    strand('M73,77.4 Q74,77.6 75.2,78.2', SKIN, 1) +
    strand('M75.8,76.8 Q74.6,75.8 73.2,76.2', SKIN, 1.1) +
    rim('M62.6,59 Q67.6,63.4 70.8,68', .4) +
    '</g>' +
    // КРУГ 118 (статика): пояс с пряжкой и двумя мешочками, пуговицы-заклёпки,
    // карман с клапаном, строчка подола, узел платка, корни трав, ягоды,
    // мешки под глаза, ремни-пряжки сапог
    (d2 ? body2('M35.6,84 Q50,87.4 64.4,84 L64.8,88.2 Q50,91.6 35.2,88.2 Z', LEATH_D) +
      '<circle cx="50" cy="87.6" r=".7" fill="' + BUCK + '"/>' +
      body2('M40,88.4 L45.6,88.4 L45.2,95.4 Q42.6,96.6 40.2,95.4 Z', LEATH) +
      body2('M39.8,87.8 L45.8,87.8 L45.6,90.2 L40,90.2 Z', LEATH_D) +
      body2('M54.4,88.4 L60,88.4 L59.8,95.4 Q57.2,96.6 54.6,95.4 Z', LEATH) +
      body2('M54.2,87.8 L60.2,87.8 L60,90.2 L54.4,90.2 Z', LEATH_D) +
      '<circle cx="50" cy="62" r=".55" fill="#1a2012"/><circle cx="50" cy="62" r=".2" fill="rgba(240,217,160,.3)"/>' +
      '<circle cx="50" cy="72" r=".55" fill="#1a2012"/><circle cx="50" cy="72" r=".2" fill="rgba(240,217,160,.3)"/>' +
      '<circle cx="50" cy="92" r=".55" fill="#1a2012"/><circle cx="50" cy="92" r=".2" fill="rgba(240,217,160,.3)"/>' +
      '<circle cx="50" cy="102" r=".55" fill="#1a2012"/><circle cx="50" cy="102" r=".2" fill="rgba(240,217,160,.3)"/>' +
      body2('M55.6,96 L61.6,96 L61.4,99.4 L55.8,99.4 Z', COAT_D) +
      body2('M55.8,99.4 L61.4,99.4 L61.2,104 Q58.4,105.2 56,104 Z', COAT) +
      strand('M36.6,118.6 Q50,123.4 63.4,118.6', 'rgba(240,217,160,.10)', .5) +
      body2('M56.6,44.4 Q58.4,43.6 59.6,44.8 Q59.2,46.6 57.6,47 Q56.4,46 56.2,45 Z', SCARF_D) +
      body2('M73.2,78.4 Q74.4,80.6 74,82.8 Q72.8,81.2 72.4,79 Z', 'rgba(160,140,90,.45)') +
      '<circle cx="79.2" cy="66.4" r=".45" fill="' + HERB_L + '"/><circle cx="81.6" cy="68.4" r=".45" fill="' + HERB_L + '"/><circle cx="76.8" cy="62.8" r=".45" fill="' + HERB_L + '"/>' +
      body2('M46.2,39.6 Q47.6,40.4 49,39.8 Q47.6,41 46.2,40.2 Z', 'rgba(120,92,68,.16)') +
      body2('M53.8,39.6 Q52.4,40.4 51,39.8 Q52.4,41 53.8,40.2 Z', 'rgba(120,92,68,.16)') +
      strand('M43.4,127.4 Q46,128.6 48.6,127.4', 'rgba(240,217,160,.18)', .45) +
      '<circle cx="46" cy="128" r=".4" fill="' + BUCK + '"/>' +
      strand('M51.4,127.4 Q54,128.6 56.6,127.4', 'rgba(240,217,160,.18)', .45) +
      '<circle cx="54" cy="128" r=".4" fill="' + BUCK + '"/>' : '');

  // ══════════════ ТОЛЯ — РЕБЁНОК (ключ 'child') ══════════════
  const TUN2 = '#2c2414', TUN2_D = '#221b0e', TUN2_L = '#3a301c';
  const WOODS = '#3a2c14', WOODS_L = '#4a3a20';
  // КРУГ 118: флаг d2 — дополнительная детализация поверх версии 117
  const CHILD = (d2 = false) =>
    sh(20) +
    // тонкие ножки + маленькие сапожки
    limb('M45.5,102 Q45,114 44.6,124', 5, PANTS) + limb('M54.5,102 Q55,114 55.4,124', 5, PANTS) +
    body2('M42,122 Q44.6,120.8 47.2,122 L47.6,130.6 Q44.6,132.4 41.6,130.6 Z', BOOT) +
    strand('M41.8,130.2 Q44.6,131.6 47.4,130.2', 'rgba(240,217,160,.22)', .5) +
    body2('M52.8,122 Q55.4,120.8 58,122 L58.4,130.6 Q55.4,132.4 52.4,130.6 Z', BOOT) +
    strand('M52.6,130.2 Q55.4,131.6 58.2,130.2', 'rgba(240,217,160,.22)', .5) +
    // рубаха-туника: три тона + пояс + подол
    body2('M40,64 Q44,59.4 48,58.8 Q50,58.4 52,58.8 Q56,59.4 60,64 Q61.6,72 61.2,80 Q62,88 60.6,94 L39.4,94 Q38,88 38.8,80 Q38.4,72 40,64 Z', TUN2) +
    body2('M40,64 Q38.4,72 38.8,80 Q38,88 39.4,94 L43,94 Q41.6,86 42,78 Q41.8,70 43.4,62 Q41.4,62.6 40,64 Z', 'rgba(12,9,4,.28)') +
    body2('M60,64 Q61.6,72 61.2,80 Q62,88 60.6,94 L57.2,94 Q58.4,86 58,78 Q58.2,70 56.6,62 Q58.6,62.6 60,64 Z', 'rgba(240,217,160,.09)') +
    body2('M39.4,84 Q50,86.8 60.6,84 L60.9,87.8 Q50,90.6 39.1,87.8 Z', '#3a2c14') +
    body2('M39.2,92.6 L60.8,92.6 L61.4,96.4 Q50,99 38.6,96.4 Z', TUN2_D) +
    body2('M46.6,58.8 Q48.4,61 50,61.8 L48,63.4 Q46.2,61.6 45.2,59.8 Z', TUN2_D) +
    body2('M53.4,58.8 Q51.6,61 50,61.8 L52,63.4 Q53.8,61.6 54.8,59.8 Z', TUN2_L) +
    rim('M61.2,80 Q62,88 60.6,94', .4) + rimC('M38.8,80 Q38,88 39.4,94', .3) +
    // шея короткая
    body2('M47.6,52.4 L47.4,58.6 Q50,60.6 52.6,58.6 L52.4,52.4 Q50,54.6 47.6,52.4 Z', SKIN_D) +
    // ГОЛОВА БОЛЬШАЯ: овал + уши + лицо ребёнка (глаза крупнее)
    body2('M42.6,38 Q41,37.6 40.8,39.4 Q41,41.2 42.6,40.8 Z', SKIN) +
    body2('M57.4,38 Q59,37.6 59.2,39.4 Q59,41.2 57.4,40.8 Z', SKIN) +
    body2('M50,26 Q43.6,26.6 42.2,33 Q41.6,39 43,44.6 Q44.8,49.8 50,52 Q55.2,49.8 57,44.6 Q58.4,39 57.8,33 Q56.4,26.6 50,26 Z', SKIN) +
    body2('M42.4,33.4 Q42,39 43.4,43.8 Q44.8,47.8 47.4,50.2 Q45,47.6 44,43.8 Q43.2,39 43.4,33.8 Z', 'rgba(120,92,68,.20)') +
    body2('M44,38 Q44.6,41 46.2,43 Q44.8,41.4 44.2,38.6 Z', 'rgba(226,178,120,.14)') +
    body2('M56,38 Q55.4,41 53.8,43 Q55.2,41.4 55.8,38.6 Z', 'rgba(240,217,160,.10)') +
    // глаза КРУПНЫЕ (ребёнок): канон-структура, радужка золотая
    eyeC(47.2, 37.4, '#ffd88a', 1.15) + eyeC(52.8, 37.4, '#ffd88a', 1.15) +
    strand('M45.4,34.6 Q47,34 48.6,34.5', '#4a3a28', .5) +
    strand('M51.4,34.5 Q53,34 54.6,34.6', '#4a3a28', .5) +
    body2('M49.5,38.6 Q49,41 48.9,42.6 Q49.6,43.4 50.4,42.6 Q50.3,41 50,38.6 Z', 'rgba(120,92,68,.26)') +
    // рот ПРИОТКРЫТ (восклицание из реплики «Папа! Это же ОН!»)
    body2('M48,45.4 Q50,48.2 52,45.4 Q50,46.8 48,45.4 Z', 'rgba(56,30,20,.72)') +
    body2('M48.6,46.6 Q50,47.6 51.4,46.6 Q50,47.2 48.6,46.6 Z', 'rgba(146,92,84,.5)') +
    body2('M43.8,40.6 Q44.4,42.8 45.8,44.4 Q44.4,43.4 43.6,41.2 Z', 'rgba(200,120,90,.10)') +
    body2('M56.2,40.6 Q55.6,42.8 54.2,44.4 Q55.6,43.4 56.4,41.2 Z', 'rgba(200,120,90,.10)') +
    // волосы: взъерошенная шапка + пряди-заусенцы
    body2('M41.6,34 Q41,26.4 46,24.2 Q50,22.6 54,24.2 Q59,26.4 58.4,34 Q57,29.8 54,28.4 Q50,27 46,28.4 Q43,29.8 41.6,34 Z', '#1a140c') +
    body2('M45,25 Q46,22.6 48.6,22.2 Q47,23.8 46.4,25.6 Z', '#1a140c') +
    body2('M51.6,23.4 Q53,21.6 55.2,21.8 Q53.6,23 52.8,24.6 Z', '#1a140c') +
    body2('M41.8,32 Q41.2,35 41.8,37.8 L43,37.4 Q42.4,34.8 42.8,32.4 Z', '#1a140c') +
    body2('M58.2,32 Q58.8,35 58.2,37.8 L57,37.4 Q57.6,34.8 57.2,32.4 Z', '#1a140c') +
    strand('M46.4,26.4 Q45.2,28.6 45,31', 'rgba(240,217,160,.14)', .5) +
    rim('M56.2,26.6 Q58.2,29 58.2,32.6', .4) + rimC('M43.8,26.6 Q41.8,29 41.8,32.6', .3) +
    // левая рука опущена (контракт dd-arm-l)
    '<g class="dd-arm-l" style="transform-origin:40px 70px;animation-duration:14.3s;animation-delay:-6.3s">' +
    body2('M37.4,66.6 Q39.4,65.4 41.4,66.6 Q41.2,69 39.4,70 Q37.6,69 37.4,66.6 Z', TUN2) +
    limb('M39.4,68 Q35.6,72 34,76.4', 4.6, TUN2) +
    body2('M32.6,75 Q34.4,74.4 35.8,75.8 Q35.6,77.6 33.8,78.4 Q32.2,77.4 32,76.2 Z', TUN2_D) +
    limb('M33.6,77 Q33.4,79.4 33.4,81', 4.2, SKIN) +
    body2('M31.8,80.4 Q33.6,79.8 34.8,81 Q35.4,83 34.2,84.4 Q32.4,85 31.2,83.8 Q30.8,81.8 31.8,80.4 Z', SKIN) +
    strand('M32,81.6 Q33,81.8 34,82.4', SKIN, .9) +
    rimC('M38,69 Q35,72 33.6,75.6', .3) +
    '</g>' +
    // правая рука: ДЕРЕВЯННЫЙ МЕЧ поднят (контракт dd-arm-r), доска+зерно
    '<g class="dd-arm-r" style="transform-origin:60px 70px;animation-duration:13.0s;animation-delay:-2.1s">' +
    body2('M58.6,66.6 Q60.6,65.4 62.6,66.6 Q62.4,69 60.6,70 Q58.8,69 58.6,66.6 Z', TUN2) +
    limb('M60.6,68 Q64,64.6 66.4,61', 4.6, TUN2) +
    body2('M64.8,59.6 Q66.6,59 67.8,60.2 Q67.6,62 66,62.8 Q64.4,61.8 64.2,60.8 Z', TUN2_D) +
    limb('M66.8,60.4 Q68.2,57.4 69.4,54.6', 4.2, SKIN) +
    body2('M68.6,50.6 L73.4,49.4 L72,17.6 L71,14.6 L70,17.6 Z', WOODS) +
    body2('M68.6,50.6 L70.6,50 L69.6,18 L70,17.6 Z', WOODS_L) +
    strand('M71.4,20 L72.2,46', 'rgba(20,14,6,.35)', .5) +
    strand('M70.6,24 L71,44', 'rgba(240,217,160,.12)', .4) +
    body2('M67.4,50.8 L74.6,48.8 L75,51.4 L67.8,53.4 Z', '#2c2114') +
    body2('M68.4,52.6 Q70.8,51.8 72.4,53.2 Q73,55.4 71.6,57 Q69.4,57.8 68,56.4 Q67.4,54.2 68.4,52.6 Z', SKIN) +
    strand('M68.8,54 Q69.8,54.2 71,54.8', SKIN, 1) +
    strand('M68.7,55.4 Q69.7,55.6 70.9,56.2', SKIN, .95) +
    strand('M72.2,53.4 Q71,52.4 69.6,52.8', SKIN, 1.05) +
    rim('M73,20 L74.2,46', .35) +
    '</g>' +
    // КРУГ 118 (статика): узел пояса с хвостиками, заплата на рукаве, обмотка
    // рукояти + огрувок меча, веснушки, шнуровка сапог, рыжий пробор-заусенец,
    // строчка подола
    (d2 ? body2('M48.6,84.4 Q50,83.4 51.4,84.4 Q51.8,86.6 50,87.4 Q48.2,86.6 48.6,84.4 Z', '#4a3a20') +
      strand('M49,87 Q48.4,89.4 48.8,91', '#4a3a20', .8) +
      strand('M51,87 Q51.6,89.4 51.2,91', '#4a3a20', .8) +
      body2('M56.6,70 L59.8,70 L59.6,74.4 L56.8,74.4 Z', 'rgba(240,217,160,.10)') +
      strand('M56.9,70.4 L59.5,70.4', 'rgba(240,217,160,.16)', .35) +
      body2('M68.8,55.4 L72.4,54.4 L72.8,56.4 L69.2,57.4 Z', '#2c2114') +
      '<circle cx="70.4" cy="57.8" r="1" fill="' + WOODS_L + '"/>' +
      '<circle cx="45.6" cy="41.2" r=".22" fill="rgba(150,100,70,.35)"/><circle cx="46.8" cy="42" r=".22" fill="rgba(150,100,70,.35)"/><circle cx="45" cy="42.4" r=".22" fill="rgba(150,100,70,.35)"/>' +
      '<circle cx="54.4" cy="41.2" r=".22" fill="rgba(150,100,70,.35)"/><circle cx="53.2" cy="42" r=".22" fill="rgba(150,100,70,.35)"/><circle cx="55" cy="42.4" r=".22" fill="rgba(150,100,70,.35)"/>' +
      strand('M42.4,125.2 Q44.6,126.2 46.8,125.2', 'rgba(240,217,160,.25)', .4) +
      strand('M43,124.4 L46.2,126.4', 'rgba(240,217,160,.2)', .35) +
      strand('M52.8,125.2 Q55,126.2 57.2,125.2', 'rgba(240,217,160,.25)', .4) +
      strand('M53.4,124.4 L56.6,126.4', 'rgba(240,217,160,.2)', .35) +
      body2('M49.4,23.2 Q50.6,21.2 52.6,21 Q51,22.4 50.4,24 Z', '#1a140c') +
      strand('M44,26 Q42.6,24.4 42.2,22.8', 'rgba(60,45,28,.6)', .5) +
      strand('M39.6,94.6 Q50,97.2 60.4,94.6', 'rgba(240,217,160,.10)', .45) : '');

  const ART = {
    'smith': () => SMITH(),
    'guard': () => GUARD(),
    'herbalist': () => MARTA(),
    'child': () => CHILD(),
    // КРУГ 118: доп. детализация поверх версии 117 (одобренной «очень хорошо»);
    // ключи 117 НЕ ТРОНУТЫ — версии живут рядом как отдельные ключи
    'smith-v2': () => SMITH(true),
    'guard-v2': () => GUARD(true),
    'herbalist-v2': () => MARTA(true),
    'child-v2': () => CHILD(true)
  };

  return {
    has: k => !!ART[k],
    inner: k => (ART[k] ? ART[k]() : ''),
    keys: Object.keys(ART),
    viewBox: '0 0 100 140'
  };
})();
window.SpritesPatrons = SpritesPatrons;
(function () {
  var CUR4 = ['smith', 'guard', 'herbalist', 'child'];
  var SRC4 = { smith: 'smith', guard: 'guard-v2', herbalist: 'herbalist-v2', child: 'child-v2' };
  var MODS4 = [window.SpritesPatrons].filter(Boolean);
  var NEW4 = {};
  for (var i = 0; i < CUR4.length; i++) {
    var k4 = CUR4[i];
    var s4 = SRC4[k4] || k4;
    for (var j = 0; j < MODS4.length; j++) {
      if (MODS4[j].has(s4)) { NEW4[k4] = MODS4[j].inner(s4); break; }
    }
  }
  var prevHas4 = Sprites.has, prevInner4 = Sprites.inner, prevSvg4 = Sprites.svg;
  Sprites.has = function (k) { return NEW4[k] !== undefined || prevHas4(k); };
  Sprites.inner = function (k) { return NEW4[k] !== undefined ? NEW4[k] : prevInner4(k); };
  Sprites.svg = function (k, cls) {
    if (NEW4[k] !== undefined) {
      return '<svg class="dd-sp ' + (cls || '') + '" viewBox="0 0 100 140" preserveAspectRatio="xMidYMax meet">' + NEW4[k] + '</svg>';
    }
    return prevSvg4(k, cls);
  };
})();

'use strict';

const SpritesKobold = (function () {
  // ── helper-конструкторы (1:1 из js/sprites.js) ──
  const sh = (rx = 22, cx = 50) =>
    `<ellipse cx="${cx}" cy="136.6" rx="${rx}" ry="4.4" fill="url(#ddShadow)"/>`;
  const limb = (d, w = 7, c = '#17110b') =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const body2 = (d, f = '#1d150d') => `<path d="${d}" fill="${f}"/>`;
  const strand = (d, c = '#0f0a06', w = 1.3) =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const rim = (d, o = 0.5) =>
    `<path d="${d}" fill="none" stroke="#9a6a28" stroke-width="1.1" opacity="${o}" stroke-linecap="round"/>`;
  const rimC = (d, o = 0.3) =>
    `<path d="${d}" fill="none" stroke="#5a6a72" stroke-width="1" opacity="${o}" stroke-linecap="round"/>`;
  const blade = d =>
    `<path d="${d}" fill="#2c2317" stroke="#b08d4a" stroke-width="0.9" stroke-linejoin="round"/>`;

  // палитра: чешуя-корпус + тёплый акцент + кость/сталь реквизита
  const SC = '#1a140c', SC_D = '#120d07', SC_L = '#2a2013';
  const WARM = '#4a3418';
  const LOIN = '#241a0e', ROPE = '#33240f';
  const BONE = '#d8cba8', MET = '#8a6a30', GRIP = '#3a2a14';
  const IRIS = '#ffd05a';

  // ── ХВОСТ (dd-tail, пивот в корне новой геометрии): толстый у основания,
  //    сужается к кончику, кольца-сквелы + тёплая кромка ──
  const TAIL = () =>
    '<g class="dd-tail" style="transform-origin:44px 100px;animation-duration:11.4s;animation-delay:-3.3s">' +
    limb('M44,100 Q32,110 22,106 Q12,101 13,92', 5, SC) +
    limb('M22,106 Q15,102 16,95', 3, SC) +
    strand('M36,105 l1,-3.4 M27,107 l0,-3.4 M19,103 l-1,-3.2', '#0e0a06', 1.2) +
    body2('M38,103 Q40,99 43,98 L44,101 Q41,102 39,105 Z', SC_D) +
    body2('M29,107 Q31,103 34,102 L35,105 Q32,106 30,108 Z', SC_D) +
    strand('M42,99 Q32,107 24,104', WARM, 1.4) +
    '</g>';

  // ── НОГИ digitigrade: бедро-колено-голень + широкие ступни с когтями-сквалами ──
  const LEGS = () =>
    limb('M45,100 L42,112 L45,122 L41,131', 5.5, SC) + limb('M56,100 L59,112 L56,122 L60,131', 5.5, SC) +
    body2('M41,112 Q43.4,111.4 45.4,112.6 L45,116 Q42.6,115 40.8,115.4 Z', SC_D) +
    body2('M56.6,112 Q59,111.4 61,112.6 L60.6,115.4 Q58.2,115 56.4,115.4 Z', SC_D) +
    body2('M43.4,122 Q45.6,121.4 47.4,122.4 L47,125.4 Q44.8,124.6 43,125 Z', SC_L) +
    body2('M55,122 Q57.2,121.4 59,122.4 L58.6,125.4 Q56.4,124.6 54.6,125 Z', SC_L) +
    '<path d="M36,131 L45,131 M56,131 L65,131" stroke="#17110b" stroke-width="3.2" stroke-linecap="round"/>' +
    strand('M37.5,131 l-1.6,2.2 M41,131 l-.6,2.4 M44.5,131 l.6,2.4', '#0e0a06', 1.1) +
    strand('M57.5,131 l-1.6,2.2 M61,131 l-.6,2.4 M64.5,131 l.6,2.4', '#0e0a06', 1.1) +
    strand('M37,129.6 Q41,130.6 44.6,129.8', 'rgba(240,217,160,.16)', .45) +
    strand('M57,129.6 Q61,130.6 64.6,129.8', 'rgba(240,217,160,.16)', .45);

  // ── ТОРС горбатый: гребень спинных пластин, чешуя, брюшные бэнды, повязка ──
  const TORSO = () =>
    body2('M40,64 Q46,54 60,60 L63,84 Q60,100 50,103 Q40,101 38,84 Z', SC) +
    // гребень спинных пластин по холке (деталь-фигура силуэта)
    body2('M42.6,66 L45.4,61.6 L46.6,66.6 Z', SC_D) +
    body2('M45.8,61 L48.6,56.8 L49.6,61.8 Z', SC_D) +
    body2('M49,56.6 L51.8,52.8 L52.6,57.6 Z', SC_D) +
    // тональный объём: тень слева, тёплый свет справа (факел)
    body2('M40,66 Q38,78 39,88 Q41,97 46,101 Q41,94 41,85 Q41,75 43,68 Z', 'rgba(10,7,5,.5)') +
    body2('M59,62 Q62,72 62,83 Q61,93 56,100 Q60,92 60,82 Q60,71 57,63 Z', 'rgba(74,52,24,.38)') +
    // брюшные поперечные пластины-бэнды над повязкой
    body2('M43.4,76 Q50,78.4 56.6,76 L56.4,79 Q50,81.2 43.6,79 Z', SC_D) +
    body2('M43.8,81.6 Q50,83.8 56.2,81.6 L56,84.4 Q50,86.4 44,84.4 Z', SC_D) +
    // чешуйные пластины на плече и бедре
    body2('M57,64 Q60,66 61,69 L59,70.4 Q58,67.4 55.8,66 Z', SC_L) +
    body2('M42,84 Q44.6,86 45,89 L43,90 Q42.4,87.2 40.6,85.6 Z', SC_L) +
    // набедренная повязка с лохмотьями + шнур-пояс с витками
    body2('M39,86 L61,86 L59,100 Q50,105 41,100 Z', LOIN) +
    strand('M42,100 l2,-6 M50,103 l0,-6.5 M57,100 l-2,-6', '#191208', 1.6) +
    body2('M39.6,92.6 L60.4,92.6 L60.2,95 L39.8,95 Z', 'rgba(10,7,5,.3)') +
    '<rect x="41" y="84" width="19" height="3.6" rx="1.8" fill="' + ROPE + '"/>' +
    strand('M43,85.8 l1.6,-1.2 M47,85.8 l1.6,-1.2 M51,85.8 l1.6,-1.2 M55,85.8 l1.6,-1.2', 'rgba(240,217,160,.14)', .5) +
    // костяной брелок-зуб на поясе (деталь-оберег кобольда)
    strand('M44.4,87.6 L44.4,90', MET, .6) +
    body2('M43.2,90 Q44.4,89.2 45.6,90 L44.9,93.4 Z', BONE) +
    rim('M63,84 Q60,100 50,103', .4) +
    rimC('M40,64 Q38,78 39,88', .3);

  // ── ГОЛОВА: череп + щучье рыло с ноздрёй, челюсть-пластина и зубы, ушной
  //    плавник с лучами, задний гребень, рожки-лохмотья, ящерный янтарный глаз ──
  const HEAD = () =>
    // шея с чешуйными пластинами
    limb('M53,47 L55,61', 7.5, SC) +
    body2('M50.6,50 Q53.4,49.4 55.8,50.4 L55.4,52.6 Q53,51.6 50.8,52.2 Z', SC_D) +
    body2('M51.4,55 Q54,54.4 56.2,55.4 L55.8,57.4 Q53.6,56.6 51.6,57 Z', SC_D) +
    // череп + рыло
    body2('M44,44 Q41,30 53,27 Q64,25 67,32 L67,40 Q59,47 49,49 Q44,48 44,44 Z', SC) +
    body2('M62,33 L77,31 L76,41 L61,43 Z', SC) +
    body2('M62,33 L77,31 L76.6,34 L62,36 Z', SC_L) +
    '<ellipse cx="74" cy="34.6" rx=".8" ry=".6" fill="#0a0705"/>' +
    // нижняя челюсть-пластина + линия рта + зубы
    body2('M61,41 L75,39 L74,43.4 L61,45 Z', SC_D) +
    strand('M62,40 Q69,41 75,38', '#0a0704', 1.2) +
    strand('M65,40 l1,2.6 M69,39.6 l1,2.6 M73,38.6 l1,2.4', BONE, 1) +
    // скуловая чешуя + надбровье
    body2('M56,40 Q59,41.6 62,41 L61.4,43.4 Q58.4,43.8 55.8,42.4 Z', SC_D) +
    body2('M47,36 Q48.6,40 48,44 Q47,40 46.2,36.6 Z', SC_D) +
    body2('M52,31 Q58,29 63,32 L63,34.2 Q58,31.4 52,33.2 Z', SC_D) +
    // ГЛАЗ ЯЩЕРНЫЙ: янтарь #ffd05a, щелевидный зрачок, блик, векторные ореолы
    '<circle cx="58" cy="35" r="2.7" fill="rgba(255,208,90,.12)"/>' +
    '<circle cx="58" cy="35" r="1.9" fill="rgba(255,208,90,.2)"/>' +
    '<circle cx="58" cy="35" r="1.3" fill="' + IRIS + '"/>' +
    '<ellipse cx="58" cy="35" rx=".35" ry="1" fill="#17110b"/>' +
    '<circle cx="57.5" cy="34.4" r=".3" fill="rgba(255,244,224,.9)"/>' +
    // ушной плавник: перепонка + лучи + тень
    '<path d="M45,36 L34,27 L43,42 Z" fill="' + SC + '"/>' +
    '<path d="M45,36 L38,30 L43,40 Z" fill="rgba(10,7,5,.4)"/>' +
    strand('M44,36 L36.5,29.5 M44,37.6 L38.6,33 M44,39.2 L40.6,36.4', SC_D, .5) +
    // задний гребень-плавник
    '<path d="M64,29 L72,20 L66,33 Z" fill="' + SC + '"/>' +
    strand('M65,29 L70.4,22.6', SC_D, .5) +
    // рожки-лохмотья с обмоткой
    '<path d="M49,28 Q46,19 51,15 M58,26 Q61,17 66,17" stroke="#241a10" stroke-width="2.4" fill="none"/>' +
    strand('M47.6,22.6 l2.2,-1 M48.6,25.4 l2.2,-1 M60.6,21 l2,1 M62.4,23.6 l2,1', 'rgba(240,217,160,.12)', .5) +
    // тёплый rim черепа/рыла + холодная кромка затылка
    rim('M64,27 Q67,30 67,34', .4) +
    rim('M67,32 L77,31', .35) +
    rimC('M44,44 Q41,36 44,30', .3);

  // ── РУКИ: контракты дословно по длительностям; кинжал с обмоткой/гардой/
  //    огруковком и бликом; когти с костяшками-пластинами ──
  const ARMS = () =>
    '<g class="dd-arm-r" style="transform-origin:60px 66px;animation-duration:12.9s;animation-delay:-1.8s">' +
    limb('M60,66 L70,61', 5, SC) +
    body2('M64,62.4 Q66.4,61.4 68.4,62.2 L68,64.6 Q66,63.8 64.2,64.4 Z', SC_D) +
    strand('M68,59 L73,62', GRIP, 3) +
    strand('M69,59.6 l1.4,1.8 M70.6,58.8 l1.4,1.8', 'rgba(240,217,160,.16)', .5) +
    '<circle cx="67.4" cy="60.4" r="1.6" fill="' + MET + '"/>' +
    strand('M71.5,57 L75.5,63', MET, 1.8) +
    blade('M73,60 L84,50 L87,43 L81,47 L75,55 Z') +
    strand('M76,57 L85,46', '#d8b45a', .7) +
    rim('M60,64 Q66,60.6 69.6,59.4', .4) +
    '</g>' +
    '<g class="dd-arm-l" style="transform-origin:40px 66px;animation-duration:15.0s;animation-delay:-5.7s">' +
    limb('M40,66 L32,72', 5, SC) +
    body2('M36,66.6 Q38.2,65.8 40,66.6 L39.6,68.8 Q37.8,68.2 36.2,68.6 Z', SC_D) +
    body2('M31.4,70.6 Q33,70 34.2,71.2 Q34,73 32.4,73.6 Q31,72.8 30.8,71.8 Z', SC_D) +
    strand('M30,72 l-3,2 M31,74 l-2,3 M32,75 l-1,3.4', '#3a2a1a', 1.4) +
    strand('M30.6,72.6 l-1.6,1 M31.6,74.6 l-1.2,1.4', BONE, .5) +
    rimC('M39.4,64.6 Q34.6,68.4 31.6,71.4', .3) +
    '</g>';

  // ══════════ КРУГ 120: КОБОЛЬД С НУЛЯ ПО ЛОРУ (V2) ══════════
  // Силуэт-идентичность лора: ЮБКА-ПЛАСТИНЫ за головой (frill), ЛОПАТА хвоста,
  // спинные шипы, крупная голова с щучьим рылом и торчащими НИЖНИМИ зубами,
  // маленькие рога (1977 MM), digitigrade-ноги, Оружие d20: кинжал + ПРАЩА.
  // Палитра-идентичность родная: корпус #1a140c, янтарь #ffd05a; лор-ржавчина
  // (#5a3a20/#3a2412) — акцент юбки/мембраны.
  const FR = '#5a3a20', FR_D = '#3a2412', RUST = '#6a4426';
  const LEATH = '#4a3626';

  const FRILL = () =>
    // мембрана: зазубренное кольцо (кончики и впадины поочерёдно) + внутренняя
    // кромка, скрытая за шеей
    body2('M46.2,62.2 L45,66.7 L39.6,64.7 L42.2,69.7 L37.1,71.2 L41.6,73.7 L38.4,77.8 L43.5,77.2 L43.7,82.1 L47.2,79 L49.7,81.3 L53,79.5 L53,62.5 Z', FR_D) +
    // шипы-пластины (деталь = ФИГУРА): каждый шип — свой треугольник в более
    // светлом тоне
    body2('M50,63 L46.2,62.2 L45,66.7 Z', FR) +
    body2('M45,66.7 L39.6,64.7 L42.2,69.7 Z', FR) +
    body2('M42.2,69.7 L37.1,71.2 L41.6,73.7 Z', FR) +
    body2('M41.6,73.7 L38.4,77.8 L43.5,77.2 Z', FR) +
    body2('M43.5,77.2 L43.7,82.1 L47.2,79 Z', FR) +
    // лучи от-за шеи вдоль шипов
    strand('M46,70 L39.6,64.7 M46.5,71.5 L37.1,71.2 M46.5,74 L38.4,77.8 M47.5,77 L43.7,82.1', 'rgba(10,7,5,.4)', .6) +
    // тёплый rim по правым кромкам (факел) + холодная кромка левых кончиков
    rim('M46.2,62.2 L45,66.7 M39.6,64.7 L42.2,69.7 M42.2,69.7 L41.6,73.7 M41.6,73.7 L43.5,77.2 M43.5,77.2 L47.2,79', .35) +
    rimC('M45,66.7 L39.6,64.7 M42.2,69.7 L37.1,71.2 M41.6,73.7 L38.4,77.8 M43.5,77.2 L43.7,82.1', .3);

  const TAIL2 = () =>
    '<g class="dd-tail" style="transform-origin:44px 106px;animation-duration:11.4s;animation-delay:-3.3s">' +
    limb('M44,106 Q34,114 26,110 Q18,106 17,99', 4.5, SC) +
    limb('M17,99 Q16.4,94.6 17.2,91.4', 2.8, SC) +
    limb('M17.2,91.4 Q17.8,88.6 18.6,86.6', 1.5, SC) +
    strand('M36,109 l1,-3 M28,110 l0,-3', '#0e0a06', 1.1) +
    body2('M24,108 Q26,104 29,103.4 L29.6,106 Q27,106.6 25.4,109.4 Z', SC_D) +
    strand('M40,105 Q32,111 26,108', WARM, 1.3) +
    '</g>';

  // ноги digitigrade: короткие, плотные бёдра + широкие ступни-когти
  const LEGS2 = () =>
    limb('M45,108 L42,118 L45,126 L41,134', 6, SC) + limb('M55,108 L58,118 L55,126 L59,134', 6, SC) +
    body2('M41.6,110 Q44.4,109.2 46.8,110.4 L46.4,115 Q43.6,114 41.4,114.6 Z', SC_D) +
    body2('M53.4,110 Q56.2,109.2 58.6,110.4 L58.2,114.6 Q55.4,114 53.2,114.6 Z', SC_D) +
    '<path d="M35,134 L45,134 M55,134 L65,134" stroke="#17110b" stroke-width="3.4" stroke-linecap="round"/>' +
    strand('M36.5,134 l-1.6,2.2 M40.5,134 l-.6,2.4 M44,134 l.6,2.4', '#0e0a06', 1.1) +
    strand('M56.5,134 l-1.6,2.2 M60.5,134 l-.6,2.4 M64,134 l.6,2.4', '#0e0a06', 1.1) +
    strand('M36,132.4 Q40.5,133.4 44.6,132.6', 'rgba(240,217,160,.16)', .45) +
    strand('M56,132.4 Q60.5,133.4 64.6,132.6', 'rgba(240,217,160,.16)', .45);

  // торс: горбачок, брюшные scutes-бэнды, спинные шипы, лохмотья-повязка,
  // шрапнель-наплечник (обрезок металла) + ремень через грудь
  const TORSO2 = () =>
    body2('M44,76 Q42,72 50,72 L58,76 Q62,84 61,94 Q60,104 56,110 Q50,113 44,110 Q38,104 38,94 Q38,84 44,76 Z', SC) +
    body2('M44,76 L42,69 L46.6,74.4 Z', SC_D) +
    body2('M41.4,82 L38.8,76.4 L43.4,80.4 Z', SC_D) +
    body2('M39.8,90 L37.2,84.6 L41.8,88.4 Z', SC_D) +
    body2('M40.4,98 L38,93 L42.4,96.6 Z', SC_D) +
    body2('M44,78 Q42,86 42.4,94 Q43,102 46,108 Q42.6,102 42.2,94 Q42,86 43.4,79 Z', 'rgba(10,7,5,.45)') +
    body2('M57,78 Q60,86 59.6,94 Q59,102 55,108 Q58.4,102 58.8,94 Q59,86 57.6,79 Z', 'rgba(74,52,24,.35)') +
    body2('M42.6,88 Q50,90.4 57.4,88 L57.2,91 Q50,93.2 42.8,91 Z', SC_D) +
    body2('M42.8,94 Q50,96.2 57.2,94 L57,97 Q50,99 43,97 Z', SC_D) +
    body2('M43.2,100 Q50,102 56.8,100 L56.6,102.6 Q50,104.4 43.4,102.6 Z', SC_D) +
    body2('M55,74 Q59.6,72.8 63,75 L62,79.4 Q58.6,77.4 55.2,78.4 Z', '#6e695e') +
    strand('M56.4,75.6 L61.6,76.4', 'rgba(240,217,160,.2)', .4) +
    '<circle cx="57.4" cy="76.6" r=".5" fill="#a8a294"/><circle cx="61" cy="77.2" r=".5" fill="#a8a294"/>' +
    strand('M57,77 Q51,83 45,85', LEATH, 1) +
    body2('M40,102 L60,102 L58,114 Q50,118 42,114 Z', LOIN) +
    strand('M43,114 l1.6,-5.4 M50,116.4 l0,-5.8 M57,114 l-1.6,-5.4', '#191208', 1.5) +
    '<rect x="41" y="100" width="18" height="3.4" rx="1.7" fill="' + ROPE + '"/>' +
    strand('M43,101.6 l1.5,-1.1 M47,101.6 l1.5,-1.1 M51,101.6 l1.5,-1.1 M55,101.6 l1.5,-1.1', 'rgba(240,217,160,.14)', .5) +
    rim('M61,94 Q60,104 56,110', .45) +
    rimC('M44,76 Q38,84 38,94', .3);

  // голова: крупная, щучье рыло, НИЖНИЕ зубы впереди верхней челюсти, рога,
  // ящерный глаз-ореол, скуловые scutes
  const HEAD2 = () =>
    limb('M50,70 L51,78', 7, SC) +
    body2('M48.6,72 Q51.4,71.4 53.8,72.4 L53.4,74.6 Q51,73.6 48.8,74.2 Z', SC_D) +
    body2('M44,64 Q42,52 54,50 Q64,49 66,56 L66,62 Q60,70 50,72 Q44,71 44,64 Z', SC) +
    body2('M60,58 L76,57 L75,66 L60,68 Z', SC) +
    body2('M60,58 L76,57 L75.6,60 L60,61 Z', SC_L) +
    body2('M59,66 L74,65 L73,70 L59,72 Z', SC_D) +
    body2('M71.6,64.4 l1.4,-2.8 l1,3 Z', BONE) +
    body2('M67.6,65 l1.2,-2.6 l1,2.8 Z', BONE) +
    strand('M60,66.4 Q67,67 74,65.6', '#0a0704', 1.1) +
    '<ellipse cx="73" cy="60" rx=".7" ry=".55" fill="#0a0705"/>' +
    body2('M52,56 Q57,54 62,56 L62,58.2 Q57,56.4 52,58.2 Z', SC_D) +
    body2('M50,52 L48.4,47.4 L52,50.6 Z', SC_D) +
    body2('M58.4,50.4 L59,45.8 L61.4,49.4 Z', SC_D) +
    body2('M50.6,63 Q52,66 51.4,69 Q50.4,66 50,63.6 Z', SC_D) +
    '<circle cx="57" cy="60" r="3.4" fill="rgba(255,208,90,.12)"/>' +
    '<circle cx="57" cy="60" r="2.4" fill="rgba(255,208,90,.2)"/>' +
    '<circle cx="57" cy="60" r="1.9" fill="' + IRIS + '"/>' +
    '<ellipse cx="57" cy="60" rx=".5" ry="1.5" fill="#17110b"/>' +
    '<circle cx="56.3" cy="59.2" r=".4" fill="rgba(255,244,224,.9)"/>' +
    rim('M64,51 Q66,54 66,58', .4) +
    rim('M66,56 L76,57', .35);

  // руки: кинжал справа (контракт 12.9s/-1.8s), ПРАЩА слева (15.0s/-5.7s):
  // сумка-праща в кулаке + два шнурка
  const ARMS2 = () =>
    '<g class="dd-arm-r" style="transform-origin:58px 80px;animation-duration:12.9s;animation-delay:-1.8s">' +
    body2('M55.6,76.6 Q58,75.6 60.2,76.8 L59.8,79.4 Q57.6,78.4 55.6,79 Z', SC_D) +
    limb('M58,80 L66,86', 5, SC) +
    limb('M66,86 L70,91.5', 4.6, SC) +
    body2('M67.6,88.6 Q69.8,87.8 71.4,89 Q71.2,91.2 69.4,91.8 Q67.8,91 67.4,89.8 Z', SC_D) +
    body2('M69.6,90.6 Q71.6,90 72.8,91.2 Q72.6,93.2 71,93.8 Q69.6,93 69.2,91.8 Z', SC) +
    strand('M71,90 L74.6,86.6', GRIP, 2.6) +
    '<circle cx="70.6" cy="90.6" r="1.3" fill="' + MET + '"/>' +
    strand('M73,88.6 L76.4,91', MET, 1.6) +
    blade('M74.4,88.4 L83,80.6 L86,74.6 L80.6,78.6 L75.6,84.6 Z') +
    strand('M76.6,86 L84,77.6', '#d8b45a', .6) +
    rim('M58.6,78.4 Q64,82.6 67.4,86.6', .4) +
    '</g>' +
    '<g class="dd-arm-l" style="transform-origin:42px 80px;animation-duration:15.0s;animation-delay:-5.7s">' +
    body2('M39.8,76.6 Q42.2,75.6 44.4,76.8 L44,79.4 Q41.8,78.4 39.8,79 Z', SC_D) +
    limb('M42,80 L36.4,86', 5, SC) +
    limb('M36.4,86 L34.4,91.5', 4.6, SC) +
    body2('M32.4,90.6 Q34.4,89.8 35.8,91 Q35.6,93.2 34,93.8 Q32.4,93 32,91.8 Z', SC) +
    strand('M33.4,93.4 l-1.6,2.4 M34.6,93.8 l-.4,2.6 M35.6,93.4 l1,2.4', '#3a2a1a', 1.3) +
    body2('M30.6,94.6 Q33.6,93.4 36.6,94.6 L36,99.4 Q33.6,100.8 31.2,99.4 Z', LEATH) +
    body2('M30.4,94 L36.8,94 L36.6,96.4 L30.6,96.4 Z', '#3a2c1e') +
    strand('M31.4,96.4 Q30.4,99.6 31,102', LEATH, .8) +
    strand('M35.6,96.4 Q36.6,99.6 36,102', LEATH, .8) +
    '<circle cx="33.5" cy="98.6" r=".9" fill="#6e695e"/>' +
    rimC('M41.4,78.4 Q36.6,82.6 34.6,86.6', .3) +
    '</g>';

  const KOBOLD_V2 = () => sh(24) + TAIL2() + LEGS2() + TORSO2() + FRILL() + HEAD2() + ARMS2();
  const KOBOLD_119 = () => sh(22) + TAIL() + LEGS() + TORSO() + HEAD() + ARMS();

  const ART = {
    // круг 120: кобольд С НУЛЯ по лору — основной ключ интеграции
    'kobold': () => KOBOLD_V2(),
    'kobold-119': () => KOBOLD_119()
  };

  return {
    has: k => !!ART[k],
    inner: k => (ART[k] ? ART[k]() : ''),
    keys: Object.keys(ART),
    viewBox: '0 0 100 140'
  };
})();
window.SpritesKobold = SpritesKobold;
(function () {
  var CUR5 = ['kobold'];
  var MODS5 = [window.SpritesKobold].filter(Boolean);
  var NEW5 = {};
  for (var i = 0; i < CUR5.length; i++) {
    var k5 = CUR5[i];
    for (var j = 0; j < MODS5.length; j++) {
      if (MODS5[j].has(k5)) { NEW5[k5] = MODS5[j].inner(k5); break; }
    }
  }
  var prevHas5 = Sprites.has, prevInner5 = Sprites.inner, prevSvg5 = Sprites.svg;
  Sprites.has = function (k) { return NEW5[k] !== undefined || prevHas5(k); };
  Sprites.inner = function (k) { return NEW5[k] !== undefined ? NEW5[k] : prevInner5(k); };
  Sprites.svg = function (k, cls) {
    if (NEW5[k] !== undefined) {
      return '<svg class="dd-sp ' + (cls || '') + '" viewBox="0 0 100 140" preserveAspectRatio="xMidYMax meet">' + NEW5[k] + '</svg>';
    }
    return prevSvg5(k, cls);
  };
})();

const SpritesTavernWide = (function () {
  const W1 = '#1e1509', W2 = '#241a0e', ST = '#2a1d10';
  const TIM = '#241a10', TIM2 = '#2e2012', TIMD = '#120c06';
  const WOOD = '#33240f', WOOD2 = '#3a2a14';
  const BONE = '#3a2f1c', BONE_D = '#2a2114';
  const FLR = '#201609', FLR2 = '#261b0d', FLRD = '#150e06';

  const inner = () =>
    // ── ЗАДНЯЯ СТЕНА: штукатурка + timber-frame ──
    `<rect x="0" y="0" width="640" height="232" fill="${W1}"/>` +
    `<rect x="0" y="0" width="640" height="70" fill="${W2}" opacity=".55"/>` +
    `<path d="M60,80 Q84,72 110,80 Q86,86 64,84 Z M420,60 Q444,52 470,60 Q446,66 424,64 Z M240,150 Q262,144 284,150 Q262,156 244,154 Z M520,150 Q542,144 564,150 Q542,156 524,154 Z" fill="${ST}" opacity=".4"/>` +
    // timber-frame: стойки + обвязки + раскосы
    `<rect x="8" y="0" width="12" height="232" fill="${TIM}"/>` +
    `<rect x="180" y="0" width="12" height="232" fill="${TIM}"/>` +
    `<rect x="330" y="0" width="12" height="232" fill="${TIM}"/>` +
    `<rect x="490" y="0" width="12" height="232" fill="${TIM}"/>` +
    `<rect x="620" y="0" width="12" height="232" fill="${TIM}"/>` +
    `<rect x="0" y="36" width="640" height="12" fill="${TIM}"/>` +
    `<rect x="0" y="128" width="640" height="10" fill="${TIM}"/>` +
    `<path d="M20,48 L56,128 M192,128 L228,48 M342,48 L378,128 M502,128 L466,48" stroke="${TIM}" stroke-width="8" fill="none"/>` +
    `<path d="M20,0 V232 M192,0 V232 M342,0 V232 M502,0 V232" stroke="${WOOD}" stroke-width="1.6" fill="none" opacity=".55"/>` +
    `<path d="M0,36 H640 M0,48 H640" stroke="${WOOD}" stroke-width="1.2" fill="none" opacity=".45"/>` +
    `<path d="M0,128 H640" stroke="${WOOD}" stroke-width="1" fill="none" opacity=".35"/>` +
    // паучий угол (право-верх)
    `<path d="M640,0 L596,0 M640,0 L640,44 M640,0 L612,20 M640,0 L628,34 M640,0 L604,34" stroke="${BONE_D}" stroke-width="1" fill="none" opacity=".5"/>` +
    `<path d="M604,0 Q608,14 626,18 M616,0 Q620,20 640,26 M628,0 Q632,26 640,34" stroke="${BONE_D}" stroke-width=".8" fill="none" opacity=".4"/>` +

    // ── ОЧАГ (слева, КОМПАКТНЫЙ): узкий chimney-бруст + топка + полка ──
    `<rect x="76" y="0" width="72" height="104" fill="${W2}"/>` +
    `<path d="M76,26 H148 M76,52 H148 M76,78 H148 M96,0 V26 M124,0 V26 M96,26 V52 M124,26 V52 M96,52 V78 M124,52 V78 M96,78 V104 M124,78 V104" stroke="${TIMD}" stroke-width="1.2" fill="none" opacity=".5"/>` +
    `<rect x="52" y="104" width="120" height="128" fill="${W2}"/>` +
    `<path d="M52,132 H172 M52,160 H172 M52,188 H172 M52,216 H172 M76,104 V132 M112,104 V132 M148,104 V132 M76,132 V160 M112,132 V160 M148,132 V160 M76,160 V188 M112,160 V188 M148,160 V188 M76,188 V216 M112,188 V216 M148,188 V216" stroke="${TIMD}" stroke-width="1.2" fill="none" opacity=".55"/>` +
    // полка очага: свечи + блюдо
    `<rect x="44" y="140" width="136" height="9" fill="${WOOD}"/>` +
    `<rect x="48" y="149" width="128" height="3" fill="${TIMD}"/>` +
    `<rect x="52" y="126" width="4" height="14" fill="${BONE}"/><g class="dd-flame"><path d="M54,126 Q52,121 54,117 Q56,121 54,126 Z" fill="#ffd05a"/></g>` +
    `<rect x="168" y="126" width="4" height="14" fill="${BONE}"/><g class="dd-flame" style="animation-delay:-.4s"><path d="M170,126 Q168,121 170,117 Q172,121 170,126 Z" fill="#ffd05a"/></g>` +
    `<circle cx="112" cy="134" r="6" fill="${BONE_D}"/><circle cx="112" cy="134" r="3.4" fill="${BONE}"/>` +
    // топка + свечение + поленья + языки пламени + угольки
    `<path d="M76,232 L76,182 Q76,168 90,168 L134,168 Q148,168 148,182 L148,232 Z" fill="#0a0603"/>` +
    `<ellipse cx="112" cy="214" rx="30" ry="17" fill="url(#ddFlameGlow)" opacity=".7"/>` +
    `<path d="M88,226 L136,222 M90,221 L134,227" stroke="${TIM}" stroke-width="5" stroke-linecap="round"/>` +
    `<g class="dd-flame"><path d="M112,224 Q103,211 108,199 Q112,192 110,186 Q118,195 115,204 Q120,197 118,189 Q126,201 120,213 Q116,220 112,224 Z" fill="url(#ddFlame)"/></g>` +
    `<g class="dd-flame" style="animation-delay:-.5s"><path d="M101,224 Q96,215 99,206 Q103,212 104,217 Q106,210 104,204 Q110,212 107,220 Q105,223 101,224 Z" fill="#ff8a2a"/></g>` +
    `<g class="dd-flame" style="animation-delay:-.9s"><path d="M123,224 Q119,215 122,206 Q125,212 124,218 Q126,211 124,206 Q130,213 126,221 Q125,223 123,224 Z" fill="#b34a12"/></g>` +
    `<circle class="dd-ember" cx="106" cy="200" r="1.3" fill="#ffd05a"/>` +
    `<circle class="dd-ember2" cx="118" cy="197" r="1.1" fill="#ff8a2a"/>` +
    `<circle class="dd-ember" cx="112" cy="193" r=".9" fill="#ffd05a" style="animation-delay:-1.1s"/>` +

    // ── ОКНО с луной ──
    `<rect x="196" y="48" width="56" height="56" fill="#16202a"/>` +
    `<circle cx="214" cy="62" r="6" fill="#cfd8e2" opacity=".45"/>` +
    `<circle cx="216.6" cy="60.4" r="5" fill="#16202a" opacity=".8"/>` +
    `<path d="M224,48 V104 M196,76 H252" stroke="${TIM}" stroke-width="4"/>` +
    `<rect x="192" y="44" width="64" height="64" fill="none" stroke="${TIM}" stroke-width="5"/>` +
    `<rect x="188" y="108" width="72" height="5" fill="${TIM}"/>` +

    // ── НАСТЕННЫЙ ДЕКОР: полка с банками, бакенбаут, блюдо, травы, крюк с чугунками ──
    `<rect x="286" y="64" width="72" height="6" fill="${WOOD}"/>` +
    `<path d="M292,70 v6 M350,70 v6" stroke="${TIM}" stroke-width="3"/>` +
    `<path d="M296,64 v-12 q0,-3 2.5,-3 q2.5,0 2.5,3 v12 Z" fill="#24322a"/>` +
    `<path d="M308,64 v-16 q0,-3 2.5,-3 q2.5,0 2.5,3 v16 Z" fill="${BONE_D}"/>` +
    `<rect x="320" y="52" width="9" height="12" rx="2" fill="${TIM}"/>` +
    `<circle cx="342" cy="58" r="6" fill="${WOOD}"/>` +
    `<path d="M296,100 L320,100 L320,116 Q320,128 308,132 Q296,128 296,116 Z" fill="${TIM}"/>` +
    `<path d="M308,100 V132 M296,112 H320" stroke="${WOOD}" stroke-width="2" fill="none" opacity=".7"/>` +
    `<circle cx="338" cy="112" r="7" fill="${BONE_D}"/><circle cx="338" cy="112" r="4" fill="${BONE}"/>` +
    `<path d="M352,104 q2,9 0,16 M356,104 q3,8 1,15" stroke="${TIM2}" stroke-width="2.2" fill="none"/>` +
    `<rect x="380" y="96" width="76" height="5" fill="${TIM}"/>` +
    `<path d="M392,101 v6 M416,101 v6 M440,101 v6" stroke="${TIMD}" stroke-width="2"/>` +
    `<path d="M385,107 h14 v9 q0,4 -7,4 q-7,0 -7,-4 Z" fill="${TIM2}"/>` +
    `<path d="M409,107 h14 v10 q0,4 -7,4 q-7,0 -7,-4 Z" fill="${TIM2}"/>` +
    `<path d="M433,107 h14 v8 q0,4 -7,4 q-7,0 -7,-4 Z" fill="${TIM2}"/>` +

    // ── ЛЮСТРА над первым столом ──
    `<path d="M300,0 V14" stroke="${TIMD}" stroke-width="2.4"/>` +
    `<circle cx="300" cy="20" r="5" fill="none" stroke="${TIM}" stroke-width="2.6"/>` +
    `<path d="M300,20 L276,30 M300,20 L324,30 M300,20 V34" stroke="${TIM}" stroke-width="2.2" fill="none"/>` +
    `<rect x="272" y="26" width="3.6" height="7" fill="${BONE}"/><rect x="322" y="26" width="3.6" height="7" fill="${BONE}"/><rect x="298" y="32" width="3.6" height="7" fill="${BONE}"/>` +
    `<g class="dd-flame"><path d="M273.8,26 Q272,21.5 273.8,18 Q275.6,21.5 273.8,26 Z" fill="#ffd05a"/></g>` +
    `<g class="dd-flame" style="animation-delay:-.3s"><path d="M323.8,26 Q322,21.5 323.8,18 Q325.6,21.5 323.8,26 Z" fill="#ffd05a"/></g>` +
    `<g class="dd-flame" style="animation-delay:-.6s"><path d="M299.8,32 Q298,27.5 299.8,24 Q301.6,27.5 299.8,32 Z" fill="#ffd05a"/></g>` +
    `<ellipse cx="300" cy="30" rx="30" ry="13" fill="url(#ddFlameGlow)" opacity=".28"/>` +

    // ── ПОЛ: доски + ступени + тональные полосы ──
    `<rect x="0" y="232" width="640" height="128" fill="${FLR}"/>` +
    `<rect x="0" y="232" width="640" height="4" fill="${TIMD}" opacity=".6"/>` +
    `<rect x="0" y="244" width="640" height="10" fill="${FLR2}" opacity=".25"/>` +
    `<rect x="0" y="304" width="640" height="12" fill="${FLR2}" opacity=".2"/>` +
    `<path d="M0,262 H640 M0,292 H640 M0,322 H640" stroke="${FLRD}" stroke-width="1.4" opacity=".8"/>` +
    `<path d="M60,232 V262 M180,262 V292 M300,232 V262 M420,292 V322 M540,232 V262 M120,292 V322 M360,322 V360 M480,262 V292 M600,322 V360 M240,322 V360" stroke="${FLRD}" stroke-width="1.2" opacity=".6"/>` +
    // лунная полоса под окном + тёплая лужица от очага + тени-лужи
    `<path d="M200,232 L192,268 L252,268 L244,232 Z" fill="#2a3a4a" opacity=".12"/>` +
    `<ellipse cx="112" cy="242" rx="46" ry="9" fill="url(#ddFlameGlow)" opacity=".2"/>` +
    `<ellipse cx="216" cy="256" rx="16" ry="4" fill="${TIMD}" opacity=".4"/>` +
    `<ellipse cx="300" cy="252" rx="52" ry="7" fill="${TIMD}" opacity=".45"/>` +
    `<ellipse cx="452" cy="258" rx="44" ry="6" fill="${TIMD}" opacity=".4"/>` +
    `<ellipse cx="574" cy="258" rx="60" ry="7" fill="${TIMD}" opacity=".4"/>` +
    // люк-трап на полу
    `<path d="M352,300 L432,300 L444,330 L340,330 Z" fill="${TIM2}"/>` +
    `<path d="M368,300 L358,330 M392,300 L388,330 M416,300 L418,330" stroke="${TIMD}" stroke-width="1.4" opacity=".7"/>` +
    `<path d="M352,300 L432,300 L444,330 L340,330 Z" fill="none" stroke="${TIMD}" stroke-width="2"/>` +
    `<circle cx="392" cy="315" r="4.6" fill="none" stroke="${WOOD}" stroke-width="2"/>` +

    // ── БОЧКА у очага ──
    `<ellipse cx="216" cy="240" rx="14" ry="18" fill="${TIM2}"/>` +
    `<path d="M203,231 H229 M203,248 H229" stroke="${WOOD2}" stroke-width="2.6"/>` +
    `<ellipse cx="216" cy="224" rx="10.5" ry="4.4" fill="${WOOD}"/>` +
    `<ellipse cx="216" cy="240" rx="14" ry="18" fill="none" stroke="${TIMD}" stroke-width="1.2"/>` +

    // ── СТОЛ №1 со скамьями + посуда ──
    `<ellipse cx="300" cy="214" rx="46" ry="10" fill="${WOOD}"/>` +
    `<ellipse cx="300" cy="211" rx="46" ry="10" fill="${WOOD2}"/>` +
    `<path d="M300,222 v22 M286,244 h28" stroke="${TIM}" stroke-width="5" fill="none"/>` +
    `<rect x="248" y="238" width="38" height="6" rx="2" fill="${TIM2}"/>` +
    `<path d="M253,244 v12 M281,244 v12" stroke="${TIM}" stroke-width="3.6"/>` +
    `<rect x="314" y="238" width="38" height="6" rx="2" fill="${TIM2}"/>` +
    `<path d="M319,244 v12 M347,244 v12" stroke="${TIM}" stroke-width="3.6"/>` +
    `<rect x="280" y="200" width="8" height="10" rx="2" fill="${BONE}"/><path d="M288,203 q4.5,1 4.5,4 q0,3 -4.5,4" stroke="${BONE}" stroke-width="1.8" fill="none"/>` +
    `<circle cx="306" cy="206" r="5" fill="${BONE_D}"/><circle cx="306" cy="206" r="2.8" fill="${BONE}"/>` +
    `<rect x="299" y="192" width="3" height="12" fill="${BONE}"/><g class="dd-flame" style="animation-delay:-.7s"><path d="M300.5,192 Q299,188 300.5,184.6 Q302,188 300.5,192 Z" fill="#ffd05a"/></g>` +

    // ── СТОЛ №2 со скамьёй + посуда ──
    `<ellipse cx="452" cy="224" rx="38" ry="9" fill="${WOOD}"/>` +
    `<ellipse cx="452" cy="221" rx="38" ry="9" fill="${WOOD2}"/>` +
    `<path d="M452,231 v20 M440,251 h24" stroke="${TIM}" stroke-width="4.6" fill="none"/>` +
    `<rect x="410" y="246" width="32" height="5.4" rx="2" fill="${TIM2}"/>` +
    `<path d="M414,251 v11 M438,251 v11" stroke="${TIM}" stroke-width="3.2"/>` +
    `<rect x="460" y="212" width="7.4" height="9" rx="2" fill="${WOOD}"/><path d="M467,214.6 q4,.8 4,3.6 q0,2.8 -4,3.6" stroke="${WOOD}" stroke-width="1.6" fill="none"/>` +
    `<circle cx="440" cy="217" r="4.6" fill="${BONE_D}"/><circle cx="440" cy="217" r="2.6" fill="${BONE}"/>` +

    // ── БАР (справа): полки, бутылки, стойка, предметы, фонарь ──
    `<rect x="508" y="96" width="132" height="7" fill="${WOOD}"/>` +
    `<rect x="508" y="103" width="132" height="3" fill="${TIMD}"/>` +
    `<path d="M520,96 v-12 q0,-3.4 2.6,-3.4 q2.6,0 2.6,3.4 v12 Z" fill="#24322a"/>` +
    `<path d="M534,96 v-16 q0,-3.4 2.6,-3.4 q2.6,0 2.6,3.4 v16 Z" fill="${BONE_D}"/>` +
    `<path d="M549,96 v-11 q0,-3 2.6,-3 q2.6,0 2.6,3 v11 Z" fill="${WOOD}"/>` +
    `<rect x="564" y="82" width="9" height="14" rx="2" fill="${TIM}"/>` +
    `<path d="M586,96 v-14 q0,-3.4 2.6,-3.4 q2.6,0 2.6,3.4 v14 Z" fill="#24322a"/>` +
    `<rect x="602" y="84" width="11" height="12" rx="2" fill="${BONE_D}"/>` +
    `<circle cx="626" cy="90" r="6" fill="${WOOD}"/>` +
    `<rect x="514" y="87" width="7" height="9" rx="1.5" fill="${BONE}"/>` +
    `<rect x="504" y="196" width="136" height="9" fill="${WOOD}"/>` +
    `<rect x="508" y="205" width="132" height="51" fill="${W2}"/>` +
    `<path d="M526,205 V256 M548,205 V256 M570,205 V256 M592,205 V256 M614,205 V256" stroke="${TIMD}" stroke-width="2" fill="none"/>` +
    `<rect x="508" y="205" width="132" height="4" fill="${TIMD}"/>` +
    `<rect x="518" y="184" width="9" height="12" rx="2" fill="${BONE}"/><path d="M527,187 q5,1 5,5 q0,4 -5,5" stroke="${BONE}" stroke-width="2" fill="none"/>` +
    `<rect x="540" y="188" width="24" height="8" rx="1" fill="${BONE_D}" transform="rotate(-4 552 192)"/>` +
    `<rect x="596" y="180" width="4" height="16" fill="${BONE}"/><g class="dd-flame"><path d="M598,180 Q596.4,175.6 598,172 Q599.6,175.6 598,180 Z" fill="#ffd05a"/></g>` +
    // подвешенный фонарь над баром
    `<path d="M560,0 V24" stroke="${TIMD}" stroke-width="2"/>` +
    `<path d="M550,24 h20 l-3,6 h-14 Z" fill="${TIM}"/>` +
    `<rect x="552" y="30" width="16" height="20" rx="3" fill="${TIM}"/>` +
    `<rect x="555" y="33" width="10" height="14" rx="2" fill="#ffb648" opacity=".9"/>` +
    `<ellipse cx="560" cy="40" rx="15" ry="11" fill="url(#ddFlameGlow)" opacity=".45"/>` +
    `<path d="M552,50 h16 M560,50 v6" stroke="${TIM}" stroke-width="2"/>`;

  return { inner: inner, viewBox: '0 0 640 360', keys: ['tavern-wide'] };
})();
window.SpritesTavernWide = SpritesTavernWide;
(function () {
  if (!window.SpritesTavernWide) return;
  Sprites.tavernScene = function () {
    return '<svg class="tv-scene" viewBox="' + window.SpritesTavernWide.viewBox + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + window.SpritesTavernWide.inner('tavern-wide') + '</svg>';
  };
})();

const SpritesTiefling = (function () {
  // ── helper-конструкторы (1:1 из js/sprites.js) ──
  const sh = (rx = 24, cx = 50) =>
    `<ellipse cx="${cx}" cy="136.6" rx="${rx}" ry="4.4" fill="url(#ddShadow)"/>`;
  const limb = (d, w = 7, c = '#17110b') =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const body2 = (d, f = '#1d150d') => `<path d="${d}" fill="${f}"/>`;
  const strand = (d, c = '#0f0a06', w = 1.3) =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const rim = (d, o = 0.5) =>
    `<path d="${d}" fill="none" stroke="#9a6a28" stroke-width="1.1" opacity="${o}" stroke-linecap="round"/>`;
  const rimC = (d, o = 0.3) =>
    `<path d="${d}" fill="none" stroke="#5a6a72" stroke-width="1" opacity="${o}" stroke-linecap="round"/>`;

  // палитра модуля: кирпично-красная кожа + тёмно-сливовые волосы + роговая
  // кость + тёмная кожа наряда + бронза; единая тональная лестница на модуль
  const SKIN = '#8f4a36', SKIN_D = '#5f2f22', SKIN_L = '#b06248';
  const SKIN_SH = 'rgba(58,24,16,.34)';    // холодная тень по красной коже
  const SKIN_LT = 'rgba(226,150,100,.14)'; // свет факела по правой щеке
  const HAIR = '#2c2133', HAIR_D = '#1c1522', HAIR_L = '#4a3a58';
  const HORN = '#b09870', HORN_D = '#6e5a3c', HORN_L = '#d8c498';
  const LEATH = '#3a2a1c', LEATH_D = '#2a1e14';
  const BELT = '#4a3626', MET = '#96703c';
  const PANTS = '#2c241c', BOOT = '#3a2c1e', BOOT_L = '#52402c';
  const BONE = '#e8dcc0', EYE = '#ff7a42', NAIL = '#2a1c14';
  const STITCH = 'rgba(240,217,160,.15)';  // светлая строчка по тёмной коже
  // канон груди для bare-копии (круг 142): тона предсмешаны под кирпично-
  // красную кожу (арка/точки §8 — тёплый тёмный телесный, вердикт круга 108)
  // §8 точка — тёплый тёмный телесный (вердикт круга 108); тон свода/дуги —
  // ARCH_T ниже (плотная масса на кирпично-красной коже)
  const DOTC_T = '#55281c';
  const ARCH_T = '#6a3323';
  const CHEST_BARE_T = () => '<g class="dd-chest" style="transform-origin:50px 59px;animation-name:ddChestHopFlat">' +
    body2('M42.7,61.6 Q46.3,72.0 49.7,62.2 Q46.3,67.4 42.7,61.6 Z', ARCH_T) +
    '<path d="M44.0,55.4 Q42.9,58.6 42.7,61.6" stroke="' + ARCH_T + '" stroke-width=".12" fill="none"/>' +
    '<circle cx="46.0" cy="63.0" r=".85" fill="' + DOTC_T + '"/>' +
    body2('M57.3,61.6 Q53.7,72.0 50.3,62.2 Q53.7,67.4 57.3,61.6 Z', ARCH_T) +
    '<path d="M56.0,55.4 Q57.1,58.6 57.3,61.6" stroke="' + ARCH_T + '" stroke-width=".12" fill="none"/>' +
    '<circle cx="54.0" cy="63.0" r=".85" fill="' + DOTC_T + '"/>' +
    '</g>';

  const DOME_X2 = () =>
    '<ellipse cx="46.2" cy="64.3" rx="4.9" ry="3.8" fill="' + SKIN + '"/>' +
    '<ellipse cx="53.8" cy="64.3" rx="4.9" ry="3.8" fill="' + SKIN + '"/>';
  const CHEST_BARE_T_X2 = () => '<g class="dd-chest" style="transform-origin:50px 59px;animation-name:ddChestHopFlat">' +
    // КРУГ 157 (вердикт: «нижний шов остался, плюс грудь приобретает
    // размытие, которое исчезает только в момент анимации»): ДИАГНОЗ —
    // группа scale(1.41,1) растеризуется браузером как РАСТЯНУТЫЙ битмап
    // (неоднородный масштаб группы = слой): в статике кэш мягкий = размытие,
    // во время dd-chest-анимации слой перерастеризуется = на миг резкость,
    // потом снова размытие. И второй шов: растянутый серп концами (41.3/51.1
    // на y61.6) УПЕРАЛСЯ ЗА КРОМКУ КУПОЛА на своей высоте (кромка эллипса на
    // y61.6 = 42.74) — тёмные концы лезли наружу силуэта чаши = нижний шов.
    // ИСПРАВЛЕНО: трансформов НЕТ — серп пересобран руками под футпринт
    // купола с ТЕМИ ЖЕ y, что на bare (высота тени прежняя): концы 41.6/50.8
    // и 58.4/49.2 лежат ТОЧНО на кромке эллипса купола на y63.0 (x-кромка
    // эллипса на y63.0 = 41.59/50.81), низ серпа y67.5 внутри купола (68.1),
    // band ~2.3 — векторно-резкий в статике и в анимации
    body2('M41.6,63.0 Q46.2,72.0 50.8,63.0 Q46.2,67.4 41.6,63.0 Z', ARCH_T) +
    body2('M58.4,63.0 Q53.8,72.0 49.2,63.0 Q53.8,67.4 58.4,63.0 Z', ARCH_T) +
    '<circle cx="46.0" cy="63.0" r=".85" fill="' + DOTC_T + '"/>' +
    '<circle cx="54.0" cy="63.0" r=".85" fill="' + DOTC_T + '"/>' +
    // КРУГ 159 (вердикт: «дорисуй контуры по краям груди до подмышек, как в
    // учебнике»): боковая дуга обрывалась на (42.9/57.1, 61.5) — КОРОЧЕ конца
    // серпа (41.6/58.4, 63.0), и наружная нижняя кромка чаши (та, что выступает
    // за рёбра на y~62-63) осталась без окантовки. Теперь ОДНА гладкая кубика
    // от подмышки (44.0/56.0, 55.4, выходит из-под дельта-колпачка): вверху идёт
    // на ~0.5-0.8 внутри рёберной кромки, на y~61.3 пересекает её и дальше идёт
    // ВДОЛЬ выступной кромки купола, сливаясь с наружным концом серпа — боковая
    // линия учебника (book-c: подмышка → наружная сторона груди → слияние с
    // наружным концом под-грудной складки)
    '<path d="M44.0,55.4 C42.6,58.4 42.4,60.8 41.6,63.0" stroke="' + ARCH_T + '" stroke-width=".17" fill="none"/>' +
    '<path d="M56.0,55.4 C57.4,58.4 57.6,60.8 58.4,63.0" stroke="' + ARCH_T + '" stroke-width=".17" fill="none"/>' +
    // КРУГ 158 (вердикт: «шов под грудью остался, видимо это как раз тот
    // контур... но снизу контур тоже не нужен, ведь там вместо него тень»):
    // дуги нижнего контура .12 СНЯТЫ — под грудью границу чаши даёт тень-серп
    // (и силуэт купола), линия там читалась швом; остаётся боковая дуга .17
    // от подмышки + серп + точки
    '</g>';

  // ── ХВОСТ (dd-tail, пивот в корне у подкола): хлыст из трёх степеней
  //    толщины (4.4 → 3 → 1.7 → остриё 1), кольца-членики, тёплая кромка ──
  const TAIL = () =>
    '<g class="dd-tail" style="transform-origin:46px 97.5px;animation-duration:11.4s;animation-delay:-3.3s">' +
    limb('M46,97.5 Q40,104 32,105', 4.4, SKIN_D) +
    limb('M32,105 Q24,105.6 20,101', 3, SKIN) +
    limb('M20,101 Q17.4,97.6 17.6,93.6', 1.7, SKIN) +
    limb('M17.6,93.6 Q17.7,91.8 18.4,90.2', 1, SKIN_L) +
    // кольца-членики (засечки поперёк хлыста)
    strand('M38.9,100.7 l1.3,3.5 M30.8,103.9 l.4,3.1 M22.9,104.1 l-.5,2.7 M18.9,99.5 l2.5,1.3', '#3a1c12', .9) +
    // тёплая кромка по верху хлыста
    strand('M44.6,98.2 Q39,103.2 32.6,104', 'rgba(176,98,72,.5)', .9) +
    '</g>';

  // ── НОГИ: тёмные штаны из-под юбки + сапоги-гобифе: голенище, подворот,
  //    ремешок с бронзой, стопа с носком наружу; холодный rim слева, тёплый справа ──
  // КРУГ 145: канон SPRITE-GUIDE §2 — rim ТОЛЬКО в одетом варианте; в bare
  // модели кромки сняты, разделение рука/торс — внутренней тенью-сливером
  const LEGS = (bare = false) =>
    limb('M46.6,98 Q46.2,107 46,115', 4.8, PANTS) +
    limb('M53.4,98 Q53.8,107 54,115', 4.8, PANTS) +
    strand('M45.4,106.4 Q46.6,107 47.8,106.4', 'rgba(12,8,5,.4)', .4) +
    strand('M52.2,106.4 Q53.4,107 54.6,106.4', 'rgba(12,8,5,.4)', .4) +
    // левый сапог
    body2('M43.9,113.6 Q46,112.4 48.1,113.6 L48.4,130 L43.6,130 Z', BOOT) +
    body2('M43.5,112 Q46,110.6 48.5,112 L48.3,116.6 Q46,115.2 43.7,116.6 Z', BOOT_L) +
    strand('M43.8,122.4 Q46,123.4 48.3,122.4', '#241a10', 1) +
    '<circle cx="46" cy="122.8" r=".55" fill="' + MET + '"/>' +
    body2('M43.4,129.6 L48.6,129.6 L48.8,133.4 Q46,135.2 42.6,134 Q42.8,131.4 43.4,129.6 Z', BOOT) +
    strand('M43,133.6 Q45.8,134.9 48.6,133.4', 'rgba(240,217,160,.22)', .45) +
    // правый сапог (зеркало)
    body2('M51.9,113.6 Q54,112.4 56.1,113.6 L56.4,130 L51.6,130 Z', BOOT) +
    body2('M51.5,112 Q54,110.6 56.5,112 L56.3,116.6 Q54,115.2 51.7,116.6 Z', BOOT_L) +
    strand('M51.7,122.4 Q54,123.4 56.2,122.4', '#241a10', 1) +
    '<circle cx="54" cy="122.8" r=".55" fill="' + MET + '"/>' +
    body2('M56.6,129.6 L51.4,129.6 L51.2,133.4 Q54,135.2 57.4,134 Q57.2,131.4 56.6,129.6 Z', BOOT) +
    strand('M51.4,133.4 Q54.2,134.9 57,133.6', 'rgba(240,217,160,.22)', .45) +
    (bare ? '' : rimC('M43.9,114 L43.6,130', .28) +
      rim('M56.1,114 L56.4,130', .35));

  // ── ТОРС: кожаный корсаж (ворот-пластина, боковые пластины тени/света,
  //    теневые пластины под грудью — грудь ПОКРЫТА корсажем), центральная
  //    планка с бронзовыми заклёпками, princess-швы светлой строчкой; юбка-
  //    пластины (КРУГ 159: baldric/пояс/тёплый rim — отдельные функции
  //    BALDRIC/WAISTBELT/TORSO_RIM, порядок сборки см. TIEFLING) ──
  const TORSO = (bare = false, bigChest = false) =>
    (bare
      ? // голый торс-канон (рецепт human-sword-bare круга 107 дословно, тона
        // под красную кожу): силуэт шея→дельта→рибкейдж→талия→бёдра, боковые
        // пластины тени/света, пупок, грудь CHEST_BARE_T
        body2('M47.6,52.5 Q45,52.9 42.4,53.6 Q41.8,55.1 42,57.5 Q42,59.5 42.4,61 Q42.6,64 42.9,66.5 Q43.5,69.5 43.8,71.5 Q44.4,74 44.8,76 Q44.4,80 44,84 Q43.9,86.5 43.7,89.8 L56.3,89.8 Q56.1,86.5 56,84 Q55.6,80 55.2,76 Q55.6,74 56.2,71.5 Q56.5,69.5 57.1,66.5 Q57.4,64 57.6,61 Q58,59.5 58,57.5 Q58.2,55.1 57.6,53.6 Q55,52.9 52.4,52.5 Q50,53.3 47.6,52.5 Z', SKIN) +
        // КРУГ 156: купол ×2 СРАЗУ за силуэтом, ПЕРЕД пластинами (иначе
        // непрозрачный SKIN перекрывал полосы пластин и давал дугу-шов)
        (bigChest ? DOME_X2() : '') +
        body2('M42.4,53.6 Q41.8,55.1 42,57.5 Q42,59.5 42.4,61 Q42.6,64 42.9,66.5 Q43.5,69.5 43.8,71.5 Q44.4,74 44.8,76 Q44.4,80 44,84 Q43.9,87 43.7,89.8 L45.2,89.8 Q45.4,84 45.6,78 Q45.8,72 45.4,68 Q45,64 44.6,60 Q44.2,56 44.6,54.2 Z', 'rgba(58,24,16,.3)') +
        body2('M57.6,53.6 Q58.2,55.1 58,57.5 Q58,59.5 57.6,61 Q57.4,64 57.1,66.5 Q56.5,69.5 56.2,71.5 Q55.6,74 55.2,76 Q55.6,80 56,84 Q56.1,87 56.3,89.8 L54.8,89.8 Q54.6,84 54.4,78 Q54.2,72 54.6,68 Q55,64 55.4,60 Q55.8,56 55.4,54.2 Z', 'rgba(226,150,100,.14)') +
        '<ellipse cx="50" cy="79" rx=".4" ry=".7" fill="rgba(58,24,16,.4)"/>' +
        (bigChest ? CHEST_BARE_T_X2() : CHEST_BARE_T())
      : body2('M43.2,57.8 Q41.8,68 42.2,78 Q42.5,84 42.7,89.8 L57.3,89.8 Q57.5,84 57.8,78 Q58.2,68 56.8,57.8 Q53.4,55.2 50,55.2 Q46.6,55.2 43.2,57.8 Z', LEATH) +
    // ворот-пластина
    body2('M46.6,56.2 Q50,58.6 53.4,56.2 L53,58 Q50,60.2 47,58 Z', LEATH_D) +
    // боковые пластины: тень слева, свет факела справа
    body2('M43.2,57.8 Q41.8,68 42.2,78 Q42.5,84 42.7,89.8 L44.3,89.8 Q44,84 43.9,78 Q43.6,68 44.8,58.8 Z', 'rgba(10,6,4,.38)') +
    body2('M56.8,57.8 Q58.2,68 57.8,78 Q57.5,84 57.3,89.8 L55.7,89.8 Q56,84 56.1,78 Q56.4,68 55.2,58.8 Z', 'rgba(122,88,46,.22)') +
    // намёк на грудь — теневые полумесяцы под чашами корсажа (грудь закрыта)
    body2('M44.9,63.4 Q47.2,67.4 49.8,65.2 Q47.4,66 45.6,63.2 Z', 'rgba(10,6,4,.3)') +
    body2('M55.1,63.4 Q52.8,67.4 50.2,65.2 Q52.6,66 54.4,63.2 Z', 'rgba(10,6,4,.3)') +
    // центральная планка + бронзовые заклёпки (деталь = ФИГУРА)
    body2('M49.2,58.4 L50.8,58.4 L50.8,84 L49.2,84 Z', LEATH_D) +
    '<circle cx="50" cy="62.6" r=".6" fill="' + MET + '"/>' +
    '<circle cx="50" cy="68.2" r=".6" fill="' + MET + '"/>' +
    '<circle cx="50" cy="73.8" r=".6" fill="' + MET + '"/>' +
    '<circle cx="50" cy="79.4" r=".6" fill="' + MET + '"/>' +
    // princess-швы — светлая строчка по тёмной коже
    strand('M46.1,59 Q45.2,70 45.6,84', STITCH, .45) +
    strand('M53.9,59 Q54.8,70 54.4,84', STITCH, .45)) +
    // юбка-пластины от талии (общая часть: юбка — в обоих вариантах; КРУГ 159:
    // baldric/пояс/тёплый rim вынесены в BALDRIC/WAISTBELT/TORSO_RIM — порядок
    // сборки изменён, см. TIEFLING; холодный rimC остаётся здесь: он идёт ПОД
    // передние пряди волос, как и раньше)
    body2('M42.4,88.4 L57.6,88.4 L59,101 Q50,104.8 41,101 Z', LEATH_D) +
    strand('M46.3,89.2 Q45.9,95.6 45.5,102', STITCH, .4) +
    strand('M53.7,89.2 Q54.1,95.6 54.5,102', STITCH, .4) +
    strand('M41.6,100.4 Q50,103.9 58.4,100.4', STITCH, .45) +
    (bare ? '' : rimC('M43.2,57.8 Q41.8,68 42.2,78', .3));

  // ── КРУГ 159 (вердикт: «Шея перекрывает ремешок, ремешок должен быть
  //    спереди, исправь»): baldric и пояс ВЫНЕСЕННЫ из общей части TORSO.
  //    Раньше порядок был TORSO (…baldric, пояс, rim) → HEAD, и шея перекрывала
  //    верх лямки (видимая полоса обрывалась на кромке шеи x47.5). Теперь в
  //    сборке (TIEFLING) лямка идёт ПОСЛЕ головы — ремешок ЛЕЖИТ СПЕРЕДИ шеи.
  //    Пояс — после лямки: низ ремня по-прежнему под поясом (круг 143: кончик
  //    над краем пояса читался заострением). Тёплый rim — после пояса: правая
  //    кромка торса по-прежнему пересекает пояс; холодный rimC остался в TORSO
  const BALDRIC = (bare = false) =>
    // baldric: plate от левого плеча к правому бедру (низ — под поясом)
    // КРУГ 143: низ baldric'а УБРАН под пояс (кончик над краем пояса на голом
    // торсе читался как заострение на верху тарии — фидбек круга 143)
    // КРУГ 144: в BARE-копии лямка ПОДТЯНУТА к плечу — верх доведён до
    // y52.2-52.6 (над плечевым скатом; видимая полоса между краем дельта-
    // колпачка x46 и кромкой шеи x47.5 — лямка уходит ЗА плечо, а не обрывается
    // на середине); в одетом верх как был (под колпачком/корсажем)
    body2(bare ? 'M45,52.6 L48,52.2 L56.6,85.4 L54.9,86.2 Z' : 'M45.9,55.9 L48.3,55.4 L56.6,85.4 L54.9,86.2 Z', '#46331f') +
    strand(bare ? 'M46.2,53.4 L56.2,85' : 'M47,56 L56.2,85', 'rgba(240,217,160,.14)', .4) +
    '<circle cx="52.4" cy="72.6" r=".6" fill="' + MET + '"/>';
  const WAISTBELT = () =>
    // пояс: кожа + бронзовая пряжка (рамка/ушко) + хвостик
    body2('M42.3,84.4 Q50,87 57.7,84.4 L58,88.8 Q50,91.4 42,88.8 Z', BELT) +
    '<rect x="48.6" y="85.8" width="2.8" height="2.8" rx=".5" fill="' + MET + '"/>' +
    '<rect x="49.4" y="86.6" width="1.2" height="1.2" fill="' + LEATH_D + '"/>' +
    body2('M54.9,89 L56.5,88.8 L56.1,95.2 L54.7,95 Z', BELT) +
    strand('M42.6,84.8 Q50,87.3 57.4,84.8', 'rgba(12,8,5,.4)', .4);
  const TORSO_RIM = () =>
    // rim: тёплый по правым кромкам — ТОЛЬКО одетый (канон SPRITE-GUIDE §2:
    // обнажённые модели БЕЗ rim); после пояса — кромка торса пересекает пояс
    rim('M57.8,78 Q57.5,84 57.3,89.8', .45) +
    rim('M59,101 Q54.5,103.2 50,104.4', .3);

  // ── ГОЛОВА: шея + масса волос до середины спины + лицо канон 55/100 +
  //    кепка с центральным пробором + передние пряди + ЗАОСТРЁННЫЕ уши +
  //    два рога с гребнями + сплошные тлеющие глаза + клык ──
  // КРУГ 145: в bare-копии rim волос и рогов СНЯТ (канон SPRITE-GUIDE §2)
  const HEAD = (bare = false) =>
    // шея + тень под челюстью
    body2('M47.6,48.6 L47.4,55.8 Q50,57.8 52.6,55.8 L52.4,48.6 Q50,50.8 47.6,48.6 Z', SKIN_D) +
    body2('M47.9,49.2 Q50,52 52.1,49.2 Q51.3,53.2 50,53.6 Q48.7,53.2 47.9,49.2 Z', 'rgba(58,24,16,.45)') +
    // ВОЛОСЫ: масса затылка до середины спины (ложится на оба бока торса)
    body2('M50,23.8 Q41.6,23.4 37.8,28.4 Q35,32.6 35.4,39 Q35.6,47 37,55 Q38,64 37.4,72 Q37,78 38.4,82.5 L41.6,80.6 Q40.4,72 40.8,63 Q41.2,54 40.6,46 Q40,38 42,32.4 Q44.8,27.6 50,27.4 Q55.2,27.6 58,32.4 Q60,38 59.4,46 Q58.8,54 59.2,63 Q59.6,72 58.4,80.6 L61.6,82.5 Q63,78 62.6,72 Q62,64 63,55 Q64.4,47 64.6,39 Q65,32.6 62.2,28.4 Q58.4,23.4 50,23.8 Z', HAIR_D) +
    // блики массы + тёплый rim правого контура волос
    strand('M37.2,33 Q35.9,43 36.7,53 Q37.5,63 37.1,72', HAIR_L, .5) +
    strand('M62.8,33 Q64.1,43 63.3,53 Q62.5,63 62.9,72', HAIR_L, .5) +
    (bare ? '' : rim('M62.2,28.4 Q65,32.6 64.6,39 Q64.4,47 63,55', .4)) +
    // ЛИЦО: овал канона 55/100
    body2('M50,29 Q44.4,29.6 43.2,35 Q42.6,40 43.8,44.6 Q45.2,49 50,50.8 Q54.8,49 56.2,44.6 Q57.4,40 56.8,35 Q55.6,29.6 50,29 Z', SKIN) +
    body2('M43.4,35.4 Q43,40 44.2,44.4 Q45.4,48.2 48,50.2 Q45.6,47.6 44.6,44 Q43.8,39.6 44.2,35 Z', SKIN_SH) +
    body2('M56.6,35.4 Q57,40 55.8,44.4 Q54.6,48.2 52,50.2 Q54.4,47.6 55.4,44 Q56.2,39.6 55.8,35 Z', SKIN_LT) +
    // кепка волос + центральный пробор + блики пробора
    body2('M44,28.5 Q47,26 50,25.8 Q53,26 56,28.5 Q57.6,31.5 57.9,35 Q56,32 53.5,30.7 Q50,29.9 46.5,30.7 Q44,32 42.1,35 Q42.4,31.5 44,28.5 Z', HAIR) +
    strand('M50,25.9 Q49.5,27.9 49.9,29.9', HAIR_D, .55) +
    strand('M46,27.4 Q43.4,29.4 42.4,32.6', HAIR_L, .4) +
    strand('M54,27.4 Q56.6,29.4 57.6,32.6', HAIR_L, .4) +
    // передние пряди на плечах (начинаются НИЖЕ ушей — кончики ушей видны)
    body2('M41.9,38.6 Q40.8,46 41.4,54 Q42,62 41.6,68 Q42.8,70.4 44,68.4 Q43.6,60 44,52 Q44.4,44 43.6,38.8 Z', HAIR) +
    body2('M58.1,38.6 Q59.2,46 58.6,54 Q58,62 58.4,68 Q57.2,70.4 56,68.4 Q56.4,60 56,52 Q55.6,44 56.4,38.8 Z', HAIR) +
    strand('M42.6,42 Q42,50 42.4,58 Q42.8,64 42.5,68', HAIR_L, .4) +
    strand('M57.4,42 Q58,50 57.6,58 Q57.2,64 57.5,68', HAIR_L, .4) +
    // ЗАОСТРЁННЫЕ УШИ (канон тифлингов): кончики выше прядей
    body2('M43.8,38 Q41.4,36.8 40.2,33.8 Q42.9,35.2 44.4,37.1 Z', SKIN) +
    body2('M56.2,38 Q58.6,36.8 59.8,33.8 Q57.1,35.2 55.6,37.1 Z', SKIN) +
    strand('M43.2,37.2 Q42,36.2 41.2,34.8', SKIN_D, .35) +
    strand('M56.8,37.2 Q58,36.2 58.8,34.8', SKIN_D, .35) +
    // РОГА: два роговых серпа от лба вверх-наружу, остриями внутрь;
    // гребни-насечки (деталь-фигура) по внутренней кромке
    // КРУГ 142: рога заострены — остриё единой вершиной (41.4,13.6 / 58.6,13.6),
    // середина у́же (1.7 против 2.2), база та же (2.4)
    body2('M44.2,32 Q40,26.4 39.8,20.2 Q39.7,16.2 41.4,13.6 Q41.5,17.8 41.5,21.4 Q41.9,26.4 46.6,31.4 Z', HORN) +
    body2('M55.8,32 Q60,26.4 60.2,20.2 Q60.3,16.2 58.6,13.6 Q58.5,17.8 58.5,21.4 Q58.1,26.4 53.4,31.4 Z', HORN) +
    strand('M40.4,26.2 Q41.2,25.6 42,26', HORN_D, .95) +
    strand('M40.2,21.6 Q41,21 41.8,21.4', HORN_D, .9) +
    strand('M40.3,17.6 Q41,17 41.7,17.4', HORN_D, .85) +
    strand('M58,26 Q58.8,25.6 59.6,26.2', HORN_D, .95) +
    strand('M58.2,21.4 Q59,21 59.8,21.6', HORN_D, .9) +
    strand('M58.3,17.4 Q59,17 59.7,17.6', HORN_D, .85) +
    // светлый блик у остриёв + rim: тёплый по правому рогу, холодный по левому
    strand('M59.4,15.6 Q60.2,18.4 59.9,21', HORN_L, .4) +
    (bare ? '' : rim('M58.6,13.6 Q60.3,16.2 60.2,20.2 Q60,26.4 55.8,32', .45) +
      rimC('M44.2,32 Q40,26.4 39.8,20.2', .3)) +
    // надбровные пластины + брови (лёгкий демонтажный наклон внутрь)
    body2('M45.2,34.9 Q47,34.1 48.9,34.8 L48.7,35.7 Q47,35.1 45.4,35.8 Z', SKIN_D) +
    body2('M54.8,34.9 Q53,34.1 51.1,34.8 L51.3,35.7 Q53,35.1 54.6,35.8 Z', SKIN_D) +
    strand('M45.4,35.5 Q47,34.7 48.8,35.3', HAIR_D, .55) +
    strand('M51.2,35.3 Q53,34.7 54.6,35.5', HAIR_D, .55) +
    // глазницы — тёмные миндальные пластины (пигментация тифлинга)
    body2('M45.7,36.5 Q47.6,35.5 49.5,36.5 Q49.7,39.5 47.6,40.1 Q45.5,39.5 45.7,36.5 Z', 'rgba(58,24,16,.4)') +
    body2('M54.3,36.5 Q52.4,35.5 50.5,36.5 Q50.3,39.5 52.4,40.1 Q54.5,39.5 54.3,36.5 Z', 'rgba(58,24,16,.4)') +
    // ГЛАЗА СПЛОШНЫЕ: тлеющий уголь, БЕЗ белков/зрачков (канон лора),
    // горячее ядро + векторные ореолы (свечение БЕЗ размытия)
    '<circle cx="47.6" cy="38.2" r="2.7" fill="rgba(255,122,66,.10)"/>' +
    '<circle cx="47.6" cy="38.2" r="1.9" fill="rgba(255,122,66,.16)"/>' +
    '<ellipse cx="47.6" cy="38.2" rx="1.5" ry="1.05" fill="' + EYE + '"/>' +
    '<ellipse cx="47.6" cy="38.3" rx=".62" ry=".5" fill="#ffd8a0" opacity=".85"/>' +
    '<path d="M46.2,37.3 Q47.6,36.6 49,37.3" stroke="#33180e" stroke-width=".55" fill="none"/>' +
    '<circle cx="52.4" cy="38.2" r="2.7" fill="rgba(255,122,66,.10)"/>' +
    '<circle cx="52.4" cy="38.2" r="1.9" fill="rgba(255,122,66,.16)"/>' +
    '<ellipse cx="52.4" cy="38.2" rx="1.5" ry="1.05" fill="' + EYE + '"/>' +
    '<ellipse cx="52.4" cy="38.3" rx=".62" ry=".5" fill="#ffd8a0" opacity=".85"/>' +
    '<path d="M51,37.3 Q52.4,36.6 53.8,37.3" stroke="#33180e" stroke-width=".55" fill="none"/>' +
    // нос: минимум канона
    strand('M49.8,40.6 L49.7,42.8', 'rgba(90,40,26,.45)', .4) +
    strand('M49.1,43.1 Q49.9,43.5 50.7,43.1', 'rgba(84,38,24,.5)', .4) +
    // ГУБЫ канон 55/100 (узкие в тени тона, без румянца) + КЛЫК у правого уголка
    strand('M48.6,45.2 Q50,45.8 51.5,45.1', '#5f3325', .6) +
    body2('M48.7,45.8 Q50,46.8 51.3,45.8 Q50,46.4 48.7,45.8 Z', '#7c4634') +
    body2('M51.4,45 L52.2,44.9 L51.8,46.8 Z', BONE);

  // ── РУКИ: рукава корсажа от дельта-колпачков, кисти канона 61/63 ЧЕТЫРЕ
  //    пальца + большой поперёк + валики фаланг; тёмные ногти; тёплый rim
  //    правой руки, холодный — левой ──
  const ARMS = (bare = false) =>
    '<g class="dd-arm-l" style="transform-origin:42.9px 55.2px;animation-duration:14.9s;animation-delay:-5.6s">' +
    // КРУГ 143: корни рук НА ЛИНИИ ПЛЕЧ (прецедент кругов 108/110: дельта
    // сидит на плечевом скате, не ниже)
    // КРУГ 146 (фидбек «руки не из того места растут»): колпачок и корень
    // ОТОДВИНУТЫ К ГРАНИЦЕ ПЛЕЧА (плечевая точка торса 42.4/57.6): колпачок
    // 41.6-45.4 накрывает границу, корень конечности 42.9; рука ТОНЬШЕ (4.3
    // против 5.2) — рост из плечевого сустава, а не из середины трапеции
    body2('M41.6,53.4 Q43.8,52.4 45.4,53.8 Q45.2,56.6 43.6,57.8 Q41.8,56.6 41.6,53.4 Z', bare ? SKIN : LEATH) +
    // КРУГ 150: конечность ТОНЬШЕ (3.6 против 4.3)
    limb('M42.9,55.2 Q40.4,65.5 39.9,73 Q39.4,78 39.4,81.5', 3.6, bare ? SKIN : LEATH) +
    // КРУГ 145: в bare — separating-тень по внутренней кромке руки (прецедент
    // вампирши: разделение рука/торс тенью-сливером, БЕЗ rim — канон §2);
    // КРУГ 146: под корень; КРУГ 150: под толщину 3.6 (внутр. кромка = дуга +1.8)
    (bare ? strand('M44.7,55.6 Q42.2,65.5 41.7,73 Q41.2,78 41.2,81.3', 'rgba(58,24,16,.28)', .45) : '') +
    // манжета: светлая кромка + тень (только рукав; в bare-копии снята)
    (bare ? '' : strand('M37.8,79.6 Q39.6,80.6 41.4,79.8', STITCH, .5) +
      strand('M37.8,80.6 Q39.6,81.6 41.4,80.8', 'rgba(10,6,4,.4)', .5)) +
    // КРУГ 150 (директива «корректно вправь ладони в руки»): кисть НА ОСИ
    // запястья (−1.4 по x): с круга 146 корень ушёл к плечу, а кисть осталась
    // на старой оси и висела наружу от оси конечности — излом в запястье
    body2('M38.1,80.8 Q40.1,80.2 41.3,81.8 Q41.7,84 40.5,85.4 Q38.5,86 37.4,84.6 Q37.0,82.4 38.1,80.8 Z', SKIN) +
    strand('M38.0,85 Q37.8,87.2 37.4,88.8', SKIN, .9) +
    strand('M39.3,85.4 Q39.3,87.6 39.1,89.2', SKIN, .9) +
    strand('M40.6,85.2 Q41.0,87.4 41.2,88.8', SKIN, .9) +
    strand('M37.4,82.6 Q36.3,83.4 35.9,84.6', SKIN, .9) +
    strand('M38.2,84.7 Q39.4,85.3 40.6,84.9', 'rgba(58,24,16,.4)', .35) +
    strand('M38.1,85.6 Q38.0,86.8 37.8,87.8', 'rgba(58,24,16,.3)', .3) +
    strand('M37.3,88.5 l-.1,.5 M38.9,88.9 l0,.5 M41.0,88.5 l.1,.4', NAIL, .55) +
    // КРУГ 143: rim руки ПЕРЕНЕСЁН на ФАКТУЛЬНУЮ внешнюю кромку массы (раньше
    // шёл по центру руки и читался швом/«следом»; на_EDGE даёт канонный
    // контровой свет и отделяет руку от торса)
    // КРУГ 145: в bare rim СНЯТ (канон §2) — отделение руки от торса даёт
    // тень-сливер выше; КРУГ 146: rim пересчитан под новую внешнюю кромку
    (bare ? '' : rimC('M41.1,55.4 Q38.6,65.5 38.1,73 Q37.6,78 37.6,81.2', .3)) +
    '</g>' +
    '<g class="dd-arm-r" style="transform-origin:57.1px 55.2px;animation-duration:16.7s;animation-delay:-3.4s">' +
    body2('M54.6,53.8 Q56.2,52.4 58.4,53.4 Q58.2,56.6 56.4,57.8 Q54.8,56.6 54.6,53.8 Z', bare ? SKIN : LEATH) +
    // КРУГ 150: конечность ТОНЬШЕ (3.6 против 4.3)
    limb('M57.1,55.2 Q59.6,65.5 60.1,73 Q60.6,78 60.6,81.5', 3.6, bare ? SKIN : LEATH) +
    // КРУГ 145: separating-тень по внутренней кромке правой руки (bare, §2);
    // КРУГ 146: под корень; КРУГ 150: под толщину 3.6
    (bare ? strand('M55.3,55.6 Q57.8,65.5 58.3,73 Q58.8,78 58.8,81.3', 'rgba(58,24,16,.28)', .45) : '') +
    // свет факела по правому рукаву (пластина); В BARE-КОПИИ СНЯТА — полоса на
    // голой руке читалась как «след от куртки» (фидбек круга 143);
    // КРУГ 146: полоса сдвинута вместе с рукой (+0.6)
    (bare ? '' : body2('M58.2,60 Q60,68 60.4,74 Q60.7,78 60.6,80.6 L59.5,80.4 Q59.6,74 59,68 Q58.5,63.4 57.5,60.4 Z', 'rgba(122,88,46,.2)')) +
    (bare ? '' : strand('M58.6,79.8 Q60.4,80.6 62.2,79.6', STITCH, .5)) +
    // КРУГ 150: кисть НА ОСИ запястья (+1.4 по x, зеркально левой)
    body2('M61.9,80.8 Q59.9,80.2 58.7,81.8 Q58.3,84 59.5,85.4 Q61.5,86 62.6,84.6 Q63.0,82.4 61.9,80.8 Z', SKIN) +
    strand('M62.0,85 Q62.2,87.2 62.6,88.8', SKIN, .9) +
    strand('M60.7,85.4 Q60.7,87.6 60.9,89.2', SKIN, .9) +
    strand('M59.4,85.2 Q59.0,87.4 58.8,88.8', SKIN, .9) +
    strand('M62.6,82.6 Q63.7,83.4 64.1,84.6', SKIN, .9) +
    strand('M61.8,84.7 Q60.6,85.3 59.4,84.9', 'rgba(58,24,16,.4)', .35) +
    strand('M61.9,85.6 Q62.0,86.8 62.2,87.8', 'rgba(58,24,16,.3)', .3) +
    strand('M62.7,88.5 l.1,.5 M61.1,88.9 l0,.5 M59.0,88.5 l-.1,.4', NAIL, .55) +
    // КРУГ 145: в bare rim СНЯТ (канон §2); КРУГ 146/150: под новые кромки
    (bare ? '' : rim('M58.9,55.4 Q61.4,65.5 61.9,73 Q62.4,78 62.4,81.2', .4)) +
    '</g>';

  const TIEFLING = (bare = false, bigChest = false) =>
    // КРУГ 159: baldric ПОСЛЕ головы — ремешок спереди шеи (раньше шея
    // перекрывала его верх); пояс после лямки (низ под поясом, круг 143);
    // тёплый rim после пояса (правая кромка торса пересекает пояс, как
    // раньше); холодный rimC — внутри TORSO (под передними прядями волос)
    sh(24) + TAIL() + LEGS(bare) + TORSO(bare, bigChest) + HEAD(bare) +
    BALDRIC(bare) + WAISTBELT() + (bare ? '' : TORSO_RIM()) + ARMS(bare);

  const ART = {
    // круг 141: девушка-тифлинг с нуля по лору — ключ интеграции
    'tiefling': () => TIEFLING(),
    // круг 142: копия без корсажа (прецедент bare-копий круга 107: копия
    // РЯДОМ с оригиналом, флаг в билдере, оригинал байт-в-байт)
    'tiefling-bare': () => TIEFLING(true),
    // круг 151: копия с чашей ×2 (директива «создай третью карточку (копию),
    // и увеличь на ней грудь в два раза») — рецептура та же, параметры свода
    // удвоены; два первых ключа байт-в-байт (второй флаг по умолчанию false)
    'tiefling-bare-x2': () => TIEFLING(true, true)
  };

  return {
    has: k => !!ART[k],
    inner: k => (ART[k] ? ART[k]() : ''),
    keys: Object.keys(ART),
    viewBox: '0 0 100 140'
  };
})();
window.SpritesTiefling = SpritesTiefling;// ---- TIEFLING OVERRIDE (v=20261225k): key 'tiefling' ADDED (tavern visitor card #2,
(function () {
  var CUR5 = ['tiefling'];
  var MODS5 = [window.SpritesTiefling].filter(Boolean);
  var NEW5 = {};
  for (var i = 0; i < CUR5.length; i++) {
    var k = CUR5[i];
    for (var j = 0; j < MODS5.length; j++) {
      if (MODS5[j].has(k)) { NEW5[k] = MODS5[j].inner(k); break; }
    }
  }
  var prevHas5 = Sprites.has, prevInner5 = Sprites.inner, prevSvg5 = Sprites.svg;
  Sprites.has = function (k) { return NEW5[k] !== undefined || prevHas5(k); };
  Sprites.inner = function (k) { return NEW5[k] !== undefined ? NEW5[k] : prevInner5(k); };
  Sprites.svg = function (k, cls) {
    if (NEW5[k] !== undefined) {
      return '<svg class="dd-sp ' + (cls || '') + '" viewBox="0 0 100 140" preserveAspectRatio="xMidYMax meet">' + NEW5[k] + '</svg>';
    }
    return prevSvg5(k, cls);
  };
})();