import { describe, expect, it } from 'vitest';
import { parseEnv, webEnvSchema } from './env';

describe('env validation', () => {
  it('accepts a valid environment', () => {
    const env = parseEnv(webEnvSchema, {
      NODE_ENV: 'test',
      NEXT_PUBLIC_API_BASE_URL: 'http://localhost:8080',
    });
    expect(env.NODE_ENV).toBe('test');
  });

  it('throws a readable error when invalid', () => {
    expect(() =>
      parseEnv(webEnvSchema, { NODE_ENV: 'development', NEXT_PUBLIC_API_BASE_URL: 'nope' }),
    ).toThrow(/NEXT_PUBLIC_API_BASE_URL/);
  });
});
