import { randomBytes, randomUUID } from 'crypto';

export type Title = 'Mr' | 'Mrs';

export interface UserData {
  title: Title;
  name: string;
  email: string;
  password: string;
  birthDay: string;
  birthMonth: string;
  birthYear: string;
  firstName: string;
  lastName: string;
  company: string;
  address: string;
  address2: string;
  country: string;
  state: string;
  city: string;
  zipcode: string;
  mobileNumber: string;
}

/**
 * Unique, throwaway user. The email combines a timestamp and a UUID fragment so
 * parallel workers and CI retries never collide. The `pw_` prefix and the
 * reserved `.test` domain make leftover accounts easy to identify.
 */
export function createUser(overrides: Partial<UserData> = {}): UserData {
  const id = `${Date.now()}_${randomUUID().slice(0, 8)}`;
  return {
    title: 'Mr',
    name: `PW User ${id}`,
    email: `pw_${id}@example.test`,
    password: `Pw!${randomBytes(9).toString('base64url')}`,
    birthDay: '15',
    birthMonth: 'June',
    birthYear: '1990',
    firstName: 'Pw',
    lastName: 'Tester',
    company: 'QA Automation',
    address: '1 Test Street',
    address2: 'Suite 100',
    country: 'Canada',
    state: 'Ontario',
    city: 'Toronto',
    zipcode: 'M5V 2T6',
    mobileNumber: '4165550100',
    ...overrides,
  };
}

/** Credentials that cannot belong to any real account. */
export function createInvalidCredentials(): { email: string; password: string } {
  return {
    email: `pw_nouser_${randomUUID()}@example.test`,
    password: `Wrong!${randomBytes(6).toString('hex')}`,
  };
}
