var form = document.getElementById('submit-form')
var statusEl = document.getElementById('form-status')
if (form && statusEl) {
  var btn = form.querySelector('button[type="submit"]')
  var setStatus = function (msg, ok) {
    statusEl.textContent = msg
    statusEl.dataset.state = ok ? 'ok' : 'error'
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault()
    var data = new FormData(form)
    if (data.get('botcheck')) return

    var name = String(data.get('app_name') || '').trim()
    var url = String(data.get('app_url') || '').trim()
    var validUrl = false
    try {
      var parsed = new URL(url)
      validUrl = parsed.protocol === 'https:' || parsed.protocol === 'http:'
    } catch {}
    if (!name) return setStatus('Add the app name.', false)
    if (!validUrl) return setStatus('Add a full link that starts with https://', false)
    if (!form.checkValidity()) return setStatus('Check the highlighted fields.', false)

    if (btn) btn.disabled = true
    setStatus('Sending…', true)
    try {
      var res = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
      })
      var json = await res.json().catch(function () { return {} })
      if (res.ok && json.success) {
        form.reset()
        setStatus('Thanks. Your submission was sent.', true)
      } else {
        setStatus('That didn’t go through. Try again in a minute.', false)
      }
    } catch {
      setStatus('No connection. Check your internet and try again.', false)
    } finally {
      if (btn) btn.disabled = false
    }
  })
}
