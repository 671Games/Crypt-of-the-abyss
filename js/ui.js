'use strict';
// ═══ СКЛЕП БЕЗДНЫ — ui.js ═══
// Экраны, сцена, модалки и плеер событий движка со ступенчатыми таймингами.
(function () {
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));

  // ─── globals ───
  let S = null;                 // состояние движка
  let busy = false;             // идёт проигрывание событий
  let visHeroHp = null;         // v=20261215r: промежуточный hp героя во время проигрывания
  let visAllyHp = null;         // v=20261224l: то же для напарницы (удары врага по ней — 'allyHit')
  let visAllyHp2 = null;        // v=20261224m: то же для ВТОРОЙ эльфийки (наёмная + квестовая)
  let speed = 1;                // 1 | 2.2 | 0 (мгновенно)
  let targetUid = null;         // выбранная цель
  let smiteOn = false;          // паладин: кара на выстрел
  let popupFor = null;          // какая панель открыта
  let lvlQueue = [];            // отложенные модалки левелапа
  const lastPos = {};           // последние позиции юнитов (для всплывашек после смерти)
  let tdExitOpen = false;       // зал трёх дверей: центральная дверь открыта после выхода из секции
                                // (визуально, в сейв не пишется — состояние секции не хранится)

  const SAVE_KEY = 'dnd-crypt-save-v1';
  const ROOM_RU = { combat: 'Бой', boss: 'БОСС', sanctuary: 'Святилище', chest: 'Сундук', merchant: 'Торговец', fountain: 'Фонтан', vault: 'Сокровищница', secret: 'Засада', three_doors: 'Три двери', sectioncombat: 'Коридор', miniboss: '⚔ Мини-босс', keychest: 'Тайник', slot: 'Азартный зал', coffinboss: '⚰ Гробница лорда', caveevent: 'У входа в пещеру', well: 'Колодец', caveboss: '⚠ Логово матриарха', cavetreasure: 'Сокровищница пещеры' };
  const ITEM_ICO = { weapon: '⚔️', armor: '🥋', shield: '🛡️', potion: '🧪', scroll: '📜', cloak: '🧥', ring: '💍', talisman: '🧿', key: '🗝️' };
  const KIND_RU = { weapon: 'Оружие', armor: 'Доспех', shield: 'Щит', potion: 'Зелье', scroll: 'Свиток', cloak: 'Плащ', ring: 'Кольцо', talisman: 'Талисман', key: 'Ключ' };
  const SLOT_RU = { weapon: 'Оружие', armor: 'Доспех', shield: 'Щит', cloak: 'Плащ', ring: 'Кольцо' };
  const DMG_CLS = { fire: 'fire', cold: 'cold', necrotic: 'necrotic', poison: 'poison', radiant: 'radiant', psychic: 'psychic', thunder: 'thunder', acid: 'acid', lightning: 'lightning' };
  // назывательные типы урона для карточек врагов (DMG_RU движка — в творительном падеже, для хроники)
  const DMG_NOM = { slashing: 'рубящий', piercing: 'колющий', bludgeoning: 'дробящий', fire: 'огонь', cold: 'холод', necrotic: 'некротический', psychic: 'психический', poison: 'яд', thunder: 'гром', lightning: 'молния', radiant: 'излучение', acid: 'кислота', force: 'силовой' };
  const ABILS = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
  // покупка очков (point buy d20): бюджет 27, значения 8–15
  const POINT_BUY = 27;
  const POINT_COST = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };
  const ABIL_DESC = {
    str: 'ближний бой оружием: шанс попадания и урон',
    dex: 'класс доспеха (КД); рапиры, кинжалы и луки: атака и урон от ЛОВ (если она выше СИЛ); спасбросок от дыхания',
    con: 'хиты; спасброски от яда, паралича и каменного взгляда',
    int: 'зелья: к их лечению добавляется модификатор ИНТ',
    wis: 'спасбросок от завораживающей песни гарпий',
    cha: 'магия: бросок атаки заклинанием, урон заклинаний и их сложность (СЛ); кара паладина и чтение свитков',
  };
  function pointCost(v) { return POINT_COST[v] != null ? POINT_COST[v] : 0; }
  function pointsSpent(assign) {
    let s = 0;
    ABILS.forEach(a => { s += pointCost(assign[a]); });
    return s;
  }
  const CLASS_PRESET = {
    fighter: { str: 15, con: 14, dex: 13, wis: 12, cha: 10, int: 8 },
    paladin: { str: 15, cha: 14, con: 13, dex: 12, wis: 10, int: 8 },
    rogue: { dex: 15, con: 14, int: 13, str: 12, wis: 10, cha: 8 },
    bard: { cha: 15, dex: 14, con: 13, wis: 12, int: 10, str: 8 },
    sorcerer: { cha: 15, con: 14, dex: 13, wis: 12, int: 10, str: 8 },
  };

  const fmtB = b => (b >= 0 ? '+' + b : '−' + Math.abs(b));
  const sleep = ms => new Promise(r => setTimeout(r, speed ? ms / speed : 0));
  const dmgCls = t => DMG_CLS[t] || 'physical';
  const itemIcon = it => ITEM_ICO[it.kind] || '❓';
  const rarCls = it => (it && it.rarity === 'unique') ? 'rar-unique' : (it && it.rarity === 'rare') ? 'rar-rare' : '';

  const REC_KEY = 'dnd-crypt-records-v1';
  function slotKey(cls) { return SAVE_KEY + '-' + cls; }
  function saveGame() {
    if (!S || S.phase === 'dead') return;
    try { localStorage.setItem(slotKey(S.cls), Engine.serialize(S)); } catch (e) { /* нет места — не беда */ }
    touchRecords(S, false, false);
  }
  function loadSlot(cls) {
    try {
      const j = localStorage.getItem(slotKey(cls));
      if (!j) return null;
      const st = Engine.deserialize(j);
      return (st && st.ver === 1) ? st : null;
    } catch (e) { return null; }
  }
  function clearSlot(cls) { try { localStorage.removeItem(slotKey(cls)); } catch (e) { } }
  function hasSlot(cls) { return !!loadSlot(cls); }
  // старый одиночный сейв → переезжает в слот своего класса (однократно при загрузке)
  function migrateOldSave() {
    try {
      const old = localStorage.getItem(SAVE_KEY);
      if (!old) return;
      let cls = 'fighter';
      try { const st = JSON.parse(old); if (st && st.cls && CLASSES[st.cls]) cls = st.cls; } catch (e) { }
      if (!localStorage.getItem(slotKey(cls))) localStorage.setItem(slotKey(cls), old);
      localStorage.removeItem(SAVE_KEY);
    } catch (e) { try { localStorage.removeItem(SAVE_KEY); } catch (e2) { } }
  }
  // рекорды: лучшие результаты по классу; слот после смерти пустеет, запись остаётся
  function loadRecords() { try { return JSON.parse(localStorage.getItem(REC_KEY)) || {}; } catch (e) { return {}; } }
  function touchRecords(st, died, newRun) {
    try {
      const recs = loadRecords();
      const r = recs[st.cls] || (recs[st.cls] = {});
      r.runs = r.runs || 0; r.deaths = r.deaths || 0;
      if (newRun) r.runs += 1;
      if (died) r.deaths += 1;
      if (st.level >= (r.bestLevel || 0)) { r.bestHero = st.name; }
      r.bestLevel = Math.max(r.bestLevel || 0, st.level);
      r.bestRoom = Math.max(r.bestRoom || 0, st.room);
      r.bestGold = Math.max(r.bestGold || 0, st.goldEarned || 0);
      r.bestKills = Math.max(r.bestKills || 0, st.kills || 0);
      r.lastHero = st.name; r.lastLevel = st.level; r.lastRoom = st.room;
      localStorage.setItem(REC_KEY, JSON.stringify(recs));
    } catch (e) { }
  }

  // ─── экраны / модалки / тост ───
  function showScreen(id) {
    ['scr-title', 'scr-create', 'scr-tavern', 'scr-game', 'scr-death'].forEach(s => $('#' + s).classList.toggle('hidden', s !== id));
    // музыка следует за экраном (music.js): этаж/тип комнаты берём из текущего состояния
    Music.screen(id, S && S.floor, S && S.roomType);
  }
  function openModal(id) { $('#' + id).classList.remove('hidden'); }
  function closeModal(id) { $('#' + id).classList.add('hidden'); hideItemTip(); }
  function anyModalOpen() { return $$('.modal').some(m => !m.classList.contains('hidden')); }

  let toastTimer = null;
  function toast(msg, ms) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add('hidden'), ms || 2200);
  }

  function lootPopup(ev) {
    const host = $('#popups');
    const d = document.createElement('div');
    d.className = 'loot-card';
    d.innerHTML = `<div class="lc-top"><span class="lc-ico">${itemIcon(ev.item)}</span>` +
      `<span class="lc-name ${rarCls(ev.item)}">${Engine.itemName(ev.item)}</span></div>` +
      `<div class="lc-desc">${Engine.itemDesc(ev.item)}</div>` +
      `<div class="lc-from">добыто: ${ev.from || '—'}</div>`;
    host.appendChild(d);
    while (host.children.length > 4) host.firstChild.remove();
    setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 500); }, 3200);
  }

  // ─── выпадающая панель (умения / предметы) ───
  function showPopup(anchor, items, key, below) {
    const p = $('#pop-panel');
    p.innerHTML = '';
    if (!items.length) p.innerHTML = '<div class="inv-empty">— пусто —</div>';
    items.forEach(it => {
      const b = document.createElement('button');
      b.className = 'pp-item';
      b.disabled = !!it.disabled;
      b.innerHTML = `<span class="pp-name">${it.label}${it.tag ? `<span class="pp-tag">${it.tag}</span>` : ''}</span>` +
        (it.desc ? `<div class="pp-desc">${it.desc}</div>` : '');
      b.onclick = () => { if (it.onClick) it.onClick(); };
      p.appendChild(b);
    });
    const r = anchor.getBoundingClientRect();
    const pw = Math.min(430, Math.round(window.innerWidth * 0.94));
    p.style.width = pw + 'px';
    p.style.left = Math.max(8, Math.min(r.left, window.innerWidth - pw - 8)) + 'px';
    p.classList.remove('hidden');
    const ph = p.offsetHeight;
    if (below) {   // карточка врага — ниже плиты
      let top = r.bottom + 8;
      if (top + ph > window.innerHeight - 8) top = Math.max(8, window.innerHeight - ph - 8);
      p.style.top = top + 'px'; p.style.bottom = 'auto';
    } else {
      let bot = window.innerHeight - r.top + 8;
      bot = Math.min(bot, window.innerHeight - ph - 8);
      p.style.bottom = Math.max(8, bot) + 'px'; p.style.top = 'auto';
    }
    popupFor = key;
  }
  function closePopup() { $('#pop-panel').classList.add('hidden'); popupFor = null; }

  let tipFor = null;
  function showItemTip(sl) {
    const it = findItem(S.eq[sl.dataset.slot]);
    if (!it) { hideItemTip(); return; }
    if (tipFor === sl) return;
    tipFor = sl;
    const t = $('#item-tip');
    t.innerHTML =
      `<div class="it-name ${rarCls(it)}">${itemIcon(it)} ${Engine.itemName(it)}</div>` +
      `<div class="it-kind">${KIND_RU[it.kind] || it.kind}</div>` +
      `<div class="it-desc">${Engine.itemDesc(it)}</div>` +
      (Engine.itemValue(it) ? `<div class="it-val">💰 ${Engine.itemValue(it)} зол.</div>` : '');
    t.classList.remove('hidden');
    const r = sl.getBoundingClientRect();
    const tw = t.offsetWidth, th = t.offsetHeight;
    let x = r.right + 10;                       // справа от слота, если влезает
    if (x + tw > window.innerWidth - 8) x = r.left - tw - 10;
    if (x < 8) x = 8;
    let y = Math.min(r.top, window.innerHeight - th - 8);
    if (y < 8) y = 8;
    t.style.left = x + 'px';
    t.style.top = y + 'px';
  }
  function hideItemTip() {
    if (!tipFor) return;
    tipFor = null;
    $('#item-tip').classList.add('hidden');
  }
  document.addEventListener('mouseover', (e) => {
    const sl = e.target && e.target.closest ? e.target.closest('.doll-slot.filled') : null;
    if (sl) showItemTip(sl); else hideItemTip();
  });
  document.addEventListener('scroll', hideItemTip, true);

  // ═══ СОЗДАНИЕ ГЕРОЯ ═══
  let creCls = null;
  let creAssign = Object.assign({}, CLASS_PRESET.fighter);
  let creGender = 'm';

  function renderCre() {
    // карточки классов
    const grid = $('#cls-grid');
    grid.innerHTML = '';
    Object.keys(CLASSES).forEach(id => {
      const c = CLASSES[id];
      const d = document.createElement('div');
      d.className = 'cls-card' + (creCls === id ? ' sel' : '');
      const featLvl = c.features.map(f => f.lvl).sort((a, b) => a - b);
      d.innerHTML =
        `<div class="cc-top"><span class="cc-ico">${c.ico}</span><span class="cc-name">${c.name}</span></div>` +
        `<div class="cc-tag">${c.tagline}</div>` +
        `<div class="cc-desc">${c.desc}</div>` +
        `<div class="cc-meta">кость хитов d${c.hd} · спасброски: ${c.saves.map(a => ABIL_SHORT[a]).join(', ')} · умения: ${featLvl.join(', ')} ур.</div>`;
      d.onclick = () => {
        creCls = id;
        creAssign = Object.assign({}, CLASS_PRESET[id]);
        renderCre();
      };
      grid.appendChild(d);
    });
    // характеристики: покупка очков за фиксированный бюджет
    const list = $('#abil-list');
    list.innerHTML = '';
    const left = POINT_BUY - pointsSpent(creAssign);
    ABILS.forEach(ab => {
      const row = document.createElement('div');
      row.className = 'abil-row';
      const v = creAssign[ab];
      const m = mod(v);
      const prof = creCls && CLASSES[creCls].saves.includes(ab) ? ' ★' : '';
      const canUp = v < 15 && left >= pointCost(v + 1) - pointCost(v);
      row.innerHTML =
        `<span class="ab-name">${ABIL_SHORT[ab]}</span>` +
        `<button class="ab-step" data-ab="${ab}" data-dir="-1"${v > 8 ? '' : ' disabled'}>−</button>` +
        `<b class="ab-val">${v}</b>` +
        `<button class="ab-step" data-ab="${ab}" data-dir="1"${canUp ? '' : ' disabled'}>+</button>` +
        `<span class="ab-mod ${m > 0 ? 'pos' : m < 0 ? 'neg' : 'zero'}">${fmtB(m)}</span>` +
        `<span class="ab-save">${prof}</span>` +
        `<span class="ab-desc">${ABIL_DESC[ab]}</span>`;
      list.appendChild(row);
    });
    $$('#abil-list .ab-step').forEach(btn => {
      btn.onclick = () => {
        const ab = btn.dataset.ab;
        const v = creAssign[ab];
        const dir = parseInt(btn.dataset.dir, 10);
        if (dir < 0 && v > 8) creAssign[ab] = v - 1;
        if (dir > 0 && v < 15) {
          const step = pointCost(v + 1) - pointCost(v);
          if (POINT_BUY - pointsSpent(creAssign) >= step) creAssign[ab] = v + 1;
        }
        renderCre();
      };
    });
    $('#abil-hint').textContent = '— покупка очков: ' + left + ' из ' + POINT_BUY + ' осталось (★ — спасброски класса)';
    // деталей класса
    const det = $('#cls-detail');
    if (!creCls) {
      det.innerHTML = '<div class="empty">Выберите класс — здесь появятся умения и таблицы ячеек.</div>';
    } else {
      const c = CLASSES[creCls];
      let h = `<h4>${c.ico} ${c.name} — ${c.tagline}</h4><div class="feat">${c.desc}</div>`;
      h += '<h4>Умения</h4>';
      c.features.forEach(f => {
        const actRu = f.act === 'bonus' ? 'бонусное действие'
          : f.act === 'free' ? 'бесплатно'
            : f.act === 'passive' ? 'пассивное'
              : f.act === 'onhit' ? 'при попадании'
                : f.act === 'reaction' ? 'реакция (авто)' : 'действие';
        h += `<div class="feat"><b>${f.name}</b> <span class="lvl">(${f.lvl} ур., ${actRu})</span><br>${f.desc}</div>`;
      });
      const slotKeys = Object.keys(c.slots);
      if (slotKeys.length) {
        h += '<h4>Ячейки заклинаний</h4><table class="slots-tbl"><tr><th>Ур.</th>' +
          [0, 1, 2].map(i => `<th>${i + 1}-й круг</th>`).join('') + '</tr>';
        for (let L = 1; L <= 5; L++) {
          const sl = c.slots[L] || [0, 0, 0];
          h += `<tr><td>${L}</td>${[0, 1, 2].map(i => `<td>${sl[i] || '—'}</td>`).join('')}</tr>`;
        }
        h += '</table>';
      } else if (Object.keys(c.spells).length) {
        h += '<div class="feat empty">Заклинаний нет.</div>';
      }
      det.innerHTML = h;
    }
    // пол героя
    $('#btn-gender-m').classList.toggle('sel', creGender === 'm');
    $('#btn-gender-f').classList.toggle('sel', creGender === 'f');
    // у класса уже есть поход — предупреждаем про перезапись слота
    $('#cre-slot-warn').classList.toggle('hidden', !(creCls && hasSlot(creCls)));
    $('#btn-start-run').disabled = !creCls;
  }

  function startRun() {
    if (!creCls) return;
    const name = ($('#inp-name').value || '').trim() || 'Безымянный';
    S = Engine.newGame({
      cls: creCls, name, gender: creGender,
      stats: Object.assign({}, creAssign),
      seed: (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) | 0,
    });
    clearSlot(S.cls);                 // слот класса перезаписывается новым походом
    touchRecords(S, false, true);     // +1 экспедиция в книге рекордов
    tdExitOpen = false;
    showTavern('intro');
  }

  let tavernMode = null;
  let congratsIdx = 0;
  const TAVERN_NPC = {
    'Трактирщик Бран': 'tavernkeeper', 'Кузнец Грум': 'smith', 'Стражник Тихон': 'guard',
    'Травница Марта': 'herbalist', 'Ребёнок': 'child',
  };
  function showTavern(mode) {
    tavernMode = mode;
    congratsIdx = 0;
    const tbg = document.querySelector('.tavern-bg');        // сцена таверны (v=20261213b) — один раз
    if (tbg && !tbg.querySelector('.tv-scene')) tbg.insertAdjacentHTML('afterbegin', Sprites.tavernScene());
    if (tbg && !tbg.querySelector('#tv-figs')) {
      tbg.insertAdjacentHTML('beforeend',
        '<svg id="tv-figs" class="tv-figs" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg>');
    }
    const vExist = tbg ? tbg.querySelector('.tavern-visitor') : null;
    if (mode === 'congrats') {
      if (vExist) vExist.remove();
    } else if (tbg && !vExist && S && S.dragonSlain) {
      tbg.insertAdjacentHTML('beforeend',
        '<div class="tavern-visitor" id="tv-visitor">' +
        Sprites.svg('human-sword', 'tn-sp') +
        '<div class="tn-name">Посетитель таверны</div></div>');
      const vEl = document.getElementById('tv-visitor');
      if (vEl) vEl.addEventListener('click', tavernVisitorTalk);
    }
    const tExist = tbg ? tbg.querySelector('.tavern-tiefling') : null;
    if (mode === 'congrats') {
      if (tExist) tExist.remove();
    } else if (tbg && !tExist && S && S.dragonSlain) {
      tbg.insertAdjacentHTML('beforeend',
        '<div class="tavern-visitor tavern-tiefling" id="tv-tiefling">' +
        Sprites.svg('tiefling', 'tn-sp') +
        '<div class="tn-name">Тифлинка-путница</div></div>');
      const tEl = document.getElementById('tv-tiefling');
      if (tEl) tEl.addEventListener('click', tavernTieflingTalk);
    }
    applyTavernSceneFit();   // v=20261225g: кадрирование сцены под MQ (meet/slice)
    renderTavern();
    showScreen('scr-tavern');
  }
  // Реплика посетительницы (v=20261225a): клик — комикс-облачко над ней; время жизни свой
  // таймер 5200 мс (правило читаемости 24t/24u: темпом НЕ масштабируется); повторный клик
  // пока облачко висит — игнорируется
  function tavernVisitorTalk() {
    const v = document.getElementById('tv-visitor');
    if (!v || v.querySelector('.tv-bubble')) return;
    const b = document.createElement('div');
    b.className = 'tv-bubble';
    b.textContent = 'Когда-нибудь и я стану искателем приключений.';
    v.appendChild(b);
    setTimeout(() => b.remove(), 5200);
  }
  // Реплика тифлинки-путницы (v=20261225k): механика та же, что у tavernVisitorTalk
  // (комикс-облачко, время жизни 5200 мс свой таймер, повторный клик игнорируется)
  // v=26q: диалог тифлинки — состояние-машина квеста «Прах древнего вампира»:
  // нет квеста → предложить; прах в сумке → сдать (награда rare); сдан, не нанята → найм
  // (50% золота, имя Антагрия); нанята → флейвор. Кнопки в облачке действуют сразу.
  function tavernTieflingTalk() {
    const v = document.getElementById('tv-tiefling');
    if (!v || v.querySelector('.tv-bubble')) return;
    const b = document.createElement('div');
    b.className = 'tv-bubble';
    const bs = 'display:block;margin:6px auto 0;font:600 12px Georgia,serif;color:#140d1d;background:#a98fd6;border:0;border-radius:6px;padding:4px 12px;cursor:pointer;';
    const showErr = m => { b.innerHTML = '<div>' + m + '</div>'; };
    const q = S.tfQuest;
    const hired = Engine.hiredCompanion(S, 'warlock');
    const hasDust = S.inv.some(i => i.kind === 'quest' && i.id === 'vampdust');
    if (q && q.done) {
      if (hired) {
        renderAllyDismiss('warlock', 'Антагрия');
      } else {
        renderAllyHire('warlock', 'Антагрия');
      }
      openModal('modal-ally-hire');
      return;
    }
    let text = '';
    const acts = [];
    if (!q) {
      text = 'Привет, ты исследуешь подземелье? Принеси мне прах древнего вампира, и я тебя вознагражу.';
      acts.push(['Взять квест', () => { const r = Engine.tieflingAcceptQuest(S); if (r.ok) { saveGame(); b.remove(); renderTavern(); } else showErr(r.err); }]);
    } else if (hasDust) {
      text = 'Спасибо за помощь! Вот награда за труды.';
      acts.push(['Отдать прах', () => { const r = Engine.tieflingTurnIn(S); if (r.ok) { saveGame(); b.remove(); renderTavern(); } else showErr(r.err); }]);
    } else {
      text = 'Прах древнего вампира... ты ещё не принёс его?';
    }
    b.innerHTML = '<div>' + text + '</div>' + acts.map((a, i) => '<button class="tv-b" data-i="' + i + '" style="' + bs + '">' + a[0] + '</button>').join('');
    v.appendChild(b);
    b.querySelectorAll('.tv-b').forEach(btn => btn.addEventListener('click', () => acts[+btn.dataset.i][1]()));
    setTimeout(() => { if (b.isConnected) b.remove(); }, 9000);
  }
  function tavernFig(key, x, feetY, s, rx, label, hint) {
    return '<ellipse cx="' + x + '" cy="' + (feetY + 2) + '" rx="' + rx + '" ry="3.6" fill="#120c06" opacity=".5"/>' +
      '<g transform="translate(' + (x - 50 * s).toFixed(1) + ',' + (feetY - 140 * s).toFixed(1) + ') scale(' + s + ')">' + Sprites.inner(key) + '</g>' +
      '<text x="' + x + '" y="' + (feetY + 11) + '" text-anchor="middle" font-size="9" fill="#d8c8a8" opacity=".55">' + label + '</text>' +
      (hint ? '<text x="' + x + '" y="' + (feetY + 19) + '" text-anchor="middle" font-size="7" fill="#e8c46a" opacity=".5">' + hint + '</text>' : '');
  }
  // Дубль барной стойки (круг 129): поверх ног фигуры - столешница, фасад, вертикали,
  // кружка, доска и свеча с dd-flame (keyframes ddFlicker в css/style.css)
  const TAVERN_BAR_OVER = '<rect x="504" y="196" width="136" height="9" fill="#33240f"/>' +
    '<rect x="508" y="205" width="132" height="51" fill="#241a0e"/>' +
    '<rect x="508" y="205" width="132" height="4" fill="#120c06"/>' +
    '<path d="M526,209 V256 M548,209 V256 M570,209 V256 M592,209 V256 M614,209 V256" stroke="#120c06" stroke-width="2" fill="none"/>' +
    '<rect x="518" y="184" width="9" height="12" rx="2" fill="#3a2f1c"/><path d="M527,187 q5,1 5,5 q0,4 -5,5" stroke="#3a2f1c" stroke-width="2" fill="none"/>' +
    '<rect x="540" y="188" width="24" height="8" rx="1" fill="#2a2114" transform="rotate(-4 552 192)"/>' +
    '<rect x="596" y="180" width="4" height="16" fill="#3a2f1c"/><g class="dd-flame"><path d="M598,180 Q596.4,175.6 598,172 Q599.6,175.6 598,180 Z" fill="#ffd05a"/></g>';
  const TV_NARROW_MQ = window.matchMedia ? window.matchMedia('(max-width: 900px)') : null;
  function applyTavernSceneFit() {
    const par = TV_NARROW_MQ && TV_NARROW_MQ.matches ? 'xMidYMid meet' : 'xMidYMid slice';
    document.querySelectorAll('.tv-scene, #tv-figs').forEach(s => s.setAttribute('preserveAspectRatio', par));
  }
  if (TV_NARROW_MQ && TV_NARROW_MQ.addEventListener) {
    TV_NARROW_MQ.addEventListener('change', applyTavernSceneFit);
  }
  function tavernFigBar(key, x, s, label) {
    const feetY = 250;
    const headTop = feetY - 61.2 * (s / 0.525);
    return '<g class="tavern-branch-fig">' +
      '<g transform="translate(' + (x - 50 * s).toFixed(1) + ',' + (feetY - 140 * s).toFixed(1) + ') scale(' + s + ')">' + Sprites.inner(key) + '</g>' +
      TAVERN_BAR_OVER +
      '<text x="' + x + '" y="' + (headTop - 5).toFixed(1) + '" text-anchor="middle" font-size="9" fill="#d8c8a8" opacity=".55">' + label + '</text>' +
      '</g>';
  }
  function renderTavernFigs(mode) {
    const figs = document.getElementById('tv-figs');
    if (!figs) return;
    let h = '';
    if (mode === 'congrats') {
      h += tavernFig('smith', 197, 298, .7547, 23, 'Грум');
      h += tavernFig('guard', 292, 298, .7547, 23, 'Тихон');
      h += tavernFig('herbalist', 387, 298, .7547, 23, 'Марта');
      h += tavernFig('child', 470, 298, .6829, 21, 'Ребёнок');
      h += tavernFigBar('tavernkeeper', 560, .7547, 'Бран');
    } else {
      if (mode === 'rest') {
        [['militia', 'elf-militia', 280], ['crimson', 'elf-crimson', 360]].forEach(m => {
          const kind = m[0], sprite = m[1];
          const spot = Engine.tavernSpot(S, kind);
          if (!spot) return;
          const name = spot.name;
          const inParty = spot.inParty;
          const hint = inParty ? 'клик — уволить' : 'наём спутницы';
          h += '<g class="tavern-spot-fig' + (inParty ? ' in-party' : '') + '" data-kind="' + kind + '" data-name="' + name + '">' +
            tavernFig(sprite, m[2], 270, .8086, 25, '🧝 ' + name, hint) + '</g>';
        });
      }
      h += tavernFigBar('tavernkeeper', 560, mode === 'rest' ? .8086 : .7906, 'Трактирщик Бран');
    }
    figs.innerHTML = h;
    // клики как в 24m/24n: найм / увольнение (модалка modal-ally-hire)
    figs.querySelectorAll('.tavern-spot-fig').forEach(el => {
      el.style.cursor = 'pointer';
      el.addEventListener('click', () => {
        if (el.classList.contains('in-party')) renderAllyDismiss(el.dataset.kind, el.dataset.name);
        else renderAllyHire(el.dataset.kind, el.dataset.name);
        openModal('modal-ally-hire');
      });
    });
    figs.querySelectorAll('.tavern-branch-fig').forEach(el => {
      el.style.cursor = 'pointer';
      el.addEventListener('click', () => {
        const bg = document.querySelector('.tavern-bg');
        if (!bg || bg.querySelector('.tv-branch-bubble')) return;
        const b = document.createElement('div');
        b.className = 'tv-bubble tv-branch-bubble';
        b.textContent = 'Уже вернулся? Присядь, отдохни';
        const m = figs.getScreenCTM();
        if (m) {
          const p = figs.createSVGPoint();
          p.x = 560; p.y = 132;
          const sp = p.matrixTransform(m);
          const r = bg.getBoundingClientRect();
          b.style.left = (sp.x - r.left) + 'px';
          b.style.top = (sp.y - r.top - 8) + 'px';
          b.style.bottom = 'auto';
          b.style.transform = 'translate(-50%,-100%)';
        }
        b.style.zIndex = '5';
        bg.appendChild(b);
        setTimeout(() => { if (b.isConnected) b.remove(); }, 5200);
      });
    });
  }
  function renderTavern() {
    const box = $('#tavern-body');
    if (!box) return;
    const scrT = document.getElementById('scr-tavern');
    if (scrT) {
      scrT.classList.remove('tv-mode-intro', 'tv-mode-rest', 'tv-mode-congrats', 'tv-mode-final');
      scrT.classList.add(tavernMode === 'congrats' && congratsIdx >= TAVERN_CONGRATS.length
        ? 'tv-mode-final' : 'tv-mode-' + tavernMode);
    }
    let h = '';
    if (tavernMode === 'intro') {
      // v=20261225e: НПС-ряд убран в SVG-оверлей #tv-figs (renderTavernFigs ниже)
      h = '<div class="tv-title">Таверна у ворот подземелья</div>' +
        `<div class="tv-speech"><b>${TAVERN_INTRO.who}:</b> «${TAVERN_INTRO.line}»</div>` +
        '<div class="title-btns"><button class="btn gold big" id="tv-go">⚔ Вперёд!</button></div>';
    } else if (tavernMode === 'rest') {
      // торговец без своего спрайта — не ставим рядом Брана (фолбэк нарисовал бы двойника);
      // он доступен кнопкой «🛒 Торговец»
      // v=20261225e: НПС-ряд убран в SVG-оверлей #tv-figs (renderTavernFigs ниже)
      h = '<div class="tv-title">Таверна · этаж ' + (S ? S.floor : '?') + '</div>' +
        '<div class="tv-speech"><b>Трактирщик Бран:</b> «Отдыхай, искатель. Очаг тёплый, кружка не пустая, торговец при деле всегда. Вернёшься в подземелье — выберешь этаж сам».</div>' +
        '<div class="title-btns">' +
        '<button class="btn gold big" id="tv-back">⚔ Вернуться в подземелье</button>' +
        '<button class="btn" id="tv-shop">🛒 Торговец</button>' +
        '<button class="btn" id="tv-rest">🔥 Привал</button>' +
        '<button class="btn" id="tv-inv">🎒 Инвентарь</button>' +
        '</div>';
    } else if (tavernMode === 'congrats') {
      if (congratsIdx < TAVERN_CONGRATS.length) {
        const line = TAVERN_CONGRATS[congratsIdx];
        // v=20261225e: НПС-ряд убран в SVG-оверлей #tv-figs (круг 125: ряд из четверых)
        h = '<div class="tv-title">Город встречает героя</div>' +
          `<div class="tv-speech"><b>${line.who}:</b> «${line.line}»</div>` +
          `<div class="title-btns"><button class="btn gold big" id="tv-next">${congratsIdx + 1 < TAVERN_CONGRATS.length ? 'Дальше ▸' : '🏆 Финал'}</button></div>`;
      } else {
        // v=20261225e: НПС-ряд убран в SVG-оверлей #tv-figs (круг 129: ряд на полу + Бран за баром)
        h = '<div class="tv-title tv-win">🏆 ПОБЕДА</div>' +
          (S ? '<div class="tv-stats">' +
            `<div class="ds"><b>${S.room}</b><span>комнат пройдено</span></div>` +
            `<div class="ds"><b>${S.kills}</b><span>тварей упокоено</span></div>` +
            `<div class="ds"><b>${S.goldEarned}</b><span>золота добыто</span></div>` +
            `<div class="ds"><b>${S.level}</b><span>уровень героя</span></div>` +
            '</div>' : '') +
          '<div class="tv-final">Древний Белый Дракон повержен, сокровища найдены, а имя вашего героя ' +
          'навсегда вошло в мифы и легенды. Теперь можно уйти на заслуженный отдых, или продолжить поход, новые сокровища склепа всё ещё ждут...</div>' +
          '<div class="title-btns"><button class="btn gold big" id="tv-title">На титульный экран</button></div>';
      }
    }
    box.innerHTML = h;
    // v=20261225e: слои НПС рисует SVG-оверлей #tv-figs; клики по наёмницам
    // (найм/увольнение, 24m/24n) вешаются внутри renderTavernFigs
    renderTavernFigs(tavernMode);
    const go = $('#tv-go');
    if (go) go.onclick = tavernGo;
    const back = $('#tv-back');
    if (back) back.onclick = () => { renderPicker(); openModal('modal-picker'); };
    const shop = $('#tv-shop');
    if (shop) shop.onclick = () => { renderShop(); openModal('modal-shop'); };
    const rest = $('#tv-rest');
    if (rest) rest.onclick = () => { renderRest(); openModal('modal-rest'); };
    const inv = $('#tv-inv');
    if (inv) inv.onclick = () => { renderInv(); openModal('modal-inv'); };
    const next = $('#tv-next');
    if (next) next.onclick = () => { congratsIdx++; renderTavern(); };
    const fin = $('#tv-title');
    if (fin) fin.onclick = () => { showScreen('scr-title'); refreshTitle(); };
  }
  // «Вперёд!» в таверне начала — вход в подземелье (этаж 1, комната 1)
  function tavernGo() {
    showScreen('scr-game');
    beginGameplay();
    const evs = Engine.enterRoom(S);
    playAll(evs).then(() => pump()).then(saveGame);
  }
  function renderAllyHire(kind, name) {
    const body = $('#allyhire-body');
    if (!body || !S) return;
    const kb = ALLY.kinds[kind];
    const isWl = kind === 'warlock';
    const emo = isWl ? '🔮' : '🧝';
    // v=20261224n: заголовок модалки по режиму (наём / увольнение) — иначе на увольнении висит «Найм»
    const h2 = $('#modal-ally-hire h2');
    if (h2) h2.textContent = emo + ' Найм спутницы';
    const price = Engine.hirePrice(S, kind);
    const cur = [S.ally, S.ally2].find(a => a && a.source === 'hire');
    const replace = !!(cur && cur.name !== name);
    const enough = S.gold >= price;
    const desc = isWl
      ? 'Тифлинг-чернокнижница: поражает цели мистическими зарядами, а оковы бездны сковывают противников.'
      : (kind === 'militia'
        ? 'Лучница-спутница: быстрые выстрелы и залп огненных стрел.'
        : 'Копьеносица Багряного дома: мощные выпады и огненное копьё.');
    body.innerHTML =
      `<div class="tv-speech"><b>${emo} ${name}</b> · ${kb.title}</div>` +
      `<div class="hire-desc">${desc}</div>` +
      '<div class="hire-desc">Сражается бок о бок с тобой, растёт вместе с твоим уровнем, отдыхает на привалах вместе с отрядом.</div>' +
      `<div class="gold-line">💰 Твоё золото: <b>${S.gold}</b> · Цена найма: <b>${price}</b> зол.</div>` +
      '<div class="hire-terms">Условие: она забирает 10% золота с монстров.</div>' +
      (replace ? `<div class="hire-warn">Нанять ${name} — нынешняя спутница (${cur.name}) покинет отряд.</div>` : '') +
      (!enough ? '<div class="hire-warn">Не хватает золота.</div>' : '') +
      '<div class="modal-btns">' +
      `<button class="btn gold" id="allyhire-ok"${enough ? '' : ' disabled'}>${replace ? 'Нанять и заменить' : 'Нанять'}</button>` +
      '<button class="btn" id="allyhire-no">Не сейчас</button>' +
      '</div>';
    const ok = $('#allyhire-ok');
    if (ok && enough) ok.onclick = () => {
      const res = Engine.hireAlly(S, kind, name);
      if (!res.ok) { toast(res.err || 'Наём не удался.'); renderTavern(); return; }
      toast(name + ' — в отряде!');
      closeModal('modal-ally-hire');
      saveGame();
      renderTavern();
    };
    const no = $('#allyhire-no');
    if (no) no.onclick = () => closeModal('modal-ally-hire');
  }
  // v=20261224n: окно увольнения наёмной спутницы (тот же контейнер модалки, что и найм):
  // подтверждение обязательно — найм оплачен золотом, случайный тап на телефоне не должен
  // увольнять безвозвратно. После увольнения место в таверне снова «наём спутницы».
  function renderAllyDismiss(kind, name) {
    const body = $('#allyhire-body');
    if (!body || !S) return;
    const kb = ALLY.kinds[kind];
    const emo = kind === 'warlock' ? '🔮' : '🧝';
    const h2 = $('#modal-ally-hire h2');
    if (h2) h2.textContent = emo + ' Увольнение спутницы';
    body.innerHTML =
      `<div class="tv-speech"><b>${emo} ${name}</b> · ${kb.title}</div>` +
      `<div class="hire-desc">Уволить ${name}? Она покинет отряд — оплаченный найм не возвращается.</div>` +
      '<div class="hire-terms">Нанять её заново можно в любой момент — место в таверне остаётся.</div>' +
      '<div class="modal-btns">' +
      '<button class="btn red" id="allyhire-ok">Уволить</button>' +
      '<button class="btn" id="allyhire-no">Отмена</button>' +
      '</div>';
    const ok = $('#allyhire-ok');
    if (ok) ok.onclick = () => {
      const res = Engine.dismissAlly(S);
      if (!res.ok) toast(res.err || 'Увольнение не удалось.');
      else toast(res.name + ' покидает отряд.');
      closeModal('modal-ally-hire');
      saveGame();
      renderTavern();
    };
    const no = $('#allyhire-no');
    if (no) no.onclick = () => closeModal('modal-ally-hire');
  }

  // ═══ СЦЕНА ═══
  function applySceneTheme() {
    const fd = Engine.floorData(S.floor);
    const sc = $('#scene');
    const cursed = !!S.roomCursed;                 // Кровавое проклятие: мрачная кровавая палитра
    sc.classList.toggle('cursed', cursed);
    // Усиленное проклятие (после дракона F15, 2026-12-21): палитра глубже и злее
    const cursedEnh = !!S.roomCursedEnh;
    sc.classList.toggle('cursed-enh', cursedEnh);
    if (cursed) {
      sc.style.setProperty('--tint', cursedEnh ? '#2c0705' : '#3a0e0a');
      sc.style.setProperty('--accent', cursedEnh ? '#f0331f' : '#d04535');
    } else if (S.caveZone && S.caveZone.active) {
      // Пещера тёмных эльфов (v=20261224a): палитра Подземного города — пурпурный камень и аметист
      sc.style.setProperty('--tint', '#130e1d');
      sc.style.setProperty('--accent', '#9a6fd8');
    } else {
      sc.style.setProperty('--tint', fd.tint || '#2a2015');
      sc.style.setProperty('--accent', fd.accent || '#c98f3c');
    }
  }

  // ключ спрайта героя с учётом пола (женские варианты: cls + '-f')
  function heroKey() { return S.cls + (S.gender === 'f' ? '-f' : ''); }
  function heroSpriteKey() {
    return heroKey() + (S && S.goldCloak ? '-cloak' : '') + (S && S.flameBlade ? '-flame' : '');
  }
  let heroSpKey = null;
  function refreshHeroSprite() {
    const host = $('#sc-hero');
    if (!host || !S) return;
    const want = heroSpriteKey();
    if (want === heroSpKey && host.querySelector('.hero-sp')) return;
    heroSpKey = want;
    host.innerHTML = Sprites.svg(want, 'hero-sp');
  }

  function buildSceneStatic() {
    $('#svg-defs').innerHTML = Sprites.defs();
    const torches = $('#sc-torches');
    torches.innerHTML = ['t1', 't2', 't3'].map(c => Sprites.svg('torch', 'torch ' + c)).join('');
    heroSpKey = null;
    refreshHeroSprite();   // модель: класс/пол + золотой плащ (этаж ≥16)
    const decor = $('#sc-decor');
    decor.innerHTML =
      `<div style="position:absolute;right:0;top:0;width:110px;opacity:.8">${Sprites.svg('web', '')}</div>` +
      `<div style="position:absolute;left:0;top:0;width:110px;transform:scaleX(-1);opacity:.8">${Sprites.svg('web', '')}</div>` +
      `<div style="position:absolute;left:24%;bottom:14%;width:90px;opacity:.85;z-index:5">${Sprites.svg('bones', '')}</div>`;
    applySceneTheme();
  }

  function isTavernFloor() { return !!S && S.floor >= 20 && S.floor % 5 === 0; }

  function renderProp() {
    const host = $('#sc-prop');
    host.innerHTML = '';
    host.classList.remove('trio');
    const mk = (key, cls, label) => {
      const w = document.createElement('div');
      w.className = 'prop-wrap';
      w.innerHTML = Sprites.svg(key, 'prop-sp ' + (cls || '')) +
        (label ? `<div class="prop-label">${label}</div>` : '');
      host.appendChild(w);
      return w;
    };
    const t = S.roomType;
    if (t === 'chest') {
      const w = mk('chest', S.chestOpened ? 'opened' : '', S.chestOpened ? 'пусто' : 'нажмите, чтобы открыть');
      if (!S.chestOpened) w.style.cursor = 'pointer', w.onclick = () => doOpenChest();
    } else if (t === 'vault') {
      const left = S.vaultLeft || 0;
      for (let i = 0; i < 3; i++) {
        const opened = i < 3 - left;
        const w = mk('chest', 'vc' + (opened ? ' opened' : ''), opened ? 'пусто' : 'нажмите, чтобы открыть');
        if (!opened) w.style.cursor = 'pointer', w.onclick = () => doOpenVault();
      }
      const wf = mk('fountain', S.fountainUsed ? 'used' : '', S.fountainUsed ? 'вода иссякла' : 'выпить воды');
      if (!S.fountainUsed) wf.style.cursor = 'pointer', wf.onclick = () => doFountain();
    } else if (t === 'three_doors') {
      if (S.inv.some(i => i.kind === 'key')) {
        mk('door_locked', '', 'захлопнулась');
      } else {
        const wIn = mk('door_open', '', 'войти в тёмный коридор');
        wIn.style.cursor = 'pointer'; wIn.onclick = () => doEnterSection();
      }
      mk(tdExitOpen ? 'door_open' : 'door_closed', '', tdExitOpen ? 'открыта' : 'закрыта');
      const wLock = mk('door_locked', '', 'заперта');
      wLock.style.cursor = 'pointer'; wLock.onclick = () => doAdvance();
    } else if (t === 'keychest') {
      // конец секции: сундук с серебряным ключом + открытая дверь обратно в зал
      const w = mk('chest', S.chestOpened ? 'opened' : '', S.chestOpened ? 'пусто' : 'нажмите, чтобы открыть');
      if (!S.chestOpened) w.style.cursor = 'pointer', w.onclick = () => doOpenSectionChest();
      const wd = mk('door_open', '', 'выход в зал');
      wd.style.cursor = 'pointer'; wd.onclick = () => doSectionExit();
    } else if (t === 'slot') {
      // Азартный зал (v=20261215s): вместо реквизита — игровой автомат (кликабельный рычаг)
      renderSlotMachine();
    } else if (t === 'fountain') {
      const w = mk('fountain', S.fountainUsed ? 'used' : '', S.fountainUsed ? 'вода иссякла' : 'выпить воды');
      if (!S.fountainUsed) w.style.cursor = 'pointer', w.onclick = () => doFountain();
    } else if (t === 'merchant') {
      const wm = mk('merchant', '', 'торговец');
      wm.style.cursor = 'pointer'; wm.onclick = () => { renderShop(); openModal('modal-shop'); };
    } else if (t === 'sanctuary') {
      const wm = mk('merchant', '', 'торговец');
      wm.style.cursor = 'pointer'; wm.onclick = () => { renderShop(); openModal('modal-shop'); };
      const w = mk('fountain', S.fountainUsed ? 'used' : '', S.fountainUsed ? 'вода иссякла' : 'выпить воды');
      if (!S.fountainUsed) w.style.cursor = 'pointer', w.onclick = () => doFountain();
      if (isTavernFloor()) {
        host.classList.add('trio');
        const wt = mk('door_tavern', 'tvdoor', 'в таверну');
        wt.style.cursor = 'pointer'; wt.onclick = () => doTavern();
      }
    } else if (t === 'caveevent') {
      // Комната события пещеры (v=20261224a): светлая эльфийка + вход в пещеру (клик = войти)
      const cev = S.caveEvent;
      const kb = cev && ALLY.kinds[cev.kind];
      if (kb) mk(kb.sprite, 'allynpc', cev.name);
      const wc = mk('cave_mouth', 'cavemouth', 'войти в пещеру');
      if (S.phase !== 'combat') { wc.style.cursor = 'pointer'; wc.onclick = () => doEnterCave(); }
    } else if (t === 'well') {
      // Колодец пещеры (v=20261224a): лечебный аналог фонтана — раз на зал
      const fl = S.caveZone && S.caveZone.flags[S.caveZone.idx];
      const used = !!(fl && fl.well);
      const w = mk('cave_well', 'cavewell' + (used ? ' used' : ''), used ? 'вода иссякла' : 'напититься холодной водой');
      if (!used) { w.style.cursor = 'pointer'; w.onclick = () => doWell(); }
    } else if (t === 'caveboss') {
      // Логово матриарха (v=20261224a): пульсирующий кокон — антураж обряда (после смерти босса — погас)
      const dead = !!(S.caveZone && S.caveZone.bossDead);
      mk('ritual_cocoon', 'cocoon' + (dead ? ' cocoon-dead' : ''), dead ? 'кокон погас' : 'пульсирующий кокон');
    } else if (t === 'cavetreasure') {
      // Сокровищница пещеры (v=20261224a): два сундука + выход (пропуск этажа-хозяина)
      host.classList.add('trio');
      const left = S.vaultLeft || 0;
      for (let i = 0; i < 2; i++) {
        const opened = i < 2 - left;
        const w = mk('chest', 'vc' + (opened ? ' opened' : ''), opened ? 'пусто' : 'нажмите, чтобы открыть');
        if (!opened) { w.style.cursor = 'pointer'; w.onclick = () => doOpenVault(); }
      }
      const wx = mk('cave_exit', 'caveexit', 'выйти из пещеры');
      wx.style.cursor = 'pointer'; wx.onclick = () => doCaveExit();
    } else if (t === 'coffinboss') {
      const z = S.coffinZone;
      const open = !!(z && z.bossDead && S.phase !== 'combat');
      const w = mk('coff', open ? 'coffin coffin-open' : 'coffin coffin-sealed',
        open ? 'закрыть глаза — вернуться' : 'гроб запечатан');
      if (open) { w.style.cursor = 'pointer'; w.onclick = () => doCoffinReturn(); }
    }
    // Гроб-оверлей (v=20261221f): обычные комнаты 1-8 этажей 16+ (10%, ≤1 за этаж);
    // внутри гробницы родной не рисуем (у зоны свой гроб в зале лорда). Состояния:
    // available — кликабельный; skipped — поблёк (уход/побег без клика); used — пуст
    if (!(S.coffinZone && S.coffinZone.active)) {
      const cf = S.coffins && S.coffins[S.floor];
      if (cf && cf.room === S.room) {
        if (cf.st === 'available') {
          const w = mk('coff', 'coffin', S.phase === 'combat' ? 'гроб ждёт' : 'открыть гроб');
          if (S.phase !== 'combat') { w.style.cursor = 'pointer'; w.onclick = () => doOpenCoffin(); }
        } else if (cf.st === 'skipped') {
          mk('coff', 'coffin coffin-off', 'гроб поблёк');
        } else {
          mk('coff', 'coffin coffin-used', 'гроб пуст');
        }
      }
    }
    renderTombDecor();
    renderCaveDecor();
  }

  function renderCaveDecor() {
    const host = $('#sc-cave');
    if (!host) return;
    host.innerHTML = '';
    const z = S && S.caveZone;
    if (!z || !z.active) return;
    const mk = (html, style) => {
      const d = document.createElement('div');
      d.className = 'cave-deco';
      d.style.cssText = style;
      d.innerHTML = html;
      host.appendChild(d);
      return d;
    };
    const idx = z.idx || 0;
    const alt = idx % 2;
    const st = (key, cls) => Sprites.svg(key, cls || '');
    // потолок: сталактиты (размеры варьируются по чётности зала)
    mk(st('stalactite'), 'left:' + (6 + alt * 7) + '%;top:0;width:' + (8 + alt * 3) + '%;height:' + (15 + alt * 5) + '%');
    mk(st('stalactite'), 'left:' + (28 + alt * 9) + '%;top:0;width:' + (6 + alt * 2) + '%;height:' + (11 + alt * 4) + '%');
    mk(st('stalactite'), 'right:' + (10 + (1 - alt) * 8) + '%;top:0;width:' + (9 + alt * 2) + '%;height:' + (17 + (1 - alt) * 5) + '%');
    mk(st('stalactite'), 'right:' + (32 + alt * 6) + '%;top:0;width:' + (6 + alt * 3) + '%;height:' + (10 + alt * 3) + '%');
    // арки дроу (стены) — мотивы Мензоберранзана
    mk(st('drow_arch'), 'left:' + (alt ? 19 : 3) + '%;bottom:7%;width:' + (alt ? 15 : 19) + '%;height:' + (alt ? 50 : 60) + '%;opacity:.9');
    mk(st('drow_arch'), 'right:' + (alt ? 4 : 17) + '%;bottom:7%;width:' + (alt ? 17 : 13) + '%;height:' + (alt ? 56 : 46) + '%;opacity:.85');
    // сталагмиты и кристаллы (пол)
    mk(st('stalagmite'), 'left:' + (43 + alt * 7) + '%;bottom:5%;width:' + (6 + alt * 2) + '%;height:' + (11 + alt * 4) + '%');
    mk(st('cave_crystal'), 'right:' + (29 + alt * 9) + '%;bottom:6%;width:7%;height:' + (9 + alt * 3) + '%');
    if (alt) mk(st('cave_crystal'), 'left:11%;bottom:5%;width:5%;height:8%');
    // паутина в углах
    mk(Sprites.svg('web', ''), 'left:0;top:0;width:78px;opacity:.7');
    mk(Sprites.svg('web', ''), 'right:0;top:0;width:78px;opacity:.7;transform:scaleX(-1)');
    // логово матриарха — гуще паутина (кокон — проп)
    if (idx === CAVE.bossIdx) {
      mk(Sprites.svg('web', ''), 'left:8%;top:6%;width:56px;opacity:.55');
      mk(Sprites.svg('web', ''), 'right:9%;top:8%;width:52px;opacity:.55;transform:scaleX(-1)');
    }
    // фоновые пауки (1-2 на зал): маленькие, бегают туда-сюда (CSS caveCrawl)
    const spKeys = ['spider', 'drider-spider', 'drider-spider-3q'];
    const nSp = 1 + (idx % 2);
    for (let i = 0; i < nSp; i++) {
      const k = spKeys[(idx + i) % spKeys.length];
      mk(Sprites.svg(k, 'cave-crawler'),
        'bottom:' + (8 + ((idx + i) % 3) * 3) + '%;left:' + (13 + ((idx * 3 + i * 29) % 56)) + '%;width:' + (26 + ((idx + i) % 3) * 4) + 'px;' +
        '--cx:' + (90 + ((idx + i) % 4) * 34) + 'px;animation-duration:' + (9 + ((idx + i) % 5) * 1.6).toFixed(1) + 's;animation-delay:-' + ((idx * 2 + i) % 7) + 's');
    }
  }

  // Напарница (v=20261224a): светлая эльфийка в сцене — слева от героя, с мини-карточкой
  // (имя, хиты, статус оглушения). data-uid="ally" — floatAt/animClass/unitMid работают через
  // расширение unitEl; перерисовка — refresh() и события зоны (playOne).
  function renderAlly() {
    // v=20261224m: ДВЕ эльфийки (квестовая + наёмная) — каждый слот в своём слое
    // (#sc-ally / #sc-ally2); visAllyHp/visAllyHp2 — снапшоты своего слота
    renderAllyAt($('#sc-ally'), S && S.ally, 'ally', visAllyHp);
    renderAllyAt($('#sc-ally2'), S && S.ally2, 'ally2', visAllyHp2);
  }
  function renderAllyAt(host, a, slot, visHp) {
    if (!host) return;
    if (!S || !a) { host.innerHTML = ''; return; }
    const kb = ALLY.kinds[a.kind];
    // v=20261224l: во время проигрывания бар напарницы — из снапшота visAllyHp (уроки
    // visHeroHp v=20261215r/20261218i и updateEnemyBars v=20261224l): state финален уже
    // до плеера, и без снапшота карточка падала на всю сумму ударов врага сразу
    const hpShown = visHp != null ? visHp : a.hp;
    const pct = Math.max(0, Math.round(hpShown / a.maxHp * 100));
    host.innerHTML =
      `<div class="ally-unit" data-uid="${slot}">` +
      `<div class="a-card"><div class="a-name">🧝 ${a.name}${a.stunned > 0 ? ' · оглушена' : ''}</div>` +
      `<div class="a-hpbar"><i style="width:${pct}%"></i></div>` +
      `<div class="a-hptxt">${Math.max(0, hpShown)} / ${a.maxHp}</div></div>` +
      `<div class="a-sprite">${Sprites.svg(kb.sprite, 'ally-sp' + (a.stunned > 0 ? ' fallen' : ''))}</div></div>`;
  }
  function renderCaveScene() {
    applySceneTheme();
    renderProp();
    renderCaveDecor();
    resetHero();
    renderEnemies();
    renderInit();
    renderAlly();
  }

  function renderTombDecor() {
    const host = $('#sc-tomb');
    if (!host) return;
    host.innerHTML = '';
    const z = S && S.coffinZone;
    if (!z || !z.active) return;
    const mk = (html, style) => {
      const d = document.createElement('div');
      d.className = 'tomb-deco';
      d.style.cssText = style;
      d.innerHTML = html;
      host.appendChild(d);
      return d;
    };
    const col = st => mk(Sprites.svg('tomb_column', 'tomb-col'), st);
    const portrait = (k, st) => mk(Sprites.svg(k, 'tomb-port'), st);
    const cand = st => mk(Sprites.svg('tomb_candelabra', 'tomb-cand'), st);
    const urn = st => mk(Sprites.svg('tomb_urn', 'tomb-urn'), st);
    const carpet = st => mk(Sprites.tombCarpet(), st);
    const t = S.roomType;
    if (t === 'fountain') {
      // Зал фонтана: колонны по краям, ковёр под фонтаном, канделябры по бокам, портрет
      col('left:1.5%;bottom:6%;width:15%;height:76%');
      col('right:1.5%;bottom:6%;width:15%;height:76%');
      carpet('left:33%;bottom:1%;width:34%;height:24%');
      cand('left:25%;bottom:9%;width:8%;height:26%');
      cand('right:25%;bottom:9%;width:8%;height:26%');
      portrait('tomb_portrait_a', 'left:12%;top:9%;width:9%;height:15%');
    } else if (t === 'coffinboss') {
      // Свинцовый зал: массивные колонны, ковёр к гробу, крупный портрет над гробом,
      // канделябры у гроба, урны в углах
      col('left:1.5%;bottom:4%;width:17%;height:84%');
      col('right:1.5%;bottom:4%;width:17%;height:84%');
      carpet('left:34%;bottom:0%;width:32%;height:30%');
      portrait('tomb_portrait_a', 'left:44%;top:3%;width:11%;height:20%');
      cand('left:29%;bottom:7%;width:8%;height:25%');
      cand('right:29%;bottom:7%;width:8%;height:25%');
      urn('left:8%;bottom:2%;width:12%;height:16%');
      urn('right:7%;bottom:2%;width:12%;height:16%');
    } else {
      // Галереи (комнаты 2-7): колоннада (дальние меньше), ковровая полоса, портреты
      // и канделябр по чётности номера комнаты, урны в углах
      const alt = (z.idx || 0) % 2;
      col('left:1.5%;bottom:5%;width:15%;height:78%');
      col('left:14%;bottom:9%;width:11%;height:60%;opacity:.92');
      col('right:1.5%;bottom:5%;width:15%;height:78%');
      col('right:14%;bottom:9%;width:11%;height:60%;opacity:.92');
      carpet('left:33%;bottom:0%;width:34%;height:26%');
      portrait(alt ? 'tomb_portrait_a' : 'tomb_portrait_b', 'left:26%;top:7%;width:9%;height:15%');
      portrait(alt ? 'tomb_portrait_b' : 'tomb_portrait_a', 'right:26%;top:6%;width:9%;height:15%');
      urn('left:7%;bottom:3%;width:12%;height:16%');
      urn('right:6%;bottom:3%;width:12%;height:16%;transform:scaleX(-1)');
      if (alt) cand('right:18%;bottom:8%;width:8%;height:24%');
      else cand('left:18%;bottom:8%;width:8%;height:24%');
    }
  }

  const REEL_SYMS = ['⚔', '🛡', '💎', '🔮', '🗝', '🪙', '🎲', '☠', '👹', '🔥', '🩸'];
  const REEL_OUT = {
    nothing: ['🎲', '🗝', '☠'],
    refund: ['🪙', '🪙', '🪙'],
    double: ['💰', '💰', '💰'],
    rare: ['🔷', '🔷', '🔷'],
    unique: ['👑', '👑', '👑'],
    common: ['🛡', '🛡', '🛡'],
    healFull: ['💚', '💚', '💚'],
    healHalf: ['🍃', '💚', '🍃'],
    hpLoss: ['💀', '🩸', '💀'],
    combat: ['⚔', '👹', '⚔'],
  };
  // v=20261216j — символы и свечение ПОСЛЕДНЕГО броска: после спина renderProp перерисовывает
  // алтарь (колбэк doSlotSpinGold), без памяти кубики «пустели» бы до ❔❔ и гасло бы свечение;
  // результат держится до следующего броска
  let reelLast = null;
  function renderSlotMachine() {
    const host = $('#sc-prop');
    // v=20261215z — цена ФИКСИРОВАНА при входе в зал (slotPrice): показываем её, а не
    // пересчёт от текущего золота (старая схема «таяла» цену после каждого проигрыша)
    const price = Engine.slotPrice(S);
    const canGold = price >= 1 && S.gold >= price;
    const hasItem = S.inv.length > 0;
    const d = document.createElement('div');
    d.className = 'slot-machine' + (reelLast ? (reelLast.win ? ' sm-win' : ' sm-lose') : '');
    d.innerHTML =
      '<div class="sm-top">АЛТАРЬ ЖАДНОСТИ</div>' +
      '<div class="sm-dice" title="бросить кубы">' +
      [0, 1, 2].map(i => '<div class="sm-die"><span>' + (reelLast ? reelLast.faces[i] : '❔') + '</span></div>').join('') +
      '</div>' +
      '<div class="sm-bet">' + (canGold ? 'цена: ' + price + ' зол.' : (hasItem ? 'цена: предмет' : 'нечем ставиться')) + '</div>';
    d.querySelector('.sm-dice').onclick = () => doSlotPlay();
    host.appendChild(d);
  }
  // клик по кубикам: золото (если хватает на фиксированную цену при входе),
  // иначе — выбор предмета (v=20261215z)
  function doSlotPlay() {
    if (busy || !S || S.phase === 'combat' || S.phase === 'dead') return;
    const price = Engine.slotPrice(S);
    if (price >= 1 && S.gold >= price) doSlotSpinGold();
    else doSlotItemPick();
  }
  function doSlotSpinGold() {
    act(() => Engine.slotSpinGold(S), () => renderProp());
  }
  function doSlotSpinItem(uid) {
    act(() => Engine.slotSpinItem(S, uid), () => { renderProp(); renderInv(); });
  }
  function doSlotItemPick() {
    if (!S.inv.length) { toast('Нечем ставиться.'); return; }
    renderInv();
    openModal('modal-inv');
  }
  // Бросок кубиков: кувырок с разнесёнными остановками, отскок и символы исхода,
  // баннер результата и всплывающую ставку. Скорость 0 (мгновенно) — как у других анимаций.
  async function playReels(ev) {
    const m = document.querySelector('#sc-prop .slot-machine');
    if (speed !== 0) Sound.dice(speed);
    const out = REEL_OUT[ev.outcome] || REEL_OUT.nothing;
    const rnd = () => REEL_SYMS[Math.floor(Math.random() * REEL_SYMS.length)];
    const dice = m ? Array.from(m.querySelectorAll('.sm-die')) : [];
    // v=20261216i: рычаг заменён броском — кубики кувыркаются со сдвигом и падают
    dice.forEach(el => { el.classList.remove('thrown', 'land'); el.style.animationDelay = ''; void el.offsetWidth; });
    if (speed !== 0) dice.forEach((el, i) => { el.style.animationDelay = (i * .07) + 's'; el.classList.add('thrown'); });
    const dur = speed === 0 ? 0 : 1450;
    const t0 = Date.now();
    await Promise.all(dice.map((el, i) => new Promise(res => {
      const face = el.querySelector('span');
      const stopAt = Math.round(dur * (0.45 + i * 0.275));
      const iv = setInterval(() => {
        if (Date.now() - t0 < stopAt) { if (speed !== 0) face.textContent = rnd(); }
        else { clearInterval(iv); face.textContent = out[i]; el.classList.remove('thrown'); el.classList.add('land'); res(); }
      }, 65);
    })));
    // v=20261215t: «выигрыш» (свечение автомата) — возврат/удвоение/призы/лечение;
    // пусто/−хиты/враг — тускнеет
    const win = ['refund', 'double', 'rare', 'unique', 'common', 'healFull', 'healHalf'].indexOf(ev.outcome) >= 0;
    if (m) {
      m.classList.remove('sm-win', 'sm-lose');
      void m.offsetWidth;
      m.classList.add(win ? 'sm-win' : 'sm-lose');
    }
    reelLast = { faces: out.slice(), win: win };   // v=20261216j — результат держим до следующего броска
    const big = ev.outcome === 'unique' || ev.outcome === 'rare' || ev.outcome === 'double' || ev.outcome === 'healFull';
    const txt = { nothing: 'Пусто. Алтарь забирает ставку.', refund: 'Алтарь возвращает ставку.', double: 'УДВОЕНИЕ СТАВКИ!', rare: 'РЕДКОЕ СНАРЯЖЕНИЕ!', unique: 'ЛЕГЕНДАРНОЕ СНАРЯЖЕНИЕ!', common: 'Обычное снаряжение.', healFull: ev.healed > 0 ? 'ПОЛНОЕ ИСЦЕЛЕНИЕ!' : 'Хиты и так полны.', healHalf: 'Половина хитов восстановлена.', hpLoss: ev.hurt > 0 ? 'Тьма царапает вас: −' + ev.hurt + ' хитов.' : 'Кубы замерли — тьма прошла мимо.', combat: 'Из-под кубов вырвался враг!' }[ev.outcome] || '';
    banner('🎲 ' + txt, big ? '' : 'small', big ? 1800 : 1200);
    if (ev.betKind === 'gold' && ev.amt) {
      if (ev.outcome === 'double' || ev.outcome === 'refund') floatAt('hero', '+' + ev.back + ' зол.', 'goldf');
      else if (ev.outcome === 'nothing') floatAt('hero', '−' + ev.amt + ' зол.', 'note');
    }
    // v=20261215t: потеря хитов — красный флоат (лечение рисует событие 'heal' движка:
    // золотые искры + «+N Азартный зал»)
    if (ev.outcome === 'hpLoss' && ev.hurt > 0) floatAt('hero', '−' + ev.hurt + ' хитов', 'note');
    await sleep(win ? 800 : 500);
  }

  function syncGlobalScale() {
    const gv = Math.min(1, Math.max(0.45, Math.min(window.innerHeight / 800, window.innerWidth / 620)));
    document.documentElement.style.setProperty('--gs', gv.toFixed(3));
  }
  window.addEventListener('resize', syncGlobalScale);
  window.addEventListener('orientationchange', syncGlobalScale);
  syncGlobalScale();

  function refreshCrowded(host) {
    host.classList.remove('crowded');
    const rowFits = host.scrollWidth <= host.clientWidth + 2;
    const sc = $('#scene');
    const colFits = !sc || host.offsetHeight <= sc.clientHeight * 0.85;
    host.classList.toggle('crowded', S.enemies.filter(e => e.alive).length >= 4 || !rowFits || !colFits);
  }

  function renderEnemies() {
    const host = $('#sc-enemies');
    host.innerHTML = '';
    if (!S || S.phase !== 'combat') return;
    const alive = S.enemies.filter(e => e.alive);
    alive.sort((a, b) => (ENEMIES[a.id].size >= 1.7 ? 1 : 0) - (ENEMIES[b.id].size >= 1.7 ? 1 : 0));
    alive.forEach(e => {
      const base = ENEMIES[e.id];
      const d = document.createElement('div');
      d.className = 'enemy-unit' + (e.boss ? ' boss' : '') + (e.mini ? ' mini' : '') +
        (e.caster ? ' caster' : '') + (e.shadow ? ' shadow' : '') + (base.size >= 1.7 ? ' big' : '') + (e.uid === targetUid ? ' targeted' : '');
      d.dataset.uid = e.uid;
      d.style.setProperty('--sc', base.size || 1);
      d.innerHTML =
        `<div class="e-card"><div class="e-name">${e.boss ? '👑 ' : e.mini ? '⚔ ' : ''}${e.caster ? '✦ ' : ''}${e.name}<button class="e-info" title="Информация о враге: вид, КД, атаки, способности">ⓘ</button></div>` +
        // v=20261218l: вид босса и отметка «Осквернённый» — в span-ах (.e-kind/.e-cm):
        // в телефонном портрете CSS прячет их у .big (компактная карточка — дракон
        // видим целиком); ✦ остаётся в имени, полный вид — в карточке ⓘ
        `<div class="e-sub">${e.boss ? '<span class="e-kind">' + base.name + ' · </span>' : ''}${e.mini ? '⚔ Мини-босс · ' : ''}${e.caster ? '<span class="e-cm">✦ ' + (e.wizard ? 'Волшебница' : 'Осквернённый') + ' · </span>' : ''}КД ${e.ac}</div>` +
        `<div class="e-hpbar"><i style="width:${Math.max(0, Math.round(e.hp / e.maxHp * 100))}%"></i></div>` +
        `<div class="e-hptxt">${Math.max(0, e.hp)} / ${e.maxHp}</div></div>` +
        `<div class="e-sprite">${Sprites.svg(e.spriteKey || base.sprite, 'enemy-sp')}</div>`;
      // ⓘ — карточка врага; stopPropagation, чтобы не срабатывал выбор цели
      d.querySelector('.e-info').onclick = ev => { ev.stopPropagation(); showEnemyInfo(e, ev.currentTarget); };
      d.onclick = () => { targetUid = e.uid; renderTargeting(); updateActions(); };
      host.appendChild(d);
    });
    // v=20261216ad: в телефонном ландшафте юнит врага — ряд [спрайт | плашка]; при 4+
    // врагах или когда ряд не влезает в поле вешаем .crowded: CSS откатывается на
    // накладной расклад (плашка ПЕРЕД спрайтом). Класс снимаем ПЕРЕД замером — в
    // .crowded бокс равен контенту и перелив не виден. Пересчёт и в die-кейсе — без
    // пересборки. v=20261218a: замер объединён в refreshCrowded (добавлен член по
    // высоте — портретный стек не должен обрезаться сценой)
    refreshCrowded(host);
    // цель по умолчанию — первый живой
    if (targetUid == null || !S.enemies.some(e => e.uid === targetUid && e.alive)) {
      const first = S.enemies.find(e => e.alive);
      targetUid = first ? first.uid : null;
      renderTargeting();
    }
  }

  function updateEnemyBars(ev) {
    const list = (ev && ev.target != null) ? S.enemies.filter(e => e.uid === ev.target) : S.enemies;
    list.forEach(e => {
      const u = document.querySelector(`#sc-enemies .enemy-unit[data-uid="${e.uid}"]`);
      if (!u) return;
      // v=20261215r: бар цели рисуем из hp события (промежуточное значение после этого
      // удара), а не из state — плеер проигрывает события, а state к этому моменту уже
      // финален (двойная атака: после первого удара бар показывал hp минус ОБА удара —
      // «результат обоих ударов сразу», не синхронно с анимацией)
      const hp = (ev && ev.target === e.uid && ev.hp != null) ? ev.hp : e.hp;
      u.querySelector('.e-hpbar i').style.width = Math.max(0, Math.round(hp / e.maxHp * 100)) + '%';
      u.querySelector('.e-hptxt').textContent = Math.max(0, hp) + ' / ' + e.maxHp;
      // v=20261216a: toggle, не add-only — зомби, спасшийся «Стойкостью нежити» (остался
      // на 1 хите), терял отметку только с перерисовкой сцены
      u.classList.toggle('dead-u', hp <= 0);
    });
  }

  function showEnemyInfo(e, anchor) {
    const key = 'enemy-' + e.uid;
    if (popupFor === key) { closePopup(); return; }
    const base = ENEMIES[e.id];
    const items = [];
    items.push({
      label: (e.boss ? '👑 ' : e.mini ? '⚔ ' : '') + e.name, tag: 'CR ' + base.cr,
      // v=20261214m: «Тень Бездны» — без опыта и дропа; в карточке «Опыт» не показываем
      desc: (e.shadow ? 'Отражение твари, забредшей слишком глубоко. Вид: ' + base.name :
        e.mini ? 'Хранитель секции — опыт и золото ×2. Вид: ' + base.name : e.boss ? 'Страж этажа. Вид: ' + base.name : 'Вид: ' + base.name) +
        (e.shadow ? '' : ' · Опыт: ' + base.xp) + ' · КД: ' + e.ac + ' · Хиты: ' + Math.max(0, e.hp) + '/' + e.maxHp +
        ' · Инициатива: ' + fmtB(base.init),
    });
    if (e.caster && e.spell) {
      // «Осквернённые Бездной» (v=20261213k): кастер не бьёт физически и не использует
      // карточные спецприёмы — вместо них показываем его заклинание Бездны
      const s = e.spell;
      items.push({
        label: '✦ ' + s.name, tag: s.dice + ' · СЛ ' + s.dc,
        desc: 'Заклинание Бездны (' + (DMG_NOM[s.t] || s.t) + ' урон): спасбросок ' +
          (ABIL_SHORT[s.save] || s.save) + ', игнорирует КД; половина урона при успехе. Творит каждый раунд.',
      });
    } else {
      (base.attacks || []).forEach(a => {
        items.push({
          label: a.name + (a.count > 1 ? ' ×' + a.count : ''),
          tag: '+' + a.bonus + ' · ' + a.dmg,
          desc: 'Урон: ' + (DMG_NOM[a.t] || a.t) + (a.ranged ? ' · дальняя атака' : '') +
            (a.onHit && a.onHit.note ? ' — ' + a.onHit.note : ''),
        });
      });
      (base.special || []).forEach(sp => {
        const bits = [];
        if (sp.recharge) bits.push('перезарядка ' + sp.recharge.join('–'));
        if (sp.cd) bits.push('каждый ' + sp.cd + '-й ход');
        if (sp.once) bits.push('раз за бой');
        if (sp.amt) bits.push(sp.amt + ' хитов/ход');
        items.push({ label: sp.name || 'Регенерация', tag: bits.join(' · '), desc: sp.note || '' });
      });
    }
    if (e.curse) {
      items.push({
        label: '☠ Кровавое проклятие', tag: 'комната проклята',
        desc: '+' + e.curse.atk + ' к атаке, +' + e.curse.dmg +
          ' урона каждым попаданием, макс. хиты увеличены на ' + Math.round(CURSE.hpPct * 100) + '%.',
      });
    }
    // Усиленное проклятие (после дракона F15, 2026-12-21): три отдельные строки —
    // преимущество (всем), проклятые кубики (одному), сопротивление (одному, возможно тому же)
    if (e.curseAdv) {
      items.push({
        label: '☠ Усиленное проклятие', tag: 'преимущество',
        desc: 'Все атаки этого врага бросаются с преимуществом: два d20, берётся лучший.',
      });
    }
    if (e.curseDice) {
      items.push({
        label: '☠ Усиленное проклятие', tag: 'проклятые кубики',
        desc: 'Каждое попадание: +' + e.curseDice.n + 'd8 урона.',
      });
    }
    if (e.curseRes) {
      items.push({
        label: '☠ Усиленное проклятие', tag: 'сопротивление',
        desc: 'Получает на 25% меньше урона от любого источника.',
      });
    }
    if (base.vuln && base.vuln.length) {
      items.push({ label: 'Уязвимость', desc: 'Получает увеличенный урон: ' + base.vuln.map(t => DMG_NOM[t] || t).join(', ') });
    }
    showPopup(anchor, items, key, true);
  }

  function renderTargeting() {
    $$('#sc-enemies .enemy-unit').forEach(u =>
      u.classList.toggle('targeted', parseInt(u.dataset.uid, 10) === targetUid));
  }

  function renderInit() {
    const strip = $('#init-strip');
    strip.innerHTML = '';
    if (!S || S.phase !== 'combat') return;
    S.turnQueue.forEach((q, i) => {
      // v=20261224a: напарница — полноценный участник очереди инициативы
      const en = q.who === 'hero' || q.who === 'ally' ? null : S.enemies.find(e => e.uid === q.who);
      // v=20261224m: две эльфийки делят ОДНУ ячейку инициативы — чип показывает оба имени;
      // «down» — когда повержены ВСЕ эльфийки отряда
      const alAll = q.who === 'ally' ? [S.ally, S.ally2].filter(Boolean) : null;
      const name = q.who === 'hero' ? S.name
        : (q.who === 'ally' ? (alAll.length ? alAll.map(a => a.name).join(' и ') : 'Напарница')
          : (en ? en.name : '—'));
      const chip = document.createElement('span');
      chip.className = 'init-chip' + (q.who === 'hero' ? ' hero' : '') +
        (q.who === 'ally' ? ' ally' : '') +
        (q.who === 'ally' && alAll.length && alAll.every(a => a.hp <= 0) ? ' down' : '') +
        (i === S.turnIdx ? ' cur' : '') + (en && !en.alive ? ' dead' : '');
      chip.textContent = (i === S.turnIdx ? '▸ ' : '') + name + ' (' + q.init + ')';
      strip.appendChild(chip);
    });
  }

  // ═══ ПАНЕЛИ ═══
  function statusChips() {
    const fx = S.fx, out = [];
    if (fx.bless > 0) out.push(['Благословение', 'good']);
    if (fx.concSpell) out.push(['Конц.: ' + (SPELLS[fx.concSpell] ? SPELLS[fx.concSpell].name : ''), 'good']);
    if (fx.favor > 0) out.push(['Благодать +1d4', 'good']);
    if (fx.acSof > 0) out.push(['Щит веры +2 КД', 'good']);
    if (fx.shieldBuff) out.push(['Щит +2 КД', 'good']);
    if (fx.invis > 0) out.push(['Невидимость', 'good']);
    if (fx.images > 0) out.push(['Отражения ×' + fx.images, 'good']);
    if (fx.advNext) out.push(['Преимущество', 'good']);
    if (fx.hidden) out.push(['Скрыт', 'good']);
    if (fx.biHeld) out.push(['Вдохновение ' + fx.biHeld, 'good']);
    if (fx.quickenReady) out.push(['Ускор. заклинание', 'good']);
    if (S.cls === 'fighter' && S.flameBlade && S.phase === 'combat') out.push(['🔥 Пламенный клинок', 'good']);   // v=20261215ab
    if (S.cast2Offered && S.cast2On !== false) out.push(['⚡ 2-е заклинание (−1 очко колдовства)', 'good']);
    if (fx.paralysis > 0) out.push(['Паралич', 'bad']);
    if (fx.charm > 0) out.push(['Очарован', 'bad']);
    if (fx.poison > 0) out.push(['Яд −2 к атаке', 'bad']);
    if (fx.curse > 0) out.push(['Проклятие −2 к спасам', 'bad']);
    if (S.bonusUsed && S.phase === 'combat') out.push(['бонус истрат.', '']);
    return out;
  }

  function refresh() {
    if (!S) return;
    refreshHeroSprite();   // v=20261215ab: модель «Пламенного клинка» (смена при активации/гашении; ключ не сменился = no-op)
    const cls = CLASSES[S.cls];
    const fd = Engine.floorData(S.floor);
    // верхняя панель
    $('#tb-hero').textContent = cls.ico + ' ' + S.name + ' · ' + cls.name + ' ' + S.level + ' ур.';
    $('#tb-floor').textContent = fd.name;
    const clearedRoom = (S.roomType === 'combat' || S.roomType === 'boss' || S.roomType === 'secret') && S.roomCleared && S.phase !== 'combat';
    const inSection = !!(S.section && S.section.active);
    const curseMark = S.roomCursed ? ' · <b class="tb-curse">' + (S.roomCursedEnh ? '☠☠ Усилено' : '☠ Проклята') + '</b>' : '';
    $('#tb-room').innerHTML = inSection
      ? 'Этаж <b>' + S.floor + '</b> · <b class="tb-section">' + THREE_DOORS.section + ' ' + S.section.idx + '/' + S.section.len + '</b>' + curseMark
      : 'Этаж <b>' + S.floor + '</b> · комната <b>' + Engine.roomInFloor(S.room) + '</b> · ' +
      (clearedRoom ? 'Очищено' : (ROOM_RU[S.roomType] || '…')) + curseMark;
    $('#tb-gold').textContent = '💰 ' + S.gold;
    // панель героя
    // v=20261215r: во время проигрывания 'dmg'-событий герой рисуется из промежуточного
    // visHeroHp (state.hp финален уже до плеера — несколько атак врага подряд)
    const hpShown = visHeroHp != null ? visHeroHp : S.hp;
    const hpPct = Math.max(0, Math.round(hpShown / S.maxHp * 100));
    // v=20261216f: «ранен» — красный пульсирующий виньет при хите ≤30% (порт 2.0 #scene.wounded);
    // порог как у .hpbar.low, гаснет на полном хите и после смерти (S.hp > 0)
    $('#scene').classList.toggle('wounded', S.hp > 0 && hpPct <= 30);
    const tPrev = S.level > 1 ? xpForLevel(S.level - 1) : 0;
    const tNext = S.level < MAX_HARD_LEVEL ? xpForLevel(S.level) : null;
    const xpPct = tNext ? Math.min(100, Math.round((S.xp - tPrev) / (tNext - tPrev) * 100)) : 100;
    let slotsHtml = '';
    if (Object.keys(cls.spells).length) {
      const maxC = Engine.maxSlotCircle(S);
      const left = Engine.slotsLeft(S);
      const slotArr = cls.slots[Math.min(S.level, MAX_LEVEL)] || [0, 0, 0];
      let groups = '';
      for (let c = 0; c < maxC; c++) {
        const mx = slotArr[c] || 0;
        let dots = '';
        for (let i = 0; i < mx; i++) dots += i < left[c] ? '<span class="slot-dot"></span>' : '<span class="slot-dot used"></span>';
        groups += (c ? ' ' : '') + '<b>' + (c + 1) + '</b> <span class="slot-dots">' + dots + '</span>';
      }
      slotsHtml = `<div class="res-line slots-line">Ячейки: ${groups}</div>`;
    }
    let resExtra = '';
    // «Очки колдовства» — единственный ресурс чародея (со 2-го уровня, «Источник магии»);
    // на 1-м уровне строка 0/0 только путала бы игрока
    if (S.cls === 'sorcerer' && S.sorcPtsMax > 0) {
      const c2on = S.cast2On !== false;
      resExtra = `<div class="res-line">Очки колдовства: <b>${S.sorcPts}/${S.sorcPtsMax}</b> ` +
        `<button class="btn tiny cast2-tog${c2on ? ' on' : ''}" id="cast2-tog" title="Второе заклинание за очко колдовства: после первого заклинания 1-го круга и выше в бою ход не заканчивается — можно сотворить второе за 1 очко. Заговоры (например, Огненный снаряд) — не заклинания: ход они не удерживают. Выключите, если хотите заканчивать ход сразу после первого заклинания.">⚡ 2-е заклинание: ${c2on ? 'вкл' : 'выкл'}</button></div>`;
    }
    if (S.cls === 'paladin') resExtra = `<div class="res-line">Возложение рук: <b>${S.lolLeft}</b></div>`;
    if (S.cls === 'bard') resExtra = `<div class="res-line">Вдохновение: <b>${S.biLeft}/${S.biMax}</b></div>`;
    // v=20261218m: «Медитация» переехала в строку usesBits (ниже) — отдельный ряд не нужен,
    // −23px высоты панели героя (см. комментарий про ячейки выше)
    if (S.feats && S.feats.length) {
      resExtra += `<div class="res-line">Черты: <b>${S.feats.map(id => FEATS[id] ? FEATS[id].name : id).join(', ')}</b></div>`;
    }
    const usesBits = [];
    if (Engine.featUnlocked(S, 'recover')) usesBits.push('Медитация: ' + S.recoverLeft);   // v=20261218m: была отдельным res-line
    if (S.cls === 'fighter') {
      if (Engine.featUnlocked(S, 'secondwind')) usesBits.push('2-е дыхание: ' + (S.uses.secondwind ? '✔' : '—'));
      if (Engine.featUnlocked(S, 'actionsurge')) usesBits.push('всплеск: ' + (S.uses.actionsurge ? '✔' : '—'));
      if (Engine.featUnlocked(S, 'flameblade')) usesBits.push('клинок: ' + (S.flameBlade ? '🔥' : (S.uses.flameblade || 0) + '/2'));   // v=20261215ab
    }
    if (S.cls === 'sorcerer' && Engine.featUnlocked(S, 'quicken')) usesBits.push('ускор.: ' + (S.uses.quicken ? '✔' : '—'));
    const chips = statusChips().map(c => `<span class="st-chip ${c[1]}">${c[0]}</span>`).join('');
    $('#hero-panel').innerHTML =
      `<div class="hp-line"><div class="hpbar${hpPct <= 30 ? ' low' : ''}"><i style="width:${hpPct}%"></i></div>` +
      `<span class="hp-txt">${Math.max(0, hpShown)}/${S.maxHp}</span></div>` +
      `<div class="xp-line"><span>Опыт</span><div class="xpbar"><i style="width:${xpPct}%"></i></div>` +
      `<span>${tNext ? S.xp + ' → ' + tNext : S.xp + ' (макс. ур.)'}</span></div>` +
      `<div class="stat-line"><span>КД <b>${Engine.heroAC(S)}</b></span>` +
      `<span>Атака <b>${fmtB(Engine.heroAttackBonus(S))}</b></span>` +
      `<span>Урон <b>${Engine.heroDmgExpr(S).d}${(() => { const m = Engine.heroMod(S, Engine.heroAtkAbility(S)); return m > 0 ? '+' + m : m < 0 ? '−' + Math.abs(m) : ''; })()}</b></span>` +
      (Object.keys(cls.spells).length ? `<span>ЯС <b>${Engine.spellDC(S)}</b></span>` : '') +
      `</div>` +
      `<div class="save-line">${ABILS.map(a => {
        const prof = cls.saves.includes(a);
        const m = Engine.heroSaveBonus(S, a);
        return `<span class="${prof ? 'sv-prof' : ''}">${ABIL_SHORT[a]} ${fmtB(m)}${prof ? '★' : ''}</span>`;
      }).join('')}</div>` +
      `<div class="chips">${chips}</div>` +   // v=20261218d: div ВСЕГДА в DOM (пустой = слот min-height) — появление чипов не меняет высоту панели героя, сцена не прыгает
      slotsHtml + resExtra +
      (usesBits.length ? `<div class="res-line">${usesBits.join(' · ')}</div>` : '');
    const t2 = $('#cast2-tog');
    if (t2) t2.onclick = cast2Toggle;
    // инициатива, контекст, действия, лог
    renderAlly();   // v=20261224a: хп-бар напарницы следует за состоянием
    renderInit();
    renderCtx();
    updateActions();
    renderLog();
  }

  function findItem(uid) { return S.inv.find(i => i.uid === uid) || null; }

  function renderLog() {
    const log = $('#log');
    const entries = S.log.slice(-160);
    log.innerHTML = entries.map(e => `<p class="l-${e.c}">${e.text}</p>`).join('');
    log.scrollTop = log.scrollHeight;
  }

  function renderCtx() {
    const row = $('#ctx-row');
    row.innerHTML = '';
    if (!S || S.phase === 'dead') return;
    const mk = (label, fn) => {
      const b = document.createElement('button');
      b.className = 'btn ctx-btn';
      b.textContent = label;
      b.disabled = busy;
      b.onclick = fn;
      row.appendChild(b);
    };
    if (S.roomType === 'chest' && !S.chestOpened) mk('📦 Открыть сундук', doOpenChest);
    if (S.roomType === 'vault' && (S.vaultLeft || 0) > 0) mk('📦 Открыть сундук (осталось ' + S.vaultLeft + ')', doOpenVault);
    if ((S.roomType === 'fountain' || S.roomType === 'sanctuary' || S.roomType === 'vault') && !S.fountainUsed) mk('💧 Выпить воды фонтана', doFountain);
    if (S.roomType === 'merchant' || S.roomType === 'sanctuary') mk('🛒 Торговец', () => { renderShop(); openModal('modal-shop'); });
    if (S.roomType === 'three_doors' && !S.inv.some(i => i.kind === 'key')) mk('🚪 Войти в открытую дверь', doEnterSection);   // v-o: с ключом дверь уже захлопнута
    if (S.roomType === 'keychest') {
      if (!S.chestOpened) mk('📦 Открыть сундук', doOpenSectionChest);
      mk('🚪 Выйти в зал', doSectionExit);
    }
    // Азартный зал (v=20261215s): рычаг — фиксированная цена 25% золота при входе в зал
    // (v=20261215z); золота не хватает — ставка предметом
    if (S.roomType === 'slot') {
      const price = Engine.slotPrice(S);
      if (price >= 1 && S.gold >= price) mk('🎲 Бросить кубы (' + price + ' зол.)', doSlotSpinGold);
      else if (S.inv.length) mk('🎲 Ставка предметом', doSlotItemPick);
    }
    if (S.roomType === 'sanctuary' && isTavernFloor() && S.phase !== 'combat') mk('🍺 В таверну', doTavern);
    // Гроб (v=20261221f): кнопки дублируют клик по пропу (прецедент v=20261218f — мобильный
    // тап); в бою недоступны (движок тоже гейтит)
    if (!(S.coffinZone && S.coffinZone.active)) {
      const cf = S.coffins && S.coffins[S.floor];
      if (cf && cf.room === S.room && cf.st === 'available' && S.phase !== 'combat') mk('⚰ Открыть гроб', doOpenCoffin);
    }
    if (S.roomType === 'coffinboss' && S.coffinZone && S.coffinZone.bossDead && S.phase !== 'combat') mk('⚰ Закрыть глаза — вернуться', doCoffinReturn);
    // Пещера тёмных эльфов (v=20261224a): кнопки дублируют клик по пропу
    if (S.roomType === 'caveevent' && S.phase !== 'combat') mk('🕳 Войти в пещеру', doEnterCave);
    if (S.roomType === 'well') {
      const flw = S.caveZone && S.caveZone.flags[S.caveZone.idx];
      if (!(flw && flw.well)) mk('💧 Напититься воды колодца', doWell);
    }
    if (S.roomType === 'cavetreasure') {
      if ((S.vaultLeft || 0) > 0) mk('📦 Открыть сундук (осталось ' + S.vaultLeft + ')', doOpenVault);
      mk('🕳 Выйти из пещеры', doCaveExit);
    }
  }

  const MOBILE_MQ = window.matchMedia ? window.matchMedia('(max-width: 600px)') : null;
  const TINY_MQ = window.matchMedia ? window.matchMedia('(max-width: 400px)') : null;
  // v=20261216m — телефон в ландшафте (ширина 601+, низкий вьюпорт): короткие подписи
  // нужны и здесь — ряд кнопок в один ряд, длинные «⚔ Атака (Длинный меч +4)» /
  // «⏭ Завершить ход» на 740-844px обрезались бы многоточием
  const LAND_MQ = window.matchMedia ? window.matchMedia('(max-height: 480px) and (orientation: landscape) and (min-width: 601px)') : null;
  function isNarrow() { return !!(MOBILE_MQ && MOBILE_MQ.matches) || !!(LAND_MQ && LAND_MQ.matches); }
  function isTiny() { return !!(TINY_MQ && TINY_MQ.matches); }
  function applyShortActLabels() {
    $('#btn-spells').textContent = isNarrow() ? 'Закл.' : 'Заклинания';
    $('#btn-endturn').textContent = isNarrow() ? '⏭ Ход' : '⏭ Завершить ход';
    // v=20261216e: ≤400px ячейка ~53px и «🏃 Бежать» обрезалось на ~3px — эмодзи
    // убрано; красный цвет и позиция в конце ряда несут смысл кнопки
    $('#btn-flee').textContent = isTiny() ? 'Бежать' : '🏃 Бежать';
  }

  function updateActions() {
    if (!S) return;
    const combat = S.phase === 'combat';
    const dead = S.phase === 'dead';
    $('#act-combat').classList.toggle('hidden', !combat || dead);
    $('#act-explore').classList.toggle('hidden', combat || dead);
    const heroTurn = combat && Engine.isHeroTurn(S) && !busy && !dead;
    const offerLock = combat && !!S.cast2Offered;
    // боевые кнопки
    const w = findItem(S.eq.weapon);
    $('#btn-attack').textContent = isNarrow() ? 'Атака' : '⚔ Атака' + (w ? ' (' + Engine.itemName(w) + ' ' + fmtB(Engine.heroAttackBonus(S)) + ')' : '');
    $('#btn-attack').disabled = !heroTurn || offerLock;
    const canSmite = S.cls === 'paladin' && Engine.slotsLeft(S).some(x => x > 0);
    $('#btn-smite').classList.toggle('hidden', !canSmite);
    $('#btn-smite').disabled = !heroTurn || offerLock;
    $('#btn-smite').classList.toggle('on', smiteOn);
    $('#btn-abilities').disabled = !heroTurn || offerLock;
    $('#btn-spells').disabled = !heroTurn || !Object.keys(CLASSES[S.cls].spells).length;
    $('#btn-item').disabled = !heroTurn || offerLock;
    // «Завершить ход» видна, только когда чародею предложено второе заклинание за очко
    $('#btn-endturn').classList.toggle('hidden', !(combat && S.cls === 'sorcerer' && !!S.cast2Offered));
    $('#btn-endturn').disabled = !heroTurn;
    $('#btn-flee').disabled = !heroTurn || offerLock || S.room <= 1;   // из первой комнаты отступать некуда
    $$('#act-explore .btn').forEach(b => b.disabled = busy || dead);
    // подсказка
    let hint = '';
    if (!dead) {
      if (combat) {
        if (heroTurn) {
          const tgt = S.enemies.find(e => e.uid === targetUid);
          hint = 'Ваш ход' + (tgt ? ' · цель: ' + tgt.name : '') + (smiteOn ? ' · кара ✦ на выстрел' : '') +
            (S.cast2Offered ? (S.cast2On !== false ? ' · ⚡ второе заклинание за очко: доступно только второе заклинание — или «Завершить ход» (отказ без траты)'
              : ' · ⚡ предложение второго заклинания отключено — завершите ход') : '');
        } else hint = 'Ход противника…';
      } else if (S.caveZone && S.caveZone.active) {
        // пещера тёмных эльфов (v=20261224a): подсказка зала
        hint = 'Пещера тёмных эльфов: зал ' + S.caveZone.idx + '/' + S.caveZone.len +
          (S.roomType === 'cavetreasure' ? ' — сокровища и выход из пещеры.'
            : S.roomType === 'well' ? ' — можно напититься холодной водой.'
            : ' — идите глубже.');
      } else if (S.roomType === 'caveevent') {
        hint = 'Светлая эльфийка просит помощи против тёмных эльфов. Рядом — вход в пещеру.';
      } else if (S.section && S.section.active) {
        hint = 'Тёмный коридор: ' + S.section.idx + '/' + S.section.len +
          (S.roomType === 'keychest' ? ' — сундук с ключом и выход.'
            : S.roomType === 'slot' ? ' — игровой автомат: ' + (Engine.slotPrice(S) >= 1 && S.gold >= Engine.slotPrice(S) ? 'цена ' + Engine.slotPrice(S) + ' зол. (фикс при входе)' : 'ставка: предмет (золота не хватает на цену)') + '.'
            : ' — идите глубже.');
      } else if (S.roomType === 'three_doors') {
        hint = S.inv.some(i => i.kind === 'key')
          ? 'Зал трёх дверей: левая дверь захлопнулась — ключ у вас, проходите вперёд через запертую дверь.'
          : 'Зал трёх дверей: правая заперта, левая ведёт в тёмный коридор.';
      } else {
        hint = S.roomType === 'combat' || S.roomType === 'boss' || S.roomType === 'secret' ? 'Комната очищена — дверь впереди открыта.' : 'Здесь спокойно. Отдыхайте и идите дальше.';
      }
    }
    $('#act-hint').textContent = hint;
    renderQuickBar();
  }

  function cast2Toggle() {
    const nextOn = !(S.cast2On !== false);
    if (!nextOn && S.cast2Offered) act(() => Engine.endHeroTurn(S));
    S.cast2On = nextOn;
    saveGame();
    refresh();
    toast('Второе заклинание за очко колдовства: ' +
      (S.cast2On ? 'включено — после первого заклинания в бою можно сотворить второе за 1 очко'
        : 'выключено — ход заканчивается сразу после заклинания'));
  }

  // панель быстрых скиллов в бою: фокусы (cantrips) и Медитация — в один клик,
  // без копания в меню «Умения» / «Заклинания». Фокусы бесконечны, поэтому именно
  // они чаще всего нужны вместо атаки оружием.
  function renderQuickBar() {
    const host = $('#act-quick');
    if (!S || S.phase !== 'combat' || S.phase === 'dead') { host.classList.add('hidden'); host.innerHTML = ''; return; }
    const cantrips = (CLASSES[S.cls].spells[0] || []).filter(id => SPELLS[id] && SPELLS[id].lvl === 0);
    const hasRec = Engine.featUnlocked(S, 'recover');
    if (!cantrips.length && !hasRec) { host.classList.add('hidden'); host.innerHTML = ''; return; }
    const heroTurn = Engine.isHeroTurn(S) && !busy;
    // оффер «второго заклинания» висит (v=20261215c): фокусы — не заклинания, Медитация —
    // умение; весь хотбар блокируется, остались кнопка «Заклинания» и «Завершить ход».
    const offerLock = !!S.cast2Offered;
    const QI = { firebolt: '🔥', viciousmockery: '💢', recover: '🧘' };
    let h = '<span class="q-label">Скиллы</span>';
    cantrips.forEach(id => {
      const sp = SPELLS[id];
      h += `<button class="btn quick" data-qcast="${id}" ${heroTurn && !offerLock ? '' : 'disabled'}>${QI[id] || '✦'} ${sp.name}</button>`;
    });
    if (hasRec) {
      const off = S.recoverLeft <= 0;
      h += `<button class="btn quick" data-qrec="1" ${heroTurn && !off && !offerLock ? '' : 'disabled'}>🧘 Медитация${off ? ' · истрат.' : ' · ' + S.recoverLeft}</button>`;
    }
    if (S.cls === 'sorcerer' && S.sorcPtsMax > 0) {
      const c2on = S.cast2On !== false;
      h += `<button class="btn quick cast2-tog${c2on ? ' on' : ''}" id="cast2-quick" title="Второе заклинание за очко колдовства: после первого заклинания 1-го круга и выше в бою ход не заканчивается — можно сотворить второе за 1 очко. Заговоры (например, Огненный снаряд) — не заклинания: ход они не удерживают. Выключите, если хотите заканчивать ход сразу после первого заклинания.">⚡ 2-е заклинание: ${c2on ? 'вкл' : 'выкл'}</button>`;
    }
    host.innerHTML = h;
    host.classList.remove('hidden');
    $$('#act-quick [data-qcast]').forEach(b => { b.onclick = () => doCastSpell(b.dataset.qcast, false); });
    const rb = $('#act-quick [data-qrec]');
    if (rb) rb.onclick = () => doAbility('recover');
    const q2 = $('#act-quick #cast2-quick');
    if (q2) q2.onclick = cast2Toggle;
  }

  // ═══ АНИМАЦИИ ЮНИТОВ ═══
  function unitEl(uid) {
    if (uid === 'hero') return $('#sc-hero .dd-sp');
    if (uid === 'ally') return $('#sc-ally .ally-sp');   // v=20261224a: напарница (эльфийка в пещере)
    if (uid === 'ally2') return $('#sc-ally2 .ally-sp'); // v=20261224m: вторая эльфийка (наёмная/квестовая — slot)
    return document.querySelector(`#sc-enemies .enemy-unit[data-uid="${uid}"] .dd-sp`);
  }
  function unitCenter(uid) {
    const sc = $('#scene');
    const s = sc.getBoundingClientRect();
    const el = unitEl(uid);
    if (el) {
      const r = el.getBoundingClientRect();
      lastPos[uid] = { x: r.left + r.width / 2 - s.left, y: r.top - s.top };
      return lastPos[uid];
    }
    if (lastPos[uid]) return lastPos[uid];
    return { x: s.width / 2, y: s.height / 2 };
  }
  // центр юнита (не верхушка, как unitCenter) — якорь снарядов и взрывов (fx.js)
  function unitMid(uid) {
    const sc = $('#scene').getBoundingClientRect();
    const el = unitEl(uid);
    if (el) {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2 - sc.left, y: r.top + r.height / 2 - sc.top };
    }
    const p = unitCenter(uid);
    return p ? { x: p.x, y: p.y + 26 } : { x: sc.width / 2, y: sc.height / 2 };
  }
  // v=20261216f: режиссёр боя (порт 2.0): лоток d20, дуги клинков, формы смерти.
  // Темп = кнопка «Темп»: 0 («мгновенно») — director молчит (tempo())
  const Dir = createCombatDirector({ scene: $('#scene'), unit: unitEl, point: unitMid, tempo: () => speed });
  function floatAt(uid, text, cls) {
    const p = unitCenter(uid);
    const d = document.createElement('div');
    d.className = 'float ' + (cls || '');
    d.textContent = text;
    d.style.left = p.x + 'px';
    d.style.top = (p.y - 8) + 'px';
    // v=20261216a: время жизни цифры — под темп (floatUp имел фикс. 1.05 с: на быстром
    // темпе цифры висели в воздухе и накладывались на цифры следующей атаки)
    const life = speed ? Math.round(1150 / speed) : 1150;
    d.style.animationDuration = life + 'ms';
    $('#sc-fx').appendChild(d);
    setTimeout(() => d.remove(), life + 100);
  }
  function badgeAt(uid, html) {
    const p = unitCenter(uid);
    const d = document.createElement('div');
    d.className = 'roll-badge';
    d.innerHTML = html;
    d.style.left = p.x + 'px';
    d.style.top = (p.y - 4) + 'px';
    $('#sc-fx').appendChild(d);
    return d;
  }
  function animClass(uid, cls, ms) {
    const el = unitEl(uid);
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;   // перезапуск анимации
    const dur = speed ? Math.round(ms / speed) : ms;
    el.dataset.animDur = String(dur);
    el.style.animationDuration = dur + 'ms';
    el.classList.add(cls);
    setTimeout(() => {
      el.classList.remove(cls);
      // длительность не стираем, если элемент уже занял другая анимация (dying/fleeing)
      // или её выставил другой вызов
      if (!el.classList.contains('dying') && !el.classList.contains('fleeing') &&
          el.dataset.animDur === String(dur)) el.style.animationDuration = '';
    }, dur + 30);
  }
  // Сближение атакующего с целью (ближний бой): шаг к цели, выпад, затем возврат.
  const MELEE_GAP = 52;   // пиксельная дистанция до цели после сближения
  function moveToward(uid, targetUid) {
    const el = unitEl(uid);
    if (!el || speed === 0) return Promise.resolve(false);
    const from = unitCenter(uid), to = unitCenter(targetUid);
    if (!from || !to) return Promise.resolve(false);
    const scW = $('#scene').getBoundingClientRect().width;
    const dir = to.x >= from.x ? 1 : -1;
    let dest = to.x - dir * MELEE_GAP;   // встать перед целью, со стороны подхода
    dest = Math.max(46, Math.min(scW - 46, dest));
    const dx = dest - from.x;
    if (Math.abs(dx) < 24) return Promise.resolve(false);
    const dur = Math.round(300 / speed);
    const jab = Math.max(60, Math.round(110 / speed));
    el.style.transition = 'transform ' + dur + 'ms ease-out';
    el.style.transform = 'translateX(' + dx + 'px)';
    return new Promise(res => {
      setTimeout(() => {
        el.style.transition = 'transform ' + jab + 'ms ease-in';
        el.style.transform = 'translateX(' + (dx + dir * 15) + 'px)';
        setTimeout(() => res(true), jab + 15);
      }, dur);
    });
  }
  function moveBack(uid) {
    const el = unitEl(uid);
    if (!el) return Promise.resolve();
    const dur = Math.round(340 / speed);
    el.style.transition = 'transform ' + dur + 'ms ease-in-out';
    el.style.transform = 'translateX(0px)';
    return new Promise(res => setTimeout(() => {
      el.style.transition = '';
      el.style.transform = '';
      res();
    }, dur + 25));
  }
  // герой входит в новую комнату (сброс после побега/смертельной анимации)
  function resetHero() {
    const el = $('#sc-hero .dd-sp');
    if (!el) return;
    el.classList.remove('fleeing', 'dying', 'hit', 'lunge-r', 'lunge-l', 'pulse');
    el.style.transition = '';
    el.style.transform = '';
    el.style.animationDuration = '';
    el.classList.remove('hero-in');
    void el.offsetWidth;
    el.style.animationDuration = (speed ? 0.55 / speed : 0.55) + 's';   // v=20261216a: вход под темп
    el.classList.add('hero-in');
  }
  function banner(html, cls, ms) {
    const host = $('#sc-banner-host');
    const d = document.createElement('div');
    d.className = 'sc-banner ' + (cls || '');
    d.innerHTML = html;
    // bannerIn имеет фиксированную длительность в CSS (2.4 с; .small — 1.3 с): анимация
    // следует за темпом, а удаление — после завершения затухания (v=aw аудит: на быстром
    // темпе баннер исчезал, будучи ещё полностью видимым)
    const base = cls === 'small' ? 1.3 : 2.4;
    d.style.animationDuration = (speed ? base / speed : base) + 's';
    host.appendChild(d);
    setTimeout(() => d.remove(), speed ? Math.max(ms || 2450, base * 1000 + 60) / speed : 350);
  }

  async function allyComment() {
    if (!S) return;
    const al = [S.ally, S.ally2].filter(a => a && a.hp > 0);
    if (!al.length) return;
    if (Math.random() >= 0.33) return;
    const speaker = al.length === 2 ? al[Math.random() < 0.5 ? 0 : 1] : al[0];
    const slot = speaker === S.ally2 ? 'ally2' : 'ally';
    // v=26q: у тифлинки-чернокнижницы (warlock) СВОЙ набор реплик (ALLY_COMMENTS.warlock —
    // золото + сила через магию); у эльфийек — прежний общий ALLY_COMMENTS
    const CB = speaker.kind === 'warlock' ? ALLY_COMMENTS.warlock : ALLY_COMMENTS;
    const foes = (S.enemies || []).filter(e => e.alive && CB.enemies[e.id]);
    let text;
    if (foes.length && Math.random() < 0.7) {
      const f = foes[Math.floor(Math.random() * foes.length)];
      text = CB.enemies[f.id];
    } else if (Math.random() < 0.75) {
      text = CB.places[Math.floor(Math.random() * CB.places.length)];
    } else {
      text = CB.morale[Math.floor(Math.random() * CB.morale.length)];
    }
    if (!text) return;
    const p = unitCenter(slot);
    const sc = $('#scene').getBoundingClientRect();
    const d = document.createElement('div');
    d.className = 'boss-taunt';
    d.textContent = text;
    d.style.left = Math.max(126, Math.min(sc.width - 126, p.x)) + 'px';
    d.style.top = Math.max(60, p.y - 84) + 'px';
    $('#sc-fx').appendChild(d);
    setTimeout(() => d.remove(), 5200);
    await sleep(1200);
  }

  // ═══ ПЛЕЕР СОБЫТИЙ ═══
  async function playAll(evs) {
    if (!evs || !evs.length) { refresh(); return; }
    busy = true;
    updateActions();
    for (const ev of evs) {
      try { await playOne(ev); } catch (err) { console.error('playOne', err, ev); }
      refresh();
    }
    busy = false;
    visHeroHp = null;   // v=20261215r: промежуточный hp героя больше не держим — финальный refresh
    visAllyHp = null;   // v=20261224l: то же для напарницы — финальный refresh из state
    visAllyHp2 = null;  // v=20261224m: то же для второй эльфийки
    // полный refresh, не только updateActions: контекстные кнопки (Торговец/сундук/
    // вода) создаются в renderCtx() с disabled=busy и оживают только при новом
    // renderCtx — иначе после проигрывания входа в комнату они остаются серыми
    refresh();
    // модалку левелапа открываем только если она ещё закрыта (E2E 2026-12-13): pump()
    // проигрывает ходы врагов тем же playAll, и его вызовы перезаменяли бы уже открытую
    // модалку следующим событием очереди — игрок видел бы не первую награду, а последнюю
    if (lvlQueue.length && $('#modal-level').classList.contains('hidden')) showLevelModal();
  }

  function wlCastAnim(asSlot, targetUid) {
    const scene = document.getElementById('scene');
    const fx = document.getElementById('sc-fx') || scene;
    const src = unitEl(asSlot);
    const tgt = unitEl(targetUid);
    if (!scene || !src || !fx) return;
    const arm = src.querySelector('.dd-arm-r');
    if (arm) {
      if (!arm.querySelector('.palmmk')) {
        const bb = arm.getBBox();
        const mk = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        mk.setAttribute('class', 'palmmk');
        mk.setAttribute('cx', (bb.x + bb.width / 2).toFixed(2));
        mk.setAttribute('cy', (bb.y + bb.height - 1).toFixed(2));
        mk.setAttribute('r', '0.6');
        mk.setAttribute('fill', 'none');
        arm.appendChild(mk);
      }
      arm.classList.add('wl-raise');
      setTimeout(() => arm.classList.remove('wl-raise'), 760);
    }
    setTimeout(() => {
    const sr = scene.getBoundingClientRect();
    const mk = arm && arm.querySelector('.palmmk');
    let hand;
    if (mk) { const pr = mk.getBoundingClientRect(); hand = { x: pr.left + pr.width / 2 - sr.left, y: pr.top + pr.height / 2 - sr.top }; }
    else { const aR = (arm || src).getBoundingClientRect(); hand = { x: aR.left + aR.width * 0.5 - sr.left, y: aR.top + aR.height * 0.16 - sr.top }; }
    let to = { x: hand.x + 140, y: hand.y };
    if (tgt) { const tr = tgt.getBoundingClientRect(); to = { x: tr.left + tr.width / 2 - sr.left, y: tr.top + tr.height / 2 - sr.top }; }
    const dx = to.x - hand.x, dy = to.y - hand.y;
    const bolt = document.createElement('div');
    bolt.className = 'wl-zap';
    bolt.style.left = hand.x + 'px';
    bolt.style.top = hand.y + 'px';
    bolt.style.rotate = Math.atan2(dy, dx) + 'rad';
    bolt.innerHTML = '<svg viewBox="0 0 64 22" preserveAspectRatio="none"><path d="M2 11 L20 5 L15 10 L36 4 L29 11 L54 7 L42 13 L62 11" fill="none" stroke="#ff2d2d" stroke-width="3.4" stroke-linecap="round"/><path d="M2 11 L20 5 L15 10 L36 4 L29 11 L54 7 L42 13 L62 11" fill="none" stroke="#b79ced" stroke-width="1.8" stroke-linecap="round"/></svg>';
    fx.appendChild(bolt);
    if (speed !== 0) Sound.zap();   // v=26u: звук электричества синхронен вылету молнии
    bolt.animate([
      { transform: 'translate(0px,0px) scaleX(.4)', opacity: 0 },
      { transform: 'translate(' + (dx * 0.3) + 'px,' + (dy * 0.3) + 'px) scaleX(1)', opacity: 1, offset: 0.3 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scaleX(1)', opacity: 1 },
    ], { duration: 320, easing: 'ease-in' }).onfinish = () => {
      bolt.remove();
      const fl = document.createElement('div');
      fl.className = 'wl-zap-hit';
      fl.style.left = to.x + 'px';
      fl.style.top = to.y + 'px';
      fx.appendChild(fl);
      setTimeout(() => fl.remove(), 430);
    };
    }, 280);
  }
  async function playOne(ev) {
    // эффекты заклинаний (fx.js) масштабируются темпом; 0 — «мгновенно», без эффектов
    Fx.speed = speed;
    // процедурный звук (sound.js): диспетчер для всех событий, кроме атак —
    // их озвучивает анимация (взмах в начале + исход броска); при темпе «мгновенно» тишина
    if (speed !== 0 && ev.t !== 'atk' && ev.t !== 'eatk') Sound.forEvent(ev);
    // музыка (music.js): сцену ведём всегда (и при темпе «мгновенно»), а интенсивность
    // боя и фанфары — только при слышимом темпе
    Music.event(ev, speed !== 0);
    switch (ev.t) {
      case 'room': {
        const tname = ROOM_RU[ev.type] || '';
        banner((ev.cursed ? (ev.cursedEnh ? '☠ КОМНАТА ПОРАЖЕНА УСИЛЕННЫМ КРОВАВЫМ ПРОКЛЯТИЕМ' : '☠ КОМНАТА ПОРАЖЕНА КРОВАВЫМ ПРОКЛЯТИЕМ') : (ev.type === 'boss' ? '⚠ СТРАЖ ЭТАЖА ⚠' : ev.name)) +
          `<small>Этаж ${Engine.floorOf(ev.room)} · комната ${Engine.roomInFloor(ev.room)} · ${tname}${ev.coffin ? ' · ⚰ гроб' : ''}</small>`,
          (ev.type === 'boss' || ev.cursed) ? 'boss' : '');
        applySceneTheme();
        if (ev.type === 'three_doors') tdExitOpen = false;   // новый зал — центральная дверь снова закрыта
        refreshHeroSprite();                                 // модель с золотым плащом с 16-го этажа
        resetHero();
        renderAlly();                                        // v=20261224a: слой напарницы (пуст при выходе из пещеры)
        renderProp();
        renderEnemies();
        renderInit();
        await sleep(700);
        await allyComment();   // v=20261224m: реплика спутницы (33% — декоративный Math.random)
        break;
      }
      case 'bossTaunt': {
        if (speed !== 0) {
          const en = S.enemies.find(x => x.uid === ev.uid);
          const eb = en && ENEMIES[en.id];
          if (eb && eb.etype === 'dragon') Sound.roar();
        }
        if (!unitEl(ev.uid) && S && S.phase === 'combat') renderEnemies();
        const p = unitCenter(ev.uid);
        const scW = $('#scene').getBoundingClientRect().width;
        const d = document.createElement('div');
        d.className = 'boss-taunt';
        d.textContent = ev.text;
        d.style.left = Math.max(126, Math.min(scW - 126, p.x)) + 'px';
        d.style.top = Math.max(80, p.y - 78) + 'px';
        $('#sc-fx').appendChild(d);
        setTimeout(() => d.remove(), 7000);
        await sleep(2500);
        break;
      }
      case 'merchantTalk': {
        // Реплика торговца: то же комикс-облачко, что и у босса, но над лавкой
        const wrap = document.querySelector('#sc-prop .prop-wrap');
        const sr = $('#scene').getBoundingClientRect();
        let x = sr.width / 2, y = 150;
        if (wrap) {
          const r = wrap.getBoundingClientRect();
          x = r.left + r.width / 2 - sr.left;
          y = r.top - sr.top;
        }
        const d = document.createElement('div');
        d.className = 'boss-taunt';
        d.textContent = ev.text;
        d.style.left = Math.max(126, Math.min(sr.width - 126, x)) + 'px';
        d.style.top = Math.max(80, y - 78) + 'px';
        $('#sc-fx').appendChild(d);
        await sleep(2500);
        d.remove();
        break;
      }
      case 'held': {
        // v=20261216j — вещь придержана торговцем: короткое подтверждение
        banner('🔒 Торговец придержит вашу вещь до следующей встречи.', 'small', 1400);
        break;
      }
      case 'combatStart':
        renderEnemies();
        renderInit();
        await sleep(420);
        break;
      case 'turn':
        renderInit();
        updateActions();
        await sleep(190);
        break;
      case 'round':
        banner('Раунд ' + ev.n, 'small', 1400);
        await sleep(300);
        break;
      case 'atk': {
        const spell = !!ev.spell;
        let st = null;
        if (speed !== 0) Sound.swing();
        // v=20261216f: лоток d20 сверху сцены + замах руки/болт дальнего боя (порт 2.0)
        Dir.dice({ roll: ev.roll, res: ev.res }); if (speed !== 0) Sound.dice(speed);
        Dir.prepare({ t: 'atk', target: ev.target, ranged: ev.ranged, spell }, S.cls);
        if (spell && speed !== 0) {
          st = Fx.styleFor(ev.sid);
          const hm = unitMid('hero');
          animClass('hero', 'fx-castglow', 480);        // герой вспыхивает при касте
          await Fx.chargeGlow(hm.x, hm.y, st);          // искры сходятся в ладони
        }
        const moved = (!spell && !ev.ranged) ? await moveToward('hero', ev.target) : false;
        // v=20261224b: лучник НЕ делает ближнего рывка — режиссёр рисует отдачу + стрелу (prepare)
        if (!moved && !spell && !ev.ranged) animClass('hero', 'lunge-r', 560);
        const b = badgeAt('hero',
          `<div class="rb-main">d20: ${ev.roll}</div>` +
          `<div class="rb-sub">${ev.spell || ev.weapon || 'Атака'} · ${fmtB(ev.bonus)}` +
          (ev.parts && ev.parts.length ? ' (' + ev.parts.join(', ') + ')' : '') + '</div>');
        // снаряд летит, пока показывается d20; при промахе рассеивается, при попадании — взрыв
        let flight = null;
        if (spell && speed !== 0) flight = Fx.fly(unitMid('hero'), unitMid(ev.target), st, {});
        await sleep(430);
        if (flight) await flight;
        const rc = ev.res === 'crit' ? 'crit' : ev.res === 'hit' ? 'ok' : 'bad';
        const rt = ev.res === 'crit' ? 'КРИТ!' : ev.res === 'hit' ? 'попадание' : 'мимо';
        b.insertAdjacentHTML('beforeend', `<div class="rb-res ${rc}">= ${ev.total} vs КД ${ev.ac} — ${rt}</div>`);
        // v=20261216f: исход — дуга клинка/свечение/искры; промах — откат или scatter о щит;
        // крит — зум сцены и золотой взрыв (порт 2.0)
        Dir.strike({ t: 'atk', target: ev.target, res: ev.res, spell: !!ev.spell, ranged: !!ev.ranged },
          S.cls, !!(S.eq && S.eq.shield));
        if (speed !== 0) Sound.result(ev, true);
        if (spell && speed !== 0) {
          const tp = unitMid(ev.target);
          if (ev.res === 'miss') await Fx.burst(tp.x, tp.y, st, { kind: 'fizzle' });
          else await Fx.burst(tp.x, tp.y, st, { size: ev.res === 'crit' ? 1.3 : 1 });
        } else if (ev.res === 'miss') floatAt(ev.target, 'мимо', 'miss');
        await sleep(ev.res === 'miss' ? 320 : 240);
        b.remove();
        if (moved) await moveBack('hero');
        break;
      }
      case 'eatk': {
        if (speed !== 0) {
          const en = S.enemies.find(x => x.uid === ev.uid);
          const eb = en && ENEMIES[en.id];
          Sound.enemyVoice((eb && (eb.etype || ETYPES[en.id])) || 'beast', en ? en.id : null, eb ? eb.size : null);
          Sound.swing();
        }
        const presRes = ev.res === 'block' ? 'miss' : ev.res;
        Dir.dice({ roll: ev.roll, res: presRes, foe: 1 }); if (speed !== 0) Sound.dice(speed);
        Dir.prepare({ t: 'eatk', uid: ev.uid, ranged: ev.ranged }, S.cls);
        const moved = !ev.ranged ? await moveToward(ev.uid, 'hero') : false;
        // v=20261224b: лучник НЕ бьёт в упор — отдача тетивы + стрела в цель (prepare ranged)
        if (!moved && !ev.ranged) animClass(ev.uid, 'lunge-l', 560);
        const b = badgeAt(ev.uid,
            `<div class="rb-main">${ev.name}: d20 ${ev.roll}</div>` +
            `<div class="rb-sub">${ev.attack} · ${fmtB(ev.bonus)}` + (ev.cw ? ` · колкое слово −${ev.cw}` : '') + '</div>');
        await sleep(430);
        const rt = ev.res === 'block' ? 'БЛОК!' : ev.res === 'crit' ? 'КРИТ!' : ev.res === 'hit' ? 'попадание' : 'мимо';
        const rc = ev.res === 'block' ? 'ok' : ev.res === 'crit' ? 'crit' : ev.res === 'hit' ? 'ok' : 'bad';
        b.insertAdjacentHTML('beforeend', `<div class="rb-res ${rc}">= ${ev.total} vs КД ${ev.ac} — ${rt}</div>`);
        // v=20261216f: исход по герою; промах при щите — рассеивание «блок» (порт 2.0)
        // v=20261226l: рассеивание теперь и у блока (presRes), промах — без «блока»
        Dir.strike({ t: 'eatk', uid: ev.uid, res: presRes, ranged: !!ev.ranged }, S.cls, !!(S.eq && S.eq.shield));
        if (speed !== 0) Sound.result(ev.res === 'block' ? { res: 'miss' } : ev, false);
        if (ev.res === 'block') floatAt('hero', 'блок', 'note');
        else if (ev.res === 'miss') floatAt('hero', 'мимо', 'miss');
        await sleep(ev.res === 'miss' ? 320 : 240);
        b.remove();
        if (moved) await moveBack(ev.uid);
        break;
      }
      case 'dmg': {
        if (ev.note === 'иммунитет') {
          floatAt(ev.target, 'иммунитет', 'note');
          await sleep(420);
          break;
        }
        // v=20261216f: свечение стихии + вспышка + отдача (порт 2.0); при темпе
        // WAAPI перекрывает наш hitShake — остаётся один «чистый» удар без двойника
        Dir.damage(ev);
        animClass(ev.target, 'hit', 420);
        floatAt(ev.target, (ev.saved ? '½ ' : '') + '−' + ev.amt, ev.crit ? 'crit' : 'd-' + dmgCls(ev.dtype));
        if (ev.crit && ev.target === 'hero') animClass('hero', 'hit', 420);
        // v=20261215r: бары — из hp события (промежуточное значение); для героя —
        // visHeroHp (refresh() рисует панель героя из него, пока проигрывание идёт)
        if (ev.target !== 'hero') updateEnemyBars(ev);
        else if (ev.hp != null) visHeroHp = ev.hp;
        await sleep(360);
        break;
      }
      case 'heal': {
        // лечение — золотые искры всплывают вокруг цели (кроме регенерации тролля)
        if (speed !== 0 && ev.note !== 'регенерация') {
          const p = unitMid(ev.target || 'hero');
          Fx.healSparkles(p.x, p.y);
        }
        floatAt(ev.target || 'hero', '+' + ev.amt + (ev.note ? ' ' + ev.note : ''), 'heal');
        if (ev.hp != null) {
          if ((ev.target || 'hero') === 'hero') visHeroHp = ev.hp;
          else updateEnemyBars(ev);
        }
        await sleep(340);
        break;
      }
      case 'revive':
        // ☥ Талисман бессмертия сгорел — герой восстал (баннер + золотая пульсация)
        banner('☥ ТАЛИСМАН БЕССМЕРТИЯ<br><small>' + (ev.room <= 1 ? 'герой восстаёт прямо посреди боя' : 'герой восстаёт в предыдущем зале') + '</small>', 'boss', 2600);
        animClass('hero', 'pulse', 1200);
        await sleep(1000);
        break;
      case 'santa': {
        // 🎅 дружественный Дед Мороз на привале — дарит предмет под класс (лучше текущего на +1)
        const nm = Engine.itemName ? Engine.itemName(ev.item) : 'подарок';
        banner('🎅 ДЕД МОРОЗ<br><small>дарит: ' + nm + '</small>', 'boss', 2800);
        animClass('hero', 'pulse', 900);
        await sleep(700);
        break;
      }
      case 'save': {
        if (speed !== 0) { Dir.dice({ roll: ev.roll, res: ev.ok ? 'hit' : 'miss', save: 1 }); Sound.dice(speed); }
        const b = badgeAt('hero',
          `<div class="rb-main">Спасбросок ${ABIL_SHORT[ev.ab]}</div>` +
          `<div class="rb-sub">d20 ${ev.roll} ${fmtB(ev.bonus)} = ${ev.total} vs СЛ ${ev.dc}${ev.label ? ' · ' + ev.label : ''}</div>` +
          `<div class="rb-res ${ev.ok ? 'ok' : 'bad'}">${ev.ok ? 'успех' : 'провал'}</div>`);
        await sleep(640);
        b.remove();
        break;
      }
      case 'esave': {
        // v=20261216o — спасбросок ВРАГА: тот же красный лоток (foe: 1)
        if (speed !== 0) { Dir.dice({ roll: ev.roll, res: ev.ok ? 'hit' : 'miss', save: 1, foe: 1 }); Sound.dice(speed); }
        const b = badgeAt(ev.uid,
          `<div class="rb-main">${ABIL_SHORT[ev.ab]} ${ev.total} vs СЛ ${ev.dc}</div>` +
          `<div class="rb-res ${ev.ok ? 'bad' : 'ok'}">${ev.ok ? 'сопротивился' : 'не справился'}</div>`);
        await sleep(540);
        // v=20261216a: «Стойкость нежити» — бар возвращается на 1 хит (смертельный 'dmg'-событие
        // приносило hp<=0, и бар зависал на 0% до следующего попадания по зомби)
        if (ev.fort && ev.ok) updateEnemyBars({ target: ev.uid, hp: 1 });
        b.remove();
        break;
      }
      case 'spellDmg': {
        // v=20261218m: Dir.damage отсюда УБРАН — на одно попадание заклинания на спасбросок
        // реакция рисовалась ДВАЖДУ ('spellDmg' + следующий за ним кейс 'dmg'): живой замер
        // (проба 2026-12-18, iframe 412×742) показал две одинаковые отдачи героя (−5px WAAPI)
        // на одно попадание заклинания врага + hitShake. Кейс остаётся ЧИСТО визуальным
        // (снаряд/взрыв/ряб/волна); итоговая реакция попадания (свечение + отдача + hitShake +
        // цифра + бары) — только кейс 'dmg' (parity с цифрами урона, комментарий ниже, v=20261214f)
        // заклинания на спасбросок: детонация по цели. По всем врагам —
        // Огненный шар (снаряд + вспышка + тряска), Дребезги (ударная волна от
        // героя), Огненные ладони (огонь на каждом); одиночные — рябь/волна шёпота
        if (speed !== 0 && ev.sid) {
          const st = Fx.styleFor(ev.sid, ev.dtype);
          const p = unitMid(ev.uid);
          const aoe = !!(st.aoe || (SPELLS[ev.sid] && SPELLS[ev.sid].target === 'allEnemies'));
          if (aoe && ev.first !== false) {
            const hm = unitMid('hero');
            if (st.fly) await Fx.fly(hm, p, st, { big: true });
            if (st.shock) await Fx.shockRing(hm, st);
            await Fx.burst(p.x, p.y, st, { size: (st.size || 1) * 1.15 });
            if (st.flash) Fx.flash(st);
            if (st.quake) Fx.quake();
            await sleep(180);
          } else if (aoe) {
            await Fx.burst(p.x, p.y, st, { size: (st.size || 1) * 0.85 });
          } else if (!st.fly) {
            await Fx.burst(p.x, p.y, st, {});            // Злая насмешка — рябь прямо на враге
          } else {
            // Диссонантный шёпот — волна летит в цель; заклинание Бездны (v-k) — снаряд от кастера
            await Fx.fly(ev.from ? unitMid(ev.from) : unitMid('hero'), p, st, {});
            await Fx.burst(p.x, p.y, st, {});
          }
        }
        await sleep(430);
        break;
      }
      case 'fxnote':
        if (speed !== 0 && ev.sid === 'shield') {         // Щит — барьер вокруг героя
          const p = unitMid('hero');
          await Fx.barrier(p.x, p.y, Fx.styleFor('shield'));
        }
        if (speed !== 0 && ev.sid === 'mirrorimage') {    // Отражения — кольца-мерцания + двойники
          const p = unitMid('hero');
          animClass('hero', 'fx-veil', 920);
          await Fx.veil(p.x, p.y, Fx.styleFor('mirrorimage'));
        }
        floatAt(ev.target || 'hero', ev.text, 'note');
        await sleep(360);
        break;
      case 'status':
        floatAt(ev.target || 'hero', ev.name + '!', 'note');
        await sleep(330);
        break;
      case 'summon': {
        // Призыв родни (v=20261221g): новые враги уже в state.enemies (движок добавил их до
        // события) — пересборка ряда + плашка над лордом + звук (строку хроники пишет движок)
        renderEnemies();
        floatAt(ev.uid, 'Призыв родни', 'note');
        Sound.react();
        await sleep(420);
        break;
      }
      case 'react':
        floatAt('hero', '✦ ' + ev.name + (ev.amt ? ' ' + ev.amt : ''), 'note');
        animClass('hero', 'pulse', 620);
        await sleep(400);
        break;
      case 'smite': {
        // v=20261216a: цель — из события (движок пишет target); прежняя цепочка
        // S.target → targetUid → 'hero' могла уронить всплеск и цифру не на ту цель
        const t = ev.target || S.target || targetUid || 'hero';
        if (speed !== 0) {   // божественная кара — столб излучения и искры
          const p = unitMid(t);
          Fx.burst(p.x, p.y, Fx.styleFor('smite'), {});
        }
        // v=20261216a: цифру не дублируем — урон показывает соседнее 'dmg'-событие (−N);
        // «✦ Кара +N» с плюсом читалась как лечение (урок v=20261214f про двойные цифры)
        floatAt(t, '✦ Кара' + (ev.slot ? ' · ячейка ' + ev.slot : ''), 'd-radiant');
        animClass(t, 'pulse', 620);
        await sleep(540);
        break;
      }
      case 'die': {
        // v=20261216f: форма смерти по облику (порт 2.0): дракон/великан падает, нежить
        // всплывает и тает, тень рассыпается, элементаль гаснет; босс — взрыв искр
        const en = S.enemies.find(x => x.uid === ev.uid);
        const eb = en && ENEMIES[en.id];
        Dir.death({ uid: ev.uid, shadow: !!(en && en.shadow), boss: !!(en && en.boss), id: en ? en.id : null },
          (eb && eb.etype) || (en && ETYPES[en.id]) || 'beast');
        const u = document.querySelector(`#sc-enemies .enemy-unit[data-uid="${ev.uid}"]`);
        if (u) {
          unitCenter(ev.uid);
          // deathFade идёт под темп (v=aw аудит): иначе на быстром темпе плита удалялась
          // во время затухания — враг визуально «исчезал» на полупрозрачности
          const sp = u.querySelector('.dd-sp');
          if (sp) {
            sp.style.animationDuration = (speed ? 0.75 / speed : 0.75) + 's';
            sp.classList.add('dying');
          }
          const card = u.querySelector('.e-card');
          card.style.transition = 'opacity ' + (speed ? 0.5 / speed : 0.5) + 's';
          card.style.opacity = '0';
        }
        // v=20261216a: 790 вместо 640 — deathFade (0.75 с) успевает доиграть до
        // удаления плиты на обычном темпе (640 обрезало затухание)
        await sleep(790);
        if (u) u.remove();
        // v=20261216ad: .crowded обновляем на месте (без ожидания пересборки сцены):
        // после смерти четвёртого врага остаток сразу получает рядовой расклад;
        // v=20261218a: тот же refreshCrowded, что и в renderEnemies (с членом по высоте)
        refreshCrowded($('#sc-enemies'));
        if (targetUid == null || !S.enemies.some(e => e.uid === targetUid && e.alive)) {
          const first = S.enemies.find(e => e.alive);
          targetUid = first ? first.uid : null;
          renderTargeting();
        }
        break;
      }
      case 'xp':
        floatAt('hero', '+' + ev.amt + ' опыта', 'xp');
        await sleep(260);
        break;
      case 'gold':
        floatAt('hero', '+' + ev.amt + ' зол.' + (ev.note ? ' (' + ev.note + ')' : ''), 'goldf');
        await sleep(240);
        break;
      case 'loot':
        lootPopup(ev);
        await sleep(560);
        break;
      case 'levelup':
        lvlQueue.push(ev);
        banner('⭑ НОВЫЙ УРОВЕНЬ ⭑', '', 1500);
        await sleep(300);
        break;
      case 'victory':
        banner('Комната очищена', '');
        renderEnemies();
        renderProp();
        renderInit();
        await sleep(720);
        break;
      case 'boss9slain':
        banner('Могучий враг повержен,<br>но охота продолжается', '', 3200);
        renderEnemies();
        renderProp();
        renderInit();
        await sleep(2800);
        break;
      case 'dead':
        await deathSeq();
        break;
      case 'fled': {
        banner('Отступление', 'small', 1400);
        // герой отбегает влево за край сцены, затем появляется в предыдущем зале
        const el = $('#sc-hero .dd-sp');
        if (el && speed !== 0) {
          el.style.animationDuration = (1.05 / speed) + 's';
          el.classList.remove('fleeing');
          void el.offsetWidth;
          el.classList.add('fleeing');
        }
        await sleep(1150);
        resetHero();
        applySceneTheme();
        renderProp();
        renderEnemies();
        renderInit();
        break;
      }
      case 'fleeRoll': {
        const b = badgeAt('hero',
          `<div class="rb-main">Побег: d20 ${ev.roll} ${fmtB(ev.bonus)} = ${ev.total}</div>` +
          `<div class="rb-res ${ev.ok ? 'ok' : 'bad'}">${ev.ok ? 'удалось!' : 'провал — ход потерян (СЛ ' + ev.dc + ')'}</div>`);
        await sleep(640);
        b.remove();
        break;
      }
      case 'err':
        toast(ev.msg);
        await sleep(240);
        break;
      case 'skip':
        floatAt('hero', (ev.name || '') + ': ход пропущен', 'note');
        await sleep(430);
        break;
      case 'enemyAct':
        animClass(ev.uid, 'pulse', 620);
        await sleep(210);
        break;
      case 'slot':
        await sleep(130);
        break;
      case 'overchannel':
        if (speed !== 0) {   // Перегрузка: силовая аура восходит вокруг героя
          const p = unitMid('hero');
          Fx.aura(p.x, p.y, Fx.styleFor('overchannel'));
        }
        floatAt('hero', 'Перегрузка +' + ev.amt + ' (−' + ev.pts + ' очк.)', 'd-psychic');
        await sleep(420);
        break;
      case 'extraTurn':
        banner('Дополнительное действие!', 'small', 1400);
        updateActions();
        await sleep(420);
        break;
      case 'castOffer':
        banner('⚡ Второе заклинание<br>за очко колдовства — или завершите ход', 'small', 1900);
        updateActions();
        await sleep(480);
        break;
      case 'cast2':
        floatAt('hero', '⚡ Второе заклинание (−1 очко)', 'd-psychic');
        await sleep(300);
        break;
      case 'bought':
        toast('Куплено: ' + Engine.itemName(ev.item));
        await sleep(200);
        break;
      case 'sold':
        toast('Продано: ' + Engine.itemName(ev.item) + ' за ' + ev.price + ' зол.');
        await sleep(200);
        break;
      case 'back':
        // v=20261216k — выкуп проданного: то же подтверждение, что и у покупки
        toast('Выкуплено: ' + Engine.itemName(ev.item) + ' за ' + ev.price + ' зол.');
        await sleep(200);
        break;
      case 'equip':
        await sleep(160);
        break;
      case 'longrest':
        floatAt('hero', '✦ полное восстановление ✦', 'heal');
        animClass('hero', 'pulse', 900);
        await sleep(880);
        break;
      // ── таверна / три двери / секция / победа (v=20261213a) ──
      case 'tavernInvite':
        banner('🍺 На этом этаже есть таверна', 'small', 1900);
        await sleep(500);
        break;
      case 'tavern':
        // отдых в таверне (таверные этажи — каждый 5-й от 20): экран таверны покажет doTavern после плеера
        await sleep(240);
        break;
      case 'sectionEnter':
        banner('🚪 Тёмный коридор', 'small', 1500);
        await sleep(450);
        break;
      case 'sectionRoom': {
        const tname = ev.type === 'keychest' ? 'Тайник в конце коридора'
          : ev.type === 'miniboss' ? '⚔ ЗАЛ ХРАНИТЕЛЯ ⚔'
            : ev.type === 'slot' ? '🎰 АЗАРТНЫЙ ЗАЛ 🎰' : 'Тёмный коридор';   // v=20261215s
        banner(tname + `<small>${THREE_DOORS.section} ${ev.idx}/${ev.len}</small>`,
          ev.type === 'miniboss' ? 'boss' : ev.type === 'slot' ? '' : 'small');
        resetHero();
        renderProp();
        renderEnemies();
        renderInit();
        await sleep(650);
        break;
      }
      case 'reels': {
        // Азартный зал (v=20261215s): барабаны автомата крутятся и останавливаются на
        // символах исхода, затем баннер результата и всплывающая ставка
        await playReels(ev);
        break;
      }
      case 'sectionExit':
        tdExitOpen = true;   // центральная дверь зала становится открытой (визуал, не сейв)
        banner('Выход в зал трёх дверей', 'small', 1500);
        renderProp();
        await sleep(500);
        break;
      case 'coffinEnter':
        banner('⚠ ГРОБНИЦА ЛОРДА ⚠', 'boss', 2200);
        await sleep(600);
        break;
      case 'coffinRoom': {
        const tname = ev.type === 'fountain' ? 'Зал фонтана'
          : ev.type === 'coffinboss' ? '⚠ СВИНЦОВЫЙ ЗАЛ ЛОРДА ⚠'
            : ev.type === 'retreat' ? 'Предыдущий зал гробницы' : 'Галереи гробницы';
        banner(tname + `<small>Гробница · комната ${ev.idx}/${ev.len}${ev.boss ? ' · ' + ev.boss : ''}</small>`,
          ev.type === 'coffinboss' ? 'boss' : '');
        resetHero();
        renderProp();
        renderEnemies();
        renderInit();
        await sleep(650);
        break;
      }
      case 'coffinReturn':
        banner('Вы возвращаетесь в склеп', 'small', 1500);
        applySceneTheme();
        renderProp();
        renderEnemies();
        renderInit();
        await sleep(500);
        break;
      case 'caveEnter':
        banner('🕳 ПЕЩЕРА ТЁМНЫХ ЭЛЬФОВ 🕳', 'boss', 2200);
        renderCaveScene();
        await sleep(600);
        break;
      case 'caveRoom': {
        const tname = ev.type === 'well' ? 'Колодец в камне'
          : ev.type === 'chest' ? 'Сухая ниша'
            : ev.type === 'caveboss' ? '⚠ ЛОГОВО МАТРИАРХА ⚠'
              : ev.type === 'cavetreasure' ? 'Сокровищница пещеры'
                : ev.type === 'retreat' ? 'Предыдущий зал пещеры' : 'Коридоры пещеры';
        banner(tname + `<small>Пещера · комната ${ev.idx}/${ev.len}${ev.boss ? ' · ' + ev.boss : ''}</small>`,
          ev.type === 'caveboss' ? 'boss' : '');
        renderCaveScene();
        await sleep(650);
        await allyComment();   // v=20261224m: реплика спутницы в залах пещеры (33%)
        break;
      }
      case 'caveExit':
        banner('Вы выбрались из пещеры', 'small', 1500);
        applySceneTheme();
        renderAlly();
        await sleep(500);
        break;
      case 'caveAllyLeave':
        banner('🧝 ' + ev.name + ' покидает отряд', 'small', 1800);
        renderAlly();
        await sleep(400);
        break;
      case 'caveAllyThank': {
        const asT = ev.as === 'ally2' ? 'ally2' : 'ally';
        const pc = unitCenter(asT);
        const srT = $('#scene').getBoundingClientRect();
        const dT = document.createElement('div');
        dT.className = 'boss-taunt';
        dT.textContent = ev.text;
        dT.style.left = Math.max(126, Math.min(srT.width - 126, pc.x)) + 'px';
        dT.style.top = Math.max(60, pc.y - 84) + 'px';
        $('#sc-fx').appendChild(dT);
        // v=20261224t: время жизни — собственный таймер; v=20261226h: благодарность выросла
        // («Я отправлюсь в таверну») — 7000 -> 9000 мс, чтобы фраза успела дочитаться
        setTimeout(() => dT.remove(), 9000);
        await sleep(1200);
        break;
      }
      case 'allyTalk': {
        // Мольба светлой эльфийки (v=20261224a): комикс-облачко над ней — как merchantTalk
        const wrap = document.querySelector('#sc-prop .prop-wrap .allynpc') || document.querySelector('#sc-prop .prop-wrap');
        const sr = $('#scene').getBoundingClientRect();
        let x = sr.width / 2, y = 150;
        if (wrap) {
          const r = wrap.getBoundingClientRect();
          x = r.left + r.width / 2 - sr.left;
          y = r.top - sr.top;
        }
        const d = document.createElement('div');
        d.className = 'boss-taunt';
        d.textContent = ev.text;
        d.style.left = Math.max(126, Math.min(sr.width - 126, x)) + 'px';
        d.style.top = Math.max(80, y - 78) + 'px';
        $('#sc-fx').appendChild(d);
        // v=20261224t: время жизни — собственный таймер (мольба читается ~5.2 с), пауза короткая
        setTimeout(() => d.remove(), 5200);
        await sleep(1500);
        break;
      }
      case 'allyChains': {
        // v=26q: «Оковы бездны» Антагрии — паралич 1 случайного врага на 1 ход (бейдж над ней,
        // цель скована тенями и пропускает следующий ход — механика в engine, здесь только подача)
        const as = ev.as === 'ally2' ? 'ally2' : 'ally';
        const bc = badgeAt(as,
          `<div class="rb-main">${ev.aname}: «Оковы бездны!»</div>` +
          `<div class="rb-sub">${ev.name} скован тенями — теряет следующий ход</div>`);
        await sleep(620);
        bc.remove();
        break;
      }
      case 'allyAtk': {
        const as = ev.as === 'ally2' ? 'ally2' : 'ally';
        const actor = as === 'ally2' ? S.ally2 : S.ally;
        const isWl = !!(actor && actor.kind === 'warlock');
        if (speed !== 0 && !isWl) Sound.swing();
        // v=20261226o: лоток d20 наёмницы — ЗЕЛЁНЫЙ; v=26q: у Антагрии (ev.wl) — ФИОЛЕТОВЫЙ
        // (ПЕРЕКРАШЕННЫЙ тот же кубик .v-die), цвет в тон её волосам
        Dir.dice({ roll: ev.roll, res: ev.res, ally: 1, wl: isWl ? 1 : 0 }); if (speed !== 0) Sound.dice(speed);
        if (isWl) {
          wlCastAnim(as, ev.uid);   // v=26q: подъём руки + красная молния ИЗ КИСТИ в врага
        } else if (actor && actor.kind === 'militia') {
          Dir.prepare({ t: 'allyatk', uid: as, target: ev.uid, ranged: true }, S.cls);
        } else {
          animClass(as, 'lunge-r', 560);
        }
        const b = badgeAt(as,
          `<div class="rb-main">${ev.name}: d20 ${ev.roll}</div>` +
          `<div class="rb-sub">Атака напарницы · ${fmtB(ev.bonus)}</div>`);
        await sleep(430);
        const rt = ev.res === 'crit' ? 'КРИТ!' : ev.res === 'hit' ? 'попадание' : 'мимо';
        const rc = ev.res === 'crit' ? 'crit' : ev.res === 'hit' ? 'ok' : 'bad';
        b.insertAdjacentHTML('beforeend', `<div class="rb-res ${rc}">= ${ev.total} vs КД ${ev.ac} — ${rt}</div>`);
        if (ev.res === 'miss') floatAt(ev.uid, 'мимо', 'miss');
        await sleep(ev.res === 'miss' ? 320 : 240);
        b.remove();
        break;
      }
      case 'eatkAlly': {
        // Удар врага по напарнице (v=20261224a, не-кастеры 30%): лоток d20 врага, стрелка → напарница
        if (speed !== 0) { Sound.enemyVoice('humanoid', null, null); Sound.swing(); }
        // v=20261226o: красный лоток d20 врага при атаке по наёмнице (та же подача, что у eatk —
        // комментарий кейса обещал «лоток d20 врага», но Dir.dice не вызывался)
        Dir.dice({ roll: ev.roll, res: ev.res, foe: 1 }); if (speed !== 0) Sound.dice(speed);
        // v=20261224b: враг-лучник НЕ бьёт напарнице в упор — стрела (в событии нет флага
        // ranged, берём из карточки врага: attacks[].ranged)
        const eAllyRanged = (() => {
          const en = S.enemies.find(x => x.uid === ev.uid);
          const eb = en && ENEMIES[en.id];
          return !!(eb && eb.attacks && eb.attacks.some(a => a.ranged));
        })();
        // v=20261224m: ev.as — какую эльфийку выбрал враг (слот)
        const as = ev.as === 'ally2' ? 'ally2' : 'ally';
        Dir.prepare({ t: 'eatkAlly', uid: ev.uid, target: as, ranged: eAllyRanged }, S.cls);
        if (!eAllyRanged) animClass(ev.uid, 'lunge-l', 560);
        const b = badgeAt(ev.uid,
          `<div class="rb-main">${ev.name}: d20 ${ev.roll}</div>` +
          `<div class="rb-sub">${ev.attack} · ${fmtB(ev.bonus)} → напарница</div>`);
        await sleep(430);
        const rt = ev.res === 'crit' ? 'КРИТ!' : ev.res === 'hit' ? 'попадание' : 'уклон';
        const rc = ev.res === 'crit' ? 'crit' : ev.res === 'hit' ? 'ok' : 'bad';
        b.insertAdjacentHTML('beforeend', `<div class="rb-res ${rc}">= ${ev.total} vs КД ${ev.ac} — ${rt}</div>`);
        if (ev.res === 'miss') floatAt(as, 'уклон', 'miss');
        await sleep(ev.res === 'miss' ? 320 : 240);
        b.remove();
        break;
      }
      case 'allyHit': {
        // v=20261224m: ev.as — какую эльфийку ударили (слот); снапшот — своего слота
        const as = ev.as === 'ally2' ? 'ally2' : 'ally';
        animClass(as, 'hit', 420);
        floatAt(as, (ev.crit ? 'КРИТ! ' : '') + '−' + ev.amt, ev.crit ? 'crit' : 'd-physical');
        if (ev.hp != null) { if (as === 'ally2') visAllyHp2 = ev.hp; else visAllyHp = ev.hp; }   // v=20261224l: бар ступенчато за ударом
        renderAlly();
        await sleep(360);
        break;
      }
      case 'allyStun': {
        const as = ev.as === 'ally2' ? 'ally2' : 'ally';   // v=20261224m
        floatAt(as, 'оглушена!', 'note');
        renderAlly();
        { const asp = unitEl(as); if (asp) asp.classList.add('ally-falling'); }
        await sleep(720);
        break;
      }
      case 'allyRecover': {
        const as = ev.as === 'ally2' ? 'ally2' : 'ally';   // v=20261224m
        const p = unitMid(as);
        if (speed !== 0) Fx.healSparkles(p.x, p.y);
        floatAt(as, '+' + ev.hp, 'heal');
        if (ev.hp != null) { if (as === 'ally2') visAllyHp2 = ev.hp; else visAllyHp = ev.hp; }   // v=20261224l: восстановление ведёт бар за собой
        renderAlly();
        { const asp = unitEl(as); if (asp) asp.classList.add('ally-rising'); }
        await sleep(680);
        break;
      }
      case 'allyHeal': {
        const anH = ev.aname || (S.ally && S.ally.name) || '';
        const asH = ev.as === 'ally2' ? 'ally2' : 'ally';
        banner('✨ «Лечение»' + (anH ? '<small>' + anH + '</small>' : ''), 'small', 1500);
        animClass(asH, 'pulse', 600);
        const hm = unitMid('hero');
        if (speed !== 0) {
          await Fx.burst(hm.x, hm.y, { pal: 'heal', kind: 'burst', size: 1.1 });
          Fx.healSparkles(hm.x, hm.y);
        }
        // v=20261224l: бар героя ведёт лечение (иначе панель прыгала финалом в конце батча)
        if (ev.hp != null) visHeroHp = ev.hp;
        floatAt('hero', '+' + ev.amt + ' хитов', 'xpg');
        await sleep(460);
        break;
      }
      case 'allyFlame': {
        // «Огненное копьё/стрелы» напарницы (v=20261224d; v=20261224j — каст-пульс на ней:
        // «добавь напарнице анимации применения скилов»): огненный снаряд от напарницы к цели
        // (стиль огненного болта как у firebolt) + взрыв на цели; промах — всплывашка
        // v=20261224l: баннер имени умения (ev.skill — по типу напарницы), виден и при промахе
        // v=20261224m: имя говорящей — из события (ev.aname), снаряд — из её слоя (ev.as)
        const anF = ev.aname || (S.ally && S.ally.name) || '';
        const asF = ev.as === 'ally2' ? 'ally2' : 'ally';
        banner('🔥 «' + ev.skill + '»' + (anF ? '<small>' + anF + '</small>' : ''), 'small', 1500);
        animClass(asF, 'pulse', 600);
        Dir.dice({ roll: ev.roll, res: ev.res, ally: 1 }); if (speed !== 0) Sound.dice(speed);
        if (ev.res === 'miss') {
          floatAt(ev.uid, 'мимо', 'miss');
          await sleep(320);
          break;
        }
        const actorF = asF === 'ally2' ? S.ally2 : S.ally;
        const st = Object.assign({}, Fx.styleFor('firebolt'),
          { fly: actorF && actorF.kind === 'militia' ? 'arrow' : 'spear' });
        if (speed !== 0) {
          const flight = Fx.fly(unitMid(asF), unitMid(ev.uid), st, {});
          await sleep(300);
          if (flight) await flight;
          const p = unitMid(ev.uid);
          await Fx.burst(p.x, p.y, st, { size: ev.res === 'crit' ? 1.25 : 1 });
        }
        await sleep(220);
        break;
      }
      case 'allyHaste': {
        banner('💨 «Ускорение»' + (ev.name ? '<small>' + ev.name + '</small>' : ''), 'small', 1500);
        animClass(ev.as === 'ally2' ? 'ally2' : 'ally', 'pulse', 600);   // v=20261224m: слот говорящей
        const hw = unitMid('hero');
        if (speed !== 0) Fx.wind(hw.x, hw.y);
        // v=20261224p: та же зелёная XP-подобная надпись (раньше «note» — светлый курсив,
        // её легко не заметить над головой героя)
        floatAt('hero', 'ускорение!', 'xpg');
        await sleep(420);
        break;
      }
      case 'doorLocked':
        banner('🔒 Дверь заперта', 'small', 1400);
        floatAt('hero', THREE_DOORS.locked, 'note');
        await sleep(700);
        break;
      case 'doorPass':
        banner('🔓 Запертая дверь отперта', 'small', 1600);
        animClass('hero', 'pulse', 900);
        await sleep(600);
        break;
      case 'victoryModal':
        renderVictory();
        openModal('modal-victory');
        await sleep(400);
        break;
      case 'toCity':
        saveGame();
        showTavern('congrats');
        await sleep(400);
        break;
      case 'jump':
        banner('Этаж ' + ev.floor, 'small', 1500);
        await sleep(400);
        break;
      case 'featOverflow':
        banner('Все черты взяты — +2 к характеристике', 'small', 1800);
        await sleep(500);
        break;
      default:
        break;
    }
  }

  // цепочка ходов врагов после действия героя
  async function pump() {
    let guard = 0;
    while (S && S.phase === 'combat' && !Engine.isHeroTurn(S) && guard++ < 400) {
      visHeroHp = S.hp;
      // v=20261224l: снапшот и напарницы — враги бьют её (enemyAttackAllyOnce → 'allyHit'),
      // карточка держит хт ДО хода, ступенчатые события ведут её за собой
      // v=20261224m: и ВТОРОЙ эльфийки (наёмная + квестовая — каждая ведёт свой снапшот)
      visAllyHp = S.ally ? S.ally.hp : null;
      visAllyHp2 = S.ally2 ? S.ally2.hp : null;
      const evs = Engine.enemyTurn(S);
      if (!evs || !evs.length) { visHeroHp = null; visAllyHp = null; visAllyHp2 = null; break; }
      await playAll(evs);
      if (S.phase !== 'combat') break;
    }
  }

  async function act(fn, after) {
    if (busy || !S || S.phase === 'dead') return;
    closePopup();
    const evs = fn();
    await playAll(evs);
    await pump();
    if (after) after();
    saveGame();
    refresh();
  }

  // ═══ СМЕРТЬ ═══
  async function deathSeq() {
    touchRecords(S, true, false);   // рекорды павшего остаются в книге
    clearSlot(S.cls);               // склеп забирает сейв — но только слот этого класса
    banner('ВЫ ПАЛИ', 'boss', 2600);
    const h = $('#sc-hero .dd-sp');
    if (h) {
      h.style.animationDuration = (speed ? 0.75 / speed : 0.75) + 's';   // deathFade под темп (v=aw)
      h.classList.add('dying');
    }
    await sleep(1300);
    fillDeath();
    showScreen('scr-death');
  }
  function fillDeath() {
    const cls = CLASSES[S.cls];
    $('#death-who').textContent = S.name + ' · ' + cls.name + ' · ' + S.level + ' уровень';
    $('#death-epitaph').textContent = EPITAPHS[(S.room * 7 + S.kills * 3 + S.level) % EPITAPHS.length];
    $('#death-stats').innerHTML =
      `<div class="ds"><b>${S.room}</b><span>комнат пройдено</span></div>` +
      `<div class="ds"><b>${S.floor}</b><span>этаж в последний путь</span></div>` +
      `<div class="ds"><b>${S.kills}</b><span>тварей упокоено</span></div>` +
      `<div class="ds"><b>${S.goldEarned}</b><span>золота добыто</span></div>` +
      `<div class="ds"><b>${S.dmgDealt}</b><span>урона нанесено</span></div>` +
      `<div class="ds"><b>${S.level}</b><span>достигнутый уровень</span></div>`;
  }

  // ═══ ДЕЙСТВИЯ В БОЮ ═══
  function doAttack() {
    act(() => {
      const evs = Engine.playerAttack(S, { target: targetUid, smite: smiteOn });
      smiteOn = false;
      return evs;
    });
  }
  function doAbility(id) {
    act(() => Engine.useAbility(S, id));
    if (id === 'quicken') toast('Ускоренное заклинание: сотворите заклинание 1-го круга бонусным действием');
  }
  function doPotion(uid) {
    act(() => Engine.usePotion(S, uid));
  }
  function doScroll(uid) {
    act(() => Engine.useScroll(S, uid));
  }
  function doFlee() {
    act(() => Engine.flee(S));
  }
  function doEndTurn() {
    act(() => Engine.endHeroTurn(S));
  }
  // само-бафы без событий в движке (Благословение, Щит веры, Благодать, Невидимость):
  // аура вспыхивает при успешном касте — «и другим заклинаниям» не должно остаться без визуала
  const BUFF_AURA = { bless: 1, shieldoffaith: 1, divinefavor: 1, invisibility: 1 };
  function doCastSpell(id, overchannel) {
    closeModal('modal-spells');
    act(() => {
      const evs = Engine.castSpell(S, id, { target: targetUid, overchannel });
      if (speed !== 0 && BUFF_AURA[id] && !(evs || []).some(e => e.t === 'err')) {
        const p = unitMid('hero');
        Fx.aura(p.x, p.y, Fx.styleFor(id));
      }
      return evs;
    });
  }
  function doAdvance() {
    act(() => Engine.advance(S));
  }
  function doOpenChest() {
    act(() => Engine.openChest(S), () => { renderProp(); renderCtx(); });
  }
  function doOpenVault() {
    act(() => Engine.openVaultChest(S), () => { renderProp(); renderCtx(); });
  }
  function doFountain() {
    act(() => Engine.useFountain(S), () => { renderProp(); renderCtx(); });
  }
  function doEnterSection() {
    act(() => Engine.enterSection(S));
  }
  function doOpenSectionChest() {
    act(() => Engine.openSectionChest(S), () => { renderProp(); renderCtx(); });
  }
  function doSectionExit() {
    act(() => Engine.sectionExit(S), () => { renderProp(); renderCtx(); });
  }
  function doOpenCoffin() {
    act(() => Engine.openCoffin(S), () => { renderProp(); renderCtx(); });
  }
  function doCoffinReturn() {
    act(() => Engine.coffinZoneReturn(S), () => { renderProp(); renderCtx(); });
  }
  // Пещера тёмных эльфов (v=20261224a): вход в пещеру / выход из пещеры / колодец
  function doEnterCave() {
    act(() => Engine.caveEnter(S), () => { renderProp(); renderCtx(); renderAlly(); });
  }
  function doCaveExit() {
    act(() => Engine.caveExit(S), () => { renderProp(); renderCtx(); renderAlly(); });
  }
  function doWell() {
    act(() => Engine.useWell(S), () => { renderProp(); renderCtx(); });
  }
  function doTavern() {
    if (busy || !S || S.phase === 'combat' || S.phase === 'dead') return;
    const evs = Engine.tavernEnter(S);
    playAll(evs).then(() => { saveGame(); showTavern('rest'); });
  }
  function doToCity() {
    closeModal('modal-victory');
    const evs = Engine.toCity(S);
    playAll(evs).then(saveGame);
  }
  function doVictoryToKeep() {
    closeModal('modal-victory');
    refresh();
  }
  function doJumpFloor(n) {
    closeModal('modal-picker');
    showScreen('scr-game');
    beginGameplay();
    const evs = Engine.jumpToFloor(S, n);
    playAll(evs).then(() => pump()).then(saveGame);
  }
  function renderVictory() {
    $('#victory-body').innerHTML =
      '<p class="victory-msg">' + VICTORY.msg + '</p>' +
      '<div class="modal-btns">' +
      '<button class="btn gold" id="vic-city">' + VICTORY.toCity + '</button>' +
      '<button class="btn" id="vic-keep">' + VICTORY.toKeep + '</button>' +
      '</div>';
    $('#vic-city').onclick = doToCity;
    $('#vic-keep').onclick = doVictoryToKeep;
  }
  function renderPicker() {
    const opts = Engine.floorPickerOptions(S);
    let h = '<p class="asi-hint">Пикер этажей таверны: кратные ' + TAVERN_PICKER.step + ' от ' + TAVERN_PICKER.from +
      ', не глубже самого посещённого этажа (<b>' + (S.deepestFloor || S.floor) + '</b>). Прыжок перезапускает этаж: твари свежие, секции сбрасываются.</p>';
    h += '<div class="picker-grid">';
    opts.forEach(n => { h += '<button class="btn gold pick-floor" data-floor="' + n + '">Этаж ' + n + '</button>'; });
    if (!opts.length) h += '<div class="inv-empty">пока некуда прыгать</div>';
    h += '</div><div class="modal-btns"><button class="btn" id="picker-back">🍺 Ещё в таверну</button></div>';
    $('#picker-body').innerHTML = h;
    $$('#picker-body .pick-floor').forEach(b => { b.onclick = () => doJumpFloor(parseInt(b.dataset.floor, 10)); });
    $('#picker-back').onclick = () => { closeModal('modal-picker'); showTavern('rest'); };
  }

  function invSig(it) {
    return [it.kind, it.id, it.plus || 0, it.rarity || '', (it.props || []).slice().sort().join(',')].join('|');
  }

  function eqSlotHtml(slot) {
    const it = findItem(S.eq[slot]);
    return `<div class="doll-slot ds-${slot} ${it ? 'filled' : ''}" data-slot="${slot}">` +
      `<div class="ds-label">${SLOT_RU[slot]}</div>` +
      `<div class="ds-item ${rarCls(it)}">${it ? itemIcon(it) + ' ' + Engine.itemName(it) : '— пусто —'}</div></div>`;
  }
  function invStatsHtml() {
    return `<div class="inv-stats">КД <b>${Engine.heroAC(S)}</b> · Атака <b>${fmtB(Engine.heroAttackBonus(S))}</b> · ` +
      `Урон <b>${Engine.heroDmgExpr(S).d}</b>` +
      (Object.keys(CLASSES[S.cls].spells).length ? ` · ЯС <b>${Engine.spellDC(S)}</b>` : '') + `</div>`;
  }

  function renderInv() {
    const body = $('#inv-body');
    const kindOrder = { key: -1, talisman: 0, potion: 1, scroll: 2, weapon: 3, armor: 4, shield: 5, cloak: 6, ring: 7 };
    const groups = [], gmap = {};
    S.inv.slice().sort((a, b) =>
      (kindOrder[a.kind] - kindOrder[b.kind]) || Engine.itemName(a).localeCompare(Engine.itemName(b))
    ).forEach(it => {
      const k = invSig(it);
      if (!gmap[k]) { gmap[k] = { first: it, items: [] }; groups.push(gmap[k]); }
      gmap[k].items.push(it);
    });
    let list = '';
    if (!groups.length) list = '<div class="inv-empty">Сумка пуста. Тьма одаривает скупо.</div>';
    groups.forEach(g => {
      const it = g.first;
      const n = g.items.length;
      const eqUid = g.items.find(x => Object.values(S.eq).includes(x.uid));
      const equipped = !!eqUid;
      let btns = '';
      if (it.kind === 'potion') {
        btns = `<button class="btn tiny" data-use="${it.uid}" ${busy ? 'disabled' : ''}>Выпить</button>`;
      } else if (it.kind === 'scroll') {
        btns = `<button class="btn tiny" data-read="${it.uid}" ${busy ? 'disabled' : ''}>Прочитать</button>`;
      } else if (it.kind === 'talisman') {
        btns = '<span class="ii-note">сгорает сам</span>';
      } else if (it.kind === 'key') {
        btns = '<span class="ii-note">от запертой двери</span>';
      } else {
        const actUid = equipped ? eqUid.uid : it.uid;
        btns = `<button class="btn tiny" data-eq="${actUid}" ${busy || S.phase === 'combat' ? 'disabled' : ''}${S.phase === 'combat' ? ' title="В бою переодевание запрещено"' : ''}>${equipped ? 'Снять' : 'Надеть'}</button>`;
      }
      // v=20261217c — Азартный зал: доп. кнопка «Поставить» напротив каждого предмета
      // (движковый slotSpinItem принимает uid любого предмета сумки, без гейта по золоту)
      const betOk = S.roomType === 'slot' && S.phase !== 'combat' && S.phase !== 'dead' && !busy;
      if (betOk) btns += `<button class="btn tiny slot-bet" data-bet="${it.uid}" title="Отдать этот предмет алтарю: возврат — предмет вернётся; удвоение — предмет вернётся и удвоится (вторая копия в сумку); приз — ВЗАМЕН предмета; в остальных случаях (пусто, лечение, −хиты, враг) предмет потерян">Поставить</button>`;
      const cnt = n > 1 ? ` <b style="color:var(--gold2)">×${n}</b>` : '';
      list += `<div class="inv-item ${equipped ? 'equipped' : ''}">` +
        `<span class="ii-ico">${itemIcon(it)}</span>` +
        `<span class="ii-main"><span class="ii-name ${rarCls(it)}">${Engine.itemName(it)}${cnt}</span> ` +
        `<span class="ii-desc">(${KIND_RU[it.kind]}) · ${Engine.itemDesc(it)}${Engine.itemValue(it) ? ' · ' + Engine.itemValue(it) + ' зол.' : ''}</span></span>` +
        `<span class="ii-btns">${btns}</span></div>`;
    });
    body.innerHTML =
      `<div class="inv-grid"><div>` +
      `<div class="doll">${Sprites.svg(heroSpriteKey(), '')}` +
      eqSlotHtml('weapon') + eqSlotHtml('armor') + eqSlotHtml('shield') + eqSlotHtml('cloak') + eqSlotHtml('ring') +
      `</div>${invStatsHtml()}</div>` +
      `<div class="inv-list"><h3 style="color:var(--gold);margin-bottom:8px">Сумка (${S.inv.length}) · 💰 ${S.gold}</h3>${list}</div></div>`;
    // обработчики
    $$('#inv-body .doll-slot').forEach(sl => {
      sl.onclick = () => {
        if (busy) return;
        if (S.phase === 'combat') { toast('Нельзя переодеваться в бою — вещи меняются вне боя.'); return; }
        const slot = sl.dataset.slot;
        if (S.eq[slot]) {
          Engine.unequipItem(S, slot);
          saveGame();
          renderInv();
          refresh();
        }
      };
    });
    $$('#inv-body [data-eq]').forEach(b => {
      b.onclick = () => {
        if (busy) return;
        if (S.phase === 'combat') { toast('Нельзя переодеваться в бою — вещи меняются вне боя.'); return; }
        const uid = parseInt(b.dataset.eq, 10);
        const it = findItem(uid);
        const equipped = Object.values(S.eq).includes(uid);
        if (equipped) {
          const slot = Object.keys(S.eq).find(k => S.eq[k] === uid);
          Engine.unequipItem(S, slot);
        } else {
          // экипировка может быть запрещена (броня сверх профиций класса) — показываем причину
          const evs = Engine.equipItem(S, uid);
          const err = (evs || []).find(e => e.t === 'err');
          if (err) toast(err.msg);
        }
        saveGame();
        renderInv();
        refresh();
      };
    });
    // v=20261217c — Азартный зал: «Поставить» напротив предмета = ставка этой вещи
    $$('#inv-body [data-bet]').forEach(b => {
      b.onclick = () => {
        if (busy) return;
        const uid = parseInt(b.dataset.bet, 10);
        closeModal('modal-inv');
        doSlotSpinItem(uid);
      };
    });
    $$('#inv-body [data-use]').forEach(b => {
      b.onclick = () => {
        const uid = parseInt(b.dataset.use, 10);
        closeModal('modal-inv');
        doPotion(uid);
      };
    });
    $$('#inv-body [data-read]').forEach(b => {
      b.onclick = () => {
        const uid = parseInt(b.dataset.read, 10);
        closeModal('modal-inv');
        doScroll(uid);
      };
    });
  }

  // Перегрузка: выбранное −/+ количество очков (v=20261215f — переживает перерисовки
  // окна «Заклинания»; клампится до текущего пула при рендере)
  let ocSel = 5;

  // ═══ ЗАКЛИНАНИЯ ═══
  function renderSpells() {
    const body = $('#spells-body');
    const known = Engine.knownSpells(S);
    const maxC = Engine.maxSlotCircle(S);
    const left = Engine.slotsLeft(S);
    const slotArr = CLASSES[S.cls].slots[Math.min(S.level, MAX_LEVEL)] || [0, 0, 0];
    let h = '';
    if (S.fx.quickenReady) {
      h += '<div class="oc-row" style="color:var(--gold2)">✦ Ускоренное заклинание готово: следующее заклинание 1-го круга — бонусным действием, ход не заканчивается.</div>';
    }
    if (S.cls === 'sorcerer' && S.sorcPts > 0) {
      ocSel = Math.max(1, Math.min(ocSel, S.sorcPts));
      h += `<div class="oc-row"><label><input type="checkbox" id="oc-chk"> Перегрузка:</label>` +
        `<button class="btn tiny" id="oc-minus">−</button><b id="oc-n">${ocSel}</b>` +
        `<button class="btn tiny" id="oc-plus">+</button>` +
        `<span>очк. — +1d6 силового урона за очко (пул: ${S.sorcPts})</span></div>`;
    }
    const circles = [[0, 'Заговоры'], [1, '1-й круг'], [2, '2-й круг'], [3, '3-й круг']];
    circles.forEach(([c, label]) => {
      const list = known.filter(id => SPELLS[id].lvl === c);
      if (!list.length) return;
      h += `<div class="sp-circle"><h4>${label}${c > 0 ? ' · ячейки: ' + left[c - 1] + '/' + (slotArr[c - 1] || 0) : ''}</h4>`;
      list.forEach(id => {
        const sp = SPELLS[id];
        const locked = c > 0 && c > maxC;
        const noSlots = c > 0 && left.slice(c - 1).every(x => x <= 0);
        const isReact = sp.act === 'reaction';
        let dots = '';
        if (c > 0) {
          const mx = slotArr[c - 1] || 0;
          for (let i = 0; i < mx; i++) dots += i < left[c - 1] ? '<span class="slot-dot"></span>' : '<span class="slot-dot used"></span>';
        }
        const tag = isReact ? 'реакция — автоматически'
          : sp.act === 'bonus' ? 'бонусное действие'
            : sp.conc ? 'действие · концентрация' : 'действие';
        const castable = !isReact && !locked && !noSlots && Engine.isHeroTurn(S) && !busy &&
          !(sp.lvl === 0 && S.cast2Offered);   // заговор — не заклинание: при оффере недоступен (v=20261215c)
        const hpv = sp.heal ? Engine.healPreview(S, sp) : null;
        const descNow = hpv ? `<br><span style="color:var(--gold2)">Сейчас (${S.level} ур.): ${hpv.dice}${hpv.ab ? ' + мод. ' + hpv.ab : ''}</span>` : '';
        h += `<div class="sp-row ${locked ? 'locked' : ''}">` +
          `<span class="sp-main"><span class="sp-name">${sp.name}<span class="sp-tag">${tag}</span></span>` +
          `<div class="sp-desc">${sp.desc}${descNow}</div></span>` +
          (c > 0 ? `<span class="sp-slots">${dots}</span>` : '') +
          (isReact ? '' : `<button class="btn tiny" data-cast="${id}" ${castable ? '' : 'disabled'}>сотворить</button>`) +
          `</div>`;
      });
      h += '</div>';
    });
    if (!known.length) h = '<div class="inv-empty">Ваш класс не знает заклинаний.</div>';
    body.innerHTML = h;
    $$('#spells-body [data-cast]').forEach(b => {
      b.onclick = () => {
        // v=20261215f: число из ±селектора (движок: Math.min(число, пул очков))
        const oc = ($('#oc-chk') && $('#oc-chk').checked) ? ocSel : 0;
        doCastSpell(b.dataset.cast, oc);
      };
    });
    // v=20261215f: ±селектор количества Перегрузки (от 1 до всего пула)
    const ocM = $('#oc-minus'), ocP = $('#oc-plus');
    if (ocM && ocP) {
      const ocUpd = () => {
        ocSel = Math.max(1, Math.min(ocSel, S.sorcPts));
        $('#oc-n').textContent = String(ocSel);
        ocM.disabled = ocSel <= 1;
        ocP.disabled = ocSel >= S.sorcPts;
      };
      ocM.onclick = () => { ocSel -= 1; ocUpd(); };
      ocP.onclick = () => { ocSel += 1; ocUpd(); };
      ocUpd();
    }
  }

  // ═══ ЛАВКА ═══
  function renderShop() {
    const body = $('#shop-body');
    const st = S.merchant;
    let h = `<div class="gold-line">💰 Ваше золото: <b>${S.gold}</b> · торговец скупает за 40% цены</div>`;
    h += '<div class="shop-grid"><div class="shop-doll"><h4>Ваше снаряжение</h4>';
    h += `<div class="doll">${Sprites.svg(heroSpriteKey(), '')}` +
      eqSlotHtml('weapon') + eqSlotHtml('armor') + eqSlotHtml('shield') + eqSlotHtml('cloak') + eqSlotHtml('ring') +
      `</div>${invStatsHtml()}` +
      '<div class="inv-empty">клик по надетой вещи — снять её; кнопка «Надеть» в списке «Продать» вернёт её обратно</div></div>';
    h += '<div class="shop-list"><div class="shop-sec"><h4>Товар</h4>';
    if (!st || !st.stock.length) h += '<div class="inv-empty">товар кончился</div>';
    else st.stock.forEach((s, i) => {
      const fake = { kind: s.kind, id: s.id, plus: s.plus || 0, rarity: s.rarity, props: s.props };
      const canBuy = S.gold >= s.price && !busy;
      h += `<div class="inv-item"><span class="ii-ico">${itemIcon(fake)}</span>` +
        `<span class="ii-main"><span class="ii-name ${rarCls(fake)}">${Engine.itemName(fake)}${s.held ? ' <b class="held-tag">🔒 держим для вас</b>' : ''}</span>` +
        `<span class="ii-desc"> · ${Engine.itemDesc(fake)}</span></span>` +
        `<span class="price">💰 ${s.price}</span>` +
        `<button class="btn tiny" data-buy="${i}" ${canBuy ? '' : 'disabled'}>Купить</button>` +
        (s.held ? '' : `<button class="btn tiny" data-hold="${i}" ${S.held || busy ? 'disabled' : ''} title="Торговец придержит вещь до следующей встречи">🔒 Придержать</button>`) +
        `</div>`;
    });
    // v=20261216j — резерв-строка: вещь, придержанная в этом же визите (уже убрана из стока,
    // ждёт следующей встречи торговца по той же цене)
    if (S.held && !st.stock.some(x => x.held)) {
      const hf = { kind: S.held.kind, id: S.held.id, plus: S.held.plus };
      h += `<div class="inv-item held-line"><span class="ii-ico">${itemIcon(hf)}</span>` +
        `<span class="ii-main"><span class="ii-name">🔒 Придержано у торговца:</span>` +
        `<span class="ii-desc"> ${Engine.itemName(hf)}</span></span>` +
        `<span class="price">💰 ${S.held.price}</span>` +
        `<span class="ii-desc"> — ждёт вас у следующей встречи.</span></div>`;
    }
    h += '</div><div class="shop-sec"><h4>Продать</h4>';
    const sellable = S.inv.filter(it => it.kind !== 'talisman' && it.kind !== 'key' && !Object.values(S.eq).includes(it.uid));
    const sgroups = [], smap = {};
    sellable.forEach(it => {
      const k = invSig(it);
      if (!smap[k]) { smap[k] = { first: it, items: [] }; sgroups.push(smap[k]); }
      smap[k].items.push(it);
    });
    if (!sgroups.length) h += '<div class="inv-empty">нечего продавать (надетое не продаётся)</div>';
    sgroups.forEach(g => {
      const it = g.first;
      const cnt = g.items.length > 1 ? ` ×${g.items.length}` : '';
      const price = Math.max(1, Math.floor(Engine.itemValue(it) * LOOT.sellRate));
      const canEquip = ['weapon', 'armor', 'shield', 'cloak', 'ring'].includes(it.kind);
      h += `<div class="inv-item"><span class="ii-ico">${itemIcon(it)}</span>` +
        `<span class="ii-main"><span class="ii-name ${rarCls(it)}">${Engine.itemName(it)}${cnt}</span>` +
        `<span class="ii-desc"> · ${Engine.itemDesc(it)}</span></span>` +
        `<span class="price">💰 ${price}</span>` +
        `<span class="ii-btns">` +
        (canEquip ? `<button class="btn tiny" data-eq="${it.uid}" ${busy || S.phase === 'combat' ? 'disabled' : ''}${S.phase === 'combat' ? ' title="В бою переодевание запрещено"' : ''}>Надеть</button>` : '') +
        `<button class="btn tiny" data-sell="${it.uid}" ${busy ? 'disabled' : ''}>Продать</button></span></div>`;
    });
    if (S.soldBack && S.soldBack.length) {
      h += '<div class="shop-sec"><h4>Выкупить</h4>';
      h += '<div class="held-line back-line">Выкуп действителен, пока вы у торговца: на следующей встрече вещь останется проданной.</div>';
      S.soldBack.forEach((b, i) => {
        const canBack = S.gold >= b.price && !busy;
        h += `<div class="inv-item"><span class="ii-ico">${itemIcon(b.item)}</span>` +
          `<span class="ii-main"><span class="ii-name ${rarCls(b.item)}">${Engine.itemName(b.item)}</span>` +
          `<span class="ii-desc"> · ${Engine.itemDesc(b.item)}</span></span>` +
          `<span class="price">💰 ${b.price}</span>` +
          `<button class="btn tiny" data-back="${i}" ${canBack ? '' : 'disabled'}>Выкупить</button></div>`;
      });
      h += '</div>';
    }
    h += '</div></div></div>';
    body.innerHTML = h;
    // v=20261215j: клик по надетому слоту куклы в лавке — снять вещь для продажи.
    // Проверки как в инвентаре (v=20261215i): busy + запрет переодевания в бою
    $$('#shop-body .doll-slot').forEach(sl => {
      sl.onclick = () => {
        if (busy) return;
        if (S.phase === 'combat') { toast('Нельзя переодеваться в бою — вещи меняются вне боя.'); return; }
        const slot = sl.dataset.slot;
        if (S.eq[slot]) {
          Engine.unequipItem(S, slot);
          saveGame();
          renderShop();
        }
      };
    });
    $$('#shop-body [data-buy]').forEach(b => {
      b.onclick = () => act(() => Engine.merchantBuy(S, parseInt(b.dataset.buy, 10)), renderShop);
    });
    $$('#shop-body [data-hold]').forEach(b => {
      b.onclick = () => act(() => Engine.merchantHold(S, parseInt(b.dataset.hold, 10)), renderShop);
    });
    $$('#shop-body [data-back]').forEach(b => {
      b.onclick = () => act(() => Engine.merchantBack(S, parseInt(b.dataset.back, 10)), renderShop);
    });
    $$('#shop-body [data-sell]').forEach(b => {
      b.onclick = () => act(() => Engine.merchantSell(S, parseInt(b.dataset.sell, 10)), renderShop);
    });
    // v=20261215aa — «Надеть» из «Продать»: вернуть снятую вещь обратно на куклу.
    // Проверки как в инвентаре (v=20261215i): busy + запрет переодевания в бою;
    // движковый гейт equipItem — вторая линия защиты (профиции брони, двуручная
    // секира + щит — err приходит сюда и показывается toast'ом)
    $$('#shop-body [data-eq]').forEach(b => {
      b.onclick = () => {
        if (busy) return;
        if (S.phase === 'combat') { toast('Нельзя переодеваться в бою — вещи меняются вне боя.'); return; }
        const evs = Engine.equipItem(S, parseInt(b.dataset.eq, 10));
        const err = (evs || []).find(e => e.t === 'err');
        if (err) toast(err.msg);
        saveGame();
        renderShop();
        refresh();
      };
    });
  }

  function renderRest() {
    const missing = S.maxHp - S.hp;
    const lr = S.lastRestRoom == null ? -99 : S.lastRestRoom;
    // v=20261221i: перезарядка по restProgress — комнаты гробницы и секции трёх дверей
    // считаются в зачёт привала (легаси-сейвы мигрируют в движке: restRoom())
    const rp = S.restProgress == null ? S.room : S.restProgress;
    const cdLeft = Math.max(0, Engine.REST_CD - (rp - lr));
    const onCd = cdLeft > 0;
    const body = $('#rest-body');
    let html =
      `<p class="rest-est">${missing > 0 ? 'Не хватает <b>' + missing + '</b> хитов.' : 'Хиты полные.'}` +
      ` Привал восстанавливает всё на максимум: хиты, кости хитов, ячейки заклинаний и одноразовые способности. Раз в ${Engine.REST_CD} комнаты, вне боя.</p>`;
    if (onCd) {
      html += `<p class="asi-hint">⏳ Привал на перезарядке — доступен через <b>${cdLeft}</b> ${cdLeft === 1 ? 'комнату' : 'комнаты'}. Полное восстановление в любой момент даёт фонтан — он ещё и сбрасывает перезарядку привала.</p>`;
    }
    html += `<div class="modal-btns"><button class="btn gold" id="rest-go" ${onCd || busy ? 'disabled' : ''}>Разбить лагерь</button></div>`;
    body.innerHTML = html;
    $('#rest-go').onclick = () => {
      closeModal('modal-rest');
      act(() => Engine.shortRest(S));
    };
  }

  // ═══ УРОВЕНЬ / ASI / ЧЕРТА ═══
  // ASI-модалка: очки распределяются плюсиками по характеристикам (как point-buy на создании)
  let asiPick = Object.create(null), asiSpent = 0, featSel = null;
  function showLevelModal() {
    if (!lvlQueue.length) return;
    const ev = lvlQueue.shift();
    asiPick = Object.create(null); asiSpent = 0; featSel = null;
    const needASI = (S.asiLeft || 0) > 0;
    const needFeat = !!S.pendingFeat;
    const evFeat = ev.gains.indexOf('выбор черты') >= 0;
    const evASI = ev.gains.some(g => g.indexOf('улучшение характеристик') === 0);
    // секция показывается только когда событие САМО даёт эту награду; у «пустого» события
    // пачки (нечётный уровень между наградами) секция не нужна — очередь дойдёт до своей;
    // исключение — остаточная модалка (очередь пуста, награда висит): тогда секция показывается
    const showFeat = needFeat && (evFeat || (!evASI && !lvlQueue.length));
    const showASI = needASI && !showFeat;
    const hasReward = showASI || showFeat;
    let h = `<h2>⭑ Уровень ${ev.level}! </h2><ul class="lvl-gains">` +
      ev.gains.map(g => `<li>${g}</li>`).join('') + '</ul>';
    if (showASI) {
      h += '<h3 style="color:var(--gold);margin:10px 0 4px">Улучшение характеристик · 2 очка</h3>' +
        '<p class="asi-hint" id="asi-left">Плюсиками, как на экране создания, распределите 2 очка: +2 в одну характеристику или +1 в две. Кап 20 — излишек уходит в +2 макс. хитов за очко.</p>' +
        '<div id="asi-rows"></div>';
    }
    if (showFeat) {
      h += '<h3 style="color:var(--gold);margin:10px 0 4px">Выбор черты</h3>' +
        '<p class="asi-hint">Выберите одну черту — она действует постоянно.</p>' +
        '<div class="feat-grid" id="feat-grid"></div>';
    }
    h += '<div class="modal-btns">' +
      (hasReward ? '<button class="btn" id="lvl-reset">Сбросить</button>' : '') +
      '<button class="btn gold" id="lvl-ok2"' + (hasReward ? ' disabled' : '') + '>' +
      (hasReward ? 'Применить' : 'Продолжить') + '</button></div>';
    $('#level-body').innerHTML = h;
    openModal('modal-level');
    const renderAsi = () => {
      const box = $('#asi-rows');
      if (!box) return;
      asiSpent = 0;
      ABILS.forEach(ab => { asiSpent += asiPick[ab] || 0; });
      const left = 2 - asiSpent;
      box.innerHTML = '';
      ABILS.forEach(ab => {
        const inc = asiPick[ab] || 0;
        const cur = S.stats[ab], target = cur + inc;
        const mNew = mod(Math.min(20, target));
        const statGain = Math.min(20, target) - cur;
        const wasted = inc - statGain;
        let gainTxt = '';
        if (inc) {
          gainTxt = '→ ' + Math.min(20, target);
          gainTxt += wasted > 0
            ? ' (+' + (wasted * 2) + ' хитов' + (statGain > 0 ? ', +' + statGain + ' к стату' : '') + ')'
            : ' (+' + inc + ')';
        }
        const row = document.createElement('div');
        row.className = 'abil-row asi-row';
        row.innerHTML =
          `<span class="ab-name">${ABIL_RU[ab]}</span>` +
          `<button class="ab-step" data-ab="${ab}" data-dir="-1"${inc > 0 ? '' : ' disabled'}>−</button>` +
          `<b class="ab-val">${cur}</b>` +
          `<button class="ab-step" data-ab="${ab}" data-dir="1"${(left > 0 && target < 22) ? '' : ' disabled'}>+</button>` +
          `<span class="ab-save${inc ? ' spent' : ''}">${gainTxt}</span>` +
          `<span class="ab-mod ${mNew > 0 ? 'pos' : mNew < 0 ? 'neg' : 'zero'}">${fmtB(mNew)}</span>`;
        box.appendChild(row);
      });
      $$('#asi-rows .ab-step').forEach(btn => {
        btn.onclick = () => {
          const ab = btn.dataset.ab, dir = parseInt(btn.dataset.dir, 10);
          asiSpent = 0; ABILS.forEach(a => { asiSpent += asiPick[a] || 0; });
          if (dir > 0) {
            if (asiSpent >= 2 || S.stats[ab] + (asiPick[ab] || 0) >= 22) return;
            asiPick[ab] = (asiPick[ab] || 0) + 1;
          } else {
            if (!(asiPick[ab] > 0)) return;
            asiPick[ab] -= 1;
            if (!asiPick[ab]) delete asiPick[ab];
          }
          renderAsi(); syncOk();
        };
      });
      const leftEl = $('#asi-left');
      if (leftEl) leftEl.textContent = left > 0
        ? 'Осталось очков: ' + left + '. Кап 20 — излишек уходит в хиты.'
        : 'Очки распределены — можно применять. Кап 20 — излишек уходит в хиты.';
    };
    const renderFeat = () => {
      const grid = $('#feat-grid');
      if (!grid) return;
      grid.innerHTML = '';
      // уже взятые черты не предлагаются (повторный выбор блокирует и движок);
      // если взяты все — показываем полный список (модалка не блокируется)
      const notTaken = Object.keys(FEATS).filter(id => !(S.feats || []).includes(id));
      (notTaken.length ? notTaken : Object.keys(FEATS)).forEach(id => {
        const f = FEATS[id];
        const chainLocked = Engine.armorFeatLocked(S, id);
        const banCls = Engine.featClassLock(S, id);
        const locked = chainLocked || !!banCls;
        const card = document.createElement('div');
        card.className = 'feat-card' + (featSel === id ? ' sel' : '') + (locked ? ' locked' : '');
        card.innerHTML = `<div class="feat-card-name">${f.name}</div><div class="feat-card-desc">${f.desc}</div>` +
          (banCls ? `<div class="feat-card-lock">🔒 Недоступно классу «${banCls}»</div>`
            : chainLocked ? `<div class="feat-card-lock">🔒 Сначала возьмите черту «${Engine.armorFeatPrevName(id)}»</div>` : '');
        if (!locked) card.onclick = () => { featSel = id; renderFeat(); syncOk(); };
        grid.appendChild(card);
      });
    };
    const syncOk = () => {
      const btn = $('#lvl-ok2');
      if (btn) btn.disabled = ! ((!showASI || asiSpent === 2) && (!showFeat || !!featSel));
    };
    if (showASI) renderAsi();
    if (showFeat) renderFeat();
    syncOk();
    if (hasReward) {
      $('#lvl-reset').onclick = () => {
        asiPick = Object.create(null); asiSpent = 0; featSel = null;
        if (showASI) renderAsi();
        if (showFeat) renderFeat();
        syncOk();
      };
    }
    $('#lvl-ok2').onclick = () => {
      if (showASI) Engine.applyASI(S, asiPick);
      if (showFeat) {
        const fevs = Engine.applyFeat(S, featSel) || [];
        const ferr = fevs.find(e => e.t === 'err');
        if (ferr) { toast(ferr.msg); return; }   // черта заблокирована — модалка остаётся
        if (fevs.some(e => e.t === 'featOverflow')) {
          lvlQueue.push({ level: S.level, gains: ['Все черты взяты — награда за уровень конвертирована в улучшение характеристик (+2)'] });
        }
      }
      saveGame();
      refresh();
      // «либо то, либо то»: если второй вид награды ещё не израсходован (пачковый левелап),
      // для него откроется следующая модалка — два выбора в одном окне не показываем никогда
      if ((S.asiLeft || 0) > 0 || S.pendingFeat) {
        if (!lvlQueue.length) lvlQueue.push({ level: S.level, gains: ['Остаток награды за уровень'] });
        showLevelModal();
        return;
      }
      closeModal('modal-level');
      refresh();
      if (lvlQueue.length) showLevelModal();
    };
  }

  // ═══ МЕНЮ ═══
  let menuResetArmed = false;
  function renderMenu() {
    menuResetArmed = false;
    $('#menu-body').innerHTML =
      '<div class="menu-btns">' +
      '<button class="btn gold" id="menu-resume">Продолжить</button>' +
      '<button class="btn" id="menu-stats">Статистика</button>' +
      '<button class="btn" id="menu-rules">Правила</button>' +
      '<button class="btn" id="menu-save-exit">Сохранить и выйти в меню</button>' +
      '<button class="btn red" id="menu-reset">Начать заново…</button>' +
      '</div>';
    $('#menu-resume').onclick = () => closeModal('modal-menu');
    $('#menu-stats').onclick = () => { closeModal('modal-menu'); renderStats(); openModal('modal-stats'); };
    $('#menu-rules').onclick = () => { closeModal('modal-menu'); openModal('modal-rules'); };
    $('#menu-save-exit').onclick = () => {
      saveGame();
      closeModal('modal-menu');
      showScreen('scr-title');
      refreshTitle();
    };
    $('#menu-reset').onclick = () => {
      if (!menuResetArmed) {
        menuResetArmed = true;
        $('#menu-reset').textContent = 'Точно? Текущий поход будет потерян';
        return;
      }
      if (S) clearSlot(S.cls);      // «начать заново» чистит слот текущего класса
      S = null;
      closeModal('modal-menu');
      showScreen('scr-create');
      renderCre();
    };
  }

  // ═══ Титул: слоты классов ═══
  function renderSlotList() {
    const host = $('#slot-list');
    host.innerHTML = '';
    Object.keys(CLASSES).forEach(id => {
      const c = CLASSES[id];
      const st = loadSlot(id);
      const row = document.createElement('div');
      row.className = 'slot-row' + (st ? ' filled' : '');
      if (st) {
        const fd = Engine.floorData(st.floor);
        const won = st.won ? ' <span class="slot-won" title="Кампания завершена: дракон повержен, сокровищница раскрадена">🏆</span>' : '';
        row.innerHTML =
          `<span class="slot-ico">${c.ico}</span>` +
          `<span class="slot-main"><b>${c.name}</b>${won} — ${st.name}, уровень ${st.level}</span>` +
          `<span class="slot-meta">${fd.name} · комната ${Engine.roomInFloor(st.room)} · 💰 ${st.gold || 0}</span>` +
          `<button class="btn tiny slot-re" title="Новая экспедиция этим классом (старый сохран будет потерян)">↺</button>`;
      } else {
        row.innerHTML =
          `<span class="slot-ico">${c.ico}</span>` +
          `<span class="slot-main"><b>${c.name}</b> — пусто</span>` +
          `<span class="slot-meta">начать экспедицию</span>`;
      }
      row.onclick = () => {
        if (st) {
          S = st;
          Engine.twohandShieldFix(st);   // v=20261215o: секира + щит в старом сейве — щит слетает
          // v=20261215ab: старые сейвы — заряды «Пламенного клинка» (умение добавлено в v=ab;
          // в сейвах прежних версий поля нет)
          if (st.cls === 'fighter' && st.uses && typeof st.uses.flameblade !== 'number') st.uses.flameblade = 2;
          beginGameplay();
          // сейв мог быть записан посреди хода противника — продолжаем его
          pump().then(saveGame);
        } else {
          creCls = id; creGender = 'm';
          creAssign = Object.assign({}, CLASS_PRESET[id]);
          showScreen('scr-create'); renderCre();
        }
      };
      const re = row.querySelector('.slot-re');
      if (re) re.onclick = ev => {
        ev.stopPropagation();
        creCls = id; creGender = 'm';
        creAssign = Object.assign({}, CLASS_PRESET[id]);
        showScreen('scr-create'); renderCre();
        toast('Кликните «Начать экспедицию» — сохран класса будет перезаписан');
      };
      host.appendChild(row);
    });
  }
  function refreshTitle() { renderSlotList(); }

  // ═══ Статистика: книга рекордов по всем слотам ═══
  function renderStats() {
    const host = $('#stats-body');
    const recs = loadRecords();
    const ids = Object.keys(CLASSES).filter(id => recs[id] || loadSlot(id));
    if (!ids.length) {
      host.innerHTML = '<div class="st-sum">Книга рекордов пуста — склеп пока не никого не забрал.</div>';
      return;
    }
    // лучший герой: наибольший уровень; при равенстве — глубже комната
    let best = null;
    ids.forEach(id => {
      const r = recs[id] || {};
      const lvl = r.bestLevel || 0, room = r.bestRoom || 0;
      if (!best || lvl > best.lvl || (lvl === best.lvl && room > best.room)) best = { id, lvl, room };
    });
    let totRuns = 0, totDeaths = 0, totRoom = 0;
    const rows = ids.map(id => {
      const c = CLASSES[id];
      const r = recs[id] || {};
      totRuns += r.runs || 0; totDeaths += r.deaths || 0; totRoom = Math.max(totRoom, r.bestRoom || 0);
      const live = loadSlot(id);
      const depth = (r.bestRoom || 0) > 0
        ? 'комната ' + Engine.roomInFloor(r.bestRoom) + ' (' + Engine.floorData(Engine.floorOf(r.bestRoom)).name + ', этаж ' + Engine.floorOf(r.bestRoom) + ')'
        : '—';
      return '<div class="st-row' + (best && best.id === id ? ' st-best' : '') + '">' +
        '<div class="st-top"><span class="st-ico">' + c.ico + '</span><b>' + c.name + '</b>' +
        (best && best.id === id ? '<span class="st-crown">👑 лучший герой</span>' : '') +
        '<span class="st-runs">походов: ' + (r.runs || 0) + ' · смертей: ' + (r.deaths || 0) + '</span></div>' +
        '<div class="st-meta">Лучший: ' + (r.bestHero || r.lastHero || '—') + ', уровень ' + (r.bestLevel || 0) +
        ' · глубина: ' + depth + ' · золота: ' + (r.bestGold || 0) + ' · убито: ' + (r.bestKills || 0) + '</div>' +
        '<div class="st-live">Слот: ' + (live ? live.name + ', уровень ' + live.level + ', этаж ' + Engine.floorOf(live.room) + ', комната ' + Engine.roomInFloor(live.room) : '— пуст —') + '</div>' +
        '</div>';
    }).join('');
    host.innerHTML =
      '<div class="st-sum">Экспедиций: ' + totRuns + ' · смертей: ' + totDeaths +
      ' · глубже всего: ' + (totRoom ? 'этаж ' + Engine.floorOf(totRoom) + ', комната ' + Engine.roomInFloor(totRoom) : '—') + '</div>' + rows;
  }

  // ═══ СТАРТ ИГРЫ ═══
  function beginGameplay() {
    showScreen('scr-game');
    buildSceneStatic();
    renderProp();
    renderEnemies();
    refresh();
  }

  function initLogResize() {
    const rz = $('#log-resizer'), lp = $('#log-panel');
    if (!rz || !lp) return;
    const MIN = 90;
    let saved = 0;
    try { saved = parseInt(localStorage.getItem('dnd-log-h') || '0', 10) || 0; } catch (e) { /* приватный режим */ }
    if (saved) { lp.style.flex = 'none'; lp.style.height = saved + 'px'; }
    let drag = null;
    rz.addEventListener('pointerdown', (e) => {
      drag = { y: e.clientY, h: lp.getBoundingClientRect().height };
      try { rz.setPointerCapture(e.pointerId); } catch (err) { /* старый браузер */ }
      e.preventDefault();
    });
    rz.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const maxH = Math.max(MIN, Math.round(window.innerHeight * 0.7));
      const h = Math.min(maxH, Math.max(MIN, drag.h + (e.clientY - drag.y)));
      lp.style.flex = 'none';
      lp.style.height = h + 'px';
    });
    const end = () => {
      if (!drag) return;
      drag = null;
      try { localStorage.setItem('dnd-log-h', String(Math.round(lp.getBoundingClientRect().height))); } catch (e) { /* приватный режим */ }
    };
    rz.addEventListener('pointerup', end);
    rz.addEventListener('pointercancel', end);
  }

  function init() {
    $('#svg-defs').innerHTML = Sprites.defs();
    migrateOldSave();   // старый одиночный сейв → слот своего класса
    initLogResize();    // ползунок размера хроники (v=20261215k)
    applyShortActLabels();   // короткие подписи кнопок действий на мобильном (v=20261216d)
    if (MOBILE_MQ || TINY_MQ || LAND_MQ) {
      // поворот/resize телефона: подписи и хвост атаки пересчитываются сразу
      const onMq = () => {
        applyShortActLabels(); updateActions();
        if (S && S.phase === 'combat') refreshCrowded($('#sc-enemies'));
      };
      for (const mq of [MOBILE_MQ, TINY_MQ, LAND_MQ]) {
        if (!mq) continue;
        if (mq.addEventListener) mq.addEventListener('change', onMq);
        else if (mq.addListener) mq.addListener(onMq);
      }
    }
    // титул
    refreshTitle();
    $('#btn-stats-title').onclick = () => { renderStats(); openModal('modal-stats'); };
    $('#btn-rules-title').onclick = () => openModal('modal-rules');
    // создание
    $('#btn-create-back').onclick = () => { showScreen('scr-title'); refreshTitle(); };
    $('#btn-preset').onclick = () => {
      creAssign = Object.assign({}, CLASS_PRESET[creCls || 'fighter']);
      renderCre();
    };
    $('#btn-gender-m').onclick = () => { creGender = 'm'; renderCre(); };
    $('#btn-gender-f').onclick = () => { creGender = 'f'; renderCre(); };
    $('#btn-start-run').onclick = startRun;
    // звук: кнопка 🔊/🔇 + тик на все кнопки + разблокировка AudioContext первым тапом
    const syncSoundBtn = () => { $('#btn-sound').textContent = Sound.muted() ? '🔇' : '🔊'; };
    syncSoundBtn();
    $('#btn-sound').onclick = () => { Sound.toggle(); syncSoundBtn(); };
    // музыка: кнопка 🎵/🚫 — независимо от звуков (music.js)
    const syncMusicBtn = () => { $('#btn-music').textContent = Music.enabled() ? '🎵' : '🚫'; };
    syncMusicBtn();
    $('#btn-music').onclick = () => { Music.toggle(); syncMusicBtn(); };
    Music.screen('scr-title');   // стартовый экран виден сразу, но контекст — после первого тапа
    document.addEventListener('pointerdown', () => { Sound.unlock(); Music.unlock(); }, { once: true });
    document.addEventListener('click', e => {
      if (e.target && e.target.closest && e.target.closest('button')) Sound.click();
    });
    // верхняя панель
    $('#btn-speed').onclick = () => {
      speed = speed === 1 ? 2.2 : speed === 2.2 ? 0 : 1;
      $('#btn-speed').textContent = 'Темп: ' + (speed === 1 ? 'обычный' : speed === 2.2 ? 'быстрый' : 'мгновенно');
      $('#scene').classList.toggle('no-anim', speed === 0);
    };
    $('#btn-inv').onclick = () => { renderInv(); openModal('modal-inv'); };
    $('#btn-inv2').onclick = () => { renderInv(); openModal('modal-inv'); };
    $('#btn-rules').onclick = () => openModal('modal-rules');
    $('#btn-menu').onclick = () => { renderMenu(); openModal('modal-menu'); };
    // боевые кнопки
    $('#btn-attack').onclick = doAttack;
    $('#btn-endturn').onclick = doEndTurn;
    $('#btn-smite').onclick = () => {
      if (!Engine.slotsLeft(S).some(x => x > 0)) { toast('Ячеек заклинаний нет'); return; }
      smiteOn = !smiteOn;
      updateActions();
      if (smiteOn) toast('Божественная кара: первое попадание этим ходом потратит ячейку');
    };
    $('#btn-abilities').onclick = e => {
      e.stopPropagation();
      if (popupFor === 'abilities') { closePopup(); return; }
      const items = [];
      CLASSES[S.cls].features.forEach(f => {
        if (!Engine.featUnlocked(S, f.id) || f.act === 'passive' || f.id === 'smite') return;
        let disabled = false, note = '';
        if (f.act === 'bonus' && S.bonusUsed) { disabled = true; note = ' · бонус истрат.'; }
        if (f.id === 'secondwind' && !S.uses.secondwind) { disabled = true; note = ' · истрат.'; }
        if (f.id === 'actionsurge' && !S.uses.actionsurge) { disabled = true; note = ' · истрат.'; }
        // v=20261215ab: «Пламенный клинок» — заряды кончились / уже пылает (второй заряд при
        // горящем клинке не тратится — тот же гейт в движке)
        if (f.id === 'flameblade' && !(S.uses.flameblade > 0)) { disabled = true; note = ' · истрат.'; }
        if (f.id === 'flameblade' && S.flameBlade) { disabled = true; note = ' · уже пылает'; }
        if (f.id === 'quicken' && (!S.uses.quicken || S.fx.quickenReady)) { disabled = true; note = S.fx.quickenReady ? ' · уже готово' : ' · истрат.'; }
        if (f.id === 'layonhands' && S.lolLeft <= 0) { disabled = true; note = ' · запас пуст'; }
        if (f.id === 'inspiration' && S.biLeft <= 0) { disabled = true; note = ' · кончились'; }
        if (f.id === 'melt' && S.sorcPts < 2) { disabled = true; note = ' · нужно 2 очка'; }
        // v=20261215e: «Переплавка» теперь есть в списке фич (data.js) — строка выше перестала
        // быть мёртвым кодом; добавлено затемнение: пока ячейки 1-го круга целы, переплавлять нечего
        if (f.id === 'melt' && !disabled && (S.slotsUsed[0] || 0) <= 0) { disabled = true; note = ' · ячейки 1-го круга целы'; }
        if (f.id === 'recover' && S.recoverLeft <= 0) { disabled = true; note = ' · истрат.'; }
        items.push({
          label: f.name + note,
          tag: f.act === 'bonus' ? 'БОНУС' : f.act === 'free' ? 'БЕСПЛАТНО' : 'ДЕЙСТВИЕ',
          desc: f.desc,
          disabled,
          onClick: () => doAbility(f.id),
        });
      });
      showPopup($('#btn-abilities'), items, 'abilities');
    };
    $('#btn-spells').onclick = () => { renderSpells(); openModal('modal-spells'); };
    $('#btn-item').onclick = e => {
      e.stopPropagation();
      if (popupFor === 'item') { closePopup(); return; }
      const pots = S.inv.filter(i => i.kind === 'potion');
      const scrolls = S.inv.filter(i => i.kind === 'scroll');
      const items = pots.map(it => ({
        label: Engine.itemName(it),
        tag: 'БОНУС',
        desc: Engine.itemDesc(it),
        disabled: S.bonusUsed,
        onClick: () => doPotion(it.uid),
      })).concat(scrolls.map(it => ({
        label: Engine.itemName(it),
        tag: 'ДЕЙСТВИЕ',
        desc: Engine.itemDesc(it),
        disabled: false,
        onClick: () => doScroll(it.uid),
      })));
      if (!items.length) items.push({ label: 'Зелий и свитков нет', desc: 'Зелья и свитки падают с врагов и продаются у торговца.', disabled: true });
      showPopup($('#btn-item'), items, 'item');
    };
    $('#btn-flee').onclick = doFlee;
    // исследовательские кнопки
    $('#btn-advance').onclick = doAdvance;
    $('#btn-shortrest').onclick = () => { renderRest(); openModal('modal-rest'); };
    // смерть
    $('#btn-death-new').onclick = () => { showScreen('scr-create'); renderCre(); };
    $('#btn-death-menu').onclick = () => { showScreen('scr-title'); refreshTitle(); };
    // закрытие модалок
    $$('.modal-close').forEach(b => b.onclick = () => closeModal(b.dataset.close));
    $$('.modal').forEach(m => {
      m.addEventListener('click', e => {
        if (e.target !== m) return;
        if (m.id === 'modal-victory') return;                                                   // победа требует явного выбора
        if (m.id === 'modal-level' && S && ((S.asiLeft || 0) > 0 || S.pendingFeat)) return;   // ASI обязателен
        m.classList.add('hidden');
      });
    });
    // панель умений/предметов: клик вне — закрыть
    document.addEventListener('click', e => {
      const p = $('#pop-panel');
      if (p.classList.contains('hidden')) return;
      if (!p.contains(e.target) && e.target.id !== 'btn-abilities' && e.target.id !== 'btn-item') closePopup();
    });
    // клик по своему персонажу (герой в сцене / кукла в инвентаре) — весёлый подскок (v=au)
    document.addEventListener('click', e => {
      const host = e.target && e.target.closest ? e.target.closest('#sc-hero, .doll') : null;
      if (!host) return;
      const sp = host.id === 'sc-hero' ? host : host.querySelector('.dd-sp');
      if (!sp) return;
      sp.classList.remove('dd-hop');
      getComputedStyle(sp).animationName;          // сброс анимации при быстрых кликах подряд
      sp.classList.add('dd-hop');
      const off = () => sp.classList.remove('dd-hop');
      sp.addEventListener('animationend', off, { once: true });
      setTimeout(off, 1300);                       // страховка: темп «мгновенно» не даёт animationend
    });
    // горячие клавиши
    document.addEventListener('keydown', e => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
      if (e.key === 'Escape') {
        if (!$('#pop-panel').classList.contains('hidden')) { closePopup(); return; }
        const open = $$('.modal').filter(m => !m.classList.contains('hidden'));
        if (open.length) {
          const m = open[open.length - 1];
          if (m.id === 'modal-victory') return;                                                 // победа требует явного выбора
          if (m.id === 'modal-level' && S && ((S.asiLeft || 0) > 0 || S.pendingFeat)) return;
          m.classList.add('hidden');
        }
        return;
      }
      if (!S || $('#scr-game').classList.contains('hidden') || anyModalOpen() || busy) return;
      if (e.key === 'i' || e.key === 'I' || e.key === 'ш' || e.key === 'Ш') { renderInv(); openModal('modal-inv'); return; }
      if (S.phase === 'combat' && Engine.isHeroTurn(S)) {
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); doAttack(); }
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();