export const contentLibrary = [
  {
    id: 1,
    title: 'Parks and Recreation',
    category: 'Comedy',
    advertiserCategory: 'Retail',
    tier: 'Tier 1',
    adTypes: ['Organic Pause', 'CTA Pause'],
    thumbnail: '/assets/posters/parks-and-rec.png',
  },
  {
    id: 2,
    title: 'Yellowstone',
    category: 'Drama',
    advertiserCategory: 'Automotive',
    tier: 'Tier 3',
    adTypes: ['Sync Impulse', 'Ad Break'],
    thumbnail: '/assets/posters/yellowstone.png',
  },
  {
    id: 3,
    title: 'Big Brother',
    category: 'Reality TV',
    advertiserCategory: 'CPG',
    tier: 'Tier 2',
    adTypes: ['CTA Pause', 'Sync L Bar'],
    thumbnail: '/assets/posters/big-brother.png',
  },
  {
    id: 4,
    title: 'Everybody Loves Raymond',
    category: 'Comedy',
    advertiserCategory: 'Entertainment',
    tier: 'Tier 2',
    adTypes: ['CTA Pause', 'Sync Impulse'],
    thumbnail: '/assets/posters/everybody-loves-raymond.png',
  },
  {
    id: 5,
    title: 'Ted',
    category: 'Comedy',
    advertiserCategory: 'QSR',
    tier: 'Tier 2',
    adTypes: ['CTA Pause', 'Sync Impulse'],
    thumbnail: '/assets/posters/ted.png',
  },
  {
    id: 6,
    title: 'Wolf Like Me',
    category: 'Drama',
    advertiserCategory: 'Entertainment',
    tier: 'Tier 3',
    adTypes: ['Sync L Bar', 'Ad Break'],
    thumbnail: '/assets/posters/wolf-like-me.png',
  },
  {
    id: 7,
    title: 'A.P. Bio',
    category: 'Comedy',
    advertiserCategory: 'Education',
    tier: 'Tier 2',
    adTypes: ['CTA Pause', 'Sync L Bar'],
    thumbnail: '/assets/posters/ap-bio.png',
  },
  {
    id: 8,
    title: 'Below Deck',
    category: 'Reality TV',
    advertiserCategory: 'Hospitality',
    tier: 'Tier 1',
    adTypes: ['Organic Pause', 'CTA Pause'],
    thumbnail: '/assets/posters/below-deck.png',
  },
];

export const getCategoryOptions = () => ['All', ...Array.from(new Set(contentLibrary.map((item) => item.category)))];

export const getVisibleContent = (category) =>
  contentLibrary.filter((item) => (category === 'All' ? true : item.category === category));
