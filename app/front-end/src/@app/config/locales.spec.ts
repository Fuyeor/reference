// @app/config/locales.spec.ts
// pnpm -F @fuyeor/reference-front-end test locales.spec.ts
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getAvailableLocale,
  getContentLocale,
  getLocaleName,
  getRequestLocale,
} from './locales';

describe('getAvailableLocale', () => {
  it('adds the online-converted zh-hant locale after zh-hans', () => {
    expect(getAvailableLocale(['en', 'zh-hans'])).toEqual([
      'en',
      'zh-hans',
      'zh-hant',
    ]);
  });

  it('does not duplicate existing or repeated locales', () => {
    expect(getAvailableLocale(['zh-hans', 'zh-hant', 'zh-hans'])).toEqual([
      'zh-hans',
      'zh-hant',
    ]);
  });

  // covers the `index === -1` guard: no physical source, no virtual locale
  it('does not add a virtual locale without its physical source', () => {
    expect(getAvailableLocale(['en'])).toEqual(['en']);
  });

  // empty input
  it('returns an empty list for empty input', () => {
    expect(getAvailableLocale([])).toEqual([]);
  });
});

describe('getContentLocale', () => {
  it('maps the automatically converted traditional Chinese locale to simplified Chinese content', () => {
    expect(getContentLocale('zh-hant')).toBe('zh-hans');
  });

  it('keeps physical content locales unchanged', () => {
    expect(getContentLocale('en')).toBe('en');
    expect(getContentLocale('zh-hans')).toBe('zh-hans');
  });
});

describe('getRequestLocale', () => {
  afterEach(() => vi.unstubAllEnvs());

  // production: the virtual locale stays in the URL so nginx can proxy it
  it('keeps the virtual locale in production', () => {
    vi.stubEnv('DEV', false);
    expect(getRequestLocale('zh-hant')).toBe('zh-hant');
  });

  // development: no converter available, fall back to the physical locale
  it('falls back to the physical locale in development', () => {
    vi.stubEnv('DEV', true);
    expect(getRequestLocale('zh-hant')).toBe('zh-hans');
  });

  // physical locales are identical in both environments
  it('keeps physical locales unchanged in both environments', () => {
    vi.stubEnv('DEV', false);
    expect(getRequestLocale('en')).toBe('en');
    expect(getRequestLocale('zh-hans')).toBe('zh-hans');

    vi.stubEnv('DEV', true);
    expect(getRequestLocale('en')).toBe('en');
    expect(getRequestLocale('zh-hans')).toBe('zh-hans');
  });
});

describe('getLocaleName', () => {
  it('returns a readable label for supported locales', () => {
    expect(getLocaleName('zh-hans')).toBe('简体中文');
    expect(getLocaleName('zh-hant')).toBe('繁體中文');
  });

  it('returns the code for an unknown locale', () => {
    expect(getLocaleName('zz')).toBe('zz');
  });
});
