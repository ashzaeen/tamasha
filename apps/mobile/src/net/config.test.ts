import { describe, expect, it } from 'vitest';
import { DEFAULT_JOIN_BASE_URL, joinBaseUrl } from './config';

describe('joinBaseUrl (DECISIONS #31)', () => {
  it('uses the configured address, else the GitHub Pages default', () => {
    expect(joinBaseUrl({ supabaseUrl: undefined, supabaseAnonKey: undefined, joinBaseUrl: 'https://play.example.com' })).toBe('https://play.example.com');
    expect(joinBaseUrl({ supabaseUrl: undefined, supabaseAnonKey: undefined, joinBaseUrl: undefined })).toBe(DEFAULT_JOIN_BASE_URL);
  });
});
