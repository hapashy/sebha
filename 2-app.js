/* Sebha — dhikr counter. No accounts, no network, everything on the device. */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';

  /* ---------------- data ---------------- */

  var DHIKR = [
    {
      id: 'tasbih',
      name: 'تسبيح',
      text: 'سُبْحَانَ اللَّهِ',
      audio: 'audio/tasbih.mp3',
      unit: 'تسبيحة',
      source: '«أحبُّ الكلامِ إلى الله أربعٌ: سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر» — رواه مسلم (2137)',
      row: 'أحب الكلام إلى الله أربع — مسلم 2137'
    },
    {
      id: 'tahmid',
      name: 'تحميد',
      text: 'الْحَمْدُ لِلَّهِ',
      audio: 'audio/tahmid.mp3',
      unit: 'تحميدة',
      source: '«الحمدُ للهِ تملأُ الميزانَ» — رواه مسلم (223)',
      row: 'الحمد لله تملأ الميزان — مسلم 223'
    },
    {
      id: 'takbir',
      name: 'تكبير',
      text: 'اللَّهُ أَكْبَرُ',
      audio: 'audio/takbir.mp3',
      unit: 'تكبيرة',
      source: '«أحبُّ الكلامِ إلى الله أربعٌ: سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر» — رواه مسلم (2137)',
      row: 'أحب الكلام إلى الله أربع — مسلم 2137'
    },
    {
      id: 'tahlil',
      name: 'تهليل',
      text: 'لَا إِلَهَ إِلَّا اللَّهُ',
      audio: 'audio/tahlil.mp3',
      unit: 'تهليلة',
      source: '«أحبُّ الكلامِ إلى الله أربعٌ: سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر» — رواه مسلم (2137)',
      row: 'أحب الكلام إلى الله أربع — مسلم 2137'
    },
    {
      id: 'salawat',
      name: 'صلاة على النبي',
      text: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ',
      audio: 'audio/salawat.mp3',
      unit: 'صلاة على النبي',
      source: '«من صلّى عليّ واحدةً صلّى الله عليه عشرًا» — صحيح مسلم (408)',
      row: 'من صلّى عليّ واحدةً صلّى الله عليه عشرًا — مسلم 408',
      payoff: function (n) { return n * 10; }
    },
    {
      id: 'istighfar',
      name: 'استغفار',
      text: 'أَسْتَغْفِرُ اللَّهَ',
      audio: 'audio/istighfar.mp3',
      unit: 'استغفارة',
      source: '«إني لأستغفر الله في اليوم مائة مرة» — صحيح مسلم (2702)',
      row: 'يستغفر في اليوم مائة مرة — مسلم 2702'
    },
    {
      id: 'subhan',
      name: 'سبحان الله وبحمده',
      text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
      audio: 'audio/subhan.mp3',
      unit: 'تسبيحة',
      source: '«كلمتان خفيفتان على اللسان، ثقيلتان في الميزان، حبيبتان إلى الرحمن: سبحان الله وبحمده، سبحان الله العظيم» — رواه البخاري (6406) ومسلم (2694)',
      row: 'كلمتان حبيبتان إلى الرحمن — البخاري 6406'
    }
  ];

  var STONES = [
    { name: 'عقيق أسود',  base: '#23242C', light: '#7E8395', dark: '#0A0A10', gloss: 1.00, gem: 0 },
    { name: 'كهرمان مدخّن', base: '#6A4A22', light: '#C89A5A', dark: '#241505', gloss: 0.95, gem: 0 },
    { name: 'برونز',      base: '#6B4A2C', light: '#C79A6B', dark: '#241408', gloss: 0.92, gem: 0 },
    { name: 'ذهب عتيق',   base: '#7A5C26', light: '#E0BE7E', dark: '#2A1D06', gloss: 1.00, gem: 0 },
    { name: 'زيتوني داكن', base: '#4A4A2C', light: '#B3B183', dark: '#15150A', gloss: 0.86, gem: 0 },
    { name: 'لؤلؤ دافئ',  base: '#9A9084', light: '#F0E7D6', dark: '#3A332B', gloss: 0.70, gem: 1 },
    { name: 'فحم',        base: '#2B2B31', light: '#8C8C99', dark: '#0C0C11', gloss: 0.95, gem: 0 },
    { name: 'عقيق أحمر',  base: '#5A2326', light: '#C4837F', dark: '#1D0708', gloss: 0.90, gem: 0 }
  ];

  var ACTIVE_STONE = { name: 'ذهب', base: '#8A6520', light: '#FFE1A8', dark: '#3A2606' };

  var TARGETS = [33, 99, 100, 'free'];

  /* ---------------- state ---------------- */

  var STORE_KEY = 'sebha.v1';
  var DEFAULT_COUNT = 33;
  var MAX_COUNT = 100000;
  var MAX_TEXT = 400;

  function builtinById(id) {
    for (var i = 0; i < DHIKR.length; i++) if (DHIKR[i].id === id) return DHIKR[i];
    return null;
  }

  // the seven, in their original order, at the app's own default count
  function defaultAdhkar() {
    return DHIKR.map(function (d) {
      return { id: d.id, text: d.text, count: DEFAULT_COUNT, custom: false, audio: d.audio };
    });
  }

  // the same tolerance the Flutter build has: a number, or a string of digits
  function wholeNumber(v) {
    var n = typeof v === 'string' ? Number(v) : v;
    if (typeof n !== 'number' || !isFinite(n)) return null;
    return Math.floor(n);
  }

  function clampCount(v) {
    var n = Number(v);
    if (!isFinite(n) || n <= 0) return DEFAULT_COUNT;
    return Math.min(MAX_COUNT, Math.floor(n));
  }

  function cleanText(v) {
    return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);
  }

  function findIn(arr, id) {
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  }

  // anything stored that does not hold up is dropped rather than trusted
  function sanitizeAdhkar(raw) {
    if (!raw || Object.prototype.toString.call(raw) !== '[object Array]') return null;
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var r = raw[i];
      if (!r || typeof r !== 'object') continue;
      var id = String(r.id == null ? '' : r.id).trim();
      if (!/^[A-Za-z0-9_-]{1,64}$/.test(id) || findIn(out, id)) continue;
      var builtin = builtinById(id);
      var custom = r.custom === true;
      var text = cleanText(r.text);
      if (!text) {
        if (!builtin) continue;
        text = builtin.text;
      }
      var audio = null;
      if (!custom) {
        audio = (typeof r.audio === 'string' && r.audio) ? r.audio : (builtin ? builtin.audio : null);
        if (!audio) custom = true;
      }
      out.push({ id: id, text: text, count: clampCount(r.count), custom: custom, audio: audio });
    }
    return out.length ? out : null;
  }

  function freshState() {
    return { dhikr: 'tasbih', target: 33, counts: {}, adhkar: defaultAdhkar(), sessions: {} };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return freshState();
      var s = JSON.parse(raw);
      if (!s || typeof s !== 'object') return freshState();
      var st = freshState();

      var adhkar = sanitizeAdhkar(s.adhkar);
      var migrated = !adhkar; // a record written before the list could be edited
      if (!adhkar) adhkar = defaultAdhkar();
      st.adhkar = adhkar;

      st.dhikr = findIn(adhkar, s.dhikr) ? s.dhikr : adhkar[0].id;

      if (s.target === 'free' || TARGETS.indexOf(Number(s.target)) > -1) {
        st.target = s.target === 'free' ? 'free' : Number(s.target);
      }

      // an older record opens on exactly the target it was left on
      if (migrated && typeof st.target === 'number') {
        var sel = findIn(adhkar, st.dhikr);
        if (sel) sel.count = st.target;
      }

      if (s.counts && typeof s.counts === 'object') {
        Object.keys(s.counts).forEach(function (k) {
          var v = Number(s.counts[k]);
          if (findIn(st.adhkar, k) && isFinite(v) && v > 0) st.counts[k] = Math.floor(v);
        });
      }

      // how far each adhkar section has been read: {section: {index, count}}
      // a record without it starts every section at its first item
      if (s.sessions && typeof s.sessions === 'object') {
        Object.keys(s.sessions).forEach(function (k) {
          if (!/^[A-Za-z0-9_-]{1,32}$/.test(k)) return;
          var raw = s.sessions[k];
          if (!raw || typeof raw !== 'object') return;
          var index = wholeNumber(raw.index);
          if (index === null || index < 0) return;
          var seen = wholeNumber(raw.count);
          st.sessions[k] = { index: index, count: seen === null || seen < 0 ? 0 : seen };
        });
      }
      return st;
    } catch (e) {
      return freshState();
    }
  }

  var state = loadState();
  var locked = false;
  var mutedNudged = false;
  var undoSnapshot = null;
  var toastTimer = null;

  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function byId(id) {
    for (var i = 0; i < state.adhkar.length; i++) if (state.adhkar[i].id === id) return state.adhkar[i];
    return null;
  }

  // a dhikr he added has no name of its own, so the opening words stand in for it
  function shortName(text) {
    var full = cleanText(text);
    if (!full) return 'ذكر';
    var head = full.split(' ').slice(0, 4).join(' ');
    return head + (head.length < full.length ? '…' : '');
  }

  // what the screen needs for one entry: a built-in keeps its own name, source and unit
  function metaOf(entry) {
    var builtin = entry && !entry.custom ? builtinById(entry.id) : null;
    if (builtin) {
      return {
        id: entry.id, name: builtin.name, text: entry.text || builtin.text,
        source: builtin.source, unit: builtin.unit, row: builtin.row,
        payoff: builtin.payoff, audio: entry.audio || builtin.audio, custom: false
      };
    }
    return {
      id: entry.id, name: shortName(entry.text), text: entry.text,
      source: '', unit: 'مرة', row: 'ذكرك', payoff: null, audio: null, custom: true
    };
  }

  function currentEntry() { return byId(state.dhikr) || state.adhkar[0]; }
  function current() { return metaOf(currentEntry()); }
  function count() { return state.counts[state.dhikr] || 0; }
  function setCount(n) { state.counts[state.dhikr] = n; }

  /* ---------------- dom ---------------- */

  var $ = function (id) { return document.getElementById(id); };
  var app = $('app');
  var stage = $('stage');
  var svg = $('strand');
  var svg2 = $('secStrand');
  var countEl = $('count');
  var targetEl = $('targetLabel');
  var fillEl = $('progressFill');
  var nameEl = $('dhikrName');
  var sourceEl = $('dhikrSource');
  var textEl = $('dhikrText');
  var stoneEl = $('stoneLabel');
  var chipsEl = $('targetChips');
  var sheet = $('sheet');
  var dhikrList = $('dhikrList');
  var manage = $('manage');
  var manageList = $('manageList');
  var manageToast = $('manageToast');
  var manageToastText = $('manageToastText');
  var manageUndo = $('manageUndo');
  var editor = $('editor');
  var editorTitle = $('editorTitle');
  var editorText = $('editorText');
  var editorCount = $('editorCount');
  var editorNote = $('editorNote');
  var editorError = $('editorError');
  var editorSave = $('editorSave');
  var done = $('done');
  var hintEl = $('hint');
  var hintText = $('hintText');
  var undoBtn = $('undoBtn');
  var muteBtn = $('muteBtn');

  var homeEl = $('home');
  var homeListEl = $('homeList');
  var sectionEl = $('section');
  var secName = $('secName');
  var secPos = $('secPos');
  var secStage = $('secStage');
  var secTextWrap = $('secTextWrap');
  var secText = $('secText');
  var secSource = $('secSource');
  var secCount = $('secCount');
  var secCrownStrip = $('secCrownStrip');
  var secCrownStage = $('secCrownStage');
  var secCrownName = $('secCrownName');
  var secCrownArt = $('secCrownArt');
  var secStrandWrap = $('secStrandWrap');
  var secDoneCrowns = $('secDoneCrowns');
  var secDoneEyebrow = $('secDoneEyebrow');
  var paintedCrownIndex = -1;
  var secTarget = $('secTarget');
  var secFill = $('secFill');
  var secPrev = $('secPrev');
  var secNext = $('secNext');
  var secHint = $('secHint');
  var secHintText = $('secHintText');
  var secDone = $('secDone');
  var secDoneName = $('secDoneName');
  var secDoneBody = $('secDoneBody');
  var secDoneCount = $('secDoneCount');
  var secAgain = $('secAgain');
  var secReset = $('secReset');

  var HINT_DEFAULT = 'اضغط في أي مكان للتسبيح';

  /* ---------------- sound ---------------- */

  var MUTE_KEY = 'sebha.muted';
  var muted = (function () {
    try { return localStorage.getItem(MUTE_KEY) === '1'; } catch (e) { return false; }
  })();

  var Sound = (function () {
    var ctx = null;
    var buffers = {};
    var live = null;
    var sources = window.__SEBHA_SOUNDS || { tick: 'tick.wav', done: 'done.wav' };

    // iOS puts WebAudio in the ambient audio session, the one the ring/silent
    // switch silences. A media element takes the playback session instead, the
    // one his recordings come out of, so the clips are played as media
    // elements and the decoded buffers stay as the fallback for a browser that
    // will not play them that way.
    var media = {};
    var playing = null;
    var mediaBlocked = false;
    var mediaOk = typeof window.Audio === 'function';

    function audio() {
      if (ctx) return ctx;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { ctx = null; }
      return ctx;
    }

    function store(name, buf) { buffers[name] = buf; }

    function load(name, url) {
      var c = audio();
      if (!c || !c.decodeAudioData || !url) return;
      try {
        if (url.indexOf('data:') === 0) {
          // single-file build: decode straight from the inlined bytes
          var bin = atob(url.slice(url.indexOf(',') + 1));
          var arr = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          c.decodeAudioData(arr.buffer).then(function (buf) { store(name, buf); }).catch(function () {});
          return;
        }
        fetch(url, { cache: 'force-cache' })
          .then(function (r) { return r.arrayBuffer(); })
          .then(function (b) { return c.decodeAudioData(b); })
          .then(function (buf) { store(name, buf); })
          .catch(function () {});
      } catch (e) {}
    }

    // one media element per clip, kept so a repeat tap restarts it at once
    function mediaFor(name, url) {
      if (!mediaOk || !url) return null;
      var el = media[name];
      if (el) return el;
      try {
        el = new window.Audio();
        el.preload = 'auto';
        el.setAttribute('playsinline', '');
        el.src = url;
        media[name] = el;
      } catch (e) {
        mediaOk = false;
        return null;
      }
      return el;
    }

    function playMedia(name, url) {
      var el = mediaFor(name, url);
      if (!el) return false;
      try {
        el.currentTime = 0;
        var p = el.play();
        if (p && typeof p.catch === 'function') {
          // refused: remember it, and let the decoded buffer take over
          p.catch(function () {
            mediaBlocked = true;
            if (!muted && buffers[name] && !live) live = play(name, 1);
          });
        }
        playing = el;
        return true;
      } catch (e) {
        return false;
      }
    }

    function stopMedia() {
      var el = playing;
      playing = null;
      if (!el) return;
      try { el.pause(); el.currentTime = 0; } catch (e) {}
    }

    // cut the phrase that is sounding, with a short fade so it never clicks
    function stop(secs) {
      if (!live) return;
      var c = audio();
      var old = live;
      live = null;
      if (!c) return;
      try {
        var t = c.currentTime;
        var fade = secs === undefined ? 0.035 : secs;
        old.gain.gain.cancelScheduledValues(t);
        old.gain.gain.setValueAtTime(old.gain.gain.value, t);
        old.gain.gain.linearRampToValueAtTime(0.0001, t + fade);
        old.src.stop(t + fade + 0.02);
      } catch (e) {}
    }

    function play(name, gain) {
      var c = audio();
      if (!c || !buffers[name]) return null;
      try {
        var s = c.createBufferSource();
        s.buffer = buffers[name];
        var g = c.createGain();
        g.gain.value = gain;
        s.connect(g);
        g.connect(c.destination);
        s.start(0);
        return { src: s, gain: g };
      } catch (e) { return null; }
    }

    function blip(freq, dur, gain) {
      var c = audio();
      if (!c) return;
      try {
        var o = c.createOscillator();
        var g = c.createGain();
        o.type = 'sine';
        o.frequency.value = freq;
        g.gain.setValueAtTime(gain, c.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
        o.connect(g);
        g.connect(c.destination);
        o.start();
        o.stop(c.currentTime + dur);
      } catch (e) {}
    }

    return {
      warm: function () {
        audio();
        DHIKR.forEach(function (d) {
          mediaFor(d.id, d.audio);
          load(d.id, d.audio);
        });
        mediaFor('done', sources.done);
        load('done', sources.done);
      },
      unlock: function () {
        var c = audio();
        if (!c) return;
        if (c.state === 'suspended' && c.resume) { try { c.resume(); } catch (e) {} }
        if (!c.__sebhaOpened) {
          // one silent buffer on the first gesture is what opens the output on iOS
          c.__sebhaOpened = true;
          try {
            var s = c.createBufferSource();
            s.buffer = c.createBuffer(1, 1, c.sampleRate);
            s.connect(c.destination);
            s.start(0);
          } catch (e) {}
        }
      },
      // the dhikr in his own voice: restart cleanly if a tap lands mid-phrase
      speak: function (id) {
        if (muted) return;
        stop();
        stopMedia();
        var d = byId(id);
        if (!d) return;
        if (!mediaBlocked && playMedia(id, d.audio)) return;
        if (!buffers[id]) { load(id, d.audio); return; }
        live = play(id, 1);
      },
      stop: function () { stop(); stopMedia(); },
      chime: function () {
        if (muted) return;
        if (!mediaBlocked && playMedia('done', sources.done)) return;
        if (!play('done', 0.8)) blip(1180, 0.45, 0.14);
      }
    };
  })();

  function buzz(pattern) {
    if (!navigator.vibrate) return;
    try { navigator.vibrate(pattern); } catch (e) {}
  }

  /* ---------------- geometry ---------------- */

  function sampleCurve(fn, steps) {
    var pts = [];
    var total = 0;
    var prev = fn(0);
    pts.push({ x: prev.x, y: prev.y, d: 0 });
    for (var i = 1; i <= steps; i++) {
      var p = fn(i / steps);
      total += Math.hypot(p.x - prev.x, p.y - prev.y);
      pts.push({ x: p.x, y: p.y, d: total });
      prev = p;
    }
    return { pts: pts, length: total };
  }

  function evenPoints(curve, n) {
    var out = [];
    var pts = curve.pts;
    if (n === 1) return [pts[0]];
    var j = 0;
    for (var i = 0; i < n; i++) {
      var target = (curve.length * i) / (n - 1);
      while (j < pts.length - 2 && pts[j + 1].d < target) j++;
      var a = pts[j], b = pts[j + 1];
      var span = b.d - a.d;
      var t = span > 0 ? (target - a.d) / span : 0;
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
    return out;
  }

  function geometry(n) {
    if (n <= 40) {
      // single strand, bottom-right to top-left
      var S = { x: 326, y: 232 }, C = { x: 172, y: 226 }, E = { x: 34, y: 40 };
      var curve = sampleCurve(function (t) {
        var u = 1 - t;
        return {
          x: u * u * S.x + 2 * u * t * C.x + t * t * E.x,
          y: u * u * S.y + 2 * u * t * C.y + t * t * E.y
        };
      }, 600);
      var d = 'M' + S.x + ' ' + S.y + ' Q' + C.x + ' ' + C.y + ' ' + E.x + ' ' + E.y;
      var spacing = curve.length / Math.max(1, n - 1);
      return {
        viewBox: '0 0 360 250',
        d: d,
        pts: evenPoints(curve, n),
        r: Math.max(4.8, Math.min(6.6, spacing * 0.49))
      };
    }
    // long strand: a draped arc across the stage
    var cx = 180, cy = 252, R = 186, a0 = 340, a1 = 200;
    var arc = sampleCurve(function (t) {
      var a = (a0 + (a1 - a0) * t) * Math.PI / 180;
      return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) };
    }, 800);
    var pts = evenPoints(arc, n);
    var dd = 'M' + pts[0].x.toFixed(2) + ' ' + pts[0].y.toFixed(2);
    for (var i = 1; i < 24; i++) {
      var p = pts[Math.round((i * (n - 1)) / 23)];
      dd += ' L' + p.x.toFixed(2) + ' ' + p.y.toFixed(2);
    }
    return {
      viewBox: '0 0 360 212',
      d: dd,
      pts: pts,
      r: Math.max(2.3, Math.min(3.6, (arc.length / Math.max(1, n - 1)) * 0.47))
    };
  }

  function hexMix(a, b, t) {
    function p(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
    var A = p(a), B = p(b), out = '#';
    for (var i = 0; i < 3; i++) {
      var v = Math.round(A[i] + (B[i] - A[i]) * t);
      v = Math.max(0, Math.min(255, v));
      out += ('0' + v.toString(16)).slice(-2);
    }
    return out;
  }

  function radialDef(id, cx, cy, r, stops) {
    var g = document.createElementNS(NS, 'radialGradient');
    g.setAttribute('id', id);
    g.setAttribute('cx', cx); g.setAttribute('cy', cy); g.setAttribute('r', r);
    g.setAttribute('fx', cx); g.setAttribute('fy', cy);
    stops.forEach(function (s) {
      var st = document.createElementNS(NS, 'stop');
      st.setAttribute('offset', s[0]);
      st.setAttribute('stop-color', s[1]);
      if (s[2] !== undefined) st.setAttribute('stop-opacity', s[2]);
      g.appendChild(st);
    });
    return g;
  }

  function linearDef(id, stops, x1, y1, x2, y2) {
    var g = document.createElementNS(NS, 'linearGradient');
    g.setAttribute('id', id);
    g.setAttribute('x1', x1); g.setAttribute('y1', y1);
    g.setAttribute('x2', x2); g.setAttribute('y2', y2);
    stops.forEach(function (s) {
      var st = document.createElementNS(NS, 'stop');
      st.setAttribute('offset', s[0]);
      st.setAttribute('stop-color', s[1]);
      if (s[2] !== undefined) st.setAttribute('stop-opacity', s[2]);
      g.appendChild(st);
    });
    return g;
  }

  function pathEl(d, cls) {
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('class', cls);
    return p;
  }

  function arcPath(r, a1, a2) {
    var rad = Math.PI / 180;
    var x1 = (r * Math.cos(a1 * rad)).toFixed(2), y1 = (r * Math.sin(a1 * rad)).toFixed(2);
    var x2 = (r * Math.cos(a2 * rad)).toFixed(2), y2 = (r * Math.sin(a2 * rad)).toFixed(2);
    return 'M' + x1 + ' ' + y1 + ' A' + r.toFixed(2) + ' ' + r.toFixed(2) + ' 0 0 1 ' + x2 + ' ' + y2;
  }


  // One strand drawn into one svg element. The counter and a section use the
  // same code, each with its own element, so a stone looks the same on both.
  function createStrand(svgEl, prefix) {
    // every strand keeps its own gradients: two sets of the same ids in one
    // document would leave the later one pointing at a hidden copy
    var P = prefix + '-';
    var beads = [];
    var beadPts = [];
    var halo = null;
    var bloom = null;
    var threadDone = null;
    var builtFor = -1;

    function makeBead(p, r) {
      var g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'bead todo');
      g.setAttribute('transform', 'translate(' + p.x.toFixed(2) + ',' + p.y.toFixed(2) + ')');

      // soft contact shadow, sitting under the stone
      var shadow = document.createElementNS(NS, 'ellipse');
      shadow.setAttribute('class', 'b-shadow');
      shadow.setAttribute('cy', (r * 0.55).toFixed(2));
      shadow.setAttribute('rx', (r * 1.35).toFixed(2));
      shadow.setAttribute('ry', (r * 0.7).toFixed(2));
      shadow.setAttribute('fill', 'url(#' + P + 'shadowGrad)');
      g.appendChild(shadow);

      // the stone body
      var body = document.createElementNS(NS, 'circle');
      body.setAttribute('class', 'b-body');
      body.setAttribute('r', r.toFixed(2));
      body.setAttribute('fill', 'url(#' + P + 'dim0)');
      g.appendChild(body);

      // polished edge catching the light along the top
      var crescent = document.createElementNS(NS, 'path');
      crescent.setAttribute('class', 'b-crescent');
      crescent.setAttribute('d', arcPath(r * 0.9, 196, 336));
      crescent.setAttribute('fill', 'none');
      crescent.setAttribute('stroke-linecap', 'round');
      crescent.setAttribute('stroke-width', Math.max(0.55, r * 0.19).toFixed(2));
      crescent.setAttribute('stroke', '#ffffff');
      g.appendChild(crescent);

      // dark rim
      var rim = document.createElementNS(NS, 'circle');
      rim.setAttribute('class', 'b-rim');
      rim.setAttribute('r', r.toFixed(2));
      rim.setAttribute('fill', 'none');
      rim.setAttribute('stroke', 'rgba(0,0,0,.62)');
      rim.setAttribute('stroke-width', Math.max(0.5, r * 0.17).toFixed(2));
      g.appendChild(rim);

      // shadow gathering along the underside, inside the stone
      var under = document.createElementNS(NS, 'path');
      under.setAttribute('class', 'b-under');
      under.setAttribute('d', arcPath(r * 0.86, 24, 156));
      under.setAttribute('fill', 'none');
      under.setAttribute('stroke', '#000000');
      under.setAttribute('stroke-opacity', '0.34');
      under.setAttribute('stroke-linecap', 'round');
      under.setAttribute('stroke-width', Math.max(0.6, r * 0.34).toFixed(2));
      g.appendChild(under);

      // specular
      var spec = document.createElementNS(NS, 'ellipse');
      spec.setAttribute('class', 'b-spec');
      spec.setAttribute('cx', (-r * 0.26).toFixed(2));
      spec.setAttribute('cy', (-r * 0.40).toFixed(2));
      spec.setAttribute('rx', (r * 0.30).toFixed(2));
      spec.setAttribute('ry', (r * 0.18).toFixed(2));
      spec.setAttribute('fill', 'url(#' + P + 'specGrad)');
      g.appendChild(spec);

      svgEl.appendChild(g);
      return { g: g, body: body, rim: rim, crescent: crescent, spec: spec, shadow: shadow, stone: -1 };
    }

    function build(n) {
      var g = geometry(n);
      var r = g.r;
      svgEl.setAttribute('viewBox', g.viewBox);
      while (svgEl.firstChild) svgEl.removeChild(svgEl.firstChild);

      var defs = document.createElementNS(NS, 'defs');

      STONES.forEach(function (s, i) {
        defs.appendChild(radialDef(P + 'st' + i, '33%', '26%', '86%', [
          [0, hexMix(s.base, s.light, 0.62), 1],
          [0.20, hexMix(s.base, s.light, 0.30), 1],
          [0.52, hexMix(s.base, s.light, 0.08), 1],
          [0.82, hexMix(s.base, s.dark, 0.50), 1],
          [1, hexMix(s.base, s.dark, 0.85), 1]
        ]));
        defs.appendChild(radialDef(P + 'dim' + i, '36%', '28%', '90%', [
          [0, hexMix(s.base, '#0E0C14', 0.62), 1],
          [0.55, hexMix(s.base, '#09080F', 0.80), 1],
          [1, hexMix(s.dark, '#050409', 0.66), 1]
        ]));
        defs.appendChild(radialDef(P + 'refl' + i, '72%', '78%', '52%', [
          [0, s.light, 0.20], [0.5, s.light, 0.07], [1, s.light, 0]
        ]));
      });

      defs.appendChild(radialDef(P + 'stActive', '33%', '26%', '86%', [
        [0, hexMix(ACTIVE_STONE.base, ACTIVE_STONE.light, 0.72), 1],
        [0.20, hexMix(ACTIVE_STONE.base, ACTIVE_STONE.light, 0.42), 1],
        [0.52, hexMix(ACTIVE_STONE.base, ACTIVE_STONE.light, 0.12), 1],
        [0.82, hexMix(ACTIVE_STONE.base, ACTIVE_STONE.dark, 0.45), 1],
        [1, hexMix(ACTIVE_STONE.base, ACTIVE_STONE.dark, 0.8), 1]
      ]));
      defs.appendChild(radialDef(P + 'specGrad', '50%', '50%', '50%', [
        [0, '#ffffff', 0.95], [0.5, '#ffffff', 0.28], [1, '#ffffff', 0]
      ]));
      defs.appendChild(radialDef(P + 'shadowGrad', '50%', '50%', '50%', [
        [0, '#000000', 0.62], [0.55, '#000000', 0.26], [1, '#000000', 0]
      ]));
      defs.appendChild(radialDef(P + 'bloomGrad', '50%', '50%', '50%', [
        [0, '#FFF6E0', 0.34], [0.4, '#E7C583', 0.11], [1, '#E7C583', 0]
      ]));
      defs.appendChild(radialDef(P + 'ambientGrad', '50%', '50%', '50%', [
        [0, '#E7C583', 0.10], [0.45, '#9C7BB6', 0.05], [1, '#000000', 0]
      ]));
      defs.appendChild(linearDef(P + 'threadGrad', [
        [0, '#5E4525'], [0.5, '#8A6A38'], [1, '#C79A52']
      ], '0', '1', '1', '0'));
      defs.appendChild(linearDef(P + 'goldLine', [
        [0, '#C79A52'], [1, '#F3DFB4']
      ], '0', '1', '1', '0'));
      svgEl.appendChild(defs);

      // a breath of warm light behind the strand, so the stones sit in something
      var xs = g.pts.map(function (p) { return p.x; });
      var ys = g.pts.map(function (p) { return p.y; });
      var cx = (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2;
      var cy = (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2;
      var ambient = document.createElementNS(NS, 'ellipse');
      ambient.setAttribute('cx', cx.toFixed(1));
      ambient.setAttribute('cy', cy.toFixed(1));
      ambient.setAttribute('rx', ((Math.max.apply(null, xs) - Math.min.apply(null, xs)) * 0.62).toFixed(1));
      ambient.setAttribute('ry', ((Math.max.apply(null, ys) - Math.min.apply(null, ys)) * 0.95 + r * 6).toFixed(1));
      ambient.setAttribute('fill', 'url(#' + P + 'ambientGrad)');
      ambient.setAttribute('class', 'ambient');
      svgEl.appendChild(ambient);

      // the string: shadow, twisted thread, and a highlight along its top edge
      var threadShadow = pathEl(g.d, 'thread-shadow');
      threadShadow.setAttribute('transform', 'translate(0.7,1.5)');
      svgEl.appendChild(threadShadow);

      var thread = pathEl(g.d, 'thread');
      thread.setAttribute('stroke', 'url(#' + P + 'threadGrad)');
      thread.setAttribute('stroke-width', Math.max(1.2, Math.min(2.6, r * 0.6)).toFixed(2));
      svgEl.appendChild(thread);

      var threadHi = pathEl(g.d, 'thread-hi');
      threadHi.setAttribute('stroke-width', Math.max(0.4, Math.min(0.8, r * 0.18)).toFixed(2));
      threadHi.setAttribute('transform', 'translate(-0.35,-0.55)');
      svgEl.appendChild(threadHi);

      // the twist of the cord
      var threadTwist = pathEl(g.d, 'thread-twist');
      threadTwist.setAttribute('stroke-width', Math.max(0.45, Math.min(0.9, r * 0.2)).toFixed(2));
      threadTwist.setAttribute('stroke-dasharray', (r * 0.55).toFixed(2) + ' ' + (r * 0.75).toFixed(2));
      threadTwist.setAttribute('transform', 'translate(-0.2,-0.3)');
      svgEl.appendChild(threadTwist);

      threadDone = pathEl(g.d, 'thread thread-done');
      threadDone.setAttribute('stroke', 'url(#' + P + 'goldLine)');
      threadDone.setAttribute('stroke-width', Math.max(1.2, Math.min(2.4, r * 0.6)).toFixed(2));
      threadDone.setAttribute('pathLength', '1');
      threadDone.setAttribute('stroke-dasharray', '1 1');
      threadDone.setAttribute('stroke-dashoffset', '1');
      svgEl.appendChild(threadDone);

      beadPts = g.pts;
      beads = g.pts.map(function (p, i) {
        var jitter = 1 + (((i * 37) % 7) - 3) * 0.012;
        return makeBead(p, r * jitter);
      });

      // bloom sits behind the lit bead
      bloom = document.createElementNS(NS, 'circle');
      bloom.setAttribute('class', 'bloom');
      bloom.setAttribute('r', (r * 2.8).toFixed(2));
      bloom.setAttribute('fill', 'url(#' + P + 'bloomGrad)');
      svgEl.insertBefore(bloom, threadShadow);

      halo = document.createElementNS(NS, 'circle');
      halo.setAttribute('class', 'halo');
      halo.setAttribute('r', (r * 2.5).toFixed(2));
      svgEl.appendChild(halo);

      builtFor = n;
    }

    // prog stones lit out of total, both counted in stones
    function paintStones(prog, total) {
      var seg = Math.max(1, Math.ceil(total / 8));
      var activeIdx = -1;
      var activeScale = total <= 40 ? 1.42 : 1.7;
      for (var i = 0; i < beads.length; i++) {
        var b = beads[i];
        var si = Math.min(7, Math.floor(i / (total / 8)));
        var isDone = i < prog;
        var isActive = i === prog && prog < total;
        b.stone = si;
        b.body.setAttribute('fill', isActive ? 'url(#' + P + 'stActive)' : (isDone ? 'url(#' + P + 'st' + si + ')' : 'url(#' + P + 'dim' + si + ')'));
        b.crescent.setAttribute('stroke', isActive ? ACTIVE_STONE.light : STONES[si].light);
        b.crescent.setAttribute('opacity', isActive ? '1' : (isDone ? '0.78' : '0.2'));
        b.rim.setAttribute('stroke', (isDone || isActive) ? 'rgba(0,0,0,.62)' : 'rgba(0,0,0,.5)');
        b.spec.setAttribute('opacity', isActive ? '1' : (isDone ? '0.78' : '0.18'));
        b.shadow.setAttribute('opacity', isDone || isActive ? '1' : '0.55');
        b.g.setAttribute('class', 'bead ' + (isDone ? 'done' : (isActive ? 'active' : 'todo')));
        b.g.setAttribute('transform', 'translate(' + beadPts[i].x.toFixed(2) + ',' + beadPts[i].y.toFixed(2) + ')' +
          (isActive ? ' scale(' + activeScale + ')' : ''));
        if (isActive) activeIdx = i;
      }

      var at = activeIdx >= 0 ? activeIdx : (prog > 0 ? prog - 1 : 0);
      var lit = STONES[Math.min(7, Math.floor(at / (total / 8)))];
      if (bloom) {
        bloom.setAttribute('cx', beadPts[at].x.toFixed(2));
        bloom.setAttribute('cy', beadPts[at].y.toFixed(2));
        bloom.setAttribute('opacity', activeIdx >= 0 ? '1' : '0');
      }
      if (halo) {
        halo.setAttribute('cx', beadPts[at].x.toFixed(2));
        halo.setAttribute('cy', beadPts[at].y.toFixed(2));
        halo.style.setProperty('--glow', ACTIVE_STONE.light);
        halo.setAttribute('opacity', activeIdx >= 0 ? '1' : '0');
      }

      if (threadDone) threadDone.setAttribute('stroke-dashoffset', String(1 - Math.min(1, prog / total)));
    }

    return {
      paint: function (prog, total) {
        if (builtFor !== total) build(total);
        paintStones(prog, total);
      },
      reset: function () { builtFor = -1; }
    };
  }

  var counterStrand = createStrand(svg, 'counter');
  var sectionStrand = createStrand(svg2, 'section');

  /* ---------------- render ---------------- */

  function beadCount() {
    return state.target === 'free' ? 33 : state.target;
  }

  function progressNow() {
    var n = count();
    if (state.target === 'free') {
      var m = n % 33;
      return n > 0 && m === 0 ? 33 : m;
    }
    return Math.min(n, state.target);
  }

  function paint() {
    var d = current();
    var n = count();
    var total = beadCount();

    nameEl.textContent = d.name;
    sourceEl.textContent = d.source;
    textEl.textContent = d.text;
    textEl.classList.toggle('long', d.text.length > 34 && d.text.length <= 80);
    textEl.classList.toggle('xlong', d.text.length > 80);

    countEl.textContent = n.toLocaleString('en-US');
    countEl.classList.toggle('small', n >= 1000 && n < 10000);
    countEl.classList.toggle('xsmall', n >= 10000);

    targetEl.textContent = state.target === 'free' ? '∞' : '/ ' + state.target;

    var prog = progressNow();
    fillEl.style.width = (state.target === 'free' ? (prog / 33) * 100 : Math.min(100, (n / state.target) * 100)) + '%';

    counterStrand.paint(prog, total);

    var stoneIdx = Math.min(7, Math.floor(Math.min(prog, total - 1) / (total / 8)));
    stoneEl.textContent = STONES[stoneIdx].name + ' · ' + (stoneIdx + 1) + '/8';

    // chips
    Array.prototype.forEach.call(chipsEl.children, function (chip) {
      chip.setAttribute('aria-pressed', String(chip.dataset.target === String(state.target)));
    });

    // dhikr rows
    Array.prototype.forEach.call(dhikrList.children, function (row) {
      row.setAttribute('aria-pressed', String(row.dataset.id === state.dhikr));
    });
  }

  function pop() {
    countEl.classList.remove('pop');
    void countEl.offsetWidth;
    countEl.classList.add('pop');
    setTimeout(function () { countEl.classList.remove('pop'); }, 170);
  }

  /* ---------------- actions ---------------- */

  function paintMute() {
    muteBtn.classList.toggle('is-muted', muted);
    muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    muteBtn.setAttribute('aria-label', muted ? 'تشغيل الصوت' : 'كتم الصوت');
  }

  function setMuted(v) {
    muted = !!v;
    mutedNudged = false;
    try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (e) {}
    if (muted) Sound.stop();
    paintMute();
  }

  function anyOverlayOpen() {
    return !done.hidden || !sheet.hidden || !manage.hidden || !editor.hidden;
  }

  function tap() {
    if (routeName !== 'counter' || locked || anyOverlayOpen()) return;
    Sound.unlock();
    // a silent tap should say why it is silent, once, instead of looking broken
    if (muted && !mutedNudged) {
      mutedNudged = true;
      showToast('الصوت مكتوم — دوس على السماعة فوق', false);
    }
    var n = count() + 1;
    setCount(n);
    save();
    Sound.speak(state.dhikr);
    buzz(12);
    pop();
    paint();

    if (state.target !== 'free' && n === state.target) {
      locked = true;
      setTimeout(complete, 240);
    } else if (state.target === 'free' && n % 33 === 0) {
      buzz([0, 26, 40, 26]);
    }
  }

  function complete() {
    var d = current();
    var n = count();
    $('doneCount').textContent = String(n);
    $('doneLine').textContent = d.unit;

    var payoffEl = $('donePayoff');
    if (d.payoff) {
      payoffEl.hidden = false;
      payoffEl.textContent = 'أي ' + d.payoff(n).toLocaleString('en-US') + ' صلاة من الله عليك';
    } else {
      payoffEl.hidden = true;
    }

    $('doneSource').textContent = d.source;
    done.hidden = false;
    Sound.chime();
    buzz([0, 70, 60, 70, 60, 150]);
  }

  function closeDone(again) {
    done.hidden = true;
    locked = false;
    if (again) { setCount(0); save(); }
    paint();
  }

  function reset() {
    var n = count();
    if (!n) { showToast('العداد صفر بالفعل', false); return; }
    undoSnapshot = JSON.parse(JSON.stringify(state));
    setCount(0);
    save();
    paint();
    showToast('تم التصفير', true);
  }

  function setTarget(t) {
    if (String(t) === String(state.target)) return;
    var had = count() > 0;
    undoSnapshot = had ? JSON.parse(JSON.stringify(state)) : null;
    state.target = t === 'free' ? 'free' : Number(t);
    // the count belongs to the dhikr it was chosen for
    var entry = currentEntry();
    if (entry && t !== 'free') entry.count = Number(t);
    if (had) setCount(0);
    save();
    counterStrand.reset();
    paint();
    renderDhikrList();
    renderManage();
    showToast(had ? 'الهدف ' + (t === 'free' ? 'مفتوح' : t) + ' — بدأنا من جديد' : 'الهدف ' + (t === 'free' ? 'مفتوح' : t), had);
  }

  function selectDhikr(id) {
    var entry = byId(id);
    if (!entry) return;
    state.dhikr = id;
    // each dhikr carries its own count, so switching to it sets the target
    if (typeof entry.count === 'number') state.target = entry.count;
    save();
    counterStrand.reset();
    paint();
    closeSheet();
  }

  function showToast(text, withUndo) {
    hintText.textContent = text;
    undoBtn.hidden = !withUndo;
    hintEl.classList.add('live');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      hintText.textContent = HINT_DEFAULT;
      undoBtn.hidden = true;
      hintEl.classList.remove('live');
    }, 5000);
  }

  function doUndo() {
    if (!undoSnapshot) return;
    state = undoSnapshot;
    undoSnapshot = null;
    save();
    counterStrand.reset();
    paint();
    renderDhikrList();
    renderManage();
    manageToast.hidden = true;
    hintText.textContent = HINT_DEFAULT;
    undoBtn.hidden = true;
    hintEl.classList.remove('live');
  }

  function openSheet() { sheet.hidden = false; }
  function closeSheet() { sheet.hidden = true; }

  /* ---------------- the list itself ---------------- */

  // every change to the list lands on disk and on screen in one move
  function commit() {
    save();
    paint();
    renderDhikrList();
    renderManage();
  }

  function addDhikr(text, target) {
    var t = cleanText(text);
    if (!t) return null;
    var id = 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
    while (findIn(state.adhkar, id)) id += 'x';
    state.adhkar.push({ id: id, text: t, count: clampCount(target), custom: true, audio: null });
    commit();
    // bring the new row into sight instead of leaving it under the fold
    if (!manage.hidden) manageList.scrollTop = manageList.scrollHeight;
    return id;
  }

  // a built-in keeps its own text: the source line quoted under it belongs to those words
  function editDhikr(id, patch) {
    var entry = byId(id);
    if (!entry || !patch) return false;
    if (typeof patch.text === 'string' && entry.custom) {
      var t = cleanText(patch.text);
      if (t) entry.text = t;
    }
    if (patch.count !== undefined) {
      entry.count = clampCount(patch.count);
      if (state.dhikr === id && typeof state.target === 'number') state.target = entry.count;
    }
    commit();
    return true;
  }

  function deleteDhikr(id) {
    var entry = byId(id);
    if (!entry || !entry.custom) return false;
    undoSnapshot = JSON.parse(JSON.stringify(state));
    var wasSelected = state.dhikr === id;
    state.adhkar = state.adhkar.filter(function (e) { return e.id !== id; });
    delete state.counts[id];
    if (!state.adhkar.length) state.adhkar = defaultAdhkar();
    if (wasSelected || !byId(state.dhikr)) selectFirst();
    commit();
    sheetToast('تم مسح «' + shortName(entry.text) + '»', true);
    return true;
  }

  function selectFirst() {
    var first = state.adhkar[0];
    state.dhikr = first.id;
    if (typeof first.count === 'number') state.target = first.count;
  }

  function moveDhikr(id, toIndex) {
    var from = -1;
    for (var i = 0; i < state.adhkar.length; i++) if (state.adhkar[i].id === id) from = i;
    if (from < 0) return false;
    var to = Math.max(0, Math.min(state.adhkar.length - 1, Math.floor(Number(toIndex) || 0)));
    if (to === from) return false;
    state.adhkar.splice(to, 0, state.adhkar.splice(from, 1)[0]);
    commit();
    return true;
  }

  // back to the seven, in their original order, without touching a running count
  function resetAdhkar() {
    undoSnapshot = JSON.parse(JSON.stringify(state));
    var target = state.target;
    state.adhkar = defaultAdhkar();
    Object.keys(state.counts).forEach(function (k) {
      if (!findIn(state.adhkar, k)) delete state.counts[k];
    });
    if (!findIn(state.adhkar, state.dhikr)) selectFirst();
    var sel = findIn(state.adhkar, state.dhikr);
    if (sel && typeof target === 'number') sel.count = target;
    commit();
    sheetToast('رجعت الأذكار الأصلية بالترتيب الأصلي', true);
  }

  /* ---------------- build controls ---------------- */

  TARGETS.forEach(function (t) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.dataset.target = String(t);
    b.textContent = t === 'free' ? '∞' : String(t);
    b.setAttribute('aria-label', t === 'free' ? 'هدف مفتوح' : 'هدف ' + t);
    b.addEventListener('click', function (e) { e.stopPropagation(); setTarget(t); });
    chipsEl.appendChild(b);
  });

  function renderDhikrList() {
    dhikrList.innerHTML = '';
    state.adhkar.forEach(function (entry) {
      var d = metaOf(entry);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'dhikr-row';
      b.dataset.id = entry.id;
      b.setAttribute('aria-pressed', String(entry.id === state.dhikr));
      b.innerHTML =
        '<span class="ar"></span>' +
        '<span class="row-foot"><span class="row-name"></span><span class="row-dot">·</span>' +
        '<span class="row-src"></span>' +
        '<svg class="tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6.5 9.6 17 4 11.6"/></svg></span>';
      b.querySelector('.ar').textContent = d.text;
      b.querySelector('.row-name').textContent = d.name;
      b.querySelector('.row-src').textContent = entry.custom ? entry.count + ' مرة · ذكرك' : d.row;
      b.addEventListener('click', function (e) { e.stopPropagation(); selectDhikr(entry.id); });
      dhikrList.appendChild(b);
    });
  }

  /* ---------------- manage screen ---------------- */

  var ICON_GRIP = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">' +
    '<circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/>' +
    '<circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/>' +
    '<circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></svg>';
  var ICON_TRASH = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M4 7h16M9.5 7V5.2h5V7M6.4 7l.9 12.2h9.4L17.6 7"/><path d="M10.4 10.6v5.6M13.6 10.6v5.6"/></svg>';

  function renderManage() {
    manageList.innerHTML = '';
    state.adhkar.forEach(function (entry) {
      var d = metaOf(entry);
      var row = document.createElement('div');
      row.className = 'm-row' + (entry.custom ? ' is-custom' : '') + (entry.id === state.dhikr ? ' is-current' : '');
      row.dataset.id = entry.id;

      var handle = document.createElement('button');
      handle.type = 'button';
      handle.className = 'm-handle';
      handle.setAttribute('aria-label', 'اسحب لترتيب ' + d.name);
      handle.innerHTML = ICON_GRIP;
      handle.addEventListener('pointerdown', onHandleDown);

      var main = document.createElement('button');
      main.type = 'button';
      main.className = 'm-main';
      main.innerHTML = '<span class="m-text"></span><span class="m-foot"><span class="m-name"></span>' +
        '<span class="m-count"></span></span>';
      main.querySelector('.m-text').textContent = d.text;
      main.querySelector('.m-name').textContent = entry.custom ? 'ذكرك' : d.name;
      main.querySelector('.m-count').textContent = entry.count + ' مرة';
      main.addEventListener('click', function (e) { e.stopPropagation(); openEditor(entry.id); });

      row.appendChild(handle);
      row.appendChild(main);

      if (entry.custom) {
        var del = document.createElement('button');
        del.type = 'button';
        del.className = 'm-del';
        del.setAttribute('aria-label', 'امسح ' + d.name);
        del.innerHTML = ICON_TRASH;
        del.addEventListener('click', function (e) { e.stopPropagation(); deleteDhikr(entry.id); });
        row.appendChild(del);
      }

      manageList.appendChild(row);
    });
  }

  var mToastTimer = null;
  function sheetToast(text, withUndo) {
    manageToastText.textContent = text;
    manageUndo.hidden = !withUndo;
    manageToast.hidden = false;
    clearTimeout(mToastTimer);
    mToastTimer = setTimeout(function () { manageToast.hidden = true; }, 6000);
    // the toast makes the footer taller; keep the last row clear of it
    if (!manage.hidden) manageList.scrollTop = manageList.scrollHeight;
  }

  function openManage() {
    renderManage();
    manage.hidden = false;
  }
  function closeManage() { manage.hidden = true; }

  /* ---- dragging the rows into a new order ---- */

  var drag = null;

  function onHandleDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    var row = e.currentTarget.closest('.m-row');
    if (!row) return;
    e.preventDefault();
    e.stopPropagation();
    var rows = Array.prototype.slice.call(manageList.querySelectorAll('.m-row'));
    var index = rows.indexOf(row);
    if (index < 0) return;
    var boxes = rows.map(function (r) {
      var b = r.getBoundingClientRect();
      return { top: b.top, mid: b.top + b.height / 2, h: b.height };
    });
    drag = {
      id: row.dataset.id, row: row, rows: rows, boxes: boxes,
      from: index, to: index, startY: e.clientY,
      gap: boxes[index].h + 6
    };
    row.classList.add('dragging');
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
    document.addEventListener('pointermove', onHandleMove);
    document.addEventListener('pointerup', onHandleUp);
    document.addEventListener('pointercancel', onHandleUp);
  }

  function onHandleMove(e) {
    if (!drag) return;
    e.preventDefault();
    drag.row.style.transform = 'translateY(' + (e.clientY - drag.startY) + 'px)';
    var to = 0;
    for (var i = 0; i < drag.boxes.length; i++) {
      if (i === drag.from) continue;
      if (drag.boxes[i].mid < e.clientY) to++;
    }
    if (to !== drag.to) {
      drag.to = to;
      for (var j = 0; j < drag.rows.length; j++) {
        if (j === drag.from) continue;
        var shift = 0;
        if (drag.from < drag.to && j > drag.from && j <= drag.to) shift = -drag.gap;
        else if (drag.to < drag.from && j >= drag.to && j < drag.from) shift = drag.gap;
        drag.rows[j].style.transform = shift ? 'translateY(' + shift + 'px)' : '';
      }
    }
  }

  function onHandleUp() {
    if (!drag) return;
    var d = drag;
    drag = null;
    document.removeEventListener('pointermove', onHandleMove);
    document.removeEventListener('pointerup', onHandleUp);
    document.removeEventListener('pointercancel', onHandleUp);
    d.rows.forEach(function (r) { r.style.transform = ''; r.classList.remove('dragging'); });
    if (d.to !== d.from) moveDhikr(d.id, d.to);
  }

  /* ---- add and edit ---- */

  var editingId = null;

  function openEditor(id) {
    var entry = id ? byId(id) : null;
    editingId = entry ? entry.id : null;
    var fixed = !!(entry && !entry.custom);
    editorTitle.textContent = entry ? 'تعديل الذكر' : 'ذكر جديد';
    editorText.value = entry ? entry.text : '';
    editorText.readOnly = fixed;
    editorCount.value = entry ? entry.count : DEFAULT_COUNT;
    editorNote.textContent = fixed
      ? 'نص الذكر الأساسي ثابت، تقدر تعدل العدد.'
      : 'الذكر اللي بتضيفه من غير صوت، ومفيش صوت بيتولد لوحده.';
    editorError.hidden = true;
    editor.hidden = false;
    setTimeout(function () { (fixed ? editorCount : editorText).focus(); }, 60);
  }

  function closeEditor() { editor.hidden = true; editingId = null; }

  function editorFail(message) {
    editorError.textContent = message;
    editorError.hidden = false;
  }

  function saveEditor() {
    var text = editorText.value;
    var n = Number(editorCount.value);
    if (!editingId && !cleanText(text)) { editorFail('اكتب الذكر الأول'); return; }
    if (!isFinite(n) || n <= 0) { editorFail('العدد لازم يكون رقم أكبر من صفر'); return; }
    var wasNew = !editingId;
    if (editingId) editDhikr(editingId, { text: text, count: n });
    else addDhikr(text, n);
    closeEditor();
    sheetToast(wasNew ? 'تمت إضافة الذكر' : 'تم حفظ التعديل', false);
  }


  /* ---------------- sections ---------------- */

  // The morning and the evening adhkar. The words are the Flutter app's own
  // asset files, copied here as they are: both builds read the same text, the
  // same counts and the same source lines, and nothing is retyped.
  var SECTION_FILES = [
    { id: 'morning', name: 'أذكار الصباح', file: 'adhkar/morning.json' },
    { id: 'evening', name: 'أذكار المساء', file: 'adhkar/evening.json' },
    { id: 'crowns', name: 'التيجان السبعة', file: 'adhkar/crowns.json' }
  ];

  var SECTIONS = {};
  var sectionsLoading = true;
  var openSectionId = null;
  var routeName = 'home';
  var sectionFlashTimer = null;
  var paintedIndex = -1;
  var SEC_HINT = 'اضغط في أي مكان';

  // a section file, read the way the Flutter build reads the same file: an
  // item with no words or no positive count is not an item
  function readSection(spec, text) {
    var data = null;
    try { data = JSON.parse(text); } catch (e) { return null; }
    if (!data || Object.prototype.toString.call(data.items) !== '[object Array]') return null;

    var items = [];
    for (var i = 0; i < data.items.length; i++) {
      var raw = data.items[i];
      if (!raw || typeof raw !== 'object') continue;
      var words = String(raw.text == null ? '' : raw.text).trim();
      var count = wholeNumber(raw.count);
      if (!words || count === null || count < 1) continue;
      var order = wholeNumber(raw.order);
      items.push({
        id: String(raw.id == null ? '' : raw.id).trim() || 'item-' + (i + 1),
        order: order === null ? i + 1 : order,
        text: words,
        count: Math.min(MAX_COUNT, count),
        source: String(raw.source == null ? '' : raw.source).trim(),
        name: String(raw.name == null ? '' : raw.name).trim()
      });
    }
    if (!items.length) return null;
    return { id: spec.id, name: String(data.name || spec.name).trim() || spec.name, items: items };
  }

  // a section whose file is missing is not offered as empty: it is not ready
  function loadSections() {
    var pending = SECTION_FILES.length;
    function settle() {
      pending--;
      if (pending > 0) return;
      sectionsLoading = false;
      if (routeName === 'home') renderHome();
      if (routeName === 'section') paintSection();
    }

    SECTION_FILES.forEach(function (spec) {
      fetch(spec.file, { cache: 'force-cache' })
        .then(function (r) {
          if (!r.ok) throw new Error('http ' + r.status);
          return r.text();
        })
        .then(function (text) {
          var section = readSection(spec, text);
          if (section) SECTIONS[spec.id] = section;
        })
        .catch(function () {})
        .then(settle, settle);
    });
  }

  function sectionOf(id) { return SECTIONS[id] || null; }

  function itemAt(section, index) {
    if (!section || index < 0 || index >= section.items.length) return null;
    return section.items[index];
  }

  // where he got to in one section, as the record keeps it
  function sessionOf(id) {
    var stored = state.sessions && state.sessions[id];
    if (!stored) return { index: 0, count: 0 };
    return stored;
  }

  function setSession(id, index, count) {
    if (!state.sessions) state.sessions = {};
    state.sessions[id] = { index: index, count: count };
    save();
  }

  function sectionIsDone(section) {
    return sessionOf(section.id).index >= section.items.length;
  }

  function sectionDoneCount(section) {
    var index = sessionOf(section.id).index;
    if (index < 0) return 0;
    return Math.min(index, section.items.length);
  }

  /* ---------------- the seven crowns ---------------- */

  // The same crown the Flutter build paints: five points over a band, one
  // stone for each of the seven, and a sheen that never quite stops.
  var CROWN_STONES = ['#5C7FB8', '#4E9C79', '#B0564F', '#7A5EA8', '#3E9A9A', '#BE8B3C', '#A6567A'];
  var CROWN_BODY = 'M15.5 80 L12 76.5 L12 27 L21.5 46 L31 21 L40.5 46 L50 17 L59.5 46 L69 21 L78.5 46 L88 27 L88 76.5 L84.5 80 Z';
  var CROWN_TIPS = [[12, 27], [31, 21], [50, 17], [69, 21], [88, 27]];
  var crownSeq = 0;

  function crownMix(a, b, t) {
    var pa = parseInt(a.slice(1), 16);
    var pb = parseInt(b.slice(1), 16);
    function ch(x, y) { return Math.round(x + (y - x) * t); }
    return 'rgb(' + ch((pa >> 16) & 255, (pb >> 16) & 255) + ',' +
      ch((pa >> 8) & 255, (pb >> 8) & 255) + ',' +
      ch(pa & 255, pb & 255) + ')';
  }

  function crownSvg(order, progress, worn, dim) {
    var lit = worn ? 1 : Math.max(0, Math.min(1, progress || 0));
    var stone = CROWN_STONES[((order || 1) - 1 + 7) % 7];
    var uid = 'cw' + (++crownSeq);
    var gold = worn
      ? ['#FFF6E1', '#F0D49B', '#D9AE66', '#B08234']
      : [crownMix('#E8CFA0', '#FFF6E1', lit), crownMix('#C9A265', '#EFD2A0', lit),
         crownMix('#9C7639', '#D2A961', lit), crownMix('#7A5A29', '#B5853C', lit)];
    var stops = [0, 0.42, 0.74, 1];
    var edge = dim ? 0.3 : 0.55;
    var s = '<svg class="crown" viewBox="0 0 100 88" aria-hidden="true"><defs>';
    s += '<linearGradient id="g' + uid + '" x1="0" y1="0" x2="0" y2="1">';
    for (var i = 0; i < 4; i++) s += '<stop offset="' + stops[i] + '" stop-color="' + gold[i] + '"/>';
    s += '</linearGradient>';
    s += '<radialGradient id="h' + uid + '"><stop offset="0" stop-color="#E7C583" stop-opacity="' +
      (0.07 + 0.2 * lit).toFixed(3) + '"/><stop offset="1" stop-color="#E7C583" stop-opacity="0"/></radialGradient>';
    s += '<linearGradient id="s' + uid + '" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0" stop-color="#FFFDF5" stop-opacity="0"/>' +
      '<stop offset="0.5" stop-color="#FFF8E8" stop-opacity="0.4"/>' +
      '<stop offset="1" stop-color="#FFFDF5" stop-opacity="0"/></linearGradient>';
    s += '<clipPath id="k' + uid + '"><path d="' + CROWN_BODY + '"/></clipPath></defs>';
    if (!dim) s += '<circle cx="50" cy="50" r="48" fill="url(#h' + uid + ')"/>';
    s += '<ellipse cx="50" cy="80.5" rx="27" ry="4.4" fill="#000" opacity="' + (dim ? 0.22 : 0.45) + '"/>';
    s += '<path d="' + CROWN_BODY + '" fill="url(#g' + uid + ')" stroke="#8A6524" stroke-opacity="' +
      edge + '" stroke-width="0.9" stroke-linejoin="round"/>';
    s += '<g clip-path="url(#k' + uid + ')"><rect class="crown-sheen" x="-22" y="0" width="44" height="88" fill="url(#s' + uid + ')"/></g>';
    s += '<line x1="12" y1="62" x2="88" y2="62" stroke="#FFF6E1" stroke-opacity="' + (dim ? 0.2 : 0.4) + '" stroke-width="0.8"/>';
    for (var k = 0; k < 2; k++) {
      var cx = k === 0 ? 30 : 70;
      s += '<circle cx="' + cx + '" cy="71" r="4.6" fill="' + stone + '" stroke="#F3DFB4" stroke-opacity="' +
        (dim ? 0.4 : 0.8) + '" stroke-width="0.8"/>';
      s += '<circle cx="' + (cx - 1.3) + '" cy="69.5" r="1.3" fill="#FFF" fill-opacity="0.75"/>';
    }
    s += '<path d="M50 64 L55.5 71 L50 78 L44.5 71 Z" fill="' + stone + '" stroke="#F3DFB4" stroke-opacity="' +
      (dim ? 0.4 : 0.85) + '" stroke-width="0.9"/>';
    s += '<circle cx="48.6" cy="69" r="1.4" fill="#FFF" fill-opacity="0.8"/>';
    for (var t = 0; t < CROWN_TIPS.length; t++) {
      var x = CROWN_TIPS[t][0];
      var y = CROWN_TIPS[t][1];
      s += '<circle cx="' + x + '" cy="' + y + '" r="4.9" fill="url(#g' + uid + ')" stroke="#8A6524" stroke-opacity="' +
        (dim ? 0.28 : 0.55) + '" stroke-width="0.8"/>';
      s += '<circle cx="' + (x - 1.4) + '" cy="' + (y - 1.5) + '" r="1.4" fill="#FFFBF0" fill-opacity="0.7"/>';
    }
    if (worn && !dim) s += '<circle cx="50" cy="50" r="46" fill="none" stroke="#E7C583" stroke-opacity="0.3" stroke-width="0.8"/>';
    return s + '</svg>';
  }

  function crownStrip(count, current, wornCount) {
    var out = '';
    for (var i = 0; i < count; i++) {
      var cls = i < wornCount ? ' is-worn' : (i === current ? ' is-now' : '');
      out += '<span class="crown-mini' + cls + '">' +
        crownSvg(i + 1, i < wornCount ? 1 : 0, i < wornCount, true) + '</span>';
    }
    return out;
  }

  function crownGlyph() {
    return '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3.2 17.6 3.2 8.2 8.2 12.2 12 6.4 15.8 12.2 20.8 8.2 20.8 17.6Z"/><path d="M3.2 20.2h17.6"/></svg>';
  }

  // the crown of the item being said, with the row of seven above it
  function paintCrowns(section, item, progress) {
    var fraction = item.count ? Math.min(1, progress.count / item.count) : 0;
    var worn = progress.count >= item.count;
    if (secCrownStrip) secCrownStrip.innerHTML = crownStrip(section.items.length, progress.index, progress.index);
    if (secCrownName) secCrownName.textContent = item.name || '';
    if (!secCrownArt) return;
    secCrownArt.innerHTML = crownSvg(item.order || (progress.index + 1), fraction, worn, false);
    if (!secCrownStage) return;
    secCrownStage.classList.remove('is-enter', 'is-tap');
    void secCrownStage.offsetWidth;
    secCrownStage.classList.add(paintedCrownIndex === progress.index ? 'is-tap' : 'is-enter');
    paintedCrownIndex = progress.index;
  }

  /* ---------------- the sections list ---------------- */

  var ICON_TICK = '<svg class="tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6.5 9.6 17 4 11.6"/></svg>';

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function sectionCard(title, subtitle, opts) {
    opts = opts || {};
    var card = el('button', 's-card' + (opts.finished ? ' is-done' : '') + (opts.onTap ? '' : ' is-off'));
    card.type = 'button';
    if (opts.onTap) card.addEventListener('click', function (e) { e.stopPropagation(); opts.onTap(); });
    else card.disabled = true;

    var head = el('div', 's-head');
    if (opts.mark) {
      var mark = el('span', 's-mark');
      mark.innerHTML = opts.mark;
      head.appendChild(mark);
    }
    head.appendChild(el('span', 's-title', title));
    if (opts.finished) {
      var tick = el('span', 's-tick');
      tick.innerHTML = ICON_TICK;
      head.appendChild(tick);
    }
    if (opts.action) head.appendChild(el('span', 's-action', opts.action));
    card.appendChild(head);

    card.appendChild(el('p', 's-sub', subtitle));

    if (typeof opts.fraction === 'number') {
      var bar = el('div', 's-bar');
      var fill = el('i');
      fill.style.width = Math.round(Math.max(0, Math.min(1, opts.fraction)) * 100) + '%';
      bar.appendChild(fill);
      card.appendChild(bar);
    }
    if (opts.note) card.appendChild(el('p', 's-note', opts.note));

    return card;
  }

  function renderHome() {
    if (!homeListEl) return;
    homeListEl.innerHTML = '';

    SECTION_FILES.forEach(function (spec) {
      var section = sectionOf(spec.id);
      if (!section) {
        homeListEl.appendChild(sectionCard(
          spec.name,
          sectionsLoading ? 'لحظة…' : 'النص لسه بيتأكد',
          {
            note: sectionsLoading ? '' : 'ما ينفعش نعرض نص ديني قبل ما نتأكد منه من نسخة منشورة'
          }
        ));
        return;
      }
      var done = sectionDoneCount(section);
      var crowns = spec.id === 'crowns';
      homeListEl.appendChild(sectionCard(
        section.name,
        crowns
          ? (sectionIsDone(section) ? 'لبست التيجان السبعة' : 'سبعة تيجان · ' + done + ' من ' + section.items.length)
          : (sectionIsDone(section) ? 'خلصت الأذكار' : done + ' من ' + section.items.length),
        {
          finished: sectionIsDone(section),
          fraction: section.items.length ? done / section.items.length : 0,
          action: 'افتح',
          mark: crowns ? crownGlyph() : '',
          onTap: function () { go('#/s/' + section.id); }
        }
      ));
    });

    homeListEl.appendChild(sectionCard(
      'تسبيح',
      'العدّاد المفتوح · ' + state.adhkar.length + ' أذكار',
      { action: 'افتح العدّاد', onTap: function () { go('#/t'); } }
    ));
  }

  /* ---------------- one section ---------------- */

  function flashSection(text) {
    secHintText.textContent = text;
    secHint.classList.add('live');
    clearTimeout(sectionFlashTimer);
    sectionFlashTimer = setTimeout(function () {
      secHintText.textContent = SEC_HINT;
      secHint.classList.remove('live');
    }, 1600);
  }

  function paintSection() {
    var section = sectionOf(openSectionId);

    if (!section) {
      secStage.hidden = true;
      secDone.hidden = false;
      secName.textContent = '';
      secPos.textContent = '';
      secDoneName.textContent = '';
      secDoneBody.textContent = sectionsLoading ? 'لحظة…' : 'النص لسه بيتأكد';
      secDoneCount.textContent = '';
      secAgain.hidden = true;
      return;
    }

    secName.textContent = section.name;
    secAgain.hidden = false;

    var progress = sessionOf(section.id);
    var item = itemAt(section, progress.index);

    // the last item leaves the section finished, not wrapping round
    if (!item) {
      secStage.hidden = true;
      secDone.hidden = false;
      secPos.textContent = '';
      secDoneName.textContent = section.name;
      secDoneBody.textContent = 'خلّصت ' + section.name + ' كلها.';
      secDoneCount.textContent = section.items.length + ' من ' + section.items.length;
      paintedIndex = -1;
      if (section.id === 'crowns') {
        if (secDoneEyebrow) secDoneEyebrow.textContent = 'لبست التاج';
        secDoneName.textContent = 'لبست التيجان السبعة';
        secDoneBody.textContent = 'سبعة تيجان كاملة، من الذكر والتسبيح والدعاء والاستغفار والتحصين وتفريج الكرب وراحة البال.';
        if (secDoneCrowns) {
          secDoneCrowns.hidden = false;
          secDoneCrowns.innerHTML = crownStrip(section.items.length, -1, section.items.length);
        }
      } else if (secDoneCrowns) {
        if (secDoneEyebrow) secDoneEyebrow.textContent = 'خلصت الأذكار';
        secDoneCrowns.hidden = true;
        secDoneCrowns.innerHTML = '';
      }
      if (secCrownStrip) secCrownStrip.hidden = true;
      if (secCrownStage) secCrownStage.hidden = true;
      return;
    }

    secStage.hidden = false;
    secDone.hidden = true;
    secPos.textContent = (progress.index + 1) + ' / ' + section.items.length;

    // «التيجان السبعة» is read with a crown in place of the strand
    var isCrowns = section.id === 'crowns';
    if (secCrownStrip) secCrownStrip.hidden = !isCrowns;
    if (secCrownStage) secCrownStage.hidden = !isCrowns;
    if (secStrandWrap) secStrandWrap.hidden = isCrowns;
    if (isCrowns) paintCrowns(section, item, progress);

    secText.textContent = item.text;
    secText.classList.toggle('long', item.text.length > 34 && item.text.length <= 80);
    secText.classList.toggle('xlong', item.text.length > 80);

    secSource.textContent = item.source;
    secSource.hidden = !item.source;

    secCount.textContent = progress.count.toLocaleString('en-US');
    secCount.classList.toggle('small', progress.count >= 1000);
    secTarget.textContent = '/ ' + item.count;
    secFill.style.width = Math.min(100, (progress.count / item.count) * 100) + '%';

    // the strand draws at most a hundred stones; a longer count keeps its
    // real number on the counter and its shape on the strand
    var stones = Math.min(100, item.count);
    var lit = Math.round((progress.count / item.count) * stones);
    if (lit < 0) lit = 0;
    if (lit > stones) lit = stones;
    sectionStrand.paint(lit, stones);

    if (paintedIndex !== progress.index) {
      paintedIndex = progress.index;
      if (secTextWrap) secTextWrap.scrollTop = 0;
    }
    updateTextFade();

    secPrev.disabled = progress.index <= 0;
    secNext.disabled = progress.index + 1 >= section.items.length;

    clearTimeout(sectionFlashTimer);
    secHintText.textContent = SEC_HINT;
    secHint.classList.remove('live');
  }

  // a long item scrolls inside its own area; the fade shows there is more
  function updateTextFade() {
    if (!secTextWrap) return;
    var over = secTextWrap.scrollHeight - secTextWrap.clientHeight > 2;
    var atEnd = secTextWrap.scrollTop + secTextWrap.clientHeight >= secTextWrap.scrollHeight - 2;
    secTextWrap.classList.toggle('fade-bottom', over && !atEnd);
    secTextWrap.classList.toggle('fade-top', over && secTextWrap.scrollTop > 2);
  }

  function popSectionCount() {
    secCount.classList.remove('pop');
    void secCount.offsetWidth;
    secCount.classList.add('pop');
    setTimeout(function () { secCount.classList.remove('pop'); }, 170);
  }

  // one tap on a section: the item counts to its own number, then the section
  // moves on and the next item starts at zero. Nothing is spoken: only the
  // tasbih has his recordings.
  function sectionTap() {
    var section = sectionOf(openSectionId);
    if (!section || anyOverlayOpen()) return;

    var progress = sessionOf(section.id);
    var item = itemAt(section, progress.index);
    if (!item) return;

    var counted = progress.count + 1;
    var finishedItem = counted >= item.count;
    var nextIndex = finishedItem ? progress.index + 1 : progress.index;
    var nextCount = finishedItem ? 0 : counted;

    setSession(section.id, nextIndex, nextCount);
    popSectionCount();
    buzz(12);
    paintSection();

    if (!finishedItem) return;
    var crowns = section.id === 'crowns';
    if (nextIndex >= section.items.length) {
      flashSection(crowns ? 'لبست التيجان السبعة' : 'خلصت الأذكار');
      Sound.chime();
      buzz([0, 70, 60, 70, 60, 150]);
    } else {
      flashSection(crowns ? 'لبست التاج · اللي بعده' : 'تمّت · اللي بعده');
      buzz([0, 26, 40, 26]);
    }
  }

  // skips to another item without counting anything
  function sectionMove(index) {
    var section = sectionOf(openSectionId);
    if (!section || !itemAt(section, index)) return;
    var progress = sessionOf(section.id);
    if (progress.index === index && progress.count === 0) return;
    setSession(section.id, index, 0);
    paintSection();
  }

  // starts the section over; the counter and the other sections keep theirs
  function sectionReset() {
    var section = sectionOf(openSectionId);
    if (!section) return;
    var progress = sessionOf(section.id);
    if (progress.index === 0 && progress.count === 0) { paintSection(); return; }
    setSession(section.id, 0, 0);
    paintSection();
  }

  /* ---------------- which screen ---------------- */

  function parseHash() {
    var hash = String(location.hash || '');
    if (hash.indexOf('#/s/') === 0) return { name: 'section', id: hash.slice(4) };
    if (hash === '#/t') return { name: 'counter' };
    return { name: 'home' };
  }

  // every move is a history entry, so the phone's back gesture walks back
  function go(hash) {
    if (String(location.hash || '') === hash) { route(); return; }
    location.hash = hash;
  }

  // the way back to the list, from a section or from the counter. When the app
  // itself opened this screen it steps back in history, so the button and the
  // phone's back gesture cannot disagree; opened by link, it replaces the entry
  // instead of stacking one more.
  function goHome() {
    if (previousRoute === 'home') {
      window.history.back();
      return;
    }
    if (String(location.hash || '') === '#/' || location.hash === '') { route(); return; }
    location.replace('#/');
  }

  var previousRoute = null;
  var routed = false;

  function route() {
    var next = parseHash();
    // the first route is not a move inside the app: a section opened by link
    // has nowhere to step back to
    previousRoute = routed ? routeName : null;
    routed = true;
    routeName = next.name;
    openSectionId = next.name === 'section' ? next.id : null;

    app.hidden = next.name !== 'counter';
    homeEl.hidden = next.name !== 'home';
    sectionEl.hidden = next.name !== 'section';

    if (next.name === 'counter') paint();
    if (next.name === 'home') renderHome();
    if (next.name === 'section') paintSection();
  }

  /* ---------------- events ---------------- */

  app.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    if (e.target.closest('button, .sheet, .editor, .overlay, a, input, textarea')) return;
    tap();
  }, { passive: true });

  document.addEventListener('keydown', function (e) {
    var t = e.target;
    var typing = t && t.closest && t.closest('input, textarea, [contenteditable="true"]');
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp') {
      if (typing) return;
      if (t.closest && t.closest('button')) return;
      e.preventDefault();
      if (routeName === 'section') sectionTap();
      else tap();
    }
    if (e.key === 'Escape') {
      if (routeName === 'section' || routeName === 'counter') { goHome(); return; }
      if (!editor.hidden) { closeEditor(); return; }
      if (!manage.hidden) { closeManage(); return; }
      closeSheet();
    }
  });

  $('pickBtn').addEventListener('click', function (e) { e.stopPropagation(); openSheet(); });
  $('resetBtn').addEventListener('click', function (e) { e.stopPropagation(); reset(); });
  muteBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    setMuted(!muted);
    showToast(muted ? 'الصوت مكتوم' : 'الصوت مفعّل', false);
  });
  sheet.addEventListener('click', function (e) {
    if (e.target.dataset.close) closeSheet();
  });

  $('manageBtn').addEventListener('click', function (e) { e.stopPropagation(); openManage(); });
  $('manageDoneBtn').addEventListener('click', function (e) { e.stopPropagation(); closeManage(); });
  manage.addEventListener('click', function (e) {
    if (e.target.dataset.close) closeManage();
  });
  $('addDhikrBtn').addEventListener('click', function (e) { e.stopPropagation(); openEditor(null); });
  $('resetAdhkarBtn').addEventListener('click', function (e) { e.stopPropagation(); resetAdhkar(); });
  manageUndo.addEventListener('click', function (e) { e.stopPropagation(); doUndo(); });
  editorSave.addEventListener('click', function (e) { e.stopPropagation(); saveEditor(); });
  $('editorCancel').addEventListener('click', function (e) { e.stopPropagation(); closeEditor(); });
  editor.addEventListener('click', function (e) {
    if (e.target.dataset.close) closeEditor();
  });
  editorText.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); saveEditor(); }
  });
  editorCount.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); saveEditor(); }
  });
  $('homeBtn').addEventListener('click', function (e) { e.stopPropagation(); goHome(); });
  $('secBack').addEventListener('click', function (e) { e.stopPropagation(); goHome(); });
  $('secDoneBack').addEventListener('click', function (e) { e.stopPropagation(); goHome(); });
  secReset.addEventListener('click', function (e) { e.stopPropagation(); sectionReset(); });
  secAgain.addEventListener('click', function (e) { e.stopPropagation(); sectionReset(); });
  secPrev.addEventListener('click', function (e) {
    e.stopPropagation();
    sectionMove(sessionOf(openSectionId).index - 1);
  });
  secNext.addEventListener('click', function (e) {
    e.stopPropagation();
    sectionMove(sessionOf(openSectionId).index + 1);
  });
  sectionEl.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    if (e.target.closest('button, a, input, textarea')) return;
    sectionTap();
  }, { passive: true });
  window.addEventListener('hashchange', route);
  if (secTextWrap) secTextWrap.addEventListener('scroll', updateTextFade, { passive: true });

  $('againBtn').addEventListener('click', function (e) { e.stopPropagation(); closeDone(true); });
  $('keepBtn').addEventListener('click', function (e) { e.stopPropagation(); closeDone(false); });
  undoBtn.addEventListener('click', function (e) { e.stopPropagation(); doUndo(); });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    if (routeName === 'section') paintSection();
    else if (routeName === 'counter') paint();
  });

  /* ---------------- boot ---------------- */

  renderDhikrList();
  renderManage();
  renderHome();
  paint();
  paintMute();
  Sound.warm();
  loadSections();
  route();

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }

  // small hook for automated checks
  window.SEBHA = {
    tap: tap,
    paint: paint,
    state: function () { return state; },
    list: function () { return state.adhkar.map(function (e) { return { id: e.id, text: e.text, count: e.count, custom: e.custom, audio: e.audio }; }); },
    selectDhikr: selectDhikr,
    setTarget: setTarget,
    reset: reset,
    closeDone: closeDone,
    setMuted: setMuted,
    muted: function () { return muted; },
    addDhikr: addDhikr,
    editDhikr: editDhikr,
    deleteDhikr: deleteDhikr,
    moveDhikr: moveDhikr,
    resetAdhkar: resetAdhkar,
    openManage: openManage,
    closeManage: closeManage,
    openEditor: openEditor,
    saveEditor: saveEditor,
    closeEditor: closeEditor,
    undo: doUndo,
    go: go,
    goHome: goHome,
    route: route,
    openSection: function (id) { go('#/s/' + id); },
    sectionTap: sectionTap,
    sectionMove: sectionMove,
    sectionReset: sectionReset,
    sessions: function () { return state.sessions; },
    sections: function () { return SECTIONS; }
  };
})();
