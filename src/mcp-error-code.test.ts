import { describe, it, expect } from 'vitest';
import { UniversalCommand } from './UniversalCommand';

const failing = (error: Error) =>
  new UniversalCommand({
    name: 'fail now',
    description: 'Throws',
    input: { parameters: [] },
    output: { type: 'json' },
    handler: async () => {
      throw error;
    },
  });

const textOf = async (error: Error) => {
  const result = (await failing(error).toMCP().execute({})) as {
    isError?: boolean;
    content: Array<{ text: string }>;
  };
  return { isError: result.isError, text: result.content[0].text };
};

describe('toMCP error text', () => {
  it('keeps a lower case refusal code in the text', async () => {
    const out = await textOf(
      Object.assign(new Error('That record was not found.'), { code: 'not_found' })
    );
    expect(out).toEqual({ isError: true, text: 'Error: not_found: That record was not found.' });
  });

  it('leaves an error with no code, a Node code or a numeric code as it was', async () => {
    expect((await textOf(new Error('boom'))).text).toBe('Error: boom');
    expect((await textOf(Object.assign(new Error('boom'), { code: 'ENOENT' }))).text).toBe(
      'Error: boom'
    );
    expect((await textOf(Object.assign(new Error('boom'), { code: 1 }))).text).toBe('Error: boom');
  });
});
