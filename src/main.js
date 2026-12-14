import Vue from 'vue'
import App from './App.vue'
import '@fontsource/montserrat/300.css'
import './assets/settings.css'
import { encryptMessage, decryptCryptoji } from './cryptoji'

Vue.config.productionTip = false

const cryptoji = {
  message: '',
  key: '',
  cryptoji: '',
  last: 'encrypt',
  encrypt() {
    cryptoji.last = 'encrypt'
    cryptoji.cryptoji = encryptMessage(cryptoji.message, cryptoji.key)
  },
  decrypt() {
    cryptoji.last = 'decrypt'
    cryptoji.message = decryptCryptoji(cryptoji.cryptoji, cryptoji.key)
  },
  ncrypt() {
    if (cryptoji.last === 'encrypt') {
      cryptoji.encrypt()
    } else if (cryptoji.last === 'decrypt') {
      cryptoji.decrypt()
    }
  },
  clear() {
    cryptoji.message = ''
    cryptoji.key = ''
    cryptoji.cryptoji = ''
    cryptoji.last = 'encrypt'
  }
}

new Vue({
  render: function (h) { return h(App) },
  data: cryptoji
}).$mount('#app')
