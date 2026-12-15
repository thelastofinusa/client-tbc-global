import { z } from 'zod';

export const Roles = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  USHER: 'usher',
  MEDIA: 'media',
  ATTENDEE: 'attendee',
} as const;

export type Role = (typeof Roles)[keyof typeof Roles];

export const Permissions = {
  [Roles.SUPER_ADMIN]: ['all'],
  [Roles.ADMIN]: ['manage_members', 'open_sessions', 'manage_supporters', 'view_reports'],
  [Roles.USHER]: ['open_sessions', 'manage_attendance', 'scan_attendance'],
  [Roles.MEDIA]: ['edit_content'],
  [Roles.ATTENDEE]: ['view_own_attendance', 'scan_attendance'],
} as const;

export function hasPermission(role: Role, permission: string): boolean {
  const permissions = Permissions[role] as readonly string[];
  return permissions.includes('all') || permissions.includes(permission);
}
