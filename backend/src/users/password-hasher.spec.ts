import { hashPassword, verifyPassword } from './password-hasher.js';

describe('password hashing', () => {
  it('verifies a password without storing it as plaintext', async () => {
    const storedHash = await hashPassword('correct horse battery staple');

    expect(storedHash).not.toContain('correct horse battery staple');
    await expect(
      verifyPassword('correct horse battery staple', storedHash),
    ).resolves.toBe(true);
    await expect(verifyPassword('wrong password', storedHash)).resolves.toBe(
      false,
    );
  });

  it('rejects malformed stored hashes', async () => {
    await expect(verifyPassword('any password', 'not-a-hash')).resolves.toBe(
      false,
    );
  });
});
