import { FileText, FolderKanban, Images, Package, Tags, Wrench } from 'lucide-react';
import { formatDate, formatPrice } from '../lib/format.js';
import { POST_SECTION_OPTIONS, SHOP_SECTION_OPTIONS } from '../lib/constants.js';
import { Swatch } from '../components/ui.jsx';

const sectionLabel = (v) => [...SHOP_SECTION_OPTIONS, ...POST_SECTION_OPTIONS].find((o) => o.value === v)?.label || v;

function MiniThumb({ src, title, section }) {
  return <div className="mini-thumb">{src ? <img src={src} alt="" /> : <Swatch title={title} section={section} />}</div>;
}

export const RESOURCES = {
  products: {
    icon: Package,
    title: 'Products',
    singular: 'product',
    lede: 'Everything in the arts & crafts and clothes shops. Prices are in euro.',
    endpoint: '/products',
    listEndpoint: '/products/admin/all',
    columns: [
      { key: 'image', label: '', render: (r) => <MiniThumb src={r.images?.[0]} title={r.title} section={r.section} /> },
      { key: 'title', label: 'Title', sortable: true, render: (r) => <strong>{r.title}</strong> },
      { key: 'section', label: 'Shop', sortable: true, render: (r) => sectionLabel(r.section) },
      { key: 'category.name', label: 'Category', sortable: true },
      { key: 'price', label: 'Price', sortable: true, render: (r) => formatPrice(r.price) },
      { key: 'stock', label: 'Stock', sortable: true, sortBy: (r) => (r.madeToOrder ? 1e9 : r.stock ?? -1), render: (r) => (r.madeToOrder ? 'Made to order' : r.stock ?? '') },
      { key: 'featured', label: 'Featured', toggle: 'featured' },
      { key: 'active', label: 'On sale', toggle: 'active' },
    ],
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'section', label: 'Shop', type: 'select', options: SHOP_SECTION_OPTIONS, required: true, default: 'crafts' },
      {
        name: 'category',
        label: 'Category',
        type: 'ref',
        source: '/categories',
        hint: 'add new ones under Categories',
        filter: (cat, form) => cat.section === form.section,
      },
      { name: 'price', label: 'Price (€)', type: 'number', step: '0.01', min: 0, required: true },
      { name: 'stock', label: 'Stock', type: 'number', min: 0, hint: 'leave empty if not tracked' },
      { name: 'description', label: 'Description', type: 'textarea', rows: 6 },
      { name: 'images', label: 'Photos', type: 'images' },
      { name: 'madeToOrder', label: 'Made to order', type: 'checkbox' },
      { name: 'featured', label: 'Feature on the home page', type: 'checkbox' },
      { name: 'active', label: 'On sale', type: 'checkbox', default: true },
    ],
  },

  designs: {
    icon: Images,
    title: 'Designs',
    singular: 'design',
    lede: 'Past custom work shown in the gallery on the shop pages. Customers can ask for something similar.',
    endpoint: '/designs',
    listEndpoint: '/designs/admin/all',
    columns: [
      { key: 'image', label: '', render: (r) => <MiniThumb src={r.images?.[0]} title={r.title} section={r.section} /> },
      { key: 'title', label: 'Title', sortable: true, render: (r) => <strong>{r.title}</strong> },
      { key: 'section', label: 'Shop', sortable: true, render: (r) => sectionLabel(r.section) },
      { key: 'category.name', label: 'Category', sortable: true },
      { key: 'featured', label: 'Featured', toggle: 'featured' },
      { key: 'published', label: 'Shown', toggle: 'published' },
    ],
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'section', label: 'Shop', type: 'select', options: SHOP_SECTION_OPTIONS, required: true, default: 'crafts' },
      {
        name: 'category',
        label: 'Category',
        type: 'ref',
        source: '/categories',
        filter: (cat, form) => cat.section === form.section,
      },
      { name: 'description', label: 'About this design', type: 'textarea', rows: 4 },
      { name: 'images', label: 'Photos', type: 'images' },
      { name: 'featured', label: 'Show first', type: 'checkbox' },
      { name: 'published', label: 'Show on the site', type: 'checkbox', default: true },
    ],
  },

  categories: {
    icon: Tags,
    title: 'Categories',
    singular: 'category',
    titleField: 'name',
    lede: 'Group products, for example Candles or Shoes. Each category belongs to one shop.',
    endpoint: '/categories',
    listEndpoint: '/categories/admin/all',
    columns: [
      { key: 'name', label: 'Name', sortable: true, render: (r) => <strong>{r.name}</strong> },
      { key: 'section', label: 'Shop', sortable: true, render: (r) => sectionLabel(r.section) },
      { key: 'description', label: 'Description' },
    ],
    fields: [
      { name: 'name', label: 'Name', required: true },
      { name: 'section', label: 'Shop', type: 'select', options: SHOP_SECTION_OPTIONS, required: true, default: 'crafts' },
      { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
    ],
  },

  posts: {
    icon: FileText,
    title: 'Journal posts',
    singular: 'post',
    lede: 'Blog posts about crafts, clothes and software. Only published posts appear on the site.',
    endpoint: '/posts',
    listEndpoint: '/posts/admin/all',
    columns: [
      { key: 'title', label: 'Title', sortable: true, render: (r) => <strong>{r.title}</strong> },
      { key: 'section', label: 'Topic', sortable: true, render: (r) => sectionLabel(r.section) },
      { key: 'publishedAt', label: 'Date', sortable: true, sortBy: (r) => (r.publishedAt ? new Date(r.publishedAt).getTime() : 0), render: (r) => (r.published ? formatDate(r.publishedAt) : <span className="status" data-tone="off">Draft</span>) },
      { key: 'published', label: 'Published', toggle: 'published' },
    ],
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'section', label: 'Topic', type: 'select', options: POST_SECTION_OPTIONS, required: true, default: 'general' },
      { name: 'excerpt', label: 'Summary', type: 'textarea', rows: 2, hint: 'shown in lists' },
      { name: 'body', label: 'Post', type: 'textarea', rows: 14, hint: 'leave a blank line between paragraphs' },
      { name: 'coverImage', label: 'Cover image', type: 'image' },
      { name: 'images', label: 'More photos', type: 'images' },
      { name: 'published', label: 'Published', type: 'checkbox' },
    ],
  },

  services: {
    icon: Wrench,
    title: 'Services',
    singular: 'service',
    lede: 'Software services listed on the Software page, in the order you set.',
    endpoint: '/services',
    listEndpoint: '/services/admin/all',
    columns: [
      { key: 'order', label: 'Order', sortable: true },
      { key: 'title', label: 'Service', sortable: true, render: (r) => <strong>{r.title}</strong> },
      { key: 'startingPrice', label: 'From', sortable: true, sortBy: (r) => r.startingPrice ?? 1e9, render: (r) => (r.startingPrice != null ? formatPrice(r.startingPrice) : 'Quoted') },
      { key: 'active', label: 'Shown', toggle: 'active' },
    ],
    fields: [
      { name: 'title', label: 'Service', required: true },
      { name: 'summary', label: 'One-line summary', type: 'textarea', rows: 2 },
      { name: 'details', label: 'Details', type: 'textarea', rows: 6 },
      { name: 'startingPrice', label: 'Starting price (€)', type: 'number', min: 0, hint: 'leave empty to show “Quoted”' },
      { name: 'order', label: 'Position in list', type: 'number', default: 0 },
      { name: 'active', label: 'Show on the site', type: 'checkbox', default: true },
    ],
  },

  projects: {
    icon: FolderKanban,
    title: 'Projects',
    singular: 'project',
    lede: 'Software projects you’ve delivered. Featured ones appear first.',
    endpoint: '/projects',
    listEndpoint: '/projects/admin/all',
    columns: [
      { key: 'title', label: 'Project', sortable: true, render: (r) => <strong>{r.title}</strong> },
      { key: 'techStack', label: 'Built with', render: (r) => (r.techStack || []).join(', ') },
      { key: 'featured', label: 'Featured', toggle: 'featured' },
      { key: 'published', label: 'Shown', toggle: 'published' },
    ],
    fields: [
      { name: 'title', label: 'Project name', required: true },
      { name: 'summary', label: 'One-line summary', type: 'textarea', rows: 2 },
      { name: 'body', label: 'Write-up', type: 'textarea', rows: 10, hint: 'leave a blank line between paragraphs' },
      { name: 'techStack', label: 'Built with', type: 'tags', hint: 'comma separated, e.g. React, Node, MongoDB' },
      { name: 'liveUrl', label: 'Live site URL', type: 'url' },
      { name: 'repoUrl', label: 'Code repository URL', type: 'url' },
      { name: 'images', label: 'Screenshots', type: 'images' },
      { name: 'featured', label: 'Featured', type: 'checkbox' },
      { name: 'published', label: 'Show on the site', type: 'checkbox', default: true },
    ],
  },
};
