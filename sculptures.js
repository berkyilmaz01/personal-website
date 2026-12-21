// Project studies. Draw only when a card's orientation or size changes.
(() => {
  const { sin, cos, PI } = Math;
  const tau = 2 * PI;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  // Project a unit circle and stroke it in screen space for uniform line widths.
  function ring(ctx, a, b, d, x = 0, y = 0) {
    ctx.beginPath();
    ctx.save();
    ctx.transform(a,b,0,d,x,y);
    ctx.arc(0,0,1,0,tau);
    ctx.restore();
    ctx.stroke();
  }

  function sentinel(ctx, x, y) {
    ctx.rotate(-.64 + x*.5);
    ctx.strokeStyle = 'rgba(12,12,12,.87)';
    ctx.lineWidth = 1.3;
    for (let i=0; i<114; i++) {
      const a = i*tau/114;
      const r = 57 + 19*cos(3*a+.6+x*2);
      const b = a + .3*sin(a*3+x);
      ring(ctx, r*cos(b), .54*r*sin(b), .82*r,
        108*cos(a), (79+16*y)*sin(a) + 10*sin(3*a+.45));
    }
  }
  function space(ctx, x, y) {
    ctx.rotate(-.32 + x*.21);
    const radius = 109;
    const sphere = ctx.createRadialGradient(-39,-46,10,0,0,radius);
    sphere.addColorStop(0,'#fafaf8');
    sphere.addColorStop(.63,'#d1d1ce');
    sphere.addColorStop(1,'#959595');
    ctx.fillStyle = sphere;
    ctx.beginPath();
    ctx.arc(0,0,radius,0,tau);
    ctx.fill();

    const tilt = .32+y*.38;
    const sy = radius*sin(tilt), cy = radius*cos(tilt);
    ctx.strokeStyle = 'rgba(20,20,20,.82)';
    ctx.lineWidth = .85;
    for (let i=1; i<28; i++) {
      const a = (i/28-.5)*PI;
      ring(ctx, radius*cos(a), 0, sy*cos(a), 0, cy*sin(a));
    }
    ctx.lineWidth = .8;
    for (let i=0; i<20; i++) {
      const a = i/20*PI + x*.19;
      ring(ctx, radius*cos(a), sy*sin(a), cy);
    }
    for (const [angle,offset,r] of [[-.16,2.57,174],[1.28,-.39,152]]) {
      ctx.save();
      ctx.rotate(angle+y*.14);
      ctx.strokeStyle = '#fafaf8';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.ellipse(0,0,r,50,0,0,tau);
      ctx.stroke();
      const t = offset+x*1.5+y;
      ctx.beginPath();
      ctx.arc(r*cos(t),50*sin(t),8,0,tau);
      ctx.fillStyle = '#141414';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }
  function vision(ctx, x, y) {
    ctx.rotate(-.23);
    // A grid of events rebuilds a surface in perspective.
    for (let i=0; i<43; i++) {
      const v = i/42;
      ctx.fillStyle = v < .6 ? "#181818" : "#101010";
      ctx.beginPath();
      for (let j=0;j<65;j++) {
        const u = j/64;
        const h = 54*sin(u*6.9+v*3+x*1.5) + 26*cos(5*v-u*4+y*1.8);
        const px = (u-.5)*(310+v*60)+34*(.5-v);
        const py = (v-.5)*160+h;
        const r = 1.25 + v + .35*cos(u*4+v);
        ctx.moveTo(px+r,py);
        ctx.arc(px,py,r,0,tau);
      }
      ctx.fill();
    }
  }

  // All sections of the bridge use the same outline.
  const section = new Path2D();
  const unit = a => Math.sign(a)*Math.pow(Math.abs(a),.41);
  for (let i=0; i<=92; i++) {
    const t = i*tau/92;
    section.lineTo(unit(cos(t))*61, unit(sin(t))*80);
  }
  function bridge(ctx, x, y) {
    ctx.rotate(-.35);
    ctx.strokeStyle = 'rgba(255,255,255,.84)';
    ctx.lineWidth = 1.45;
    for (let i=0; i<58; i++) {
      const p = i/57;
      ctx.save();
      ctx.translate(155*(p-.5), 36*sin(6*p+x));
      ctx.rotate(p*(1.75+x*.45)+y*.58);
      ctx.stroke(section);
      ctx.restore();
    }
  }

  const drawings = { sentinel, space, vision, bridge };
  function setup(canvas) {
    const card = canvas.closest('.card');
    const ctx = canvas.getContext('2d');
    const draw = drawings[card.dataset.art];
    let x = 0, y = 0, targetX = 0, targetY = 0, frame = 0, last = 0;

    function paint() {
      const size = canvas.width / 472;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(canvas.width*.5, canvas.height*.583);
      ctx.scale(size,size);
      draw(ctx,x,y);
      ctx.restore();
    }

    function animate(now) {
      const blend = 1 - Math.exp(-Math.max(0, Math.min(now-last, 50))*.011);
      last = now;
      x += (targetX-x)*blend;
      y += (targetY-y)*blend;
      const settled = Math.abs(targetX-x)+Math.abs(targetY-y) < .002;
      if (settled) { x = targetX; y = targetY; }
      paint();
      frame = settled ? 0 : requestAnimationFrame(animate);
    }

    function move(a,b) {
      targetX = a;
      targetY = b;
      if (!frame && (x !== a || y !== b)) {
        last = performance.now();
        frame = requestAnimationFrame(animate);
      }
    }

    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (x || y) {
        x = y = 0;
        paint();
      }
    }

    card.addEventListener('pointermove', event => {
      if (reduce.matches || event.pointerType === 'touch') return;
      const bounds = card.getBoundingClientRect();
      move(2*(event.clientX-bounds.left)/bounds.width-1, 2*(event.clientY-bounds.top)/bounds.height-1);
    });
    card.addEventListener('pointerleave', () => move(0,0));
    card.addEventListener('focus', () => {
      if (!reduce.matches && card.matches(':focus-visible')) move(.53,.2);
    });
    card.addEventListener('blur', () => move(0,0));
    reduce.addEventListener('change', reset);
    new ResizeObserver(([{contentRect}]) => {
      const scale = Math.min(2, Math.max(1.25, devicePixelRatio));
      const w = Math.round(contentRect.width*scale);
      const h = Math.round(contentRect.height*scale);
      if (canvas.width === w && canvas.height === h) return;
      canvas.width = w;
      canvas.height = h;
      paint();
    }).observe(canvas);
    return reset;
  }

  const resetters = new WeakMap();
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (isIntersecting && !resetters.has(target)) resetters.set(target, setup(target));
      if (!isIntersecting) resetters.get(target)?.();
    }
  }, { rootMargin: '250px' });
  // Highlights can open a project before its gallery card has scrolled into view.
  document.querySelectorAll('.sculpture').forEach(canvas => {
    const card = canvas.closest('.card');
    if (document.querySelector(`[data-project="${card.dataset.art}"]`)) {
      card.querySelector('.poster').loading = 'eager';
      resetters.set(canvas, setup(canvas));
    }
    observer.observe(canvas);
  });
})();
