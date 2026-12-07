import { DOC_PAGES_PART1 } from './docsPart1.js';
import { DOC_PAGES_PART2 } from './docsPart2.js';
import type { DocPage } from './types.js';

export type { DocPage, DocSection } from './types.js';

export const DOC_PAGES: DocPage[] = [...DOC_PAGES_PART1, ...DOC_PAGES_PART2];

export const DOC_GROUPS: Array<DocPage['group']> = [
  'Getting Started',
  'Architecture & Security',
  'API & Operations',
  'Project',
];

export function findDocPage(slug: string): DocPage | undefined {
  return DOC_PAGES.find((p) => p.slug === slug);
}
