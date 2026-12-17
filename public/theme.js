// Runs in <head> before paint so the saved (or OS-preferred) theme applies without a flash.
// Explicit toggle saves "light" or "dark" to localStorage; otherwise follows prefers-color-scheme.
try {
  var saved = localStorage.getItem('theme')
  if (saved === 'dark' || (!saved && matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.dataset.theme = 'dark'
  }
} catch {}

document.addEventListener('DOMContentLoaded', function () {
  var btn = document.getElementById('theme-btn')
  if (btn) {
    var sync = function () {
      var dark = document.documentElement.dataset.theme === 'dark'
      btn.setAttribute('aria-label', 'Switch to ' + (dark ? 'light' : 'dark') + ' theme')
    }
    btn.addEventListener('click', function () {
      var dark = document.documentElement.dataset.theme !== 'dark'
      if (dark) document.documentElement.dataset.theme = 'dark'
      else delete document.documentElement.dataset.theme
      try {
        localStorage.setItem('theme', dark ? 'dark' : 'light')
      } catch {}
      sync()
    })
    sync()
  }

  document.addEventListener('click', function (e) {
    var target = e.target
    if (!(target instanceof Element)) return
    var copyBtn = target.closest('[data-copy-cmd]')
    if (!copyBtn) return
    var cmd = copyBtn.getAttribute('data-copy-cmd') || ''
    if (!cmd || !navigator.clipboard) return
    navigator.clipboard.writeText(cmd).then(function () {
      var prev = copyBtn.textContent
      copyBtn.textContent = 'Copied'
      setTimeout(function () {
        copyBtn.textContent = prev
      }, 1500)
    }).catch(function () {})
  })
})
