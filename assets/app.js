/* ONION SHOP, витрина.
   Каталог: data/catalog.js (обновляется сам из Telegram-канала).
   Аккаунты, ониксы, посылка, промокоды и номера заказов: Google Таблица через assets/api.js
   (в предпросмотре: демо в браузере). Корзина, избранное и недавние, в браузере. */
(function () {
  'use strict';

  var SHOP = {
    manager: 'OnionShop_Support',
    managerUrl: 'https://t.me/OnionShop_Support',
    phone: '+7 (985) 230-00-88',
    channelUrl: 'https://t.me/ONION_SHOP_OFFICIAL',
    reviewsUrl: 'https://t.me/ONION_SHOP_FEEDBACK',
    tiktokUrl: 'https://www.tiktok.com/@onion_shop',
    infoUrl: 'https://onion-shop.github.io/ONION-SHOP/',
    preorderUrl: 'https://onion-shop.github.io/ONION-SHOP/#how',
    address: 'Москва, Рублёвское шоссе, 16к1',
    mapUrl: 'https://yandex.ru/maps/?text=' + encodeURIComponent('Москва, Рублёвское шоссе, 16к1'),
    hours: { 0: [600, 1200], 1: [510, 1260], 2: [510, 1260], 3: [510, 1260], 4: [510, 1260], 5: [510, 1260], 6: [600, 1200] },
    since: 2025
  };
  var API = window.OnionAPI, CORE = window.OnionCore, RULES = CORE.RULES;
  var CAT_ORDER = ['shoes', 'tees', 'polo', 'hoodies', 'sweaters', 'longsleeves', 'outerwear', 'puffers', 'shirts', 'pants', 'jeans', 'shorts', 'suits', 'dresses', 'bags', 'headwear', 'accessories', 'jewelry', 'watches', 'perfume', 'underwear', 'other'];
  var CAT_RULES = [
    ['shoes', ['кроссовк', 'кеды', 'кед ', 'мокасин', 'ботин', 'туфл', 'лофер', 'слайд', 'сланц', 'сапог', 'обувь', 'air force', 'dunk', 'угги', 'ugg', 'луноход', 'moon boot', 'полуботин', 'сникер', 'снекер', 'sneaker', 'wedge', 'кроссы', 'jordan', 'yeezy', 'samba', 'gazelle', 'campus', 'сандал', 'шлепан', 'тапочк', 'балетк', 'босонож']],
    ['puffers', ['пуховик', 'дутик', 'дутая курт']],
    ['outerwear', ['куртк', 'пальто', 'ветровк', 'жилет', 'бомбер', 'парка', 'парку', 'плащ', 'дубленк', 'тренч', 'анорак', 'кожанк', 'косух']],
    ['hoodies', ['худи', 'толстовк', 'свитшот', 'зип ', 'зип-', 'олимпийк']],
    ['longsleeves', ['лонгслив', 'лонг слив']],
    ['sweaters', ['свитер', 'джемпер', 'кардиган', 'пуловер', 'водолазк', 'кофта', 'кофт', 'флис', 'вязан']],
    ['polo', ['поло']],
    ['tees', ['футболк', 'майк', 'топ ', 't-shirt', 'tee ']],
    ['shirts', ['рубашк']], ['dresses', ['платье', 'платья', 'юбк', 'сарафан']], ['suits', ['костюм', 'комплект']],
    ['shorts', ['шорты', 'шорт']], ['jeans', ['джинсы', 'джинс ', 'джинсов', 'деним']], ['pants', ['штаны', 'брюки', 'брюк', 'джоггер', 'леггинс', 'карго', 'лосин']],
    ['bags', ['сумк', 'рюкзак', 'шопер', 'клатч', 'портфел', 'барсетк']], ['headwear', ['кепк', 'шапк', 'панам', 'бейсболк', 'бини', 'шляп']],
    ['jewelry', ['цепь', 'цепочк', 'браслет', 'кольцо', 'серьги', 'кулон', 'подвеск']], ['watches', ['часы', 'очки']], ['perfume', ['духи', 'парфюм', 'туалетная вода', 'одеколон', 'аромат']],
    ['underwear', ['носки', 'белье', 'боксер', 'трусы']], ['accessories', ['галстук', 'кошел', 'запонк', 'ремен', 'ремн', 'платок', 'шарф', 'набор', 'бумажник', 'портмоне', 'перчатк', 'зонт']]
  ];
  function classifyTitle(title) {
    var low = ' ' + String(title).toLowerCase().replace(/ё/g, 'е') + ' ';
    if (/(^|[^а-яa-z])поло([^а-яa-z]|$)/.test(low)) return 'polo';
    if (low.indexOf('лонгслив') >= 0) return 'longsleeves';
    // кофта, толстовка или свитер на молнии это худи (зип-худи), а не свитер
    if (/(на молнии|зип|zip)/.test(low) && /(кофт|свитер|толстовк|худи)/.test(low)) return 'hoodies';
    var best = null;
    CAT_RULES.forEach(function (r) { r[1].forEach(function (w) { var i = low.indexOf(w); if (i >= 0 && (!best || i < best[0])) best = [i, r[0]]; }); });
    return best ? best[1] : '';
  }
  var CAT_LABELS = { shoes: 'Обувь', tees: 'Футболки', polo: 'Поло', hoodies: 'Худи', sweaters: 'Свитеры и джемперы', longsleeves: 'Лонгсливы', puffers: 'Пуховики', outerwear: 'Куртки', shirts: 'Рубашки', pants: 'Штаны и брюки', jeans: 'Джинсы', shorts: 'Шорты', suits: 'Костюмы и комплекты', dresses: 'Платья и юбки', bags: 'Сумки и рюкзаки', headwear: 'Головные уборы', accessories: 'Аксессуары', jewelry: 'Украшения', watches: 'Часы и очки', perfume: 'Парфюм', underwear: 'Бельё и носки', other: 'Другое' };
  var CATALOG = window.ONION_CATALOG || { products: [] };
  var PRODUCTS = (CATALOG.products || []).slice();
  var BY_ID = {};
  /* цвет → фото (номер фото в посте, 1, первое). Источники по старшинству:
     1) data/colors.js: ручная привязка; 2) номера в самом посте: «Цвета: красный (7), голубой (8)».
     Цвета идут в порядке фото. */
  var AUTO_COLOR_PHOTO = false; // false: цвет сам не выбирает фото (клиент отмечает фото вручную). true: вернуть автоподбор.
  var COLOR_PHOTOS = window.ONION_COLOR_PHOTOS || {};
  var PHOTO_V = {};
  function normColor(c) { return String(c || '').trim().toLowerCase().replace(/ё/g, 'е'); }
  var MEASURE_RE = /(груд|плеч|рукав|длин|ширин|обхват|талия|бедр|высота|шаг|стопа|подошв)/i;
  var SIZE_LIKE = /^размер\s+(.+)$/i;
  // замеры по размерам: sizeTable = {S: [[подпись, значение], ...], M: [...]}; старые посты (плоский список) разбираем сами
  function buildSizeTable(p) {
    p.details = p.details || []; p.notes = p.notes || [];
    var rows = p.details.filter(function (r) { return MEASURE_RE.test(r[0]); });
    var sizeNotes = p.notes.map(function (n) { var m = String(n).match(SIZE_LIKE); return m ? m[1].trim() : null; }).filter(Boolean);
    if (!p.sizeTable && rows.length && sizeNotes.length > 1) {
      var chunks = [], cur = null;
      rows.forEach(function (r) { if (!cur || cur.some(function (x) { return x[0] === r[0]; })) { cur = []; chunks.push(cur); } cur.push(r); });
      if (chunks.length === sizeNotes.length) { p.sizeTable = {}; sizeNotes.forEach(function (sz, i) { p.sizeTable[sz] = chunks[i]; }); }
    }
    if (p.sizeTable) { p.details = p.details.filter(function (r) { return !MEASURE_RE.test(r[0]); }); }
    p.notes = p.notes.filter(function (n) { return !SIZE_LIKE.test(String(n)); });
    p.measureRows = p.sizeTable ? [] : rows;
    if (!p.sizeTable) p.details = p.details.filter(function (r) { return !MEASURE_RE.test(r[0]); });
  }
  function indexProduct(p) {
    BY_ID[p.id] = p; buildSizeTable(p);
    // категорию всегда уточняем по названию (те же правила, что и в scripts/sync_catalog.py): сортировка верна, даже если каталог собран по старым правилам
    var ck = classifyTitle(p.title || '');
    if (ck) p.category = ck;
    // материал не угадываем: в «Главном о товаре» его не показываем (если он указан в посте строкой «Материал:», он есть в характеристиках)
    if (p.facts) p.facts = p.facts.filter(function (f) { return String(f[0]).toLowerCase() !== 'материал'; });
    if (CAT_LABELS[p.category]) p.categoryLabel = CAT_LABELS[p.category];
    (p.photos || []).forEach(function (ph) { if (ph.hash) PHOTO_V[ph.id] = ph.hash + (ph.q ? 'q' + ph.q : ''); });
    var raw = Object.assign({}, p.colorPhotos || {}, COLOR_PHOTOS[p.id] || {}), map = {};
    if (AUTO_COLOR_PHOTO && p.colors.length > 1) {
      Object.keys(raw).forEach(function (c) {
        var ph = p.photos[raw[c] - 1]; if (!ph) return;
        var own = p.colors.filter(function (x) { return normColor(x) === normColor(c); })[0];
        if (own) map[own] = ph.id;
      });
      if (Object.keys(map).length) {
        var pos = function (c) { return map[c] ? p.photos.findIndex(function (x) { return x.id === map[c]; }) : 999; };
        p.colors = p.colors.slice().sort(function (x, y) { return pos(x) - pos(y); });
        p.colorPhoto = map;
      }
    }
  }
  PRODUCTS.forEach(indexProduct);
  var LOGO = 'assets/logo.png';
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WHEEL_SUM = RULES.wheel.reduce(function (a, w) { return a + w.w; }, 0);

  // ------------------------------------------------------------ утилиты
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function icon(n, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
  function tk(cls) { return '<svg class="tk' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-token"/></svg>'; }
  var NF = new Intl.NumberFormat('ru-RU');
  function num(n) { return NF.format(n); }
  function rub(n) { return NF.format(Math.round(n)) + ' ₽'; }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function plural(n, a, b, c) { n = Math.abs(n); var m10 = n % 10, m100 = n % 100; return (m10 === 1 && m100 !== 11) ? a : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) ? b : c; }
  function tokWord(n) { return plural(n, 'оникс', 'оникса', 'ониксов'); }
  // ?v=: отпечаток фото: если фото в посте заменили, браузер не покажет старое из кеша
  function thumb(id) { return 'img/thumb/' + id + '.jpg' + (PHOTO_V[id] ? '?v=' + PHOTO_V[id] : ''); }
  function full(id) { return 'img/full/' + id + '.jpg' + (PHOTO_V[id] ? '?v=' + PHOTO_V[id] : ''); }
  function norm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е'); }
  function pct(w) { var v = w / WHEEL_SUM * 100; return String(v < 0.1 ? Math.round(v * 100) / 100 : Math.round(v * 10) / 10).replace('.', ',') + '%'; }
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('onion.shop.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('onion.shop.' + k, JSON.stringify(v)); } catch (e) { /* нет хранилища */ } }
  };
  var SP_POS = [[.66, -.5, 11, 0, 5.2], [-.7, .18, 9, 2.4, 5.8], [.5, .62, 8, 4.1, 5.5], [-.45, -.6, 8, 1.2, 6.2]];
  function emblem(key, size, n) {
    var k = n || 3, h = '<span class="emb lv-' + esc(key) + '" style="width:' + size + 'px;height:' + size + 'px"><span class="sp-ring" aria-hidden="true">';
    for (var i = 0; i < k; i++) { var p = SP_POS[i]; h += '<b style="--x:' + Math.round(p[0] * size) + 'px;--y:' + Math.round(p[1] * size) + 'px;--s:' + Math.max(5, Math.round(p[2] * size / 56)) + 'px;--dl:' + p[3] + 's;--d:' + p[4] + 's' + (i % 3 === 1 ? ';--c:var(--lc)' : '') + '"></b>'; }
    return h + '</span>' + lvlImg(key, size) + '</span>';
  }
  function perkIcon(t) {
    t = t.toLowerCase();
    return /упаковк/.test(t) ? 'box' : /рамк/.test(t) ? 'frame' : /промокод/.test(t) ? 'percent' : /серию|серия/.test(t) ? 'flame' : /посылк/.test(t) ? 'gift' : /рулет|прокрут/.test(t) ? 'wheel' : /внимани|приоритет/.test(t) ? 'bolt' : /задани/.test(t) ? 'list' : /оникс|токен/.test(t) ? 'token' : 'check-circle';
  }
  function perkTiles(list) { return '<div class="perk-grid">' + list.map(function (x) { return '<div class="perk-t"><span class="perk-i">' + icon(perkIcon(x[0])) + '</span><span><b>' + esc(x[0]) + '</b>' + (x[1] ? '<small>' + esc(x[1]) + '</small>' : '') + '</span></div>'; }).join('') + '</div>'; }
  function lvlImg(key, size, cls) { return '<img class="lvl-img' + (cls ? ' ' + cls : '') + '" src="assets/lvl/' + esc(key) + '.svg?v=4" width="' + size + '" height="' + size + '" alt="" decoding="async">'; }
  function lvlByKey(k) { return RULES.levels.filter(function (l) { return l.key === k; })[0] || RULES.levels[0]; }
  function pctTxt(p) { return String(p).replace('.', ','); }
  function promoLine(p) { var d = p.until ? new Date(+p.until + 3 * 3600000) : null; return (p.cat ? 'только «' + esc(p.catLabel) + '»' : esc(String(p.from || '').replace(/\s*[·•]\s*/g, ', '))) + (p.exp ? ', действует до конца месяца' : d ? ', действует до ' + String(d.getUTCDate()).padStart(2, '0') + '.' + String(d.getUTCMonth() + 1).padStart(2, '0') : ''); }
  function ava(u, cls) {
    var f = esc((u && u.frame) || 'base'), photo = CORE.avatarSrc(u && u.avatar);
    // у рамок с «живым» движением по орбите (планета, Пакман) есть слой орбиты: он крутится, а планета остаётся ровной
    var orb = f === 'f83' ? '<i class="orb"><i class="o1"></i><i class="o2"></i></i>' : f === 'f63' ? '<i class="orb"><i class="o1"></i><i class="o2"></i><i class="o3"></i></i>' : '';
    return '<span class="ava f-' + f + (f !== 'base' ? ' fx' : '') + (cls ? ' ' + cls : '') + '">' + (photo ? '<img src="' + esc(photo) + '" alt="">' : '<img class="def" src="assets/ava-default.svg?v=1" alt="">') + orb + '</span>';
  }

  // ------------------------------------------------------------ время (Москва)
  var WD_SHORT = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  var WD_LONG = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  var MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  function msk(d) {
    var u = new Date((d ? +d : Date.now()) + 3 * 3600000);
    var p2 = function (n) { return String(n).padStart(2, '0'); };
    return { y: u.getUTCFullYear(), mo: u.getUTCMonth() + 1, d: u.getUTCDate(), h: u.getUTCHours(), mi: u.getUTCMinutes(), wd: u.getUTCDay(), hh: p2(u.getUTCHours()), mm: p2(u.getUTCMinutes()) };
  }
  function fmtAt(at) {
    if (typeof at === 'number' || /^\d{12,}$/.test(String(at))) { var t = msk(+at); return t.d + ' ' + MONTHS[t.mo - 1] + ' ' + t.y; }
    var m = String(at || '').match(/^(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}:\d{2})/);
    if (m) return (+m[1]) + ' ' + MONTHS[+m[2] - 1] + ' ' + m[3];
    return String(at || '');
  }
  function hm(min) { return String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0'); }
  function openState() {
    var t = msk(), now = t.h * 60 + t.mi, today = SHOP.hours[t.wd];
    if (now >= today[0] && now < today[1]) return { open: true, text: 'Открыто до ' + hm(today[1]) };
    if (now < today[0]) return { open: false, text: 'Закрыто, откроемся в ' + hm(today[0]) };
    return { open: false, text: 'Закрыто, откроемся завтра в ' + hm(SHOP.hours[(t.wd + 1) % 7][0]) };
  }
  function tickClock() {
    var t = msk(), time = t.hh + ':' + t.mm;
    var set = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = v; };
    set('year', t.y);
    $$('[data-open-state]').forEach(function (el) { var s = openState(); el.textContent = s.text; el.className = 'open-state ' + (s.open ? 'on' : 'off'); });
    $$('[data-today-row]').forEach(function (el) { el.classList.toggle('today', +el.getAttribute('data-today-row') === (t.wd === 0 || t.wd === 6 ? 1 : 0)); });
  }
  function startClock() {
    tickClock();
    var t = new Date();
    setTimeout(function () { tickClock(); setInterval(tickClock, 60000); }, (60 - t.getSeconds()) * 1000 - t.getMilliseconds() + 50);
  }

  // ------------------------------------------------------------ цвета
  // цвет по названию: корни слов → реальный оттенок; «светло-/темно-» меняют яркость, «черно-красный», два цвета
  var COLOR_HEX = {
    'бел': '#f7f7f5', 'молочн': '#f3ead8', 'кремов': '#f0e4c4', 'айвори': '#f3ecd6', 'экрю': '#eadfc4', 'слоновой': '#f3ecd6',
    'беж': '#d8c3a0', 'песоч': '#d9c59c', 'бежев': '#d8c3a0', 'кэмел': '#c19a6b', 'камел': '#c19a6b', 'табач': '#9c7a4e',
    'сер': '#9aa3ae', 'графит': '#3b3f46', 'антрацит': '#2c3036', 'асфальт': '#4a5059', 'стальн': '#7f8b99', 'серебр': '#c3c7ce', 'мокр': '#6c7078',
    'черн': '#1b1b1f', 'угольн': '#25262b',
    'синий': '#2a58c9', 'синяя': '#2a58c9', 'синее': '#2a58c9', 'син': '#2a58c9', 'темно-син': '#1b2a57', 'нейви': '#1b2a57', 'индиго': '#2d3b8c', 'кобальт': '#1f4fb0', 'электрик': '#1e63e9', 'васильк': '#5b8def', 'джинс': '#4a6fa5', 'деним': '#4a6fa5',
    'голуб': '#7cc4f2', 'небесн': '#8ccdf5', 'бирюз': '#2fc4c0', 'аквамарин': '#5ad7c8', 'морской': '#2b9bb0', 'лазурн': '#3aa9e6', 'циан': '#27c4de',
    'мятн': '#a8e6cf', 'мят': '#a8e6cf', 'салат': '#9bd04a', 'лайм': '#b6e03c', 'зелен': '#3f9a5a', 'изумруд': '#1f9e6e', 'малахит': '#0f7d5a', 'бутылоч': '#17482f', 'хвойн': '#1f5a3e',
    'болот': '#5f6b3a', 'оливк': '#6b7035', 'хаки': '#78794a', 'армейск': '#5a6140', 'мох': '#6a7a3c', 'фисташ': '#c3d9a0', 'шалфе': '#a3b18a',
    'желт': '#f2c230', 'лимон': '#f7e04a', 'горчич': '#d4a017', 'золот': '#d4af37', 'солнеч': '#f6c23c', 'канар': '#f7e04a',
    'оранж': '#f08a24', 'персик': '#f7b58a', 'абрикос': '#f4b27a', 'морковн': '#e8721c', 'рыж': '#c8641c', 'тыкв': '#e0701a',
    'коралл': '#f27c68', 'лососев': '#f4977f', 'терракот': '#c1653f', 'кирпич': '#a8452c', 'ржав': '#a8522a',
    'красн': '#c8303a', 'алый': '#e0262f', 'алая': '#e0262f', 'томат': '#d93a2a', 'вишн': '#8e1b34', 'бордов': '#6e1a2c', 'винн': '#6e1a2c', 'марсал': '#7a2e3a',
    'роз': '#f2b7c8', 'пудр': '#e8c4c4', 'малин': '#c2185b', 'фукси': '#d6249f', 'неонов-роз': '#ff4fa0', 'лилов': '#c8a2d6',
    'фиолет': '#7b4fc4', 'сирен': '#b79ad8', 'лаванд': '#b7a6e0', 'пурпур': '#8e2f8a', 'баклажан': '#4a2a54', 'слив': '#6a2f5e', 'виолет': '#7b4fc4',
    'коричн': '#7a4b2a', 'шоколад': '#4b2e1e', 'кофе': '#6b4a35', 'капучин': '#b89b82', 'каштан': '#6e3b22', 'орех': '#8a5a36', 'карамел': '#c68642', 'мокко': '#5e4636', 'тауп': '#8b7d70',
    'хром': '#c3c7ce', 'мульти': null,
    'white': '#f7f7f5', 'black': '#1b1b1f', 'grey': '#9aa3ae', 'gray': '#9aa3ae', 'blue': '#2a58c9', 'navy': '#1b2a57', 'red': '#c8303a', 'green': '#3f9a5a', 'pink': '#f2b7c8', 'beige': '#d8c3a0', 'brown': '#7a4b2a', 'yellow': '#f2c230', 'orange': '#f08a24', 'purple': '#7b4fc4', 'cream': '#f0e4c4', 'khaki': '#78794a'
  };
  var COLOR_KEYS = Object.keys(COLOR_HEX).sort(function (a, b) { return b.length - a.length; });
  function mixHex(h, to, k) {
    var a = parseInt(h.slice(1), 16), b = parseInt(to.slice(1), 16), out = 0;
    for (var sh = 16; sh >= 0; sh -= 8) { var x = (a >> sh) & 255, y = (b >> sh) & 255; out |= Math.round(x + (y - x) * k) << sh; }
    return '#' + ('000000' + out.toString(16)).slice(-6);
  }
  function hexFor(w) {
    w = norm(w).replace(/ё/g, 'е').trim(); if (!w) return null;
    var mod = null, m = w.match(/^(светло|темно|ярко|нежно|пастельно|насыщенно|глубок\S*|тускл\S*|пыльн\S*|бледно)[-\s]*(.+)$/);
    if (m) { mod = m[1]; w = m[2]; }
    var m2 = w.match(/^(.+?)\s+(светл\S*|темн\S*|ярк\S*|нежн\S*|пастельн\S*|пыльн\S*|бледн\S*)$/);
    if (m2) { w = m2[1]; mod = ({ светл: 'светло', темн: 'темно', ярк: 'ярко', неж: 'нежно', паст: 'пастельно', пыль: 'пыльно', бледн: 'бледно' })[m2[2].slice(0, 4)] || ({ светл: 'светло' })[m2[2].slice(0, 5)] || 'светло'; }
    var hex = null;
    for (var i = 0; i < COLOR_KEYS.length; i++) { var k = COLOR_KEYS[i]; if (w.indexOf(k) === 0 && COLOR_HEX[k]) { hex = COLOR_HEX[k]; break; } }
    if (!hex) return null;
    if (mod === 'светло' || mod === 'бледно') hex = mixHex(hex, '#ffffff', hex === '#f7f7f5' ? 0 : 0.5);
    else if (mod === 'нежно' || mod === 'пастельно') hex = mixHex(hex, '#ffffff', 0.6);
    else if (mod === 'темно' || /^глубок/.test(mod || '')) hex = mixHex(hex, '#000000', 0.45);
    else if (/^пыльн|^тускл/.test(mod || '')) hex = mixHex(hex, '#9a9a9a', 0.45);
    return hex;
  }
  function swatch(name) {
    var full = norm(name).replace(/ё/g, 'е'), striped = /полоск/.test(full), checked = /клетк/.test(full);
    var n = full.replace(/\s+в\s+(полоску|клетку)/, '').replace(/[()]/g, ' ').trim();
    var parts = n.split(/\s*[-–\/]\s*(?=[а-яa-z])|\s+и\s+/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (/^(темно|светло|ярко|нежно|пастельно|пыльно|бледно)$/.test(parts[0] || '')) parts = [parts.slice(0, 2).join('-')].concat(parts.slice(2));
    var hx = parts.map(hexFor).filter(Boolean);
    if (!hx.length) { var one = hexFor(n); if (one) hx = [one]; }
    if (!hx.length) return 'background:#c9ced6';
    if (hx.length === 1) return 'background:' + hx[0];
    if (striped || checked) return 'background:repeating-linear-gradient(135deg,' + hx[0] + ' 0 4px,' + hx[1] + ' 4px 8px)';
    return 'background:linear-gradient(135deg,' + hx[0] + ' 50%,' + hx[1] + ' 50%)';
  }

  // ------------------------------------------------------------ состояние
  var draftReady = false;
  var cart = store.get('cart', []);
  var localOrders = store.get('orders', []);
  var favs = store.get('favs', []);
  var recent = store.get('recent', []);
  var acct = { user: null, ready: false };
  var returnTo = null;
  var current = 'home';

  function saveCart() { store.set('cart', cart); updateCounts(true); if (draftReady) saveDraft(); }
  function lineKey(l) { return [l.id, l.size || '', l.color || '', l.photo || '', l.note || ''].join('|'); }
  function orderable(p) { return !!p && p.status !== 'out' && p.status !== 'sold'; }
  function cartLines() { return cart.filter(function (l) { return orderable(BY_ID[l.id]); }); }   // товар без наличия из корзины пропадает сам
  function cartCount() { return cartLines().reduce(function (s, l) { return s + l.qty; }, 0); }
  function updateCounts(bumpIt) {
    var n = cartCount(), f = favs.filter(function (id) { return BY_ID[id]; }).length;
    $$('[data-cart-count]').forEach(function (el) { el.textContent = n; if (el.closest('.tabbar')) el.hidden = !n; if (bumpIt) bump(el); });
    $$('[data-fav-count]').forEach(function (el) { el.textContent = f; el.hidden = !f; });
  }
  // товар, которого нет в наличии, в корзину не попадает никак: предлагаем избранное и уведомление о поступлении
  function offerFav(p) {
    var isF = isFav(p.id);
    if (p.status === 'sold') { toast('Этот товар уже продан', null, 'warn'); return; }
    toastCard({ kind: 'oos', icon: 'hourglass', title: 'Сейчас нет в наличии', text: isF ? 'Заказать пока нельзя. Товар уже в избранном: напишем, когда он появится.' : 'Заказать пока нельзя. Добавьте в избранное, и мы подскажем, когда он появится.', action: isF ? null : { label: 'В избранное', icon: 'heart', run: function () { toggleFav(p.id); } } });
  }
  function addToCart(line) {
    var ep = BY_ID[line.id];
    if (ep && !orderable(ep)) { offerFav(ep); return false; }
    var key = lineKey(line), ex = cart.find(function (l) { return lineKey(l) === key; });
    if (ex) ex.qty = Math.min(10, ex.qty + line.qty); else cart.push(line);
    saveCart();
    track('cart', line.id);
  }
  function isFav(id) { return favs.indexOf(String(id)) >= 0; }
  var watchT = 0, watchSynced = false;
  function syncWatch() { clearTimeout(watchT); watchT = setTimeout(function () { if (acct.user && API.enabled) API.call('watch', { ids: favs }); }, 1500); }
  function toggleFav(id, btn) {
    id = String(id);
    var on = !isFav(id);
    if (on) favs.unshift(id); else favs = favs.filter(function (x) { return x !== id; });
    store.set('favs', favs); syncWatch();
    $$('[data-fav="' + id + '"]').forEach(function (b) { b.setAttribute('aria-pressed', String(on)); });
    if (btn && on) { btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); }
    updateCounts();
    toast(on ? 'Добавлено в избранное' : 'Убрано из избранного', on ? { label: 'Избранное', run: function () { go('favorites'); } } : null);
    if (on) track('fav', id);
    if (current === 'favorites' && !on) renderFavorites();
  }
  function pushRecent(id) { recent = [String(id)].concat(recent.filter(function (x) { return x !== String(id); })).slice(0, 12); store.set('recent', recent); }

  // ------------------------------------------------------------ уведомления, окна, анимации
  // плашку можно смахнуть пальцем влево или вправо
  function swipeAway(el, stop) {
    var x0 = null, dx = 0;
    el.style.touchAction = 'pan-y';
    el.addEventListener('pointerdown', function (e) { x0 = e.clientX; dx = 0; });
    el.addEventListener('pointermove', function (e) { if (x0 === null) return; dx = e.clientX - x0; if (Math.abs(dx) > 6) { el.style.animation = 'none'; el.style.transition = 'none'; el.style.transform = 'translateX(' + dx + 'px)'; el.style.opacity = String(Math.max(.25, 1 - Math.abs(dx) / 240)); } });
    var end = function () { if (x0 === null) return; x0 = null; el.style.transition = 'transform .2s,opacity .2s'; if (Math.abs(dx) > 50) { stop(); el.style.transform = 'translateX(' + (dx > 0 ? 420 : -420) + 'px)'; el.style.opacity = '0'; setTimeout(function () { el.remove(); }, 220); } else { el.style.transform = ''; el.style.opacity = ''; } };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
  function toast(msg, action, kind) {
    var root = $('#toasts'), el = document.createElement('div');
    el.className = 'toast' + (kind ? ' ' + kind : '');
    var ic = kind === 'reward' ? tk() : icon(kind === 'warn' ? 'alert' : 'check-circle');
    el.innerHTML = ic + '<span>' + esc(msg) + '</span>' + (action ? '<button type="button">' + esc(action.label) + '</button>' : '');
    Array.prototype.slice.call(root.children).forEach(function (c) { var s = c.querySelector('span'); if (s && s.textContent === msg) c.remove(); }); // одинаковые плашки не копятся стопкой
    root.appendChild(el);
    while (root.children.length > 2) root.firstChild.remove();
    var close = function () { el.classList.add('out'); setTimeout(function () { el.remove(); }, 300); };
    var timer = setTimeout(close, action ? 4500 : 2000);
    swipeAway(el, function () { clearTimeout(timer); });
    if (action) el.querySelector('button').addEventListener('click', function () { clearTimeout(timer); close(); action.run(); });
  }
  // красивая плашка с заголовком, пояснением и крупной кнопкой (товар без наличия и подобное)
  function toastCard(o) {
    var root = $('#toasts'), el = document.createElement('div');
    el.className = 'toast card ' + (o.kind || '');
    el.innerHTML = '<div class="tc-b"><b>' + esc(o.title) + '</b><p>' + esc(o.text) + '</p></div>' + (o.action ? '<button class="tc-btn" type="button">' + icon(o.action.icon || 'heart') + esc(o.action.label) + '</button>' : '') + '<button class="tc-x" type="button" aria-label="Закрыть">×</button>';
    root.appendChild(el);
    while (root.children.length > 3) root.firstChild.remove();
    var close = function () { el.classList.add('out'); setTimeout(function () { el.remove(); }, 300); };
    var timer = setTimeout(close, 5000);
    swipeAway(el, function () { clearTimeout(timer); });
    el.querySelector('.tc-x').addEventListener('click', function () { clearTimeout(timer); close(); });
    if (o.action) el.querySelector('.tc-btn').addEventListener('click', function () { clearTimeout(timer); close(); o.action.run(); });
  }
  function reward(msg) { toast(msg, null, 'reward'); }
  // масштабирование страницы щипком отключено (iOS Safari игнорирует user-scalable, поэтому гасим жесты сами); двойное касание не увеличивает (touch-action в стилях)
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (t) { document.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false }); });
  // (раньше здесь был блокирующий обработчик touchmove на весь документ: он задерживал начало каждой прокрутки.
  //  Масштабирование щипком теперь запрещено стилями: touch-action:pan-x pan-y, в просмотре фото разрешено.)
  var lastFocus = null, detachSwipe = null;
  function openModal(html, opts) {
    opts = opts || {};
    if (detachSwipe) detachSwipe();
    lastFocus = document.activeElement;
    var root = $('#modal-root');
    root.innerHTML = '<div class="overlay" role="presentation"><div class="modal ' + (opts.cls || '') + '" role="dialog" aria-modal="true" tabindex="-1"><div class="sheet-grip" aria-hidden="true"></div>' + html + '</div><div class="sheet-shade" aria-hidden="true"></div></div>';
    var ov = root.firstChild, md = ov.firstChild;
    ov.addEventListener('click', function (e) { if (e.target === ov) closeModal(); });
    $$('[data-close]', md).forEach(function (b) { b.addEventListener('click', closeModal); });
    document.documentElement.classList.add('sheet-open');
    detachSwipe = sheetSwipe(ov, md);
    document.addEventListener('keydown', escClose);
    setTimeout(function () { if (md.isConnected) md.focus({ preventScroll: true }); }, 10);
    return md;
  }
  // Полоска управляет шторкой напрямую. Содержимое можно тянуть только от начала прокрутки.
  function sheetSwipe(ov, md) {
    var grip = $('.sheet-grip', md), shade = $('.sheet-shade', ov);
    var mobile = matchMedia('(max-width: 639.98px)'), gesture = null, raf = 0, closing = false;
    var slide = null, fade = null, drawn = 0, height = 0;
    function translate(y) { return 'translate3d(0,' + y + 'px,0)'; }
    function dim(y) { return 1 - Math.min(1, y / (height + 24)); }
    function paint() {
      raf = 0;
      drawn = Math.round(gesture.y * devicePixelRatio) / devicePixelRatio;
      md.style.transform = translate(drawn);
      shade.style.opacity = String(dim(drawn));
    }
    function stopMotion() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      if (slide) { slide.onfinish = null; slide.cancel(); fade.cancel(); slide = fade = null; }
    }
    function start(point, pointer) {
      if (closing || !mobile.matches || gesture) return;
      gesture = { pointer: pointer, x0: point.clientX, y0: point.clientY, y: 0, down: performance.now(), active: false };
    }
    function move(point, event) {
      var g = gesture, dy = point.clientY - g.y0, dx = point.clientX - g.x0;
      if (!g.active) {
        if (dy < -4 || (Math.abs(dx) > 6 && Math.abs(dx) > dy)) { gesture = null; return; }
        if (dy < (g.pointer != null ? 1 : 6)) return;
        // Можно перехватить окно ещё при открытии или на обратном пути, без скачка к нулю.
        height = md.offsetHeight;
        var matrix = getComputedStyle(md).transform;
        g.from = matrix !== 'none' && window.DOMMatrixReadOnly ? Math.max(0, new DOMMatrixReadOnly(matrix).m42) : 0;
        stopMotion();
        md.style.animation = 'none';
        if (g.from) { drawn = g.from; md.style.transform = translate(drawn); }
        g.active = true; g.t = g.down; g.y = g.from;
        g.anchor = g.from; g.since = g.down;
      }
      if (event) {
        if (!event.cancelable) { finish(true); return; }
        event.preventDefault();
      }
      var now = performance.now(), y = Math.max(0, g.from + dy);
      // Скорость за последние несколько событий, чтобы один случайный пиксель не закрыл окно.
      if (now - g.since > 80 || y < g.y) { g.anchor = g.y; g.since = g.t; }
      g.y = y; g.t = now;
      if (!raf) raf = requestAnimationFrame(paint);
    }
    function finish(cancel) {
      var g = gesture; gesture = null;
      if (!g || !g.active) return;
      stopMotion();
      var now = performance.now(), speed = (g.y - g.anchor) / Math.max(1, now - g.since);
      var flick = speed > .6 && now - g.t < 90 && g.y - g.from > 40;
      closing = !cancel && (g.y > Math.min(140, height * .28) || flick);
      var dest = closing ? height + 24 : 0;
      md.style.transform = closing ? translate(dest) : '';
      shade.style.opacity = closing ? '0' : '';
      function done() {
        slide = fade = null;
        drawn = 0;
        if (closing && ov.isConnected) closeModal();
      }
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || !md.animate || !mobile.matches || drawn === dest) { done(); return; }
      var timing = { duration: closing ? 210 : 230, easing: closing ? 'cubic-bezier(.25,.55,.45,1)' : 'cubic-bezier(.2,.8,.2,1)' };
      slide = md.animate([{ transform: translate(drawn) }, { transform: translate(dest) }], timing);
      fade = shade.animate([{ opacity: dim(drawn) }, { opacity: dim(dest) }], timing);
      slide.onfinish = done;
    }
    function cancel() { finish(true); }
    // touch-action:none действует только на зону захвата. Остальная шторка прокручивается нативно.
    grip.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary || e.button !== 0 || !mobile.matches || closing) return;
      start(e, e.pointerId);
      grip.setPointerCapture(e.pointerId);
    });
    grip.addEventListener('pointermove', function (e) {
      if (gesture && gesture.pointer === e.pointerId) move(e);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (name) {
      grip.addEventListener(name, function (e) {
        if (gesture && gesture.pointer === e.pointerId) finish(name !== 'pointerup');
      });
    });
    md.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { cancel(); return; }
      if (e.target === grip && window.PointerEvent) return;
      if (md.scrollTop > 0 || e.target.closest('input,textarea,select,[contenteditable],.lm-tabs,.fr-grid,.hrow')) return;
      start(e.touches[0], null);
    }, { passive: true });
    md.addEventListener('touchmove', function (e) {
      if (!gesture) return;
      if (e.touches.length !== 1) { cancel(); return; }
      // Быстрый взмах не должен превращаться в инерционную прокрутку, поглощающую следующий тап.
      if (gesture.pointer != null) { if (e.cancelable) e.preventDefault(); return; }
      move(e.touches[0], e);
    }, { passive: false });
    md.addEventListener('touchend', function () {
      if (gesture && gesture.pointer == null) finish(false);
    }, { passive: true });
    md.addEventListener('touchcancel', cancel, { passive: true });
    window.addEventListener('blur', cancel);
    if (mobile.addEventListener) mobile.addEventListener('change', cancel);
    else mobile.addListener(cancel);
    return function () {
      stopMotion();
      window.removeEventListener('blur', cancel);
      if (mobile.removeEventListener) mobile.removeEventListener('change', cancel);
      else mobile.removeListener(cancel);
    };
  }
  function modalHead(title) { return '<div class="modal-head"><h2>' + esc(title) + '</h2><button class="icon-btn" type="button" data-close aria-label="Закрыть">' + icon('x') + '</button></div>'; }
  function escClose(e) { if (e.key === 'Escape') { closeModal(); closeLightbox(); } }
  function closeModal() {
    var root = $('#modal-root'); if (!root.innerHTML) return;
    if (detachSwipe) { detachSwipe(); detachSwipe = null; }
    document.documentElement.classList.remove('sheet-open');
    root.innerHTML = '';
    document.removeEventListener('keydown', escClose);
    if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) { /* */ }
  }
  // окно-вопрос: значок или своя картинка сверху (o.icon или o.top), заголовок, короткий текст, кнопки (o.tone: 'warn' | 'info', o.html: доп. разметка, a.icon: значок на кнопке)
  function confirmBox(o) {
    var pic = o.top || (o.icon ? '<span class="cbx-ic">' + icon(o.icon) + '</span>' : '');
    var md = openModal((pic
      ? '<div class="cbx' + (o.tone ? ' cbx-' + o.tone : '') + '"><button class="icon-btn cbx-x" type="button" data-close aria-label="Закрыть">' + icon('x') + '</button>' + pic + '<h2>' + esc(o.title) + '</h2>' + (o.text ? '<p>' + esc(o.text) + '</p>' : '') + (o.html || '') + '</div>'
      : modalHead(o.title) + (o.text ? '<p class="muted">' + esc(o.text) + '</p>' : '') + (o.html || '')) +
      '<div class="send-row' + (pic ? ' cbx-acts' : '') + '">' + o.actions.map(function (a, i) { return '<button type="button" class="btn ' + (a.cls == null ? 'btn-ghost' : a.cls) + '" data-a="' + i + '">' + (a.icon ? icon(a.icon) : '') + esc(a.label) + '</button>'; }).join('') + '</div>', { cls: 'sm' });
    $$('[data-a]', md).forEach(function (b) { b.addEventListener('click', function () { var a = o.actions[+b.getAttribute('data-a')]; closeModal(); if (a.run) a.run(); }); });
  }
  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      toast(ok ? okMsg : 'Выделите и скопируйте вручную', null, ok ? '' : 'warn');
    }
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback); else fallback(); } catch (e) { fallback(); }
  }
  function bump(el) { if (!el || REDUCED) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  function visibleEl(sel) { return $$(sel).filter(function (e) { return e.offsetParent !== null && e.getBoundingClientRect().width > 0; })[0]; }
  function confetti(power) {
    if (REDUCED) return;
    var c = document.createElement('canvas'); c.className = 'confetti';
    var dpr = 1;
    c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    document.body.appendChild(c);
    var ctx = c.getContext('2d'); ctx.scale(dpr, dpr);
    var colors = ['#43c9e3', '#1a86c0', '#8fe6f5', '#2f6fe0', '#0f2747', '#ffffff', '#bfe9ff'];
    var P = [], n = Math.min(power || 120, 110);
    for (var i = 0; i < n; i++) P.push({ x: innerWidth / 2 + (Math.random() - .5) * 120, y: innerHeight * 0.38, vx: (Math.random() - .5) * 14, vy: -Math.random() * 15 - 4, s: 4 + Math.random() * 6, r: Math.random() * 6.28, vr: (Math.random() - .5) * .3, c: colors[i % colors.length], round: Math.random() < .3 });
    var t0 = performance.now();
    (function frame(t) {
      var el = t - t0; ctx.clearRect(0, 0, innerWidth, innerHeight);
      P.forEach(function (p) { p.vy += .42; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = Math.max(0, 1 - el / 2600); ctx.fillStyle = p.c; if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.s / 2, 0, 6.28); ctx.fill(); } else ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); });
      if (el < 2600) requestAnimationFrame(frame); else c.remove();
    })(t0);
  }
  function busy(btn, on, label) {
    if (!btn) return;
    if (on) { btn.disabled = true; btn.setAttribute('data-old', btn.innerHTML); btn.innerHTML = '<span class="spinner"></span>' + esc(label || 'Секунду…'); }
    else { btn.disabled = false; var o = btn.getAttribute('data-old'); if (o !== null) btn.innerHTML = o; }
  }

  // ------------------------------------------------------------ аккаунт
  /* плашка «режим менеджера»: видна, пока менеджер сидит в чужом кабинете по ссылке из таблицы; сессия привязана к этому входу */
  function asBar(u) {
    var el = $('#as-bar'), on = !!(u && API.getSession() && store.get('asMgr') === API.getSession());
    if (!on) { if (el) el.remove(); return; }
    if (el) return;
    el = document.createElement('div'); el.id = 'as-bar'; el.className = 'as-bar';
    el.innerHTML = icon('eye') + '<span>Режим менеджера: кабинет @' + esc(u.login) + '</span><button type="button">Выйти</button>';
    document.body.appendChild(el);
    $('button', el).addEventListener('click', function () { API.call('logout'); API.setSession(''); store.set('asMgr', ''); setUser(null); toast('Вы вышли из кабинета клиента'); go(''); });
  }  function setUser(u) {
    acct.user = u || null;
    try { if (u && API.getSession()) store.set('meCache', { s: API.getSession(), u: u }); else store.set('meCache', null); } catch (e) { /* */ }
    if (u && localOrders.length) { localOrders = []; store.set('orders', []); } // старые заказы без входа не должны попадать в новый кабинет
    // город из профиля подставляется в заказ сам (пока клиент не ввёл другой)
    if (u && u.city && !form.cityOwn) { var cd = false; if (!form.recvCity) { form.recvCity = u.city; cd = true; } if (!form.city) { form.city = u.city; cd = true; } if (cd) saveForm(); }
    updateAcctUI();
    asBar(u);
    showNews(u);
    if (u && u.bdayToday) setTimeout(bdayGift, 700);
    if (u && !watchSynced) {
      watchSynced = true;
      // избранное из аккаунта объединяем с тем, что на этом устройстве: так оно не пропадает при входе с другого телефона
      var add = (u.favIds || []).filter(function (id) { return BY_ID[id] && !isFav(id); });
      if (add.length) { favs = favs.concat(add); store.set('favs', favs); updateCounts(); }
      // на сервер отправляем, только если список на этом устройстве отличается от сохранённого в аккаунте
      var srv = (u.favIds || []).map(String).sort().join(','), loc = favs.map(String).sort().join(',');
      if (favs.length && srv !== loc) syncWatch();
    }
    achvNews(u);
    if (current === 'account') renderAccount();
    else if (current === 'roulette') updateRoulBalance();
    else if (current === 'cart' && !$('#checkout :focus')) renderCart();
  }
  var checkinHinted = false;
  function refreshMe() {
    if (!API.enabled || !API.getSession()) { acct.ready = true; updateAcctUI(); return Promise.resolve(); }
    return API.call('me').then(function (r) {
      acct.ready = true;
      lastMeAt = Date.now();
      if (r.ok) setUser(r.user);
      // выходим из кабинета только если сессия действительно недействительна; при временной ошибке сервера или сети остаётся сохранённый профиль
      else if (r.error === 'auth') { API.setSession(''); setUser(null); }
      else updateAcctUI();
      if (acct.user && !acct.user.checkedToday && !checkinHinted) {
        checkinHinted = true;
        setTimeout(function () { toast('Заберите ' + RULES.reward.checkin + ' ' + tokWord(RULES.reward.checkin) + ' за сегодняшний вход', { label: 'Забрать', run: doCheckin }); }, 1200);
      }
    });
  }
  /* Тихое обновление профиля: что поменяли в таблице (статус, ониксы, уровень), клиент видит
     в течение минуты и сразу при возвращении на вкладку. Экран не перерисовывается, если ничего
     не изменилось или клиент сейчас что-то вводит. */
  var silentBusy = false, lastMe = '', lastMeAt = 0;
  // каталог обновляется сам: раз в 10 минут тихо читаем data/catalog.js и, если появились новые товары, перерисовываем главную и каталог
  var lastCat = Date.now();
  function refreshCatalog() {
    lastCat = Date.now();
    if (!window.fetch || /^(file|blob):/.test(location.protocol) || /demo/.test(location.search)) return;
    fetch('data/catalog.js?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      if (!t) return;
      var m = t.match(/window\.ONION_CATALOG\s*=\s*([\s\S]*?);\s*$/); if (!m) return;
      var data = JSON.parse(m[1]);
      if (!data || !data.products || data.updatedAt === CATALOG.updatedAt || !data.products.length) return;
      CATALOG = data; PRODUCTS = data.products.slice(); BY_ID = {}; PRODUCTS.forEach(indexProduct); searchWords.v = null;
      if (current === 'home') renderHome(); else if (current === 'catalog') updateCatalog();
    }).catch(function () { /* без сети, оставляем как есть */ });
  }
  function silentRefresh() {
    // не дублируем запрос: если профиль обновлялся меньше 20 секунд назад, сервер не дёргаем
    if (silentBusy || !API.enabled || API.mode !== 'live' || !API.getSession() || document.hidden || API.busy() || Date.now() - lastMeAt < 20000) return;
    silentBusy = true; lastMeAt = Date.now();
    API.call('me').then(function (r) {
      silentBusy = false;
      if (!r.ok) { if (r.error === 'auth') { API.setSession(''); setUser(null); refreshView(); } return; }
      var key = JSON.stringify(r.user);
      if (key === lastMe) return;
      lastMe = key; showNews(r.user);
      var typing = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
      if (typing || $('#modal-root .modal')) { acct.user = r.user; updateAcctUI(); return; }
      acct.user = r.user; updateAcctUI();
      if (current === 'roulette') updateRoulBalance(); else refreshView(); // посылку не перерисовываем, вдруг крутится
    }, function () { silentBusy = false; });
  }
  function updateAcctUI() {
    $$('[data-needs-api]').forEach(function (el) { el.hidden = !API.enabled; });
    var chip = $('#acct-chip'), tab = $('#tab-acct');
    if (!API.enabled) {
      chip.hidden = true;
      tab.href = '#orders'; tab.setAttribute('data-route', 'orders'); tab.innerHTML = '<span class="ic">' + icon('receipt') + '</span><span>Заказы</span>';
      return;
    }
    chip.hidden = false;
    var u = acct.user;
    if (u) {
      // в шапке только баланс ониксов (без фото и рамки), он обновляется вместе с данными профиля
      chip.className = 'acct-chip bal-only';
      chip.innerHTML = '<span class="tok">' + tk() + num(u.balance) + '</span>';
      chip.setAttribute('aria-label', 'Кабинет, ' + u.balance + ' ' + tokWord(u.balance));
      tab.innerHTML = '<span class="ic">' + ava(u) + '</span><span>Кабинет</span>';
    } else {
      chip.className = 'acct-chip guest';
      chip.innerHTML = icon('user') + '<span>Войти</span>';
      chip.removeAttribute('aria-label');
      tab.innerHTML = '<span class="ic">' + icon('user') + '</span><span>Кабинет</span>';
    }
  }
  function requireAuth(back) { returnTo = back || current; go('account'); toast('Войдите или создайте аккаунт, за регистрацию ' + RULES.reward.register + ' ониксов'); }
  // события для заданий копим и отправляем пачкой раз в несколько секунд (каждое: один раз в день)
  var evQ = [], evSent = {}, evTimer = null, newsSeen = {};
  function track(ev, id) {
    if (!acct.user || !API.enabled) return;
    var k = ev + ':' + (id || '') + ':' + CORE.dayKey(Date.now());
    if (evSent[k]) return; evSent[k] = 1;
    evQ.push({ ev: ev, id: id ? String(id) : '' });
    clearTimeout(evTimer); evTimer = setTimeout(flushTrack, 5000);
  }
  function flushTrack() {
    clearTimeout(evTimer);
    if (!evQ.length || !acct.user) return Promise.resolve();
    var batch = evQ.splice(0, 40);
    return API.call('track', { events: batch }).then(function (r) { if (r && r.ok) setUserLite(r.user); });
  }
  function showNews(u) {
    var list = (u && u.taskNews || []).filter(function (n) { var k = n.k + '@' + n.at; if (newsSeen[k]) return false; newsSeen[k] = 1; return true; });
    if (!list.length) return;
    API.call('ackNews');
    list.slice(0, 3).forEach(function (n, i) {
      setTimeout(function () { reward('Задание «' + n.title + '» выполнено: +' + n.tk + ' ' + tokWord(n.tk) + ' и +' + n.xp + ' XP'); if (n.per === 'm') confetti(80); }, i * 900);
    });
    if (list.length > 3) setTimeout(function () { reward('Ещё выполнено заданий: ' + (list.length - 3) + ', награды уже начислены'); }, 3 * 900);
  }
  // тихое обновление пользователя после событий: без перерисовки корзины и ввода
  function setUserLite(u) { acct.user = u; updateAcctUI(); if (current === 'account') renderAccount(); showNews(u); }
  // ------------------------------------------------------------ подарок на день рождения
  /* Сцена: закрытая коробка → крышка улетает, изнутри свет → «камера» заглядывает внутрь → награды поднимаются карточками.
     Награды выдаёт сервер (bdayGift) в момент открытия; повторно не выдаются: при обновлении страницы поздравление не появится. */
  var bdayBusy = false;
  function bdayGift() {
    var u = acct.user; if (bdayBusy || !u || !u.bdayToday || $('#gb-ov')) return;
    bdayBusy = true;
    var name = esc(String(u.name || '').trim().split(/\s+/)[0] || '');
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function faces(pre, list) { return list.map(function (f) { return '<i class="' + pre + ' ' + pre + '-' + f + '"></i>'; }).join(''); }
    var dust = ''; for (var i = 0; i < 14; i++) dust += '<i style="left:' + (5 + Math.random() * 90) + '%;top:' + (8 + Math.random() * 80) + '%;animation-delay:-' + (Math.random() * 6).toFixed(1) + 's;animation-duration:' + (5 + Math.random() * 5).toFixed(1) + 's"></i>';
    var spark = ''; for (var j = 0; j < 16; j++) spark += '<i style="--a:' + (j * 22.5 + Math.random() * 10) + 'deg;--d:' + (90 + Math.random() * 90) + 'px;animation-delay:' + (Math.random() * .25).toFixed(2) + 's"></i>';
    var ov = document.createElement('div'); ov.id = 'gb-ov'; ov.className = 'gb-ov' + (reduce ? ' gb-rm' : '');
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Подарок на день рождения');
    ov.innerHTML = '<div class="gb-bg"><i class="gb-spot"></i><div class="gb-dust">' + dust + '</div></div>' +
      '<button class="gb-x" type="button" aria-label="Закрыть">' + icon('x') + '</button>' +
      '<div class="gb-head" id="gb-head"><span class="gb-eyebrow">Onion Shop</span><h2>С днём рождения' + (name ? ', ' + name : '') + '!</h2><p>Сегодня мы приготовили для тебя особенный подарок</p></div>' +
      '<div class="gb-scene" id="gb-scene"><div class="gb-cam" id="gb-cam"><div class="gb-float"><div class="gb-box" id="gb-box">' +
        '<div class="gb-body">' + faces('gb-f', ['front', 'back', 'left', 'right', 'bottom']) +
          '<i class="gb-in gb-in-back"></i><i class="gb-in gb-in-left"></i><i class="gb-in gb-in-right"></i><i class="gb-in gb-in-front"></i>' +
          '<div class="gb-floor"><i class="gb-tissue t1"></i><i class="gb-tissue t2"></i><i class="gb-tissue t3"></i>' +
            '<span class="gb-item it1">' + tk('gb-ic') + '</span><span class="gb-item it2">' + rlUse('rl-xp', 40) + '</span><span class="gb-item it3">' + rlUse('rl-ticket', 40) + '</span></div>' +
          '<i class="gb-glow"></i>' +
          '<span class="gb-seal"><img src="' + LOGO + '" alt="" width="64" height="64"></span>' +
        '</div>' +
        '<div class="gb-lid" id="gb-lid">' + faces('gb-l', ['top', 'front', 'back', 'left', 'right']) + '</div>' +
        '<div class="gb-bow" id="gb-bow"><i class="bw-l"></i><i class="bw-r"></i><i class="bw-tl"></i><i class="bw-tr"></i><i class="bw-k"></i></div>' +
      '</div></div></div><i class="gb-shadow"></i><div class="gb-spark" id="gb-spark">' + spark + '</div></div>' +
      '<div class="gb-cta" id="gb-cta"><button class="gb-open" type="button" id="gb-open">Открыть подарок</button><small>или нажмите на коробку</small></div>' +
      '<div class="gb-res" id="gb-res" hidden></div>';
    document.body.appendChild(ov); document.documentElement.classList.add('gb-lock');
    requestAnimationFrame(function () { ov.classList.add('in'); });
    var res = null, failed = null, opened = false, timers = [];
    function later(fn, ms) { timers.push(setTimeout(fn, reduce ? Math.min(ms, 200) : ms)); }
    function close() { timers.forEach(clearTimeout); ov.classList.remove('in'); setTimeout(function () { ov.remove(); }, 300); document.documentElement.classList.remove('gb-lock'); bdayBusy = false; document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape' && (!opened || res || failed)) close(); }
    document.addEventListener('keydown', onKey);
    $('.gb-x', ov).addEventListener('click', function () { if (!opened || res || failed) close(); });
    function until(ms) { var d = new Date(+ms + 3 * 3600000); return String(d.getUTCDate()).padStart(2, '0') + '.' + String(d.getUTCMonth() + 1).padStart(2, '0'); }
    function showRes() {
      var box = $('#gb-res', ov);
      if (failed) {
        box.innerHTML = '<div class="gb-card gb-err"><b>Не получилось открыть подарок</b><p>' + esc(failed) + '</p><button class="gb-open" type="button" id="gb-done">Закрыть</button></div>';
      } else {
        var g = {}; (res.gifts || []).forEach(function (x) { g[x.k] = x; });
        box.innerHTML = '<div class="gb-res-h"><span class="gb-eyebrow">Подарок получен</span><h2>Всё уже в кабинете</h2></div><div class="gb-cards">' +
          (g.tok ? '<div class="gb-card c1"><span class="gb-ci">' + tk('gb-ic') + '</span><span class="gb-ct"><small>Ониксы</small><b>+' + num(g.tok.n) + '</b><em>≈ ' + num(g.tok.rub) + ' ₽ скидки на заказы</em></span></div>' : '') +
          (g.xp ? '<div class="gb-card c2"><span class="gb-ci">' + rlUse('rl-xp', 46) + '</span><span class="gb-ct"><small>Опыт</small><b>+' + num(g.xp.n) + ' XP</b><em>Уровень «' + esc(res.user.level.name) + '» до конца месяца</em></span></div>' : '') +
          (g.promo ? '<div class="gb-card c3"><span class="gb-ci">' + rlUse('rl-ticket', 46) + '</span><span class="gb-ct"><small>Промокод −' + String(g.promo.pct).replace('.', ',') + '%</small><b class="gb-code">' + esc(g.promo.code) + '</b><em>Один раз, до ' + until(g.promo.until) + ', можно вместе с ониксами</em></span><button class="gb-copy" type="button" data-copy="' + esc(g.promo.code) + '" aria-label="Скопировать промокод">' + icon('copy') + '</button></div>' : '') +
          '</div><button class="gb-open" type="button" id="gb-done">Забрать подарок</button><a class="gb-link" href="#account" id="gb-acc">Открыть кабинет</a>';
        var cp = $('.gb-copy', box); if (cp) cp.addEventListener('click', function () { copyText(cp.getAttribute('data-copy'), 'Промокод скопирован'); });
        var ac = $('#gb-acc', box); if (ac) ac.addEventListener('click', function () { close(); });
      }
      box.hidden = false; ov.classList.add('done');
      $('#gb-done', box).addEventListener('click', close);
      if (!failed && !reduce) confetti(120);
    }
    function open() {
      if (opened) return; opened = true;
      ov.classList.add('opening');
      API.call('bdayGift').then(function (r) {
        if (!r.ok) { failed = r.error || 'Попробуйте ещё раз позже'; return; }
        res = r; setUser(r.user);
      }).catch(function () { failed = 'Нет связи с сервером. Подарок не пропадёт: откройте его позже сегодня'; });
      later(function () { ov.classList.add('untie'); }, 550);
      later(function () { ov.classList.add('lift'); }, 950);
      later(function () { ov.classList.add('dive'); }, 1900);
      var t0 = Date.now();
      later(function wait() {
        if (res || failed) { ov.classList.add('rise'); later(showRes, 420); return; }
        if (Date.now() - t0 > 15000) { failed = 'Сервер долго не отвечает. Подарок не пропадёт: откройте его позже сегодня'; }
        timers.push(setTimeout(wait, 200));
      }, 3100);
    }
    $('#gb-open', ov).addEventListener('click', open);
    $('#gb-box', ov).addEventListener('click', open);
  }
  function doCheckin(btn) {
    if (!acct.user) return requireAuth('account');
    if (btn && btn.disabled !== undefined) btn.disabled = true;
    API.call('checkin').then(function (r) {
      if (!r.ok) { toast(r.error, null, 'warn'); if (btn) btn.disabled = false; return; }
      setUser(r.user);
      reward('За вход: +' + r.got + ' ' + tokWord(r.got) + (r.xp ? ' и +' + r.xp + ' XP' : '') + (r.extra.length ? ', включая ' + r.extra.join(', ') : ''));
      if (r.extra.length) confetti(90);
    });
  }

  // ------------------------------------------------------------ карточка товара
  function badge(p) { return p.status === 'preorder' ? '<span class="badge badge-pre">Предзаказ</span>' : p.status === 'sold' ? '<span class="badge badge-sold">Продано</span>' : p.status === 'out' ? '<span class="badge badge-out">Нет в наличии</span>' : '<span class="badge badge-stock">В наличии</span>'; }
  function inStockTab(p) { return p.status === 'stock' || p.status === 'out' || p.status === 'sold'; }
  function dscChip(p) { var d = discount(p); return p.oldPrice && d >= 1 ? '<span class="dsc">−' + d + '%</span>' : ''; }
  function discount(p) { return p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0; }
  // листание фото прямо в карточке (как на WB): до 5 снимков, точки под фото
  function phTrack(p) {
    var ph = p.photos.slice(0, 5);
    return '<div class="ph-t">' + ph.map(function (x, k) { return '<img' + (k ? '' : ' class="a"') + ' src="' + thumb(x.id) + '" alt="" loading="' + (k ? 'lazy' : 'lazy') + '" decoding="async" draggable="false">'; }).join('') + '</div>';
  }
  /* ---------- скорость: фото грузятся заранее, до того как человек их увидит ----------
     1) карточки за ~2 экрана до появления сразу качают первые фото (lazy в Safari срабатывает слишком поздно);
     2) карточка, на которой задержался взгляд, заранее качает большое фото для страницы товара;
     3) при касании карточки большие фото товара начинают грузиться ещё до перехода. */
  var warm = (function () {
    var got = {}, near = null, look = null, timers = new WeakMap(), queued = 0;
    function pre(url) { if (!url || got[url]) return; got[url] = 1; var im = new Image(); im.decoding = 'async'; im.src = url; }
    function preProduct(id, n) { var p = BY_ID[id]; if (!p) return; p.photos.slice(0, n || 1).forEach(function (ph) { pre(full(ph.id)); }); }
    if ('IntersectionObserver' in window) {
      near = new IntersectionObserver(function (en) {
        en.forEach(function (e) {
          if (!e.isIntersecting) return; near.unobserve(e.target);
          $$('img[loading="lazy"]', e.target).forEach(function (im, k) { if (k < 2) im.loading = 'eager'; });
        });
      }, { rootMargin: '1600px 0px 1600px 0px' });
      look = new IntersectionObserver(function (en) {
        en.forEach(function (e) {
          var c = e.target;
          if (e.isIntersecting) timers.set(c, setTimeout(function () { look.unobserve(c); preProduct(c.getAttribute('data-pid'), 1); }, 450));
          else clearTimeout(timers.get(c));
        });
      }, { threshold: 0.6 });
    }
    function scan() {
      queued = 0; if (!near) return;
      $$('.pcard:not([data-w])').forEach(function (c) { c.setAttribute('data-w', '1'); near.observe(c); look.observe(c); });
    }
    if (window.MutationObserver) new MutationObserver(function () { if (!queued) { queued = 1; requestAnimationFrame(scan); } }).observe(document.getElementById('main') || document.body, { childList: true, subtree: true });
    function onTouch(e) {
      var a = e.target.closest && e.target.closest('[data-pid],a[href^="#p-"]'); if (!a) return;
      var id = a.getAttribute('data-pid') || String(a.getAttribute('href') || '').replace(/^#p-/, '');
      preProduct(id, 2);
    }
    document.addEventListener('pointerdown', onTouch, { passive: true, capture: true });
    document.addEventListener('mouseover', function (e) { if (e.target.closest && e.target.closest('.pcard')) onTouch(e); }, { passive: true });
    return { product: preProduct };
  })();
  function phDots(p) {
    var n = Math.min(5, p.photos.length); if (n < 2) return '';
    var h = ''; for (var k = 0; k < n; k++) h += '<i' + (k ? '' : ' class="on"') + '></i>';
    return '<div class="ph-d" aria-hidden="true">' + h + '</div>';
  }
  (function () {
    function sync(t) {
      var ph = t.parentNode, d = ph && ph.querySelector('.ph-d'); if (!d) return;
      var k = Math.round(t.scrollLeft / Math.max(1, t.clientWidth)), dots = d.children;
      for (var j = 0; j < dots.length; j++) dots[j].classList.toggle('on', j === k);
    }
    document.addEventListener('scroll', function (e) { var t = e.target; if (t && t.classList && t.classList.contains('ph-t')) sync(t); }, true);
    if (window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches) {
      document.addEventListener('mousemove', function (e) {
        var ph = e.target.closest && e.target.closest('.pcard .ph'); if (!ph) return;
        var t = ph.firstElementChild, n = t.children.length; if (n < 2) return;
        var r = ph.getBoundingClientRect(), k = Math.min(n - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * n)));
        var x = k * t.clientWidth; if (Math.abs(t.scrollLeft - x) > 2) t.scrollLeft = x;
      }, { passive: true });
    }
  })();
  function card(p, i) {
    var a = p.photos[0], d = discount(p), id = esc(p.id);
    var sw = p.colors.length > 1 ? '<div class="sw-row">' + p.colors.slice(0, 5).map(function (c) { return '<i class="sw" style="' + swatch(c) + '" title="' + esc(c) + '"></i>'; }).join('') + (p.colors.length > 5 ? '<small>+' + (p.colors.length - 5) + '</small>' : '') + '</div>' : '';
    return '<article class="pcard" data-pid="' + id + '" style="--i:' + (i || 0) + '">' +
      '<a class="ph" href="#p-' + id + '" tabindex="-1" aria-hidden="true">' + phTrack(p) +
      '<div class="tags">' + badge(p) + '</div>' + phDots(p) + '</a>' +
      '<button class="fav" type="button" data-fav="' + id + '" aria-pressed="' + isFav(p.id) + '" aria-label="Избранное: ' + esc(p.title) + '">' + icon('heart') + '</button>' +
      '<a class="body" href="#p-' + id + '"><span class="brand-l">' + esc(p.brand || p.categoryLabel) + '</span><span class="t">' + esc(p.title) + '</span>' + sw +
      '<div class="prices"><span class="price">' + rub(p.price) + '</span>' + (p.oldPrice ? '<span class="old">' + rub(p.oldPrice) + '</span>' + dscChip(p) : '') + '</div></a>' +
      (p.status === 'sold' ? '' : '<button class="qcart" type="button" data-quick="' + id + '" aria-label="В корзину: ' + esc(p.title) + '">' + icon('bag') + '</button>') + '</article>';
  }
  function grid(list, cls) { return '<div class="grid' + (cls ? ' ' + cls : '') + '">' + list.map(card).join('') + '</div>'; }
  function countBy(list, fn) { var m = {}; list.forEach(function (p) { var k = fn(p); m[k] = (m[k] || 0) + 1; }); return m; }
  // картинка категории: рисованная иконка (assets/cat/<ключ>.svg, одинаковая в обеих темах), одна и та же на главной, в каталоге и в меню
  var CAT_V = '13'; // меняется, когда перерисовываются иконки: телефон сразу берёт новые, а не старые из кеша
  var CAT_ART = { other: 'stock' };
  function catSrc(key) { return 'assets/cat/' + (CAT_ART[key] || key) + '.svg?v=' + CAT_V; }
  function catImg(key, art) {
    art = CAT_ART[art || key] || art || key;
    return '<img src="assets/cat/' + art + '.svg?v=' + CAT_V + '" alt="" loading="lazy">';
  }
  function categories(list) {
    var c = countBy(list, function (p) { return p.category; });
    return CAT_ORDER.filter(function (k) { return k !== 'other' || c.other; }).map(function (k) { return { key: k, label: CAT_LABELS[k], n: c[k] || 0 }; });
  }

  function contactsCard() {
    var s = openState();
    return '<div class="card icard"><h3><span class="ic">' + icon('pin') + '</span>Магазин и связь</h3>' +
      '<span class="open-state ' + (s.open ? 'on' : 'off') + '" data-open-state>' + esc(s.text) + '</span>' +
      '<div class="hours"><div data-today-row="0"><span>Пн-Пт</span><span class="num">08:30-21:00</span></div><div data-today-row="1"><span>Сб-Вс</span><span class="num">10:00-20:00</span></div></div>' +
      '<div class="contacts">' +
      '<a class="contact" href="' + SHOP.managerUrl + '" target="_blank" rel="noopener"><span class="l">' + icon('send') + '<span><small>Менеджер в Telegram</small><b>@' + SHOP.manager + '</b></span></span>' + icon('arrow-up-right') + '</a>' +
      '<div class="contact"><span class="l">' + icon('phone') + '<span><small>Телефон, WhatsApp</small><b class="num">' + SHOP.phone + '</b></span></span><button class="btn btn-soft btn-sm" type="button" data-copy="' + esc(SHOP.phone) + '" aria-label="Скопировать номер">' + icon('copy') + '</button></div>' +
      '<a class="contact" href="' + SHOP.mapUrl + '" target="_blank" rel="noopener"><span class="l">' + icon('pin') + '<span><small>Адрес</small><b>' + esc(SHOP.address) + '</b></span></span>' + icon('arrow-up-right') + '</a>' +
      '</div></div>';
  }
  function socialCard() {
    return '<div class="card icard"><h3><span class="ic">' + icon('megaphone') + '</span>Мы в соцсетях</h3><div class="contacts">' +
      '<a class="contact" href="' + SHOP.channelUrl + '" target="_blank" rel="noopener"><span class="l">' + icon('megaphone') + '<span><small>Канал магазина</small><b>@ONION_SHOP_OFFICIAL</b></span></span>' + icon('arrow-up-right') + '</a>' +
      '<a class="contact" href="' + SHOP.reviewsUrl + '" target="_blank" rel="noopener"><span class="l">' + icon('star') + '<span><small>Отзывы и отправки</small><b>@ONION_SHOP_FEEDBACK</b></span></span>' + icon('arrow-up-right') + '</a>' +
      '<a class="contact" href="' + SHOP.tiktokUrl + '" target="_blank" rel="noopener"><span class="l">' + icon('play') + '<span><small>TikTok</small><b>@onion_shop</b></span></span>' + icon('arrow-up-right') + '</a></div></div>';
  }
  function tokensStrip() {
    if (!API.enabled) return '';
    var u = acct.user;
    if (!u) return '<div class="strip" id="tok-strip"><span class="ic">' + tk() + '</span><div><h3>Ониксы ONION SHOP</h3><p class="small">+' + RULES.reward.register + ' за регистрацию, задания каждый день, посылка и бонус за друга. Ониксами и промокодом можно оплатить до 12% заказа.</p></div><div class="acts"><a class="btn btn-sm" href="#account">' + icon('gift') + 'Забрать ' + RULES.reward.register + '</a></div></div>';
    var L = u.level, p = L.next ? Math.min(100, Math.round((u.xp - L.min) / (L.next.min - L.min) * 100)) : 100;
    return '<div class="strip" id="tok-strip"><span class="ic">' + lvlImg(L.key, 44) + '</span><div><h3>' + num(u.balance) + ' ' + tokWord(u.balance) + '<span class="strip-sub">' + esc(L.name) + ', ' + num(u.xp) + ' XP</span></h3>' +
      '<div class="bar"><i data-w="' + p + '%"></i></div><p class="small" style="margin-top:6px">' + (L.next ? 'Ещё ' + num(L.next.left) + ' XP до «' + esc(L.next.name) + '»' : (L.fixed ? 'Уровень закреплён менеджером' : 'Максимальный уровень месяца')) + '</p></div>' +
      '<div class="acts"><a class="btn btn-sm" href="#roulette">' + icon('sparkles') + 'Игра</a><a class="btn btn-ghost btn-sm" href="#account">Кабинет</a></div></div>';
  }
  function growBars(root) { requestAnimationFrame(function () { $$('[data-w]', root).forEach(function (b) { b.style.width = b.getAttribute('data-w'); }); }); }

  // ------------------------------------------------------------ главная
  var homeTimers = [];
  function stopHomeTimers() { homeTimers.forEach(clearInterval); homeTimers = []; }
  // три компактных баннера на главной (вместо большой карусели): подборка магазина, выгодные предложения, новинки из Китая
  /* баннер на главной: сверху метка, название и кнопка «Смотреть» (ведёт в раздел), снизу три фото веером: каждое открывает свой товар */
  function banner3(tag, title, sub, href, picks, cls) {
    if (!picks.length) return '';
    return '<div class="bc ' + cls + '"><a class="bc-t" href="' + href + '"><small>' + esc(tag) + '</small><b>' + esc(title) + '</b><i>' + esc(sub) + '</i><span class="bc-go">Смотреть' + icon('arrow-right') + '</span></a>' +
      '<span class="bc-ph">' + picks.slice(0, 3).map(function (p) { return '<a href="#p-' + esc(p.id) + '" aria-label="Открыть товар"><img src="' + thumb(p.photos[0].id) + '" alt="" loading="lazy" decoding="async"></a>'; }).join('') + '</span></div>';
  }  var DEFAULT_PICKS = ['521', '371', '321', '532'];   // выбор магазина по умолчанию (можно отметить в редакторе)
  function shopPicks() {
    var f = PRODUCTS.filter(function (p) { return p.rec && p.status !== 'sold'; });
    if (f.length) return f;
    return DEFAULT_PICKS.map(function (id) { return BY_ID[id]; }).filter(function (p) { return p && p.status !== 'sold'; });
  }
  // яркие, цветные фото для баннеров на главной: первыми берутся самые заметные товары, остальное добирается из обычных подборок
  // элемент списка: «товар» или «товар:номер фото» (фото берётся не обязательно первое)
  function vivid(ids, rest) {
    var out = [];
    ids.forEach(function (key) {
      var parts = String(key).split(':'), p = BY_ID[parts[0]];
      if (!p || p.status === 'sold' || p.status === 'out' || !p.photos || !p.photos.length) return;
      var ph = p.photos.filter(function (x) { return String(x.id) === parts[1]; })[0] || p.photos[0];
      out.push({ id: p.id, photos: [ph] });
    });
    (rest || []).forEach(function (p) { if (out.length < 3) out.push(p); });
    return out;
  }
  function dateRange(d1, d2) {
    var a = msk(Date.now() + d1 * 864e5), b = msk(Date.now() + d2 * 864e5);
    return a.mo === b.mo ? a.d + '-' + b.d + ' ' + MONTHS[b.mo - 1] : a.d + ' ' + MONTHS[a.mo - 1] + ' - ' + b.d + ' ' + MONTHS[b.mo - 1];
  }
  function etaBlock(p) {
    return etaBase(p);
  }
  function etaBase(p) {
    if (p.status === 'sold') return '';
    if (p.status === 'preorder') return '<div class="eta">' + icon('truck') + '<div><b>Ориентировочно получите: ' + dateRange(24, 47) + '</b><small>Если оплатить сегодня. Выкуп до 12 часов, проверка на складе и фотоотчёт, стоимость доставки из Китая уже включена в стоимость.</small></div></div>';
    if (p.status === 'out') return '<div class="oos"><div class="oos-h"><div><b>Сейчас нет в наличии</b><small>Менеджер уточнит срок поступления' + (API.enabled ? ' и напишет вам, как только товар появится.' : '. Напишите ему: подскажет, когда ждать.') + '</small></div></div>' + (API.enabled ? '<button class="oos-btn" type="button" id="wait-btn"></button>' : '') + '</div>';
    return '<div class="eta">' + icon('truck') + '<div><b>Уже в Москве</b><small>Самовывоз, курьер или Авито Доставка, способ выберете при оформлении.</small></div></div>';
  }
  // плашка-уведомление на главной (как на WB). Текст считается сам; data/promo.json позволяет задать свой
  var PROMO = null;
  function promoHtml() {
    var P = PROMO || {};
    if (P.off) return '';
    var pre = PRODUCTS.filter(function (p) { return p.status === 'preorder'; });
    var mx = 0; pre.forEach(function (p) { mx = Math.max(mx, discount(p)); });
    var title = P.text || '';
    if (!title) return '';
    var until = ''; if (P.until && /^\d{4}-\d{2}-\d{2}/.test(P.until)) {
      var ms = Date.parse(P.until + 'T23:59:59+03:00'); if (ms < Date.now()) return '';
      until = ', до ' + P.until.slice(8, 10) + '.' + P.until.slice(5, 7) + '.';
    }
    return '<a class="promo-strip" href="' + esc(P.link || '#preorder') + '"><span class="pi">' + icon('megaphone') + '</span><span class="pt"><b>' + esc(title) + esc(until) + '</b><small>' + esc(P.sub || 'Самое время оформить заказ') + '</small></span><span class="pa">' + icon('arrow-right') + '</span></a>';
  }
  function loadPromo() {
    try {
      fetch('data/promo.json?v=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (!j) return; PROMO = j; var el = $('#promo-slot'); if (el) el.innerHTML = promoHtml();
      }).catch(function () {});
    } catch (e) {}
  }
  function renderHome() {
    var cats = categories(PRODUCTS).slice(0, 10);
    var rec = recent.map(function (id) { return BY_ID[id]; }).filter(Boolean);
    var stockL = PRODUCTS.filter(function (p) { return p.status === 'stock'; });
    var hot = stockL.slice().sort(function (x, y) { return discount(y) - discount(x); }).filter(function (p) { return discount(p) >= 3; }).slice(0, 5);
    stockL.forEach(function (p) { if (hot.length < 5 && hot.indexOf(p) < 0) hot.push(p); });
    var preL = PRODUCTS.filter(function (p) { return p.status === 'preorder'; }).slice(0, 5);
    var catTile = function (href, label, art, key) {
      return '<a class="ct" href="' + href + '"' + (key ? ' data-cat="' + key + '"' : '') + '><span class="ct-i">' + catImg(key, art) + '</span><span class="ct-l">' + esc(label) + '</span></a>';
    };
    var tiles = catTile('#stock', 'В наличии', 'stock') + catTile('#preorder', 'Из Китая', 'china');
    categories(PRODUCTS).forEach(function (c) { if (c.key !== 'other') tiles += catTile('#catalog', c.label, c.key, c.key); });
    var picks = shopPicks();
    var slides = [];
    picks.forEach(function (p) { slides.push({ p: p, tag: 'Выбор магазина' }); });
    hot.slice(0, 3).forEach(function (p) { if (picks.indexOf(p) < 0) slides.push({ p: p, tag: 'Выгодное предложение' }); });
    preL.slice(0, 3).forEach(function (p) { if (picks.indexOf(p) < 0) slides.push({ p: p, tag: 'Из Китая' }); });
    var fresh = PRODUCTS.slice(0, 12);
    var seenB = {}, brands = [];
    PRODUCTS.forEach(function (p) { var b = (p.brand || '').trim(), k = norm(b); if (b && !seenB[k]) { seenB[k] = 1; brands.push(b); } });
    brands = brands.slice(0, 14);
    var v = $('#v-home');
    var favList = favs.map(function (id) { return BY_ID[id]; }).filter(Boolean); // только товары, которые есть в каталоге: пустого «Избранного» не бывает
    v.innerHTML =
      '<div class="cts">' + tiles + '</div>' +
      '<div id="promo-slot">' + promoHtml() + '</div>' +
      '<div class="bcs">' + banner3('Подборка', 'Выбор магазина', 'Вещи, которые мы советуем', '#catalog', vivid(['321', '521', '371'], picks), 'bc-1') + banner3('В наличии', 'Трендовые товары', 'То, что берут прямо сейчас', '#stock', vivid(['693', '704:705', '682'], stockL), 'bc-2') + banner3('Выгодно', 'Лучшие предложения', hot.length && discount(hot[0]) >= 3 ? 'Скидки до −' + discount(hot[0]) + '%' : 'Уже в Москве', '#stock', vivid(['460', '440', '414'], hot), 'bc-3') + '</div>' +
      (favList.length ? '<div class="sec"><div class="sec-head"><h2>Избранное</h2></div><div class="hscroll">' + favList.slice(0, 10).map(card).join('') + '</div></div>' : '') +
      (rec.length ? '<div class="sec"><div class="sec-head"><h2>Вы смотрели</h2></div><div class="hscroll">' + rec.map(card).join('') + '</div></div>' : '') +
      '<div class="sec"><div class="sec-head"><h2>Новинки</h2><a class="more-btn" href="#catalog">Весь каталог<span class="bk-i">' + icon('arrow-right') + '</span></a></div>' + grid(fresh, 'home-grid') + '</div>' +
      '<div class="sec"><a class="faqc" href="#info"><span class="faqc-ic">' + icon('info') + '</span><span class="faqc-t"><b>Частые вопросы</b><small>Заказ, сроки, доставка, оплата</small></span><span class="faqc-go">' + icon('arrow-right') + '</span></a></div>';
    $$('.ct[data-cat]', v).forEach(function (a) { a.addEventListener('click', function () { filter = newFilter(); filter.cat = a.getAttribute('data-cat'); }); });
    stopHomeTimers(); loadPromo();
  }

  // быстрое добавление из карточки: размер/цвет: в окне выбора
  function quickAdd(id) {
    var p = BY_ID[id]; if (!p) return;
    if (!orderable(p)) { offerFav(p); return; }
    var sel = { size: p.sizes.length === 1 ? p.sizes[0] : null, color: p.colors.length === 1 ? p.colors[0] : null };
    function put() {
      if (addToCart({ id: p.id, size: sel.size, color: sel.color, photo: (sel.color && p.colorPhoto && p.colorPhoto[sel.color]) || null, qty: 1, note: '' }) === false) return;
      toast('В корзине: ' + p.title, { label: 'Корзина', run: function () { go('cart'); } });
    }
    if (p.sizes.length <= 1 && p.colors.length <= 1) { put(); return; }
    var md = openModal(modalHead(p.title) +
      (p.sizes.length > 1 ? '<div class="opt"><div class="opt-head"><b>Размер</b></div><div class="choices" id="qa-sizes">' + p.sizes.map(function (x) { return '<button class="choice" type="button" data-size="' + esc(x) + '" aria-pressed="false">' + esc(x) + '</button>'; }).join('') + '</div></div>' : '') +
      (p.colors.length > 1 ? '<div class="opt"><div class="opt-head"><b>Цвет</b></div><div class="choices" id="qa-colors">' + p.colors.map(function (c) { return '<button class="choice color" type="button" data-color="' + esc(c) + '" aria-pressed="false"><i class="sw" style="' + swatch(c) + '"></i>' + esc(cap(c)) + '</button>'; }).join('') + '</div></div>' : '') +
      '<span class="msg err-msg" id="qa-msg" hidden></span><button class="btn btn-block" type="button" id="qa-go">' + icon('bag') + '<span class="b-l">В корзину</span><span class="b-sum">' + rub(p.price) + '</span></button>', { cls: 'sm' });
    function pick(sel1, attr, key) { $$(sel1 + ' [' + attr + ']', md).forEach(function (b) { b.addEventListener('click', function () { sel[key] = b.getAttribute(attr); $$(sel1 + ' [' + attr + ']', md).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); $('#qa-msg', md).hidden = true; }); }); }
    pick('#qa-sizes', 'data-size', 'size'); pick('#qa-colors', 'data-color', 'color');
    $('#qa-go', md).addEventListener('click', function () {
      if (p.sizes.length > 1 && !sel.size) { var m = $('#qa-msg', md); m.textContent = 'Выберите размер'; m.hidden = false; return; }
      if (p.colors.length > 1 && !sel.color) { var m2 = $('#qa-msg', md); m2.textContent = 'Выберите цвет'; m2.hidden = false; return; }
      closeModal(); put();
    });
  }

  // ------------------------------------------------------------ каталог
  function newFilter() { return { tab: 'all', cat: 'all', brand: 'all', q: '', sort: 'new', pmin: '', pmax: '', sale: false }; }
  var filter = newFilter();
  // быстрые варианты цены: [от, до, подпись]; можно ввести свою сумму в поля «От» и «До»
  var PRICE = [[0, 1000, 'До 1 000'], [1000, 3000, '1-3 тыс.'], [3000, 5000, '3-5 тыс.'], [5000, 10000, '5-10 тыс.'], [10000, '', 'От 10 000']];
  function matches(p, f, skip) {
    if (skip !== 'tab' && f.tab !== 'all' && (f.tab === 'stock' ? !inStockTab(p) : p.status !== f.tab)) return false;
    if (skip !== 'cat' && f.cat !== 'all' && p.category !== f.cat) return false;
    if (f.brand !== 'all' && norm(p.brand) !== f.brand) return false;
    if (f.pmin !== '' && p.price < +f.pmin) return false;
    if (f.pmax !== '' && p.price > +f.pmax) return false;
    if (f.sale && !p.oldPrice) return false;
    if (f.q && !qMatch(p, f.q, f._fz || 0)) return false;
    return true;
  }
  // поиск: точный → с опечатками → с исправлением раскладки (куртка / regnrf)
  var LAT = "qwertyuiop[]asdfghjkl;'zxcvbnm,.", CYR = 'йцукенгшщзхъфывапролджэячсмитьбю';
  function swapLayout(t) { return t.replace(/[a-z\[\];',.]/g, function (c) { return CYR.charAt(LAT.indexOf(c)) || c; }); }
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i]; var best = i;
      for (j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1)); if (cur[j] < best) best = cur[j]; }
      if (best > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }
  function hayOf(p) { if (!p._h) { p._h = norm([p.title, p.subtitle, p.brand, p.categoryLabel, p.colors.join(' '), p.sizes.join(' ')].join(' ')); p._w = p._h.split(/[^a-zа-я0-9]+/).filter(Boolean); } return p; }
  function tokOk(t, p, fuzzy) {
    hayOf(p); if (p._h.indexOf(t) >= 0) return true;
    if (!fuzzy || t.length < 4) return false;
    var m = t.length >= 7 ? 2 : 1;
    return p._w.some(function (w) { return lev(w, t, m) <= m || (w.length > t.length && lev(w.slice(0, t.length), t, m) <= m); });
  }
  // поиск «по смыслу»: слово из запроса подтягивает всю категорию (майка → футболки и поло, пуховик → куртки)
  var SYN = {
    tees: ['майк', 'футбол', 'тишк', 'тенниск', 'топ'], polo: ['поло'], outerwear: ['куртк', 'ветровк', 'парк', 'бомбер', 'пальто', 'жилет'], puffers: ['пуховик', 'дутик'],
    hoodies: ['худи', 'толстовк', 'свитшот', 'зип'], sweaters: ['свитер', 'кофт', 'кардиган', 'джемпер', 'пуловер', 'флис', 'водолазк'], longsleeves: ['лонгслив'],
    shoes: ['кросс', 'кед', 'ботинк', 'туфл', 'обув', 'лофер', 'мокасин', 'сандал', 'сланц', 'сапог', 'башмак'],
    pants: ['штан', 'брюк', 'джоггер', 'леггинс', 'карго'], jeans: ['джинс', 'деним'], shorts: ['шорт'], shirts: ['рубашк', 'сорочк'], suits: ['костюм', 'комплект'], dresses: ['платье', 'платья', 'юбк', 'сарафан'],
    bags: ['сумк', 'рюкзак', 'шопер', 'клатч', 'портфел', 'барсетк'], headwear: ['кепк', 'шапк', 'панам', 'шляп', 'бейсболк', 'бини'],
    jewelry: ['цепь', 'цепочк', 'браслет', 'кольц', 'серьг', 'кулон', 'украшен'], watches: ['часы', 'часов', 'очки', 'очков'],
    perfume: ['духи', 'парфюм', 'одеколон', 'аромат'], underwear: ['носк', 'бель', 'трус', 'боксер'], accessories: ['галстук', 'ремен', 'ремн', 'кошел', 'шарф', 'перчатк', 'платок', 'аксессуар']
  };
  function synCat(w) {
    if (w.length < 3) return '';
    for (var k in SYN) { for (var i = 0; i < SYN[k].length; i++) { var s = SYN[k][i]; if (w.indexOf(s) === 0 || (w.length >= 4 && s.indexOf(w) === 0)) return k; } }
    return '';
  }
  function qMatch(p, q, mode) {
    var t = norm(q); if (mode === 2) t = swapLayout(t);
    return t.split(/\s+/).filter(Boolean).every(function (w) { return tokOk(w, p, mode > 0) || synCat(w) === p.category; });
  }
  function searchWords() {
    if (!searchWords.v) { var c = {}; PRODUCTS.forEach(function (p) { hayOf(p); p._w.forEach(function (w) { if (w.length >= 4 && !/^\d+$/.test(w)) c[w] = (c[w] || 0) + 1; }); }); searchWords.v = c; }
    return searchWords.v;
  }
  function didYouMean(q) {
    var t = norm(q).split(/\s+/).filter(Boolean)[0]; if (!t || t.length < 3) return '';
    var W = searchWords(), best = '', bd = 99;
    Object.keys(W).forEach(function (w) { var m = t.length >= 7 ? 3 : 2, d = lev(w, t, m); if (d < bd || (d === bd && W[w] > (W[best] || 0))) { bd = d; best = w; } });
    return bd <= (t.length >= 7 ? 3 : 2) && best !== t ? best : '';
  }
  function renderCatalog() {
    var v = $('#v-catalog'), brands = {};
    PRODUCTS.forEach(function (p) { if (p.brand) brands[norm(p.brand)] = p.brand; });
    var bkeys = Object.keys(brands).sort(function (a, b) { return a.localeCompare(b, 'ru'); });
    v.innerHTML =
      '<div class="view-head"><div><h1 id="cat-title">Все товары</h1><p class="muted" id="cat-sub" hidden></p></div></div>' +
      '<div class="tabs" role="tablist" aria-label="Наличие" id="cat-tabs"></div>' +
      '<div id="cat-qchip"></div>' +
      '<div class="cats" id="cat-cats" aria-label="Категории"></div>' +
      '<div class="filters">' +
      '<label class="sr" for="cat-brand">Бренд</label><select class="select" id="cat-brand"><option value="all">Все бренды</option>' + bkeys.map(function (k) { return '<option value="' + esc(k) + '"' + (filter.brand === k ? ' selected' : '') + '>' + esc(brands[k]) + '</option>'; }).join('') + '</select>' +
      '<label class="sr" for="cat-sort">Сортировка</label><select class="select" id="cat-sort"><option value="new">Сначала новые</option><option value="cheap">Сначала дешевле</option><option value="exp">Сначала дороже</option><option value="sale">Самые большие скидки</option></select></div>' +
      '<div class="cats cats-price" id="cat-price" aria-label="Цена"></div>' +
      '<div class="result-line"><span id="cat-count"></span><button class="link-btn" type="button" id="cat-reset" hidden>Сбросить фильтры</button></div><div id="cat-grid"></div>';
    $('#cat-sort', v).value = filter.sort;
    $('#cat-brand', v).addEventListener('change', function () { filter.brand = this.value; if (this.value !== 'all') track('brand'); updateCatalog(); });
    $('#cat-sort', v).addEventListener('change', function () { filter.sort = this.value; updateCatalog(); });
    $('#cat-reset', v).addEventListener('click', function () { var t = filter.tab; filter = newFilter(); filter.tab = t; renderCatalog(); });
    updateCatalog();
  }
  function updateCatalog() {
    var f = filter;
    f._fz = 0;
    if (f.q && !PRODUCTS.some(function (p) { return matches(p, f); })) {
      f._fz = 1;
      if (!PRODUCTS.some(function (p) { return matches(p, f); })) { f._fz = 2; if (!PRODUCTS.some(function (p) { return matches(p, f); })) f._fz = 0; }
    }
    var base = PRODUCTS.filter(function (p) { return matches(p, f, 'tab'); });
    var tabs = [['all', 'Все', base.length], ['stock', 'В наличии', base.filter(inStockTab).length], ['preorder', 'Предзаказ', base.filter(function (p) { return p.status === 'preorder'; }).length]];
    var tEl = $('#cat-tabs');
    tEl.innerHTML = tabs.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (f.tab === t[0]) + '" data-tab="' + t[0] + '">' + t[1] + '<span class="n">' + t[2] + '</span></button>'; }).join('');
    $$('button', tEl).forEach(function (b) { b.addEventListener('click', function () { filter.tab = b.getAttribute('data-tab'); silentHash(filter.tab === 'all' ? 'catalog' : filter.tab); updateCatalog(); setNav(location.hash.slice(1)); if (filter.tab === 'preorder') track('pre'); else if (filter.tab === 'stock') track('stock'); }); });
    var forCats = PRODUCTS.filter(function (p) { return matches(p, f, 'cat'); }), cats = categories(forCats);
    var cEl = $('#cat-cats');
    var tile = function (key, label, n, art) { return '<button type="button" class="ctile' + (n ? '' : ' empty') + '" aria-pressed="' + (f.cat === key) + '" data-cat="' + key + '"><span class="ctile-i">' + (art ? catImg(key === 'other' ? '' : key, art) : '<span class="ctile-all">' + icon('grid') + '</span>') + '</span><span class="ctile-l">' + esc(label) + '</span><span class="ctile-n">' + n + '</span></button>'; };
    cEl.className = 'cat-rail';
    cEl.innerHTML = tile('all', 'Все', forCats.length, '') +  cats.map(function (c) { return tile(c.key, c.label, c.n, c.key === 'other' ? 'stock' : c.key); }).join('');
    var qEl = $('#cat-qchip');
    qEl.innerHTML = f.q ? '<div class="qchip">' + icon('search') + '<span>Ищем: <b>' + esc(f.q) + '</b></span><button type="button" id="qchip-x" aria-label="Сбросить поиск">' + icon('x') + '</button></div>' : '';
    var qx = $('#qchip-x'); if (qx) qx.addEventListener('click', function () { filter.q = ''; var hq = $('#hdr-q'); if (hq) hq.value = ''; updateCatalog(); });
    $$('button[data-cat]', cEl).forEach(function (b) { b.addEventListener('click', function () { filter.cat = b.getAttribute('data-cat'); updateCatalog(); }); });
    var pEl = $('#cat-price');
    // блок цены строится один раз (чтобы поля ввода не теряли фокус при каждом нажатии), дальше обновляются только нажатые кнопки
    if (!pEl.querySelector('[data-pr]')) {
      pEl.innerHTML = '<div class="pr-row"><label class="pr-in"><span>От</span><input id="pr-min" type="text" inputmode="numeric" autocomplete="off" placeholder="0"><i>₽</i></label><label class="pr-in"><span>До</span><input id="pr-max" type="text" inputmode="numeric" autocomplete="off" placeholder="любая"><i>₽</i></label></div><div class="pr-chips">' +
        PRICE.map(function (r, i) { return '<button type="button" data-pr="' + i + '">' + r[2] + '</button>'; }).join('') + '<button type="button" data-sale="1">' + icon('percent') + 'Со скидкой</button></div>';
      var applyIn = function () { var a = $('#pr-min').value.replace(/\D/g, ''), b = $('#pr-max').value.replace(/\D/g, ''); filter.pmin = a; filter.pmax = b; if (a || b) track('price'); updateCatalog(); };
      var tmr; ['#pr-min', '#pr-max'].forEach(function (s) { $(s, pEl).addEventListener('input', function () { this.value = this.value.replace(/\D/g, '').slice(0, 7); clearTimeout(tmr); tmr = setTimeout(applyIn, 450); }); });
      $$('[data-pr]', pEl).forEach(function (b) { b.addEventListener('click', function () { var r = PRICE[+b.getAttribute('data-pr')], on = String(filter.pmin) === String(r[0]) && String(filter.pmax) === String(r[1]); filter.pmin = on ? '' : String(r[0]); filter.pmax = on ? '' : String(r[1]); if (!on) track('price'); updateCatalog(); }); });
      $('[data-sale]', pEl).addEventListener('click', function () { filter.sale = !filter.sale; updateCatalog(); });
    }
    $$('[data-pr]', pEl).forEach(function (b) { var r = PRICE[+b.getAttribute('data-pr')]; b.setAttribute('aria-pressed', String(String(f.pmin) === String(r[0]) && String(f.pmax) === String(r[1]))); });
    $('[data-sale]', pEl).setAttribute('aria-pressed', String(!!f.sale));
    var imin = $('#pr-min', pEl), imax = $('#pr-max', pEl);
    if (document.activeElement !== imin) imin.value = f.pmin; if (document.activeElement !== imax) imax.value = f.pmax;
    var list = PRODUCTS.filter(function (p) { return matches(p, f); });
    if (f.sort === 'cheap') list.sort(function (a, b) { return a.price - b.price; });
    else if (f.sort === 'exp') list.sort(function (a, b) { return b.price - a.price; });
    else if (f.sort === 'sale') list.sort(function (a, b) { return discount(b) - discount(a) || (+b.id - +a.id); });
    var rk = function (p) { return p.status === 'sold' ? 2 : p.status === 'out' ? 1 : 0; };
    list.sort(function (a, b) { return rk(a) - rk(b); });
    $('#cat-title').textContent = f.tab === 'stock' ? 'В наличии' : f.tab === 'preorder' ? 'Предзаказ из Китая' : 'Все товары';
    $('#cat-count').textContent = 'Найдено: ' + list.length + ' ' + plural(list.length, 'товар', 'товара', 'товаров');
    $('#cat-reset').hidden = !(f.cat !== 'all' || f.brand !== 'all' || f.q || f.pmin !== '' || f.pmax !== '' || f.sale);
    var fzNote = f._fz === 1 ? '<div class="notice notice-info fz-note">' + icon('search') + '<div>Точных совпадений нет: показали похожие на «' + esc(f.q) + '».</div></div>' : f._fz === 2 ? '<div class="notice notice-info fz-note">' + icon('search') + '<div>Исправили раскладку: искали «' + esc(swapLayout(norm(f.q))) + '».</div></div>' : '';
    var dym = f.q && !f._fz ? didYouMean(f.q) : '';
    var soon = f.cat !== 'all' && !f.q && !PRODUCTS.some(function (p) { return p.category === f.cat; });
    $('#cat-grid').innerHTML = list.length ? fzNote + grid(list) :
      '<div class="empty"><span class="ico">' + icon('search') + '</span><h3>' + (soon ? 'Скоро появится' : 'Ничего не нашлось') + '</h3>' + (soon ? '<p>В категории «' + esc(CAT_LABELS[f.cat] || '') + '» пока пусто. Новинки выходят в канале, или напишите менеджеру, привезём под заказ.</p>' : '') + (dym ? '<p>Возможно, вы искали <button class="link-btn" type="button" id="dym-btn">' + esc(dym) + '</button></p>' : '') + '' + (soon ? '' : '<p>Попробуйте другое слово или сбросьте фильтры. Нужной вещи нет: напишите менеджеру, подберём под заказ.</p>') + '<div class="acts" style="justify-content:center"><button class="btn btn-ghost btn-sm" type="button" id="empty-reset">Сбросить фильтры</button><a class="btn btn-sm" href="' + SHOP.managerUrl + '" target="_blank" rel="noopener">' + icon('send') + 'Написать менеджеру</a></div></div>';
    var dy = $('#dym-btn'); if (dy) dy.addEventListener('click', function () { filter.q = dym; var hq = $('#hdr-q'); if (hq) hq.value = dym; updateCatalog(); });
    var er = $('#empty-reset'); if (er) er.addEventListener('click', function () { filter = newFilter(); silentHash('catalog'); renderCatalog(); setNav('catalog'); });
  }

  // ------------------------------------------------------------ лайтбокс
  function openLightbox(p, start) {
    closeLightbox(); track('zoom');
    var el = document.createElement('div');
    el.className = 'lightbox'; el.id = 'lightbox'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Фото: ' + p.title);
    el.innerHTML = '<div class="lb-top"><span id="lb-count" class="num"></span><button class="icon-btn" type="button" aria-label="Закрыть">' + icon('x') + '</button></div>' +
      '<div class="lb-slides" id="lb-slides">' + p.photos.map(function (ph, i) { return '<figure><img src="' + full(ph.id) + '" alt="' + esc(p.title) + ', фото ' + (i + 1) + '"' + (Math.abs(i - start) > 1 ? ' loading="lazy"' : '') + '></figure>'; }).join('') + '</div>' +
      '<div class="lb-bottom">' + p.photos.map(function (ph, i) { return '<button type="button" data-i="' + i + '" aria-label="Фото ' + (i + 1) + '"><img src="' + thumb(ph.id) + '" alt=""></button>'; }).join('') + '</div>';
    document.body.appendChild(el);
    document.body.style.overflow = 'hidden';
    var sl = $('#lb-slides', el), cnt = $('#lb-count', el);
    function set(i) { cnt.textContent = (i + 1) + ' / ' + p.photos.length; $$('.lb-bottom button', el).forEach(function (b, j) { b.setAttribute('aria-current', String(j === i)); }); }
    sl.addEventListener('scroll', function () { set(Math.round(sl.scrollLeft / Math.max(1, sl.clientWidth))); }, { passive: true });
    $$('.lb-bottom button', el).forEach(function (b) { b.addEventListener('click', function () { sl.scrollTo({ left: +b.getAttribute('data-i') * sl.clientWidth, behavior: 'smooth' }); }); });
    $('.lb-top button', el).addEventListener('click', closeLightbox);
    el.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') sl.scrollBy({ left: sl.clientWidth, behavior: 'smooth' }); if (e.key === 'ArrowLeft') sl.scrollBy({ left: -sl.clientWidth, behavior: 'smooth' }); });
    document.addEventListener('keydown', escClose);
    requestAnimationFrame(function () { sl.scrollLeft = start * sl.clientWidth; set(start); $('.lb-top button', el).focus(); });
  }
  function closeLightbox() { var el = $('#lightbox'); if (el) { el.remove(); document.body.style.overflow = ''; } }

  // ------------------------------------------------------------ страница товара
  var buyObserver = null;
  function hideBuybar() { var bb = $('#buybar'); bb.hidden = true; bb.classList.remove('show'); if (buyObserver) { buyObserver.disconnect(); buyObserver = null; } }
  function trackViews(id) {
    var d = CORE.dayKey(Date.now()), v = store.get('views', { day: d, ids: [] });
    if (v.day !== d) v = { day: d, ids: [] };
    if (v.ids.indexOf(id) < 0) v.ids.push(id);
    store.set('views', v);
    track('view', id);
  }
  function productUrl(p) { return location.href.split('#')[0].split('?')[0] + '#p-' + p.id; }
  function shareProduct(p) {
    var url = productUrl(p);
    var done = function () { track('share', p.id); };
    try {
      if (navigator.share) { navigator.share({ title: p.title, text: p.title + ': ' + rub(p.price), url: url }).then(done, function () { /* отменили */ }); return; }
    } catch (e) { /* нет Web Share */ }
    copyText(url, 'Ссылка на товар скопирована'); done();
  }
  // цвет → фото: если фото не меньше, чем цветов, i-й цвет показан на i-м фото
  var MLAB = { 'грудь': 'Обхват груди', 'обхват груди': 'Обхват груди', 'ширина груди': 'Обхват груди', 'плечи': 'Ширина плеч', 'ширина плеч': 'Ширина плеч', 'плечо': 'Ширина плеч', 'рукав': 'Длина рукава', 'длина рукава': 'Длина рукава', 'длина': 'Длина изделия', 'длина изделия': 'Длина изделия', 'талия': 'Обхват талии', 'обхват талии': 'Обхват талии', 'бедра': 'Обхват бедер', 'обхват бедер': 'Обхват бедер', 'шаг': 'Длина шага', 'длина шага': 'Длина шага' };
  function mlab(l) { var k = String(l || '').trim().toLowerCase(); return MLAB[k] || cap(k); }
  function measTable(tbl, selSize) {
    var sizes = Object.keys(tbl), labels = [];
    sizes.forEach(function (z) { tbl[z].forEach(function (r) { if (labels.indexOf(mlab(r[0])) < 0) labels.push(mlab(r[0])); }); });
    return '<div class="mtbl-wrap"><table class="mtbl"><thead><tr><th></th>' + sizes.map(function (z) { return '<th data-mz="' + esc(z) + '"' + (z === selSize ? ' class="on"' : '') + '>' + esc(z) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      labels.map(function (l) { return '<tr><th scope="row">' + esc(l) + '</th>' + sizes.map(function (z) { var r = tbl[z].filter(function (x) { return mlab(x[0]) === l; })[0]; return '<td data-mz="' + esc(z) + '"' + (z === selSize ? ' class="on"' : '') + '>' + (r ? esc(String(r[1]).replace(/\s*см$/i, '')) : '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div><p class="small">Размеры в сантиметрах. Выберите размер: столбец подсветится.</p>';
  }
  function colorPhotoMap(p) { return !!p.colorPhoto; }
  function renderProduct(id) {
    var p = BY_ID[id], v = $('#v-product');
    if (!p) { v.innerHTML = '<div class="empty"><span class="ico">' + icon('box') + '</span><h3>Товар больше не продаётся</h3><p>Возможно, его уже купили. Посмотрите похожие вещи в каталоге или спросите менеджера.</p><a class="btn" href="#catalog">Открыть каталог</a></div>'; return; }
    pushRecent(p.id); trackViews(p.id);
    var sel = { size: p.sizes.length === 1 ? p.sizes[0] : null, color: p.colors.length === 1 ? p.colors[0] : null, photo: null, photoAuto: false, qty: 1 };
    var many = p.photos.length > 1, d = discount(p), mapOk = colorPhotoMap(p);
    var maxTokRub = Math.floor(p.price * RULES.maxShare);
    var measures = p.measureRows, tbl = p.sizeTable, tblSizes = tbl ? Object.keys(tbl) : [];
    var SPEC_ORDER = ['состояние', 'материал', 'состав', 'качество', 'сезон', 'страна производства', 'подкладка'];
    var skip = {}; (p.facts || []).forEach(function (f) { skip[String(f[0]).toLowerCase()] = 1; });
    var specs = [['Бренд', p.brand], ['Категория', p.categoryLabel]].concat(p.details.slice().sort(function (a, b) {
      var x = SPEC_ORDER.indexOf(String(a[0]).toLowerCase()), y = SPEC_ORDER.indexOf(String(b[0]).toLowerCase());
      return (x < 0 ? 99 : x) - (y < 0 ? 99 : y);
    })).filter(function (r) { return r[1] && !skip[String(r[0]).toLowerCase()] && !/^(другое)$/i.test(r[1]); }).map(function (r) { return [cap(r[0]), cap(String(r[1]))]; });
    var hasMeas = !!(tbl || (measures && measures.length));
    var related = PRODUCTS.filter(function (x) { return x.id !== p.id && x.category === p.category; });
    if (related.length < 4) related = related.concat(PRODUCTS.filter(function (x) { return x.id !== p.id && x.category !== p.category && (x.status === 'preorder') === (p.status === 'preorder'); }));
    related = related.slice(0, 4);

    v.innerHTML =
      backBar('back-btn', 'Назад') +
      '<div class="product">' +
      '<div class="gallery"><div class="stage"><div class="slides" id="slides" tabindex="0" aria-label="Фотографии товара. Нажмите, чтобы увеличить">' +
      p.photos.map(function (ph, i) { return '<figure data-i="' + i + '" style="--bg:url(\'' + new URL(thumb(ph.id), location.href).href + '\')"><img src="' + full(ph.id) + '" alt="' + esc(p.title) + ', фото ' + (i + 1) + '" ' + (i > 1 ? 'loading="lazy" ' : i ? '' : 'fetchpriority="high" ') + 'decoding="async" width="' + ph.w + '" height="' + ph.ht + '"></figure>'; }).join('') + '</div>' +
      (many ? '<button class="nav-b prev" type="button" aria-label="Предыдущее фото">' + icon('chevron-right') + '</button><button class="nav-b next" type="button" aria-label="Следующее фото">' + icon('chevron-right') + '</button><span class="gal-count" id="gal-count">1 / ' + p.photos.length + '</span>' : '') +
      '<button class="zoom" type="button" id="zoom-btn" aria-label="Увеличить фото">' + icon('expand') + '</button></div>' +
      (many ? '<div class="thumbs" id="thumbs">' + p.photos.map(function (ph, i) { return '<button type="button" data-i="' + i + '" aria-label="Фото ' + (i + 1) + '"' + (i === 0 ? ' aria-current="true"' : '') + '><img src="' + thumb(ph.id) + '" alt="" loading="lazy"></button>'; }).join('') + '</div>' : '') + '</div>' +
      '<div class="info"><div class="card info-card">' +
      '<div class="top">' + badge(p) + (d >= 3 ? '<span class="badge badge-sale">−' + d + '%</span>' : '') + '<span class="sp"></span>' +
      '<button class="icon-btn" type="button" id="share-btn" aria-label="Поделиться">' + icon('share') + '</button>' +
      '<button class="icon-btn fav-big" type="button" data-fav="' + esc(p.id) + '" aria-pressed="' + isFav(p.id) + '" aria-label="В избранное">' + icon('heart') + '</button></div>' +
      '<div>' + (p.brand ? '<div class="brand-top">' + esc(p.brand) + '</div>' : '') + '<h1>' + esc(p.title) + '</h1>' + (p.subtitle ? '<p class="sub">' + esc(cap(p.subtitle)) + '</p>' : '') + '</div>' +
      '<div class="price-box"><div class="price-row"><span class="price">' + rub(p.price) + '</span>' + (p.oldPrice ? '<span class="old">' + rub(p.oldPrice) + '</span>' + dscChip(p) + '<span class="save-t">выгода ' + rub(p.oldPrice - p.price) + '</span>' : '') + '</div>' +
      (API.enabled ? '<span class="tok-hint">' + tk() + 'Ониксами можно оплатить до <b>' + rub(maxTokRub) + '</b></span>' : '') + '</div>' +
      etaBlock(p) +
      ((p.facts && p.facts.length) ? '<ul class="facts" aria-label="Главное о товаре">' + p.facts.slice(0, 6).map(function (f) { return '<li><small>' + esc(f[0]) + '</small><b>' + esc(f[1]) + '</b></li>'; }).join('') + '</ul>' : '') +
      (p.status === 'sold' ? '<div class="notice notice-sold">' + icon('alert') + '<div><b>Продано.</b> Этот товар уже купили. Похожие: ниже, а новинки в канале.</div></div>' : p.status === 'preorder'
        ? '<div class="notice notice-pre">' + icon('plane') + '<div><b>Предзаказ из Китая.</b> Стоимость доставки из Китая уже включена в стоимость. <a href="#info">Условия</a></div></div>'
        : p.status === 'out' ? ''
        : '') +
      '<div class="no-buy"' + (orderable(p) ? '' : ' hidden') + '>' +
      (p.sizes.length ? '<div class="opt" id="opt-size"><div class="opt-head"><b>Размер' + (p.sizes.length > 1 ? ' <span class="req">*</span>' : '') + '</b><span class="val"><span id="size-val">' + (sel.size ? esc(sel.size) : 'не выбран') + '</span>' + '</span></div><div class="choices">' +
        p.sizes.map(function (s) { return '<button class="choice" type="button" data-size="' + esc(s) + '" aria-pressed="' + (sel.size === s) + '">' + esc(s) + '</button>'; }).join('') + '</div>' + '<span class="msg" hidden>Выберите размер</span></div>' : '') +
      (p.colors.length ? '<div class="opt" id="opt-color"><div class="opt-head"><b>Цвет' + (p.colors.length > 1 ? ' <span class="req">*</span>' : '') + '</b><span class="val" id="color-val">' + (sel.color ? esc(cap(sel.color)) : 'не выбран') + '</span></div><div class="choices">' +
        p.colors.map(function (c) { return '<button class="choice color" type="button" data-color="' + esc(c) + '" aria-pressed="' + (sel.color === c) + '"><i class="sw" style="' + swatch(c) + '"></i>' + esc(cap(c)) + '</button>'; }).join('') + '</div><span class="msg" hidden>Выберите цвет</span></div>' : '') +
      '<div class="buy"><div class="qty" aria-label="Количество"><button type="button" id="q-minus" aria-label="Меньше" disabled>' + icon('minus') + '</button><output id="q-val">1</output><button type="button" id="q-plus" aria-label="Больше">' + icon('plus') + '</button></div>' +
      '<button class="btn" type="button" id="add-btn">' + icon('bag') + '<span id="add-lbl" class="b-l">В корзину</span><span class="b-sum" id="add-sum">' + rub(p.price) + '</span></button></div></div>' +
      '<div class="acc">' +
      ((specs.length || p.notes.length) ? '<details><summary>Характеристики' + icon('chevron-down') + '</summary><div class="acc-body">' + (specs.length ? '<dl class="specs">' + specs.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' : '') + (p.notes.length ? '<div class="notes">' + p.notes.map(function (n) { return '<span>' + icon('check') + esc(n) + '</span>'; }).join('') + '</div>' : '') + '</div></details>' : '') +
      (hasMeas ? '<details id="meas-det"><summary>Замеры изделия' + icon('chevron-down') + '</summary><div class="acc-body">' + (tbl ? measTable(tbl, sel.size) : (p.sizes.length === 1 ? '<p class="small" style="margin:0 0 8px">Размер ' + esc(p.sizes[0]) + '</p>' : '') + '<dl class="specs">' + measures.map(function (r) { return '<div><dt>' + esc(mlab(r[0])) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>') + '</div></details>' : '') +
      (((p.reviews && p.reviews.length) || API.enabled) ? '<details id="rev-det"><summary>Отзывы<span class="rev-n" id="rev-n">' + revHead(staticReviews(p)) + '</span>' + icon('chevron-down') + '</summary><div class="acc-body"><div id="rev-body">' + (API.enabled ? '<div class="rvs-load"><i></i><i></i><i></i></div>' : reviewsHtml(staticReviews(p))) + '</div><a class="rv-all" href="https://t.me/ONION_SHOP_FEEDBACK" target="_blank" rel="noopener">' + icon('send') + 'Все отзывы и отправки в канале</a></div></details>' : '') +
      '</div>' +
      '<a class="tg-link" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + icon('send') + 'Пост с этим товаром в канале</a>' +
      '</div></div></div>' +
      (related.length ? '<div class="sec"><div class="sec-head"><h2>Похожие товары</h2></div>' + grid(related, 'home-grid') + '</div>' : '');

    // галерея
    var slides = $('#slides', v), thumbs = $('#thumbs', v), count = $('#gal-count', v), cur = 0;
    function goTo(i, smooth) {
      i = Math.max(0, Math.min(p.photos.length - 1, i));
      if (smooth === false || REDUCED) {
        // мгновенно и надёжно: прерывает плавную прокрутку, которая могла ещё идти
        slides.style.scrollBehavior = 'auto'; slides.scrollLeft = i * slides.clientWidth; slides.style.scrollBehavior = '';
        setCur(i);
      } else slides.scrollTo({ left: i * slides.clientWidth, behavior: 'smooth' });
    }
    function setCur(i) {
      if (i === cur) return; cur = i;
      if (count) count.textContent = (i + 1) + ' / ' + p.photos.length;
      if (thumbs) $$('button', thumbs).forEach(function (b, j) { b.setAttribute('aria-current', String(j === i)); if (j === i && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
    }
    var st;
    slides.addEventListener('scroll', function () { clearTimeout(st); st = setTimeout(function () { setCur(Math.round(slides.scrollLeft / Math.max(1, slides.clientWidth))); }, 50); }, { passive: true });
    if (thumbs) $$('button', thumbs).forEach(function (b) { b.addEventListener('click', function () { goTo(+b.getAttribute('data-i')); }); });
    var prev = $('.prev', v), next = $('.next', v);
    if (prev) prev.addEventListener('click', function () { goTo(cur - 1); });
    if (next) next.addEventListener('click', function () { goTo(cur + 1); });
    slides.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); goTo(cur + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(cur - 1); } if (e.key === 'Enter') openLightbox(p, cur); });
    $$('figure', slides).forEach(function (f) { f.addEventListener('click', function () { openLightbox(p, +f.getAttribute('data-i')); }); });
    bindBack('back-btn', 'catalog', v);
    $('#zoom-btn', v).addEventListener('click', function () { openLightbox(p, cur); });
    $('#share-btn', v).addEventListener('click', function () { shareProduct(p); });
    var md0 = $('#meas-det', v); if (md0) md0.addEventListener('toggle', function () { if (md0.open) track('measure'); });
    var rd = $('#rev-det', v);
    if (rd) bindReviewPhotos(rd);
    if (rd && API.enabled) { loadReviews(p, $('#rev-body', v), $('#rev-n', v)); }
    var wb = $('#wait-btn', v);
    if (wb) {
      var isWait = function () { return !!(acct.user && (acct.user.waits || []).some(function (w) { return w.id === p.id; })); };
      var paintWait = function () { var on = isWait(); wb.classList.toggle('on', on); wb.innerHTML = on ? '<span class="oos-ok">' + icon('check-circle') + '<span><b>Вы подписаны</b><small>Сообщим, когда появится</small></span></span><span class="oos-x">Отписаться</span>' : icon('bell') + '<span>Сообщить, когда появится</span>'; };
      paintWait();
      wb.addEventListener('click', function () {
        if (!acct.user) { toast('Войдите в кабинет: тогда сообщим, когда товар появится', { label: 'Войти', run: function () { go('account'); } }, 'warn'); return; }
        var on = isWait(); busy(wb, true, 'Секунду');
        API.call('waitlist', { productId: p.id, on: !on }).then(function (r) {
          busy(wb, false);
          if (!r.ok) { toast(r.error, null, 'warn'); return; }
          acct.user = r.user; updateAcctUI(); paintWait();
          if (on) toast('Больше не следим за этим товаром');
          else if (r.user.tgOn) toast('Напишем в Telegram, когда товар появится');
          else toast('Покажем в кабинете. Чтобы получить сообщение в Telegram, подключите бота', { label: 'Подключить', run: tgModal });
        });
      });
    }

    // параметры
    function clearErr(oid) { var o = $('#' + oid); if (o) { o.classList.remove('err'); var m = $('.msg', o); if (m) m.hidden = true; } }
    function setPhoto(pid, auto) {
      sel.photo = pid; sel.photoAuto = !!auto;
      $$('[data-photo]', v).forEach(function (x) { x.setAttribute('aria-pressed', String(+x.getAttribute('data-photo') === sel.photo)); });
      var i = p.photos.findIndex(function (x) { return x.id === pid; });
      var pv = $('#photo-val'); if (pv) pv.textContent = pid ? 'фото №' + (i + 1) + (auto ? ', по цвету' : '') : 'не отмечен';
      if (pid && i >= 0) { goTo(i, false); setTimeout(function () { if (sel.photo === pid) goTo(i, false); }, 80); }
    }
    $$('[data-size]', v).forEach(function (b) { b.addEventListener('click', function () { sel.size = b.getAttribute('data-size'); $$('[data-size]', v).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); $('#size-val').textContent = sel.size; clearErr('opt-size'); showSizeMeas(); }); });
    $$('[data-color]', v).forEach(function (b) {
      b.addEventListener('click', function () {
        sel.color = b.getAttribute('data-color');
        $$('[data-color]', v).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        $('#color-val').textContent = cap(sel.color); clearErr('opt-color');
        // выбранный цвет всегда показывает своё фото (даже если до этого вручную отметили другое)
        if (mapOk && p.colorPhoto[sel.color]) setPhoto(p.colorPhoto[sel.color], true);
        else if (mapOk && sel.photo) {
          var owner = Object.keys(p.colorPhoto).filter(function (c) { return p.colorPhoto[c] === sel.photo; })[0];
          if (sel.photoAuto || (owner && owner !== sel.color)) setPhoto(null); // отмеченное фото относится к другому цвету
        }
      });
    });
    var qv = $('#q-val', v), qm = $('#q-minus', v), qp = $('#q-plus', v), lbl = $('#add-lbl', v), sumEl = $('#add-sum', v);
    function setQty(n) { sel.qty = Math.max(1, Math.min(10, n)); qv.textContent = sel.qty; qm.disabled = sel.qty <= 1; qp.disabled = sel.qty >= 10; sumEl.textContent = rub(p.price * sel.qty); updBuybar(); }
    qm.addEventListener('click', function () { setQty(sel.qty - 1); });
    qp.addEventListener('click', function () { setQty(sel.qty + 1); });
    function validate() {
      var bad = null;
      if (p.sizes.length > 1 && !sel.size) { var o = $('#opt-size'); o.classList.remove('err'); void o.offsetWidth; o.classList.add('err'); $('.msg', o).hidden = false; bad = bad || o; }
      if (p.colors.length > 1 && !sel.color) { var c = $('#opt-color'); c.classList.remove('err'); void c.offsetWidth; c.classList.add('err'); $('.msg', c).hidden = false; bad = bad || c; }
      if (bad) { bad.scrollIntoView({ behavior: 'smooth', block: 'center' }); var btn = $('.choice', bad); if (btn) setTimeout(function () { btn.focus({ preventScroll: true }); }, 350); return false; }
      return true;
    }
    function add() {
      if (!validate()) return false;
      if (addToCart({ id: p.id, size: sel.size, color: sel.color, photo: sel.photo, qty: sel.qty, note: '' }) === false) return false;
      return true;
    }
    function showSizeMeas() {
      var box = $('#size-meas', v); if (!tbl) return;
      var rows = sel.size && tbl[sel.size];
      if (box) box.hidden = !rows;
      if (rows && box) box.innerHTML = '<b>Замеры размера ' + esc(sel.size) + '</b>' + rows.map(function (r) { return '<span>' + esc(mlab(r[0])) + ' <i>' + esc(r[1]) + '</i></span>'; }).join('');
      $$('.mtbl [data-mz]', v).forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-mz') === sel.size); });
    }
    showSizeMeas();
    var addBtn = $('#add-btn', v), addTimer;
    if (p.status === 'sold') { addBtn.disabled = true; $('#add-lbl', v).textContent = 'Продано'; sumEl.hidden = true; }
    addBtn.addEventListener('click', function () {
      if (!add()) return;
      addBtn.classList.add('done'); lbl.textContent = 'Добавлено'; sumEl.hidden = true;
      clearTimeout(addTimer); addTimer = setTimeout(function () { addBtn.classList.remove('done'); lbl.textContent = 'В корзину'; sumEl.hidden = false; sumEl.textContent = rub(p.price * sel.qty); }, 1500);
      toast('В корзине: ' + p.title, { label: 'Оформить', run: function () { go('cart'); } });
    });

    // липкая кнопка на телефоне
    var bb = $('#buybar');
    function updBuybar() { var pr = $('.price', bb); if (pr) pr.textContent = rub(p.price * sel.qty); }
    bb.innerHTML = '<div class="bb-info"><b class="price">' + rub(p.price) + '</b><span>' + esc(p.title) + '</span></div><button class="btn" type="button" id="bb-add"' + (!orderable(p) ? ' disabled' : '') + '>' + icon('bag') + (p.status === 'sold' ? 'Продано' : p.status === 'out' ? 'Нет в наличии' : 'В корзину') + '</button>';
    bb.hidden = false;
    $('#bb-add', bb).addEventListener('click', function () { addBtn.click(); });
    if ('IntersectionObserver' in window) {
      buyObserver = new IntersectionObserver(function (en) { bb.classList.toggle('show', !en[0].isIntersecting && en[0].boundingClientRect.top < 0); }, { threshold: 0 });
      buyObserver.observe(addBtn);
    }
    requestAnimationFrame(function () { goTo(0, false); });
  }

  // ------------------------------------------------------------ корзина, анкета, ониксы, промокод
  var form = Object.assign({ name: '', phone: '', tg: '', recv: '', recvCity: '', recvAddr: '', ship: 'truck', city: '', preRecv: '', preAddr: '', comment: '', together: '', vip: false }, store.get('form', {}));
  form.comment = ''; // поля комментария больше нет: ранее сохранённый текст не отправляем
  cart.forEach(function (l) { l.note = ''; });
  var draft0 = store.get('draft', {}) || {};
  var ack = draft0.ack === 'yes' || draft0.ack === 'no' ? draft0.ack : null, tokUse = Math.max(0, +draft0.tokUse || 0), cartPromo = draft0.promo && draft0.promo.code ? draft0.promo : null; // cartPromo: {code, pct, withTokens, personal}
  draftReady = true;
  var usePack = draft0.usePack !== false;
  function saveDraft() { store.set('draft', { ack: ack, tokUse: tokUse, promo: cartPromo, usePack: usePack }); }
  function saveForm() { store.set('form', form); }
  function optionText(l, p) {
    var o = [];
    if (l.size) o.push('Размер ' + l.size);
    if (l.color) o.push(String(l.color).toLowerCase());
    if (l.photo) { var i = p.photos.findIndex(function (x) { return x.id === l.photo; }); if (i >= 0) o.push('фото №' + (i + 1)); }
    return cap(o.join(', '));
  }
  function radio(name, value, cur, title, sub, tag) { return '<label class="radio"><input type="radio" name="' + name + '" value="' + value + '"' + (cur === value ? ' checked' : '') + '><span class="mark"></span><b>' + title + (tag ? '<span class="tag">' + tag + '</span>' : '') + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</label>'; }
  function totals(lines) {
    var t = { total: 0, old: 0, cnt: 0, pre: false, stock: false };
    lines.forEach(function (l) { var p = BY_ID[l.id]; t.total += p.price * l.qty; t.old += (p.oldPrice || p.price) * l.qty; t.cnt += l.qty; if (p.status === 'preorder') t.pre = true; else { t.stock = true; if (p.status === 'out') t.out = true; } });
    var u = acct.user, noTok = cartPromo && cartPromo.withTokens === false;
    var pbase = t.total;
    if (cartPromo && cartPromo.cat) { var pc = (RULES.promoCats || []).filter(function (c) { return c.key === cartPromo.cat; })[0]; pbase = 0; lines.forEach(function (l) { var p = BY_ID[l.id]; if (pc && pc.cats.indexOf(p.category) >= 0) pbase += p.price * l.qty; }); }
    t.promo = cartPromo ? cartPromo.code : ''; t.promoRub = cartPromo ? Math.round(pbase * cartPromo.pct / 100) : 0; t.promoNoBase = !!(cartPromo && cartPromo.cat && !pbase);
    // ониксы и промокод вместе не больше 12% суммы (то же правило проверяет сервер)
    var room = Math.max(0, Math.floor(t.total * RULES.maxShare) - t.promoRub);
    t.maxTok = u && !noTok ? Math.min(u.balance, Math.floor(room / RULES.tokenRub)) : 0;
    t.tok = Math.max(0, Math.min(tokUse, t.maxTok));
    t.tokRub = CORE.tokensToRub(t.tok);
    t.pack = u && u.pack && u.pack.available ? u.pack : null; t.packOk = !!(t.pack && t.pre);
    t.vipRub = form.vip ? RULES.vipPrice : 0;
    t.toPay = Math.max(0, t.total - t.tokRub - t.promoRub) + t.vipRub;
    return t;
  }
  var cartStep = 'list';
  function selLines() { return cartLines().filter(function (l) { return l.sel !== false; }); }
  function lineTotals(ls) { var t = { n: 0, sum: 0, old: 0 }; ls.forEach(function (l) { var q = BY_ID[l.id]; t.n += l.qty; t.sum += q.price * l.qty; t.old += (q.oldPrice || q.price) * l.qty; }); return t; }
  function goCheckout() {
    if (!selLines().length) { toast('Отметьте галочкой, что заказать', null, 'warn'); return; }
    if (API.enabled && !acct.user) { requireAuth('cart'); return; }
    cartStep = 'checkout'; renderCart(); window.scrollTo(0, 0);
  }
  // меню ⋮ у товара в корзине: действия привязаны к самой строке (l), а не к номеру, поэтому не перепутаются
  function closeCartMenu() {
    var m = $('#cl-menu'), bg = $('#cl-mbg'), had = !!m;
    if (m) m.remove(); if (bg) bg.remove();
    $$('.cl-more[aria-expanded="true"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    window.removeEventListener('scroll', cartMenuScroll, true); window.removeEventListener('resize', closeCartMenu);
    window.removeEventListener('hashchange', closeCartMenu); document.removeEventListener('keydown', cartMenuKey);
    return had;
  }
  var cartMenuY = 0;
  function cartMenuScroll() { if (Math.abs(window.scrollY - cartMenuY) > 6) closeCartMenu(); }
  function cartMenuKey(e) {
    if (e.key === 'Escape') { var b = $('.cl-more[aria-expanded="true"]'); closeCartMenu(); if (b) b.focus(); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    var it = $$('#cl-menu .cl-mi'), i = it.indexOf(document.activeElement);
    e.preventDefault(); it[(i + (e.key === 'ArrowDown' ? 1 : -1) + it.length) % it.length].focus();
  }
  function cartToFav(l) {
    var idx = cart.indexOf(l), p = BY_ID[l.id]; if (idx < 0 || !p) return;
    var was = isFav(l.id);
    if (!was) { favs.unshift(String(l.id)); store.set('favs', favs); syncWatch(); track('fav', l.id); }
    cart.splice(idx, 1); saveCart(); updateCounts(); renderCart();
    toast(was ? 'Товар уже был в избранном, убран из корзины' : 'Перенесено в избранное', { label: 'Вернуть', run: function () {
      if (!was) { favs = favs.filter(function (x) { return x !== String(l.id); }); store.set('favs', favs); syncWatch(); }
      cart.splice(Math.min(idx, cart.length), 0, l); saveCart(); updateCounts(); if (current === 'cart') renderCart();
    } });
  }
  function cartDelete(l) {
    var idx = cart.indexOf(l); if (idx < 0) return;
    cart.splice(idx, 1); saveCart(); renderCart();
    toast('Товар убран из корзины', { label: 'Вернуть', run: function () { cart.splice(Math.min(idx, cart.length), 0, l); saveCart(); if (current === 'cart') renderCart(); } });
  }
  function openCartMenu(l, btn) {
    var was = btn.getAttribute('aria-expanded') === 'true';
    closeCartMenu(); if (was) return;
    var p = BY_ID[l.id]; if (!p) return;
    var bg = document.createElement('div'); bg.id = 'cl-mbg'; bg.className = 'cl-mbg';
    var m = document.createElement('div'); m.id = 'cl-menu'; m.className = 'cl-menu'; m.setAttribute('role', 'menu');
    var items = [['share', 'share', 'Поделиться'], ['copy', 'link', 'Скопировать ссылку'], ['fav', 'heart', 'Перенести в избранное'], ['del', 'trash', 'Удалить']];
    m.innerHTML = items.map(function (x) { return '<button type="button" role="menuitem" class="cl-mi' + (x[0] === 'del' ? ' danger' : '') + '" data-act="' + x[0] + '">' + icon(x[1]) + '<span>' + x[2] + '</span></button>'; }).join('');
    document.body.appendChild(bg); document.body.appendChild(m);
    var r = btn.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    var left = Math.max(8, Math.min(r.right - w, vw - w - 8)), top = r.bottom + 4;
    if (top + h > vh - 8) top = Math.max(8, r.top - h - 4);
    m.style.left = left + 'px'; m.style.top = top + 'px';
    btn.setAttribute('aria-expanded', 'true');
    bg.addEventListener('click', function (e) { e.stopPropagation(); closeCartMenu(); });
    bg.addEventListener('contextmenu', function (e) { e.preventDefault(); closeCartMenu(); });
    $$('.cl-mi', m).forEach(function (b) { b.addEventListener('click', function (e) {
      e.stopPropagation(); var a = b.getAttribute('data-act'); closeCartMenu();
      if (a === 'share') shareProduct(p);
      else if (a === 'copy') copyText(productUrl(p), 'Ссылка на товар скопирована');
      else if (a === 'fav') cartToFav(l);
      else if (a === 'del') cartDelete(l);
    }); });
    cartMenuY = window.scrollY; window.addEventListener('scroll', cartMenuScroll, true); window.addEventListener('resize', closeCartMenu);
    window.addEventListener('hashchange', closeCartMenu); document.addEventListener('keydown', cartMenuKey);
    var first = $('.cl-mi', m); if (first) first.focus({ preventScroll: true });
  }
  function renderCartList(v, all, gone) {
    var allOn = all.every(function (l) { return l.sel !== false; }), st = lineTotals(selLines());
    var row = function (l, i) {
      var p = BY_ID[l.id], ph = p.photos.find(function (x) { return x.id === l.photo; }) || p.photos[0], d = discount(p), on = l.sel !== false;
      return '<div class="cl' + (on ? '' : ' unsel') + '" data-k="' + i + '">' +
        '<button type="button" class="cl-chk' + (on ? ' on' : '') + '" data-sel aria-pressed="' + on + '" aria-label="Выбрать товар">' + icon('check') + '</button>' +
        '<button type="button" class="cl-more" data-more aria-haspopup="menu" aria-expanded="false" aria-label="Действия с товаром: ' + esc(p.title) + '">' + icon('more') + '</button>' +
        '<a class="cl-ph" href="#p-' + esc(p.id) + '"><img src="' + thumb(ph.id) + '" alt="" loading="lazy"></a>' +
        '<div class="cl-b"><div class="cl-pr"><b class="' + (p.oldPrice ? 'sale' : '') + '">' + rub(p.price * l.qty) + '</b>' + (p.oldPrice ? '<s>' + rub(p.oldPrice * l.qty) + '</s>' + dscChip(p) : '') + '</div>' +
        '<a class="cl-t" href="#p-' + esc(p.id) + '">' + esc(p.title) + '</a>' +
        ((l.size || l.color) ? '<div class="cl-o">' + esc([l.size, l.color ? cap(l.color) : ''].filter(Boolean).join(', ')) + '</div>' : '') +
        '<div class="cl-m">' + badge(p) + '</div>' +
        (l.note ? '<div class="cl-o">Пожелания: ' + esc(l.note) + '</div>' : '') +
        '<div class="cl-a"><div class="qty sm"><button type="button" data-q="-1" aria-label="Меньше"' + (l.qty <= 1 ? ' disabled' : '') + '>' + icon('minus') + '</button><output>' + l.qty + '</output><button type="button" data-q="1" aria-label="Больше"' + (l.qty >= 10 ? ' disabled' : '') + '>' + icon('plus') + '</button></div>' +
        '<button class="cl-buy" type="button" data-buy>Купить</button></div></div></div>';
    };
    closeCartMenu();
    v.innerHTML = '<div class="view-head"><div><h1>Корзина</h1><p class="muted">' + all.length + ' ' + plural(all.length, 'товар', 'товара', 'товаров') + '</p></div></div>' +
      (gone.length ? '<div class="notice notice-info" style="margin-bottom:12px">' + icon('alert') + '<div>Проданные товары убраны из корзины: ' + gone.length + '.</div></div>' : '') +
      '<div class="cl-top"><button type="button" class="cl-all" id="cl-all" aria-pressed="' + allOn + '"><span class="cl-chk' + (allOn ? ' on' : '') + '">' + icon('check') + '</span>Все</button><span class="cl-cnt">Выбрано: ' + selLines().length + '</span><button type="button" class="cl-clear" id="cl-clear" aria-label="Удалить выбранные" ' + (selLines().length ? '' : 'disabled') + '>' + icon('trash') + '</button></div>' +
      '<div class="cl-list">' + all.map(row).join('') + '</div>' +
      (API.enabled && !acct.user && acct.ready ? '<div class="notice notice-info" style="margin-top:12px">' + icon('user') + '<div><b>Заказ оформляется из кабинета.</b> Войдите, чтобы продолжить.</div></div>' : '') +
      '<div class="card panel vip-panel"><label class="vip"><span class="vip-t"><b>' + icon('bolt') + 'Приоритетный заказ за ' + rub(RULES.vipPrice) + '</b><small>Менеджер возьмёт заказ раньше обычных. Порядок: ' + esc(RULES.priorityOrder().join(', ')) + ', затем платный приоритет.</small></span><input type="checkbox" id="cl-vip"' + (form.vip ? ' checked' : '') + '><span class="sw-tg"></span></label></div>' +
      '<div class="cart-bar"><div class="cb-sub"><span></span>' + (form.vip && st.n ? '<span class="cb-vip">⚡ Приоритет +' + rub(RULES.vipPrice) + '</span>' : '') + '</div><button class="cb-go" type="button" id="cb-go"' + (st.n ? '' : ' disabled') + '><span>' + (st.n ? 'К оформлению' : 'Выберите товары') + '</span><b>' + (st.n ? rub(st.sum + (form.vip ? RULES.vipPrice : 0)) : '') + '</b></button></div>';
    var all2 = all;
    $$('.cl', v).forEach(function (rowEl) {
      var l = all2[+rowEl.getAttribute('data-k')];
      $('[data-sel]', rowEl).addEventListener('click', function () { l.sel = l.sel === false; saveCart(); renderCartList(v, cartLines(), []); });
      $$('[data-q]', rowEl).forEach(function (b) { b.addEventListener('click', function () { l.qty = Math.max(1, Math.min(10, l.qty + +b.getAttribute('data-q'))); saveCart(); renderCartList(v, cartLines(), []); }); });
      $('[data-buy]', rowEl).addEventListener('click', function () { cartLines().forEach(function (x) { x.sel = (x === l); }); saveCart(); goCheckout(); });
      $('[data-more]', rowEl).addEventListener('click', function (e) { e.stopPropagation(); openCartMenu(l, this); });
    });
    $('#cl-all', v).addEventListener('click', function () { var on = !allOn; cartLines().forEach(function (l) { l.sel = on; }); saveCart(); renderCartList(v, cartLines(), []); });
    $('#cl-clear', v).addEventListener('click', function () {
      var n = selLines().length; if (!n) return;
      confirmBox({ title: 'Удалить выбранные?', text: 'Выбранные товары (' + n + ') будут убраны из корзины.', actions: [{ label: 'Оставить', cls: 'btn-ghost' }, { label: 'Удалить', cls: 'btn-danger', run: function () { cart = cart.filter(function (l) { return l.sel === false || !BY_ID[l.id]; }); saveCart(); renderCart(); } }] });
    });
    $('#cl-vip', v).addEventListener('change', function () { form.vip = this.checked; saveForm(); renderCartList(v, cartLines(), []); });
    $('#cb-go', v).addEventListener('click', goCheckout);
  }
  function renderCart() {
    var v = $('#v-cart');
    var gone = cart.filter(function (l) { return !orderable(BY_ID[l.id]); });
    if (gone.length) { cart = cartLines(); saveCart(); toast('Из корзины убраны товары, которых сейчас нет в наличии', null, 'warn'); }
    var lines = cartLines();
    if (!lines.length) {
      v.innerHTML = '<div class="view-head"><div><span class="eyebrow">Корзина</span><h1>Корзина пуста</h1></div></div>' +
        (gone.length ? '<div class="notice notice-info" style="margin-bottom:12px">' + icon('alert') + '<div>Часть товаров сейчас недоступна (нет в наличии или продана) и убрана из корзины.</div></div>' : '') +
        '<div class="empty"><span class="ico">' + icon('bag') + '</span><h3>Здесь появятся выбранные вещи</h3><p>Откройте каталог, выберите размер и цвет и нажмите «В корзину».</p><div class="acts" style="justify-content:center"><a class="btn" href="#catalog">' + icon('grid') + 'Перейти в каталог</a>' + (favs.length ? '<a class="btn btn-white cart-fav" href="#favorites">' + icon('heart') + 'Избранное</a>' : '') + '</div></div>';
      return;
    }
    if (cartStep !== 'checkout' || !selLines().length) { cartStep = 'list'; renderCartList(v, cartLines(), gone); return; }
    lines = selLines();
    var u = acct.user;
    if (u) {
      if (!form.name) form.name = u.name; if (!form.phone) form.phone = u.phone; if (!form.tg) form.tg = u.tg;
      if (cartPromo && cartPromo.personal) { var cp = u.promos.filter(function (x) { return x.code === cartPromo.code; })[0]; if (!cp) cartPromo = null; else { cartPromo.pct = cp.pct; cartPromo.cat = cp.cat || ''; cartPromo.catLabel = cp.catLabel || ''; } }
    }
    var t = totals(lines), n = 0; saveDraft();
    v.innerHTML =
      backBar('to-list', 'К корзине') + '<div class="view-head"><div><h1>Оформление заказа</h1></div></div>' +
      (API.enabled && !u && acct.ready ? '<div class="notice notice-info need-acc" style="margin-bottom:12px">' + icon('user') + '<div><b>Заказ оформляется из кабинета.</b><div class="acts" style="margin-top:10px"><button class="btn btn-sm" type="button" id="need-acc">' + icon('user') + 'Войти или создать кабинет</button></div></div></div>' : '') +
      '<form class="checkout" id="checkout" novalidate><div class="col">' +
      '<div class="card panel"><div class="panel-head"><h2><span class="n">' + (++n) + '</span>Товары: ' + t.cnt + ' шт.</h2><button class="link-btn" type="button" id="cart-clear">Очистить</button></div><div class="lines">' +
      lines.map(function (l, i) {
        var p = BY_ID[l.id], ph = p.photos.find(function (x) { return x.id === l.photo; }) || p.photos[0];
        return '<div class="line" data-k="' + i + '"><a class="ph" href="#p-' + esc(p.id) + '"><img src="' + thumb(ph.id) + '" alt="" loading="lazy"></a>' +
          '<div style="min-width:0"><a class="t" href="#p-' + esc(p.id) + '">' + esc(p.title) + '</a><div class="meta">' + badge(p) + (optionText(l, p) ? '<span>' + esc(optionText(l, p)) + '</span>' : '') + '</div>' +
          (l.note ? '<div class="meta">Пожелания: ' + esc(l.note) + '</div>' : '') + '</div>' +
          '<div class="row"><div class="qty sm"><button type="button" data-q="-1" aria-label="Меньше"' + (l.qty <= 1 ? ' disabled' : '') + '>' + icon('minus') + '</button><output>' + l.qty + '</output><button type="button" data-q="1" aria-label="Больше"' + (l.qty >= 10 ? ' disabled' : '') + '>' + icon('plus') + '</button></div>' +
          '<span class="price">' + rub(p.price * l.qty) + '</span></div></div>';
      }).join('') + '</div></div>' +

      (!API.enabled ? '<div class="card panel"><div class="panel-head"><h2><span class="n">' + (++n) + '</span>Контакты</h2></div><div class="fgrid">' +
        '<div class="f" data-f="name"><label for="f-name">Имя</label><input class="input" id="f-name" autocomplete="name" value="' + esc(form.name) + '"><span class="err-msg" hidden></span></div>' +
        '<div class="f" data-f="phone"><label for="f-phone">Телефон</label><input class="input" id="f-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 900 000-00-00" value="' + esc(form.phone) + '"><span class="err-msg" hidden></span></div>' +
        '<div class="f full" data-f="tg"><label for="f-tg">Telegram</label><div class="prefix"><span>@</span><input class="input" id="f-tg" autocomplete="off" autocapitalize="off" value="' + esc(form.tg) + '"></div><span class="err-msg" hidden></span></div></div></div>' : '') +
      (u && !profileOk(u) ? '<div class="notice notice-warn need-prof" data-f="prof">' + icon('user') + '<div><b>Заполните данные в кабинете</b>: имя и телефон берутся из него.</div><a class="btn btn-sm" href="#account">В профиль</a></div>' : '') +

      (t.stock ? '<div class="card panel"><div class="panel-head"><h2><span class="n">' + (++n) + '</span>' + (t.pre ? 'Получение в наличии' : 'Получение') + '</h2></div>' +
        '<div class="f" data-f="recv"><span class="lbl sr">Способ получения</span><div class="radios mini">' +
        radio('recv', 'city', form.recv, 'Авито Доставка', '') +
        radio('recv', 'courier', form.recv, 'Курьер', '') +
        radio('recv', 'pickup', form.recv, 'Самовывоз', '') +
        '</div><span class="err-msg" hidden></span></div>' +
        '<div class="f" data-f="recvCity"' + (form.recv === 'city' ? '' : ' hidden') + '><label for="f-recv-city">Город</label><input class="input" id="f-recv-city" autocomplete="address-level2" placeholder="Например, Москва" value="' + esc(form.recvCity) + '"><span class="err-msg" hidden></span></div>' +
        '<div class="f" data-f="recvAddr"' + (form.recv === 'courier' ? '' : ' hidden') + '><label for="f-recv-addr">Полный адрес</label><input class="input" id="f-recv-addr" autocomplete="street-address" placeholder="Город, улица, дом, квартира" value="' + esc(form.recvAddr) + '"><span class="err-msg" hidden></span></div></div>' : '') +

      (t.pre ? '<div class="card panel"><div class="panel-head"><h2><span class="n">' + (++n) + '</span>Предзаказ из Китая</h2><a class="link-btn" href="#info">Подробнее</a></div>' +
        '<div class="f" data-f="ship"><span class="lbl">Отправка со склада в Китае</span><div class="notice">' + icon('truck') + '<div><b>Фура</b>, 18-32 дня от склада. Стоимость доставки из Китая уже включена в стоимость.</div></div></div>' +
        '<div class="f" data-f="city"' + (form.preRecv && form.preRecv !== 'meet' ? '' : ' hidden') + '><label for="f-city">Город</label><input class="input" id="f-city" autocomplete="address-level2" placeholder="Например, Москва" value="' + esc(form.city) + '"><span class="err-msg" hidden></span></div>' +
        '<div class="f" data-f="preAddr"' + (form.preRecv === 'cdek' ? '' : ' hidden') + '><label for="f-pre-addr">Полный адрес</label><input class="input" id="f-pre-addr" autocomplete="street-address" placeholder="Город, улица, дом, квартира" value="' + esc(form.preAddr) + '"><span class="err-msg" hidden></span></div>' +
        '<div class="f" data-f="preRecv"><span class="lbl">Способ получения</span><div class="radios mini">' + radio('preRecv', 'avito', form.preRecv, 'Авито', '') + radio('preRecv', 'cdek', form.preRecv, 'СДЭК', '') + radio('preRecv', 'meet', form.preRecv, 'Встреча', '') + '</div><span class="err-msg" hidden></span></div>' +
        '<div class="f" data-f="ack"><div class="ack" id="ack"><div class="q"><span class="checkbox" id="ack-box" role="img" aria-label="Не подтверждено">' + icon('check') + '</span><div><b>Я прочитал(а) условия предзаказа</b> <a class="small" href="' + SHOP.preorderUrl + '" target="_blank" rel="noopener">Открыть</a></div></div>' +
        '<div class="ack-opts"><button type="button" class="yes" data-ack="yes" aria-pressed="' + (ack === 'yes') + '">Да, ознакомился(-ась)</button><button type="button" class="no" data-ack="no" aria-pressed="' + (ack === 'no') + '">Нет, ещё не успел(а)</button><button type="button" class="cancel" data-ack="cancel">Отказаться от оформления</button></div>' +
        '<div id="ack-hint"' + (ack === 'no' ? '' : ' hidden') + ' style="font-size:14px">Без подтверждения предзаказ не оформить. <a href="' + SHOP.preorderUrl + '" target="_blank" rel="noopener"><b>Открыть условия</b></a></div></div><span class="err-msg" hidden></span></div></div>' : '') +

      (t.stock && t.pre ? '<div class="card panel"><div class="panel-head"><h2><span class="n">' + (++n) + '</span>Как получить заказ</h2></div><div class="f" data-f="together"><div class="radios">' +
        radio('together', 'together', form.together, 'Всё вместе', 'Товар из наличия дождётся предзаказа, и вы получите всё сразу') +
        radio('together', 'separate', form.together, 'Раздельно', 'Сначала получите товары в наличии, а предзаказ позже, когда приедет из Китая') + '</div><span class="err-msg" hidden></span></div></div>' : '') +
      (API.enabled ? '<div class="card panel" id="tokpanel"><div class="panel-head"><h2><span class="n">' + (++n) + '</span>Ониксы и промокод</h2>' + (u ? '<span class="tok">' + tk() + num(u.balance) + '</span>' : '') + '</div>' +
        (u ? (t.maxTok > 0 ? '<div class="tokbox"><div class="tokrow"><span>Списать <b id="tok-n">' + num(t.tok) + '</b> <span id="tok-w">' + tokWord(t.tok) + '</span></span><b id="tok-rub">−' + rub(t.tokRub) + '</b></div>' +
            '<label class="sr" for="tok-range">Сколько ониксов списать</label><input class="range" id="tok-range" type="range" min="0" max="' + t.maxTok + '" step="1" value="' + t.tok + '">' +
            '<div class="tokrow"><span class="small">максимум ' + num(t.maxTok) + '</span><span class="tokq"><button type="button" data-tq="0">0</button><button type="button" data-tq="1">Максимум</button></span></div></div>'
            : (cartPromo && cartPromo.withTokens === false ? '<p class="small">Промокод ' + esc(cartPromo.code) + ' нельзя совмещать с ониксами.</p>' : '')) +
          (u.promos.length ? '<div class="promos">' + u.promos.map(function (pr) { return '<button type="button" class="ticket" data-promo="' + esc(pr.code) + '" aria-pressed="' + (!!cartPromo && cartPromo.code === pr.code) + '"><code>' + esc(pr.code) + '</code><span class="pct">−' + pctTxt(pr.pct) + '%</span>' + (pr.cat ? '<span class="small">на «' + esc(pr.catLabel) + '»</span>' : '') + '</button>'; }).join('') + '</div>' : '')
          : '<div class="guest-box">' + tk('lg') + '<div><b>Заказ оформляется из кабинета, войдите или создайте его</b></div></div><div class="acts"><button class="btn btn-sm btn-ghost" type="button" id="go-auth">' + icon('user') + 'Войти или создать аккаунт</button></div>') +
        '<div class="f"><label for="promo-in">Промокод</label><div class="promo-row"><input class="input" id="promo-in" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Ваш код" value="' + esc(cartPromo && !cartPromo.personal ? cartPromo.code : '') + '"><button class="btn btn-dark" type="button" id="promo-btn">' + (cartPromo && !cartPromo.personal ? 'Убрать' : 'Применить') + '</button></div><div id="promo-msg">' + (cartPromo ? (t.promoNoBase ? '<span class="promo-bad">Промокод ' + esc(cartPromo.code) + ' действует только на «' + esc(cartPromo.catLabel) + '»: таких товаров в корзине нет</span>' : '<span class="promo-ok">' + icon('check-circle') + 'Промокод ' + esc(cartPromo.code) + ': −' + pctTxt(cartPromo.pct) + '%' + (cartPromo.cat ? ' на «' + esc(cartPromo.catLabel) + '»' : '') + '</span>') : '') + '</div></div>' +
        (t.pack ? (t.packOk ? '<label class="pack-row"><input type="checkbox" id="use-pack"' + (usePack ? ' checked' : '') + '><span class="cbx">' + icon('check') + '</span><span><b>' + esc(t.pack.label) + ', применить к этому заказу</b><small>' + esc(t.pack.note) + '. Менеджер учтёт при расчёте упаковки.</small></span></label>'
          : '<p class="small pack-note">' + icon('info') + esc(t.pack.label) + ' (привилегия ' + esc(t.pack.level) + ') действует только для заказа с предзаказом из Китая.</p>') : '') +
        '</div>' : '') +
      '</div>' +

      '<aside class="card sumcard"><h2>Ваш заказ</h2>' +
      '<div class="sumrow"><span>Товаров: ' + t.cnt + ' шт.</span><b>' + rub(t.total) + '</b></div>' +
      (t.old > t.total ? '<div class="sumrow good"><span>Скидки на товары</span><b>−' + rub(t.old - t.total) + '</b></div>' : '') +
      '<div class="sumrow" id="sum-tok"' + (t.tok ? '' : ' hidden') + '><span>Ониксы</span><b>−' + rub(t.tokRub) + '</b></div>' +
      '<div class="sumrow good" id="sum-promo"' + (t.promoRub ? '' : ' hidden') + '><span>Промокод <span id="sum-promo-code">' + esc(t.promo) + '</span></span><b>−' + rub(t.promoRub) + '</b></div>' +
      '<div class="sumrow" id="sum-vip"' + (t.vipRub ? '' : ' hidden') + '><span>Приоритетный заказ</span><b>+' + rub(t.vipRub) + '</b></div>' +
      '<div class="sumtotal"><span>К оплате</span><b id="sum-pay">' + rub(t.toPay) + '</b></div>' +
      (API.enabled && !u ? '<button class="btn btn-block" type="submit" id="submit-btn">' + icon('user') + '<span>Войти, чтобы оформить</span></button>' : ((u && !u.phoneOk ? '<button class="ph-need ph-soft" type="button" id="ph-go2">' + icon('phone') + '<span>Подтвердите телефон в Telegram, чтобы получить приветственные ониксы и бонусы</span></button>' : '') + '<button class="btn btn-block" type="submit" id="submit-btn">' + icon('check-circle') + '<span>Оформить заказ</span></button>')) +
      '</aside></form>';

    // строки корзины
    $$('.line', v).forEach(function (row) {
      var l = lines[+row.getAttribute('data-k')];
      $$('[data-q]', row).forEach(function (b) { b.addEventListener('click', function () { l.qty = Math.max(1, Math.min(10, l.qty + +b.getAttribute('data-q'))); saveCart(); renderCart(); }); });
      var more = $('[data-more]', row); // в оформлении кнопки ⋮ нет
      if (more) more.addEventListener('click', function (e) { e.stopPropagation(); openCartMenu(l, this); });
    });
    $('#cart-clear', v).addEventListener('click', function () { confirmBox({ title: 'Очистить корзину?', text: 'Все выбранные товары будут убраны.', actions: [{ label: 'Оставить', cls: 'btn-ghost' }, { label: 'Очистить', cls: 'btn-danger', run: function () { cart = []; saveCart(); renderCart(); } }] }); });

    // ониксы и промокоды
    var ga = $('#go-auth', v); if (ga) ga.addEventListener('click', function () { requireAuth('cart'); });
    var range = $('#tok-range', v);
    function updSum() {
      var tt = totals(lines);
      if (range) { range.style.setProperty('--p', (tt.maxTok ? tt.tok / tt.maxTok * 100 : 0) + '%'); $('#tok-n').textContent = num(tt.tok); $('#tok-w').textContent = tokWord(tt.tok); $('#tok-rub').textContent = '−' + rub(tt.tokRub); }
      var st = $('#sum-tok'); st.hidden = !tt.tok; $('b', st).textContent = '−' + rub(tt.tokRub);
      var sp = $('#sum-promo'); sp.hidden = !tt.promoRub; $('b', sp).textContent = '−' + rub(tt.promoRub); $('#sum-promo-code').textContent = tt.promo;
      saveDraft();
      var sv = $('#sum-vip'); if (sv) { sv.hidden = !tt.vipRub; $('b', sv).textContent = '+' + rub(tt.vipRub); }
      var pay = $('#sum-pay'); pay.textContent = rub(tt.toPay); bump(pay);
    }
    if (range) {
      range.addEventListener('input', function () { tokUse = +range.value; updSum(); });
      $$('[data-tq]', v).forEach(function (b) { b.addEventListener('click', function () { var tt = totals(lines); tokUse = Math.floor(tt.maxTok * +b.getAttribute('data-tq')); range.value = tokUse; updSum(); }); });
      range.style.setProperty('--p', (t.maxTok ? t.tok / t.maxTok * 100 : 0) + '%');
    }
    $$('[data-promo]', v).forEach(function (b) {
      b.addEventListener('click', function () {
        var c = b.getAttribute('data-promo'), pr = u.promos.filter(function (x) { return x.code === c; })[0];
        cartPromo = cartPromo && cartPromo.code === c ? null : { code: c, pct: pr.pct, withTokens: true, personal: true, cat: pr.cat || '', catLabel: pr.catLabel || '' };
        renderCart();
      });
    });
    var pin = $('#promo-in', v), pbtn = $('#promo-btn', v);
    if (pin) {
      pin.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); pbtn.click(); } });
      pbtn.addEventListener('click', function () {
        if (cartPromo && !cartPromo.personal) { cartPromo = null; renderCart(); return; }
        var code = pin.value.trim().toUpperCase();
        var msg = $('#promo-msg', v);
        if (!code) { msg.innerHTML = '<span class="promo-bad">Введите промокод</span>'; pin.focus(); return; }
        busy(pbtn, true, 'Проверяем');
        API.call('checkPromo', { promo: code, phone: form.phone, useTokens: totals(lines).tok }).then(function (r) {
          busy(pbtn, false);
          if (!r.ok) { msg.innerHTML = '<span class="promo-bad">' + esc(r.error) + '</span>'; return; }
          cartPromo = { code: r.promo.code, pct: r.promo.pct, withTokens: r.promo.withTokens !== false, personal: !!r.promo.personal, cat: r.promo.cat || '', catLabel: r.promo.catLabel || '' };
          if (!cartPromo.withTokens) tokUse = 0;
          renderCart();
          toast('Промокод ' + cartPromo.code + ' применён: −' + pctTxt(cartPromo.pct) + '%' + (cartPromo.cat ? ' на «' + cartPromo.catLabel + '»' : ''));
        });
      });
    }

    var up = $('#use-pack', v); if (up) up.addEventListener('change', function () { usePack = up.checked; saveDraft(); });
    // анкета
    function bind(id, key) { var el = $('#' + id, v); if (!el) return; el.addEventListener('input', function () { form[key] = el.value; if (key === 'city' || key === 'recvCity') form.cityOwn = true; saveForm(); clearF(key); }); }
    var tl = $('#to-list', v); if (tl) tl.addEventListener('click', function () { cartStep = 'list'; renderCart(); window.scrollTo(0, 0); });
    var vp = $('#f-vip', v); if (vp) vp.addEventListener('change', function () { form.vip = vp.checked; saveForm(); updSum(); });
    bind('f-name', 'name'); bind('f-phone', 'phone'); bind('f-tg', 'tg'); bind('f-recv-city', 'recvCity'); bind('f-recv-addr', 'recvAddr'); bind('f-city', 'city'); bind('f-pre-addr', 'preAddr'); bind('f-comment', 'comment');
    var ph = $('#f-phone', v); if (ph) ph.addEventListener('blur', function () { var f = CORE.fmtPhone(ph.value); if (f && CORE.digits(f).length === 11) { ph.value = f; form.phone = f; saveForm(); } });
    var tg = $('#f-tg', v); if (tg) tg.addEventListener('blur', function () { var c = CORE.cleanTg(tg.value); tg.value = c; form.tg = c; saveForm(); });
    $$('input[type="radio"]', v).forEach(function (r) {
      r.addEventListener('change', function () {
        form[r.name] = r.value; saveForm(); clearF(r.name);
        if (r.name === 'recv') { var c = $('[data-f="recvCity"]', v), a = $('[data-f="recvAddr"]', v); if (c) c.hidden = r.value !== 'city'; if (a) a.hidden = r.value !== 'courier'; }
        if (r.name === 'preRecv') { var pc = $('[data-f="city"]', v), pa = $('[data-f="preAddr"]', v); if (pc) pc.hidden = r.value === 'meet'; if (pa) pa.hidden = r.value !== 'cdek'; }
      });
    });
    function setAck(val) {
      ack = val; saveDraft();
      $$('[data-ack]', v).forEach(function (b) { if (b.getAttribute('data-ack') !== 'cancel') b.setAttribute('aria-pressed', String(b.getAttribute('data-ack') === ack)); });
      var box = $('#ack-box', v); box.classList.toggle('on', ack === 'yes'); box.setAttribute('aria-label', ack === 'yes' ? 'Подтверждено' : 'Не подтверждено');
      $('#ack-hint', v).hidden = ack !== 'no';
      if (ack === 'yes') clearF('ack');
    }
    if (t.pre) {
      $$('[data-ack]', v).forEach(function (b) {
        b.addEventListener('click', function () {
          var a = b.getAttribute('data-ack');
          if (a !== 'cancel') { setAck(a); return; }
          confirmBox({
            title: 'Отказаться от оформления?', text: 'Можно убрать из корзины товары по предзаказу или вернуться к покупкам, корзина сохранится.',
            actions: [t.stock ? { label: 'Убрать предзаказ', cls: 'btn-ghost', run: function () { cart = cart.filter(function (l) { return !BY_ID[l.id] || BY_ID[l.id].status !== 'preorder'; }); ack = null; saveCart(); renderCart(); toast('Товары по предзаказу убраны из корзины'); } }
              : { label: 'Очистить корзину', cls: 'btn-ghost', run: function () { cart = []; ack = null; saveCart(); renderCart(); } },
            { label: 'Вернуться в каталог', cls: 'btn-danger', run: function () { ack = null; go('catalog'); } }]
          });
        });
      });
    }

    var na = $('#need-acc', v); if (na) na.addEventListener('click', function () { requireAuth('cart'); });
    $('#checkout', v).addEventListener('submit', function (e) {
      e.preventDefault();
      if (API.enabled && !acct.user) { requireAuth('cart'); return; }
      var tt = totals(lines);
      var errs = validateForm(tt.stock, tt.pre);
      if (errs.length) {
        errs.forEach(function (x) { setF(x[0], x[1]); });
        var first = $('[data-f="' + errs[0][0] + '"]', v);
        if (first) { first.scrollIntoView({ behavior: 'smooth', block: 'center' }); var inp = $('input,textarea,button', first); if (inp) setTimeout(function () { inp.focus({ preventScroll: true }); }, 350); }
        toast(errs.length === 1 ? errs[0][1] : 'Заполните отмеченные поля: ' + errs.length, null, 'warn');
        return;
      }
      // город должен существовать: проверяем перед отправкой
      var cityChecks = [];
      if (tt.stock && form.recv === 'city') cityChecks.push(['recvCity', form.recvCity]);
      if (tt.pre && form.preRecv && form.preRecv !== 'meet') cityChecks.push(['city', form.city]);
      var sbtn = $('#submit-btn', v); if (sbtn) sbtn.disabled = true;
      Promise.all(cityChecks.map(function (c) { return verifyCity(c[1]); })).then(function (rs) {
        if (sbtn) sbtn.disabled = false;
        var bi = -1; rs.forEach(function (r, i) { if (!r.ok) { setF(cityChecks[i][0], 'Не нашли такой город. Проверьте название'); if (bi < 0) bi = i; } });
        if (bi >= 0) { var fb = $('[data-f="' + cityChecks[bi][0] + '"]', v); if (fb) fb.scrollIntoView({ behavior: 'smooth', block: 'center' }); toast('Не нашли такой город. Проверьте название', null, 'warn'); return; }
        submitOrder(lines, tt, sbtn);
      });
    });
  }
  function setF(key, msg) { var f = $('[data-f="' + key + '"]'); if (!f) return; f.classList.add('err'); var m = $('.err-msg', f); if (m) { m.textContent = msg; m.hidden = false; } }
  function clearF(key) { var f = $('[data-f="' + key + '"]'); if (!f) return; f.classList.remove('err'); var m = $('.err-msg', f); if (m) m.hidden = true; }
  function profileOk(u) { return !!u && String(u.name || '').trim().length >= 2 && CORE.digits(u.phone || '').length >= 10; }
  function validateForm(hasStock, hasPre) {
    var e = [];
    var u0 = acct.user;
    if (u0) { if (!profileOk(u0)) e.push(['prof', 'Заполните в кабинете имя и телефон']); }
    else {
      if (form.name.trim().length < 2) e.push(['name', 'Укажите имя']);
      var d = CORE.digits(form.phone); if (d.length < 10 || d.length > 15) e.push(['phone', 'Укажите телефон, например +7 900 000-00-00']);
      var t = CORE.cleanTg(form.tg); if (t && !/^[A-Za-z0-9_]{4,32}$/.test(t)) e.push(['tg', 'Username: латиница, цифры и «_», от 4 символов']);
    }
    if (hasStock && hasPre && !form.together) e.push(['together', 'Выберите: получить всё вместе или раздельно']);
    if (hasStock) { if (!form.recv) e.push(['recv', 'Выберите способ получения']); else if (form.recv === 'city' && form.recvCity.trim().length < 2) e.push(['recvCity', 'Укажите город']); else if (form.recv === 'courier' && form.recvAddr.trim().length < 5) e.push(['recvAddr', 'Укажите полный адрес']); }
    if (hasPre) {
      form.ship = 'truck';
      if (!form.preRecv) e.push(['preRecv', 'Выберите способ получения']);
      else if (form.preRecv !== 'meet' && form.city.trim().length < 2) e.push(['city', 'Укажите город']);
      else if (form.preRecv === 'cdek' && form.preAddr.trim().length < 5) e.push(['preAddr', 'Укажите полный адрес']);
      if (ack !== 'yes') e.push(['ack', ack === 'no' ? 'Прочитайте условия предзаказа и подтвердите' : 'Подтвердите, что прочитали условия предзаказа']);
    }
    return e;
  }
  function itemsPayload(lines) {
    return lines.map(function (l) { var p = BY_ID[l.id]; return { id: l.id, size: l.size, color: l.color, photo: l.photo, qty: l.qty, note: l.note, title: p.title, price: p.price, status: p.status, link: p.link }; });
  }
  function offlineOrder(lines, tt) {
    var db = { product: function (id) { return BY_ID[id] || null; }, catalogReady: function () { return true; } };
    var built = CORE.buildLines(db, itemsPayload(lines));
    var no; do { no = CORE.offlineNo(Date.now(), Math.random); } while (localOrders.some(function (o) { return o.no === no; })); // eslint-disable-line no-loop-func
    var at = Date.now(), f = Object.assign({}, form, { ack: ack === 'yes' });
    var text = CORE.orderText({ no: no, at: at, f: f, lines: built.lines, total: tt.total, tokens: 0, tokenRub: 0, promo: '', promoRub: 0, toPay: tt.total, user: null });
    return { no: no, at: at, text: text, items: built.lines.map(function (l) { return { id: l.id, title: l.title, qty: l.qty, price: l.price, size: l.size, color: l.color, photo: l.photo, thumb: l.thumb }; }), count: tt.cnt, total: tt.total, tokens: 0, tokenRub: 0, promo: '', promoRub: 0, toPay: tt.total };
  }
  function submitOrder(lines, tt, btn) {
    var finish = function (order, opt) {
      order.offline = !!opt.offline;
      if (order.status && !order.stages) { order.stages = CORE.stagesFor(order.kind); order.active = true; }
      localOrders = [order].concat(localOrders.filter(function (o) { return o.no !== order.no; })).slice(0, 50);
      store.set('orders', localOrders);
      cart = cart.filter(function (l) { return lines.indexOf(l) < 0; }); ack = null; tokUse = 0; cartPromo = null; usePack = true; cartStep = 'list'; saveCart();
      form.comment = ''; form.vip = false; form.together = ''; saveForm();
      renderCart();
      showReceipt(order, { fresh: true });
      confetti(120);
    };
    if (!API.enabled) { finish(offlineOrder(lines, tt), { offline: true }); return; }
    busy(btn, true, 'Отправляем…');
    API.call('order', { items: itemsPayload(lines), form: Object.assign({}, form, { ack: ack === 'yes' }), useTokens: tt.tok, promo: tt.promo, usePack: usePack }).then(function (r) {
      if (r.ok) { if (r.user) setUser(r.user); finish(r.order, {}); return; }
      busy(btn, false);
      if (r.needAccount) { toast(r.error, null, 'warn'); API.setSession(''); setUser(null); requireAuth('cart'); return; }
      if (r.needPhone) { phoneModal(); return; }
      if (r.network) { confirmBox({ title: 'Сервер не отвечает', text: 'Проверьте интернет и нажмите «Оформить заказ» ещё раз. Корзина сохранена. Если не получается: напишите менеджеру.', actions: [{ label: 'Хорошо', cls: 'btn' }, { label: 'Написать менеджеру', cls: 'btn-ghost', run: function () { window.open(SHOP.managerUrl, '_blank', 'noopener'); } }] }); return; }
      toast(r.error || 'Не получилось оформить заказ', null, 'warn');
      if (/промокод/i.test(r.error || '')) { cartPromo = null; renderCart(); }
    });
  }

  function stPill(o) {
    if (!o.status) return '';
    var cls = o.status === 'Получен' ? 'st-final' : o.status === 'Отменён' ? 'st-off' : o.status === 'Принят' ? 'st-new' : '';
    return '<span class="st-pill ' + cls + '">' + esc(o.status) + '</span>';
  }
  function timeline(o) {
    var stages = o.stages || [], at = stages.indexOf(o.status);
    if (!stages.length) return '';
    if (o.status === 'Отменён') return '<div class="notice notice-warn">' + icon('alert') + '<div>Заказ отменён. Вопросы: менеджеру <a href="' + SHOP.managerUrl + '" target="_blank" rel="noopener">@' + SHOP.manager + '</a>.</div></div>';
    var notes = RULES.stageNotes || {};
    return '<ol class="timeline">' + stages.map(function (s, i) {
      var cls = i < at || (i === at && i === stages.length - 1) ? 'done' : i === at ? 'now' : '';
      return '<li class="' + cls + '"><span class="dotc"><span class="dot">' + icon('check') + '</span>' + (i < stages.length - 1 ? '<span class="lnk"></span>' : '') + '</span><span class="tx"><b>' + esc(s) + '</b>' + (notes[s] ? '<small>' + esc(notes[s]) + '</small>' : '') + '</span></li>';
    }).join('') + '</ol>';
  }
  // окно заказа: «трекер посылки» (номер, статус по шагам, состав заказа раскрывается)
  function rvTimeline(o) {
    var stages = o.stages || [], at = stages.indexOf(o.status), notes = RULES.stageNotes || {};
    if (o.status === 'Отменён') return '<div class="notice notice-warn">' + icon('alert') + '<div>Заказ отменён. Вопросы: менеджеру <a href="' + SHOP.managerUrl + '" target="_blank" rel="noopener">@' + SHOP.manager + '</a>.</div></div>';
    return '<ol class="rv-tl">' + stages.map(function (s, i) {
      var done = i < at || (i === at && i === stages.length - 1), cls = done ? 'done' : i === at ? 'now' : '';
      return '<li class="' + cls + '"><span class="rv-dt">' + (done ? icon('check') : (i + 1)) + '</span><span class="rv-tx"><b>' + esc(s) + '</b>' + (notes[s] ? '<small>' + esc(notes[s]) + '</small>' : '') + '</span></li>';
    }).join('') + '</ol>';
  }
  function receiptHtml(o, open) {
    var thumbs = (o.items || []).map(function (it) { var id = it.photo || it.thumb; return id ? '<img src="' + thumb(id) + '" alt="' + esc(it.title) + '" loading="lazy">' : ''; }).join('');
    var hasSt = o.stages && o.stages.length;
    var status = hasSt ? rvTimeline(o) : (o.offline ? '<div class="rc-status todo">' + icon('send') + '<span>Сервер недоступен: напишите менеджеру номер заказа.</span></div>'
      : '<div class="rc-status ok">' + icon('check-circle') + '<span>Заказ у менеджера. Он свяжется с вами в Telegram или по телефону.</span></div>');
    return '<div class="rv-card"><div class="rv-no"><div><span class="rv-l">Номер заказа</span><b>' + esc(o.no) + '</b></div><button class="rv-cp" type="button" data-copy="' + esc(o.no) + '">' + icon('copy') + 'Копировать</button></div>' +
      '<p class="rv-meta"><span>' + esc(fmtAt(o.at)) + '</span></p>' + status + '</div>' +
      '<details class="rv-det"' + (open ? ' open' : '') + '><summary>Что в заказе' + icon('chevron-down') + '</summary><div class="rv-in">' + (thumbs ? '<div class="rv-th">' + thumbs + '</div>' : '') +
      '<div class="rc-row"><span>Товаров: ' + (o.count || 0) + ' шт.</span><b>' + rub(o.total || 0) + '</b></div>' +
      (o.tokens ? '<div class="rc-row"><span>Списано ' + num(o.tokens) + ' ' + tokWord(o.tokens) + '</span><b>−' + rub(o.tokenRub) + '</b></div>' : '') +
      (o.promoRub ? '<div class="rc-row"><span>Промокод ' + esc(o.promo) + '</span><b>−' + rub(o.promoRub) + '</b></div>' : '') +
      '<div class="rc-row total"><span>К оплате</span><b>' + rub(o.toPay != null ? o.toPay : o.total) + '</b></div></div></details>';
  }
  function showReceipt(o, opt) {
    opt = opt || {};
    $('#toasts').innerHTML = '';
    var md = openModal(modalHead(opt.fresh ? 'Заказ оформлен' : 'Заказ ' + o.no) + receiptHtml(o, !!opt.fresh) +
      '<div class="send-row">' + (o.offline ? '<a class="btn" href="https://t.me/share/url?url=' + encodeURIComponent(location.href.split('#')[0]) + '&text=' + encodeURIComponent(o.text || ('Заказ ' + o.no)) + '" target="_blank" rel="noopener">' + icon('send') + 'Отправить менеджеру</a>' : '<a class="btn" href="#orders" data-close>' + icon('receipt') + 'Мои заказы</a>') +
      '<a class="btn btn-ghost" href="' + SHOP.managerUrl + '" target="_blank" rel="noopener">' + icon('chat') + 'Написать менеджеру</a></div>', { cls: 'receipt-modal' });
    $$('a[data-close]', md).forEach(function (a) { a.addEventListener('click', function () { setTimeout(function () { go('orders'); }, 0); }); });
  }

  // ------------------------------------------------------------ мои заказы
  function allOrders() {
    var list = [];
    // вошли в кабинет, история только с сервера; заказы, сохранённые в этом браузере раньше, показываем лишь без входа
    if (acct.user) return acct.user.orders.slice();
    localOrders.forEach(function (o) { list.push(o); });
    return list;
  }
  function orderCard(o, i) {
    var its = o.items || [];
    var oi = function (it, cls, more) { var id = it.photo || it.thumb; return '<a class="oi' + cls + '"' + (more ? ' data-more="+' + more + '"' : '') + ' href="#p-' + esc(it.id) + '" title="' + esc(it.title) + '">' + (id ? '<img src="' + thumb(id) + '" alt="' + esc(it.title) + '" loading="lazy">' : '') + (it.qty > 1 && !more ? '<i>×' + it.qty + '</i>' : '') + '</a>'; };
    var pics = its.length ? '<div class="ord-pics">' + oi(its[0], ' big') + (its.length > 1 ? '<div class="col">' + oi(its[1], '', 0) + (its.length > 2 ? oi(its[2], '', its.length > 3 ? its.length - 3 : 0) : '') + '</div>' : '') + '</div>' : '';
    return '<article class="card order" data-o="' + i + '"><div class="ord-row">' + pics + '<div class="ord-info"><div class="ord-l1"><span class="order-no">№ ' + esc(o.no) + '</span>' + stPill(o) + '</div><p class="date">' + esc(fmtAt(o.at)) + '</p><div class="ord-sum">' + rub(o.toPay != null ? o.toPay : o.total) + '</div>' + '</div></div>' +
      ((o.photos || []).length ? '<div class="ord-photos">' + icon('camera') + '<b>Фотоотчёт</b>' + o.photos.map(function (l, k) { return '<a class="chip" href="' + esc(l) + '" target="_blank" rel="noopener">Фото ' + (k + 1) + '</a>'; }).join('') + '</div>' : '') +
      '<div class="acts"><button class="btn btn-sm" type="button" data-open>' + icon('receipt') + (o.stages ? 'Статус и чек' : 'Чек') + '</button><button class="btn btn-ghost btn-sm" type="button" data-repeat>' + icon('refresh') + 'Повторить</button>' + reviewBtn(o) + (canCancel(o) ? '<button class="btn ord-cancel" type="button" data-cancel>' + icon('x') + 'Отменить заказ</button>' : '') + '</div>' + cancelHint(o) + '</article>';
  }
  /* пока заказ не «Принят», кнопки отмены нет: объясняем почему и куда писать */
  function cancelHint(o) {
    var st = String((o && o.status) || 'Принят');
    if (!API.enabled || !acct.user || !o || st === 'Принят' || st === 'Получен' || st === 'Отменён') return '';
    return '<p class="ord-nocancel">' + icon('info') + '<span>Заказ уже в работе, отмена недоступна. Если что-то нужно изменить, <a href="' + esc(SHOP.managerUrl) + '" target="_blank" rel="noopener">напишите менеджеру</a>.</span></p>';
  }
  /* отменить можно только свой заказ из кабинета и только пока он «Принят»; окончательно решает сервер */
  function canCancel(o) { return !!(API.enabled && acct.user && o && o.no && String(o.status || 'Принят') === 'Принят'); }
  var cancelBusy = false;
  function cancelOrderUi(o, btn) {
    if (cancelBusy) return;
    var redraw = function () { if (current === 'orders') renderOrders(); else if (current === 'account') renderAccount(); };
    confirmBox({ icon: 'x', tone: 'info', title: 'Отменить заказ ' + o.no + '?', text: 'Заказ отменится сразу, вернуть его потом не получится. Ониксы, если вы ими платили, вернутся на баланс.',
      actions: [{ label: 'Да, отменить', cls: 'btn-ghost ord-cancel-yes', run: function () {
        if (cancelBusy) return; cancelBusy = true; if (btn) busy(btn, true);
        API.call('cancelOrder', { no: o.no }).then(function (r) {
          cancelBusy = false; if (btn && btn.isConnected) busy(btn, false);
          if (r && r.ok) { if (r.user) setUser(r.user); toast('Заказ ' + o.no + ' отменён'); redraw(); return; }
          if (r && r.already) { API.call('me').then(function (m) { if (m && m.ok && m.user) setUser(m.user); redraw(); }); toast('Заказ ' + o.no + ' уже отменён'); return; }
          if (r && r.status) {
            API.call('me').then(function (m) { if (m && m.ok && m.user) { setUser(m.user); redraw(); } });
            confirmBox({ icon: 'info', tone: 'info', title: 'Отменить уже нельзя', text: r.error, actions: [{ label: 'Написать менеджеру', icon: 'send', cls: 'btn-ghost', run: function () { window.open(SHOP.managerUrl, '_blank', 'noopener'); } }, { label: 'Понятно', cls: 'btn' }] });
            return;
          }
          toast((r && r.error) || 'Не получилось отменить. Попробуйте ещё раз', null, 'warn');
        });
      } }, { label: 'Оставить заказ', cls: 'btn' }] });
  }
  function bindOrders(root, list) {
    $$('.order', root).forEach(function (el) {
      var o = list[+el.getAttribute('data-o')];
      $('[data-open]', el).addEventListener('click', function () { showReceipt(o); });
      var rv = $('[data-review]', el); if (rv) rv.addEventListener('click', function () { reviewModal(o); });
      var cb = $('[data-cancel]', el); if (cb) cb.addEventListener('click', function () { cancelOrderUi(o, cb); });
      $('[data-repeat]', el).addEventListener('click', function () {
        var added = 0, missing = 0;
        (o.items || []).forEach(function (it) { if (orderable(BY_ID[it.id])) { addToCart({ id: it.id, size: it.size || null, color: it.color || null, photo: it.photo || null, qty: it.qty, note: '' }); added++; } else missing++; });
        if (added) { toast(missing ? 'Добавлено. Сейчас недоступны: ' + missing : 'Товары снова в корзине'); go('cart'); } else toast('Этих товаров сейчас нет в наличии', null, 'warn');
      });
    });
  }
  function renderOrders() {
    var v = $('#v-orders'), list = allOrders();
    var head = backBar('ord-back', 'Назад') + '<div class="view-head"><div><h1>Мои заказы</h1>' + '</div>' + (API.enabled && !acct.user ? '<a class="btn btn-ghost" href="#account">' + icon('user') + 'Войти</a>' : '') + '</div>';
    if (!list.length) { v.innerHTML = head + '<div class="empty"><span class="ico">' + icon('receipt') + '</span><h3>Заказов пока нет</h3><p>Здесь будут номера заказов, статусы и суммы.</p><a class="btn" href="#catalog">' + icon('grid') + 'Перейти в каталог</a></div>'; bindBack('ord-back', 'account', v); return; }
    var act = [], hist = [];
    list.forEach(function (o, i) { (isDoneOrder(o) ? hist : act).push(orderCard(o, i)); });
    v.innerHTML = head +
      (act.length ? '<h2 class="sec-h">Активные заказы</h2><div class="orders">' + act.join('') + '</div>' : '<div class="notice notice-info" style="margin-bottom:12px">' + icon('check-circle') + '<div>Активных заказов нет. Завершённые лежат в «Истории заказов» ниже, любой можно повторить в один клик.</div></div>') +
      (hist.length ? '<details class="hist"' + (act.length ? '' : ' open') + '><summary>' + icon('receipt') + '<span>История заказов</span><b>' + hist.length + '</b>' + icon('chevron-down') + '</summary><div class="orders">' + hist.join('') + '</div></details>' : '');
    bindBack('ord-back', 'account', v);
    bindOrders(v, list);
  }
  function isDoneOrder(o) { return RULES.finalStages.indexOf(o.status) >= 0; }

  // ------------------------------------------------------------ избранное
  function renderFavorites() {
    var v = $('#v-favorites'), list = favs.map(function (id) { return BY_ID[id]; }).filter(Boolean);
    v.innerHTML = '<div class="view-head"><div><h1>Избранное</h1><p class="muted">' + (list.length ? '' : 'Сохраняйте понравившееся, чтобы вернуться позже') + '</p></div></div>' +
      (list.length && acct.user ? '<div class="fav-watch">' + icon('bell') + '<span>' + (acct.user.tgOn ? 'Сообщим в Telegram, если вещь из избранного подешевеет' : 'Подключите Telegram в кабинете, сообщим, если вещь из избранного подешевеет') + '</span></div>' : '') +
      (list.length ? grid(list) : '<div class="empty fav-empty"><span class="ico">' + icon('heart') + '</span><h3>Пока пусто</h3><a class="btn" href="#catalog">Перейти в каталог</a></div>');
  }

  // ------------------------------------------------------------ коды на почту
  var resendAt = 0;
  function codeHint(r) { return r.demoCode ? '<div class="demo-code">Демо: письма не отправляются, ваш код <b>' + esc(r.demoCode) + '</b></div>' : ''; }
  function sendCode(purpose, email, btn, out) {
    if (Date.now() < resendAt) { toast('Повторно можно через ' + Math.ceil((resendAt - Date.now()) / 1000) + ' с', null, 'warn'); return Promise.resolve(null); }
    busy(btn, true, 'Отправляем');
    return API.call('sendCode', { purpose: purpose, email: email }).then(function (r) {
      busy(btn, false);
      if (!r.ok) { if (out) { out.innerHTML = '<div class="form-err">' + esc(r.error) + '</div>'; } else toast(r.error, null, 'warn'); return null; }
      resendAt = Date.now() + 60000;
      if (out) out.innerHTML = '<div class="form-ok">Код отправлен на ' + esc(r.email) + '. Проверьте папку «Спам», если письма нет.</div>' + codeHint(r);
      return r;
    });
  }

  // ------------------------------------------------------------ кабинет
  var authTab = 'register', regSent = false;
  // При тихом обновлении профиля сохраняем раскрытие только для того же пользователя.
  function achvTile(u) {
    var prev = $('#ach-toggle');
    var expanded = !!prev && prev.dataset.owner === String(u.id) && prev.getAttribute('aria-expanded') === 'true';
    var have = Array.isArray(u.achv) ? u.achv : [];
    var n = RULES.achv.filter(function (a) { return have.indexOf(a.id) >= 0; }).length;
    return '<div class="card tile c12 ach-box">' +
      '<button class="rowl ach-toggle" type="button" id="ach-toggle" data-owner="' + esc(String(u.id)) + '" aria-controls="ach-list" aria-expanded="' + expanded + '">' +
      '<span class="ic">' + icon('trophy') + '</span><span class="tx">Достижения</span>' +
      '<span class="val">' + n + ' из ' + RULES.achv.length + '</span>' + icon('chevron-right') + '</button>' +
      '<div class="ach-panel" id="ach-list" aria-hidden="' + !expanded + '"' + (expanded ? '' : ' inert') + '><div class="ach-clip"><div class="achv" role="list">' +
      RULES.achv.map(function (a) {
        var on = have.indexOf(a.id) >= 0;
        var fr = RULES.frames.find(function (f) { return f.id === a.frame; });
        return '<div class="ach' + (on ? ' on' : '') + '" role="listitem">' +
          '<span class="ach-i" role="img" aria-label="' + (on ? 'Получено' : 'Пока закрыто') + '">' + icon(on ? a.ic : 'lock') + '</span>' +
          '<b>' + esc(a.name) + '</b><small>' + esc(a.d) + '</small>' +
          (fr ? '<span class="ach-fr" title="Рамка «' + esc(fr.name) + '»">' + icon('frame') + '<span>Рамка «' + esc(fr.name) + '»</span></span>' : '') + '</div>';
      }).join('') + '</div></div></div></div>';
  }
  function toggleAchievements() {
    var open = this.getAttribute('aria-expanded') !== 'true';
    var panel = $('#ach-list');
    this.setAttribute('aria-expanded', String(open));
    panel.setAttribute('aria-hidden', String(!open));
    panel.toggleAttribute('inert', !open);
  }
  function achvNews(u) {
    if (!u || !u.achv) return;
    var seen = store.get('achvSeen:' + u.id, null);
    if (seen === null) { store.set('achvSeen:' + u.id, u.achv); return; }
    var fresh = u.achv.filter(function (x) { return seen.indexOf(x) < 0; });
    if (!fresh.length) return;
    store.set('achvSeen:' + u.id, u.achv);
    var a = RULES.achv.filter(function (x) { return x.id === fresh[0]; })[0];
    if (a) setTimeout(function () { reward('Новое достижение: «' + a.name + '»' + (a.frame ? ', и новая рамка для аватара' : '')); }, 1200);
  }
  function renderAccount() {
    var v = $('#v-account');
    if (!API.enabled) { v.innerHTML = '<div class="empty"><span class="ico">' + icon('user') + '</span><h3>Личный кабинет скоро появится</h3><p>Пока заказы хранятся в браузере.</p><a class="btn" href="#orders">Мои заказы</a></div>'; return; }
    if (!acct.ready) { v.innerHTML = '<div class="empty"><span class="ico"><span class="spinner"></span></span><h3>Загружаем кабинет…</h3></div>'; return; }
    if (!acct.user) return renderAuth(v);
    renderDash(v);
  }
  function authSide() {
    var R = RULES.reward;
    return '<div class="auth-side"><h2>Что даёт аккаунт</h2><ul>' +
      '<li>' + tk('lg') + '<span><b>+' + R.register + ' ониксов</b> сразу за регистрацию</span></li>' +
      '<li>' + tk('lg') + '<span>Ониксами и промокодом можно оплатить <b>до 12%</b> заказа, 1 оникс равен 0,3 ₽</span></li>' +
      '<li>' + tk('lg') + '<span><b>Ежедневные задания</b>: по 1 ониксу, и до ' + RULES.levels[4].streak + ' за 7 дней подряд</span></li>' +
      '<li>' + tk('lg') + '<span><b>Программа лояльности</b>: Бронза → Серебро → Золото → Платина → Алмаз</span></li>' +
      '<li>' + tk('lg') + '<span><b>Посылка</b>: ониксы, промокоды, рамки для аватара</span></li>' +
      '<li>' + tk('lg') + '<span><b>Статусы заказов</b>: от выкупа в Китае до получения</span></li>' +
      '<li>' + tk('lg') + '<span><b>+' + R.referrer + ' ониксов</b> за друга, когда он получит первый заказ</span></li>' +
      '</ul><p class="small" style="color:var(--navy-ink-2)">Пароль хранится в зашифрованном виде. Почта нужна, чтобы восстановить пароль.</p></div>';
  }
  function renderAuth(v) {
    var ref = store.get('ref', ''), R = RULES.reward, val = function (id) { var el = $('#' + id, v); return el ? el.value.trim() : ''; };
    var refBanner = ref ? '<div class="form-ok">' + icon('gift') + ' Вас пригласил друг: при регистрации +' + R.refFriend + ' ониксов сверху.</div>' : '';
    var body;
    if (authTab === 'register') {
      body = '<form id="auth-form" novalidate style="display:grid;gap:14px">' + refBanner +
        '<div class="fgrid"><div class="f"><label for="a-name">Имя</label><input class="input" id="a-name" autocomplete="name" placeholder="Как к вам обращаться" value="' + esc(form.name) + '"></div>' +
        '<div class="f"><label for="a-login">Логин</label><input class="input" id="a-login" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="латиница, от 3 символов"></div>' +
        '<div class="f full"><label for="a-email">Почта</label><input class="input" id="a-email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="name@mail.ru"><span class="hint">Пришлём код подтверждения. Через почту можно восстановить пароль.</span></div>' +
        '<div class="f"><label for="a-phone">Телефон</label><input class="input" id="a-phone" type="tel" autocomplete="tel" placeholder="+7 900 000-00-00" value="' + esc(form.phone) + '"></div>' +
        '<div class="f"><label for="a-tg">Telegram <span class="opt-l">желательно</span></label><div class="prefix"><span>@</span><input class="input" id="a-tg" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="username" value="' + esc(form.tg) + '"></div></div>' +
        '<div class="f full"><label for="a-pass">Пароль</label><div class="pass"><input class="input" id="a-pass" type="password" autocomplete="new-password" placeholder="не короче 6 символов"><button type="button" data-eye aria-label="Показать пароль">' + icon('eye') + '</button></div></div>' +
        '<div class="f full"><label for="a-ref">Код друга <span class="opt-l">по желанию, даёт +' + R.refFriend + ' ониксов</span></label><input class="input" id="a-ref" autocapitalize="characters" spellcheck="false" placeholder="Например, K7Q2MX" value="' + esc(ref) + '"></div>' +
        '<div class="f full" id="code-box"' + (regSent ? '' : ' hidden') + '><label for="a-code">Код из письма</label><input class="input code" id="a-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 цифр"><button class="link-btn" type="button" id="resend" style="justify-self:start">Отправить код ещё раз</button></div></div>' +
        '<div id="code-msg"></div><div class="form-err" id="auth-err" hidden></div>' +
        '<button class="btn btn-block" type="submit" id="auth-btn">' + (regSent ? icon('gift') + 'Подтвердить и получить ' + R.register + ' ониксов' : icon('mail') + 'Получить код на почту') + '</button></form>';
    } else if (authTab === 'login') {
      body = '<form id="auth-form" novalidate style="display:grid;gap:14px">' +
        '<div class="f"><label for="a-login">Логин или почта</label><input class="input" id="a-login" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="логин или name@mail.ru"></div>' +
        '<div class="f"><label for="a-pass">Пароль</label><div class="pass"><input class="input" id="a-pass" type="password" autocomplete="current-password" placeholder="пароль"><button type="button" data-eye aria-label="Показать пароль">' + icon('eye') + '</button></div></div>' +
        '<button class="link-btn" type="button" id="to-reset" style="justify-self:start">Забыли пароль?</button>' +
        '<div class="form-err" id="auth-err" hidden></div><button class="btn btn-block" type="submit" id="auth-btn">' + icon('key') + 'Войти</button></form>';
    } else {
      body = '<form id="auth-form" novalidate style="display:grid;gap:14px"><p class="muted">Пришлём код на почту, указанную при регистрации, и вы зададите новый пароль.</p>' +
        '<div class="f"><label for="a-email">Почта</label><div class="promo-row"><input class="input" id="a-email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="name@mail.ru" style="text-transform:none;letter-spacing:0;font-weight:500"><button class="btn btn-dark" type="button" id="send-reset">Код</button></div></div>' +
        '<div id="code-msg"></div>' +
        '<div class="f"><label for="a-code">Код из письма</label><input class="input code" id="a-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 цифр"></div>' +
        '<div class="f"><label for="a-pass">Новый пароль</label><div class="pass"><input class="input" id="a-pass" type="password" autocomplete="new-password" placeholder="не короче 6 символов"><button type="button" data-eye aria-label="Показать пароль">' + icon('eye') + '</button></div></div>' +
        '<div class="form-err" id="auth-err" hidden></div><button class="btn btn-block" type="submit" id="auth-btn">' + icon('key') + 'Сохранить и войти</button><button class="link-btn" type="button" id="to-login" style="justify-self:start">Вернуться ко входу</button></form>';
    }
    v.innerHTML = '<div class="view-head"><div><span class="eyebrow">Личный кабинет</span><h1>' + (authTab === 'login' ? 'Вход в аккаунт' : authTab === 'reset' ? 'Восстановление пароля' : 'Создайте аккаунт') + '</h1></div></div>' +
      '<div class="auth"><div class="card auth-card">' + (authTab !== 'reset' ? '<div class="auth-tabs" role="tablist"><button type="button" role="tab" data-t="register" aria-selected="' + (authTab === 'register') + '">Регистрация</button><button type="button" role="tab" data-t="login" aria-selected="' + (authTab === 'login') + '">Вход</button></div>' : '') + body + '</div>' + authSide() + '</div>';
    $$('[data-t]', v).forEach(function (b) { b.addEventListener('click', function () { authTab = b.getAttribute('data-t'); renderAuth(v); }); });
    $$('[data-eye]', v).forEach(function (b) { b.addEventListener('click', function () { var i = b.previousElementSibling; var show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.innerHTML = icon(show ? 'eye-off' : 'eye'); }); });
    var toReset = $('#to-reset', v); if (toReset) toReset.addEventListener('click', function () { authTab = 'reset'; renderAuth(v); });
    var toLogin = $('#to-login', v); if (toLogin) toLogin.addEventListener('click', function () { authTab = 'login'; renderAuth(v); });
    var err = $('#auth-err', v), btn = $('#auth-btn', v), out = $('#code-msg', v);
    function fail(m) { err.textContent = m; err.hidden = false; }
    function regPayload() { return { name: val('a-name'), login: val('a-login'), email: val('a-email'), phone: val('a-phone'), tg: val('a-tg'), password: $('#a-pass', v).value, ref: val('a-ref'), code: val('a-code') }; }
    function preCheck(p) {
      if (p.name.length < 2) return 'Укажите имя';
      if (!/^[a-z0-9_.]{3,20}$/i.test(p.login)) return 'Логин: от 3 до 20 символов, латиница, цифры, точка или «_»';
      if (!CORE.validEmail(p.email.toLowerCase())) return 'Укажите почту, например name@mail.ru';
      var d = CORE.digits(p.phone); if (d.length < 10 || d.length > 15) return 'Укажите телефон';
      if (p.password.length < 6) return 'Пароль: не короче 6 символов';
      return null;
    }
    var rs = $('#resend', v); if (rs) rs.addEventListener('click', function () { var p = regPayload(); sendCode('register', p.email, rs, out); });
    var sr = $('#send-reset', v); if (sr) sr.addEventListener('click', function () { var e = val('a-email'); if (!CORE.validEmail(e.toLowerCase())) { fail('Проверьте почту'); return; } err.hidden = true; sendCode('reset', e, sr, out).then(function (r) { if (r) $('#a-code', v).focus(); }); });
    $('#auth-form', v).addEventListener('submit', function (e) {
      e.preventDefault(); err.hidden = true;
      if (authTab === 'register') {
        var p = regPayload(), bad = preCheck(p); if (bad) { fail(bad); return; }
        form.name = p.name; form.phone = p.phone; form.tg = p.tg; saveForm();
        if (!regSent) {
          sendCode('register', p.email, btn, out).then(function (r) {
            if (!r) return;
            regSent = true; $('#code-box', v).hidden = false; btn.innerHTML = icon('gift') + 'Подтвердить и получить ' + R.register + ' ониксов';
            $('#a-code', v).focus();
          });
          return;
        }
        if (!/^\d{6}$/.test(p.code)) { fail('Введите 6 цифр из письма'); return; }
        busy(btn, true);
        API.call('register', p).then(function (r) {
          busy(btn, false);
          if (!r.ok) { fail(r.error); return; }
          regSent = false; store.set('ref', ''); API.setSession(r.session);
          if (r.repeat) toast('Добро пожаловать! Приветственные бонусы на эти данные уже выдавались раньше, поэтому повторно не начисляются'); else toast('Аккаунт создан! Подтвердите телефон в Telegram, и получите +' + r.pending + ' ' + tokWord(r.pending));
          setTimeout(phoneModal, 900);
          setUser(r.user); var back = returnTo; returnTo = null; if (back && back !== 'account') go(back);
        });
      } else if (authTab === 'login') {
        busy(btn, true);
        API.call('login', { login: val('a-login'), password: $('#a-pass', v).value }).then(function (r) {
          busy(btn, false);
          if (!r.ok) { fail(r.error); return; }
          API.setSession(r.session); toast('С возвращением, ' + r.user.name + '!');
          setUser(r.user); var back = returnTo; returnTo = null; if (back && back !== 'account') go(back);
        });
      } else {
        var em = val('a-email'), code = val('a-code'), pass = $('#a-pass', v).value;
        if (!CORE.validEmail(em.toLowerCase())) { fail('Проверьте почту'); return; }
        if (!/^\d{6}$/.test(code)) { fail('Введите 6 цифр из письма'); return; }
        if (pass.length < 6) { fail('Новый пароль: не короче 6 символов'); return; }
        busy(btn, true);
        API.call('resetPassword', { email: em, code: code, password: pass }).then(function (r) {
          busy(btn, false);
          if (!r.ok) { fail(r.error); return; }
          API.setSession(r.session); authTab = 'login'; toast('Пароль изменён. Вы вошли в аккаунт');
          setUser(r.user);
        });
      }
    });
  }

  // фото к отзыву: уменьшаем до 1280 px по длинной стороне и сжимаем в JPEG (до ~350 КБ), чтобы быстро отправлялось с телефона
  function shrinkPhoto(f) {
    return new Promise(function (res) {
      if (!f || !/^image\//.test(f.type)) { toast('Нужна картинка: JPG или PNG', null, 'warn'); res(''); return; }
      var url = URL.createObjectURL(f), img = new Image();
      img.onload = function () {
        var out = '', sides = [1280, 1080, 900], q = [0.82, 0.76, 0.7];
        for (var i = 0; i < sides.length; i++) {
          var k = Math.min(1, sides[i] / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
          c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
          var ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
          out = c.toDataURL('image/jpeg', q[i]); if (out.length < 480000) break;
        }
        URL.revokeObjectURL(url); res(out.length < 480000 ? out : '');
      };
      img.onerror = function () { URL.revokeObjectURL(url); toast('Не получилось открыть фото', null, 'warn'); res(''); };
      img.src = url;
    });
  }
  // Проверяем заголовок и размеры до декодирования. Имя файла и MIME не доказывают, что это фото.
  function avatarHeader(bytes) {
    var v = new DataView(bytes), n = v.byteLength;
    function word(i) { return v.getUint16(i); }
    function size(type, w, h) { return { type: 'image/' + type, w: w, h: h }; }
    if (n < 30) return null;
    if (v.getUint32(0) === 0x89504e47 && v.getUint32(4) === 0x0d0a1a0a &&
        v.getUint32(8) === 13 && v.getUint32(12) === 0x49484452 &&
        v.getUint32(n - 12) === 0 && v.getUint32(n - 8) === 0x49454e44 && v.getUint32(n - 4) === 0xae426082) {
      return size('png', v.getUint32(16), v.getUint32(20));
    }
    if (word(0) === 0xffd8 && word(n - 2) === 0xffd9) {
      var i = 2;
      while (i + 9 < n && v.getUint8(i++) === 255) {
        while (i < n && v.getUint8(i) === 255) i++;
        if (i + 8 >= n) break;
        var marker = v.getUint8(i++), len = word(i);
        if (len < 2 || i + len > n || marker === 0xda || marker === 0xd9) break;
        if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
          return len >= 8 ? size('jpeg', word(i + 5), word(i + 3)) : null;
        }
        i += len;
      }
    }
    if (v.getUint32(0) === 0x52494646 && v.getUint32(4, true) === n - 8 && v.getUint32(8) === 0x57454250) {
      var fmt = v.getUint32(12);
      if (fmt === 0x56503858) { // VP8X
        return size('webp', 1 + (v.getUint32(24, true) & 0xffffff), 1 + (v.getUint32(26, true) >>> 8));
      }
      if (fmt === 0x5650384c && v.getUint8(20) === 0x2f) { // VP8L
        var bits = v.getUint32(21, true);
        return size('webp', 1 + (bits & 16383), 1 + ((bits >>> 14) & 16383));
      }
      if (fmt === 0x56503820 && word(23) === 0x9d01 && v.getUint8(25) === 0x2a) {
        return size('webp', v.getUint16(26, true) & 16383, v.getUint16(28, true) & 16383);
      }
    }
    return null;
  }
  function avatarSizeOk(w, h) { return w > 0 && h > 0 && w <= 10000 && h <= 10000 && w * h <= 50000000; }
  // Передаём квадратный фрагмент без исходных заголовков и метаданных.
  async function avatarPixels(file) {
    var info = avatarHeader(await file.arrayBuffer());
    if (!info || (file.type && file.type.toLowerCase() !== info.type)) throw new Error('format');
    if (!avatarSizeOk(info.w, info.h)) throw new Error('dimensions');
    var url = URL.createObjectURL(file), img = new Image();
    try {
      img.src = url;
      await img.decode();
      var w = img.naturalWidth, h = img.naturalHeight, m = Math.min(w, h);
      if (!avatarSizeOk(w, h)) throw new Error('dimensions');
      var c = document.createElement('canvas'), s = CORE.avatarSide;
      c.width = c.height = s;
      var ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, s, s);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, (w - m) / 2, (h - m) / 2, m, m, 0, 0, s, s);
      // Пока действующий Apps Script не объявил поддержку RGB, ему нужен заново собранный JPEG.
      if (API.mode === 'live' && !(acct.user && acct.user.avatarRgb24 === true)) {
        var qualities = [0.84, 0.70, 0.52, 0.34, 0.20];
        for (var k = 0; k < qualities.length; k++) {
          var jpg = c.toDataURL('image/jpeg', qualities[k]);
          if (jpg.length <= 45000 && jpg.indexOf('data:image/jpeg;base64,/9j/') === 0) return jpg;
        }
        throw new Error('format');
      }
      var rgba = ctx.getImageData(0, 0, s, s).data, rgb = '';
      for (var i = 0; i < rgba.length; i += 4) rgb += String.fromCharCode(rgba[i], rgba[i + 1], rgba[i + 2]);
      return 'rgb24:' + btoa(rgb);
    } finally { URL.revokeObjectURL(url); }
  }
  var avatarBusy = false;
  function avatarProgress(on) {
    avatarBusy = on;
    var camera = $('#ava-cam'), remove = $('#r-noava');
    if (remove) remove.disabled = on;
    if (!camera) return;
    camera.disabled = on;
    camera.setAttribute('aria-busy', String(on));
    camera.setAttribute('aria-label', on ? 'Сохраняем фото' : 'Изменить фото');
    camera.innerHTML = on ? '<span class="spinner" aria-hidden="true"></span>' : icon('camera');
  }
  function pickAvatar() {
    if (avatarBusy || !acct.user) return;
    var session = API.getSession(), inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/jpeg,image/png,image/webp';
    inp.addEventListener('change', async function () {
      var f = inp.files && inp.files[0];
      if (!f || avatarBusy || !session || session !== API.getSession()) return;
      if (!f.size) { toast('Файл пуст. Выберите другое фото', null, 'warn'); return; }
      if (f.size > 16 * 1024 * 1024) { toast('Выберите фото размером до 16 МБ', null, 'warn'); return; }
      avatarProgress(true);
      try {
        var pixels = await avatarPixels(f);
        if (session !== API.getSession()) return;
        await saveAvatar(pixels, session);
      } catch (e) {
        if (session === API.getSession()) toast(e.message === 'dimensions' ? 'Слишком большое разрешение. Уменьшите фото до 50 Мп и 10 000 пикселей по стороне' : 'Не удалось открыть фото. Выберите JPG, PNG или WebP', null, 'warn');
      } finally { avatarProgress(false); }
    });
    inp.click();
  }
  async function saveAvatar(value, session) {
    try {
      var r = await API.call('profile', { avatar: value });
      if (session !== API.getSession()) return;
      if (!r.ok) { toast(r.error, null, 'warn'); return; }
      setUser(r.user); toast(value ? 'Фото обновлено' : 'Фото убрано');
    } catch (e) {
      if (session === API.getSession()) toast('Не удалось сохранить фото. Попробуйте ещё раз', null, 'warn');
    }
  }
  function emailModal() {
    var md = openModal(modalHead(acct.user.email ? 'Сменить почту' : 'Добавить почту') + '<p class="muted">Пришлём код подтверждения. Через почту можно восстановить пароль.</p>' +
      '<div class="f"><label for="m-email">Почта</label><div class="promo-row"><input class="input" id="m-email" type="email" inputmode="email" autocapitalize="off" spellcheck="false" placeholder="name@mail.ru" style="text-transform:none;letter-spacing:0;font-weight:500"><button class="btn btn-dark" type="button" id="m-send">Код</button></div></div><div id="m-msg"></div>' +
      '<div class="f"><label for="m-code">Код из письма</label><input class="input code" id="m-code" inputmode="numeric" maxlength="6" placeholder="6 цифр"></div>' +
      '<button class="btn btn-block" type="button" id="m-save">Подтвердить почту</button>', { cls: 'sm' });
    $('#m-send', md).addEventListener('click', function () { var e = $('#m-email', md).value.trim(); if (!CORE.validEmail(e.toLowerCase())) { toast('Проверьте почту', null, 'warn'); return; } sendCode('email', e, this, $('#m-msg', md)); });
    $('#m-save', md).addEventListener('click', function () {
      var b = this; busy(b, true);
      API.call('setEmail', { email: $('#m-email', md).value.trim(), code: $('#m-code', md).value.trim() }).then(function (r) { busy(b, false); if (!r.ok) { $('#m-msg', md).innerHTML = '<div class="form-err">' + esc(r.error) + '</div>'; return; } closeModal(); setUser(r.user); toast('Почта подтверждена'); });
    });
  }
  /* Проверка города: что город настоящий, а не набор букв. Сначала список известных городов (мгновенно),
     если города там нет, спрашиваем справочник OpenStreetMap (Nominatim): принимаем только город или городской посёлок.
     Если справочник недоступен (нет сети), заказ не блокируем. */
  var CITY_LIST = ('москва,санкт-петербург,новосибирск,екатеринбург,казань,нижний новгород,красноярск,челябинск,самара,уфа,ростов-на-дону,краснодар,омск,воронеж,пермь,волгоград,саратов,тюмень,тольятти,барнаул,ижевск,махачкала,хабаровск,ульяновск,иркутск,владивосток,ярославль,севастополь,ставрополь,томск,кемерово,набережные челны,оренбург,новокузнецк,балашиха,рязань,чебоксары,калининград,пенза,липецк,киров,астрахань,тула,сочи,курск,улан-удэ,тверь,магнитогорск,сургут,брянск,иваново,якутск,владимир,белгород,нижний тагил,чита,калуга,смоленск,волжский,курган,орёл,череповец,вологда,владикавказ,саранск,мурманск,тамбов,грозный,стерлитамак,петрозаводск,кострома,нижневартовск,новороссийск,йошкар-ола,химки,таганрог,комсомольск-на-амуре,сыктывкар,нальчик,шахты,дзержинск,энгельс,орск,благовещенск,братск,королёв,мытищи,люберцы,старый оскол,великий новгород,златоуст,северодвинск,пушкино,подольск,красногорск,одинцово,домодедово,раменское,жуковский,электросталь,сергиев посад,щёлково,долгопрудный,реутов,ногинск,обнинск,дубна,видное,лобня,чехов,клин,коломна,серпухов,истра,солнечногорск,наро-фоминск,егорьевск,орехово-зуево,воскресенск,пятигорск,кисловодск,ессентуки,минеральные воды,невинномысск,армавир,анапа,геленджик,туапсе,ейск,евпатория,ялта,симферополь,керчь,феодосия,абакан,горно-алтайск,бийск,рубцовск,прокопьевск,ангарск,норильск,южно-сахалинск,петропавловск-камчатский,магадан,анадырь,салехард,ханты-мансийск,новый уренгой,ноябрьск,надым,когалым,нефтеюганск,нягань,лангепас,мегион,усинск,ухта,воркута,архангельск,котлас,великие луки,псков,выборг,гатчина,сосновый бор,тихвин,всеволожск,кингисепп,луга,димитровград,новомосковск,ефремов,алексин,елец,мичуринск,рассказово,борисоглебск,россошь,бутурлиновка,камышин,михайловка,урюпинск,балаково,вольск,маркс,пугачёв,балашов,кузнецк,заречный,каменск-уральский,первоуральск,serov,серов,асбест,березовский,верхняя пышма,полевской,ревда,новоуральск,лесной,качканар,краснотурьинск,ирбит,тавда,ишим,тобольск,ялуторовск,златоуст,миасс,копейск,озёрск,троицк,сатка,аша,чайковский,соликамск,березники,лысьва,кунгур,кудымкар,ижевск,сарапул,воткинск,глазов,можга,набережные челны,нижнекамск,альметьевск,елабуга,зеленодольск,бугульма,чистополь,салават,октябрьский,нефтекамск,кумертау,ишимбай,сибай,бирск,белебей,минск,гомель,могилёв,витебск,гродно,брест,бобруйск,барановичи,астана,нур-султан,алматы,шымкент,караганда,актобе,тараз,павлодар,усть-каменогорск,семей,костанай,атырау,актау,петропавловск,кокшетау,ташкент,самарканд,бухара,наманган,андижан,фергана,бишкек,ош,ереван,гюмри,тбилиси,батуми,кутаиси,баку,гянджа,сумгаит,кишинёв,тирасполь,бельцы,душанбе,худжанд,ашхабад,рига,вильнюс,таллин,киев,харьков,одесса,днепр,львов,запорожье,донецк,луганск,мариуполь,мелитополь,бердянск,херсон,горловка,макеевка,алчевск,стаханов,свердловск,краснодон').split(',');
  var CITY_SET = {}; CITY_LIST.forEach(function (c) { CITY_SET[c] = 1; });
  function cityNorm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/^\s*(г\.?|город)\s+/, '').replace(/[.,]/g, ' ').replace(/\s+/g, ' ').trim(); }
  var cityCache = {};
  function verifyCity(name) {
    var n = cityNorm(name);
    if (n.length < 2 || !/^[а-яa-z][а-яa-z \-]+$/i.test(n) || /(.)\1\1/.test(n)) return Promise.resolve({ ok: false });
    if (CITY_SET[n] || CITY_SET[n.replace(/ё/g, 'е')]) return Promise.resolve({ ok: true });
    var listNoYo = CITY_LIST.some(function (c) { return cityNorm(c) === n; }); if (listNoYo) return Promise.resolve({ ok: true });
    if (cityCache[n] != null) return Promise.resolve({ ok: cityCache[n] });
    if (!window.fetch || (window.AbortController === undefined)) return Promise.resolve({ ok: true });
    var ctl = new AbortController(), tm = setTimeout(function () { ctl.abort(); }, 7000);
    return fetch('https://nominatim.openstreetmap.org/search?format=json&limit=8&accept-language=ru&q=' + encodeURIComponent(name), { signal: ctl.signal })
      .then(function (r) { clearTimeout(tm); return r.json(); })
      .then(function (arr) {
        var ok = (arr || []).some(function (x) {
          var first = cityNorm(String(x.display_name || '').split(',')[0]), nm = cityNorm(x.name || '');
          var kind = x.addresstype || x.type;
          return (first === n || nm === n) && /^(city|town|municipality|city_district)$/.test(kind || '');
        });
        cityCache[n] = ok; return { ok: ok };
      }, function () { clearTimeout(tm); return { ok: true }; });
  }
  function profileModal() {
    var u = acct.user;
    var md = openModal(modalHead('Имя, телефон, Telegram и город') + '<form id="prof-form" class="fgrid" novalidate>' +
      '<div class="f full"><label for="p-name">Имя</label><input class="input" id="p-name" value="' + esc(u.name) + '"></div>' +
      '<div class="f"><label for="p-phone">Телефон</label><input class="input" id="p-phone" type="tel" value="' + esc(u.phone) + '"></div>' +
      '<div class="f"><label for="p-tg">Telegram <span class="opt-l">желательно</span></label><div class="prefix"><span>@</span><input class="input" id="p-tg" value="' + esc(u.tg) + '"></div></div>' +
      '<div class="f full"><label for="p-city">Город <span class="opt-l">подставится в заказы, можно изменить</span></label><input class="input" id="p-city" autocomplete="address-level2" placeholder="Например, Москва" value="' + esc(u.city || '') + '"><span class="err-msg" id="p-city-err" hidden>Не нашли такой город. Проверьте название.</span></div>' +
      '<div class="f full"><button class="btn" type="submit">Сохранить</button></div></form>', { cls: 'sm' });
    $('#prof-form', md).addEventListener('submit', function (e) {
      e.preventDefault();
      var city = $('#p-city', md).value.trim(), er = $('#p-city-err', md); er.hidden = true;
      var go = function () { API.call('profile', { name: $('#p-name', md).value, phone: $('#p-phone', md).value, tg: $('#p-tg', md).value, city: city }).then(function (r) { if (r.ok) { closeModal(); setUser(r.user); toast('Данные сохранены'); } else toast(r.error, null, 'warn'); }); };
      if (!city) { go(); return; }
      verifyCity(city).then(function (c) { if (c.ok) go(); else { er.hidden = false; $('#p-city', md).focus(); } });
    });
  }

  function openMenu() {
    if ($('#drawer')) return;
    var u = acct.user;
    var link = function (ic, label, attrs, sub) { return '<a class="dr-i" ' + attrs + '><span class="dr-ic">' + icon(ic) + '</span><span class="dr-t">' + label + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + icon('chevron-right') + '</a>'; };
    var nSale = PRODUCTS.filter(function (x) { return discount(x) >= 3; }).length;
    var el = document.createElement('div'); el.id = 'drawer'; el.className = 'drawer';
    el.innerHTML = '<div class="dr-bg" data-dr-close></div><aside class="dr-p" role="dialog" aria-modal="true" aria-label="Меню"><div class="dr-h"><b>Меню</b><button class="icon-btn" type="button" data-dr-close aria-label="Закрыть">' + icon('x') + '</button></div><div class="dr-b">' +
      '<div class="dr-g">' + link('home', 'Главная', 'href="#home" data-go="home"') + link('grid', 'Каталог', 'href="#catalog" data-go="catalog" data-reset="1"') + link('box', 'В наличии', 'href="#stock" data-go="stock"') + link('plane', 'Предзаказ из Китая', 'href="#preorder" data-go="preorder"') + link('percent', 'Товары со скидкой', 'href="#catalog" data-go="catalog" data-sale="1"', nSale ? nSale + ' ' + plural(nSale, 'товар', 'товара', 'товаров') : '') + '</div>' +
      '<div class="dr-s">Мои покупки</div><div class="dr-g">' + link('heart', 'Избранное', 'href="#favorites" data-go="favorites"') + link('bag', 'Корзина', 'href="#cart" data-go="cart"') + link('user', u ? 'Кабинет' : 'Войти', 'href="#account" data-go="account"', u ? esc(u.name || u.login || '') : '') + (API.enabled ? link('receipt', 'Мои заказы', 'href="#orders" data-go="orders"') + link('gift', 'Игра', 'href="#roulette" data-go="roulette"') : '') + '</div>' +
      '<div class="dr-s">Информация</div><div class="dr-g">' + link('info', 'Частые вопросы', 'href="#info" data-go="info"', 'заказ, сроки, доставка, оплата') + link('truck', 'Как работает предзаказ', 'href="' + SHOP.preorderUrl + '" target="_blank" rel="noopener"') + link('pin', 'Магазин и контакты', 'href="#info" data-go="info"', esc(SHOP.address)) + '</div>' +
      '<div class="dr-s">Оформление</div><div class="dr-th" id="dr-th">' + ['auto', 'light', 'dark'].map(function (k) { return '<button type="button" data-th="' + k + '" aria-pressed="' + (themeMode() === k) + '">' + (k === 'auto' ? 'Авто' : THEME_NAMES[k]) + '</button>'; }).join('') + '</div>' +
      '<div class="dr-s">Связь</div><div class="dr-g">' + link('send', 'Менеджер в Telegram', 'href="' + SHOP.managerUrl + '" target="_blank" rel="noopener"', '@' + SHOP.manager) + link('megaphone', 'Канал магазина', 'href="' + SHOP.channelUrl + '" target="_blank" rel="noopener"') + link('star', 'Отзывы покупателей', 'href="' + SHOP.reviewsUrl + '" target="_blank" rel="noopener"') + link('play', 'TikTok', 'href="' + SHOP.tiktokUrl + '" target="_blank" rel="noopener"') + '</div>' +
      '</div></aside>';
    document.body.appendChild(el); document.documentElement.classList.add('dr-open');
    requestAnimationFrame(function () { el.classList.add('on'); });
    function close() { el.classList.remove('on'); document.documentElement.classList.remove('dr-open'); document.removeEventListener('keydown', onKey); setTimeout(function () { el.remove(); }, 260); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    el.addEventListener('click', function (e) {
      if (e.target.closest('[data-dr-close]')) { close(); return; }
      var th = e.target.closest('[data-th]');
      if (th) { setThemeMode(th.getAttribute('data-th')); $$('[data-th]', el).forEach(function (x) { x.setAttribute('aria-pressed', x === th); }); return; }
      var a = e.target.closest('[data-go]');
      if (a) {
        e.preventDefault(); var h = a.getAttribute('data-go');
        if (h === 'catalog') { filter = newFilter(); if (a.getAttribute('data-cat')) filter.cat = a.getAttribute('data-cat'); if (a.getAttribute('data-sale')) filter.sale = true; }
        close(); go(h); return;
      }
      if (e.target.closest('a[href]')) close();
    });
    var first = $('.dr-p button', el); if (first) first.focus();
  }
  function themeModal() {
    var ICO = { auto: 'sun', light: 'sun', dark: 'moon' };
    var md = openModal(modalHead('Тема оформления') + '<div class="th-grid" id="th-opts">' + ['auto', 'light', 'dark'].map(function (k) {
      return '<button class="th-card th-' + k + '" type="button" data-th="' + k + '" aria-pressed="' + (themeMode() === k) + '"><span class="th-pv"><i class="th-bar"></i><i class="th-l1"></i><i class="th-l2"></i><i class="th-btn"></i><b class="th-ck">' + icon('check') + '</b></span><span class="th-n">' + THEME_NAMES[k] + '</span></button>';
    }).join('') + '</div><p class="small" style="margin-top:12px">«Авто» подстраивается под настройки телефона. Выбор запоминается на этом устройстве.</p>', { cls: 'sm' });
    $$('[data-th]', md).forEach(function (b) { b.addEventListener('click', function () { setThemeMode(b.getAttribute('data-th')); $$('[data-th]', md).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); var v = $('#r-theme .val'); if (v) v.textContent = THEME_NAMES[themeMode()]; }); });
  }
  // ------------------------------------------------------------ значок на экране «Домой»
  var SEASON_ICONS = []; // сезонные значки (id, название, [месяц, день] начала, конца); сейчас нет
  var HOME_BASE = [['dark', 'Тёмная'], ['white', 'Белая']];
  function homeIcons() { return HOME_BASE.concat(SEASON_ICONS.map(function (s) { return [s[0], s[1]]; })); }
  var installEvt = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvt = e; });
  var ICON_BG = { white: '#ffffff', newyear: '#082252', valentine: '#5a1138' };
  function homeIcon() { var v = store.get('homeIcon', 'dark'); return homeIcons().some(function (x) { return x[0] === v; }) ? v : 'dark'; }
  function applyHomeIcon(id) {
    id = id || homeIcon();
    var base = location.href.split('#')[0].split('?')[0].replace(/[^\/]*$/, '');
    function set(rel, href, extra) {
      var el = document.querySelector('link[rel="' + rel + '"]' + (extra || ''));
      if (!el) { el = document.createElement('link'); el.rel = rel; document.head.appendChild(el); }
      el.href = href; return el;
    }
    set('apple-touch-icon', 'assets/icons/' + id + '-180.png');
    var fv = set('icon', 'assets/icons/' + id + '-48.png'); fv.type = 'image/png';
    try {
      var mf = {
        name: 'Onion Shop', short_name: 'Onion Shop', lang: 'ru', start_url: base, scope: base, display: 'standalone',
        background_color: ICON_BG[id] || '#050a1d', theme_color: ICON_BG[id] || '#050a1d',
        icons: [{ src: base + 'assets/icons/' + id + '-192.png', sizes: '192x192', type: 'image/png' }, { src: base + 'assets/icons/' + id + '-512.png', sizes: '512x512', type: 'image/png' },
          { src: base + 'assets/icons/' + id + '-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }]
      };
      if (/^https?:/.test(base) && window.Blob && URL.createObjectURL) {
        var el = document.querySelector('link[rel="manifest"]') || document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'manifest' }));
        if (el.dataset.blob) { try { URL.revokeObjectURL(el.dataset.blob); } catch (e) { /* */ } }
        var u = URL.createObjectURL(new Blob([JSON.stringify(mf)], { type: 'application/manifest+json' }));
        el.dataset.blob = u; el.href = u;
      }
    } catch (e) { /* без манифеста значок возьмётся из apple-touch-icon */ }
  }
  function homeModal() {
    var ua = navigator.userAgent || '', ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
    var cur = homeIcon();
    var steps = ios
      ? ['Откройте сайт в <b>Safari</b> (в других браузерах на iPhone кнопки нет).', 'Нажмите <b>«Поделиться»</b>: квадрат со стрелкой внизу экрана.', 'Прокрутите список и выберите <b>«На экран «Домой»»</b>.', 'Название оставьте <b>Onion Shop</b> и нажмите <b>«Добавить»</b>.']
      : /Android/.test(ua)
        ? ['Откройте сайт в <b>Chrome</b>.', 'Нажмите <b>⋮</b> (меню) в правом верхнем углу.', 'Выберите <b>«Установить приложение»</b> или <b>«Добавить на главный экран»</b>.', 'Подтвердите: значок <b>Onion Shop</b> появится среди приложений.']
        : ['В Chrome или Edge нажмите значок установки в адресной строке (справа) или меню <b>⋮ → «Установить Onion Shop»</b>.', 'На телефоне откройте сайт и повторите те же шаги там.'];
    var md = openModal(modalHead('Значок на экране «Домой»') +
      '<p class="small" style="margin:0 0 10px">Сайт откроется как приложение, без адресной строки, одним нажатием. Сначала выберите значок, потом добавьте его на экран.</p>' +
      '<div class="home-icons" role="group" aria-label="Значок">' + homeIcons().map(function (x) {
        return '<button type="button" data-hi="' + x[0] + '" aria-pressed="' + (x[0] === cur) + '"><span class="hi-img"><img src="assets/icons/' + x[0] + '-192.png" width="64" height="64" alt="" loading="lazy"><i>' + icon('check') + '</i></span><span>' + x[1] + '</span></button>';
      }).join('') + '</div>' +
      '<div class="notice notice-info" style="margin-top:12px">' + icon('info') + '<div>' + (standalone ? 'Вы открыли сайт с экрана «Домой». ' : '') + 'Телефон запоминает значок в момент добавления и сам его не меняет: чтобы на рабочем столе стал другой, <b>удалите старый значок и добавьте сайт заново</b>: он возьмёт тот, что выбран здесь.</div></div>' +
      '<ol class="home-steps">' + steps.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol>' +
      (installEvt ? '<button class="btn btn-block" type="button" id="hi-install">' + icon('plus') + '<span>Установить приложение</span></button>' : '') +
      '<p class="small" style="margin:10px 0 0">Название на экране: <b>Onion Shop</b>. Значок можно поменять в любой момент.</p>', { cls: 'sm' });
    $$('[data-hi]', md).forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-hi'); store.set('homeIcon', id); applyHomeIcon(id);
        $$('[data-hi]', md).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        var val = $('#r-home .val'); if (val) val.textContent = (homeIcons().filter(function (x) { return x[0] === id; })[0] || [])[1];
      });
    });
    var ib = $('#hi-install', md);
    if (ib) ib.addEventListener('click', function () { try { installEvt.prompt(); installEvt.userChoice.then(function () { installEvt = null; closeModal(); }); } catch (e) { closeModal(); } });
  }

  function passModal() {
    var md = openModal(modalHead('Сменить пароль') + '<div class="f"><label for="m-old">Текущий пароль</label><input class="input" id="m-old" type="password" autocomplete="current-password"></div>' +
      '<div class="f"><label for="m-new">Новый пароль</label><input class="input" id="m-new" type="password" autocomplete="new-password" placeholder="не короче 6 символов"></div><div id="m-msg"></div>' +
      '<button class="btn btn-block" type="button" id="m-save">Сохранить</button><button class="link-btn" type="button" id="m-forgot" style="justify-self:start">Не помню текущий пароль</button>', { cls: 'sm' });
    $('#m-save', md).addEventListener('click', function () {
      var b = this; busy(b, true);
      API.call('changePassword', { old: $('#m-old', md).value, password: $('#m-new', md).value }).then(function (r) { busy(b, false); if (!r.ok) { $('#m-msg', md).innerHTML = '<div class="form-err">' + esc(r.error) + '</div>'; return; } closeModal(); toast('Пароль изменён'); });
    });
    $('#m-forgot', md).addEventListener('click', function () { closeModal(); API.call('logout'); API.setSession(''); authTab = 'reset'; setUser(null); });
  }
  /* день рождения: выбор месяца и числа плитками (мини-календарь), без системного поля даты */
  function bdayModal() {
    var MS = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'], MF = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], DM = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    var mon = 0, day = 0;
    var md = openModal(modalHead('День рождения') + '<p class="muted">Указывается один раз. В день рождения вас ждёт подарок: ониксы, XP и промокод. Подарок получают аккаунты старше 30 дней.</p>' +
      '<div class="bd"><div class="bd-sum" id="bd-sum"><span>' + icon('gift') + '</span><b id="bd-txt">Выберите месяц и число</b></div>' +
      '<div class="bd-lbl">Месяц</div><div class="bd-mon">' + MS.map(function (m, k) { return '<button type="button" data-m="' + (k + 1) + '">' + m + '</button>'; }).join('') + '</div>' +
      '<div class="bd-lbl">Число</div><div class="bd-days" id="bd-days"></div></div>' +
      '<button class="btn btn-block" type="button" id="m-save" disabled>Сохранить</button>', { cls: 'sm' });
    function draw() {
      $$('[data-m]', md).forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-m') === mon); });
      var n = mon ? DM[mon - 1] : 31, h = '';
      if (day > n) day = 0;
      for (var d = 1; d <= n; d++) h += '<button type="button" data-d="' + d + '"' + (d === day ? ' class="on"' : '') + '>' + d + '</button>';
      $('#bd-days', md).innerHTML = h;
      $('#bd-txt', md).textContent = mon && day ? day + ' ' + MF[mon - 1] : mon ? MF[mon - 1].charAt(0).toUpperCase() + MF[mon - 1].slice(1) + ', выберите число' : 'Выберите месяц и число';
      $('#bd-sum', md).classList.toggle('ok', !!(mon && day));
      $('#m-save', md).disabled = !(mon && day);
    }
    md.addEventListener('click', function (e) {
      var b = e.target.closest('[data-m],[data-d]'); if (!b) return;
      if (b.hasAttribute('data-m')) mon = +b.getAttribute('data-m'); else day = +b.getAttribute('data-d');
      draw();
    });
    draw();
    $('#m-save', md).addEventListener('click', function () {
      var val = mon && day ? '2000-' + ('0' + mon).slice(-2) + '-' + ('0' + day).slice(-2) : ''; if (!val) { toast('Выберите дату', null, 'warn'); return; }
      var MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], mm = +val.slice(5, 7), dd = +val.slice(8, 10);
      closeModal();
      confirmBox({ title: 'Это точная дата?', text: 'Вы указываете день рождения: ' + dd + ' ' + MON[mm - 1] + '. После сохранения изменить дату нельзя, в том числе через менеджера.', actions: [
        { label: 'Изменить', cls: 'btn-ghost', run: bdayModal },
        { label: 'Да, это моя дата', cls: '', run: function () { API.call('profile', { birthday: val.slice(5) }).then(function (r) { if (r.ok) { setUser(r.user); toast(r.bday === 'young' ? 'Дата сохранена. Подарок на день рождения получают аккаунты старше 30 дней' : 'Дата сохранена'); } else toast(r.error, null, 'warn'); }); } }] });
    });
  }
  function framesModal() {
    var u = acct.user, prev = u.frame || 'base'; // по умолчанию открыта обычная аватарка
    function frameOf(id) { return RULES.frames.filter(function (x) { return x.id === id; })[0] || RULES.frames[0]; }
    function own(f) { return f.id === 'base' || u.frames.indexOf(f.id) >= 0; }
    function lockText(f) {
      if (f.src === 'level') return f.lvl >= RULES.levels.length - 1 ? 'Доступна со статусом «' + RULES.levels[f.lvl].name + '»' : 'Доступна со статусом «' + RULES.levels[f.lvl].name + '» и выше';
      if (f.src === 'ach') { var aa = RULES.achv.filter(function (x) { return x.id === f.ach; })[0]; return 'За достижение «' + (aa ? aa.name : '') + '»: ' + (aa ? aa.d.toLowerCase() : ''); }
      return 'Выпадает только в «Посылке с сюрпризом»';
    }
    function tile(f) {
      var ok = own(f), on = u.frame === f.id;
      return '<button type="button" class="fr-it' + (ok ? '' : ' lk') + (on ? ' on' : '') + '" data-frame="' + f.id + '" aria-pressed="false" aria-label="' + esc(f.name) + (ok ? '' : ', закрыта') + '">' + ava({ name: u.name, avatar: u.avatar, frame: f.id }, 'md') + (ok ? '' : '<i class="fr-lock">' + icon('lock') + '</i>') + (on ? '<i class="fr-on">' + icon('check') + '</i>' : '') + '<span>' + esc(f.name) + '</span></button>';
    }
    // одна общая коллекция: все рамки подряд, без разделов и пометок редкости
    var all = RULES.frames.filter(function (f) { return f.id !== 'base'; }), withBase = [frameOf('base')].concat(all);
    var md = openModal(modalHead('Рамка аватара') + '<div class="fr-prev" id="fr-prev"></div>' +
      '<div class="fr-h"><b>Коллекция</b><span>' + all.filter(own).length + ' из ' + all.length + '</span></div>' +
      '<div class="fr-grid">' + withBase.map(tile).join('') + '</div>', { cls: 'sm fr-md' });
    function show(id) {
      prev = id; var f = frameOf(id), ok = own(f), wearing = (u.frame || 'base') === f.id;
      $$('[data-frame]', md).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-frame') === id)); });
      $('#fr-prev', md).innerHTML = ava({ name: u.name, avatar: u.avatar, frame: f.id }, 'lg') + '<div class="fr-t"><b>' + esc(f.name) + '</b><span class="small">' + (ok ? (wearing ? 'Сейчас надета' : 'Открыта') : esc(lockText(f))) + '</span>' +
        '<div class="fr-acts">' + (!ok ? '<button class="btn btn-sm" type="button" id="fr-wear" disabled>Пока закрыта</button>' : !wearing ? '<button class="btn btn-sm" type="button" id="fr-wear">Надеть</button>' : f.id !== 'base' ? '<button class="btn btn-sm btn-ghost" type="button" id="fr-off">Снять</button>' : '') + '</div></div>';
      var w = $('#fr-wear', md); if (w) w.addEventListener('click', function () { wear(f.id, 'Рамка «' + f.name + '» надета'); });
      var o = $('#fr-off', md); if (o) o.addEventListener('click', function () { wear('base', 'Рамка снята'); });
    }
    function wear(id, msg) {
      API.call('profile', { frame: id }).then(function (r) {
        if (!r.ok) { toast(r.error, null, 'warn'); return; }
        setUser(r.user); u = acct.user;
        if (u.frame !== id) { toast('Не удалось надеть рамку, обновите страницу', null, 'warn'); return; }
        closeModal(); toast(msg);
      });
    }
    $$('[data-frame]', md).forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-frame')); }); });
    show(prev);
  }
  // все уровни программы лояльности
  function levelsModal() {
    var u = acct.user, cur = u ? u.level.index : -1, sel = cur < 0 ? 0 : cur;
    var md = openModal(modalHead('Программа лояльности') + '<div class="lm-tabs" role="tablist">' + RULES.levels.map(function (l, i) {
      return '<button type="button" role="tab" class="lm-tab lv-' + l.key + '" data-i="' + i + '">' + lvlImg(l.key, 38) + '<span>' + esc(l.name) + '</span></button>';
    }).join('') + '</div><div class="lm-panel" id="lm-panel"></div>');
    function show(i) {
      sel = i; var l = RULES.levels[i];
      $$('.lm-tab', md).forEach(function (b) { var on = +b.getAttribute('data-i') === i; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
      $('#lm-panel', md).innerHTML = '<div class="lh lh-row lv-' + l.key + '">' + emblem(l.key, 60, 3) + '<div class="lh-t"><b class="loyal-name">' + esc(l.name) + (i === cur ? ' <span class="chip">ваш уровень</span>' : '') + '</b><span class="small">' + (l.min ? 'от ' + num(l.min) + ' XP за месяц' : 'сразу после регистрации') + '</span></div></div>' + perkTiles(l.perks);
    }
    $$('.lm-tab', md).forEach(function (b) { b.addEventListener('click', function () { show(+b.getAttribute('data-i')); }); });
    show(sel);
  }
  function deleteModal() {
    var u = acct.user;
    if (!u.canDelete) {
      var actList = u.orders.filter(function (o) { return o.active; }), act = actList.length;
      // путь до удаления: заказ в работе, получение, после этого можно удалить
      var track = '<div class="dl-track"><span class="on"><i>' + icon('box') + '</i>В работе</span><b></b><span><i>' + icon('check') + '</i>Получен</span><b></b><span><i>' + icon('trash') + '</i>Удаление</span></div>';
      confirmBox({ tone: 'info', top: track, title: act === 1 ? 'Удалим после доставки заказа' : 'Удалим после доставки заказов',
        text: act === 1 ? 'Сейчас у вас есть заказ в работе. Когда вы его получите, аккаунт можно будет удалить, а пока ничего не потеряется.' : 'Сейчас у вас ' + act + ' ' + plural(act, 'заказ', 'заказа', 'заказов') + ' в работе. Когда вы их получите, аккаунт можно будет удалить, а пока ничего не потеряется.',
        html: '<div class="dl-ords">' + actList.slice(0, 3).map(function (o) { return '<div><b>№ ' + esc(o.no) + '</b>' + stPill(o) + '</div>'; }).join('') + '</div>' +
          '<p class="dl-help">' + icon('chat') + '<span>Нужно отменить заказ или вопрос срочный? Менеджер ответит в Telegram.</span></p>',
        actions: [{ label: 'Написать менеджеру', icon: 'send', cls: 'btn-ghost', run: function () { window.open(SHOP.managerUrl, '_blank', 'noopener'); } }, { label: 'Понятно', cls: 'btn' }] });
      return;
    }
    var md = openModal(modalHead('Удалить аккаунт?') + '<p class="muted">Удалятся данные кабинета, ониксы (' + num(u.balance) + '), промокоды и уровень. Восстановить будет нельзя. При новой регистрации на тот же телефон или почту приветственные бонусы повторно не начисляются.</p>' +
      '<div class="f"><label for="m-pass">Пароль для подтверждения</label><input class="input" id="m-pass" type="password" autocomplete="current-password"></div><div id="m-msg"></div>' +
      '<div class="send-row"><button class="btn btn-ghost dl-keep" type="button" data-close>Оставить</button><button class="btn" type="button" id="m-del">Удалить навсегда</button></div>', { cls: 'sm' });
    $('#m-del', md).addEventListener('click', function () {
      var b = this; busy(b, true);
      API.call('deleteAccount', { password: $('#m-pass', md).value }).then(function (r) { busy(b, false); if (!r.ok) { $('#m-msg', md).innerHTML = '<div class="form-err">' + esc(r.error) + '</div>'; return; } closeModal(); API.setSession(''); setUser(null); toast('Аккаунт удалён'); });
    });
  }
  var taskTab = 'd';
  function taskRow(t) {
    var def = RULES.tasks.filter(function (x) { return x.key === t.k; })[0]; if (!def) return '';
    var money = def.m === 'ordSum' || def.m === 'recvSum', multi = def.n > 1 && !t.d;
    var prog = money ? rub(t.p) + ' из ' + rub(def.n) : t.p + ' из ' + def.n;
    return '<div class="task' + (t.d ? ' done' : '') + '"><span class="ck">' + icon('check') + '</span><span class="tt"><b>' + esc(def.title) + '</b><small>' + (t.d ? 'Выполнено' : esc(def.hint)) + '</small>' +
      (multi ? '<span class="tbar"><i style="width:' + Math.round(t.p / def.n * 100) + '%"></i></span><small class="tcnt">' + prog + '</small>' : '') + '</span>' +
      '<span class="rw"><b>+' + def.tk + tk() + '</b><small>+' + def.xp + ' XP</small></span></div>';
  }
  function drawTasks(root) {
    var u = acct.user, tabs = $('#task-tabs', root), list = $('#task-list', root); if (!u || !tabs || !list) return;
    var board = u.board || { d: [], w: [], m: [] }, per = taskTab;
    tabs.innerHTML = ['d', 'w', 'm'].map(function (k) {
      var n = board[k].filter(function (t) { return t.d; }).length;
      return '<button type="button" role="tab" data-tt="' + k + '" aria-selected="' + (k === per) + '">' + esc(RULES.taskPer[k].name) + '<small>' + n + '/' + board[k].length + '</small></button>';
    }).join('');
    list.innerHTML = board[per].map(taskRow).join('');
    $$('[data-tt]', tabs).forEach(function (b) { b.addEventListener('click', function () { taskTab = b.getAttribute('data-tt'); drawTasks(root); }); });
  }
  function renderDash(v) {
    var u = acct.user, L = u.level, R = RULES.reward;
    var pctL = L.next ? Math.min(100, Math.round((u.xp - L.min) / (L.next.min - L.min) * 100)) : 100;
    var inWeek = u.streak ? ((u.streak - 1) % 7) + 1 : 0, streakDays = [];
    for (var i = 1; i <= 7; i++) streakDays.push('<span class="' + (i <= inWeek ? 'on' : '') + (i === 7 ? ' gift' : '') + '" style="animation-delay:' + i * 50 + 'ms">' + (i === 7 ? '+' + L.streak : i) + '</span>');
    var refLink = location.href.split('#')[0].split('?')[0] + '#ref=' + u.refCode;
    var since = typeof u.createdAt === 'number' ? fmtAt(u.createdAt).split(',')[0] : String(u.createdAt || '').split(' ')[0];
    var active = u.orders.filter(function (o) { return o.active; });
    var dashOrders = active.length ? active.slice(0, 3) : u.orders.slice(0, 1);
    var bd = u.birthday ? u.birthday.split('-') : null;
    v.innerHTML =
      (u.phoneOk ? '' : '<div class="ph-cta2"><div class="pc-top"><span class="pc-ic">' + icon('send') + '</span><div><b>Подтвердите телефон</b><small>10 секунд в Telegram</small></div></div><ul class="pc-list"><li><span>' + tk() + '</span>Приветственные ониксы</li><li><span>' + icon('users') + '</span>Бонусы за друзей</li><li><span>' + icon('gift') + '</span>Подарок на день рождения</li></ul><button class="pc-btn" type="button" id="ph-go">' + icon('send') + 'Подтвердить в Telegram</button></div>') +
      (u.email ? '' : '<div class="notice notice-warn" style="margin-bottom:12px">' + icon('mail') + '<div><b>Добавьте почту.</b> Без неё не получится восстановить пароль. <button class="link-btn" type="button" id="add-email">Добавить</button></div></div>') +
      '<div class="dash">' +
      '<div class="profile c12"><div class="who"><div class="ava-wrap">' + ava(u, 'lg') + '<button class="ava-cam" type="button" id="ava-cam" aria-label="Изменить фото">' + icon('camera') + '</button></div>' +
      '<div style="min-width:0"><h1>' + esc(u.name) + '</h1>' +
      '<div class="meta"><span>@' + esc(u.login) + '</span>' + (u.email ? '<span>' + esc(u.email) + '</span>' : '') + '<button class="idb" type="button" data-copy="' + esc(u.code) + '">ID ' + esc(u.code) + icon('copy') + '</button><span>С нами с ' + esc(since) + '</span></div></div></div>' +
      '<div class="ptiles"><div class="ptile"><small>Ониксы</small><b>' + tk() + num(u.balance) + '</b></div><div class="ptile"><small>Это скидка до</small><b>' + rub(u.balanceRub) + '</b></div><div class="ptile"><small>Серия входов</small><b>' + u.streak + ' ' + plural(u.streak, 'день', 'дня', 'дней') + '</b></div><div class="ptile"><small>Активные заказы</small><b>' + active.length + '</b></div></div>' +
      '<div class="acts"><a class="btn" href="#roulette">' + icon('gift') + 'Игра</a><a class="btn btn-white" href="#cart">' + icon('bag') + 'Потратить ониксы</a></div></div>' +

      '<div class="card tile c6 loyal lv-' + L.key + '"><div class="tile-h"><h3>Программа лояльности</h3><button class="link-btn" type="button" id="all-levels">Все уровни</button></div>' +
      '<div class="lh lh-row lv-' + L.key + '">' + emblem(L.key, 68, 3) + '<div class="lh-t"><span class="small">' + (L.fixed ? 'Уровень закреплён менеджером' : 'Ваш уровень') + '</span><b class="loyal-name">' + esc(L.name) + '</b><span class="xp-num">' + num(u.xp) + ' XP <span class="small">за месяц</span></span></div></div>' +
      (L.next ? '<div class="xp-bar"><div class="bar"><i data-w="' + pctL + '%"></i></div><div class="xp-meta"><span>' + num(u.xp) + ' / ' + num(L.next.min) + ' XP</span><span>до ' + lvlImg(L.next.key, 18) + '«' + esc(L.next.name) + '» ещё <b>' + num(L.next.left) + ' XP</b></span></div></div>' : '') +
      '<div class="lvl-steps">' + RULES.levels.map(function (l, j) { return '<span class="' + (j <= L.index ? 'on' : '') + (j === L.index ? ' cur' : '') + '">' + lvlImg(l.key, 30) + esc(l.name) + '</span>'; }).join('') + '</div>' +
      '<h4 class="perks-h">Ваши привилегии</h4>' + perkTiles(lvlByKey(L.key).perks) + '</div>' +

      '<div class="card tile c6"><div class="tile-h"><h3>Задания</h3></div>' +
      '<div class="streak">' + streakDays.join('') + '</div>' +
      (u.checkedToday ? '<p class="small">Сегодня отмечено</p>' : '<button class="btn btn-sm" type="button" id="checkin-btn">' + icon('gift') + 'Отметиться и забрать +' + R.checkin + ' и ' + RULES.xpReward.checkin + ' XP</button>') +
      '<div class="ttabs" role="tablist" aria-label="Период заданий" id="task-tabs"></div><div class="tasks" id="task-list"></div></div>' +

      '<div class="card tile c6"><div class="tile-h"><h3>Пригласить друга</h3><span class="side">' + u.refCount + ' ' + plural(u.refCount, 'друг', 'друга', 'друзей') + '</span></div>' +
      '<div class="ref-stats"><div><small>Друзей пришло</small><b>' + u.refCount + '</b></div><div><small>Заработано</small><b>' + tk() + num(u.refCount * R.referrer) + '</b></div><div><small>За каждого друга</small><b>+' + R.referrer + '</b></div></div>' +
      '<p class="small ref-note">Друг получает +' + R.refFriend + ' ониксов при регистрации, а вы +' + R.referrer + ', когда он получит первый заказ от ' + num(RULES.refMinOrder) + ' ₽.</p>' +
      '<div class="ref-row"><span class="lnk">' + esc(refLink.replace(/^https?:\/\//, '')) + '</span><button class="icon-btn" type="button" data-copy="' + esc(refLink) + '" aria-label="Скопировать ссылку">' + icon('copy') + '</button><button class="icon-btn acc" type="button" id="ref-share" aria-label="Поделиться">' + icon('share') + '</button></div>' +
      '<p class="small">Ваш код: <b>' + esc(u.refCode) + '</b></p></div>' +

      '<div class="card tile c6"><div class="tile-h"><h3>Промокоды</h3></div>' + (u.promos.length ? '<div class="pcs">' + u.promos.map(function (p) { return '<div class="pc"><div class="pc-l"><b>−' + pctTxt(p.pct) + '%</b></div><div class="pc-r"><code>' + esc(p.code) + '</code><span class="small">' + promoLine(p) + '</span></div><button class="icon-btn" type="button" data-copy="' + esc(p.code) + '" aria-label="Скопировать код">' + icon('copy') + '</button></div>'; }).join('') + '</div>' : '<div class="pc-empty">' + icon('ticket') + '<span>Пока нет промокодов.</span></div>') + '</div>' +

      ((u.waits || []).length ? '<div class="card tile c12"><div class="tile-h"><h3>Жду появления</h3><span class="side">' + u.waits.length + '</span></div><div class="waits">' + u.waits.map(function (w) {
        return '<div class="wait-c' + (w.ready ? ' rdy' : '') + '"><a class="wait-ph" href="#p-' + esc(w.id) + '"><img src="' + thumb(w.id) + '" alt="" loading="lazy" width="64" height="64"></a><div class="wait-i"><a href="#p-' + esc(w.id) + '">' + esc(w.title) + '</a>' + (w.ready ? '<span class="wait-st ok">' + icon('check-circle') + 'Уже можно заказать</span>' : '<span class="wait-st">' + icon('hourglass') + 'Сообщим, когда появится</span>') + '</div><button class="icon-btn" type="button" data-wx="' + esc(w.id) + '" aria-label="Больше не ждать">' + icon('x') + '</button></div>';
      }).join('') + '</div></div>' : '') +
      achvTile(u) +
      '<div class="card tile c12"><div class="tile-h"><h3>Мои заказы</h3><a class="link-btn" href="#orders">Все заказы</a></div>' +
      (dashOrders.length ? '<div class="orders">' + dashOrders.map(orderCard).join('') + '</div>' + (u.orders.filter(isDoneOrder).length ? '<p class="small" style="margin-top:10px"><a href="#orders">История заказов</a></p>' : '') : '<p class="small">Здесь появятся заказы с номерами и статусами. <a href="#catalog">Перейти в каталог</a></p>') + '</div>' +

      '<div class="card tile c12" style="padding-block:6px"><div class="rows">' +
      '<button class="rowl" type="button" id="r-prof"><span class="ic">' + icon('user') + '</span><span class="tx">Имя, телефон, Telegram и город</span><span class="val">' + esc(u.phone) + '</span>' + icon('chevron-right') + '</button>' +
      '<a class="rowl" href="#info"><span class="ic">' + icon('info') + '</span><span class="tx">Частые вопросы</span>' + icon('chevron-right') + '</a>' +
      (API.enabled ? '<button class="rowl" type="button" id="r-tg"><span class="ic">' + icon('send') + '</span><span class="tx">Уведомления в Telegram</span><span class="val">' + (u.tgOn ? 'подключены' : 'не подключены') + '</span>' + icon('chevron-right') + '</button>' : '') +
      '<button class="rowl" type="button" id="r-email"><span class="ic">' + icon('mail') + '</span><span class="tx">Почта</span><span class="val">' + (u.email ? esc(u.email) : 'не указана') + '</span>' + icon('chevron-right') + '</button>' +
      '<button class="rowl" type="button" id="r-pass"><span class="ic">' + icon('key') + '</span><span class="tx">Сменить пароль</span>' + icon('chevron-right') + '</button>' +
      '<button class="rowl" type="button" id="r-home"><span class="ic">' + icon('phone') + '</span><span class="tx">Добавить на экран «Домой»</span><span class="val">' + esc((homeIcons().filter(function (x) { return x[0] === homeIcon(); })[0] || [])[1]) + '</span>' + icon('chevron-right') + '</button>' +
      '<button class="rowl" type="button" id="r-theme"><span class="ic">' + icon(themeMode() === 'dark' ? 'moon' : 'sun') + '</span><span class="tx">Тема оформления</span><span class="val">' + THEME_NAMES[themeMode()] + '</span>' + icon('chevron-right') + '</button>' +
      '<button class="rowl" type="button" id="r-bday"' + (bd ? ' disabled' : '') + '><span class="ic">' + icon('gift') + '</span><span class="tx">День рождения</span><span class="val">' + (bd ? (+bd[1]) + ' ' + MONTHS[+bd[0] - 1] : 'указать') + '</span>' + icon('chevron-right') + '</button>' +
      '<button class="rowl" type="button" id="r-frame"><span class="ic">' + icon('star') + '</span><span class="tx">Рамка аватара</span><span class="val">' + esc((RULES.frames.filter(function (f) { return f.id === u.frame; })[0] || {}).name || '') + '</span>' + icon('chevron-right') + '</button>' +
      (u.avatar ? '<button class="rowl" type="button" id="r-noava"><span class="ic">' + icon('camera') + '</span><span class="tx">Убрать фото</span>' + icon('chevron-right') + '</button>' : '') +
      '<button class="rowl" type="button" id="r-logout"><span class="ic">' + icon('logout') + '</span><span class="tx">Выйти</span>' + icon('chevron-right') + '</button>' +
      '<button class="rowl danger" type="button" id="r-del"><span class="ic">' + icon('trash') + '</span><span class="tx">Удалить аккаунт</span>' + icon('chevron-right') + '</button>' +
      '</div></div></div>';
    growBars(v); drawTasks(v);
    var on = function (id, fn) { var el = $('#' + id, v); if (el) el.addEventListener('click', fn); };
    on('ach-toggle', toggleAchievements);
    on('ava-cam', pickAvatar); on('add-email', emailModal); on('r-prof', profileModal); on('r-email', emailModal); on('r-pass', passModal); on('r-home', homeModal); on('r-theme', themeModal);
    on('r-tg', tgModal); on('r-bday', bdayModal); on('r-frame', framesModal); on('r-del', deleteModal); on('all-levels', levelsModal);
    on('r-noava', async function () {
      if (avatarBusy) return;
      avatarProgress(true);
      try { await saveAvatar('', API.getSession()); } finally { avatarProgress(false); }
    });
    on('r-logout', function () {
      confirmBox({ tone: 'out', top: '<div class="lo-who"><span class="lo-ava">' + ava(u) + '<i>' + icon('logout') + '</i></span><b>' + esc(u.name) + '</b><small>@' + esc(u.login) + '</small></div>',
        title: 'Выйти из аккаунта?', text: 'Ониксы, заказы и промокоды сохранятся. Вернуться можно в любой момент по логину и паролю.',
        actions: [{ label: 'Остаться', cls: 'btn-ghost dl-keep' }, { label: 'Выйти', icon: 'logout', cls: 'go', run: function () { API.call('logout'); API.setSession(''); setUser(null); toast('Вы вышли из аккаунта'); } }] });
    });
    on('checkin-btn', function () { doCheckin($('#checkin-btn', v)); });
    on('ref-share', function () {
      var text = 'Заходи в ONION SHOP, по моей ссылке +' + R.refFriend + ' ониксов при регистрации';
      try { if (navigator.share) { navigator.share({ title: 'ONION SHOP', text: text, url: refLink }).catch(function () { /* отменили */ }); return; } } catch (e) { /* */ }
      copyText(refLink, 'Ссылка-приглашение скопирована');
    });
    $$('[data-wx]', v).forEach(function (b) { b.addEventListener('click', function () { API.call('waitlist', { productId: b.getAttribute('data-wx'), on: false }).then(function (r) { if (r.ok) setUser(r.user); }); }); });
    bindOrders(v, dashOrders);
  }

  // ------------------------------------------------------------ рулетка (карусель)
  var spinning = false, rlTimer = null, rlPos = 0;
  function rlInfo(id) {
    var w = RULES.wheel.filter(function (x) { return x.id === id; })[0] || { id: id };
    var c = w.tokens ? 'tok' : w.xp ? 'xp' : w.frame ? 'fr' : w.promo ? 'pr' : w.spins ? 're' : 'none';
    return { id: id, c: c, n: w.tokens || w.xp || w.promo || w.spins || 0, rare: w.frame === 'rare' };
  }
  function rlSym(p) { return p.c === 'tok' ? 'i-token' : p.c === 'xp' ? 'rl-xp' : p.c === 'fr' ? (p.rare ? 'rl-frame2' : 'rl-frame') : p.c === 'pr' ? 'rl-ticket' : p.c === 're' ? 'rl-again' : 'rl-empty'; }
  // призы посылки: картинки в стиле оникса (assets/pz, сгенерированы в ChatGPT); оникс и искры остаются из спрайта
  var PZ_IMG = { 'rl-xp': 'xp', 'rl-ticket': 'promo', 'rl-again': 'again', 'rl-frame': 'frame', 'rl-frame2': 'frame2', 'rl-empty': 'empty' };
  function rlUse(id, w, cls) {
    if (PZ_IMG[id]) return '<img class="rl-ico ' + (cls || '') + '" src="assets/pz/' + PZ_IMG[id] + '.png?v=1" alt="" width="' + w + '" height="' + w + '" style="width:' + w + 'px;height:' + w + 'px" decoding="async">';
    return '<svg class="rl-ico ' + (cls || '') + '" style="width:' + w + 'px;height:' + w + 'px" aria-hidden="true"><use href="#' + id + '"/></svg>'; }
  function rlBig(p) { return (p.c === 'tok' && p.n >= 300) || (p.c === 'xp' && p.n >= 300) || (p.c === 'fr' && p.rare) || (p.c === 'pr' && p.n >= 5) || (p.c === 're' && p.n >= 2); }
  function updateRoulBalance() {
    var u = acct.user, b = $('#roul-bal'); if (!b || !u) return;
    b.innerHTML = tk('lg') + '<span>' + num(u.balance) + '</span>';
    var fb = $('#spin-free'); if (fb) { fb.hidden = !u.freeSpins; fb.textContent = 'Открыть бесплатно'; fb.disabled = spinning; }
    var fbd = $('#roul-free'); if (fbd) fbd.textContent = u.freeSpins ? 'Бесплатных посылок: ' + u.freeSpins : 'Раз в день бесплатно';
    var pbtn = $('#spin-paid'); if (pbtn) { pbtn.disabled = spinning || u.balance < RULES.spinCost; pbtn.querySelector('span').textContent = spinning ? 'Сканируем…' : 'Открыть за ' + RULES.spinCost; }
  }
  /* «Игра» одна: посылка с сюрпризом (#roulette). Других игр в магазине нет. */
  // «Назад» в играх: из «Игр» туда, откуда пришли (последний экран вне игр), без истории: кабинет или главная
  /* кнопка «Назад» для всех разделов: в начале страницы видна подпись, при прокрутке кнопка
     сжимается в круглую и едет следом у левого края, почти не закрывая содержимое */
  function backBar(id, label) {
    return '<div class="back-bar"><button class="back-btn" type="button" id="' + id + '" aria-label="' + esc(label) + '"><span class="bk-i">' + icon('chevron-right') + '</span><span class="bk-l">' + esc(label) + '</span></button></div>';
  }
  function bindBack(id, fallback, root) {
    var b = $('#' + id, root || document); if (!b) return;
    b.addEventListener('click', function () { if (routed > 1) history.back(); else go(fallback || ''); });
    stuckBars();
  }
  var stuckRaf = 0;
  function stuckBars() {
    if (stuckRaf) return;
    stuckRaf = requestAnimationFrame(function () {
      stuckRaf = 0;
      var top = ($('.hdr') || {}).offsetHeight || 0;
      $$('.view:not([hidden]) .back-bar').forEach(function (bar) {
        var box = bar.parentNode.getBoundingClientRect();
        bar.classList.toggle('stuck', window.scrollY > 4 && bar.getBoundingClientRect().top <= top + 12 && box.top < top);
      });
    });
  }
  window.addEventListener('scroll', stuckBars, { passive: true });
  function gamesBack() {
    var t = lastOutside;
    if (typeof t !== 'string' || t === 'games') t = acct.user ? 'account' : '';
    location.hash = t;
  }

  /* ------------------------------------------------------------ «Посылка на рентгене»
     Одна кнопка: посылка из Китая едет в сканер таможни, рентген показывает, что внутри,, штамп «ПРОВЕРЕНО».
     Приз и списание ониксов определяет сервер (тот же action 'spin', те же шансы и цена). */
  var pxStop = null;
  function pxIcon(info, pr) {
    if (pr && pr.frameId) return '<span class="px-ava">' + ava({ name: acct.user && acct.user.name, avatar: acct.user && acct.user.avatar, frame: pr.frameId }, 'lg') + '</span>';
    return rlUse(rlSym(info), 92);
  }
  function pxCap(info, pr) {
    var n = info.n;
    if (info.c === 'tok') return ['+' + num(n), tokWord(n)];
    if (info.c === 'xp') return ['+' + n + ' XP', 'опыт к уровню'];
    if (info.c === 'pr') return ['−' + n + '%', 'промокод' + (pr && pr.code ? ' ' + pr.code : '')];
    if (info.c === 'fr') return [pr && pr.frameName ? '«' + pr.frameName + '»' : 'Рамка', 'для аватара'];
    if (info.c === 're') return ['+' + n, n === 1 ? 'посылка бесплатно' : 'посылки бесплатно'];
    return ['Пусто', 'в этот раз посылка пустая'];
  }
  /* ---- ангар: фон и «живые» декорации. Люди и техника появляются в случайном порядке,
     с разной скоростью, остановками и занятиями, поэтому сцена не повторяется. */
  var HG_BG = '<svg class="hg-bg" viewBox="0 0 400 130" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
    '<defs><linearGradient id="hgw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3957"/><stop offset="1" stop-color="#3d4d6c"/></linearGradient>' +
    '<linearGradient id="hgd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6f3ff"/><stop offset="1" stop-color="#9cc9ee"/></linearGradient>' +
    '<linearGradient id="hgs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe0ff" stop-opacity=".55"/><stop offset="1" stop-color="#bfe0ff" stop-opacity="0"/></linearGradient></defs>' +
    '<rect width="400" height="130" fill="url(#hgw)"/>' +
    '<g stroke="#0b1530" stroke-opacity=".28" stroke-width="1.2"><path d="M0 22H400"/><path d="M0 12L50 22L100 12L150 22L200 12L250 22L300 12L350 22L400 12"/><path d="M0 12H400"/></g>' +
    '<g fill="#0b1530" fill-opacity=".14"><rect x="20" y="26" width="3" height="104"/><rect x="92" y="26" width="3" height="104"/><rect x="164" y="26" width="3" height="104"/><rect x="236" y="26" width="3" height="104"/><rect x="308" y="26" width="3" height="104"/><rect x="380" y="26" width="3" height="104"/></g>' +
    '<g><rect x="34" y="30" width="46" height="14" rx="2" fill="url(#hgd)"/><rect x="132" y="30" width="46" height="14" rx="2" fill="url(#hgd)"/><rect x="222" y="30" width="46" height="14" rx="2" fill="url(#hgd)"/>' +
    '<path d="M34 44L80 44L96 130L18 130Z" fill="url(#hgs)" opacity=".5"/><path d="M222 44L268 44L284 130L206 130Z" fill="url(#hgs)" opacity=".4"/></g>' +
    '<g><rect x="296" y="46" width="80" height="84" rx="3" fill="url(#hgd)"/><g fill="#8794ad"><rect x="296" y="46" width="80" height="6"/><rect x="296" y="55" width="80" height="6"/><rect x="296" y="64" width="80" height="6"/></g><rect x="292" y="42" width="88" height="5" fill="#243050"/></g>' +
    '<g><rect x="8" y="62" width="64" height="3" fill="#7e8ba6"/><rect x="8" y="88" width="64" height="3" fill="#7e8ba6"/><rect x="8" y="114" width="64" height="3" fill="#7e8ba6"/><rect x="8" y="62" width="3" height="68" fill="#7e8ba6"/><rect x="69" y="62" width="3" height="68" fill="#7e8ba6"/>' +
    '<rect x="14" y="74" width="18" height="14" fill="#c99358"/><rect x="34" y="70" width="14" height="18" fill="#b4814a"/><rect x="50" y="76" width="16" height="12" fill="#d3a46b"/><rect x="14" y="100" width="22" height="14" fill="#b4814a"/><rect x="38" y="96" width="12" height="18" fill="#c99358"/><rect x="52" y="102" width="14" height="12" fill="#d3a46b"/></g>' +
    '<g transform="translate(150 48)"><rect width="100" height="14" rx="2" fill="#f2c230"/><g fill="#1b2236"><path d="M0 0h8l-8 14zM14 0h8L8 14H0zM28 0h8L22 14h-8zM42 0h8L36 14h-8zM56 0h8L50 14h-8zM70 0h8L64 14h-8zM84 0h8L78 14h-8zM98 0h2v14h-8z" opacity=".16"/></g><text x="50" y="10.4" text-anchor="middle" font-family="ui-monospace,monospace" font-size="8.4" font-weight="800" fill="#1b2236" letter-spacing=".6">ЗОНА ДОСМОТРА</text></g>' +
    '</svg>';
  var HG_LAMPS = '<i class="hg-lamp" style="left:14%"></i><i class="hg-lamp" style="left:50%"></i><i class="hg-lamp" style="left:86%"></i>';
  function hgRand(a, b) { return a + Math.random() * (b - a); }
  function hgPick(a) { return a[Math.floor(Math.random() * a.length)]; }
  var HG_VEST = ['#ff8a2a', '#ffd23a', '#79d97a', '#ff6b6b', '#58b8ff'], HG_HELM = ['#ffffff', '#ffd23a', '#2d7cff', '#ff8a2a'], HG_SKIN = ['#e9b996', '#c98f66', '#8d5a3b', '#f2cfae'];
  /* рабочий: руки прямые; с коробкой, планшетом или тележкой руки вытянуты вперёд */
  function hgWorkerSvg(vest, helm, skin, hold) {
    // коробка: прямые руки вытянуты вперёд, коробка перед ними; планшет: рука опущена и держит его внизу, шаг обычный
    var box = hold === 'box' ? '<rect x="21" y="10.5" width="12" height="10" rx="1" fill="#c99358"/><rect x="21" y="14" width="12" height="2.2" fill="#ecd0a6"/><circle cx="21.4" cy="15.6" r="1.7" fill="' + skin + '"/>' : '';
    var tab = hold === 'tab' ? '<rect x="19.6" y="23.5" width="5.6" height="8" rx="1" fill="#1d2740" stroke="#9fd0ff" stroke-width=".7"/><rect x="20.5" y="24.6" width="3.8" height="5.4" rx=".4" fill="#7fd8ff" opacity=".85"/><circle cx="19.4" cy="27.4" r="1.7" fill="' + skin + '"/>' : '';
    return '<svg viewBox="0 0 28 46" width="28" height="46" aria-hidden="true">' +
      '<g class="hw-l hw-l1"><rect x="8" y="28" width="4.6" height="16" rx="1.8" fill="#263253"/><rect x="7.2" y="42" width="7" height="3.2" rx="1.4" fill="#0f1830"/></g>' +
      '<g class="hw-l hw-l2"><rect x="14" y="28" width="4.6" height="16" rx="1.8" fill="#34426a"/><rect x="13.4" y="42" width="7" height="3.2" rx="1.4" fill="#0f1830"/></g>' +
      '<g class="hw-a hw-a2"' + (tab ? ' style="transform-box:view-box;transform-origin:19px 15px"' : '') + '><rect x="17.2" y="14" width="3.6" height="13" rx="1.8" fill="' + vest + '"/>' + tab + '</g>' +
      '<rect x="6" y="12" width="15" height="18" rx="4.5" fill="' + vest + '"/><rect x="6" y="19.5" width="15" height="2.4" fill="#f4f9ff" opacity=".85"/>' +
      '<rect x="11.6" y="9" width="4.2" height="4" fill="' + skin + '"/><circle cx="13.6" cy="7.6" r="5" fill="' + skin + '"/>' +
      '<path d="M8.2 7.4a5.4 5.4 0 0 1 10.8 0z" fill="' + helm + '"/><rect x="7.4" y="6.8" width="12.4" height="1.9" rx=".9" fill="' + helm + '"/>' +
      '<g class="hw-a hw-a1"><rect x="5" y="14" width="3.6" height="13" rx="1.8" fill="' + vest + '" opacity=".82"/></g>' + box + '</svg>';
  }  function hgCartSvg() {
    var bx = '', n = 1 + Math.floor(Math.random() * 3), i;
    for (i = 0; i < n; i++) bx += '<rect x="' + (6 + i * 11) + '" y="' + (6 + (i % 2) * 2) + '" width="' + (9 + Math.floor(Math.random() * 4)) + '" height="' + (11 - (i % 2) * 2) + '" rx="1" fill="' + hgPick(['#c99358', '#b4814a', '#d3a46b']) + '"/>';
    return '<svg class="hg-cart" viewBox="0 0 44 30" width="44" height="30" aria-hidden="true">' + bx + '<rect x="3" y="17" width="38" height="4" rx="1.5" fill="#8794ad"/><path d="M3 17V5" stroke="#8794ad" stroke-width="2.2" stroke-linecap="round"/><circle cx="10" cy="25" r="3.6" fill="#1b2236"/><circle cx="34" cy="25" r="3.6" fill="#1b2236"/></svg>';
  }
  function hgForkSvg(load) {
    var ld = '';
    if (load) ld = '<rect x="62" y="31" width="20" height="3" fill="#b78650"/><rect x="63" y="19" width="17" height="12" rx="1" fill="#c99358"/><rect x="63" y="25" width="17" height="2.4" fill="#ecd0a6"/>' + (Math.random() < .5 ? '<rect x="66" y="9" width="12" height="10" rx="1" fill="#b4814a"/>' : '');
    return '<svg viewBox="0 0 88 58" width="88" height="58" aria-hidden="true">' +
      '<rect x="56" y="4" width="4" height="46" fill="#3b4767"/><g class="fk-fork"><rect x="58" y="34" width="26" height="3.4" fill="#9aa7bd"/><rect x="58" y="22" width="3" height="15" fill="#9aa7bd"/>' + ld + '</g>' +
      '<rect x="3" y="22" width="16" height="24" rx="4" fill="#d9860b"/><rect x="8" y="26" width="46" height="20" rx="4.5" fill="#f6a21a"/>' +
      '<path d="M22 26V9H46V26" fill="none" stroke="#26324a" stroke-width="2.4"/><rect x="20" y="6" width="28" height="4" rx="1.5" fill="#26324a"/>' +
      '<circle cx="34" cy="17" r="3.6" fill="#e9b996"/><path d="M30.2 16.6a3.8 3.8 0 0 1 7.6 0z" fill="#ffd23a"/><rect x="30" y="20" width="8" height="7" rx="2" fill="#ff8a2a"/>' +
      '<circle cx="35" cy="3.4" r="2.6" class="fk-beacon" fill="#ff7a00"/>' +
      '<g class="hg-wh"><circle cx="22" cy="49" r="7.4" fill="#151c2f"/><circle cx="22" cy="49" r="3" fill="#8794ad"/><rect x="21.2" y="42.4" width="1.6" height="13.2" fill="#3b4767"/></g><g class="hg-wh"><circle cx="50" cy="50" r="5.6" fill="#151c2f"/><circle cx="50" cy="50" r="2.2" fill="#8794ad"/><rect x="49.3" y="45" width="1.4" height="10" fill="#3b4767"/></g></svg>';
  }
  function hgVanSvg() {
    return '<svg viewBox="0 0 116 58" width="116" height="58" aria-hidden="true">' +
      '<rect x="3" y="6" width="80" height="38" rx="6" fill="#eef3fb"/><rect x="3" y="28" width="80" height="6" fill="' + hgPick(['#2d7cff', '#ff8a2a', '#2fb67a']) + '"/>' +
      '<path d="M83 14H100Q108 14 112 26L113 44H83Z" fill="#dfe7f3"/><path d="M90 18H100Q105 18 108 26H90Z" fill="#8fd0ff"/><rect x="2" y="42" width="112" height="4" rx="2" fill="#7e8ba6"/>' +
      '<g class="hg-wh"><circle cx="28" cy="49" r="7.6" fill="#151c2f"/><circle cx="28" cy="49" r="3" fill="#8794ad"/><rect x="27.2" y="42.2" width="1.6" height="13.6" fill="#3b4767"/></g><g class="hg-wh"><circle cx="92" cy="49" r="7.6" fill="#151c2f"/><circle cx="92" cy="49" r="3" fill="#8794ad"/><rect x="91.2" y="42.2" width="1.6" height="13.6" fill="#3b4767"/></g></svg>';
  }
  /* сцена: box, belt, tunnel, actors */
  function pxHangar(root) {
    var layer = $('#hg-actors', root), box = $('#px-hangar', root), alive = 0, last = '', stopped = false, cars = 0;
    function W() { return box.clientWidth || 340; }
    function ok() { return !stopped && document.body.contains(layer); }
    function wait(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }
    /* Глубина d: 0 у самой ленты, 1 у дальней стены. Высоту «пола» читаем из вёрстки (на телефоне и компьютере она разная),
       поэтому колёса и ноги всегда стоят на полу, а не над стыком пола со стеной. Чем дальше, тем мельче. */
    function lane(d) {
      var fl = box.querySelector('.hg-floor'), rl = box.querySelector('.px-rollers');
      var floorTop = fl ? fl.offsetHeight : 80, beltTop = rl ? Math.round(box.getBoundingClientRect().bottom - rl.getBoundingClientRect().top) : 28;
      if (!(beltTop > 0 && beltTop < floorTop)) beltTop = 28;
      var near = beltTop + 6, far = Math.max(near + 10, floorTop - 10);
      return { yb: Math.round(near + d * (far - near)), sc: +(1 - d * 0.28).toFixed(3) };
    }
    function mk(html, cls, d, w) {
      var L = lane(d), el = document.createElement('div');
      el.className = 'hg-a ' + (cls || ''); el.style.bottom = L.yb + 'px'; el.style.zIndex = String(100 - Math.round(d * 60)); el.style.width = w + 'px';
      el.innerHTML = '<div class="hg-sc" style="transform:scale(' + L.sc + ')"><div class="hg-in">' + html + '</div></div>'; layer.appendChild(el); alive++; el._d = d; return el;
    }
    function done(el) { if (el.parentNode) el.parentNode.removeChild(el); alive--; if (el._car) cars--; }
    function face(el, dir) { el.querySelector('.hg-in').classList.toggle('rev', dir < 0); }
    function go(el, x0, x1, speed, ease) {
      return new Promise(function (res) {
        if (!ok()) { res(); return; }
        face(el, x1 >= x0 ? 1 : -1); el.classList.add('mv');
        var an = el.animate([{ transform: 'translateX(' + x0 + 'px)' }, { transform: 'translateX(' + x1 + 'px)' }], { duration: Math.max(60, Math.abs(x1 - x0) / speed * 1000), easing: ease || 'linear', fill: 'forwards' });
        an.onfinish = function () { el.classList.remove('mv'); res(); }; an.oncancel = function () { res(); };
      });
    }
    var ARRIVE = 'cubic-bezier(.25,.6,.35,1)', LEAVE = 'cubic-bezier(.55,0,.75,.45)';
    function worker(opt) {
      opt = opt || {};
      var w = W(), kind = opt.kind || hgPick(['walk', 'walk', 'box', 'box', 'cart', 'check', 'wave']), dir = opt.dir || (Math.random() < .5 ? 1 : -1);
      var vest = hgPick(HG_VEST), helm = hgPick(HG_HELM), skin = hgPick(HG_SKIN), d = opt.d != null ? opt.d : hgRand(.15, .95);
      var hold = kind === 'box' ? 'box' : kind === 'check' ? 'tab' : '';
      var el = mk('<span class="hg-ppl' + (kind === 'box' || kind === 'cart' ? ' hw-carry' : '') + '">' + hgWorkerSvg(vest, helm, skin, hold) + '</span>' + (kind === 'cart' ? hgCartSvg() : ''), 'hg-w', d, kind === 'cart' ? 74 : 28);
      var ppl = el.querySelector('.hg-ppl'); ppl.style.setProperty('--st', hgRand(.5, .85).toFixed(2) + 's');
      var speed = (kind === 'cart' ? hgRand(20, 30) : hgRand(26, 50)) * (1 - d * .28), x0 = opt.x0 != null ? opt.x0 : (dir > 0 ? -90 : w + 20), far = dir > 0 ? w + 20 : -90;
      var p1 = opt.stopAt != null ? opt.stopAt : hgRand(.18, .82) * w;
      go(el, x0, p1, speed).then(function () {
        if (!ok()) return;
        var act = opt.act || (kind === 'check' ? 'look' : kind === 'wave' ? 'wave' : Math.random() < .4 ? hgPick(['look', 'look', 'back']) : '');
        if (!act) return go(el, p1, far, speed);
        ppl.classList.add('hw-stand');
        if (act === 'wave') ppl.classList.add('hw-wave');
        return wait(hgRand(1400, 3600)).then(function () {
          ppl.classList.remove('hw-stand', 'hw-wave');
          if (act === 'back') return go(el, p1, dir > 0 ? -90 : w + 20, speed);
          return go(el, p1, far, speed);
        });
      }).then(function () { done(el); });
      return el;
    }
    /* техника: одновременно не больше одной машины, чтобы погрузчик и фургон не проезжали друг сквозь друга */
    function fork() {
      var w = W(), dir = Math.random() < .5 ? 1 : -1, load = Math.random() < .65, el = mk(hgForkSvg(load), 'hg-f', hgRand(.04, .22), 88);
      el._car = true; cars++;
      var x0 = dir > 0 ? -110 : w + 30, far = dir > 0 ? w + 30 : -110, speed = hgRand(46, 70), p1 = hgRand(.25, .75) * w, stopIt = Math.random() < .6;
      var mast = el.querySelector('.fk-fork');
      go(el, x0, stopIt ? p1 : far, speed, stopIt ? ARRIVE : 'linear').then(function () {
        if (!stopIt || !ok()) return;
        mast.style.transition = 'transform .9s ease-in-out'; mast.style.transform = 'translateY(' + (Math.random() < .5 ? -16 : -6) + 'px)';
        return wait(hgRand(1500, 2600)).then(function () { mast.style.transform = 'translateY(0)'; return wait(900); }).then(function () { return go(el, p1, far, speed, LEAVE); });
      }).then(function () { done(el); });
    }
    function van() {
      var w = W(), dir = Math.random() < .5 ? 1 : -1, d = hgRand(.62, .78), el = mk(hgVanSvg(), 'hg-v', d, 116);
      el._car = true; cars++;
      var x0 = dir > 0 ? -140 : w + 30, far = dir > 0 ? w + 30 : -140, speed = hgRand(55, 80), p1 = hgRand(.3, .7) * w, stopIt = Math.random() < .7;
      go(el, x0, stopIt ? p1 : far, speed, stopIt ? ARRIVE : 'linear').then(function () {
        if (!stopIt || !ok()) return;
        if (Math.random() < .6) worker({ x0: p1 + 40, dir: -dir, kind: 'box', d: Math.max(.1, d - .3), stopAt: p1 + 40 + (dir > 0 ? -1 : 1) * 60 });
        return wait(hgRand(2200, 4200)).then(function () { return go(el, p1, far, speed, LEAVE); });
      }).then(function () { done(el); });
    }
    function pair() {
      var w = W(), mid = hgRand(.35, .65) * w, d = hgRand(.3, .7);
      worker({ dir: 1, x0: -90, stopAt: mid - 18, act: 'look', kind: 'walk', d: d });
      worker({ dir: -1, x0: w + 20, stopAt: mid + 18, act: 'wave', kind: 'walk', d: d });
    }
    function next() {
      if (!ok()) return;
      if (alive < 4 && !document.hidden && layer.offsetParent) {
        var kinds = ['w', 'w', 'w', 'w', 'f', 'f', 'v', 'p'].filter(function (k) { return k !== last || k === 'w'; }), k = hgPick(kinds);
        if ((k === 'f' || k === 'v') && cars) k = 'w';
        last = k;
        if (k === 'f') fork(); else if (k === 'v') van(); else if (k === 'p') pair(); else worker();
      }
      setTimeout(next, hgRand(1100, 2800));
    }
    function lamps() {
      if (!ok()) return;
      var ls = box.querySelectorAll('.hg-lamp'), l = ls[Math.floor(Math.random() * ls.length)];
      if (l) { l.classList.add('flick'); setTimeout(function () { l.classList.remove('flick'); }, hgRand(160, 420)); }
      setTimeout(lamps, hgRand(2500, 7000));
    }
    if (REDUCED) { worker({ x0: .3 * W(), stopAt: .3 * W(), act: 'look' }); return function () { stopped = true; }; }
    worker({ dir: 1, x0: hgRand(.1, .35) * W(), kind: 'box' }); worker({ dir: -1, x0: hgRand(.6, .9) * W(), kind: 'walk', d: hgRand(.4, .9) });
    setTimeout(next, 900); setTimeout(lamps, 2000);
    return function () { stopped = true; };
  }
  function renderRoulette() {
    var v = $('#v-roulette');
    clearInterval(rlTimer); rlTimer = null;
    if (pxStop) { pxStop(); pxStop = null; }
    if (!API.enabled) { v.innerHTML = '<div class="empty"><span class="ico">' + icon('gift') + '</span><h3>Посылка скоро появится</h3><a class="btn" href="#catalog">В каталог</a></div>'; return; }
    var u = acct.user, busyNow = false, idleI = 0, IDLE = ['t100', 'xp100', 'promo', 'frame', 're1', 't500'];
    var CAP0 = '<b>Что внутри?</b><span>Посылка проходит рентген, и вы сразу видите приз</span>';
    v.innerHTML = backBar('rl-back', 'Назад') + '<div class="pad roul-head" style="padding:0 0 10px"><div><h1>Посылка с сюрпризом</h1></div></div>' +
      '<section class="px" id="px">' +
      '<div class="rl-bar">' + (u ? '<span class="rl-chipb" id="roul-bal"></span><span class="rl-free" id="roul-free"></span>' : '<span class="rl-chipb">' + rlUse('i-token', 26) + '<span>Посылка</span></span><span class="rl-free">Войдите, чтобы открыть</span>') + '</div>' +
      '<div class="px-station">' +
        '<div class="px-mon" id="px-mon"><div class="px-mon-h"><span>РЕНТГЕН</span><span id="px-st">ГОТОВ</span></div>' +
          '<div class="px-screen" id="px-screen"><i class="px-grid"></i><div class="px-box"><i class="px-tape"></i><div class="px-item" id="px-item"></div></div><i class="px-beam"></i><b class="px-stamp" id="px-stamp">ПРОВЕРЕНО</b></div></div>' +
        '<div class="px-hangar" id="px-hangar">' + HG_BG + HG_LAMPS + '<div class="hg-floor"></div><div class="hg-actors" id="hg-actors"></div>' +
          '<div class="px-belt" id="px-belt"><div class="px-tunnel"><b class="px-beacon"></b><i></i></div><div class="px-parcel" id="px-parcel"><i class="px-ptape"></i><span class="px-lbl"><i></i></span><img src="' + LOGO + '" alt="" width="22" height="22"></div><div class="px-rollers"></div></div>' +
        '</div>' +
      '</div>' +
      '<div class="px-cap" id="px-cap" aria-live="polite">' + CAP0 + '</div>' +
      (u ? '<button class="rl-go" id="spin-paid" type="button">' + rlUse('i-token', 24) + '<span>Открыть за ' + RULES.spinCost + '</span></button><button class="rl-go2" id="spin-free" type="button" hidden></button>' : '<button class="rl-go" id="spin-guest" type="button">' + icon('user') + '<span>Войти и получить ' + RULES.reward.register + ' ' + tokWord(RULES.reward.register) + '</span></button>') +
      '</section>';
    var px = $('#px', v), item = $('#px-item', v), cap = $('#px-cap', v), st = $('#px-st', v), stamp = $('#px-stamp', v), parcel = $('#px-parcel', v), belt = $('#px-belt', v), pxAn = null;
    pxStop = pxHangar(v);
    /* положения коробки на ленте, px от левого края */
    function bw() { return belt.clientWidth || 340; }
    function xWait() { return 12; }
    function xMid() { return Math.round(bw() / 2 - parcel.offsetWidth / 2); }
    function xIn() { return -parcel.offsetWidth - 20; }
    function xOut() { return bw() + 24; }
    function put(x) { if (pxAn) { pxAn.cancel(); pxAn = null; } parcel.style.transform = 'translateX(' + x + 'px)'; parcel.style.visibility = 'visible'; }
    function curX() { var m = /translateX\((-?[\d.]+)px\)/.exec(parcel.style.transform || ''); var r = parcel.getBoundingClientRect(), b = belt.getBoundingClientRect(); return r.width ? Math.round(r.left - b.left) : (m ? +m[1] : 0); }
    function run(on) { belt.classList.toggle('run', !!on); }
    function slide(x1, ms, ease) {
      return new Promise(function (res) {
        var x0 = curX(); run(true);
        if (REDUCED) { put(x1); run(false); res(); return; }
        if (pxAn) pxAn.cancel();
        pxAn = parcel.animate([{ transform: 'translateX(' + x0 + 'px)' }, { transform: 'translateX(' + x1 + 'px)' }], { duration: ms, easing: ease || 'linear', fill: 'forwards' });
        var an = pxAn; an.onfinish = function () { if (pxAn === an) { parcel.style.transform = 'translateX(' + x1 + 'px)'; an.cancel(); pxAn = null; } run(false); res(); };
        an.oncancel = function () { res(); };
      });
    }
    function arrive() { put(xIn()); return slide(xWait(), 800, 'cubic-bezier(.25,.55,.4,1)'); }
    function idleShow() { var info = rlInfo(IDLE[idleI++ % IDLE.length]); item.className = 'px-item ghost'; item.innerHTML = pxIcon(info); }
    function idleOn() { clearInterval(rlTimer); idleShow(); rlTimer = setInterval(function () { if (!$('#px')) { clearInterval(rlTimer); return; } if (!busyNow && !document.hidden) idleShow(); }, 2600); }
    function setState(s, t) { px.setAttribute('data-s', s); st.textContent = t; }
    function reveal(r, real) {
      var info = rlInfo(r.prize.id), c = pxCap(info, r.prize), big = rlBig(info);
      if (r.prize.capXp) c = ['+' + r.prize.capXp + ' XP', 'баланс ониксов на максимуме, вместо ониксов опыт'];
      item.className = 'px-item xray'; item.innerHTML = pxIcon(info, r.prize);
      setState('found', info.c === 'none' ? 'ПУСТО' : 'НАЙДЕНО');
      setTimeout(function () {
        item.className = 'px-item real' + (big ? ' big' : '');
        stamp.textContent = info.c === 'none' ? 'ПУСТО' : 'ПРОВЕРЕНО'; stamp.className = 'px-stamp on' + (info.c === 'none' ? ' grey' : '');
        cap.innerHTML = '<b class="' + (info.c === 'none' ? '' : 'win') + '">' + esc(c[0]) + '</b><span>' + esc(c[1]) + '</span>';
        setState('done', 'ГОТОВ');
        setUser(real); updateRoulBalance();
        if (big) { px.classList.add('px-flash'); setTimeout(function () { px.classList.remove('px-flash'); }, 900); confetti(160); }
        if (r.prize.frameId) toast('Рамка «' + (r.prize.frameName || '') + '» в кабинете, раздел «Рамка аватара»');
        else if (r.prize.code) toast('Промокод ' + r.prize.code + ' уже в кабинете');
        /* проверенная коробка едет дальше и уходит за край, следом слева выезжает новая */
        slide(xOut(), 950, 'cubic-bezier(.45,0,.85,.55)').then(function () {
          if (!$('#px')) return;
          parcel.style.visibility = 'hidden';
          return new Promise(function (res) { setTimeout(res, REDUCED ? 0 : 450); });
        }).then(function () {
          if (!$('#px')) return;
          return arrive();
        }).then(function () {
          if (!$('#px')) return;
          busyNow = false; spinning = false; updateRoulBalance();
          setTimeout(function () { if (!busyNow && $('#px')) { stamp.className = 'px-stamp'; idleOn(); } }, 2800);
        });
      }, REDUCED ? 50 : 280);
    }
    function fail(msg) {
      slide(xWait(), 500, 'ease-out').then(function () { busyNow = false; spinning = false; setState('idle', 'ГОТОВ'); cap.innerHTML = CAP0; updateRoulBalance(); idleOn(); });
      toast(msg, null, 'warn');
    }
    function doOpen(free) {
      if (busyNow || !acct.user) return;
      if (!free && acct.user.balance < RULES.spinCost) { toast('Нужно ' + RULES.spinCost + ' ониксов. Выполните задания или отметьтесь в кабинете', null, 'warn'); return; }
      busyNow = true; clearInterval(rlTimer); spinning = true; updateRoulBalance();
      stamp.className = 'px-stamp'; item.className = 'px-item'; item.innerHTML = '';
      cap.innerHTML = '<b>Сканируем…</b><span>Посылка едет в рентген</span>';
      setState('in', 'ПРИЁМ');
      var res = null, scanned = false, scanAt = 0, shown = false, SCAN = REDUCED ? 80 : 600;
      function tryShow() {
        if (shown || !scanned || !res) return; shown = true;
        setTimeout(function () { spinning = false; reveal(res.r, res.real); }, Math.max(0, SCAN - (Date.now() - scanAt)));
      }
      slide(xMid(), 900, 'cubic-bezier(.2,.5,.4,1)').then(function () { if (!busyNow) return; setState('scan', 'СКАН'); scanned = true; scanAt = Date.now(); tryShow(); });
      API.call('spin', { free: free }).then(function (r) {
        if (!r.ok) { shown = true; fail(r.error); return; }
        var sh = Object.assign({}, acct.user, { balance: acct.user.balance - (free ? 0 : RULES.spinCost), freeSpins: acct.user.freeSpins - (free ? 1 : 0) });
        var real = r.user; acct.user = sh; updateRoulBalance(); updateAcctUI();
        res = { r: r, real: real }; tryShow();
      }, function () { shown = true; fail('Нет связи, попробуйте ещё раз'); });
    }
    setState('idle', 'ГОТОВ'); updateRoulBalance(); idleOn(); put(xWait());
    var rb = $('#rl-back', v); if (rb) rb.addEventListener('click', function () { gamesBack(); });
    var g = $('#spin-guest', v); if (g) g.addEventListener('click', function () { requireAuth('roulette'); });
    var pbtn = $('#spin-paid', v); if (pbtn) pbtn.addEventListener('click', function () { doOpen(false); });
    var fb = $('#spin-free', v); if (fb) fb.addEventListener('click', function () { doOpen(true); });
  }

  // ------------------------------------------------------------ информация
  function faqItem(q, body) { return '<details><summary>' + q + icon('chevron-down') + '</summary><div class="acc-body">' + body + '</div></details>'; }
  function faqGroup(title, items) { return '<div class="sec"><h2 class="faq-h">' + title + '</h2><div class="acc card faq">' + items.join('') + '</div></div>'; }
  function renderInfo() {
    track('info');
    var R = RULES.reward, L = RULES.levels;
    var order = [
      faqItem('Как оформить заказ', '<ol class="faq-ol"><li><b>Выберите вещь.</b> В карточке можно пролистать фото и посмотреть характеристики. Если у модели есть замеры, они там же.</li><li><b>Отметьте размер и цвет.</b> Цвет удобнее выбирать по фото: оттенки на снимках настоящие.</li><li><b>Добавьте в корзину.</b> Там можно поменять количество или убрать лишнее.</li><li><b>Проверьте контакты.</b> Имя, телефон и Telegram подставляются из кабинета. Без них заказ не отправится: менеджеру нужно как-то с вами связаться.</li><li><b>Выберите, как получить заказ.</b> Вещи в наличии: самовывоз, Авито Доставка или курьер. Предзаказ: Авито, СДЭК или встреча.</li><li><b>Ониксы и промокод.</b> Это последний шаг, скидка сразу видна в итоговой сумме.</li><li><b>Нажмите «Оформить заказ».</b> Заказ получит номер и уйдёт менеджеру со всем, что вы выбрали, а его статус появится в «Моих заказах». Менеджер проверит заказ и пришлёт в Telegram реквизиты для оплаты.</li></ol><p class="small">Вещь закрепляется за вами, когда менеджер подтвердил заказ и пришла оплата.</p>'),
      faqItem('Чем предзаказ отличается от «В наличии»', '<p><b>В наличии</b> значит, что вещь уже у нас в Москве. Её можно забрать самому или получить Авито Доставкой, обычно за пару дней.</p><p><b>Предзаказ</b> значит, что вещь пока в Китае. Мы выкупаем её у поставщика после того, как вы оформили и оплатили заказ, проверяем и привозим. Ждать дольше, зато цена ниже, а выбор больше.</p><p>Доставка из Китая <b>уже включена в стоимость</b>, доплачивать за неё не нужно.</p><p><a href="' + SHOP.preorderUrl + '" target="_blank" rel="noopener">Подробные условия предзаказа</a></p>'),
      faqItem('Как проходит предзаказ', '<ol class="faq-ol"><li><b>Оформление.</b> Вы сами выбираете на сайте размер, цвет и способ получения и отправляете заказ. Менеджер получает его со всеми этими данными, переспрашивать ничего не нужно.</li><li><b>Подтверждение и оплата.</b> Менеджер проверяет заказ и присылает реквизиты для оплаты.</li><li><b>Выкуп.</b> В течение 12 часов после оплаты мы покупаем вещь у поставщика, и она закреплена за вами.</li><li><b>Дорога до склада.</b> Поставщик обычно отправляет вещь за 1-7 дней, ещё 3-5 дней она едет до нашего склада в Китае.</li><li><b>Проверка на складе.</b> За 1-2 дня вещь проверяют на брак и сверяют с описанием. Вам приходит фотоотчёт, основной бесплатно.</li><li><b>Дорога в Россию.</b> Фурой это 18-32 дня от склада.</li><li><b>Доставка вам.</b> Когда вещь в России, мы передаём её выбранным способом: СДЭК, Авито Доставка или встреча.</li><li><b>Получение.</b> Заказ у вас. Если оставите отзыв, другим будет проще выбрать.</li></ol>'),
      faqItem('Сколько ждать предзаказ', '<p>Если сложить все этапы (выкуп до 12 часов, поставщик 1-7 дней, дорога до склада 3-5 дней, проверка 1-2 дня и доставка 18-32 дня), получится <b>24-47 дней</b>, то есть примерно от 3,5 до 6,5 недели.</p><p>Самолётом быстрее. Это отдельная услуга: стоимость и условия обсуждаются с менеджером, на сайте её не выбрать.</p><p class="small">Сроки примерные. На них влияют праздники в Китае, загрузка перевозчиков и погода. Если что-то задержится, менеджер напишет сам.</p>'),
      faqItem('Размеры и замеры', '<ul><li>Для некоторых моделей указаны замеры: они в разделе «Замеры изделия» в карточке товара. Если такого раздела нет, спросите менеджера.</li><li>В замерах указана ширина самой вещи, а не обхват тела. Проще всего приложить похожую вещь из своего шкафа и сравнить.</li><li>Сомневаетесь между двумя размерами? Напишите менеджеру свои параметры, он подскажет.</li><li>Расхождение в 1-2 см нормально: вещи меряют вручную.</li></ul>'),
      faqItem('Цвета и фото', '<ul><li>На фото показаны настоящие оттенки вещей.</li><li>На экране цвет может выглядеть чуть иначе: многое зависит от яркости и настроек телефона.</li><li>Основной фотоотчёт со склада бесплатный. Если перед отправкой нужны дополнительные фото, их делают по тарифу логиста: 15 ¥ за позицию.</li></ul>'),
      faqItem('Доставка из Китая', '<ul><li>Основной способ: фура, 18-32 дня от склада в Китае.</li><li>Доставка из Китая уже входит в стоимость товара.</li><li>Самолётом быстрее, но такую доставку рассчитывает и согласует менеджер.</li><li>Перед отправкой вещь проверяют и фотографируют на складе.</li></ul>'),
      faqItem('Получение по России', '<ul><li><b>СДЭК до пункта выдачи</b>: оплачивается отдельно, по тарифу СДЭК.</li><li><b>Авито Доставка</b>: по Москве и в другие города, обычно дешевле всего.</li><li><b>Встреча</b>: в Москве бесплатно, время согласуйте с менеджером.</li><li>Трек-номер менеджер пришлёт в Telegram.</li></ul>'),
      faqItem('Получение товаров в наличии', '<ul><li><b>Авито Доставка</b>: по Москве и в другие города, самый быстрый вариант.</li><li><b>Курьер по Москве</b>: бывает не всегда, уточните у менеджера.</li><li><b>Самовывоз</b>: ' + esc(SHOP.address) + '. Время согласуйте с менеджером.</li></ul>'),
      faqItem('Оплата', '<ul><li>Переводом: Сбербанк, Т-Банк, Альфа-Банк или СБП.</li><li>Наличными при встрече в Москве.</li><li>На самом сайте оплаты нет: после подтверждения заказа менеджер пришлёт реквизиты.</li><li>Ониксами и промокодом вместе можно оплатить до 12% заказа, 1 оникс = 0,3 ₽.</li><li>Предзаказ мы выкупаем сразу после оплаты: чем раньше оплата, тем раньше приедет вещь.</li></ul>'),
      faqItem('Статусы заказа', '<ul><li><b>Принят</b>: заказ отправлен, менеджер проверяет позиции.</li><li><b>Выкуплен</b>: вещи выкуплены у поставщика.</li><li><b>Едет в Китай</b>: поставщик везёт вещи на наш склад в Китае.</li><li><b>Проверка товара</b>: проверяем каждую вещь, делаем фотоотчёт и упаковываем заказ.</li><li><b>Едет в Россию</b>: посылка едет из Китая на наш склад в России.</li><li><b>Едет к вам</b>: заказ передан в доставку, детали получения пришлёт менеджер.</li><li><b>Получен</b>: заказ у вас.</li><li><b>Отменён</b>: заказ остановлен, причину объяснит менеджер.</li></ul>'),
      faqItem('Что от нас не зависит', '<ul><li>Задержки у поставщика, на складе или у перевозчика, праздники и погода.</li><li>Скрытый брак, который видно только при проверке. Если найдём, сразу напишем и предложим, как поступить.</li><li>Работа пунктов выдачи и сроки СДЭК или Авито после того, как посылка передана им.</li></ul>'),
      faqItem('Если что-то пошло не так', '<p>Напишите менеджеру в Telegram. Он на связи в рабочее время: Пн-Пт 08:30-21:00, Сб-Вс 10:00-20:00. Бот-помощник отвечает сразу, а на вопросы, которые он передал менеджеру, ответ придёт в тот же чат.</p><p><a class="btn btn-sm" href="' + SHOP.managerUrl + '" target="_blank" rel="noopener">Написать менеджеру</a></p>')
    ];
    var bonus = API.enabled ? [
      faqItem('Где взять ониксы', '<ul><li>+' + R.register + ' за регистрацию</li><li>+' + R.checkin + ' за каждый день входа и от ' + L[0].streak + ' до ' + L[4].streak + ' за 7 дней подряд, в зависимости от уровня</li><li>Задания: ежедневные по 3 оникса, еженедельные по 25, ежемесячные от 40</li><li>Посылка с сюрпризом</li><li>+' + R.referrer + ' за приглашённого друга и +' + R.birthday + ' в день рождения</li></ul><p>Ониксы не сгорают, передать их другому человеку нельзя. Пока на балансе больше ' + num(RULES.balanceCap) + ' ониксов, вход, задания и посылка дают опыт вместо ониксов (2 оникса = 1 XP). За заказы, отзывы, друзей и день рождения ониксы приходят всегда.</p>'),
      faqItem('Промокоды', '<p>Личные промокоды выпадают в посылке. С уровня «Золото» раз в месяц приходит промокод −1,5% на случайную категорию, с «Платины» к нему добавляется отдельный −1,5% на любой товар, а на «Алмазе» ещё три по −2,5% в месяц. Они лежат в кабинете, а в корзине их выбирают на последнем шаге. Один промокод действует на один заказ.</p><p>Промокоды магазина вводятся вручную в поле «Промокод» в корзине.</p>'),
      faqItem('Как начисляется XP', '<ul><li>Полученный заказ: 1 XP за каждые 10 ₽, когда у заказа статус «Получен»</li><li>Вход каждый день: +' + RULES.xpReward.checkin + ' XP</li><li>Задания: ежедневные +10 XP, еженедельные +60 XP, ежемесячные +180 XP</li><li>Посылка: от ' + Math.min.apply(null, RULES.wheel.filter(function (w) { return w.xp; }).map(function (w) { return w.xp; })) + ' до ' + Math.max.apply(null, RULES.wheel.filter(function (w) { return w.xp; }).map(function (w) { return w.xp; })) + ' XP</li></ul>'),
      faqItem('Как работают уровни', '<p>Уровень считается по XP, набранному за месяц. 1-го числа XP обнуляется, и все снова начинают с Бронзы.</p><p>Заказы берутся в работу по очереди: ' + esc(RULES.priorityOrder().join(', ')) + '. Следом идут заказы с платным «Приоритетным заказом» (' + rub(RULES.vipPrice) + ') у тех, у кого нет такой привилегии, и уже потом обычные.</p><button class="btn btn-ghost btn-sm" type="button" id="info-levels">Привилегии уровней</button>'),
      faqItem('Когда обновляются задания', '<ul><li>Ежедневные: в 00:00 по Москве. Это простые задания за ониксы и XP, на высоких уровнях их больше.</li><li>Еженедельные: по понедельникам. «Оформить заказ» засчитывается сразу после оформления.</li><li>Ежемесячные: 1-го числа. Заказы засчитываются, когда у них статус «Получен».</li></ul><p class="small">Сколько заданий на каждом уровне:</p><ul>' + L.map(function (l) { return '<li><b>' + esc(l.name) + '</b>: ' + esc(l.perks[0][1]) + '</li>'; }).join('') + '</ul>'),
      faqItem('Посылка с сюрпризом: как это работает', '<ul><li>Каждый день одна бесплатная посылка на любом уровне, на «Алмазе» три. Они не копятся и обновляются в 00:00 по Москве.</li><li>Дальше посылка стоит ' + RULES.spinCost + ' ониксов. Приз «Ещё раз» даёт бесплатные посылки, они не сгорают.</li><li>На «Платине» и «Алмазе» пустые посылки попадаются реже.</li><li>Призы и шансы у бесплатной и платной посылки одинаковые.</li><li>Ониксы сразу попадают на баланс, промокод выбирается в корзине, а XP идут в уровень этого месяца.</li></ul>')
    ] : [];
    var shop = [faqItem('Магазин и связь', contactsCard()), faqItem('Мы в соцсетях', socialCard())];
    $('#v-info').innerHTML = backBar('info-back', 'Назад') + '<div class="view-head"><div><h1>Частые вопросы</h1></div></div>' +
      faqGroup('Заказ и доставка', order) + (bonus.length ? faqGroup('Ониксы и уровни', bonus) : '') + faqGroup('Магазин', shop);
    bindBack('info-back', '', $('#v-info'));
    var il = $('#info-levels'); if (il) il.addEventListener('click', levelsModal);
  }

  // ------------------------------------------------------------ маршруты
  var skipHash = null, catBack = null, routed = 0, lastOutside; // lastOutside: последний экран вне «Игр», куда вернёт «Назад» из раздела
  function silentHash(h) { if (location.hash.slice(1) === h) return; skipHash = h; location.hash = h; }
  function go(h) { if (location.hash.slice(1) === h || (!h && !location.hash)) route(); else location.hash = h; }
  function setNav(h) {
    var key = h === '' ? 'home' : /^p-/.test(h) || h === 'stock' || h === 'preorder' ? 'catalog' : h === 'roulette' || h === 'games' ? 'roulette' : h;
    $$('[data-route]').forEach(function (a) {
      var r = a.getAttribute('data-route'); if (r === 'games') r = 'roulette';
      var on = r === key || (r === 'preorder' && h === 'preorder');
      if (r === 'catalog' && h === 'preorder' && !a.closest('.tabbar')) on = false;
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  function show(view) {
    $$('[data-view]').forEach(function (s) {
      var on = s.getAttribute('data-view') === view;
      s.hidden = !on;
      if (on && !REDUCED) { s.classList.remove('enter'); void s.offsetWidth; s.classList.add('enter'); }
    });
    current = view;
  }
  function route() {
    // ссылка с битым «%» (бывает после пересылки в мессенджерах) не должна ломать сайт
    var rawH = location.hash.replace(/^#/, ''), h; try { h = decodeURIComponent(rawH); } catch (e) { h = rawH; } routed++;
    // ушли из «Посылки»: останавливаем её сцену и смену картинок, иначе они крутятся в фоне до конца сессии
    if (h !== 'roulette' && h !== 'games') { if (pxStop) { pxStop(); pxStop = null; } clearInterval(rlTimer); rlTimer = null; }
    if (skipHash !== null && h === skipHash) { skipHash = null; return; }
    skipHash = null;
    // вход менеджера в кабинет клиента по одноразовой ссылке из таблицы (#as=…): ссылка живёт 10 минут и работает один раз
    var asM = h.match(/^as=([a-f0-9]{40,80})$/);
    if (asM) {
      try { history.replaceState(null, '', location.pathname + location.search + '#account'); } catch (e) { /* */ }
      API.call('asLogin', { token: asM[1] }).then(function (r) {
        if (!r || !r.ok) { toast((r && r.error) || 'Ссылка для входа устарела', null, 'warn'); route(); return; }
        API.setSession(r.session); store.set('asMgr', r.session); setUser(r.user); toast('Вы в кабинете клиента @' + r.user.login + ' (вход менеджера)'); route();
      });
      return;
    }
    var m = h.match(/^ref=([A-Za-z0-9]{4,12})$/);
    if (m) {
      store.set('ref', m[1].toUpperCase());
      if (!acct.user) { authTab = 'register'; toast('Приглашение принято: +' + RULES.reward.refFriend + ' ониксов при регистрации'); }
      history.replaceState(null, '', location.pathname + location.search + '#account'); h = 'account';
    }
    if (!/^(games|roulette|gruz|rub)$/.test(h)) lastOutside = (h === 'home') ? '' : h;
    closeModal(); closeLightbox(); hideBuybar(); stopHomeTimers();
    // запоминаем место в каталоге, когда уходим из него в товар; вернёмся к этой же карточке
    var restore = null;
    if (current === 'catalog' && /^p-\d+$/.test(h)) catBack = { y: window.scrollY, id: h.slice(2), tab: filter.tab };
    else if (current === 'product' && catBack && (h === 'catalog' || h === 'stock' || h === 'preorder')) restore = catBack;
    else if (!/^p-\d+$/.test(h)) catBack = null;
    if (!h || h === 'home') { renderHome(); show('home'); }
    else if (h === 'catalog' || h === 'stock' || h === 'preorder') {
      filter.tab = restore ? restore.tab : (h === 'catalog' ? 'all' : h);
      if (restore) { var hh = restore.tab === 'all' ? 'catalog' : restore.tab; if (hh !== h) { try { history.replaceState(null, '', location.pathname + location.search + '#' + hh); h = hh; } catch (e) { /* */ } } }
      renderCatalog(); show('catalog'); if (h === 'preorder') track('pre'); else if (h === 'stock') track('stock');
    }
    else if (/^p-\d+$/.test(h)) { renderProduct(h.slice(2)); show('product'); }
    else if (h === 'cart') { cartStep = 'list'; renderCart(); show('cart'); }
    else if (h === 'orders') { renderOrders(); show('orders'); }
    else if (h === 'favorites') { renderFavorites(); show('favorites'); }
    else if (h === 'account') { renderAccount(); show('account'); flushTrack(); }
    else if (h === 'roulette') { renderRoulette(); show('roulette'); }
    else if (h === 'games' || h === 'gruz' || h === 'rub') { try { history.replaceState(null, '', location.pathname + location.search + '#roulette'); } catch (e) { /* */ } h = 'roulette'; renderRoulette(); show('roulette'); }   // старые ссылки на игры ведут в посылку
    else if (h === 'info') { renderInfo(); show('info'); }
    else { renderHome(); show('home'); }
    setNav(h);
    if (restore) restoreCatalogSpot(restore); else window.scrollTo(0, 0);
    tickClock();
  }
  function restoreCatalogSpot(pos) {
    function place() {
      var el = pos.id && $('#cat-grid [data-pid="' + pos.id + '"]');
      if (el) { var r = el.getBoundingClientRect(); window.scrollTo(0, Math.max(0, window.scrollY + r.top - Math.max(80, (window.innerHeight - r.height) / 2))); }
      else window.scrollTo(0, pos.y || 0);
    }
    place(); requestAnimationFrame(place); setTimeout(place, 250); // картинки подгружаются и чуть двигают раскладку
  }
  // после загрузки аккаунта обновляем только то, что от него зависит (без прокрутки наверх)
  function refreshView() {
    if (current === 'home') { var b = $('#tok-strip'); if (b) { b.outerHTML = tokensStrip(); growBars($('#v-home')); } }
    else if (current === 'account') renderAccount();
    else if (current === 'roulette') renderRoulette();
    else if (current === 'cart') renderCart();
    else if (current === 'orders') renderOrders();
    if (acct.user && current === 'catalog') { if (filter.tab === 'preorder') track('pre'); else if (filter.tab === 'stock') track('stock'); }
    if (acct.user && current === 'info') track('info');
  }

  // ------------------------------------------------------------ тема
  var THEME_NAMES = { auto: 'Авто', light: 'Светлая', dark: 'Тёмная' };
  function themeMode() { try { var t = localStorage.getItem('onion.shop.theme'); return t === 'dark' || t === 'light' ? t : 'auto'; } catch (e) { return 'auto'; } }
  function setThemeMode(m) {
    if (m === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', m);
    try { if (m === 'auto') localStorage.removeItem('onion.shop.theme'); else localStorage.setItem('onion.shop.theme', m); } catch (e) { /* */ }
    themeIcon();
  }
  function themeIcon() {
    var a = document.documentElement.getAttribute('data-theme');
    var dark = a === 'dark' || (!a && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    
    var mt = document.querySelector('meta[name="theme-color"]'); if (mt) mt.setAttribute('content', dark ? '#08111f' : '#dfe6ef');
    return dark;
  }

  // ------------------------------------------------------------ запуск

  // ------------------------------------------------------------ Telegram, отзывы, размеры
  function stars(n) { var h = ''; for (var i = 1; i <= 5; i++) h += '<i class="' + (i <= Math.round(n) ? 'on' : '') + '">★</i>'; return '<span class="stars" role="img" aria-label="' + n + ' из 5">' + h + '</span>'; }
  function reviewBtn(o) {
    if (!acct.user || String(o.status) !== 'Получен' || !o.reviewed) return '';
    var left = (o.items || []).filter(function (it) { return o.reviewed.indexOf(it.id) < 0; }).length;
    return left ? '<button class="btn btn-sm" type="button" data-review>' + icon('star') + 'Оставить отзыв<span class="b-sum">+' + RULES.reward.reviewText + '</span></button>' : '';
  }
  function reviewModal(o) {
    var R = RULES.reward, items = (o.items || []).filter(function (it) { return (o.reviewed || []).indexOf(it.id) < 0; });
    var md = openModal(modalHead('Отзыв о заказе') + '<p class="small">За оценку: +' + R.review + ' ониксов, за оценку с отзывом от 20 символов, +' + R.reviewText + '. Отзыв увидят другие покупатели на странице товара.</p><div class="rv-list">' +
      items.map(function (it) {
        var id = it.photo || it.thumb;
        return '<div class="rv" data-id="' + esc(it.id) + '"><div class="rv-h">' + (id ? '<img src="' + thumb(id) + '" alt="">' : '') + '<b>' + esc(it.title) + '</b></div>' +
          '<div class="rv-pick" role="radiogroup" aria-label="Оценка">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-r="' + n + '" aria-label="' + n + '">★</button>'; }).join('') + '</div>' +
          '<textarea maxlength="600" placeholder="Как сидит, качество, совпало ли с фото"></textarea>' +
          '<div class="rv-photos"><label class="rv-add">' + icon('camera') + '<span>Фото</span><input type="file" accept="image/*" multiple hidden></label></div>' +
          '<div class="rv-act"><button class="btn btn-sm" type="button" data-send disabled>Отправить</button><span class="rv-msg small"></span></div></div>';
      }).join('') + '</div><p class="small rv-ph-note">До 3 фото к каждому товару. Они появятся на сайте после быстрой проверки менеджером.</p>', { cls: 'sm' });
    $$('.rv', md).forEach(function (box) {
      var rating = 0, send = $('[data-send]', box), msg = $('.rv-msg', box), shots = [], phBox = $('.rv-photos', box), inp = $('input[type=file]', box);
      function drawShots() {
        $$('.rv-shot', phBox).forEach(function (x) { x.remove(); });
        shots.forEach(function (d, i) {
          var el = document.createElement('span'); el.className = 'rv-shot';
          el.innerHTML = '<img src="' + d + '" alt=""><button type="button" aria-label="Убрать фото">' + icon('x') + '</button>';
          $('button', el).addEventListener('click', function () { shots.splice(i, 1); drawShots(); });
          phBox.insertBefore(el, phBox.lastElementChild);
        });
        $('.rv-add', phBox).hidden = shots.length >= 3;
      }
      inp.addEventListener('change', function () {
        var files = Array.prototype.slice.call(inp.files || []).slice(0, 3 - shots.length); inp.value = '';
        files.reduce(function (pr, f) { return pr.then(function () { return shrinkPhoto(f).then(function (d) { if (d && shots.length < 3) shots.push(d); }); }); }, Promise.resolve()).then(drawShots);
      });
      $$('.rv-pick button', box).forEach(function (b) {
        b.addEventListener('click', function () { rating = +b.getAttribute('data-r'); $$('.rv-pick button', box).forEach(function (x) { x.classList.toggle('on', +x.getAttribute('data-r') <= rating); }); send.disabled = false; });
      });
      send.addEventListener('click', function () {
        busy(send, true, 'Отправляем');
        API.call('review', { no: o.no, productId: box.getAttribute('data-id'), rating: rating, text: $('textarea', box).value, photos: shots }).then(function (r) {
          busy(send, false);
          if (!r.ok) { msg.textContent = r.error; return; }
          acct.user = r.user; updateAcctUI(); revCache = {};
          box.innerHTML = '<div class="rv-done">' + icon('check-circle') + '<span>Спасибо! <b>+' + r.reward + '</b> ' + plural(r.reward, 'оникс', 'оникса', 'ониксов') + ' на балансе</span></div>';
          reward('Спасибо за отзыв: +' + r.reward + ' ониксов');
          if (!$('.rv [data-send]', md)) setTimeout(function () { closeModal(); refreshView(); }, 1300);
        });
      });
    });
  }
  /* ---------- отзывы на странице товара: сводка, фото покупателей, карточки ---------- */
  var revCache = {};
  // отзывы из канала (data/reviews.json через каталог) в том же виде, что и с сервера
  function staticReviews(p) {
    return (p.reviews || []).map(function (r) { return { name: r.name, rating: +r.stars || 0, text: r.text || '', at: r.at || '', photos: (r.photos || []).filter(function (u) { return /^https:\/\//.test(u); }) }; });
  }
  function revStats(list) {
    var rated = list.filter(function (x) { return x.rating >= 1; }), sum = 0, dist = [0, 0, 0, 0, 0];
    rated.forEach(function (x) { sum += x.rating; dist[Math.min(5, Math.max(1, Math.round(x.rating))) - 1]++; });
    return { n: list.length, rated: rated.length, avg: rated.length ? Math.round(sum / rated.length * 10) / 10 : 0, dist: dist };
  }
  function fmtAvg(a) { return String(a.toFixed(1)).replace('.', ','); }
  // в заголовке раздела только средняя оценка, без количества
  function revHead(list) { var s = revStats(list); return s.rated ? '<span class="rv-star">★</span>' + fmtAvg(s.avg) : ''; }
  function revCard(x) {
    var ph = x.photos || [], nm = String(x.name || 'Покупатель');
    return '<article class="rvw"><div class="rvw-h"><span class="rvw-av" aria-hidden="true">' + esc(nm.charAt(0).toUpperCase()) + '</span><div class="rvw-who"><b>' + esc(nm) + '</b>' + (x.at ? '<small>' + esc(x.at) + '</small>' : '') + '</div>' + (x.rating ? stars(x.rating) : '') + '</div>' +
      (x.text ? '<p>' + esc(x.text) + '</p>' : '') +
      (ph.length ? '<div class="rvw-ph">' + ph.map(function (u) { return '<button type="button" data-rph="' + esc(u) + '" aria-label="Открыть фото покупателя"><img src="' + esc(u) + '" alt="" loading="lazy" decoding="async"></button>'; }).join('') + '</div>' : '') + '</article>';
  }
  function reviewsHtml(list) {
    if (!list.length) return '<div class="rvs-empty">' + icon('star') + '<div><b>Отзывов пока нет</b><span>Их оставляют покупатели после получения заказа. Ваш может стать первым.</span></div></div>';
    var s = revStats(list), photos = [];
    list.forEach(function (x) { (x.photos || []).forEach(function (u) { photos.push(u); }); });
    return (s.rated ? '<div class="rvs"><div class="rvs-avg"><b>' + fmtAvg(s.avg) + '</b>' + stars(s.avg) + '<small>' + s.rated + ' ' + plural(s.rated, 'оценка', 'оценки', 'оценок') + '</small></div><div class="rvs-bars">' +
      [5, 4, 3, 2, 1].map(function (k) { var c = s.dist[k - 1]; return '<div class="rvs-b"><span>' + k + '</span><i><b style="width:' + (s.rated ? Math.round(c / s.rated * 100) : 0) + '%"></b></i></div>'; }).join('') + '</div></div>' : '') +
      (photos.length ? '<div class="rvs-ph-h">Фото покупателей</div><div class="rvs-strip">' + photos.slice(0, 12).map(function (u) { return '<button type="button" data-rph="' + esc(u) + '" aria-label="Открыть фото покупателя"><img src="' + esc(u) + '" alt="" loading="lazy" decoding="async"></button>'; }).join('') + '</div>' : '') +
      '<div class="rvw-list">' + list.map(revCard).join('') + '</div>';
  }
  // фото из отзыва открывается крупно поверх страницы
  function bindReviewPhotos(root) {
    root.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-rph]'); if (!b) return;
      e.preventDefault();
      openModal(modalHead('Фото покупателя') + '<img class="rvw-big" src="' + esc(b.getAttribute('data-rph')) + '" alt="Фото покупателя">', { cls: 'sm' });
    });
  }
  function drawReviews(p, r, body, n) {
    var list = (r && r.ok ? r.list : []).concat(staticReviews(p));
    if (n) n.innerHTML = revHead(list);
    body.innerHTML = reviewsHtml(list);
  }
  function loadReviews(p, body, n) {
    if (revCache[p.id]) { drawReviews(p, revCache[p.id], body, n); return; }
    API.call('reviews', { productId: p.id }).then(function (r) {
      if (r && r.ok) revCache[p.id] = r;
      if (!body.isConnected) return;
      if (!r.ok && !staticReviews(p).length) { body.innerHTML = '<p class="small">Не удалось загрузить отзывы. Попробуйте позже.</p>'; return; }
      drawReviews(p, r, body, n);
    });
  }
  /* подтверждение телефона: бот привязывается к кабинету и просит «Поделиться номером» */
  function phoneModal() {
    var u = acct.user; if (!u || u.phoneOk) return;
    var md = openModal(modalHead('Подтверждение телефона') + '<div id="ph-body"></div>', { cls: 'sm' }), polls = 0;
    var b = $('#ph-body', md);
    b.innerHTML = '<div class="tg-hero"><span class="tg-ic">' + icon('phone') + '</span><h3>Один шаг до бонусов</h3><p>Telegram подтвердит, что номер ' + esc(u.phone || '') + ' ваш. Мы не видим ничего, кроме номера.</p></div>' +
      '<ul class="tg-perks"><li><span class="ic">' + tk() + '</span><span><b>Приветственные ониксы</b><small>начислятся сразу после подтверждения</small></span></li><li><span class="ic">' + icon('bag') + '</span><span><b>Бонусы за друзей и подарок на ДР</b><small>и статусы заказов прямо в Telegram</small></span></li></ul>' +
      (API.mode === 'demo' ? '<button class="btn btn-block" type="button" id="ph-demo">Подтвердить (демо)</button>' : '<button class="btn btn-block" type="button" id="ph-on">' + icon('send') + 'Подтвердить в Telegram</button>') + '<div id="ph-out"></div>';
    var dm = $('#ph-demo', b); if (dm) dm.addEventListener('click', function () { API.call('phoneDemo').then(function (r) { if (!r.ok) { toast(r.error, null, 'warn'); return; } setUser(r.user); closeModal(); confetti(120); reward('Телефон подтверждён' + (r.got ? ', на балансе +' + r.got + ' ' + tokWord(r.got) : '')); }); });
    var on = $('#ph-on', b); if (on) on.addEventListener('click', function () {
      busy(on, true, 'Секунду');
      API.call('tgLink').then(function (r) {
        busy(on, false); var out = $('#ph-out', b);
        if (!r.ok || !r.bot) { out.innerHTML = '<div class="form-err">' + esc(r.error || 'Бот магазина ещё настраивается. Напишите менеджеру @OnionShop_Support') + '</div>'; return; }
        on.hidden = true;
        out.innerHTML = '<ol class="tg-steps"><li class="now"><i>1</i><span>Откройте бота и нажмите «Старт»<a class="btn" target="_blank" rel="noopener" href="https://t.me/' + esc(r.bot) + '?start=' + esc(r.code) + '">' + icon('send') + 'Открыть @' + esc(r.bot) + '</a></span></li>' +
          '<li><i>2</i><span>Нажмите в боте «📱 Поделиться номером»</span></li><li><i>3</i><span>Вернитесь сюда: подтвердится само <em class="tg-wait"><span class="spinner"></span>ждём бота…</em></span></li></ol>' +
          '<p class="small">Бот отвечает с задержкой до минуты. Код действует час.</p>';
        (function poll() {
          if (!document.body.contains(md) || ++polls > 60) return;
          setTimeout(function () { API.call('me').then(function (m) { if (m.ok && m.user && m.user.phoneOk) { setUser(m.user); closeModal(); confetti(120); reward('Телефон подтверждён'); } else poll(); }); }, 4000);
        })();
      });
    });
  }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#ph-go,#ph-go2')) phoneModal(); });
  function tgModal() {
    if (!acct.user) return;
    var md = openModal(modalHead('Уведомления в Telegram') + '<div id="tg-body"></div>', { cls: 'sm' });
    var polls = 0;
    var perks = [['receipt', 'Статусы заказов', 'выкуплен, в пути, на складе, получен'], ['clock', 'Товар снова в продаже', 'из списка «Жду появления»'], ['percent', 'Скидки на избранное', 'подешевела вещь, за которой вы следите'], ['star', 'Новинки и акции', 'все категории, без выбора'], ['gift', 'Бонусы и подарки', 'ониксы, уровни, день рождения']];
    function hero(ic, title, sub, cls) { return '<div class="tg-hero ' + (cls || '') + '"><span class="tg-ic">' + icon(ic) + '</span><h3>' + title + '</h3><p>' + sub + '</p></div>'; }
    function draw() {
      var u = acct.user, b = $('#tg-body', md); if (!b) return;
      if (u.tgOn) {
        b.innerHTML = hero('check-circle', 'Telegram подключён', (u.tgName ? esc(u.tgName) + ', все' : 'Все') + ' уведомления включены', 'ok') +
          '<ul class="tg-perks">' + perks.map(function (x) { return '<li><span class="ic">' + icon(x[0]) + '</span><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span></li>'; }).join('') + '</ul>' +
          '<p class="small">Бот пришлёт всё важное: статусы заказов, возвращение товара, скидки на избранное, новинки и бонусы.</p>';
      } else {
        b.innerHTML = hero('send', 'Уведомления', 'Подключите бота ONION SHOP в Telegram, чтобы быть в курсе всего.') +
          '<ul class="tg-perks">' + perks.map(function (x) { return '<li><span class="ic">' + icon(x[0]) + '</span><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span></li>'; }).join('') + '</ul>' +
          '<button class="btn" type="button" id="tg-on">' + icon('send') + 'Подключить Telegram</button><div id="tg-out"></div>';
        $('#tg-on', b).addEventListener('click', function () {
          var btn = this; busy(btn, true, 'Секунду');
          API.call('tgLink').then(function (r) {
            busy(btn, false); var out = $('#tg-out', b);
            if (!r.ok) { out.innerHTML = '<div class="form-err">' + esc(r.error) + '</div>'; return; }
            if (!r.bot) { out.innerHTML = '<div class="notice notice-info">' + icon('info') + '<div>Уведомления в Telegram скоро заработают, бот магазина ещё настраивается. Пока статус заказа виден в «Моих заказах», а менеджер пишет вам лично.</div></div><a class="btn btn-ghost" style="margin-top:10px" target="_blank" rel="noopener" href="' + SHOP.managerUrl + '">Написать менеджеру</a>'; return; }
            btn.hidden = true; var pk = $('.tg-perks', b); if (pk) pk.hidden = true; var hp = $('.tg-hero p', b); if (hp) hp.hidden = true;
            out.innerHTML = '<ol class="tg-steps"><li class="done"><i>' + icon('check') + '</i><span>Код создан</span></li>' +
              '<li class="now"><i>2</i><span>Откройте бота и нажмите «Старт»<a class="btn" target="_blank" rel="noopener" href="https://t.me/' + esc(r.bot) + '?start=' + esc(r.code) + '">' + icon('send') + 'Открыть @' + esc(r.bot) + '</a></span></li>' +
              '<li><i>3</i><span>Вернитесь сюда: подключится само <em class="tg-wait"><span class="spinner"></span>ждём бота…</em></span></li></ol>' +
              '<p class="small">Код действует час. Если Telegram не открылся, откройте бота вручную и отправьте ему: <b>/start ' + esc(r.code) + '</b></p>';
            (function poll() {
              if (!document.body.contains(md) || !$('#tg-body', md) || ++polls > 45) return;
              setTimeout(function () {
                API.call('me').then(function (m) {
                  if (m.ok && m.user && m.user.tgOn) { setUser(m.user); draw(); reward('Telegram подключён'); } else poll();
                });
              }, 4000);
            })();
          });
        });
      }
    }
    draw();
  }
  var SIZE_SCALE = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'];
  // нет связи: плашка сверху
  function netBar(show) {
    var el = $('#net-bar');
    if (!el) { el = document.createElement('div'); el.id = 'net-bar'; el.className = 'net-bar'; el.setAttribute('role', 'status'); el.hidden = true; el.innerHTML = '<span>Нет связи: каталог открыт, но войти и оформить заказ пока нельзя.</span><button type="button">Повторить</button>'; document.body.insertBefore(el, document.body.firstChild); $('button', el).addEventListener('click', function () { refreshMe().then(function () { refreshView(); }); }); }
    // длинная плашка сверху больше не показывается: сайт работает с последними данными, а ошибки сети видны там, где они важны (вход, заказ)
    el.hidden = true;
  }

  function init() {
    try { var ref = new URLSearchParams(location.search).get('ref'); if (ref) store.set('ref', ref.toUpperCase().slice(0, 12)); } catch (e) { /* */ }
    updateCounts(); updateAcctUI(); startClock(); themeIcon(); applyHomeIcon();
    $('#demo-bar').hidden = API.mode !== 'demo';
    $('#demo-reset').addEventListener('click', function () { confirmBox({ title: 'Сбросить демо?', text: 'Удалятся демо-аккаунты, ониксы и заказы в этом браузере.', actions: [{ label: 'Отмена', cls: 'btn-ghost' }, { label: 'Сбросить', cls: 'btn-danger', run: function () { API.resetDemo(); acct.user = null; updateAcctUI(); route(); toast('Демо сброшено'); } }] }); });
    var mb = $('#menu-btn'); if (mb) mb.addEventListener('click', openMenu);
    if (window.matchMedia) { try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeIcon); } catch (e) { /* */ } }
    document.addEventListener('click', function (e) {
      var mg = e.target.closest('a[href]'); if (mg && SHOP.managerUrl && (mg.getAttribute('href') || '').indexOf(SHOP.managerUrl) === 0) track('mgr');
      var c = e.target.closest('[data-copy]');
      if (c) { e.preventDefault(); copyText(c.getAttribute('data-copy'), 'Скопировано'); return; }
      var f = e.target.closest('[data-fav]');
      if (f) { e.preventDefault(); toggleFav(f.getAttribute('data-fav'), f); }
      var q = e.target.closest('[data-quick]');
      if (q) { e.preventDefault(); quickAdd(q.getAttribute('data-quick')); }
    });
    var upd = $('#catalog-updated');
    if (upd && CATALOG.updatedAt) { var t = msk(new Date(CATALOG.updatedAt)); upd.textContent = 'Каталог обновлён ' + String(t.d).padStart(2, '0') + '.' + String(t.mo).padStart(2, '0') + '.' + t.y + '.'; }
    var hs = $('#hdr-search');
    if (hs) hs.addEventListener('submit', function (e) { e.preventDefault(); var q = $('#hdr-q').value.trim(); filter = newFilter(); filter.q = q; if (q.length >= 2) track('search'); var inp = $('#hdr-q'); if (inp) inp.blur(); go('catalog'); });
    window.addEventListener('hashchange', route);
    window.addEventListener('storage', function (e) { if (e.key === 'onion.shop.cart') { cart = store.get('cart', []); updateCounts(); if (current === 'cart') renderCart(); } });
    window.addEventListener('offline', function () { netBar(true); });
    window.addEventListener('online', function () { netBar(false); silentRefresh(); });
    window.addEventListener('onion:neterr', function () { netBar(true); });
    window.addEventListener('onion:netok', function () { netBar(false); });
    if (navigator.onLine === false) netBar(true);
    // сохранённый профиль подставляем до первой отрисовки: кабинет открывается сразу, без «Загружаем кабинет…»
    try { var mc = store.get('meCache', null); if (mc && mc.u && mc.s && mc.s === API.getSession() && API.mode === 'live') { acct.user = mc.u; acct.ready = true; updateAcctUI(); } } catch (e) { /* */ }
    route();
    window.__onionBoot = true;
    // сайт загрузился: заглушка «Магазин сейчас не открывается» (если успела показаться на медленной сети) убирается
    var dn = document.getElementById('down'); if (dn) dn.hidden = true;
    // кэш для мгновенной повторной загрузки (sw.js в корне сайта); в предпросмотре и без https не включается
    try { if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && !/claude|artifact/.test(location.host)) { var regSw = function () { navigator.serviceWorker.register('sw.js').catch(function () { }); }; if (document.readyState === 'complete') regSw(); else window.addEventListener('load', regSw); } } catch (e) { /* */ }
    lastMeAt = Date.now();
    refreshMe().then(function () { lastMe = acct.user ? JSON.stringify(acct.user) : ''; if (current !== 'account') refreshView(); });
    setInterval(silentRefresh, 180000);
    setInterval(refreshCatalog, 10 * 60 * 1000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - lastCat > 5 * 60 * 1000) refreshCatalog(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) flushTrack(); else silentRefresh(); });
    window.addEventListener('focus', silentRefresh);
  }
  // ------------------------------------------------------------ заставка и предзагрузка
  function runSplash() {
    var sp = document.getElementById('splash'); if (!sp) return;
    try { sessionStorage.setItem('onion.splash', '1'); } catch (e) { /* */ }
    // заставка прежняя; держится, пока не загрузится всё, что видно на главной и в каталоге:
    // картинки категорий, первое фото каждого товара, баннеры, профиль с аватаром и рамкой (но не дольше 10 с).
    // Остальные фото (вторые, третьи и крупные) грузятся, когда их открывают: раньше заставка тянула около 27 МБ.
    var MIN = REDUCED ? 1500 : 2400, MAX = 10000, t0 = Date.now(), done = 0, urls = [], seen = {};
    var add = function (u) { if (u && !seen[u]) { seen[u] = 1; urls.push(u); } };
    ['stock', 'china'].concat(CAT_ORDER).forEach(function (k) { add(catSrc(k)); });
    shopPicks().forEach(function (p) { add(thumb(p.photos[0].id)); });
    PRODUCTS.forEach(function (p) { add(thumb(p.photos[0].id)); });
    try { var mc0 = store.get('meCache', null), fr0 = mc0 && mc0.u && mc0.u.frame; if (fr0 && fr0 !== 'base') { add('assets/fr/' + fr0 + '.svg?v=4'); add('assets/fr/' + fr0 + 's.svg?v=4'); } } catch (e) { /* */ }
    ['xp', 'promo', 'again', 'frame', 'frame2', 'empty'].forEach(function (k) { add('assets/pz/' + k + '.png?v=1'); });
    var total = urls.length, idx = 0, cap = Date.now() + MAX, finished = false;
    var bar = document.getElementById('spl-bar'), txt = document.getElementById('spl-txt'), phb = document.getElementById('spl-ph');
    function next() {
      if (idx >= urls.length || Date.now() > cap) return;
      var u = urls[idx++], im = new Image();
      var fin = function () { done++; next(); };
      im.onload = fin; im.onerror = fin; im.src = u;
    }
    for (var k = 0; k < 6; k++) next();
    var profileReady = function () { return !API.enabled || !API.getSession() || acct.ready; };
    var tm = setInterval(function () {
      var el = Date.now() - t0, real = total ? done / total : 1;
      var shown = Math.min(1, Math.min(real, el / MIN));
      if (bar) bar.style.transform = 'scaleX(' + Math.max(.03, shown).toFixed(3) + ')';
      if (txt) txt.textContent = shown < .3 ? 'Загружаем данные…' : shown < .6 ? 'Загружаем фотографии…' : shown < .85 ? (profileReady() ? 'Подготавливаем каталог…' : 'Загружаем профиль…') : shown < 1 ? 'Почти готово…' : 'Добро пожаловать!';
      var ready = (real >= 1 && profileReady()) || el >= MAX;
      if (!finished && el >= MIN && ready) {
        finished = true; clearInterval(tm);
        if (bar) bar.style.transform = 'scaleX(1)';
        setTimeout(function () { sp.classList.add('out'); setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 800); }, 250);
      }
    }, 120);
  }
  var initOrig = init;
  init = function () { initOrig(); try { runSplash(); } catch (e) { var s = document.getElementById('splash'); if (s && s.parentNode) s.parentNode.removeChild(s); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
