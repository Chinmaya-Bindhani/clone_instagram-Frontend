import {
  Compass,
  Film,
  Heart,
  Home,
  MessageCircle,
  PlusSquare,
  Settings,
  User,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  showOnMobileBottom?: boolean;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Home', icon: Home, showOnMobileBottom: true },
  { to: '/explore', label: 'Explore', icon: Compass, showOnMobileBottom: true },
  { to: '/reels', label: 'Reels', icon: Film, showOnMobileBottom: true },
  { to: '/create', label: 'Create', icon: PlusSquare },
  { to: '/messages', label: 'Messages', icon: MessageCircle, showOnMobileBottom: true },
  { to: '/notifications', label: 'Notifications', icon: Heart },
  { to: '/profile/me', label: 'Profile', icon: User, showOnMobileBottom: true },
  { to: '/settings', label: 'Settings', icon: Settings },
];
