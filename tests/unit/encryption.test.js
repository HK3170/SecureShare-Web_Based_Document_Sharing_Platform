process.env.MASTER_KEY = require('crypto').randomBytes(32).toString('hex');
const { encryptFile, decryptFile } = require('../../src/services/encryption.service');

describe('Encryption Service', () => {
  const testContent = 'Hello, SecureShare! This is test file content.';
  const testBuffer  = Buffer.from(testContent, 'utf-8');

  test('encryptFile returns correct structure', () => {
    const result = encryptFile(testBuffer);
    expect(result).toHaveProperty('encryptedBuffer');
    expect(result).toHaveProperty('iv');
    expect(result).toHaveProperty('authTag');
    expect(result).toHaveProperty('encryptedDEK');
    expect(result).toHaveProperty('dekIv');
    expect(result.iv).toHaveLength(24);       // 12 bytes = 24 hex chars
    expect(result.authTag).toHaveLength(32);  // 16 bytes = 32 hex chars
    expect(Buffer.isBuffer(result.encryptedBuffer)).toBe(true);
  });

  test('encrypted output differs from original', () => {
    const { encryptedBuffer } = encryptFile(testBuffer);
    expect(encryptedBuffer.equals(testBuffer)).toBe(false);
  });

  test('decryptFile restores original content', () => {
    const encrypted = encryptFile(testBuffer);
    const decrypted = decryptFile(encrypted);
    expect(decrypted.toString('utf-8')).toBe(testContent);
  });

  test('two encryptions of same file produce different ciphertext (random IV)', () => {
    const r1 = encryptFile(testBuffer);
    const r2 = encryptFile(testBuffer);
    expect(r1.iv).not.toBe(r2.iv);
    expect(r1.encryptedBuffer.equals(r2.encryptedBuffer)).toBe(false);
  });

  test('decryption fails with wrong authTag', () => {
    const encrypted = encryptFile(testBuffer);
    const tampered  = { ...encrypted, authTag: 'ff'.repeat(16) };
    expect(() => decryptFile(tampered)).toThrow();
  });
});
