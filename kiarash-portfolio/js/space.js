/* Space background: parallax starfield, constellations and shooting stars on a fixed canvas. */
(function () {
  'use strict';

  var c = document.getElementById('gl');
  if (!c || !c.getContext) return;

  var x = c.getContext('2d');
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var D = Math.min(window.devicePixelRatio || 1, 2);

  var W = 0, H = 0, mx = 0, my = 0, sx = 0, sy = 0;
  var frame = 0, nextShoot = 3, shoot = null, col = '238,238,238';
  var stars = [], lines = [];
  var DEPTH = [6, 14, 26];          // mouse parallax per layer (px)
  var SCROLL = [.03, .07, .14];     // scroll parallax per layer
  var ALPHA = [.35, .65, 1];

  function seed() {
    stars = [];
    var n = Math.round(W * H / 5000), i;
    for (i = 0; i < n; i++) {
      var q = Math.random();
      stars.push({
        x: Math.random(), y: Math.random(),
        z: q < .62 ? 0 : q < .92 ? 1 : 2,
        r: Math.random() * .9 + .4,
        ph: Math.random() * 6.28, sp: .5 + Math.random() * 1.6
      });
    }
    // link each bright star to its two nearest bright neighbours
    lines = [];
    var bright = stars.filter(function (s) { return s.z === 2; });
    bright.forEach(function (a, i) {
      var near = [];
      bright.forEach(function (b, j) {
        if (i === j) return;
        var d = Math.hypot((a.x - b.x) * W, (a.y - b.y) * H);
        if (d < W * .17 && d > 24) near.push([d, b]);
      });
      near.sort(function (p, q) { return p[0] - q[0]; });
      near.slice(0, 2).forEach(function (q) { lines.push([a, q[1]]); });
    });
  }

  function resize() {
    var nw = c.clientWidth, nh = c.clientHeight;
    // ignore small height changes (mobile address bar) so stars don't jump while scrolling
    if (stars.length && nw === W && Math.abs(nh - H) < 150) return;
    W = nw; H = nh;
    c.width = W * D; c.height = H * D;
    x.setTransform(D, 0, 0, D, 0, 0);
    seed();
  }

  function wrap(v) { return ((v % H) + H) % H; }

  function readColor() {
    var v = getComputedStyle(root).getPropertyValue('--ink-rgb').trim();
    if (/^\d{1,3},\s*\d{1,3},\s*\d{1,3}$/.test(v)) col = v;   // only ever use a validated "r,g,b"
  }

  function draw(ts) {
    var t = ts / 1000, y = window.scrollY;
    if (frame++ % 40 === 0) readColor();
    sx += (mx - sx) * .04;
    sy += (my - sy) * .04;
    x.clearRect(0, 0, W, H);

    x.lineWidth = .6;
    x.strokeStyle = 'rgba(' + col + ',.11)';
    x.beginPath();
    lines.forEach(function (l) {
      var y1 = wrap(l[0].y * H - sy * DEPTH[2] - y * SCROLL[2]);
      var y2 = wrap(l[1].y * H - sy * DEPTH[2] - y * SCROLL[2]);
      if (Math.abs(y1 - y2) > H / 2) return;
      x.moveTo(l[0].x * W - sx * DEPTH[2], y1);
      x.lineTo(l[1].x * W - sx * DEPTH[2], y2);
    });
    x.stroke();

    stars.forEach(function (s) {
      var px = s.x * W - sx * DEPTH[s.z];
      var py = wrap(s.y * H - sy * DEPTH[s.z] - y * SCROLL[s.z]);
      var a = ALPHA[s.z] * (.62 + .38 * Math.sin(t * s.sp + s.ph));
      var z = s.r * (.8 + s.z * .5);
      x.fillStyle = 'rgba(' + col + ',' + a + ')';
      x.fillRect(px, py, z, z);
      if (s.z === 2) {                                   // cross flare on bright stars
        x.strokeStyle = 'rgba(' + col + ',' + a * .5 + ')';
        x.beginPath();
        x.moveTo(px - 5, py + z / 2); x.lineTo(px + 5 + z, py + z / 2);
        x.moveTo(px + z / 2, py - 5); x.lineTo(px + z / 2, py + 5 + z);
        x.stroke();
      }
    });

    if (!shoot && t > nextShoot) {
      shoot = { x: Math.random() * W * .7, y: Math.random() * H * .4, vx: 6 + Math.random() * 3, vy: 2.6 + Math.random() * 1.5, l: 0 };
    }
    if (shoot) {
      shoot.x += shoot.vx; shoot.y += shoot.vy; shoot.l++;
      var fade = Math.sin(Math.min(1, shoot.l / 55) * Math.PI);
      var tx = shoot.x - shoot.vx * 14, ty = shoot.y - shoot.vy * 14;
      var g = x.createLinearGradient(shoot.x, shoot.y, tx, ty);
      g.addColorStop(0, 'rgba(' + col + ',' + fade + ')');
      g.addColorStop(1, 'rgba(' + col + ',0)');
      x.strokeStyle = g; x.lineWidth = 1.2;
      x.beginPath(); x.moveTo(shoot.x, shoot.y); x.lineTo(tx, ty); x.stroke();
      if (shoot.l > 55) { shoot = null; nextShoot = t + 5 + Math.random() * 5; }
    }

    if (!reduce) requestAnimationFrame(draw);
  }

  addEventListener('resize', resize);
  addEventListener('mousemove', function (e) {
    mx = e.clientX / window.innerWidth - .5;
    my = e.clientY / window.innerHeight - .5;
  }, { passive: true });

  resize();
  draw(0);
})();
