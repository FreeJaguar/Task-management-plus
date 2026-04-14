import { Role } from '@/generated/prisma';

export const rolePermissions = {
  ADMIN: {
    users: ['create', 'read', 'update', 'delete'],
    projects: ['create', 'read', 'update', 'delete'],
    tasks: ['create', 'read', 'update', 'delete', 'assign']
  },
  MANAGER: {
    users: ['read'],
    projects: ['create', 'read', 'update'],
    tasks: ['create', 'read', 'update', 'assign']
  },
  EMPLOYEE: {
    users: ['read:self'],
    projects: ['read'],
    tasks: ['read:assigned', 'update:assigned']
  }
} as const;

export function canManageUsers(role: Role) {
  return role === 'ADMIN';
}

export function canCreateProjects(role: Role) {
  return role === 'ADMIN' || role === 'MANAGER';
}

export function canAssignTasks(role: Role) {
  return role === 'ADMIN' || role === 'MANAGER';
}
