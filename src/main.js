import Vue from 'vue'
import App from './App.vue'
var CryptoJS = require("crypto-js");
import "@fontsource/montserrat/300.css";
import "./assets/settings.css";
Vue.config.productionTip = false

function ctoji(dec) { //map ascii printable characters to specific emoji faces
  if (dec == 32) {
    return (String.fromCodePoint(128169));
  }
  else if (dec == 33) {
    return (String.fromCodePoint(129488));
  }
  else if (dec == 34) {
    return (String.fromCodePoint(129402));
  }
  else if (dec == 35) {
    return (String.fromCodePoint(129400));
  }
  else if (dec == 36) {
    return (String.fromCodePoint(129303));
  }
  else if (dec <= 39) {
    return (String.fromCodePoint(dec + 128547));
  }
  else if (dec <= 43) {
    return (String.fromCodePoint(dec + 128537));
  }
  else if (dec <= 49) {
    return (String.fromCodePoint(dec + 129252));
  }
  else if (dec <= 105) {
    return (String.fromCodePoint(dec + 128462));
  }
  else if (dec <= 111) {
    return (String.fromCodePoint(dec + 129206));
  }
  else if (dec <= 120) {
    return (String.fromCodePoint(dec + 129207));
  }
  else {
    return (String.fromCodePoint(dec + 129271));
  }
}

function jitoc(dec) {
  if (dec === 128169) {
    return String.fromCodePoint(32);
  }
  else if (dec === 129488) {
    return String.fromCodePoint(33);
  }
  else if (dec === 129402) {
    return String.fromCodePoint(34);
  }
  else if (dec === 129400) {
    return String.fromCodePoint(35);
  }
  else if (dec === 129303) {
    return String.fromCodePoint(36);
  }
  else if (dec >= 129392 && dec <= 129397) {
    return String.fromCodePoint(dec - 129271);
  }
  else if (dec >= 129319 && dec <= 129327) {
    return String.fromCodePoint(dec - 129207);
  }
  else if (dec >= 129312 && dec <= 129317) {
    return String.fromCodePoint(dec - 129206);
  }
  else if (dec >= 129296 && dec <= 129301) {
    return String.fromCodePoint(dec - 129252);
  }
  else if (dec >= 128584 && dec <= 128586) {
    return String.fromCodePoint(dec - 128547);
  }
  else if (dec >= 128577 && dec <= 128580) {
    return String.fromCodePoint(dec - 128537);
  }
  else if (dec >= 128512 && dec <= 128567) {
    return String.fromCodePoint(dec - 128462);
  }
  return null;
}

var cryptoji = {
  message: '',
  key: '',
  cryptoji: '',
  last: 'encrypt',
  encrypt: function() {
    cryptoji.last = 'encrypt';
    cryptoji.cryptoji = '';
    if (!cryptoji.message) {
      return;
    }
    var cypher = CryptoJS.AES.encrypt(cryptoji.message, cryptoji.key).toString();
    var sliced = cypher.slice(10);//remove U2FsdGVkX1
    for (var i = 0; i < sliced.length; i++) {
      var dec = sliced.codePointAt(i);
      cryptoji.cryptoji = cryptoji.cryptoji + ctoji(dec);
    }
  },
  decrypt: function() {
    cryptoji.last = 'decrypt';
    cryptoji.message = '';
    var cleaned = cryptoji.cryptoji.replace(/\s+/g, '');
    if (!cleaned) {
      return;
    }
    var cypher = 'U2FsdGVkX1';
    try {
      //build cyphertext
      for (const ch of cleaned) {
        var ascii = jitoc(ch.codePointAt(0));
        if (ascii === null) {
          cryptoji.message = '';
          return;
        }
        cypher = cypher + ascii;
      }
      //decrypt
      var bytes  = CryptoJS.AES.decrypt(cypher, cryptoji.key);
      cryptoji.message = bytes.toString(CryptoJS.enc.Utf8);
    } catch (error) {
      cryptoji.message = '';
    }
  },
  ncrypt: function() {
    if (cryptoji.last == 'encrypt') {
      cryptoji.encrypt();
    }
    else if (cryptoji.last == 'decrypt') {
      cryptoji.decrypt();
    }
  },
  clear: function() {
    cryptoji.message = '';
    cryptoji.key = '';
    cryptoji.cryptoji = '';
    cryptoji.last = 'encrypt';
  }
}

new Vue({
  render: function (h) { return h(App) },
  data: cryptoji
}).$mount('#app')
