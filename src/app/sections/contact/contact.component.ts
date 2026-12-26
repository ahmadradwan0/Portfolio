import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, Injector,
  afterNextRender, inject, signal, viewChild,
} from '@angular/core';
import { ContentService } from '../../core/services/content.service';
import { SocialLinksComponent } from '../../shared/components/social-links/social-links.component';

type SubmitState = 'idle' | 'submitting' | 'success' | 'error';
type CopyState = 'idle' | 'copied' | 'failed';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [SocialLinksComponent],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactComponent {
  private readonly content = inject(ContentService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly focusTarget = viewChild<ElementRef<HTMLElement>>('focusTarget');
  private readonly confirmation = viewChild<ElementRef<HTMLElement>>('confirmation');
  private copyTimer?: ReturnType<typeof setTimeout>;

  readonly data = this.content.contact;
  readonly email = this.content.email;
  readonly formUrl = this.content.formUrl;
  readonly copyState = signal<CopyState>('idle');
  readonly submitState = signal<SubmitState>('idle');

  constructor() {
    this.destroyRef.onDestroy(() => clearTimeout(this.copyTimer));
  }

  async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.email());
      if (this.destroyRef.destroyed) return;

      clearTimeout(this.copyTimer);
      this.copyState.set('copied');
      this.copyTimer = setTimeout(() => this.copyState.set('idle'), 2500);
    } catch {
      clearTimeout(this.copyTimer);
      this.copyState.set('failed');
    }
  }

  setStateAndFocus(state: 'success' | 'idle'): void {
    this.submitState.set(state);
    const target = state === 'success' ? this.confirmation : this.focusTarget;
    afterNextRender(() => target()?.nativeElement.focus(), { injector: this.injector });
  }

  async onFormSubmit(event: Event): Promise<void> {
    event.preventDefault();
    const url = this.formUrl();
    const form = event.currentTarget as HTMLFormElement;
    if (!url || this.submitState() === 'submitting' || !form.reportValidity()) return;

    this.submitState.set('submitting');
    try {
      const response = await fetch(url, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (this.destroyRef.destroyed) return;
      if (response.ok) {
        form.reset();
        this.setStateAndFocus('success');
      } else {
        this.submitState.set('error');
      }
    } catch {
      this.submitState.set('error');
    }
  }
}
