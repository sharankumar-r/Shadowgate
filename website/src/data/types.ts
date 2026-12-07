import type { ReactNode } from 'react';

export interface DocSection {
  id: string;
  label: string;
}

export interface DocPage {
  slug: string;
  group: 'Getting Started' | 'Architecture & Security' | 'API & Operations' | 'Project';
  title: string;
  lead: string;
  keywords: string[];
  sections: DocSection[];
  render: () => ReactNode;
}
