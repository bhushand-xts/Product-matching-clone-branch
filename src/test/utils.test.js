import { describe, it, expect } from 'vitest';
import { normalizeDomain, getWindowOrigin } from '../services/urlBuilder';
import { minutesToMilliseconds } from '../utils/time';

describe('normalizeDomain', () => {
  it('returns empty string for empty input', () => {
    expect(normalizeDomain('')).toBe('');
    expect(normalizeDomain(null)).toBe('');
    expect(normalizeDomain(undefined)).toBe('');
  });

  it('returns domain as-is if starts with http', () => {
    expect(normalizeDomain('https://example.com')).toBe('https://example.com');
    expect(normalizeDomain('http://example.com')).toBe('http://example.com');
  });

  it('prepends https:// if missing', () => {
    expect(normalizeDomain('example.com')).toBe('https://example.com');
  });

  it('strips trailing slashes', () => {
    expect(normalizeDomain('https://example.com/')).toBe('https://example.com');
    expect(normalizeDomain('https://example.com///')).toBe('https://example.com');
  });

  it('trims whitespace', () => {
    expect(normalizeDomain('  https://example.com  ')).toBe('https://example.com');
  });
});

describe('getWindowOrigin', () => {
  it('returns window.location.origin in browser', () => {
    expect(getWindowOrigin()).toBe(window.location.origin);
  });
});

describe('minutesToMilliseconds', () => {
  it('converts minutes to milliseconds', () => {
    expect(minutesToMilliseconds(1)).toBe(60000);
    expect(minutesToMilliseconds(0)).toBe(0);
    expect(minutesToMilliseconds(60)).toBe(3600000);
  });
});
