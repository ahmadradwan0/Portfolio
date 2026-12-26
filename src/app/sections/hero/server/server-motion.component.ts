import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone,
  afterNextRender, inject, input, signal, viewChild,
} from '@angular/core';
import { createAsciiReveal } from './ascii-reveal';
import { drawCircuit } from './circuit';

// Both effects use the coordinate system of the original square illustration.
const ART_SIZE = 1254;

@Component({
  selector: 'app-server-motion',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <canvas #overlay aria-hidden="true"></canvas>
    @if (ready() && pulseLabel()) {
      <button type="button" [attr.aria-label]="pulseLabel()" (click)="sendPulse()"></button>
    }
  `,
  styles: `
    :host, canvas, button { position: absolute; inset: 0; width: 100%; height: 100%; }
    button { border-radius: 18%; cursor: pointer; }
    @media (prefers-reduced-motion: reduce) {
      :host { display: none; }
    }
  `,
})
export class ServerMotionComponent {
  readonly image = input.required<HTMLImageElement>();
  readonly asciiSpeed = input<number>();
  readonly pulseLabel = input<string>();
  readonly ready = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly overlay = viewChild.required<ElementRef<HTMLCanvasElement>>('overlay');
  private readonly zone = inject(NgZone);
  private readonly destroy = inject(DestroyRef);
  private pulseStart = -Infinity;

  constructor() {
    afterNextRender(() => this.zone.runOutsideAngular(() => this.connect()));
  }

  sendPulse(): void {
    this.pulseStart = performance.now();
  }

  private connect(): void {
    const image = this.image();
    const canvas = this.overlay().nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const events = new AbortController();
    const options = { signal: events.signal };
    const focus = { x: 0, y: 0, strength: 0 };
    const target = { x: 0, y: 0, strength: 0 };
    const speed = this.asciiSpeed();
    const rate = typeof speed === 'number' ? Math.max(0, Math.min(1, speed)) : 0.33;
    let reveal: ReturnType<typeof createAsciiReveal> | undefined;
    let frame = 0;
    let lastPaint = 0;
    let inView = false;

    const point = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = this.host.getBoundingClientRect();
      target.x = (event.clientX - rect.left) * ART_SIZE / rect.width;
      target.y = (event.clientY - rect.top) * ART_SIZE / rect.height;
      target.strength = 1;
      if (focus.strength === 0) Object.assign(focus, { x: target.x, y: target.y });
    };
    const leave = () => { target.strength = 0; };

    const paint = (now: number) => {
      frame = requestAnimationFrame(paint);
      const elapsed = now - lastPaint;
      const pulseAge = (now - this.pulseStart) / 1000;
      const active = target.strength > 0 || focus.strength > 0 || pulseAge < 2;
      if (elapsed < (active ? 14 : 32)) return;
      lastPaint = now;

      const seconds = now / 1000;
      ctx.clearRect(0, 0, ART_SIZE, ART_SIZE);
      if (active) {
        // Tracking stays quick even when the characters change very slowly.
        const follow = 1 - Math.exp(-elapsed / 48);
        focus.x += (target.x - focus.x) * follow;
        focus.y += (target.y - focus.y) * follow;
        focus.strength += (target.strength - focus.strength) * (1 - Math.exp(-elapsed / 95));
        if (focus.strength < 0.002) focus.strength = 0;

        reveal ??= createAsciiReveal(image);
        reveal(ctx, seconds, focus, pulseAge, rate);
        ctx.globalCompositeOperation = 'destination-in';
        ctx.drawImage(image, 0, 0, ART_SIZE, ART_SIZE);
        ctx.globalCompositeOperation = 'source-over';
      }
      drawCircuit(ctx, seconds);
    };

    const update = () => {
      cancelAnimationFrame(frame);
      const visible = inView && !document.hidden && this.host.clientWidth > 0;
      if (visible && image.complete && image.naturalWidth) {
        this.ready.set(true);
        lastPaint = performance.now() - 33;
        frame = requestAnimationFrame(paint);
      } else {
        target.strength = focus.strength = 0;
        this.pulseStart = -Infinity;
      }
    };

    const resize = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      if (width > 0) {
        const pixels = Math.round(width * Math.min(2, window.devicePixelRatio));
        canvas.width = canvas.height = pixels;
        const scale = pixels / ART_SIZE;
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
      }
      update();
    });
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    resize.observe(this.host);
    visibility.observe(this.host);
    this.host.addEventListener('pointerenter', point, options);
    this.host.addEventListener('pointermove', point, options);
    this.host.addEventListener('pointerleave', leave, options);
    this.host.addEventListener('pointercancel', leave, options);
    image.addEventListener('load', update, options);
    document.addEventListener('visibilitychange', update, options);
    this.destroy.onDestroy(() => {
      cancelAnimationFrame(frame);
      events.abort();
      visibility.disconnect();
      resize.disconnect();
    });
  }
}
