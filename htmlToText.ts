import { htmlToText } from 'html-to-text';
export const htmlToPlain = (htmlOrText: string) =>
  htmlToText(htmlOrText, { wordwrap: 130, selectors: [{ selector: 'a', options: { hideLinkHrefIfSameAsText: true } }] });
