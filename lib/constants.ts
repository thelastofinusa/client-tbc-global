export type NavItemType = {
  label: string;
  mobileLabel?: string;
  path: string;
  kind?: 'nav' | 'login' | 'join';
};

export const navItems: NavItemType[] = [
  { label: 'Sanctuary', mobileLabel: 'Home', path: '/', kind: 'nav' },
  { label: 'Our Story', mobileLabel: 'Story', path: '/about', kind: 'nav' },
  { label: 'Missions & Builds', mobileLabel: 'Builds', path: '/projects', kind: 'nav' },
  { label: 'Services & Expressions', mobileLabel: 'Gather', path: '/services', kind: 'nav' },
  { label: 'Kingdom Partners', mobileLabel: 'Partners', path: '/partner', kind: 'nav' },
  { label: 'Login', path: '/login', kind: 'login' },
  { label: 'Join', path: '/join', kind: 'join' },
];

export const NAV_LINKS = navItems.filter(i => i.kind === 'nav').map(i => ({ label: i.label, href: i.path }));

export const AUTH_LINKS = {
  LOGIN: '/login',
  JOIN: '/join',
  PENDING: '/pending',
};
