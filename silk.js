// Draw translucent folds with a small fragment shader. All inputs are normalized
// so the pointer, ripples and layout keep their proportions at any resolution.
(() => {
  const hero = document.querySelector('.hero');
  const canvas = hero.querySelector('#silk');
  const palette = hero.querySelector('.palette');
  const motion = palette.querySelector('.motion');
  const swatches = [...palette.querySelectorAll('[data-color]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const palettes = [
    ['38defb', '2068ff', '8046ff', 'ff82bf'],
    ['38ffcd', '00b4de', '176aff', '53d9f9'],
    ['ffc03b', 'fe6e45', 'ff4c93', 'ad5ef9'],
    ['c7d2dc', '586371', '282534', 'a69eab']
  ].map(row => row.flatMap(hex => hex.match(/../g).map(pair => parseInt(pair, 16) / 255)));

  const fragment = `
  precision highp float;
  varying vec2 uv;
  uniform float time, aspect, age;
  uniform vec3 point;
  uniform vec2 tap;
  uniform vec3 c[4];

  float bell(float z) { return exp(-z*z); }
  float edge(float d, float soft) { return smoothstep(-soft, soft, d); }

  // A beveled edge, colored core, soft reflection, then a fine highlight.
  vec3 fold(vec3 paper, vec3 dye, float d, float depth, float blur, float amount) {
    float v = d/depth;
    float side = edge(d, blur*.68);
    float shade = (0.17 + 0.58*bell((v-0.15)*2.7) + 0.24*bell((v-0.04)*13.0)) * side;
    float light = 0.57*bell((v-0.73)*2.5)*side + 0.63*bell(d/(blur*.6+0.0015));
    vec3 color = mix(paper, dye, shade);
    return mix(paper, mix(color, vec3(1.), light), amount);
  }

  void main() {
    vec2 p = uv;
    float phone = 1.0 - smoothstep(0.60, 1.42, aspect);
    float t = time * 0.42;
    vec2 size = vec2(aspect,1.);
    vec2 delta = (uv-point.xy)*size;
    float falloff = exp(-3.6 * dot(delta,delta));
    float reach = point.z * falloff;
    vec2 fromTap = (uv-tap)*size;
    float r = length(fromTap);
    float ring = bell((r - age*0.67)*7.) * max(0.,1.-age*0.7);
    p += fromTap/(0.04+r) * ring * 0.055 * sin((r-age*0.67)*30.);
    p.x += .036*sin(6.*p.y+0.7*t) + .035*cos(t*0.77+3.*p.y) - .16*reach*delta.x;
    p.y += .056*cos(p.x*5.+t) + .055*sin(t*0.68-4.*p.x) + reach*(.14 + .16*delta.y);
    p.y += point.z * .15 * (.5-point.y) * (1. - abs(p.x-point.x));
    p.y -= phone * (.12 + .07*cos(6.28*p.x));

    float x = p.x;
    float y = p.y;
    float a = .25 + .58*smoothstep(-.13,.39,x) - .21*smoothstep(.33,.83,x) + .23*smoothstep(.72,1.14,x);
    float b = .23 + .71*(1.-smoothstep(.52,1.16,x)) - .23*bell((x-.23)*5.3);
    float h = .67 + .25*sin(x*5.7-1.45+t*.45) + .1*sin(x*8.7+t*.53);
    float front = .76 + .18*sin(6.8*x-2.4+.49*sin(t*.8)) + .04*cos(x*10.+t);
    float bend = .12*sin(4.5*x+t*.68);
    float tilt = x + .11*sin(y*4.4+t*.64);
    vec3 blue = mix(c[0],c[1], smoothstep(-.16,.32,tilt));
    vec3 violet = mix(c[2],c[3],smoothstep(.61,1.02,tilt));
    vec3 dye = mix(blue,violet,smoothstep(.21,.85,tilt));

    vec3 col = mix(vec3(1.), dye, .022 + .14*bell((y-min(a,b)+.1)*3.8));
    col = mix(col, mix(c[0],c[3],uv.x), .085*abs(uv.x-.5));
    col = fold(col, mix(c[0],c[2],x), y-a+.13+bend*.6, .48, .095, .46);
    col = fold(col, mix(c[1],c[3],x), y-b+.08-bend, .28, .065, .53);
    col = fold(col, dye, y-a, .28+bend, .006+ .042*bell((x-.54)*7.), .86);
    col = fold(col, mix(c[0],c[2],smoothstep(.08,.56,x)), y-h, .20, .023, .62);
    col = fold(col, violet, y-b, .17-bend*.51, .005+ .052*(1.-smoothstep(.23,.88,x)), .84);
    col = fold(col, mix(blue,violet,smoothstep(.26,.69,x)), y-front, .24+bend, .006, .88);
    col = fold(col, mix(c[0],c[3],x), y-.95-.18*cos(4.9*x-.65*t), .20, .03, .93);
    float crest = bell((r-age*.67)*54.) * max(0.,1.-age*.8);
    col = mix(col,dye,.15*ring + .14*reach*bell(length(delta)*5.));
    col = mix(col,vec3(1.), .53*crest + .08*reach);
    // Keep the typography legible when a crest follows the pointer up.
    float clear = bell((uv.x-.5)*(3.6-phone*2.3))*bell((uv.y-.384)*4.8);
    float controls = bell((uv.x-.5)*(5.2-phone*3.6))*bell((uv.y-.54)*8.);
    col = mix(col, vec3(1.), min(.94, clear*.94+controls*.53));
    float grain = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    gl_FragColor = vec4(col + (grain-.5)*.013,1.);
  }`;

  function renderer() {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false });
    if (!gl) return null;
    const program = gl.createProgram();
    function addShader(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    addShader(gl.VERTEX_SHADER, `attribute vec2 v; varying vec2 uv;
      void main(){uv = vec2(.5) + v*vec2(.5,-.5); gl_Position=vec4(v,0.,1.);}`);
    addShader(gl.FRAGMENT_SHADER, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
    const v = gl.getAttribLocation(program, 'v');
    gl.enableVertexAttribArray(v);
    gl.vertexAttribPointer(v, 2, gl.FLOAT, false, 0, 0);
    const location = name => gl.getUniformLocation(program, name);
    const uniforms = ['time','aspect','age','point','tap','c[0]'].map(location);
    return () => {
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform1f(uniforms[0], elapsed);
      gl.uniform1f(uniforms[1], canvas.width / canvas.height);
      gl.uniform1f(uniforms[2], age);
      gl.uniform3fv(uniforms[3], pointer);
      gl.uniform2fv(uniforms[4], tap);
      gl.uniform3fv(uniforms[5], color);
      gl.drawArrays(gl.TRIANGLES,0,3);
    };
  }

  let draw = renderer();
  const pointer = [.5, .5, 0];
  const target = [...pointer];
  const tap = [.5,.5];
  const color = [...palettes[0]];
  let selected = 0;
  let playing = !reduce.matches;
  let visible = true;
  let frame = 0;
  let last = 0;
  let elapsed = 0;
  let age = 2;

  // Keep the color and pointer controls available on browsers without WebGL.
  function fallback() {
    canvas.style.visibility = 'hidden';
    const rgb = i => 'rgb(' + color.slice(i*3,i*3+3).map(c => Math.round(c*255)).join(' ') + ')';
    const y = 100 + 8*Math.sin(elapsed*.48) - 12*pointer[2];
    const radius = age*hero.clientHeight*.6;
    const ripple = 'radial-gradient(circle at '+tap[0]*100+'% '+tap[1]*100+'%, transparent '+
      Math.max(0,radius-50)+'px, rgb(255 255 255 / '+Math.max(0,.46-age*.33)+') '+radius+'px, transparent '+(radius+32)+'px),';
    hero.style.background = ripple + 'radial-gradient(ellipse 65% 49% at '+ (pointer[0]*85+8) + '% ' + y + '%, '+rgb(1)+',transparent),'+
      'radial-gradient(ellipse 75% 70% at 96% 110%,'+rgb(3)+',transparent),'+
      'radial-gradient(ellipse 70% 69% at 0% 100%,'+rgb(0)+',transparent),white';
  }
  function render(now) {
    frame = 0;
    const dt = Math.min(.055,(now-last)/1000);
    if (playing && dt < (draw ? 1/62 : 1/31)) { schedule(); return; }
    last = now;
    const blend = 1-Math.exp(-dt*8);
    if (playing) {
      elapsed += dt;
      age = Math.min(2, age + dt);
      pointer.forEach((value,i) => pointer[i] += (target[i]-value)*blend);
      color.forEach((value,i) => color[i] += (palettes[selected][i]-value)*blend);
    }
    (draw || fallback)();
    if (playing) schedule();
  }
  function schedule() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(render);
  }
  function resize() {
    const scale = Math.min(devicePixelRatio, 2, 2000 / hero.clientWidth);
    canvas.width = Math.round(hero.clientWidth*scale);
    canvas.height = Math.round(hero.clientHeight*scale);
    schedule();
  }
  function setPlaying(value) {
    playing = value;
    motion.title = playing ? 'Pause animation' : 'Play animation';
    motion.setAttribute('aria-label',motion.title);
    motion.classList.toggle('paused',!playing);
    if (playing) schedule();
  }
  function aim(event) {
    if (!playing || palette.contains(event.target)) return;
    const b = hero.getBoundingClientRect();
    target[0] = (event.clientX - b.left) / b.width;
    target[1] = (event.clientY - b.top) / b.height;
    target[2] = 1;
  }
  hero.addEventListener('pointermove', aim);
  hero.addEventListener('pointerdown', event => {
    if (!playing || event.target.closest('a,button,.palette')) return;
    aim(event);
    tap[0] = target[0];
    tap[1] = target[1];
    age = 0;
  });
  hero.addEventListener('pointerleave', () => target[2] = 0);
  hero.addEventListener('pointercancel', () => target[2] = 0);
  hero.addEventListener('pointerup', event => {
    if (event.pointerType !== 'mouse') target[2] = 0;
  });
  swatches.forEach((button,i) => button.addEventListener('click', () => {
    selected = i;
    swatches.forEach((item,n) => item.setAttribute('aria-pressed', String(n === i)));
    if (!playing) {
      color.splice(0, color.length,...palettes[i]);
      schedule();
    }
  }));
  motion.addEventListener('click', () => setPlaying(!playing));
  reduce.addEventListener('change', () => setPlaying(!reduce.matches));
  // The fixed header covers the last sliver when jumping to a section.
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }, {rootMargin: '-66px 0px 0px'}).observe(hero);
  document.addEventListener('visibilitychange',schedule);
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    draw = null;
    schedule();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    draw = renderer();
    if (draw) canvas.style.visibility = '';
    schedule();
  });
  new ResizeObserver(resize).observe(hero);
  palette.hidden = false;
  setPlaying(playing);
})();
