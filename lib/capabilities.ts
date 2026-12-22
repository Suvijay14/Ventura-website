// lib/capabilities.ts

export interface Capability {
  id: string;
  article: string;
  title: string;
  description: string;
  features: string[];
  icon?: string;
}

export const capabilities: Capability[] = [
  {
    id: 'data-governance',
    article: 'Article 10(2)(f)',
    title: 'Data Governance & Bias Prevention',
    description: 'Finding protected characteristics in training code and checking whether the data was examined for bias, as Article 10 asks.',
    features: [
      'Protected characteristic identification in code and data',
      'Bias assessment in feature selection',
      'Data quality validation frameworks',
      'Dataset representativeness analysis',
      'Automated documentation of data governance practices'
    ]
  },
  {
    id: 'human-oversight',
    article: 'Article 14',
    title: 'Human Oversight Mechanisms',
    description: 'Checking how human oversight is implemented, including decision review requirements, override mechanisms, and explainability features.',
    features: [
      'Human-in-the-loop pattern detection',
      'Override mechanism validation',
      'Decision explainability implementation check',
      'Confidence threshold analysis',
      'Human oversight documentation verification'
    ]
  },
  {
    id: 'technical-documentation',
    article: 'Article 11, Annex IV',
    title: 'Technical Documentation',
    description: 'Help with drafting technical documentation covering system architecture, development methodology, and performance metrics.',
    features: [
      'Automated system architecture documentation',
      'Development methodology tracking',
      'Performance metrics extraction',
      'Known limitations identification',
      'Annex IV compliance verification'
    ]
  },
  {
    id: 'risk-management',
    article: 'Article 9',
    title: 'Risk Management',
    description: 'Tracking risk identification, assessment, and mitigation throughout the AI system lifecycle.',
    features: [
      'Automated risk identification in code',
      'Risk severity classification',
      'Mitigation measure validation',
      'Fundamental rights impact assessment',
      'Regular risk review tracking'
    ]
  },
  {
    id: 'logging-record-keeping',
    article: 'Article 12',
    title: 'Logging & Record-Keeping',
    description: 'Checking whether events are logged in a way that supports traceability and an audit trail.',
    features: [
      'Automatic event logging verification',
      'Traceability requirement checks',
      'Tamper-protection validation',
      'Audit trail completeness analysis',
      'Log retention policy compliance'
    ]
  },
  {
    id: 'transparency',
    article: 'Article 13',
    title: 'Transparency & Disclosure',
    description: 'Checking whether AI systems come with clear instructions, system characteristics, and performance level disclosures.',
    features: [
      'User instruction completeness check',
      'System capability disclosure validation',
      'Performance level documentation',
      'Limitation disclosure verification',
      'Transparency requirement tracking'
    ]
  },
  {
    id: 'accuracy-robustness',
    article: 'Article 15',
    title: 'Accuracy, Robustness & Cybersecurity',
    description: 'Checking for accuracy metrics, resilience testing, and security measures.',
    features: [
      'Accuracy metric definition validation',
      'Resilience testing verification',
      'Error handling implementation check',
      'Cybersecurity measure assessment',
      'Robustness documentation compliance'
    ]
  },
  {
    id: 'quality-management',
    article: 'Article 17',
    title: 'Quality Management System',
    description: 'Tracking the parts of a quality management system, including testing procedures, post-market monitoring, and documentation standards.',
    features: [
      'Compliance strategy documentation',
      'Testing procedure validation',
      'Post-market monitoring setup check',
      'Change management process verification',
      'Quality documentation standards compliance'
    ]
  }
];
