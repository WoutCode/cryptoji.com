const CryptoJS = require('crypto-js');

function ctoji(dec) { // map ascii printable characters to specific emoji faces
  if (dec === 32) return String.fromCodePoint(128169);
  if (dec === 33) return String.fromCodePoint(129488);
  if (dec === 34) return String.fromCodePoint(129402);
  if (dec === 35) return String.fromCodePoint(129400);
  if (dec === 36) return String.fromCodePoint(129303);
  if (dec >= 37 && dec <= 39) return String.fromCodePoint(dec + 128547);
  if (dec >= 40 && dec <= 43) return String.fromCodePoint(dec + 128537);
  if (dec >= 44 && dec <= 49) return String.fromCodePoint(dec + 129252);
  if (dec >= 50 && dec <= 105) return String.fromCodePoint(dec + 128462);
  if (dec >= 106 && dec <= 111) return String.fromCodePoint(dec + 129206);
  if (dec >= 112 && dec <= 120) return String.fromCodePoint(dec + 129207);
  if (dec >= 121 && dec <= 126) return String.fromCodePoint(dec + 129271);
  return null;
}

function jitoc(dec) {
  if (dec === 128169) return String.fromCodePoint(32);
  if (dec === 129488) return String.fromCodePoint(33);
  if (dec === 129402) return String.fromCodePoint(34);
  if (dec === 129400) return String.fromCodePoint(35);
  if (dec === 129303) return String.fromCodePoint(36);
  if (dec >= 129392 && dec <= 129397) return String.fromCodePoint(dec - 129271);
  if (dec >= 129319 && dec <= 129327) return String.fromCodePoint(dec - 129207);
  if (dec >= 129312 && dec <= 129317) return String.fromCodePoint(dec - 129206);
  if (dec >= 129296 && dec <= 129301) return String.fromCodePoint(dec - 129252);
  if (dec >= 128584 && dec <= 128586) return String.fromCodePoint(dec - 128547);
  if (dec >= 128577 && dec <= 128580) return String.fromCodePoint(dec - 128537);
  if (dec >= 128512 && dec <= 128567) return String.fromCodePoint(dec - 128462);
  return null;
}

function encryptMessage(message, key) {
  if (!message) {
    return '';
  }
  const cypher = CryptoJS.AES.encrypt(message, key || '').toString();
  const sliced = cypher.slice(10); // remove U2FsdGVkX1
  let result = '';
  for (let i = 0; i < sliced.length; i++) {
    const emoji = ctoji(sliced.codePointAt(i));
    if (emoji === null) {
      return '';
    }
    result += emoji;
  }
  return result;
}

function decryptCryptoji(input, key) {
  if (!input) {
    return '';
  }
  const cleaned = input.replace(/\s+/g, '');
  if (!cleaned) {
    return '';
  }
  let cypher = 'U2FsdGVkX1';
  try {
    for (const ch of cleaned) {
      const ascii = jitoc(ch.codePointAt(0));
      if (ascii === null) {
        return '';
      }
      cypher += ascii;
    }
    const bytes = CryptoJS.AES.decrypt(cypher, key || '');
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch (error) {
    return '';
  }
}

module.exports = {
  ctoji,
  jitoc,
  encryptMessage,
  decryptCryptoji,
};
