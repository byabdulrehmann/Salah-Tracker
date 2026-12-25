// The token from the emailed link stays in memory only: nobody is signed in on the website.
const $ = (id) => document.getElementById(id)
const form = $('reset'), input = $('password')
const token = new URLSearchParams(location.hash.slice(1)).get('access_token')
history.replaceState(null, '', location.pathname)

const user = (options) => fetch(`${form.dataset.url}/auth/v1/user`, { ...options, headers: { apikey: form.dataset.key, authorization: `Bearer ${token}`, 'content-type': 'application/json' } })
function message(title, text) {
  form.hidden = true
  $('text').hidden = false
  $('title').textContent = title
  $('text').textContent = text
}
function fail(text) {
  $('error').textContent = text
  input.setAttribute('aria-invalid', Boolean(text))
}
const expired = () => message('This link has expired', 'In the Siraj app, tap “Forgot your password?” to get a new one.')

if (!token) expired()
else user().then((reply) => {
  if (!reply.ok) return expired()
  $('text').hidden = true
  form.hidden = false
}, () => message('We could not check your link', 'Check your connection, then open the link in your email again.'))

$('show').onclick = () => {
  const show = input.type === 'password'
  input.type = show ? 'text' : 'password'
  $('show').textContent = show ? 'Hide' : 'Show'
  $('show').setAttribute('aria-label', show ? 'Hide password' : 'Show password')
}

form.onsubmit = async (event) => {
  event.preventDefault()
  if (input.value.length < 6) return fail('Use at least 6 characters.')
  fail('')
  $('save').disabled = true
  $('save').textContent = 'Saving…'
  try {
    const reply = await user({ method: 'PUT', body: JSON.stringify({ password: input.value }) })
    if (reply.ok) return message('Your password is changed', 'Open the Siraj app and sign in with your new password.')
    const { error_code: code } = await reply.json().catch(() => ({}))
    fail(code === 'same_password' ? 'Choose a password you have not used before.' : code === 'weak_password' ? 'Choose a stronger password.' : 'Your password was not saved. Try again, or ask for a new link in the app.')
  } catch {
    fail('Your password was not saved. Check your connection and try again.')
  }
  $('save').disabled = false
  $('save').textContent = 'Save password'
}
