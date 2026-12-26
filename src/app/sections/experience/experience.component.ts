import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { hasText } from '../../core/models/content-checks';
import { ContentService } from '../../core/services/content.service';

@Component({
  selector: 'app-experience',
  standalone: true,
  templateUrl: './experience.component.html',
  styleUrl: './experience.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExperienceComponent {
  private readonly content = inject(ContentService);
  readonly data = computed(() => this.content.experience()!);
  readonly jobs = computed(() => this.data().jobs.map(job => {
    const sample = job.sample;
    const enabled = hasText(sample?.label) && hasText(sample?.href) && /^https:\/\//i.test(sample.href);
    return { ...job, sample: enabled ? sample : undefined };
  }));
}
