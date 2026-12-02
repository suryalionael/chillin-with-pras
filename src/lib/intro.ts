// Which text sits under an article's title as its italic intro, and which
// body paragraph (if any) was lifted out to serve as it. Shared by the public
// page (ArticlePage.astro) and the admin Preview so the two always agree.
//
// The intro comes ONLY from a subtitle. With none (always the case for archived
// articles, which have no subtitle field), there's no intro and the first
// paragraph stays in the body as a normal paragraph.

interface IntroBlock {
  type: string;
  text?: string;
  subhead?: boolean;
}

export interface IntroResult<B> {
  /** Text for the intro slot ('' when there is none). */
  intro: string;
  /** The body, unchanged. */
  blocks: B[];
  /** First plain paragraph, for meta descriptions when there's no intro. */
  firstParagraph: string;
}

const isPlainParagraph = (b: IntroBlock, dateline: string) =>
  b.type === 'p' && !b.subhead && b.text !== dateline;

export function pickIntro<B extends IntroBlock>(
  subtitle: string,
  blocks: B[],
  dateline: string,
): IntroResult<B> {
  const firstIdx = blocks.findIndex((b) => isPlainParagraph(b, dateline));
  const firstParagraph = firstIdx >= 0 ? (blocks[firstIdx].text ?? '') : '';
  const fromSubtitle = (subtitle ?? '').trim();
  return { intro: fromSubtitle, blocks, firstParagraph };
}

/**
 * Index of the photo shown big under the title (-1 for none). Archived
 * articles use their first photo near the top; admin stories only use a photo
 * placed before any text, so a photo after paragraph two stays where it was put.
 */
export function heroIndex(source: 'legacy' | 'cms', blocks: { type: string }[]): number {
  const i = blocks.findIndex((b) => b.type === 'img');
  return i >= 0 && i <= (source === 'cms' ? 0 : 8) ? i : -1;
}
