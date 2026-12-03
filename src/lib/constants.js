// Brand name lives here so it can be changed in one place.
export const BRAND = {
  name: 'Loom & Logic',
  short: 'L&L',
  tagline: 'Handmade goods and custom software from one small studio.',
};

// Each part of the studio has a dye colour (see styles/tokens.css).
export const SECTIONS = {
  crafts: { key: 'crafts', label: 'Arts & crafts', path: '/crafts', dye: 'madder' },
  clothes: { key: 'clothes', label: 'Clothes', path: '/clothes', dye: 'weld' },
  it: { key: 'it', label: 'Software projects', path: '/software', dye: 'indigo' },
};

export const INTEREST_OPTIONS = [
  { value: 'crafts', label: 'Arts & crafts' },
  { value: 'clothes', label: 'Clothes' },
  { value: 'it', label: 'Software & IT' },
];

export const SHOP_SECTION_OPTIONS = [
  { value: 'crafts', label: 'Arts & crafts' },
  { value: 'clothes', label: 'Clothes' },
];

export const POST_SECTION_OPTIONS = [
  { value: 'crafts', label: 'Arts & crafts' },
  { value: 'clothes', label: 'Clothes' },
  { value: 'software', label: 'Software' },
  { value: 'general', label: 'General' },
];

export const ENQUIRY_TYPE_LABELS = {
  design: 'Design request',
  quote: 'Software quote',
  advertising: 'Advertising',
  contact: 'Message',
};

export const ENQUIRY_STATUSES = ['new', 'in-review', 'accepted', 'declined', 'done'];
export const ORDER_STATUSES = ['awaiting-payment', 'confirmed', 'fulfilled', 'cancelled'];
export const PAYMENT_STATUSES = ['not-integrated', 'pending', 'paid', 'refunded'];
export const MEETING_STATUSES = ['requested', 'invited', 'scheduled', 'declined', 'cancelled', 'completed'];
export const MEETING_TOPICS = [
  { value: 'general', label: 'General question' },
  { value: 'advertising', label: 'Advertising my app' },
  { value: 'software', label: 'A software project' },
  { value: 'crafts', label: 'A craft or design' },
  { value: 'clothes', label: 'Clothing' },
];

export const STATUS_LABELS = {
  new: 'New',
  'in-review': 'In review',
  accepted: 'Accepted',
  declined: 'Declined',
  done: 'Done',
  'awaiting-payment': 'Awaiting payment',
  confirmed: 'Confirmed',
  fulfilled: 'Fulfilled',
  cancelled: 'Cancelled',
  'not-integrated': 'Payments not live',
  pending: 'Pending',
  paid: 'Paid',
  refunded: 'Refunded',
  requested: 'Requested',
  invited: 'Invitation sent',
  scheduled: 'Scheduled',
  completed: 'Completed',
};
