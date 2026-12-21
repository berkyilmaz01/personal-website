// Draw the ink and pigment layers once. The live scene moves them independently.
const studio = (() => {
  const ink = '#141414', paper = '#fafaf8';
  const graphite = ['#414141','#888888','#d4d4d1'];
  const {sin,cos,PI} = Math;
  let pen, seed;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const wobble = d => d*(rand()-.5)*2;
  function sheet(w,h,draw,number=33) {
    const c = document.createElement('canvas');
    c.width=w*2; c.height=h*2;
    pen=c.getContext('2d');
    pen.scale(2,2);
    pen.lineCap='round';
    pen.lineJoin='round';
    seed=number;
    draw();
    return c;
  }
  function at(x,y,angle,draw,scale=1) {
    pen.save();
    pen.translate(x,y);
    pen.rotate(angle);
    pen.scale(scale,scale);
    draw();
    pen.restore();
  }
  function dot(color,x,y,r,ry=r) {
    pen.fillStyle=color;
    pen.beginPath();
    pen.ellipse(x,y,r,ry,wobble(.75),0,2*PI);
    pen.fill();
  }
  function fill(color,pts) {
    pen.fillStyle=color;
    pen.beginPath();
    for(let i=0;i<pts.length;i+=2) pen.lineTo(pts[i],pts[i+1]);
    pen.fill();
  }

  // Uneven pressure and dry bristle tracks along each stroke.
  function line(color,width,pts,alpha=1) {
    const track=[];
    for(let i=2; i<pts.length;i+=2) {
      const x=pts[i-2],y=pts[i-1], dx=pts[i]-x,dy=pts[i+1]-y;
      const steps=Math.ceil(Math.hypot(dx,dy)/6);
      for(let j=0;j<steps;j++) {
        const t=j/steps;
        track.push([x+dx*t+wobble(.64),y+dy*t+wobble(.75)]);
      }
    }
    track.push(pts.slice(-2));
    pen.save();
    pen.strokeStyle=color;
    pen.fillStyle=color;
    const wide=width>4;
    const passes=wide?Math.min(21,Math.floor(width)+5):2;
    for(let k=0;k<passes;k++) {
      const spread=k ? width*.55 : 0;
      const ox=wobble(spread),oy=wobble(spread);
      pen.lineWidth=k ? Math.max(.42,width*(.08+rand()*.13)) : width*.81;
      pen.globalAlpha=alpha*(k ? .28+rand()*.62 : .97);
      pen.beginPath();
      const start=k && wide ? Math.floor(rand()*track.length*.21) : 0;
      const end=track.length-(k && wide ? Math.floor(rand()*track.length*.19) : 0);
      for(let j=start;j<end;j++){
        const [x,y]=track[j];
        const f=.46+.56*sin(PI*j/track.length)+wobble(.19);
        pen.lineTo(x+ox*f+wobble(.39),y+oy*f+wobble(.44));
      }
      pen.stroke();
    }
    pen.restore();
  }
  function loop(color,w,x,y,rx,ry,a=0,turns=1.05) {
    const pts=[];
    const start=wobble(PI);
    const k=rand()*3;
    for(let t=start;t<start+turns*2*PI;t+=.107) {
      const u=rx*cos(t)*(1+.055*sin(t*3+k))+sin(t*1.4);
      const v=ry*sin(t)*(1+.076*cos(t*4+k));
      pts.push(x+u*cos(a)-v*sin(a), y+u*sin(a)+v*cos(a));
    }
    line(color,w,pts);
  }
  function paint(color,x,y,w,h,angle) {
    at(x,y,angle,()=>{
      const count=Math.max(17, Math.ceil(h/3));
      for(let j=0;j<count;j++){
        const m=j*h/count;
        const a=wobble(16), b=w+wobble(17);
        line(color,6+rand()*11,[a,m,w*.28,m+wobble(6),w*.82,m+wobble(5),b,m+wobble(4)],.67+rand()*.33);
      }
      for(let j=0;j<33;j++) {
        const m=rand()*h;
        line(j%3 ? color : paper, .4+rand()*1.15,
          [wobble(33),m,w*.69,m+wobble(3),w+wobble(28),m+wobble(4)], j%3?.5:.14);
      }
    });
  }
  function spray(color,x,y,w,h,n=42,r=2.7) {
    for(let i=0;i<n;i++){
      const a=rand()*PI*2, d=rand();
      const size=.26+rand()**4*r;
      dot(color,x+w*d*cos(a),y+h*d*sin(a),size,size*(.4+rand()));
    }
  }
  function drip(c,x,y,len) {
    line(c,1+rand()*3,[x,y,x+wobble(2),y+len*.7,x+1,y+len]);
    dot(c,x+1,y+len,2,4);
  }
  function cross(c,x,y,w,s) {
    line(c,w,[x-s,y-s,x+s*.88,y+s]);
    line(c,w,[x+s*1.2,y-s*.92,x-s,y+s*.88]);
  }
  function arrow(c,w,path) {
    line(c,w,path);
    const [u,v,x,y]=path.slice(-4);
    at(x,y,Math.atan2(y-v,x-u),()=>line(c,w,[-22,-13,2,0,-20,9]));
  }
  function hatch(c,w,x,y,n,d,h) {
    for(let j=0;j<n;j++) line(c,w,[x+j*d,y+wobble(5),x+j*d-6+wobble(6),y+h+wobble(7)]);
  }
  function coil(c,w,x,y,r,h,n) {
    const p=[];
    for(let i=0;i<n*17;i++){
      const t=i*.37;
      p.push(x+r*(.7+rand()*.31)*cos(t)+i*11/17,y+h*sin(t)+wobble(6)-i*.21);
    }
    line(c,w,p);
  }

  // Letterforms for the painted wordmark. Each stroke is drawn with the same
  // dry brush as the two panels.
  const letters={
    B:[68, [7,0,8,52,5,105], [-1,6,16,1,35,1,49,6,54,17,47,28,33,39,8,47,31,45,53,50,61,61,57,77,45,89,22,97,3,99]],
    E:[58,[55,3,30,2,7,5,5,53,5,96,33,98,57,94],[1,50,29,49,47,46]],
    R:[67,[6,1,8,55,6,101],[3,7,30,3,50,6,57,17,54,31,39,44,8,51,27,56,64,100]],
    K:[66,[5,0,6,32,4,103],[61,-2,35,26,6,56,20,47,40,74,67,101]],
    Y:[69,[0,-2,18,30,33,53,50,28,66,0],[34,47,32,66,32,104]],
    I:[21,[10,1,8,55,10,99]],
    L:[53,[6,-2,6,54,5,98,51,95]],
    M:[82,[1,103,6,51,8,2,27,46,38,70,56,33,70,0,75,61,78,100]],
    A:[70,[1,102,16,51,34,0,50,51,66,100], [10,69,56,65]],
    Z:[62,[1,6,33,1,60,4,3,97,32,97,62,94]]
  };
  function name() {
    return sheet(866,168,()=>{
      let x=24;
      for(const [i,ch] of Array.from('BERK YILMAZ').entries()){
        if(ch===' '){ x+=35; continue; }
        const [width,...paths]=letters[ch];
        at(x,29+wobble(5),wobble(.054),()=>{
          pen.transform(1,wobble(.03),-.038,.99+wobble(.064),0,0);
          for(const path of paths) {
            line(ink,16+wobble(2),path);
            line(ink,2.8,path.map(p=>p+wobble(10)));
            if(i%2===0) line(ink,1.6,path.map(p=>p+wobble(12)));
          }
        });
        x+=width+(ch==='Y'?13:20);
      }
      spray(ink,195,122,37,27,21,2);
      spray(ink,769,39,60,32,16,1.5);
      line(ink,2,[19,146,78,140,299,144,337,142]);
      line(ink,4,[392,151,613,143,756,145,833,132]);
      line(ink,1.5,[535,154,709,148,804,152]);
    },932);
  }
  // Orbital charts and machine.
  function signal([charcoal,gray,silver]){
    return sheet(470,710,()=>{
      paint(silver,336,12,190,213,.08);
      paint(gray,202,212,342,221,-.12);
      paint(gray,245,427,286,136,.16);
      paint(silver,122,537,358,94,-.13);
      paint(charcoal,359,602,192,131,-.13);
      for(let i=0;i<12;i++) drip(gray,205+rand()*168,424,84+rand()*199);
      spray(gray,215,242,133,135,94,5);
      spray(ink,423,581,157,157,154,4);
      spray(ink,149,488,93,97,93,3);
      spray(silver,349,53,116,112,85,4);
      loop(ink,2.2,323,350,306,121,-.87,1.12);
      loop(ink,2.8,325,346,280,96,-.96,1.17);
      loop(ink,1.5,310,333,233,216,-.58);
      loop(ink,1.5,321,372,206,205,0);
      line(ink,4,[85,79,136,132,188,110,222,152,249,145]);
      line(ink,2,[75,104,111,77,143,137,177,148]);
      cross(ink,278,82,9,26);
      cross(ink,325,118,6,16);
      cross(charcoal,190,66,4,10);
      coil(ink,2,380,55,29,51,8);
      line(ink,6,[444,128,427,49,472,73,393,109,457,47,440,129]);
      hatch(ink,3,127,211,5,8,14);
      arrow(ink,4,[339,671,299,658,201,676,144,651,122,590]);
      line(charcoal,7,[73,573,128,526,118,555,187,516,164,549]);
      coil(ink,3,243,598,38,33,8);
      line(ink,4,[202,592,355,561,179,607]);
      for(let i=0;i<4;i++) cross(ink,221+i*29,648,3.2,8);
      hatch(paper,4,382,665,8,10,40);
      line(ink,12,[349,727,382,636,405,663,458,605,437,688,488,639]);
      loop(ink,4,143,439,21,22,.34,1.48);
      dot(charcoal,142,438,11);
      at(151,270,-.16,()=>{
        for(let i=0;i<9;i++){
          let a=i*PI*2/9;
          line(ink,3.8,[cos(a)*10,sin(a)*9,cos(a)*(28+rand()*17),sin(a)*39]);
        }
        dot(ink,0,0,13);
      });
    },49);
  }

  function satellite([charcoal,gray,silver]) {
    // Include both solar panels even when the craft leaves the page edge.
    return sheet(610,710,()=>{
      at(317,367,-.44,()=>{
        // Wires and aerials.
        line(ink,7,[0,-72,1,-201,-26,-227]);
        line(ink,3,[32,-72,57,-178,80,-172]);
        line(ink,4,[53,-59,123,-140,161,-138]);
        loop(ink,4,-26,-226,9,10,0);
        dot(ink,82,-172,6);
        for(let j=0;j<3;j++) line(ink,3,[53+j*14,-205-j*7,77+j*18,-198-j*12,97+j*22,-180-j*10,101+j*23,-161-j*11]);
        line(ink,7,[-216,5,207,5]);
        line(ink,5,[-210,23,221,17]);
        for(const dir of [-1,1]){
          pen.save();
          pen.scale(dir,1);
          const panel=[76,-38,216,-45,215,48,79,57,76,-38];
          fill(ink,panel);
          line(ink,7,panel);
          line(paper,3.6,[81,-32,209,-39,204,42,82,51,81,-32]);
          line(charcoal,7,[89,-24,199,-31,197,35,91,41,89,-24]);
          for(let j=0;j<7;j++) line(paper,j===3?5:1.8,[98+16*j,-34,96+16*j,51]);
          for(let j=0;j<4;j++) line(paper,2.5,[73,-13+16*j,215,-21+16*j]);
          line(ink,2,[72,70,227,49,225,-51,85,-49]);
          pen.restore();
        }
        // Hand-cut main chassis.
        const body=[-59,-71,31,-80,60,-56,63,66,19,89,-58,68,-59,-71];
        fill(silver,body);
        line(ink,9,body);
        line(ink,3,body.map(v=>v+wobble(10)));
        fill(ink,[19,-51,57,-58,59,64,21,81]);
        hatch(paper,2.7,33,-43,4,7,100);
        line(ink,6,[-57,-73,16,-52,62,-55,25,-77]);
        line(ink,5,[17,-53,17,82]);
        fill(paper,[-49,-43,8,-31,9,55,-47,49]);
        loop(ink,5,-20,-6,25,26,.09,1.24);
        loop(charcoal,5,-20,-6,15,17,0,1.45);
        dot(ink,-18,-5,8);
        line(ink,5,[-41,32,8,40]);
        cross(ink,-24,54,3,6);
        line(ink,7,[-18,81,-18,108,11,120,19,87]);
        line(paper,3,[-8,82,4,101]);
        // Parabolic antenna.
        at(-14,-84,-.5,()=>{
          fill(paper,[-65,-57,59,-52,41,-13,4,3,-43,-11]);
          line(ink,6,[-67,-59,-55,-30,-37,-11,0,4,27,-2,48,-19,61,-49]);
          loop(ink,5,-4,-54,65,15,.07);
          line(ink,4,[-47,-54,-11,-111,37,-53]);
          line(ink,4,[0,-53,-11,-111]);
          dot(gray,-11,-112,9);
          loop(ink,4,-11,-112,11,11,0);
          hatch(ink,3,-19,-34,7,9,25);
        });
        line(ink,5,[-61,71,-117,145,-147,129]);
        arrow(ink,4,[58,73,103,117,71,156,129,183]);
        line(paper,5,[-17,141,20,153,37,132,76,144]);
        line(ink,7,[-33,113,-68,158,-43,151,-106,214]);
        line(ink,2,[9,113,-11,187,13,179,-13,247]);
      });
      spray(ink,246,458,57,62,47,3);
    },329);
  }
  function poster(kind) {
    return sheet(420,525,()=>{
      const pale=kind==='space' || kind==='bridge';
      const black=pale?paper:ink;
      const [charcoal,gray,silver]=graphite;
      if(kind==='sentinel') {
        paint(paper,38,269,367,94,-.21);
        line(gray,18,[5,364,115,345,155,400,378,307,296,389,191,409]);
        spray(ink,393,277,52,99,130,3);
        cross(ink,336,93,6,19);
        cross(ink,378,86,4,11);
        coil(ink,3,-8,489,39,52,13);
        line(charcoal,11,[-12,421,106,487,90,445,160,514]);
        arrow(ink,2.5,[213,477,297,464,313,426]);
      } else if(kind==='space') {
        spray(paper,210,318,285,225,380,2.7);
        paint(ink,-32,343,489,69,-.24);
        line(gray,9,[7,495,78,443,73,476,135,407]);
        arrow(black,3,[329,57,345,120,375,141]);
        loop(silver,4,361,467,66,69,.05,1.2);
        hatch(black,4,47,467,6,10,22);
      } else if(kind==='vision'){
        paint(paper,-6,242,394,127,.08);
        line(silver,25,[59,320,307,252,277,284,390,243]);
        line(charcoal,13,[340,18,295,96,317,80,304,138,387,65]);
        spray(ink,62,413,131,84,175,3);
        loop(ink,3,360,65,78,42,-.67,1.16);
        cross(black,169,453,5,14);
        cross(black,218,467,4,12);
        cross(black,266,472,3,13);
      } else {
        paint(charcoal,56,207,357,112,-.12);
        coil(gray,9,80,376,70,44,25);
        arrow(black,6,[357,52,306,102,366,88,319,141]);
        hatch(silver,7,28,429,9,12,81);
      }
      spray(black,391,151,62,71,61);
      line(black,2,[27,123,109,120,178,122,204,119]);
    },442);
  }
  return { signal: () => signal(graphite), satellite: () => satellite(graphite), name, ink, paper, poster };
})();
