import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ContentService } from '../../core/services/content.service';
import { SectionHeaderComponent } from '../../shared/components/section-header/section-header.component';
import { ScrollRevealDirective } from '../../shared/directives/scroll-reveal.directive';
import type { ContactItem } from '../../core/models/content.model';

type SubmitState = 'idle' | 'submitting' | 'success' | 'error';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [SectionHeaderComponent, ScrollRevealDirective],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactComponent {
  private readonly content = inject(ContentService);

  readonly data = computed(() => this.content.contact()!);
  readonly copiedItemKey = signal<string | null>(null);
  readonly submitState = signal<SubmitState>('idle');
  readonly errorMessage = signal<string>('');

  async onItemAction(item: ContactItem): Promise<void> {
    if (item.action === 'copy') {
      try {
        await navigator.clipboard.writeText(item.value);
        this.copiedItemKey.set(item.label);
        setTimeout(() => this.copiedItemKey.set(null), 2000);
      } catch {
        /* clipboard denied — ignore */
      }
    } else if (item.action === 'open' && item.href) {
      window.open(item.href, '_blank', 'noopener,noreferrer');
    }
  }

  async onFormSubmit(event: Event): Promise<void> {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const url = this.data().formspreeUrl;

    if (!url || url.startsWith('TODO:')) {
      this.errorMessage.set('Contact form is not configured yet. Add your Formspree URL to contact.json.');
      this.submitState.set('error');
      return;
    }

    this.submitState.set('submitting');
    this.errorMessage.set('');

    try {
      const response = await fetch(url, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });

      if (response.ok) {
        this.submitState.set('success');
        form.reset();
      } else {
        const body = await response.json().catch(() => ({}));
        const msg = (body && Array.isArray(body.errors) && body.errors[0]?.message)
          ? body.errors[0].message as string
          : 'Something went wrong. Please try again.';
        this.errorMessage.set(msg);
        this.submitState.set('error');
      }
    } catch {
      this.errorMessage.set('Network error. Please check your connection and try again.');
      this.submitState.set('error');
    }
  }

  resetForm(): void {
    this.submitState.set('idle');
    this.errorMessage.set('');
  }
}
