export interface MaterialLinks {
  paper?: string;
  doi?: string;
  publisher?: string;
  pdf?: string;
  arxiv?: string;
  poster?: string;
  slides?: string;
  presentation?: string;
  github?: string;
  code?: string;
  demo?: string;
  bibtex?: string;
}

export interface Material {
  label: string;
  href: string;
  download: boolean;
}

const definitions: [keyof MaterialLinks, string, boolean][] = [
  ['paper', 'Paper on IISE', false],
  ['doi', 'Published paper (DOI)', false],
  ['publisher', 'Publication record', false],
  ['pdf', 'Paper / report', false],
  ['arxiv', 'arXiv preprint', false],
  ['poster', 'Poster', false],
  ['slides', 'Slides PDF', false],
  ['presentation', 'Download PowerPoint', true],
  ['demo', 'Interactive demo', false],
  ['github', 'Source code', false],
  ['code', 'Source code', false],
  ['bibtex', 'BibTeX', true],
];

function isGitHubProfile(href: string): boolean {
  try {
    const url = new URL(href);
    return ['github.com', 'www.github.com'].includes(url.hostname)
      && url.pathname.split('/').filter(Boolean).length === 1;
  } catch {
    return false;
  }
}

function isCurrentPage(href: string, currentPath?: string): boolean {
  if (!currentPath) return false;
  try {
    const base = 'https://josephawalton.com';
    const url = new URL(href, base);
    return url.origin === base && !url.hash && !url.search
      && url.pathname.replace(/\/$/, '') === currentPath.replace(/\/$/, '');
  } catch {
    return false;
  }
}

export function getMaterials(links: MaterialLinks, currentPath?: string): Material[] {
  const seen = new Set<string>();
  return definitions.flatMap(([key, label, download]) => {
    const href = links[key]?.trim();
    if (!href || seen.has(href) || (key === 'demo' && isCurrentPage(href, currentPath))) return [];
    seen.add(href);
    return [{ label: (key === 'github' || key === 'code') && isGitHubProfile(href) ? 'GitHub portfolio' : label, href, download }];
  });
}

export function getDocumentPreviews(links: MaterialLinks): { title: string; src: string }[] {
  const seen = new Set<string>();
  const documents: [keyof MaterialLinks, string][] = [['pdf', 'Paper / report'], ['poster', 'Poster'], ['slides', 'Presentation slides']];
  return documents.flatMap(([key, title]) => {
    const src = links[key]?.trim();
    if (!src || !/\.pdf(?:[?#]|$)/i.test(src) || seen.has(src)) return [];
    seen.add(src);
    return [{ title, src }];
  });
}
