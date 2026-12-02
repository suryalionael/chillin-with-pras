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
 * Index of the photo shown big under the title (-1 for none): only a photo
 * that is the very first block, which is exactly where the old site showed it
 * too. A photo anywhere else stays where it was placed. Photos that sat beside
 * the text or belong to a slideshow keep their own layout.
 */
export function heroIndex(blocks: { type: string; float?: string; slider?: boolean }[]): number {
  const b = blocks[0];
  return b && b.type === 'img' && !b.float && !b.slider ? 0 : -1;
}
