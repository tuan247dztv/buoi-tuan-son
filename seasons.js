// Ngày dương lịch (tháng × 100 + ngày) của mùng 1 Tết và rằm tháng 8, từ năm 2020 đến 2099. Tính bằng lunar-date-vn 1.0.6.
const festivals = [
  [125, 1001],
  [212, 921],
  [201, 910],
  [122, 929],
  [210, 917],
  [129, 1006],
  [217, 925],
  [206, 915],
  [126, 1003],
  [213, 922],
  [202, 912],
  [123, 1001],
  [211, 919],
  [131, 908],
  [219, 926],
  [208, 916],
  [128, 1004],
  [215, 924],
  [204, 913],
  [124, 1002],
  [212, 920],
  [201, 909],
  [122, 928],
  [210, 917],
  [130, 1005],
  [217, 925],
  [206, 915],
  [126, 1004],
  [214, 922],
  [202, 911],
  [123, 930],
  [211, 919],
  [201, 907],
  [218, 926],
  [208, 916],
  [128, 1005],
  [215, 924],
  [204, 913],
  [124, 1002],
  [212, 921],
  [202, 909],
  [121, 928],
  [209, 917],
  [129, 1006],
  [217, 925],
  [205, 914],
  [126, 1003],
  [214, 923],
  [203, 911],
  [123, 929],
  [211, 919],
  [131, 908],
  [219, 926],
  [207, 916],
  [127, 1005],
  [215, 924],
  [205, 912],
  [124, 1001],
  [212, 920],
  [202, 910],
  [122, 927],
  [209, 917],
  [129, 1006],
  [217, 926],
  [206, 914],
  [126, 1003],
  [214, 922],
  [203, 911],
  [124, 929],
  [210, 918],
  [130, 908],
  [218, 927],
  [207, 916],
  [127, 1005],
  [215, 924],
  [205, 913],
  [125, 930],
  [212, 920],
  [201, 909],
  [121, 928],
];
const themes = [
  ['noel', 'Giáng sinh', '01/12 – 27/12', 'tree-pine', '#ffd16f'],
  ['nam', 'Năm mới', '28/12 – 05/01', 'star', '#ffdb89'],
  ['tet', 'Tết Nguyên Đán', 'Trước Tết 14 ngày đến mùng 10', 'flower-2', '#ffc95e'],
  ['hoa', 'Mùa hoa bưởi', '15/02 – 31/03', 'flower-2', '#f7e8ae'],
  ['phunu', 'Ngày Phụ nữ', '01 – 08/03 và 15 – 20/10', 'heart', '#ffc5c8'],
  ['vuon', 'Vườn xanh', 'Các ngày còn lại', 'leaf', '#d2ed87'],
  ['he', 'Hè tươi mát', '01/05 – 31/08', 'sun', '#ffee80'],
  ['thu', 'Trung thu', 'Mùng 1 đến rằm tháng 8 âm lịch', 'moon', '#ffce73'],
  ['mua', 'Mùa thu hoạch', '01/09 – 14/11', 'wheat', '#ffd172'],
  ['qua', 'Mùa quà tặng', '15/11 – 30/11', 'gift', '#ffdc93'],
];
function themeForDate(now = new Date()) {
  const date = new Date(now.getTime() + 7 * 3600000);
  const year = date.getUTCFullYear(),
    month = date.getUTCMonth() + 1,
    day = date.getUTCDate(),
    code = 100 * month + day;
  const [tet, moon] = festivals[year - 2020] || [];
  const delta = (md) =>
    (Date.UTC(year, month - 1, day) - Date.UTC(year, Math.floor(md / 100) - 1, md % 100)) / 86400000;
  if (delta(tet) >= -14 && delta(tet) <= 9) return 'tet';
  if (delta(moon) >= -14 && delta(moon) <= 0) return 'thu';
  if (code >= 1228 || code <= 105) return 'nam';
  if (code >= 1201) return 'noel';
  if (code >= 1115) return 'qua';
  if ((code >= 1015 && code <= 1020) || (code >= 301 && code <= 308)) return 'phunu';
  if (code >= 901) return 'mua';
  if (code >= 501) return 'he';
  if (code >= 215 && code <= 331) return 'hoa';
  return 'vuon';
}
function savedTheme() {
  try {
    return localStorage.getItem('ts_season');
  } catch {
    return null;
  }
}
function currentTheme() {
  const key = savedTheme();
  return themes.find((t) => t[0] === key) || themes.find((t) => t[0] === themeForDate());
}

// Ca đêm tính theo ngày đầu năm mà đêm giao thừa dẫn tới (UTC+7).
function midnightFestival(now = new Date()) {
  const local = new Date(now.getTime() + 7 * 3600000);
  const hour = local.getUTCHours();
  if (hour >= 2 && hour < 20) return '';
  if (hour >= 20) local.setUTCDate(local.getUTCDate() + 1);
  const md = (local.getUTCMonth() + 1) * 100 + local.getUTCDate();
  if (md === 101) return 'nam';
  return festivals[local.getUTCFullYear() - 2020]?.[0] === md ? 'tet' : '';
}

('use strict');

// All illustrations are painted once at high resolution, then reused for each frame.
const effectNames = {
  noel: 'Tuyết và bông tuyết pha lê',
  nam: 'Mưa kim tuyến vàng',
  tet: 'Mai vàng, đào hồng',
  hoa: 'Hoa bưởi trắng',
  phunu: 'Cánh hồng và trái tim',
  vuon: 'Lá non và bướm vàng',
  he: 'Nắng và giọt nước',
  thu: 'Đèn trời và đom đóm',
  mua: 'Lá thu vàng bay',
  qua: 'Ruy băng và ánh nhũ',
};
function seasonArt(type) {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 128;
  const c = sprite.getContext('2d'),
    pi = Math.PI;
  c.translate(64, 64);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  function path(d, color, lw = 0) {
    const p = new Path2D(d);
    if (lw) {
      c.lineWidth = lw;
      c.strokeStyle = color;
      c.stroke(p);
    } else {
      c.fillStyle = color;
      c.fill(p);
    }
  }
  function circle(x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, 2 * pi);
    c.fill();
  }
  function stops(g, colors) {
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
    return g;
  }
  function grad(x1, y1, x2, y2, ...colors) {
    return stops(c.createLinearGradient(x1, y1, x2, y2), colors);
  }
  function glow(...colors) {
    return stops(c.createRadialGradient(0, 0, 0, 0, 0, 63), colors);
  }
  function radial(count, paint) {
    c.save();
    for (let i = 0; i < count; i++) {
      paint(i);
      c.rotate((pi * 2) / count);
    }
    c.restore();
  }
  if (['mai', 'dao', 'citrus'].includes(type)) {
    const white = type === 'citrus',
      yellow = type === 'mai';
    const colors = white
      ? ['#fffef5', '#fffef5', '#d9dfb2']
      : yellow
        ? ['#fff6a3', '#ffda18', '#ff8800']
        : ['#fff0f3', '#ff9db4', '#d9426a'];
    const petal = white
      ? 'M-4 2 C-26 -12 -10 -62 4 -56 C19 -49 21 -11 4 2Z'
      : yellow
        ? 'M0 4 C-24 -5 -34 -46 -10 -54 Q13 -63 24 -41 C31 -25 16 -5 0 4Z'
        : 'M0 4 C-24 -9 -31 -56 -6 -56 L1 -50 Q14 -66 22 -44 C30 -23 10 -5 0 4Z';
    radial(5, () => {
      path(petal, grad(0, -56, 0, 0, ...colors));
      path('M0 -4 Q-5 -20 1 -40 M1 -4 Q6 -19 10 -28', '#ffffff55', 1.6);
    });
    radial(14, (i) => {
      const r = 10 + (i % 3) * 3;
      path('M0 0 L0 -' + r, '#fff5ac', 2);
      circle(0, -r, 2.5, yellow ? '#ae4811' : '#fba920');
    });
    circle(0, 0, 5, '#ffcf41');
  } else if (type === 'rose' || type === 'petal') {
    path(
      'M-46 -26 Q-38 -56 2 -47 Q21 -56 43 -35 Q56 -7 30 24 Q14 43 -10 48 Q-51 12 -46 -26',
      type === 'rose'
        ? grad(-30, -44, 30, 30, '#ffcfdb', '#fc6688', '#c52754')
        : grad(0, -43, 10, 39, '#fffef4', '#f7f2dd', '#e5d496'),
    );
    path('M-46 -25 Q-17 -34 4 -44 Q-39 -61 -46 -25', '#fff7ee99');
  } else if (type === 'heart') {
    path(
      'M0 47 C-81 -7 -40 -70 0 -31 C40 -70 81 -7 0 47',
      grad(-20, -44, 17, 47, '#ffe4e8', '#ff94b6', '#fb5172'),
    );
    path('M-36 -16 Q-34 -28 -23 -29', '#fff7f5aa', 5);
  } else if (type === 'leaf' || type === 'fall') {
    const green = type === 'leaf';
    path(
      'M-49 31 Q-50 -35 51 -34 Q37 46 -49 31',
      green
        ? grad(0, -35, 0, 38, '#e0f69c', '#8ec240', '#34762e')
        : grad(0, -35, 0, 38, '#fff1ac', '#ffb52e', '#b9500d'),
    );
    path(
      'M-57 38 Q-7 -3 46 -31 M-32 19 Q-25 9 -24 -5 M-15 8 L0 -19 M0 -2 L13 -23 M-22 13 L4 17 M-2 0 L24 3 M17 -12 L36 -13',
      '#fff2afbd',
      2,
    );
  } else if (type === 'butterfly') {
    for (let side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      path(
        'M1 14 C5 -19 51 -58 56 -38 Q58 -7 30 3 C50 11 32 42 13 27 Z',
        grad(0, 0, 54, -30, '#f3982c', '#fff6a6', '#f6b231'),
      );
      path('M0 3 Q3 -17 13 -26 M4 11 L36 -20', '#fff4b8', 2);
      c.restore();
    }
    path('M0 -9 L0 22', '#6d5027', 5);
  } else if (type === 'lantern') {
    circle(0, 0, 63, glow('#ffb02ebb', '#fd862641', '#ffb12f00'));
    path('M-29 -40 Q0 -51 29 -40 L19 23 Q0 33 -19 23Z', grad(0, -41, 0, 25, '#da3a1b', '#ff9a20', '#fff79e'));
    path('M-29 -40 Q0 -33 29 -40 M-19 24 Q0 18 19 24 M-13 -41 L-9 23 M13 -41 L9 23', '#ffde7e', 1.8);
    path('M-20 24 Q0 32 20 24 M0 29 L0 46', '#e43622', 4);
    circle(0, 32, 3, '#ffec91');
  } else if (type === 'ice') {
    radial(6, () => path('M0 0 L0 -54 M-13 -43 L0 -32 L13 -43 M-8 -26 L0 -18 L8 -26', '#e8fdff', 4));
  } else if (type === 'snow') {
    circle(0, 0, 62, glow('#ffffff', '#faffffff', '#d9f7ff48', '#d9f7ff00'));
  } else if (type === 'drop') {
    circle(0, 0, 48, grad(16, -40, -24, 43, '#f3ffff80', '#99daff28', '#b8f7ffb0'));
    path('M-46 12 A47 47 0 0 1 45 -12 M45 19 Q21 57 -21 42', '#ebffffaa', 3);
    path('M-30 -15 Q-24 -29 -9 -33', '#fff', 8);
    circle(20, 24, 6, '#e3fffd');
  } else if (type === 'ribbon' || type === 'silk') {
    const red = type === 'silk';
    const light = red ? '#ffc6ae' : '#fffecf',
      mid = red ? '#eb4a35' : '#ffc448',
      dark = red ? '#911921' : '#ae5b06';
    path('M16 -41 C48 -19 -34 -19 -18 11 M21 11 Q33 21 0 43', dark, 14);
    path(
      'M-18 -50 C-26 -30 26 -27 21 -13 M-19 0 C-23 17 29 11 21 27 M-8 35 L13 52',
      grad(-19, 0, 24, 0, mid, light, mid, dark),
      15,
    );
  } else if (type === 'foil') {
    path(
      'M-44 -19 Q-10 -30 43 -15 L37 18 Q-16 6 -43 22 Z',
      grad(-46, 0, 46, 0, '#ffa226', '#fffad0', '#f4ac17'),
    );
  } else {
    circle(0, 0, 62, glow('#fffef1', '#ffdb7099', '#ffe77d38', '#ffba1c00'));
    circle(0, 0, 10, '#fffdda');
  }
  return sprite;
}

function createSeasonEffects(canvas) {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return { use() {}, pause() {}, resume() {} };
  const hero = canvas.parentElement,
    intro = hero.querySelector('.intro'),
    slider = hero.querySelector('.slider');
  const art = new Map(),
    tau = 2 * Math.PI;
  const profiles = {
    noel: [82, ['ice', 'snow', 'snow', 'snow', 'snow', 'snow', 'snow']],
    nam: [50, ['foil', 'light', 'foil', 'light', 'light']],
    tet: [35, ['mai', 'dao', 'light', 'mai', 'dao', 'light']],
    hoa: [32, ['citrus', 'petal', 'light', 'petal']],
    phunu: [31, ['heart', 'rose', 'rose', 'light']],
    vuon: [23, ['butterfly', 'leaf', 'leaf', 'light', 'leaf', 'light', 'leaf']],
    he: [36, ['drop', 'light', 'drop']],
    thu: [39, ['lantern', 'light', 'light', 'light', 'light', 'light']],
    mua: [30, ['fall', 'fall', 'light']],
    qua: [34, ['ribbon', 'silk', 'light', 'light', 'foil']],
  };
  const size = {
    snow: 9,
    ice: 21,
    light: 16,
    foil: 12,
    mai: 31,
    dao: 30,
    rose: 22,
    petal: 16,
    citrus: 30,
    heart: 20,
    leaf: 29,
    fall: 33,
    butterfly: 28,
    ribbon: 33,
    silk: 31,
    drop: 16,
    lantern: 56,
  };
  const mod = (n) => n - Math.floor(n);
  let w = 0,
    h = 0,
    scale = 1,
    small = false,
    theme = '',
    fireworks = false,
    enabled = false,
    visible = true,
    frame = 0;
  let particles = [],
    time = 0,
    previous = null,
    clearance = [],
    bottomOfText = 0;
  function sprite(type) {
    if (!art.has(type)) art.set(type, seasonArt(type));
    return art.get(type);
  }
  function place() {
    if (!theme) return;
    const [density, types] = profiles[theme];
    const count = Math.max(
      types.length * 2,
      Math.round(density * Math.min(1.3, w / 1200) * (small ? 1.45 : 1)),
    );
    particles = Array.from({ length: count }, (_, i) => {
      const type = types[i % types.length],
        depth = 0.53 + Math.random() * 0.56;
      const pace = {
        noel: 44,
        nam: 65,
        tet: 42,
        hoa: 30,
        phunu: 37,
        he: 39,
        vuon: 31,
        thu: 22,
        mua: 39,
        qua: 49,
      }[theme];
      return {
        type,
        image: sprite(type),
        x: mod(i * 0.618 + 0.04 + Math.random() * 0.08),
        y: (i + Math.random()) / count,
        depth,
        speed: pace * depth,
        phase: Math.random() * tau,
        radius: size[type] * depth * (small ? 0.82 : 1),
      };
    });
  }
  function resize() {
    const box = hero.getBoundingClientRect();
    w = Math.round(box.width);
    h = Math.round(box.height);
    small = w <= 780;
    scale = Math.min(1.6, devicePixelRatio || 1, Math.sqrt(2200000 / (w * h || 1)));
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    clearance = [intro, slider].map((el) => {
      const r = el.getBoundingClientRect();
      return [r.left - box.left, r.top - box.top, r.right - box.left, r.bottom - box.top];
    });
    bottomOfText = clearance[0][3];
    place();
  }
  function fade(x, y, padding) {
    let alpha = 1;
    for (const [l, t, r, b] of clearance) {
      const dist = Math.max(l - x, x - r, t - y, y - b);
      alpha *= Math.min(1, Math.max(0, (dist - padding + 5) / 22));
    }
    return alpha;
  }
  function drawParticle(p, t) {
    const { type, image, speed, phase, radius, depth } = p;
    const rise = ['thu', 'he'].includes(theme) || type === 'light';
    const wave = Math.sin(phase + t * 0.75),
      roll = Math.cos(phase + t * 0.92);
    const v = mod(p.y + ((rise ? -1 : 1) * speed * t) / (h + 100));
    let x = p.x * w + wave * 24,
      y = v * (h + 100) - 50;
    let rot = phase + t * 0.48,
      flip = 0.84 + 0.16 * roll,
      alpha = 0.84 * depth;
    if (theme === 'mua' || theme === 'vuon') {
      x = mod(p.x + (t * speed * 1.6) / (w + 110)) * (w + 110) - 55;
      y += wave * 29;
      rot = roll * 0.7 + 0.28;
    }
    if (type === 'lantern') {
      rot = wave * 0.13;
      flip = 1;
      alpha = 0.95;
    }
    if (type === 'light') {
      rot = 0;
      alpha = (0.6 + 0.38 * Math.sin(phase + t * 2)) * depth;
      if (theme === 'thu') y += Math.sin(phase + t * 1.4) * 13;
    }
    if (type === 'snow' || type === 'ice') {
      alpha = 0.8 * depth;
      flip = 1;
    }
    if (type === 'heart') {
      rot = wave * 0.46;
    }
    if (type === 'foil' || type === 'ribbon' || type === 'silk') {
      flip = Math.sin(t * 2.8 + phase);
      rot = roll * 0.78;
    }
    if (type === 'rose' || type === 'petal' || type === 'fall') flip = Math.cos(t * 1.7 + phase);
    if (type === 'butterfly') {
      flip = 0.24 + 0.76 * Math.abs(Math.sin(t * 8 + phase));
      rot = 1.1 + roll * 0.25;
      y += 16 * Math.sin(phase + t * 2.4);
    }
    if (type === 'drop') {
      flip = 1;
      rot = 0;
      alpha *= Math.sin(v * Math.PI);
    }
    alpha *= fade(x, y, radius * 0.39);
    if (alpha < 0.03 || Math.abs(flip) < 0.03) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(flip, 1);
    ctx.drawImage(image, -radius / 2, -radius / 2, radius, radius);
    ctx.restore();
  }
  function sun(t) {
    ctx.save();
    ctx.translate(w * 0.88, small ? bottomOfText : 0);
    ctx.rotate(0.055 * Math.sin(t * 0.43));
    const rays = ctx.createLinearGradient(0, 0, -w * 0.3, h * 0.5);
    rays.addColorStop(0, '#ffefb533');
    rays.addColorStop(1, '#fff9c000');
    ctx.fillStyle = rays;
    for (const f of [0.23, 0.36, 0.52, 0.92, 1.06]) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-w * 0.32 * f, h * 0.69);
      ctx.lineTo(-w * 0.32 * (f + 0.11), h * 0.69);
      ctx.fill();
    }
    ctx.restore();
  }
  // One rocket every 2.4 s. Fragments start fast, slow down, then fall under gravity.
  const sparks = Array.from({ length: 76 }, (_, i) => {
    const angle = i * 2.39996,
      velocity = 0.46 + Math.random() * 0.54;
    return { x: Math.cos(angle) * velocity, y: Math.sin(angle) * velocity, life: 1.3 + Math.random() * 0.77 };
  });
  const families = [
    ['#ffcb57', '#fff7c5'],
    ['#ff837d', '#fff1d9'],
    ['#87f6e3', '#ecfff7'],
    ['#f9b55e', '#ffe56d'],
  ];
  function burst(t, n) {
    const colors = families[n % 4];
    const space = small ? h - bottomOfText : h;
    const radius = Math.min(w * 0.127, space * 0.28, 171) * (small ? 1.35 : 1);
    const x = w * (small ? [0.28, 0.7, 0.46, 0.77][n % 4] : [0.555, 0.82, 0.68, 0.91][n % 4]);
    const y = (small ? bottomOfText : 0) + space * [0.32, 0.39, 0.22, 0.3][n % 4];
    if (t < 0) {
      const u = -t / 0.74;
      const top = y + u * u * space * 0.67;
      const tail = ctx.createLinearGradient(0, top, 0, top + 62);
      tail.addColorStop(0, '#fff2bd');
      tail.addColorStop(1, '#ffa82700');
      ctx.fillStyle = tail;
      ctx.fillRect(x, top, 1.7, 62);
      ctx.drawImage(sprite('light'), x - 11, top - 11, 22, 22);
      return;
    }
    const travel = (s) => radius * (1 - Math.exp(-2.28 * s));
    const gravity = (s) => radius * 0.17 * s * s;
    const front = travel(t),
      down = gravity(t),
      backTime = Math.max(0, t - 0.118),
      back = travel(backTime);
    ctx.save();
    ctx.lineCap = 'round';
    const flash = radius * (0.28 + Math.min(0.3, t));
    ctx.globalAlpha = Math.max(0, 1 - t * 2);
    ctx.drawImage(sprite('light'), x - flash, y - flash, flash * 2, flash * 2);
    for (let j = 0; j < sparks.length; j++) {
      const s = sparks[j];
      if (t >= s.life) continue;
      const px = x + front * s.x,
        py = y + front * s.y + down;
      const a = fade(px, py, 11) * Math.min(1, (s.life - t) * 1.33);
      if (a < 0.01) continue;
      ctx.strokeStyle = colors[j % 2];
      ctx.fillStyle = colors[(j + 1) % 2];
      ctx.globalAlpha = a * 0.7;
      ctx.lineWidth = small ? 1.2 : 1.7;
      ctx.beginPath();
      ctx.moveTo(x + back * s.x, y + back * s.y + gravity(backTime));
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.globalAlpha = a;
      ctx.fillRect(px - 1, py - 1, 2.2, 2.2);
      if (j % 3 === 0) ctx.drawImage(sprite('light'), px - 6, py - 6, 12, 12);
    }
    ctx.restore();
  }
  function draw() {
    ctx.clearRect(0, 0, w, h);
    if (theme === 'he') sun(time);
    for (const p of particles) drawParticle(p, time);
    if (fireworks) {
      const elapsed = time + 1.09;
      const n = Math.floor(elapsed / 2.4),
        age = elapsed - n * 2.4 - 0.74;
      if (age < 0) burst(age + 2.4, n - 1);
      burst(age, n);
    }
  }
  function step(now) {
    frame = requestAnimationFrame(step);
    if (previous !== null && now - previous < 32) return;
    if (previous !== null) time += Math.min(80, now - previous) / 1000;
    previous = now;
    draw();
  }
  function sync() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previous = null;
    if (enabled && visible && !document.hidden && theme) {
      draw();
      frame = requestAnimationFrame(step);
    } else ctx.clearRect(0, 0, w, h);
  }
  function use(key, withFireworks, active) {
    if (theme !== key || withFireworks !== fireworks) {
      theme = key;
      fireworks = withFireworks;
      time = 0;
      place();
    }
    canvas.dataset.season = key;
    canvas.dataset.fireworks = String(withFireworks && active);
    enabled = active;
    sync();
  }
  resize();
  if ('ResizeObserver' in window) {
    const watcher = new ResizeObserver(resize);
    watcher.observe(hero);
    watcher.observe(intro);
  } else window.addEventListener('resize', resize);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(hero);
  }
  document.addEventListener('visibilitychange', sync);
  return { use };
}
