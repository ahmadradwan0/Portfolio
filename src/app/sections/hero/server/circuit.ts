type Point = [number, number];

const ink = { live: '#74e3ff', light: '#e4feff', flare: '#005bff', hot: '#03c9ff' };
const intensity = .85;
const turn = Math.PI * 2;
const fraction = (n: number) => n - Math.floor(n);

function smooth(n: number): number {
  const t = Math.min(1, Math.max(0, n));
  return t * t * (3 - 2 * t);
}

// Distances and unit vectors in the original 1254px artwork keep pulses at constant speed through bends.
function trace(speed: number, phase: number, strength: number, points: Point[]) {
  let length = 0;
  const segments = points.slice(1).map(([toX, toY], i) => {
    const [x, y] = points[i];
    const start = length;
    const size = Math.hypot(toX - x, toY - y);
    length += size;
    return { x, y, start, end: length, dx: (toX - x) / size, dy: (toY - y) / size };
  });
  return { segments, length, period: (length + 108) / speed, phase, strength };
}

const traces = [
  trace(338, .14, 1, [[92,550],[104,563],[133,577],[554,766],[586,778],[627,783],
    [664,779],[697,767],[1121,582],[1150,569],[1163,554]]),
  trace(291, .48, .55, [[1078,698],[880,782],[693,863],[658,873],[619,878],[578,871],[525,850],[123,674]]),
  trace(181, .01, .82, [[304,648],[394,612],[394,591],[446,570]]),
  trace(212, .39, .95, [[534,579],[484,600],[484,651],[392,692],[392,754],[521,813]]),
  trace(215, .72, .6, [[215,611],[331,560],[378,560],[397,568],[448,546]]),
  trace(242, .04, 1, [[642,764],[642,750],[761,698],[836,698],[915,663],[915,656],[973,631],[973,570],[866,522]]),
  trace(204, .65, .75, [[1039,687],[1039,702],[909,760],[872,741],[701,816],[701,844]]),
  trace(194, .29, .83, [[849,619],[811,635],[751,658],[751,669],[623,729],[603,749],[562,767]]),
  trace(187, .92, .58, [[178,677],[281,723],[281,743],[351,774],[489,833]]),
];

const pins: Point[] = [
  [285,607],[310,598],[336,588],[363,576],[546,670],[571,662],[596,651],[620,642],
  [642,633],[664,623],[684,630],[704,639],[722,648],[546,671],[585,695],[605,699],
  [626,686],[652,675],[674,667],[701,659],[833,661],[857,651],[884,641],[994,541],
  [1019,550],[1040,560],[174,675],[284,713],[502,811],[522,817],[703,829],[722,818],
];
const leds: Point[] = [[409,1093],[445,1107],[480,1122],[515,1137]];

const faces = [false, true].map(right => ({
  slope: right ? -.428 : .428,
  phase: right ? .48 : 0,
  bits: Array.from({ length: 26 }, (_, i) => {
    const u = i / 25;
    const x = right ? 683 + u * 444 : 142 + u * 410;
    return { x, y: 836 - .43 * Math.abs(x - 618), position: right ? 1 - u : u };
  }),
}));

function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha: number) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, color);
  gradient.addColorStop(.28, color + '95');
  gradient.addColorStop(1, color + '00');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha: number) {
  const circle = new Path2D();
  circle.arc(x, y, r, 0, turn);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fill(circle);
}

function pulse(ctx: CanvasRenderingContext2D, route: ReturnType<typeof trace>, seconds: number) {
  const { length, period, phase, strength, segments } = route;
  const head = fraction(seconds / period + phase) * (length + 108);
  const power = smooth(head / 42) * smooth((length + 104 - head) / 102) * strength * intensity;
  if (power < .02) return;

  const tail = head - 111;
  let tipX = 0, tipY = 0;
  const path = new Path2D();
  for (const { x, y, start, end, dx, dy } of segments) {
    if (head < start || tail > end) continue;
    const from = Math.max(0, tail - start);
    const to = Math.min(head, end) - start;
    path.moveTo(x + from * dx, y + from * dy);
    tipX = x + to * dx;
    tipY = y + to * dy;
    path.lineTo(tipX, tipY);
  }

  const shine = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, 100);
  shine.addColorStop(0, ink.light);
  shine.addColorStop(.25, ink.live + 'dc');
  shine.addColorStop(1, ink.hot + '00');
  ctx.strokeStyle = shine;
  ctx.lineWidth = 13;
  ctx.globalAlpha = power * .28;
  ctx.stroke(path);
  ctx.lineWidth = 4.6;
  ctx.globalAlpha = power;
  ctx.stroke(path);
  if (head < length) {
    glow(ctx, tipX, tipY, 29, ink.hot, .83 * power);
    dot(ctx, tipX, tipY, 4.5, ink.light, power);
  }
}

function drawBits(ctx: CanvasRenderingContext2D, seconds: number) {
  ctx.font = '600 25px ui-monospace, "SFMono-Regular", Consolas, "Liberation Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ink.live;
  const shift = Math.floor(seconds * 3.3);
  for (const { slope, phase, bits } of faces) {
    const head = fraction(seconds * .306 + phase) * 1.49 - .22;
    for (let i = 0; i < bits.length; i++) {
      const { x, y, position } = bits[i];
      const d = head - position;
      if (d < -.08 || d > .39) continue;
      ctx.save();
      ctx.transform(1, slope, 0, 1, x, y);
      ctx.globalAlpha = smooth((d + .08) / .11) * smooth((.39 - d) / .32) * intensity * .89;
      ctx.fillText((i + shift) % 3 === 1 ? '1' : '0', 0, 0);
      ctx.restore();
    }
  }
}

export function drawCircuit(ctx: CanvasRenderingContext2D, seconds: number): void {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (const route of traces) pulse(ctx, route, seconds);
  for (let i = 0; i < pins.length; i++) {
    const [x, y] = pins[i];
    const phase = fraction(seconds * .56 + i * .371);
    const power = Math.min(1, 1.045 - Math.abs(phase - .47) * 7) * intensity;
    if (power < .06) continue;
    glow(ctx, x, y, 18, ink.hot, power * .83);
    dot(ctx, x, y, 4.2, ink.light, power);
  }
  drawBits(ctx, seconds);

  ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < leds.length; i++) {
    const [x, y] = leds[i];
    const angle = fraction(seconds * .43 - i * .128) * turn;
    const power = Math.min(1, .08 + .91 * Math.max(0, Math.cos(angle)) ** 7
      + .44 * Math.max(0, Math.cos(angle * 2.15 + .8)) ** 11);
    glow(ctx, x, y, 34 + power * 8, ink.flare, .22 + power * .55);
    dot(ctx, x, y, 7, ink.flare, .72);
    glow(ctx, x, y, 16, ink.hot, power);
    dot(ctx, x, y, 4.9, ink.light, power);
  }
  ctx.restore();
}
