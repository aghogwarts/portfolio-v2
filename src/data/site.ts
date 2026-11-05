import { frontmatter } from '../content/contact.md';

interface ContactContent {
  opening?: string;
  email?: string;
  note?: string;
  links?: {
    label: string;
    href: string;
    icon?: 'Github' | 'Linkedin' | 'Twitter';
  }[];
}

// Contact Markdown is the single source for visible links and SEO profiles.
const copy = frontmatter as ContactContent;
export const CONTACT = {
  opening: copy.opening,
  email: copy.email?.trim() ?? '',
  note: copy.note,
  links: (copy.links ?? []).filter(
    (link) => link.label?.trim() && link.href?.trim(),
  ),
};

export const SITE = {
  name: 'Ansh Goyal',
  email: CONTACT.email,
  social: CONTACT.links,
};
