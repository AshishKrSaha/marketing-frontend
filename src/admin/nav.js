import {
  FileText,
  FolderKanban,
  House,
  Images,
  Inbox,
  LayoutDashboard,
  Mail,
  Megaphone,
  MessageSquareQuote,
  Package,
  PenTool,
  Settings,
  ShoppingCart,
  Store,
  Tags,
  Users,
  Video,
  Wrench,
  Youtube,
} from 'lucide-react';

// One definition of the admin's pages, used by the top navigation and the command palette.
// `count` reads the live stats; `addable` pages get an "Add …" palette action.
export const NAV = [
  {
    title: null,
    links: [{ to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true, desc: 'What needs your attention today' }],
  },
  {
    title: 'Inbox',
    icon: Inbox,
    desc: 'Things waiting for a reply',
    links: [
      { to: '/admin/orders', label: 'Orders', icon: ShoppingCart, count: (s) => s.ordersAwaiting, desc: 'Basket orders to confirm and arrange payment' },
      { to: '/admin/design-requests', label: 'Design requests', icon: PenTool, count: (s) => s.newEnquiriesByType?.design, desc: 'Custom crafts and clothing people asked for' },
      { to: '/admin/quotes', label: 'Quote requests', icon: MessageSquareQuote, count: (s) => s.newEnquiriesByType?.quote, desc: 'Software projects waiting for a price' },
      { to: '/admin/advertising', label: 'Advertising', icon: Megaphone, count: (s) => s.newEnquiriesByType?.advertising, desc: 'Apps and businesses asking to be featured' },
      { to: '/admin/meetings', label: 'Meetings', icon: Video, count: (s) => s.meetingsRequested, desc: 'Video and audio call requests to schedule' },
      { to: '/admin/messages', label: 'Messages', icon: Mail, count: (s) => s.newEnquiriesByType?.contact, desc: 'General messages from the site' },
    ],
  },
  {
    title: 'Catalogue',
    icon: Store,
    desc: 'What’s on the site',
    links: [
      { to: '/admin/products', label: 'Products', icon: Package, addable: 'product', source: '/products/admin/all', desc: 'Crafts and clothes for sale, with prices' },
      { to: '/admin/designs', label: 'Designs gallery', icon: Images, addable: 'design', source: '/designs/admin/all', desc: 'Past custom pieces shown as inspiration' },
      { to: '/admin/categories', label: 'Categories', icon: Tags, addable: 'category', source: '/categories/admin/all', titleField: 'name', desc: 'Candles, shoes, knitwear and more' },
      { to: '/admin/services', label: 'Services', icon: Wrench, addable: 'service', source: '/services/admin/all', desc: 'Software services and starting prices' },
      { to: '/admin/projects', label: 'Projects', icon: FolderKanban, addable: 'project', source: '/projects/admin/all', desc: 'Software work you’ve delivered' },
      { to: '/admin/posts', label: 'Journal posts', icon: FileText, addable: 'post', source: '/posts/admin/all', desc: 'Blog posts with photos' },
    ],
  },
  {
    title: 'Studio',
    icon: Settings,
    desc: 'People, settings and planned features',
    links: [
      { to: '/admin/users', label: 'Users', icon: Users, desc: 'Accounts and admin access' },
      { to: '/admin/settings', label: 'Settings', icon: Settings, desc: 'Contact details and site text' },
      { to: '/admin/youtube', label: 'YouTube', icon: Youtube, soon: true, desc: 'Channel link; video feed planned' },
      { to: '/admin/room-sharing', label: 'Room sharing', icon: House, soon: true, desc: 'Link to the separate helper app' },
    ],
  },
];

export const ALL_LINKS = NAV.flatMap((g) => g.links);

const byPath = (to) => ALL_LINKS.find((l) => l.to === to);

// The flat menu strip: plain items, some with a dropdown list.
export const MENU = [
  { label: 'Overview', link: byPath('/admin') },
  {
    label: 'Inbox',
    items: ['/admin/orders', '/admin/design-requests', '/admin/quotes', '/admin/advertising', '/admin/messages'].map(byPath),
  },
  { label: 'Meetings', link: byPath('/admin/meetings') },
  { label: 'Shop', items: ['/admin/products', '/admin/designs', '/admin/categories'].map(byPath) },
  { label: 'Software', items: ['/admin/services', '/admin/projects'].map(byPath) },
  { label: 'Journal', link: byPath('/admin/posts') },
  { label: 'Planned', items: ['/admin/youtube', '/admin/room-sharing'].map(byPath) },
  { label: 'Users', link: byPath('/admin/users') },
  { label: 'Settings', link: byPath('/admin/settings') },
];
export const SECTIONS = NAV.filter((g) => g.title);

const matches = (pathname, link) => (link.end ? pathname === link.to : pathname === link.to || pathname.startsWith(`${link.to}/`));

/** The section (Inbox / Catalogue / Studio) that the current page belongs to, if any. */
export function sectionFor(pathname) {
  return SECTIONS.find((g) => g.links.some((l) => matches(pathname, l))) || null;
}

/** Sum of a section's live counts. */
export function sectionCount(section, stats) {
  if (!stats) return 0;
  return section.links.reduce((sum, l) => sum + (l.count ? l.count(stats) || 0 : 0), 0);
}
