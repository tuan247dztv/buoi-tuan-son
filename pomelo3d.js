'use strict';
// All three views share the same meshes on WebGL and on the software fallback.
window.initPomelo = async function initPomelo(usePhoto) {
  const lowPower = matchMedia('(max-width:780px)').matches ||
    navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4;
  const Pomelo3D = await (async () => {
    const TAU = Math.PI * 2, {sin, cos, abs, sqrt, max, min} = Math;
    const clamp = (x, lo, hi) => max(lo, min(hi,x));
    const surface = document.createElement('canvas');
    let gl = surface.getContext('webgl', {alpha:true, antialias:true, depth:true, powerPreference:'low-power'});
    const detail = gl && !navigator.connection?.saveData;
    const maps = {};
    const files = ['cut','peel','leaf','pulp'];
    await Promise.all(files.concat(detail ? files.map(t=>t+'-h') : []).map(async key=>{
      const image = new Image();
      image.src = 'assets/3d/'+key+'.webp';
      await image.decode();
      const limit=lowPower && key !== 'cut' ? 1024 : 2048;
      if(image.width > limit){
        const c = document.createElement('canvas');
        c.width=limit;
        c.height=limit*image.height/image.width;
        c.getContext('2d').drawImage(image,0,0,c.width,c.height);
        maps[key]=c;
      } else maps[key]=image;
    }));
    const bark=document.createElement('canvas');
    bark.width=bark.height=128;
    const brush=bark.getContext('2d');
    for(let x=0;x<128;x++){
      brush.fillStyle='hsl(37 48% '+(24+18*sin(18*x)**2)+'%)';
      brush.fillRect(x,0,1,128);
    }
    maps.stem=bark;
    const samples=new Map();
    function texture(key){
      if(samples.has(key))return samples.get(key);
      const c=document.createElement('canvas'), img=maps[key];
      const w=c.width=Math.min(1024,img.width), h=c.height=w*img.height/img.width;
      const ctx=c.getContext('2d');
      ctx.drawImage(img,0,0,w,h);
      const tex={rgb:ctx.getImageData(0,0,w,h).data,w,h};
      samples.set(key,tex);
      return tex;
    }
    let magnify=1;
    const scales = new Map([[true,.379],[false,.357],[2,.387]]);
    function offset(cut,pitch){return cut===2 ? 0 : .059*cos(pitch)*(2-magnify);}
    const models = new Map();
    function makeModel(cut){
      if(models.has(cut))return models.get(cut);
      const meshes=[];
      function mesh(cols,rows,type,point){
        const vertices=[],edges=[];
        for (let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
          const idx=vertices.length,u=i/cols,v=j/rows;
          const [x,y,z,nx,ny,nz,s=u,t=v,ao=1]=point(u,v);
          vertices.push({x,y,z,nx,ny,nz,s,t,ao,X:0,Y:0,Z:0,light:0,shine:0});
          if(i&&j)edges.push(idx-cols-2,idx-cols-1,idx,idx-cols-2,idx,idx-1);
        }
        meshes.push({type,vertices,edges,get tex(){return texture(type)}});
      }
      if(cut===2){
        // Three peeled segments with separately rounded backs and tapered ends.
        const slices=[
          [-.18,.59,-.66, .29, .16, .88],
          [ .19,.10, .00,-.21,-.07, .98],
          [-.09,-.39,.67, .12, .06, 1.03],
        ];
        slices.forEach(([dx,dy,dz,rz,ry,size],k)=>{
          function slice(u,v){
            const a=(u-.5)*Math.PI,b=v*TAU;
            const x=sin(a),r=max(0,cos(a))**.76,f=(1-cos(b))*.5;
            const t=.965*f+.035*min(b,TAU-b)/Math.PI;
            const lobe=.004*sin(65*x+3*b+k)+.002*cos(99*x-2*b)+.002*sin(129*x+8*b);
            const y=.37-.16*r-.806*r*t+r*(.013*sin(8*x+k)+lobe);
            const z=sin(b)*r*(.205+.138*f+lobe)+.033*sin(3*x+k);
            const X=x*cos(ry)+z*sin(ry);
            return [dx+size*(X*cos(rz)-y*sin(rz)),dy+size*(y*cos(rz)+X*sin(rz)),
                    dz+size*(z*cos(ry)-x*sin(ry)), k===1 ? .5-x*.5 : .5+x*.5,
                    clamp(.974*r*t+.012*(k===1?1:0)+.004*(1-r),0,1), .79+.085*k+.05*y];
          }
          mesh(gl?152:66,gl?50:26,'pulp',(u,v)=>{
            const [x,y,z,s,t,ao]=slice(u,v);
            const a=slice(clamp(u+.004,0,1),v),b=slice(clamp(u-.004,0,1),v);
            const l=slice(clamp(u,.001,.999),v+.003),h=slice(clamp(u,.001,.999),v-.003);
            const [ax,ay,az]=a.map((q,i)=>q-b[i]),[bx,by,bz]=l.map((q,i)=>q-h[i]);
            const nx=az*by-ay*bz,ny=ax*bz-az*bx,nz=ay*bx-ax*by;
            const length=Math.hypot(nx,ny,nz)||1;
            return [x,y,z,nx/length,ny/length,nz/length,s,t,ao];
          });
        });
        models.set(cut,meshes);
        return meshes;
      }
      function radius(y){return (1.012-.082*y-.022*y*y)*sqrt(max(0,1-y*y));}
      const bands=gl?84:44,seg=gl?120:64;
      const start=cut?Math.PI/2:0;
      mesh(seg,bands,'peel',(u,v)=>{
        const a=start+u*(TAU-2*start),b=(v-.5)*Math.PI,y=sin(b);
        const r=radius(y)*(1+.003*sin(a*12)*cos(b)**2+.002*sin(a*8)*cos(b));
        return [r*sin(a),y,r*cos(a),cos(b)*sin(a),y+.087*cos(b)**2,cos(b)*cos(a),
                a/TAU,1-v,1-.29*max(0,y)**8*(.55-.45*sin(a))];
      });
      if(cut){
        // Radial relief, slightly recessed centre and raised cut lobes.
        mesh(gl?176:76,gl?82:34,'cut',(u,v)=>{
          const a=u*TAU, x=cos(a)*v,y=sin(a)*v;
          const rim=1.012-.082*y-.022*y*y;
          const groove=sin(13*(a+.03*sin(4*a+.6)+.029*sin(3*a)+.019*sin(7*a+1.1)+.017*sin(7*v+4*a)));
          const depth=.001+.023*min(1,v*8)*clamp((.84-v)*22,0,1)*(.7+.3*cos(13*a))
                    -.096*Math.exp(-((v/.058)**2));
          return [x*rim,y,depth,.125*x+.045*sin(a)*groove,.125*y-.045*cos(a)*groove,
                  1,.5+.5*x,.5-.5*y,1-.26*Math.exp(-((v/.07)**2))];
        });
      }
      // Tapered citrus stem and two curved, folded leaf blades.
      mesh(12, 5, 'stem', (u, v) => {
        const a = u * TAU,
          r = 0.049 - 0.017 * v;
        return [sin(a) * r + 0.108 * v * v, 0.952 + 0.341 * v, cos(a) * r - 0.012 * v, sin(a), 0.16, cos(a)];
      });
      for (const [sign, length, width, depth] of [
        [-1, 1.02, 0.212, 0.21],
        [1, 0.85, 0.192, -0.28],
      ]) {
        const blade = (u, v) => {
          const q = 2 * v - 1,
            belly = sin(u * Math.PI) ** 0.86;
          return [
            0.056 + sign * length * u,
            1.143 +
              0.037 * sin(u * Math.PI) -
              (sign < 0 ? 0.48 : 0.28) * u * u +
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
      models.set(cut, meshes);
      return meshes;
    }
    // Texture gradients perturb the 3D surface normal in the moving camera frame.
    function hardware(){
      if(!gl.getExtension('OES_standard_derivatives'))return null;
      function compile(type,source){
        const shader=gl.createShader(type);
        gl.shaderSource(shader,source);
        gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
        return shader;
      }
      const program=gl.createProgram();
      gl.attachShader(program,compile(gl.VERTEX_SHADER,`
        attribute vec3 position, normal, uvAO;
        uniform mat3 model;
        uniform vec2 fit;
        varying vec3 pos,N,tex;
        void main(){
          pos=model*position;
          tex=uvAO;
          N=model*normal;
          gl_Position=vec4(pos.xy*vec2(.8,1.)*fit.x-vec2(0.,fit.y),-pos.z*.42,1.);
        }
      `));
      gl.attachShader(program,compile(gl.FRAGMENT_SHADER,`
        #extension GL_OES_standard_derivatives : enable
        precision highp float;
        uniform sampler2D tint, relief;
        uniform vec2 stepUV;
        uniform float strength, kind;
        varying vec3 pos,N,tex;
        float power(float n,float k){return pow(clamp(n,0.,1.),k);}
        void main(){
          vec2 uv=tex.xy;
          vec3 rgb=texture2D(tint,uv).rgb;
          vec3 n=normalize(N);
          if(kind==3. && n.z<0.)n=-n;
          vec3 dx=dFdx(pos),dy=dFdy(pos);
          vec2 tx=dFdx(uv),ty=dFdy(uv);
          float hand=sign(tx.x*ty.y-tx.y*ty.x);
          vec3 T=hand*normalize(dx*ty.y-dy*tx.y+vec3(1e-9));
          vec3 B=hand*normalize(dy*tx.x-dx*ty.x+vec3(1e-9));
          vec2 ex=vec2(stepUV.x,0.),ey=vec2(0.,stepUV.y);
          float dhx=texture2D(relief,uv+ex).r-texture2D(relief,uv-ex).r;
          float dhy=texture2D(relief,uv+ey).r-texture2D(relief,uv-ey).r;
          vec3 m=normalize(n-strength*(T*dhx+B*dhy));
          vec3 key=normalize(vec3(-.52,.66,.62));
          vec3 side=normalize(vec3(.79,.36,.22));
          vec3 rim=normalize(vec3(.75,.61,-.35));
          vec3 eye=vec3(0.,0.,1.);
          float lambert=max(0.,dot(m,key));
          float wrap=clamp(.24+.76*dot(n,key),0.,1.);
          float sparkle=max(0.,dot(m,normalize(eye+key)));
          float strip=max(0.,dot(m,normalize(eye+side)));
          float sheen=power(dot(m,rim),3.);
          float edge=power(1.-n.z,3.);
          float light=.33+.37*wrap+.42*lambert+.12*max(0.,-m.y)+.12*max(0.,dot(side,n));
          vec3 shine=vec3(1.,.98,.86)*(.14*power(sparkle,19.)+.34*power(sparkle,82.)+.07*power(strip,66.));
          shine+=vec3(.71,.74,.36)*(.43*sheen+.09*edge);
          if(kind==1.||kind==2.){
            float pulp=smoothstep(.1,.48,rgb.r-rgb.g);
            float wet=.15+.85*pulp;
            float sharp=power(sparkle,128.)+.55*power(strip,163.);
            float broad=power(sparkle,26.)+.32*power(strip,34.);
            if(kind==1.){
              light=.83+.09*wrap+.136*lambert+.024*pos.y;
            }else{
              light=.61+.20*wrap+.27*lambert+.1*max(0.,dot(side,n))+.1*edge;
              rgb.r+=.13*(1.-lambert);
            }
            shine=vec3(1.,.97,.86)*(sharp*.65+broad*.129)*wet;
            shine+=vec3(1.,.39,.19)*sheen*.28;
          }
          if(kind==3.){light=.75+.32*wrap+.19*lambert;shine*=.43;}
          gl_FragColor=vec4((rgb*light+shine)*tex.z,1.);
        }
      `));
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      const loc=name=>gl.getUniformLocation(program,name);
      const attrs=['position','normal','uvAO'].map(n=>gl.getAttribLocation(program,n));
      const U=Object.fromEntries(['model','fit','stepUV','strength','kind'].map(n=>[n,loc(n)]));
      gl.uniform1i(loc('tint'),0);
      gl.uniform1i(loc('relief'),1);
      gl.enable(gl.DEPTH_TEST);
      const refs=new Map();
      const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
      function bind(name,num){
        gl.activeTexture(gl.TEXTURE0+num);
        if(refs.has(name)){gl.bindTexture(gl.TEXTURE_2D,refs.get(name));return;}
        const tex=gl.createTexture();
        refs.set(name,tex);
        gl.bindTexture(gl.TEXTURE_2D,tex);
        const mode=num===1 ? gl.LUMINANCE : gl.RGBA;
        gl.texImage2D(gl.TEXTURE_2D,0,mode,mode,gl.UNSIGNED_BYTE,maps[name]);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        if(aniso&&!lowPower&&num===0)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,2);
        gl.generateMipmap(gl.TEXTURE_2D);
      }
      function buffer(target,data){
        const b=gl.createBuffer();
        gl.bindBuffer(target,b);
        gl.bufferData(target,data,gl.STATIC_DRAW);
        return b;
      }
      const kinds={peel:[0,.89],cut:[1,1.7],pulp:[2,1.58],leaf:[3,.47],stem:[4,0]};
      return (yaw,pitch,roll,cut)=>{
        const sy=sin(yaw),cy=cos(yaw),sx=sin(pitch),cx=cos(pitch),sr=sin(roll),cr=cos(roll);
        gl.viewport(0,0,surface.width,surface.height);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniformMatrix3fv(U.model,false,[
          cy*cr-sy*sx*sr,cy*sr+sy*sx*cr,-sy*cx,
          -cx*sr,cx*cr,sx,
          sy*cr+cy*sx*sr,sy*sr-cy*sx*cr,cy*cx
        ]);
        gl.uniform2f(U.fit,scales.get(cut)*magnify*2,2*offset(cut,pitch));
        for(const m of makeModel(cut)){
          if(!m.vbo){
            const data=new Float32Array(m.vertices.length*9);
            m.vertices.forEach(({x,y,z,nx,ny,nz,s,t,ao},i)=>data.set([x,y,z,nx,ny,nz,s,t,ao],9*i));
            m.vbo=buffer(gl.ARRAY_BUFFER,data);
            m.ibo=buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(m.edges));
          }
          const [kind,strength]=kinds[m.type];
          const key=detail && strength ? m.type+'-h' : 'stem';
          bind(m.type,0);bind(key,1);
          gl.uniform2f(U.stepUV,1/maps[key].width,1/maps[key].height);
          gl.uniform1f(U.kind,kind);
          gl.uniform1f(U.strength,detail?strength:0);
          gl.bindBuffer(gl.ARRAY_BUFFER,m.vbo);
          attrs.forEach((a,i)=>{
            gl.enableVertexAttribArray(a);
            gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,i*12);
          });
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ibo);
          gl.drawElements(gl.TRIANGLES,m.edges.length,gl.UNSIGNED_SHORT,0);
        }
      };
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
          scale = height * scales.get(cut)*magnify;
        pixels.fill(0);
        depth.fill(-5);
        const sy = sin(yaw),
          cy = cos(yaw),
          sx = sin(pitch),
          cx = cos(pitch);
        for (const { type, vertices, edges, tex } of makeModel(cut)) {
          
          const interior = type === 'cut' || type === 'pulp',
            leaf = type === 'leaf';
          for (const v of vertices) {
            const z = v.z * cy - v.x * sy;
            const x = v.x * cy + v.z * sy,
              y = v.y * cx - z * sx;
            v.X = width * 0.5 + scale * (x * cr - y * sr);
            v.Y = height * (0.5 + offset(cut,pitch)) - scale * (y * cr + x * sr);
            v.Z = v.y * sx + z * cx;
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
                ? (cut === 2 ? 0.82 + 0.32 * max(0, d) : 0.97 + 0.09 * d) * v.ao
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
    let gpu;
    try{gpu=gl && hardware();}catch{gpu=null;}
    if(!gpu)gl=null;
    if(gpu)surface.addEventListener('webglcontextlost',usePhoto);
    const raster=gpu ? surface : document.createElement('canvas');
    function scene(canvas){
      const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
      raster.width=w; raster.height=h;
      const drawFruit=gpu || renderer(raster);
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
        if(magnify===1){
        orbit(0, false);
        orbit(1, false);
         
        orbit(1, true);
        orbit(0, true);
        }
        g.drawImage(raster,-w/2,-h*.52);
        g.restore();
      };
    }
    return {scene, accelerated:!!gpu, scale(value){ magnify=value; }};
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
    let still = false, lowered = false,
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
      const gpu = Pomelo3D.accelerated;
      const cap = gpu ? (zoom.open ? (lowPower ? 960 : 1536) : (lowPower ? 680 : 960))
                      : (zoom.open ? (lowPower ? 624 : 880) : (lowPower ? 410 : 560));
      const height = lowered ? Math.round(cap * .7 / 4)*4 : cap;
      if (scene && stage.height === height) return;
      stage.width = height * 1.25;
      stage.height = height;
      scene = Pomelo3D.scene(stage);
    }
    function paint() {
      const i = model.selectedIndex;
      const angle = i === 0 ? -.49 + .46 * sin(time * .77) : i===1 ? -.35 + time*.56 : -.23 + .56*sin(time*.7);
      const tilt =
        i === 0
          ? -.075 + .12 * sin(time * .8)
          : i === 1
            ? 0.12 + 0.32 * sin(time * 0.86)
            : 0.17 + 0.14 * cos(time*.86);
      const roll = i === 0 ? -.095 + .085 * sin(time * .8) : -.08 + .12 * sin(time*.8);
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
      if (!drag && !still && effectsOn && last && dt < (lowPower || lowered ? 0.039 : 0.029)) {
        schedule();
        return;
      }
      last = now;
      if (effectsOn && !drag && !still) {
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
      if (effectsOn && !drag && !still) {
        const late = elapsed > 86 || performance.now() - began > (lowPower ? 37 : 30);
        slow = late ? slow + 1 : max(0, slow - 1);
        if (slow >= 8) {
          slow = 0;
          if (lowered) {
            // Keep the current pose available for dragging on slow devices.
            still = true;
            return;
          }
          lowered = true;
          resize();
        }
        schedule();
      }
    }
    function reset() {
      magnify(1);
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
    const powers = [...document.querySelectorAll('#fruitMagnify button')];
    function magnify(value){
      Pomelo3D.scale(value);
      zoom.classList.toggle('closeup', value>1);
      for(const button of powers)button.setAttribute('aria-pressed', Number(button.dataset.scale)===value);
      speed=0;
      hold=performance.now()+3200;
      schedule();
    }
    for(const button of powers)button.onclick=()=>magnify(Number(button.dataset.scale));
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
      magnify(1);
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
      if (still || !effectsOn || drag || e.pointerType === 'touch') return;
      const b = stage.getBoundingClientRect();
      aimX = ((e.clientX - b.left) / b.width - 0.5) * 0.67;
      aimY = ((e.clientY - b.top) / b.height - 0.5) * 0.46;
    };
    display.onpointerleave = () => {
      aimX = aimY = 0;
    };
    document.addEventListener('motionchange', () => {
      still=false;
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
