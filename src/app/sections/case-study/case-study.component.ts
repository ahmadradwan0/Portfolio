import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { validBacktest } from '../../core/models/case-study-checks';
import { CaseStudy } from '../../core/models/case-study.model';
import { ContentService } from '../../core/services/content.service';
import { BacktestExampleComponent } from './backtest-example.component';
import { StudyDemoComponent } from './study-demo.component';
import { SystemFlowComponent } from './system-flow.component';

@Component({
  selector: 'app-case-study',
  standalone: true,
  imports: [RouterLink, SystemFlowComponent, BacktestExampleComponent, StudyDemoComponent],
  templateUrl: './case-study.component.html',
  styleUrl: './case-study.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CaseStudyComponent {
  private readonly content = inject(ContentService);
  readonly study = input.required<CaseStudy>();
  readonly returnState = computed(() => ({
    studyCard: 'study-link-' + this.study().id,
    projectCategory: history.state?.projectCategory,
  }));
  readonly labels = computed(() => this.content.caseStudies()!);
  readonly backtest = computed(() => {
    const example = this.study().backtest;
    return validBacktest(example) ? example : undefined;
  });
  readonly project = computed(() => this.content.projectById(this.study().id)!);
  readonly tech = computed(() => this.project().tech?.map(name => name.trim()).filter(Boolean) ?? []);
  readonly next = computed(() => {
    const { items } = this.labels();
    if (items.length < 2) return undefined;
    const index = items.findIndex(item => item.id === this.study().id);
    return this.content.projectById(items[(index + 1) % items.length].id);
  });

  constructor() {
    effect(() => this.content.applyMetadata(this.study()));
    inject(DestroyRef).onDestroy(() => this.content.applyMetadata());
  }
}
