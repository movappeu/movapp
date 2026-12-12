import { readdir, readFile } from 'fs/promises';
import { join } from 'path';
import type { Root } from 'mdast';
import rehypeExternalLinks from 'rehype-external-links';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';
import { getCountryVariant, Language } from './locales';
import { localizePath, withBasePath } from './sitePaths';

const wikiDirectory = join(process.cwd(), 'data', 'wiki');
const wikiFilename = /^([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/;
const wikiLink = /^(?:\.\/)?([a-z0-9]+(?:-[a-z0-9]+)*)(?:\.md)?([?#].*)?$/;

export const getWikiArticles = async () => {
  const files = await readdir(wikiDirectory);
  return files.flatMap((file) => wikiFilename.exec(file)?.[1] ?? []).sort();
};

const getWikiHref = (href: string, language: Language) => {
  const article = wikiLink.exec(href);
  if (article) {
    return withBasePath(localizePath(`/wiki/${article[1]}${article[2] ?? ''}`, language));
  }
  if (href === 'https://www.movapp.cz/uk/wiki' && getCountryVariant() === 'cs') {
    return withBasePath('/uk/wiki');
  }
  return href;
};

export const getWikiPage = async (slug: string, language: Language) => {
  const markdown = await readFile(join(wikiDirectory, `${slug}.md`), 'utf8');
  let title = slug;
  const html = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(() => (tree: Root) => {
      const updateHref = (node: { url: string }) => {
        node.url = getWikiHref(node.url, language);
      };
      visit(tree, 'link', updateHref);
      visit(tree, 'definition', updateHref);
      visit(tree, 'heading', (node) => {
        if (node.depth === 1) {
          const parts: string[] = [];
          visit(node, (part) => {
            if (part.type === 'text' || part.type === 'inlineCode') {
              parts.push(part.value);
            }
          });
          title = parts.join('') || title;
        }
      });
    })
    .use(remarkRehype)
    .use(rehypeExternalLinks)
    .use(rehypeStringify)
    .processSync(markdown)
    .toString();

  return { html, title };
};
