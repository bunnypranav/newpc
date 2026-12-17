// Runs in <head> before paint so the saved theme applies without a flash.
// Default is light; the toggle saves "light" or "dark" to localStorage.
try {
  if (localStorage.getItem('theme') === 'dark') document.documentElement.dataset.theme = 'dark'
} catch {}
