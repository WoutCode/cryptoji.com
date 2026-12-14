<template>
  <div id="app">
    <div id="header">
      <div>
        <div class="logo c1">c</div>
        <div class="logo c2">r</div>
        <div class="logo c3">y</div>
        <div class="logo c4">p</div>
        <div class="logo c5">t</div>
        <div class="logo c6">o</div>
        <div class="logo c7">j</div>
        <div class="logo c8">i</div>
      </div>
      <button
        id="theme-toggle"
        type="button"
        class="btn"
        :aria-pressed="darkMode"
        @click="toggleTheme()"
      >{{ darkMode ? '☀️ light' : '🌙 dark' }}</button>
    </div>

    <div id="subtitle">encrypted emoji</div>

    <label for="message" class="label">✍️ message</label>
    <div id="clear" class="label btn" @click="clear()">clear</div>
    <textarea id="message" :value="sot.message" @input="onMessageInput($event)"></textarea>

    <label for="key" class="label">🔑 secret key (optional)</label>
    <input
      type="text"
      id="key"
      autocomplete="off"
      autocorrect="off"
      autocapitalize="off"
      spellcheck="false"
      :value="sot.key"
      @input="onKeyInput($event)"
    >

    <label for="cryptoji" class="label">🤓 cryptoji</label>
    <div id="copy" class="label btn" @click="copy()"> {{ copytext }} </div>
    <textarea
      id="cryptoji"
      ref="cryptoji"
      autocomplete="off"
      autocorrect="off"
      autocapitalize="off"
      spellcheck="false"
      :value="sot.cryptoji"
      @input="onCryptojiInput($event)"
    ></textarea>

    <about id="about" class="outer"/>

    <div id="footer" class="outer">
      cryptoji &copy; {{ new Date().getFullYear() }}<br>
      <a class="link" href="https://github.com/routman/cryptoji.com" target="_blank" rel="noopener">source</a>
      <a class="link" href="https://ncrypt.org" target="_blank" rel="noopener">ncrypt</a>
      <a class="link" href="https://brainwallet.io" target="_blank" rel="noopener">brainwallet</a>
      <a class="link" href="https://publicnote.com" target="_blank" rel="noopener">publicnote</a>
    </div>

  </div>
</template>

<script>
import about from './components/about.vue'

export default {
  name: 'App',
  components: {
    about
  },
  data: function() {
    return {
      sot: this.$root.$data,
      copytext: 'copy',
      copyTimer: null,
      darkMode: false
    }
  },
  created: function() {
    this.initTheme();
  },
  beforeDestroy: function() {
    if (this.copyTimer) {
      clearTimeout(this.copyTimer);
    }
  },
  methods: {
    initTheme: function() {
      var saved = null;
      try {
        saved = window.localStorage.getItem('cryptoji-theme');
      } catch (e) {
        saved = null;
      }
      if (saved === 'dark' || saved === 'light') {
        this.darkMode = saved === 'dark';
      } else if (window.matchMedia) {
        this.darkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
      }
      this.applyTheme();
    },
    applyTheme: function() {
      document.documentElement.setAttribute('data-theme', this.darkMode ? 'dark' : 'light');
    },
    toggleTheme: function() {
      this.darkMode = !this.darkMode;
      this.applyTheme();
      try {
        window.localStorage.setItem('cryptoji-theme', this.darkMode ? 'dark' : 'light');
      } catch (e) {
        // ignore storage errors in restricted environments
      }
    },
    onMessageInput: function(event) {
      var val = event.target.value;
      if (val === this.sot.message) {
        return;
      }
      this.sot.message = val;
      this.sot.encrypt();
    },
    onKeyInput: function(event) {
      var val = event.target.value;
      if (val === this.sot.key) {
        return;
      }
      this.sot.key = val;
      this.sot.ncrypt();
    },
    onCryptojiInput: function(event) {
      var val = event.target.value;
      if (val === this.sot.cryptoji) {
        return;
      }
      this.sot.cryptoji = val;
      this.sot.decrypt();
    },
    clear: function() {
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
      this.sot.clear();
      if (this.copyTimer) {
        clearTimeout(this.copyTimer);
        this.copyTimer = null;
      }
      this.copytext = 'copy';
    },
    copy: function() {
      if (!this.sot.cryptoji) {
        return;
      }
      var showCopied = function() {
        this.copytext = 'copied!';
        if (this.copyTimer) {
          clearTimeout(this.copyTimer);
        }
        this.copyTimer = setTimeout(function() {
          this.copytext = 'copy';
          this.copyTimer = null;
        }.bind(this), 1200);
      }.bind(this);

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(this.sot.cryptoji).then(showCopied).catch(function() {
          this.fallbackCopy(showCopied);
        }.bind(this));
      } else {
        this.fallbackCopy(showCopied);
      }
    },
    fallbackCopy: function(onSuccess) {
      this.$refs.cryptoji.select();
      var ok = document.execCommand('copy');
      if (window.getSelection) {
        window.getSelection().removeAllRanges();
      }
      if (ok) {
        onSuccess();
      }
    }
  }
}
</script>

<style>

body {
  margin: 20px;
  background-color: var(--color-bg);
  color: var(--color-text);
  transition: background-color 0.2s ease, color 0.2s ease;
}

#app {
  font-family: 'Montserrat', sans-serif;
  font-weight: 300;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  font-size: 20px;
}

#header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

#theme-toggle {
  background: none;
  border: none;
  padding: 0;
  font-family: inherit;
  font-weight: inherit;
  font-size: 20px;
  color: inherit;
}

.logo {
  display: inline-block;
  margin: 0 9px 0 0;
  font-size: 28px;
  user-select: none;
}
.c1 {
  color: var(--color-primary);
}
.c2 {
  color: var(--color-c2);
}
.c3 {
  color: var(--color-c3);
}
.c4 {
  color: var(--color-c4);
}
.c5 {
  color: var(--color-c5);
}
.c6 {
  color: var(--color-c6);
}
.c7 {
  color: var(--color-c7);
}
.c8 {
  color: var(--color-accent);
}

#subtitle {
  margin-top: 8px;
}

#about {
  margin-top: 40px;
}

.label {
  margin: 30px 0 6px 0;
  line-height: 30px;
  display: inline-block;
}

.btn {
  cursor: pointer;
  user-select: none;
}
.btn:hover {
  color: var(--color-accent) !important;
}

.active {
  color: var(--color-primary);
  text-decoration: underline;
}

input:focus, textarea:focus {
  outline: none;
  border: 2px solid var(--color-accent);
  border-image: linear-gradient(to right, var(--color-accent) 0%, var(--color-primary) 100%);
  border-image-slice: 1;
  box-shadow: 2px 2px 0px 0px var(--color-shadow-focus);
  padding: 9px;
}

textarea, input {
  box-shadow: none;
  -webkit-appearance: none;
  border: 1px solid var(--color-c6);
  background-color: var(--color-surface);
  color: var(--color-text);
  font-family: 'Montserrat', sans-serif;
  font-weight: 300;
  caret-color: var(--color-primary);
  font-size: 20px;
  border-radius: 0;
  box-sizing: border-box;
  box-shadow: 2px 2px 0px 0px var(--color-shadow);
  padding: 10px;
  transition: background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
}

textarea {
  min-width: 100%;
  max-width: 100%;
  min-height: 220px;
}

input {
  width: 100%;
  height: 56px;
}

.link {
  text-decoration: underline;
  display: inline-block;
  cursor: pointer;
  color: var(--color-link);
  margin: 20px 32px 0 0;
}

#copy {
  float: right;
}

#clear {
  float: right;
}

#footer {
  margin-bottom: 40px;
}

@media screen and (max-width: 824px) {
  .outer {
    width: 100%;
  }
}

</style>
