/// <reference types="bun" />
import { describe, expect, test } from 'bun:test';
import { profileSchema, isOwnedAvatar, passwordSchema } from './account-validation';
describe('Private account profile', () => {
  test('stores a full profile', () => {
    const profile = profileSchema.parse({ displayName: 'Anik', bio: 'Researcher', country: 'Mexico', preferredLanguage: 'en' });
    expect(profile).toEqual({ displayName: 'Anik', bio: 'Researcher', country: 'Mexico', preferredLanguage: 'en' });
  });
  test('profile updates cannot assign an administrator role', () => {
    expect(profileSchema.parse({ displayName: 'Anik', role: 'admin' })).not.toHaveProperty('role');
  });
  test('profile photo belongs only to its account', () => {
    expect(isOwnedAvatar('owner/photo.png', 'owner')).toBe(true);
    expect(isOwnedAvatar('other/photo.png', 'owner')).toBe(false);
    expect(isOwnedAvatar('owner/../other/photo.png', 'owner')).toBe(false);
  });
  test('password validation accepts a valid password and rejects a short one', () => {
    expect(passwordSchema.safeParse('long-enough-password').success).toBe(true);
    expect(passwordSchema.safeParse('short').success).toBe(false);
  });
});
