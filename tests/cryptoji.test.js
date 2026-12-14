const test = require('node:test');
const assert = require('node:assert/strict');
const CryptoJS = require('crypto-js');
const {
  ctoji,
  jitoc,
  encryptMessage,
  decryptCryptoji,
} = require('../src/cryptoji');

test('ctoji and jitoc are an exact bijection for printable ASCII 32..126', () => {
  const seen = new Set();
  for (let code = 32; code <= 126; code++) {
    const emoji = ctoji(code);
    assert.ok(emoji, `expected emoji for ASCII ${code}`);
    assert.equal(seen.has(emoji), false, `duplicate emoji for ASCII ${code}`);
    seen.add(emoji);

    const cp = emoji.codePointAt(0);
    assert.equal(jitoc(cp), String.fromCodePoint(code));
  }
});

test('ctoji and jitoc return null for out-of-range code points', () => {
  for (const badAscii of [-1, 0, 10, 31, 127, 255]) {
    assert.equal(ctoji(badAscii), null);
  }
  for (const badCp of [0, 10, 32, 65, 128511, 128568, 128581, 129302, 129318, 129398, 129500]) {
    assert.equal(jitoc(badCp), null);
  }
});

test('round-trips plaintext with empty key, undefined key, and secret key', () => {
  const msg = 'Hello, cryptoji!';

  const cEmpty = encryptMessage(msg, '');
  assert.ok(cEmpty.length > 0);
  assert.equal(decryptCryptoji(cEmpty, ''), msg);

  const cUndef = encryptMessage(msg);
  assert.equal(decryptCryptoji(cUndef), msg);

  const cKey = encryptMessage(msg, 's3cr3t-k3y!');
  assert.equal(decryptCryptoji(cKey, 's3cr3t-k3y!'), msg);
});

test('round-trips Unicode, emoji, and multi-line plaintext', () => {
  const msg = 'Line 1: héllo 🌍\nLine 2: 日本語\nLine 3: 🔑🤓';
  const encrypted = encryptMessage(msg, 'unicode-key-🔑');
  assert.equal(decryptCryptoji(encrypted, 'unicode-key-🔑'), msg);
});

test('decryptCryptoji ignores spaces, tabs, and newlines inside pasted cryptoji', () => {
  const msg = 'wrapped across lines';
  const encrypted = encryptMessage(msg, 'pw');
  const chars = Array.from(encrypted);
  const spaced =
    '  ' +
    chars.slice(0, 5).join('') +
    ' ' +
    chars.slice(5, 12).join('') +
    '\n\t' +
    chars.slice(12).join('') +
    '\r\n';

  assert.equal(decryptCryptoji(spaced, 'pw'), msg);
});

test('handles empty and whitespace-only inputs cleanly', () => {
  assert.equal(encryptMessage('', 'secret'), '');
  assert.equal(encryptMessage('', ''), '');
  assert.equal(decryptCryptoji('', 'secret'), '');
  assert.equal(decryptCryptoji('   \n\t  ', 'secret'), '');
});

test('returns empty string for wrong key or unmapped characters without throwing', () => {
  const encrypted = encryptMessage('top secret', 'right-key');
  assert.equal(decryptCryptoji(encrypted, 'wrong-key'), '');
  assert.equal(decryptCryptoji(encrypted + 'a', 'right-key'), '');
  assert.equal(decryptCryptoji('🚀' + encrypted, 'right-key'), '');
  assert.equal(decryptCryptoji('not-cryptoji', 'right-key'), '');
});

test('remains backward-compatible with raw CryptoJS OpenSSL ciphertext format', () => {
  const plaintext = 'legacy compatibility check';
  const key = 'old-key';

  // Encrypt with encryptMessage and decrypt via raw CryptoJS
  const emojiOut = encryptMessage(plaintext, key);
  let rebuilt = 'U2FsdGVkX1';
  for (const ch of emojiOut) {
    rebuilt += jitoc(ch.codePointAt(0));
  }
  const rawDecrypted = CryptoJS.AES.decrypt(rebuilt, key).toString(CryptoJS.enc.Utf8);
  assert.equal(rawDecrypted, plaintext);

  // Encrypt with raw CryptoJS and decrypt via decryptCryptoji
  const rawCypher = CryptoJS.AES.encrypt(plaintext, key).toString();
  assert.ok(rawCypher.startsWith('U2FsdGVkX1'));
  let mapped = '';
  for (let i = 10; i < rawCypher.length; i++) {
    mapped += ctoji(rawCypher.codePointAt(i));
  }
  assert.equal(decryptCryptoji(mapped, key), plaintext);
});
