type Focus = { x: number; y: number; strength: number };

const side = 1254;
const textureSize = 754;
const grid = 128;
const cellSize = side / grid;
const glyphs = '01A:=+0110F#%{}10<//>0_1B@';
const sparks = Array.from({ length: 64 }, (_, i) => {
  const t = i / 63;
  return `rgb(${110 + 133 * t * t}, ${157 + 98 * t * (2 - t)}, 255)`;
});

const fraction = (x: number) => x - Math.floor(x);
const seedAt = (x: number, y: number) => fraction(Math.sin(53.258 * x + 16.7 * y + 3.13) * 42941.95);
const clamp = (x: number) => Math.max(0, Math.min(1, x));
function smooth(x: number): number {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
}

function layer(size: number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  return canvas.getContext('2d')!;
}

// Keep the original shading, symbol and circuit traces under the characters.
function blueTexture(image: HTMLImageElement) {
  const ctx = layer(textureSize);
  ctx.drawImage(image, 0, 0, textureSize, textureSize);
  const sheet = ctx.getImageData(0, 0, textureSize, textureSize);
  const pixels = sheet.data;
  const lid = [16, 50, 124], face = [11, 34, 83], chip = [0, 37, 128], logo = [12, 96, 215];
  for (let i = 0; i < pixels.length; i += 4) {
    if (!pixels[i + 3]) continue;
    const x = (i / 4 % textureSize + .5) * side / textureSize;
    const y = (Math.floor(i / 4 / textureSize) + .5) * side / textureSize;
    const h = y + .417 * Math.max(0, Math.abs(x - 620) - 31);
    const board = h > 593 && h < 895;
    const blue = pixels[i + 2] - pixels[i] > 92;
    const silver = h < 485 || (h > 895 && h < 1075);
    const color = board ? chip : h < 485 && blue ? logo : silver ? lid : face;
    const rim = (!board && blue) || Math.abs(h - 603) < 4 || Math.abs(h - 896) < 4 || Math.abs(h - 1075) < 3;
    const luma = (.21 * pixels[i] + .58 * pixels[i + 1] + .21 * pixels[i + 2]) / 255;
    const light = board ? .53 + Math.min(1.15, luma * 1.47) : .48 + luma * .69;
    pixels[i] = color[0] * light + (rim ? 2 : 0);
    pixels[i + 1] = color[1] * light + (rim ? 20 : 0);
    pixels[i + 2] = color[2] * light + (rim ? 24 : 0);
  }
  ctx.putImageData(sheet, 0, 0);
  return { canvas: ctx.canvas, pixels };
}

// Projected top and bottom, line slope, glyph skew and vertical scale.
// A zero slope denotes a vertical band that folds around the front corner.
const bands = [
  [0, 481, -.393, .48, .87], [481, 603, 0, 0, 1],
  [603, 777, .427, -.45, .88], [777, 900, 0, 0, 1],
  [900, 1077, -.41, .455, .87], [1077, Infinity, 0, 0, 1],
];

function mapCharacters(pixels: Uint8ClampedArray, step: number) {
  const characters = [];
  for (const [band, [top, bottom, pitch, skew, scale]] of bands.entries()) {
    const spacing = step * (pitch ? 1.46 : 1.55);
    for (let col = -30; col <= 30; col++) {
      const x = 621 + (col + .5) * step;
      if (x < 53 || x > 1190) continue;
      const pixelX = Math.floor(x * textureSize / side);
      const slope = pitch || (x < 620 ? .435 : -.435);
      const origin = top + (pitch ? 0 : 17) + (x - 621) * slope;
      const corner = .423 * Math.max(0, Math.abs(x - 620) - 29);
      const first = Math.ceil((Math.max(35, top + 3 - corner) - origin) / spacing);
      const last = Math.floor((Math.min(1235, bottom - 4 - corner) - origin) / spacing);
      for (let row = first; row <= last; row++) {
        const y = origin + row * spacing;
        const i = 4 * (pixelX + Math.floor(y * textureSize / side) * textureSize);
        if (pixels[i + 3] < 196) continue;
        const seed = seedAt(x, y);
        characters.push({
          x, y, slope, skew, scale, seed,
          cell: Math.floor(y / cellSize) * grid + Math.floor(x / cellSize),
          logo: band === 0 && pixels[i + 2] > 165,
          rate: 5.7 * (.21 + seed * .68),
          start: Math.floor(seed * 1347 + row * 53 + 2000),
          sweepRate: .8 + seedAt(row, 3) * .6,
          sweepOffset: seedAt(row, 17) + col * (band === 2 || band === 5 ? .043 : -.043),
          rollOffset: -row * .076 + seed * .05 - col * .002,
        });
      }
    }
  }
  return characters;
}

export function createAsciiReveal(image: HTMLImageElement) {
  const step = Math.max(20, 21.4 * 370 / Math.max(295, image.clientWidth || 370));
  const { canvas, pixels } = blueTexture(image);
  const characters = mapCharacters(pixels, step);
  const mask = layer(grid);
  const alpha = mask.createImageData(grid, grid);
  const trail = new Float32Array(grid * grid);
  const power = new Float32Array(grid * grid);
  const cells = Array.from({ length: grid * grid }, (_, i) => {
    const x = (i % grid + .5) * cellSize;
    const y = (Math.floor(i / grid) + .5) * cellSize;
    const warp = .043 * Math.sin(x * .041 + y * .013) + .037 * Math.cos(y * .049 - x * .031);
    return { x, y, warp: warp + (seedAt(x, y) - .5) * .12, travel: y + .417 * Math.abs(x - 620) };
  });
  let previous = -Infinity;

  return (ctx: CanvasRenderingContext2D, seconds: number, focus: Focus, pulseAge: number, speed: number): void => {
    const sweeping = pulseAge >= 0 && pulseAge < 1.82;
    if (!sweeping && focus.strength <= .002) {
      previous = -Infinity;
      return;
    }

    // The pointer, its short trail and the traveling wave run in real time.
    const decay = seconds >= previous ? Math.exp((previous - seconds) / .31) : 0;
    previous = seconds;
    const head = 1132 * pulseAge - 210;
    for (let i = 0; i < cells.length; i++) {
      const { x, y, warp, travel } = cells[i];
      const distance = ((x - focus.x) ** 2 + ((y - focus.y) * 1.05) ** 2) / (342 * 342);
      const hover = focus.strength > 0 ? smooth(1.18 - distance + warp) : 0;
      trail[i] = Math.max(hover, trail[i] * decay);
      const delta = head - travel;
      const wave = sweeping ? smooth((delta + 106) / 147) * smooth((409 - delta) / 354) : 0;
      power[i] = Math.max(trail[i] * focus.strength, wave);
      alpha.data[i * 4 + 3] = 249 * smooth(power[i] * 1.08);
    }
    mask.putImageData(alpha, 0, 0);
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(canvas, 0, 0, side, side);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(mask.canvas, 0, 0, side, side);
    ctx.globalCompositeOperation = 'source-over';

    const time = seconds * speed;
    const base = ctx.getTransform();
    ctx.font = `600 ${step * 1.4}px ui-monospace, "SFMono-Regular", Consolas, "Liberation Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const c of characters) {
      const value = power[c.cell];
      if (value < .047) continue;
      const sweep = fraction(time * c.sweepRate + c.sweepOffset);
      const streak = (1 - 2 * Math.abs(sweep - .5)) ** 4;
      const roll = fraction(time * .79 + c.rollOffset);
      const shimmer = .48 * smooth(1 - Math.abs(roll - .54) * 6.5) + .76 * streak;
      // Only the staggered clock changes the glyph. Shimmer changes its light.
      const phase = time * c.rate + c.seed * 11;
      const glyph = (c.start + Math.floor(phase) * 7) % glyphs.length;
      const light = clamp(value * .47 + shimmer + c.seed * .3 + (c.logo ? .19 : 0) - .07);
      const opacity = clamp(.44 + .35 * c.seed + shimmer + (c.logo ? .25 : 0));
      ctx.globalAlpha = opacity * smooth((value - .045) * 2.62) * (1 - .2 * (2 * fraction(phase) - 1) ** 2);
      ctx.fillStyle = sparks[Math.round(light * 63)];
      ctx.setTransform(base);
      ctx.transform(1, c.slope, c.skew, c.scale, c.x, c.y);
      ctx.fillText(glyphs[glyph], 0, 0);
    }
    ctx.restore();
  };
}
