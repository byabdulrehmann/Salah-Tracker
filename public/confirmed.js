// The link carries a sign-in token, so take it out of the address bar and the browser history.
if (/[#?&]error=/.test(location.href)) {
  document.getElementById('title').textContent = document.title = 'This link has expired'
  document.getElementById('text').textContent = 'Your email may already be confirmed. Open the Siraj app and try signing in.'
}
history.replaceState(null, '', location.pathname)
