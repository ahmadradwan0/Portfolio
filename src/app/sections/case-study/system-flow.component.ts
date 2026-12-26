import {
  ChangeDetectionStrategy, Component, ElementRef, input, linkedSignal, viewChildren,
} from '@angular/core';
import type { FlowStage } from '../../core/models/case-study.model';

@Component({
  selector: 'app-system-flow',
  standalone: true,
  templateUrl: './system-flow.component.html',
  styleUrls: ['./system-flow.component.css', '../../shared/swap-panel.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SystemFlowComponent {
  private static sequence = 0;
  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('node');

  readonly stages = input.required<FlowStage[]>();
  readonly active = linkedSignal({ source: this.stages, computation: () => 0 });
  readonly panelId = `flow-detail-${++SystemFlowComponent.sequence}`;

  move(event: KeyboardEvent, index: number): void {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const buttons = this.buttons();
    const count = buttons.length;
    let next: number;
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowUp': next = (index + count - 1) % count; break;
      case 'ArrowRight':
      case 'ArrowDown': next = (index + 1) % count; break;
      case 'Home': next = 0; break;
      case 'End': next = count - 1; break;
      default: return;
    }
    event.preventDefault();
    this.active.set(next);
    buttons[next].nativeElement.focus();
  }
}
