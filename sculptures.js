// Project studies. Draw only when a card's orientation or size changes.
(() => {
  const { sin, cos, PI } = Math;
  const tau = 2 * PI;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  function stroke(ctx, color, width, steps, position) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const [x,y] = position(i / steps * tau);
      ctx.lineTo(x,y);
    }
    ctx.stroke();
  }

  function sentinel(ctx, x, y) {
    // A closed series of rings with a varying radius.
    ctx.rotate(-.64 + x*.5);
    for (let i=0; i<114; i++) {
      const a = i*tau/114;
      const radius = 57 + 19*cos(3*a+.6+x*2);
      const b = a + .3*sin(a*3+x);
      stroke(ctx,'rgba(12,12,12,.87)',1.3,72,t => {
        const r = radius*cos(t);
        return [
          108*cos(a) + r*cos(b),
          (79+16*y)*sin(a) + .54*r*sin(b) + .82*radius*sin(t) + 10*sin(3*a+.45)
        ];
      });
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
    const project = (a,b) => [
      radius * cos(a)*cos(b),
      radius * (sin(a)*cos(tilt) + cos(a)*sin(b)*sin(tilt))
    ];
    const ink = 'rgba(20,20,20,.82)';
    for (let i=1;i<28;i++) {
      const latitude = (i/28-.5)*PI;
      stroke(ctx,ink,.85,80,t => project(latitude,t));
    }
    for (let i=0;i<20;i++) {
      const longitude = i/20*PI + x*.19;
      stroke(ctx,ink,.8,80,t => project(t,longitude));
    }
    for(const [angle,offset,r] of [[-.16,2.57,174],[1.28,-.39,152]]) {
      ctx.save();
      ctx.rotate(angle+y*.14);
      const at = t => [r*cos(t), 50*sin(t)];
      stroke(ctx,'#fafaf8',1.45,140,at);
      const [sx,sy] = at(offset+x*1.5+y);
      ctx.beginPath();
      ctx.arc(sx,sy,8,0,tau);
      ctx.fillStyle = '#141414';
      ctx.fill();
      ctx.strokeStyle = '#fafaf8';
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
  function bridge(ctx, x, y) {
    ctx.rotate(-.35);
    const unit = a => Math.sign(a)*Math.pow(Math.abs(a),.41);
    for(let i=0; i<58; i++) {
      const p = i/57;
      ctx.save();
      ctx.translate(155*(p-.5), 36*sin(6*p+x));
      ctx.rotate(p*(1.75+x*.45)+y*.58);
      stroke(ctx,'rgba(255,255,255,.84)',1.45,92,t => [unit(cos(t))*61,unit(sin(t))*80]);
      ctx.restore();
    }
  }

  const drawings = { sentinel, space, vision, bridge };
  document.querySelectorAll('.sculpture').forEach(canvas => {
    const card = canvas.closest('.card');
    const ctx = canvas.getContext('2d');
    const draw = drawings[canvas.dataset.art];
    const underpainting = studio.poster(canvas.dataset.art);
    let x=0, y=0, targetX=0, targetY=0, frame=0;
    function paint() {
      frame = 0;
      x += (targetX-x)*.16;
      y += (targetY-y)*.16;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(underpainting,0,0,canvas.width,canvas.height);
      ctx.save();
      const size = canvas.width / 472;
      ctx.translate(canvas.width*.5, canvas.height*.583);
      ctx.scale(size,size);
      draw(ctx,x,y);
      ctx.restore();
      if (Math.abs(targetX-x)+Math.abs(targetY-y)>.002) frame = requestAnimationFrame(paint);
    }
    function move(a,b) {
      targetX = reduce.matches ? 0 : a;
      targetY = reduce.matches ? 0 : b;
      if (!frame) frame = requestAnimationFrame(paint);
    }
    card.addEventListener('pointermove', event => {
      if (reduce.matches || event.pointerType === 'touch') return;
      const bounds = card.getBoundingClientRect();
      move(2*(event.clientX-bounds.left)/bounds.width-1, 2*(event.clientY-bounds.top)/bounds.height-1);
    });
    card.addEventListener('pointerleave', () => move(0,0));
    card.addEventListener('focus', () => {
      if (card.matches(':focus-visible')) move(.53,.2);
    });
    card.addEventListener('blur', () => move(0,0));
    new ResizeObserver(() => {
      canvas.width = Math.round(canvas.clientWidth*2);
      canvas.height = Math.round(canvas.clientHeight*2);
      if (!frame) paint();
    }).observe(card);
  });
})();
