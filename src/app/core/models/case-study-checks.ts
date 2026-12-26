import { BacktestExample, CaseStudy, CaseStudiesContent, StudyDemo } from './case-study.model';
import { hasText } from './content-checks';

export function validCaseStudies(data: CaseStudiesContent): boolean {
  const labels = [data.linkLabel, data.backLabel, data.nextLabel, data.sectionLabel,
    data.challengeLabel, data.approachLabel, data.flowLabel, data.noteLabel];
  return labels.every(hasText) && Array.isArray(data.items);
}

export function validBacktest(data?: BacktestExample): data is BacktestExample {
  return !!data && [data.title, data.caption, data.slippageLabel, data.grossLabel,
    data.costsLabel, data.netLabel].every(hasText)
    && [data.spend, data.buyPrice, data.sellPrice].every(n => Number.isFinite(n) && n > 0)
    && [data.feePercent, data.slippagePercent, data.maxSlippagePercent]
      .every(n => Number.isFinite(n) && n >= 0 && n < 100)
    && data.maxSlippagePercent > 0 && data.slippagePercent <= data.maxSlippagePercent;
}

function validDemo(demo: StudyDemo): boolean {
  if (!hasText(demo?.title) || !hasText(demo.caption)) return false;
  return Array.isArray(demo.steps) && demo.steps.length > 0 && demo.steps.every(step =>
    hasText(step?.title) && hasText(step.description) && Array.isArray(step.records)
    && (!step.image || (hasText(step.image.src) && hasText(step.image.alt)
      && (step.image.dark == null || hasText(step.image.dark))))
    && step.records.every(record => hasText(record?.label) && hasText(record.value)),
  );
}

// A broken study should not hide links to the other projects.
export function validCaseStudy(study: CaseStudy): boolean {
  if (!hasText(study?.id) || ![study.intro, study.challenge, study.approach].every(hasText)) return false;
  const { flow, demo, note } = study;
  return Array.isArray(flow) && flow.length > 0 && flow.every(stage =>
    hasText(stage?.title) && hasText(stage.detail) && hasText(stage.icon),
  ) && validDemo(demo) && hasText(note?.title)
    && Array.isArray(note.paragraphs) && note.paragraphs.length > 0 && note.paragraphs.every(hasText);
}
