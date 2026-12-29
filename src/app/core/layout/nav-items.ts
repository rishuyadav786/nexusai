import { IconName } from '../../shared/ui/icon/icon';

export interface NavItem {
  label: string;
  path: string;
  icon: IconName;
  comingSoon?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ label: 'Dashboard', path: '/dashboard', icon: 'grid' }],
  },
  {
    label: 'Research',
    items: [
      { label: 'Screener', path: '/screener', icon: 'funnel' },
      { label: 'Charts', path: '/charts', icon: 'candles' },
      { label: 'Fundamentals', path: '/fundamentals', icon: 'book' },
      { label: 'News Intelligence', path: '/news', icon: 'newspaper' },
    ],
  },
  {
    label: 'AI',
    items: [{ label: 'AI Assistant', path: '/ai-assistant', icon: 'bot' }],
  },
  {
    label: 'Portfolio',
    items: [
      { label: 'Portfolio', path: '/portfolio', icon: 'briefcase' },
      { label: 'Watchlists', path: '/watchlists', icon: 'bookmark' },
      { label: 'Alerts', path: '/alerts', icon: 'bell' },
    ],
  },
  {
    label: 'Trading tools',
    items: [
      { label: 'Strategy Lab', path: '/strategy-lab', icon: 'flask' },
      { label: 'Options', path: '/options', icon: 'percent' },
      { label: 'Risk', path: '/risk', icon: 'shield' },
      { label: 'Heatmaps', path: '/heatmaps', icon: 'layout' },
    ],
  },
];

export const MOBILE_NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: '/dashboard', icon: 'grid' },
  { label: 'Screener', path: '/screener', icon: 'funnel' },
  { label: 'AI', path: '/ai-assistant', icon: 'bot' },
  { label: 'Portfolio', path: '/portfolio', icon: 'briefcase' },
  { label: 'Settings', path: '/settings', icon: 'gear' },
];
