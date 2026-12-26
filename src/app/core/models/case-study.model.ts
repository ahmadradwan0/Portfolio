export interface FlowStage {
  title: string;
  icon: string;
  detail: string;
}

export interface BacktestExample {
  title: string;
  caption: string;
  spend: number;
  buyPrice: number;
  sellPrice: number;
  feePercent: number;
  slippagePercent: number;
  maxSlippagePercent: number;
  slippageLabel: string;
  grossLabel: string;
  costsLabel: string;
  netLabel: string;
}

export interface StudyDemo {
  title: string;
  caption: string;
  steps: {
    title: string;
    description: string;
    records: { label: string; value: string }[];
    image?: { src: string; dark?: string; alt: string };
  }[];
}

export interface CaseStudy {
  id: string;
  intro: string;
  challenge: string;
  approach: string;
  flow: FlowStage[];
  backtest?: BacktestExample;
  demo: StudyDemo;
  note: { title: string; paragraphs: string[] };
}

export interface CaseStudiesContent {
  linkLabel: string;
  backLabel: string;
  nextLabel: string;
  sectionLabel: string;
  challengeLabel: string;
  approachLabel: string;
  flowLabel: string;
  noteLabel: string;
  items: CaseStudy[];
}
