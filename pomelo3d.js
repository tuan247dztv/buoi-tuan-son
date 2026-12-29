'use strict';
// A small self-contained textured mesh renderer. No WebGL or network request needed.
window.initPomelo = function initPomelo(usePhoto) {
  const lowPower =
    matchMedia('(max-width:780px)').matches ||
    navigator.hardwareConcurrency <= 4 ||
    navigator.deviceMemory <= 4;
  const Pomelo3D = (() => {
    const TAU = Math.PI * 2,
      { sin, cos, abs, sqrt, max, min } = Math;
    const clamp = (x, l, h) => max(l, min(x, h));
    let seed = 529313;
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const materials = new Map();
    function texture(type) {
      if (materials.has(type)) return materials.get(type);
      const c = document.createElement('canvas');
      const fullW = type === 'peel' ? 1024 : type === 'pink' ? 768 : 256,
        fullH = type === 'peel' ? 512 : fullW;
      const w = fullW,
        h = fullH;
      c.width = w;
      c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true });
      function fill(d, color) {
        g.fillStyle = color;
        g.fill(new Path2D(d));
      }
      function line(d, color, weight = 1) {
        g.strokeStyle = color;
        g.lineWidth = weight;
        g.stroke(new Path2D(d));
      }
      function oval(x, y, rx, ry, angle, color) {
        g.beginPath();
        g.ellipse(x, y, rx, ry, angle, 0, TAU);
        g.fillStyle = color;
        g.fill();
      }
      if (type === 'peel') {
        const wash = g.createLinearGradient(0, 0, 0, h);
        ['#769119', '#9ab817', '#b2c819', '#9db720', '#a7af1b'].forEach((s, i) =>
          wash.addColorStop(i / 4, s),
        );
        g.fillStyle = wash;
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 950; i++) {
          const x = random() * w,
            y = random() * h,
            r = 3 + random() * 32;
          oval(x, y, r, r, 0, i % 3 ? '#407e110b' : '#ffda1620');
        }
        for (let i = 0; i < (lowPower ? 13500 : 35000); i++) {
          const x = random() * w,
            y = random() * h,
            r = 0.55 + random() * 1.45;
          oval(x, y, r, r, 0, '#4c560d49');
          oval(x - 0.35, y + 0.82, r * 0.69, r * 0.56, 0, '#faff9c93');
        }
      } else if (type === 'pink') {
        // Membranes curve outwards from the pith. Each juice sac has its own highlight.
        g.translate(w / 2, h / 2);
        const base = g.createRadialGradient(0, 0, 18, 0, 0, w / 2);
        [
          [0, '#fff8eb'],
          [0.69, '#ffcfbc'],
          [0.83, '#ffe3cd'],
          [0.955, '#fff9e0'],
          [0.982, '#e0e8a9'],
          [0.986, '#9bac32'],
          [1, '#809e16'],
        ].forEach(([t, col]) => base.addColorStop(t, col));
        g.fillStyle = base;
        g.fillRect(-w / 2, -h / 2, w, h);
        for (let i = 0; i < 10500; i++) {
          const a = random() * TAU,
            r = (random() * w) / 2;
          oval(
            cos(a) * r,
            sin(a) * r,
            1 + random() * 2,
            random() * 1.8,
            a,
            i % 2 ? '#fffded66' : '#d5987938',
          );
        }
        const count = 14,
          step = TAU / count;
        for (let j = 0; j < count; j++) {
          g.save();
          g.rotate(step * j + 0.07);
          const R = 301 + random() * 17,
            edge = R * sin(step / 2) - 4,
            x = R * cos(step / 2),
            core = 22 + random() * 14;
          const d =
            'M' +
            core +
            ' 0 Q' +
            (core + 5) +
            ' -9 ' +
            (x - 26) +
            ' ' +
            (-edge + 6) +
            ' Q' +
            x +
            ' ' +
            (-edge - 1) +
            ' ' +
            (x + 4) +
            ' ' +
            (-edge + 20) +
            ' Q' +
            (R + 12) +
            ' 0 ' +
            (x + 4) +
            ' ' +
            (edge - 16) +
            ' Q' +
            x +
            ' ' +
            (edge + 2) +
            ' ' +
            (x - 22) +
            ' ' +
            (edge - 5) +
            ' Q' +
            (core + 3) +
            ' 8 ' +
            core +
            ' 0';
          fill(d, '#e5544c');
          line(d, '#fff3d9', 4);
          g.clip(new Path2D(d));
          for (let k = 0; k < (lowPower ? 380 : 800); k++) {
            const r = core + sqrt(random()) * (R + 8 - core);
            const y = (random() - 0.5) * r * 0.47,
              dy = y / max(1, r);
            const l = 6 + random() * 17,
              b = 1.9 + random() * 4;
            const col = ['#d83a31', '#f35e4e', '#ff7b65', '#ff9791', '#e74742', '#fe7164'][
              Math.floor(random() * 6)
            ];
            const a = dy + (random() - 0.5) * 0.28;
            oval(r, y, l, b, a, col);
            oval(r, y + b * 0.61, l * 0.8, b * 0.26, a, '#a81e2d47');
            oval(r - 2, y - b * 0.54, l * 0.7, b * 0.18, a, '#ffded294');
            if (random() > 0.5) oval(r - 4, y - b * 0.37, l * 0.25, b * 0.25, a, '#fff8dfcf');
          }
          g.restore();
        }
        for (let i = 0; i < 22; i++) {
          const a = random() * TAU;
          oval(cos(a) * 11, sin(a) * 11, 12 + random() * 15, 2.5, a, '#fff3d2ad');
        }
      } else if (type === 'pulp') {
        g.fillStyle = '#f37660';
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 2500; i++) {
          const x = random() * w,
            y = random() * h,
            l = 5 + random() * 11,
            b = 1.4 + random() * 3.2;
          const a = (y / h - 0.5) * 0.84 + random() * 0.3;
          oval(x, y, l, b, a, ['#fb7766', '#e4584e', '#ffc4a0', '#ff9885', '#fe8374'][i % 5]);
          oval(x + 1, y - b * 0.5, l * 0.6, b * 0.17, a, '#fff6e49a');
          oval(x - 1, y + b * 0.53, l * 0.8, b * 0.25, a, '#a1342d56');
        }
      } else if (type === 'leaf') {
        const wash = g.createLinearGradient(0, 0, 0, h);
        ['#578416', '#285c0a', '#569619', '#356410', '#164408', '#438419'].forEach((s, i) =>
          wash.addColorStop(i / 5, s),
        );
        g.fillStyle = wash;
        g.fillRect(0, 0, w, h);
        for (let i = -5; i < 19; i++) {
          const x = i * 16;
          for (const dir of [-1, 1]) {
            line('M' + x + ' 128 q42 ' + dir * 18 + ' 69 ' + dir * 134, '#c9e65f60', 1.6);
            line('M' + (x + 4) + ' 128 q34 ' + dir * 40 + ' 42 ' + dir * 100, '#d7fc7a39', 0.8);
          }
        }
        fill('M0 121 L256 128 L0 134Z', '#c1cf58');
      } else {
        g.fillStyle = '#796033';
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 140; i++)
          ((g.fillStyle = i % 2 ? '#dbbb754a' : '#3c280e60'),
            g.fillRect(random() * w, 0, 1 + random() * 4, h));
      }
      // Draw textures at their own coordinates, then keep a smaller sampling buffer.
      const k = lowPower ? 0.5 : 1,
        texW = w * k,
        texH = h * k;
      let surface = g;
      if (lowPower) {
        const small = document.createElement('canvas');
        small.width = texW;
        small.height = texH;
        surface = small.getContext('2d', { willReadFrequently: true });
        surface.drawImage(c, 0, 0, texW, texH);
      }
      const rgb = surface.getImageData(0, 0, texW, texH).data;
      for (let i = 0; i < rgb.length; i += 4) {
        const k = (random() - 0.5) * (type === 'peel' ? 28 : 13);
        rgb[i] += k;
        rgb[i + 1] += k;
        rgb[i + 2] += k;
      }
      const result = { rgb, w: texW, h: texH };
      materials.set(type, result);
      return result;
    }
    const models = new Map();
    function makeModel(cut) {
      const key = cut;
      if (models.has(key)) return models.get(key);
      const meshes = [];
      function mesh(cols, rows, type, point) {
        const vertices = [],
          edges = [];
        for (let j = 0; j <= rows; j++)
          for (let i = 0; i <= cols; i++) {
            const idx = vertices.length;
            const u = i / cols,
              v = j / rows;
            const [x, y, z, nx, ny, nz, s = u, t = v, ao = 1] = point(u, v);
            vertices.push({ x, y, z, nx, ny, nz, s, t, ao, X: 0, Y: 0, Z: 0, light: 0, shine: 0 });
            if (i && j) edges.push(idx - cols - 2, idx - cols - 1, idx, idx - cols - 2, idx, idx - 1);
          }
        meshes.push({ type, vertices, edges, tex: texture(type) });
      }
      const cutAngle = 1.47,
        seg = lowPower ? 36 : 56,
        bands = lowPower ? 24 : 36;
      function radius(y) {
        return (1.012 - 0.094 * y - 0.03 * y * y) * sqrt(max(0, 1 - y * y));
      }
      if (cut === 2) {
        // Twelve individually curved segments with two exposed faces and a rounded outer membrane.
        for (let i = 0; i < 12; i++) {
          const a = (i * TAU) / 12,
            gap = 0.22,
            spread = 0.36;
          const first = meshes.length;
          function wedge(b, y, r, s, t, n, ny) {
            const h = spread + r * cos(b),
              d = r * sin(b);
            return [
              h * sin(a) + d * cos(a),
              y,
              h * cos(a) - d * sin(a),
              sin(a + n),
              ny,
              cos(a + n),
              s,
              t,
              0.79 + 0.21 * r,
            ];
          }
          for (const sign of [-1, 1]) {
            mesh(8, 22, 'pulp', (u, v) => {
              const y = sin((v - 0.5) * Math.PI),
                r = radius(y) * u;
              return wedge(sign * gap, y, r, u, v, sign * (gap + Math.PI / 2), 0);
            });
          }
          mesh(9, 22, 'pulp', (u, v) => {
            const y = sin((v - 0.5) * Math.PI),
              r = radius(y),
              b = (u * 2 - 1) * gap;
            return wedge(b, y, r, u, v, b, 1.1 * y);
          });
          for (let j = first; j < meshes.length; j++) meshes[j].angle = a;
        }
        models.set(key, meshes);
        return meshes;
      }
      const offset = cut ? cutAngle : 0;
      mesh(seg, bands, 'peel', (u, v) => {
        const a = offset + u * (TAU - offset * 2),
          b = (v - 0.5) * Math.PI,
          y = sin(b),
          r = radius(y);
        const x = r * sin(a),
          z = r * cos(a),
          ao = 1 - 0.21 * Math.pow(max(0, y), 9) * (0.6 - 0.4 * sin(a));
        return [x, y, z, cos(b) * sin(a), y + 0.098 * cos(b) ** 2, cos(b) * cos(a), a / TAU, 1 - v, ao];
      });
      if (cut)
        mesh(12, bands, 'pink', (u, v) => {
          const b = (v - 0.5) * Math.PI,
            y = sin(b),
            r = radius(y);
          return [
            (u * 2 - 1) * r * sin(cutAngle),
            y,
            r * cos(cutAngle),
            0.22 * (2 * u - 1) * cos(b),
            0.27 * y,
            1,
            0.5 + (u - 0.5) * cos(b),
            0.5 - y * 0.5,
            1 - 0.09 * (y * y + (2 * u - 1) ** 2 * cos(b) ** 2),
          ];
        });
      // Tapered citrus stem and two curved, folded leaf blades.
      mesh(12, 5, 'stem', (u, v) => {
        const a = u * TAU,
          r = 0.049 - 0.017 * v;
        return [sin(a) * r + 0.108 * v * v, 0.952 + 0.363 * v, cos(a) * r - 0.012 * v, sin(a), 0.16, cos(a)];
      });
      for (const [sign, length, width, depth] of [
        [-1, 1.08, 0.235, 0.48],
        [1, 0.86, 0.182, -0.28],
      ]) {
        const blade = (u, v) => {
          const q = 2 * v - 1,
            belly = sin(u * Math.PI) ** 0.86;
          return [
            0.056 + sign * length * u,
            1.179 +
              0.084 * sin(u * Math.PI) -
              (sign < 0 ? 0.55 : 0.22) * u * u +
              belly * width * (0.94 * q + 0.19 * abs(q)),
            depth * u + belly * width * (0.73 * q - 0.39 * abs(q)),
          ];
        };
        mesh(24, 8, 'leaf', (u, v) => {
          const p = blade(u, v),
            a = blade(min(1, u + 0.002), v),
            b = blade(u, min(1, v + 0.002));
          const ax = a[0] - p[0],
            ay = a[1] - p[1],
            az = a[2] - p[2],
            by = b[1] - p[1],
            bz = b[2] - p[2];
          const len = Math.hypot(ay * bz - az * by, ax * bz, ax * by);
          const k = sign / (len || 1);
          return [...p, (ay * bz - az * by) * k, -ax * bz * k, len ? ax * by * k : 1, u, v, 0.82 + 0.18 * u];
        });
      }
      models.set(key, meshes);
      return meshes;
    }
    // Orthographic projection with a depth buffer and interpolated surface lighting.
    function renderer(canvas) {
      const ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) return () => {};
      const width = canvas.width,
        height = canvas.height;
      const image = ctx.createImageData(width, height),
        pixels = image.data,
        depth = new Float32Array(width * height);
      function triangle(a, b, c, tex) {
        const dx1 = b.X - a.X,
          dx2 = c.X - a.X,
          dy1 = b.Y - a.Y,
          dy2 = c.Y - a.Y;
        const det = dx1 * dy2 - dx2 * dy1;
        if (abs(det) < 0.00001) return;
        const left = max(0, Math.ceil(min(a.X, b.X, c.X))),
          right = min(width - 1, Math.floor(max(a.X, b.X, c.X)));
        const top = max(0, Math.ceil(min(a.Y, b.Y, c.Y))),
          bottom = min(height - 1, Math.floor(max(a.Y, b.Y, c.Y)));
        const { rgb, w, h } = tex;
        for (let y = top; y <= bottom; y++) {
          let p = (dy2 * (left - a.X) - dx2 * (y - a.Y)) / det,
            q = (dx1 * (y - a.Y) - dy1 * (left - a.X)) / det;
          for (let x = left; x <= right; x++, p += dy2 / det, q -= dy1 / det) {
            const k = 1 - p - q;
            if (p < -0.000001 || q < -0.000001 || k < -0.000001) continue;
            const d = y * width + x,
              z = a.Z * k + b.Z * p + c.Z * q;
            if (z <= depth[d]) continue;
            depth[d] = z;
            const u = (a.s * k + b.s * p + c.s * q) * (w - 1),
              v = (a.t * k + b.t * p + c.t * q) * (h - 1);
            const i = 4 * (Math.round(v) * w + Math.round(u)),
              j = d * 4;
            const l = a.light * k + b.light * p + c.light * q,
              f = a.shine * k + b.shine * p + c.shine * q;
            pixels[j] = rgb[i] * l + f;
            pixels[j + 1] = rgb[i + 1] * l + f * 0.98;
            pixels[j + 2] = rgb[i + 2] * l + f * 0.84 + 6;
            pixels[j + 3] = 255;
          }
        }
      }
      return function draw(yaw, pitch, roll, cut, time) {
        const cr = cos(roll),
          sr = sin(roll),
          scale = height * (cut === 2 ? 0.222 : 0.341);
        pixels.fill(0);
        depth.fill(-5);
        const sy = sin(yaw),
          cy = cos(yaw),
          sx = sin(pitch),
          cx = cos(pitch);
        for (const { type, vertices, edges, tex, angle } of makeModel(cut)) {
          const extra = cut === 2 ? 0.07 + 0.07 * sin(time * 1.3) + 0.12 * cos(3 * angle) : 0;
          const ox = extra ? extra * sin(angle) : 0,
            oz = extra ? extra * cos(angle) : 0;
          const oy = cut === 2 ? 0.08 * sin(2 * angle + time * 1.3) : 0;
          const interior = type === 'pink' || type === 'pulp',
            leaf = type === 'leaf';
          for (const v of vertices) {
            const z = (v.z + oz) * cy - (v.x + ox) * sy;
            const x = (v.x + ox) * cy + (v.z + oz) * sy,
              y = (v.y + oy) * cx - z * sx;
            v.X = width * 0.5 + scale * (x * cr - y * sr);
            v.Y = height * (cut === 2 ? 0.5 : 0.5 + 0.054 * cx) - scale * (y * cr + x * sr);
            v.Z = (v.y + oy) * sx + z * cx;
            const n = v.nz * cy - v.nx * sy;
            let nx = v.nx * cy + v.nz * sy,
              ny = v.ny * cx - n * sx,
              nz = v.ny * sx + n * cx;
            if (leaf && nz < 0) {
              nx = -nx;
              ny = -ny;
              nz = -nz;
            }
            const d = -0.51 * nx + 0.65 * ny + 0.558 * nz;
            const rim = max(0, 0.74 * nx + 0.58 * ny - 0.32 * nz);
            const light =
              0.345 +
              0.755 * max(0, (d + 0.22) / 1.22) +
              0.14 * max(0, nz) +
              0.13 * max(0, -ny) +
              0.54 * rim ** 2;
            v.light = leaf
              ? 0.77 + 0.73 * max(0, nz)
              : interior
                ? (cut === 2 ? 0.74 + 0.52 * max(0, d) : 0.97 + 0.09 * d) * v.ao
                : light * v.ao;
            const h = max(0, -0.291 * nx + 0.368 * ny + 0.882 * nz);
            v.shine = interior ? 4 : Math.pow(min(1, h), leaf ? 28 : 42) * (leaf ? 76 : 65) + 75 * rim ** 4;
          }
          for (let i = 0; i < edges.length; i += 3)
            triangle(vertices[edges[i]], vertices[edges[i + 1]], vertices[edges[i + 2]], tex);
        }
        ctx.putImageData(image, 0, 0);
      };
    }
    // Render the two halves of each inclined orbit on opposite sides of the fruit.
    function scene(canvas) {
      const g = canvas.getContext('2d'),
        w = canvas.width,
        h = canvas.height;
      const surface = document.createElement('canvas');
      surface.width = surface.height = h;
      const drawFruit = renderer(surface);
      function glint(x, y, r) {
        g.save();
        g.translate(x, y);
        const glow = g.createRadialGradient(0, 0, 0, 0, 0, r * 2.3);
        glow.addColorStop(0, '#fff7b5');
        glow.addColorStop(0.2, '#ffc34593');
        glow.addColorStop(1, '#ffbd2400');
        g.fillStyle = glow;
        g.fillRect(-3 * r, -3 * r, 6 * r, 6 * r);
        g.fillStyle = '#ffffdb';
        g.beginPath();
        g.moveTo(-r, 0);
        g.quadraticCurveTo(0, 0, 0, -r * 1.35);
        g.quadraticCurveTo(0, 0, r, 0);
        g.quadraticCurveTo(0, 0, 0, r * 1.35);
        g.quadraticCurveTo(0, 0, -r, 0);
        g.fill();
        g.restore();
      }
      function pearl(x, y, r) {
        const light = g.createRadialGradient(x - 0.33 * r, y - 0.43 * r, 0, x, y, r);
        ['#fffef1', '#ffe473', '#f9aa15', '#c26704', '#f6b44c'].forEach((c, i) =>
          light.addColorStop(i / 4, c),
        );
        g.fillStyle = light;
        g.beginPath();
        g.arc(x, y, r, 0, TAU);
        g.fill();
      }
      function blossom(x, y, r, t) {
        g.save();
        g.translate(x, y);
        g.rotate(t);
        g.scale(r, r * 0.9);
        for (let j = 0; j < 5; j++) {
          g.rotate(TAU / 5);
          const petal = g.createLinearGradient(-0.35, 0, 0.36, -0.32);
          ['#deb875', '#ffffdc', '#fff', '#ece7ba'].forEach((c, i) => petal.addColorStop(i / 3, c));
          g.fillStyle = petal;
          g.beginPath();
          g.moveTo(0, 0);
          g.bezierCurveTo(-0.92, -0.9, 0.44, -1.55, 0.29, -0.63);
          g.quadraticCurveTo(0.21, -0.19, 0, 0);
          g.fill();
        }
        pearl(0, 0, 0.22);
        for (let i = 0; i < 11; i++) pearl(0.25 * cos((i * TAU) / 11), 0.25 * sin((i * TAU) / 11), 0.066);
        g.restore();
      }
      function leaf(x, y, r, t) {
        g.save();
        g.translate(x, y);
        g.rotate(t);
        g.scale(r, r);
        const color = g.createLinearGradient(0, -0.5, 0, 0.5);
        ['#cdf66a', '#57a122', '#375f0d', '#86c42d', '#b9e75e'].forEach((c, i) =>
          color.addColorStop(i / 4, c),
        );
        g.fillStyle = color;
        g.beginPath();
        g.moveTo(-1, 0);
        g.quadraticCurveTo(-0.22, -0.98, 1, -0.06);
        g.quadraticCurveTo(0.04, 0.97, -1, 0);
        g.fill();
        g.strokeStyle = '#e6fc8c';
        g.lineWidth = 0.04;
        g.beginPath();
        g.moveTo(-1.1, 0.06);
        g.quadraticCurveTo(-0.4, -0.16, 0.9, -0.06);
        g.stroke();
        g.restore();
      }
      return function draw(yaw, pitch, roll, cut, time, turn, tip) {
        drawFruit(yaw, pitch, roll, cut, time);
        g.clearRect(0, 0, w, h);
        g.save();
        g.translate(w / 2, h * 0.52);
        function orbit(i, front) {
          const clock = time * (i ? -0.53 : 0.69) + turn;
          const tilt = (i ? -0.47 : 0.47) + 0.23 * sin(clock) + 0.53 * sin(tip);
          const depth = (i ? 0.52 : 0.47) * cos(clock * 0.98 + tip + (i ? 0.96 : 0)) + 0.15 * sin(tip);
          const R = h * (i ? 0.502 : 0.559);
          const grad = g.createLinearGradient(-R, 0, R, 0);
          const colors = i
            ? ['#ceef84', '#ffffbe', '#bede59', '#eefe87']
            : ['#f8b640', '#fff6b1', '#ffcc57', '#ffea95'];
          colors.forEach((c, k) => grad.addColorStop(k / 3, c));
          g.save();
          g.rotate(tilt);
          const start = front ? 0 : Math.PI;
          g.beginPath();
          for (let j = 0; j <= 88; j++) {
            const a = start + (j * Math.PI) / 88;
            g.lineTo(R * cos(a), R * depth * sin(a));
          }
          g.lineWidth = h * 0.008;
          g.globalAlpha = front ? 0.12 : 0.095;
          g.strokeStyle = grad;
          g.stroke();
          g.lineWidth = h * (i ? 0.0026 : 0.0038);
          g.globalAlpha = front ? 0.88 : 0.6;
          g.stroke();
          g.globalAlpha = 1;
          for (const [type, offset, size] of i
            ? [
                [leaf, 0.17, 0.058],
                [glint, 1.9, 0.022],
                [blossom, 3.33, 0.041],
                [pearl, 4.51, 0.013],
              ]
            : [
                [blossom, 0.01, 0.049],
                [pearl, 2.8, 0.023],
                [glint, 4, 0.027],
                [pearl, 4.25, 0.009],
              ]) {
            const a = offset + clock,
              z = sin(a);
            if (z >= 0 !== front) continue;
            type(R * cos(a), R * depth * z, size * h * (1 + 0.21 * z), a + time * 0.5);
          }
          g.restore();
        }
        orbit(0, false);
        orbit(1, false);
        g.drawImage(surface, -h / 2, -h * 0.52);
        orbit(1, true);
        orbit(0, true);
        g.restore();
      };
    }
    return { scene };
  })();

  (() => {
    const hero = $('.hero'),
      display = $('#fruitDisplay'),
      stage = $('#fruitStage'),
      model = $('#modelType');
    const home = $('#fruitHome'),
      zoom = $('#fruitZoom'),
      expander = $('#expandFruit'),
      photo = $('#viewFruit');
    const { sin, cos, abs, min, max } = Math;
    const names = ['Bưởi bổ đôi', 'Bưởi nguyên quả', 'Bưởi tách múi'];
    let lowered = false,
      slow = 0;
    let visible = true,
      drag = null,
      frame = 0,
      last = 0,
      time = 0,
      yaw = 0,
      pitch = 0,
      speed = 0,
      hold = 0,
      scene;
    let aimX = 0,
      aimY = 0,
      mx = 0,
      my = 0;
    function resize() {
      const height = lowered
        ? zoom.open
          ? 400
          : 224
        : zoom.open
          ? lowPower
            ? 480
            : 704
          : lowPower
            ? 304
            : 480;
      if (scene && stage.height === height) return;
      stage.width = height * 1.25;
      stage.height = height;
      scene = Pomelo3D.scene(stage);
    }
    function paint() {
      const i = model.selectedIndex;
      const angle = i === 0 ? -0.65 + 0.42 * sin(time * 0.92) : -0.37 + time * 0.68;
      const tilt =
        i === 0
          ? -0.17 + 0.14 * sin(time * 0.93)
          : i === 1
            ? 0.12 + 0.32 * sin(time * 0.86)
            : 0.54 + 0.23 * cos(time);
      const roll = i === 0 ? -0.18 + 0.11 * sin(time * 0.86) : -0.12 + 0.16 * sin(time);
      scene(yaw + angle + mx, pitch + tilt + my, roll, [true, false, 2][i], time, yaw + mx, pitch + my);
    }
    function active() {
      return !document.hidden && !dialog.open && (zoom.open || (visible && !home.hidden));
    }
    function schedule() {
      if (!frame && active()) frame = requestAnimationFrame(tick);
    }
    function tick(now) {
      frame = 0;
      if (!active()) {
        last = 0;
        return;
      }
      const elapsed = last ? now - last : 0;
      const dt = min(0.065, elapsed / 1000);
      if (!drag && effectsOn && last && dt < (lowPower || lowered ? 0.039 : 0.029)) {
        schedule();
        return;
      }
      last = now;
      if (effectsOn && !drag) {
        mx += (aimX - mx) * 0.15;
        my += (aimY - my) * 0.15;
        yaw += speed * dt;
        speed *= Math.exp(-4.5 * dt);
        if (now > hold) {
          time += dt;
          if (!model.selectedIndex) yaw *= Math.exp(-1.45 * dt);
          pitch *= Math.exp(-1.45 * dt);
        }
      }
      const began = performance.now();
      try {
        paint();
      } catch {
        usePhoto();
        return;
      }
      if (effectsOn && !drag) {
        const late = elapsed > 86 || performance.now() - began > (lowPower ? 37 : 30);
        slow = late ? slow + 1 : max(0, slow - 1);
        if (slow >= 8) {
          slow = 0;
          if (lowered) {
            usePhoto();
            return;
          }
          lowered = true;
          resize();
        }
        schedule();
      }
    }
    function reset() {
      yaw = pitch = speed = time = hold = aimX = aimY = mx = my = 0;
      stage.setAttribute(
        'aria-label',
        names[model.selectedIndex] + ' 3D. Kéo hoặc dùng phím mũi tên để xoay, nhấn Home để đặt lại.',
      );
      schedule();
    }
    function change(step) {
      model.selectedIndex = (model.selectedIndex + step + names.length) % names.length;
      reset();
      if (effectsOn && stage.animate)
        stage.animate(
          [
            { opacity: 0.25, transform: 'scale(.87)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          { duration: 290, easing: 'ease-out' },
        );
    }
    $('#backFruit').onclick = () => change(-1);
    $('#nextFruit').onclick = () => change(1);
    model.onchange = () => change(0);
    function toggleZoom() {
      if (zoom.open) {
        zoom.close();
        return;
      }
      home.style.height = home.offsetHeight + 'px';
      $('#zoomSlot').append(display);
      zoom.showModal();
      expander.setAttribute('aria-label', (expander.title = 'Thu nhỏ mô hình'));
      resize();
      schedule();
    }
    expander.onclick = toggleZoom;
    $('#exitZoom').onclick = () => zoom.close();
    zoom.onclose = () => {
      home.append(display);
      home.style.height = '';
      expander.setAttribute('aria-label', (expander.title = 'Phóng to mô hình'));
      if (!home.hidden) expander.focus({ preventScroll: true });
      resize();
      schedule();
    };
    function refreshVisibility() {
      if (!active()) {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
        slow = 0;
      } else schedule();
    }
    document.addEventListener('fruitview', refreshVisibility);
    stage.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      stage.setPointerCapture(e.pointerId);
      speed = 0;
      drag = { x: e.clientX, y: e.clientY, t: e.timeStamp, width: stage.clientWidth };
      stage.classList.add('gripping');
    };
    stage.onpointermove = (e) => {
      if (!drag || !e.isPrimary) return;
      const dx = ((e.clientX - drag.x) * 6.28) / drag.width;
      yaw += dx;
      pitch += ((e.clientY - drag.y) * 5) / drag.width;
      speed = max(-4, min(4, (dx * 750) / max(12, e.timeStamp - drag.t)));
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.t = e.timeStamp;
      schedule();
    };
    stage.onlostpointercapture = (e) => {
      if (!drag) return;
      if (!effectsOn || e.timeStamp - drag.t > 100) speed = 0;
      hold = performance.now() + 2000;
      drag = null;
      stage.classList.remove('gripping');
      yaw = Math.atan2(sin(yaw), cos(yaw));
      pitch = Math.atan2(sin(pitch), cos(pitch));
      schedule();
    };
    stage.onkeydown = (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', ' '].includes(e.key)) return;
      e.preventDefault();
      if (e.key === 'Home') {
        reset();
        return;
      }
      if (e.key === ' ') {
        toggleEffects();
        return;
      }
      if (e.key === 'ArrowLeft') yaw -= 0.27;
      if (e.key === 'ArrowRight') yaw += 0.27;
      if (e.key === 'ArrowUp') pitch -= 0.22;
      if (e.key === 'ArrowDown') pitch += 0.22;
      hold = performance.now() + 3000;
      speed = 0;
      schedule();
    };
    display.onpointermove = (e) => {
      if (!effectsOn || drag || e.pointerType === 'touch') return;
      const b = stage.getBoundingClientRect();
      aimX = ((e.clientX - b.left) / b.width - 0.5) * 0.67;
      aimY = ((e.clientY - b.top) / b.height - 0.5) * 0.46;
    };
    display.onpointerleave = () => {
      aimX = aimY = 0;
    };
    document.addEventListener('motionchange', () => {
      speed = 0;
      schedule();
    });
    document.addEventListener('visibilitychange', refreshVisibility);
    dialog.addEventListener('close', schedule);
    if ('IntersectionObserver' in window)
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        refreshVisibility();
      }).observe(hero);
    window.addEventListener('resize', () => {
      resize();
      schedule();
    });
    resize();
    reset();
    paint();
  })();
};
