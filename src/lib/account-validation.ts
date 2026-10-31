import { z } from 'zod';

export const profileSchema = z.object({
  displayName: z.string().trim().min(1).max(100),
  bio: z.string().trim().max(500).default(''),
  country: z.string().trim().max(80).default(''),
  preferredLanguage: z.enum(['es', 'en']).default('es'),
  avatarPath: z.string().nullable().optional(),
});
export const passwordSchema = z.string().min(8).max(128);
export function isOwnedAvatar(path: string, userId: string) {
  return path.startsWith(`${userId}/`) && !path.includes('..') && /^[\w\-/.]+$/.test(path);
}