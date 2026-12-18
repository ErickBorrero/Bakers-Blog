import { documentToHtmlString, type Options } from '@contentful/rich-text-html-renderer';
import { BLOCKS, INLINES, type Document, type Node } from '@contentful/rich-text-types';
import { imgUrl } from './images';

function escapeAttr(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

const options: Partial<Options> = {
  renderNode: {
    // Photos dropped into the middle of a post or recipe
    [BLOCKS.EMBEDDED_ASSET]: (node: any) => {
      const file = node.data?.target?.fields?.file;
      if (!file?.url || !String(file.contentType ?? '').startsWith('image/')) return '';
      const url = file.url.startsWith('//') ? `https:${file.url}` : file.url;
      const alt = escapeAttr(node.data.target.fields.description || node.data.target.fields.title || '');
      return `<figure class="rt-figure"><img src="${imgUrl(url, { w: 1200 })}" alt="${alt}" loading="lazy" decoding="async" /></figure>`;
    },
    // Links to another recipe or journal post ("stir in the sofrito").
    // If the linked entry isn't published yet, show just the words with no link.
    [INLINES.ENTRY_HYPERLINK]: (node: any, next: any) => {
      const target = node.data?.target;
      const slug = target?.fields?.slug;
      const type = target?.sys?.contentType?.sys?.id;
      const base = type === 'recipe' ? '/recipes/' : type === 'blogPost' ? '/journal/' : null;
      const text = next(node.content);
      return slug && base ? `<a href="${base}${escapeAttr(slug)}/">${text}</a>` : text;
    },
    // Links to other sites open in a new tab
    [INLINES.HYPERLINK]: (node: any, next: any) => {
      const href = escapeAttr(node.data.uri ?? '#');
      const external = /^https?:\/\//.test(href);
      return `<a href="${href}"${external ? ' target="_blank" rel="noopener"' : ''}>${next(node.content)}</a>`;
    },
  },
};

export function richTextToHtml(doc: Document | null | undefined): string {
  if (!doc || doc.nodeType !== 'document') return '';
  return documentToHtmlString(doc, options);
}

/** Plain text of any rich-text node. */
export function textOf(node: Node | any): string {
  if (!node) return '';
  if (node.nodeType === 'text') return node.value ?? '';
  return (node.content ?? []).map(textOf).join(node.nodeType === BLOCKS.LIST_ITEM ? ' ' : '');
}

/**
 * Turns the Instructions rich text into a list of steps for Google/Pinterest.
 * If she used a numbered or bulleted list, each list item is a step;
 * otherwise each paragraph is a step.
 */
export function extractSteps(doc: Document | null | undefined): string[] {
  if (!doc?.content) return [];
  const steps: string[] = [];
  for (const block of doc.content) {
    if (block.nodeType === BLOCKS.OL_LIST || block.nodeType === BLOCKS.UL_LIST) {
      for (const item of (block as any).content ?? []) steps.push(textOf(item));
    } else if (block.nodeType === BLOCKS.PARAGRAPH) {
      steps.push(textOf(block));
    }
  }
  return steps.map((s) => s.trim()).filter(Boolean);
}

/** True when rich text has any real words in it. */
export function hasText(doc: Document | null | undefined): boolean {
  return !!doc && textOf(doc).trim().length > 0;
}
