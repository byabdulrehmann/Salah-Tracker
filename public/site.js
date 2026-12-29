// Motion and the waiting list form. The page is complete without this file.
const $ = (query) => document.querySelector(query), $$ = (query) => [...document.querySelectorAll(query)]
const still = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = (n) => Math.min(1, Math.max(0, n))

// Sections below the first screen rise into place once.
const seen = new IntersectionObserver((entries) => entries.forEach((entry) => {
  if (!entry.isIntersecting) return
  entry.target.classList.add('in')
  seen.unobserve(entry.target)
}), { rootMargin: '0px 0px -12% 0px' })
if (!still.matches) $$('.features h2, .tiles li, .methods h2, .questions, .waitlist-grid > div').forEach((element) => {
  if (element.getBoundingClientRect().top < innerHeight) return
  element.classList.add('rise')
  seen.observe(element)
})
seen.observe($('.footer'))
seen.observe($('.hanging'))
seen.observe($('.tile-streak h3'))

// The phone in the header turns as you scroll: 33 pictures, 2 degrees apart.
const FRAMES = 33, START = 6
const canvas = $('.turntable canvas'), pen = canvas.getContext('2d'), frames = []
let shown = -1
function turn(index) {
  const frame = frames[index]
  if (index === shown || !frame?.complete || !frame.naturalWidth) return
  pen.clearRect(0, 0, canvas.width, canvas.height)
  pen.drawImage(frame, 0, 0)
  shown = index
  canvas.parentElement.classList.add('ready')
}
if (!still.matches && !navigator.connection?.saveData) addEventListener('load', () => {
  let left = FRAMES
  for (let i = 0; i < FRAMES; i++) {
    frames[i] = new Image()
    frames[i].onload = frames[i].onerror = () => { if (--left === 0) draw() }
    frames[i].src = `/img/turn-${String(i).padStart(2, '0')}.webp`
  }
})

const steps = $$('.step'), screens = $$('.tour-stage .phone-screen'), rows = $$('.methods ul')
const links = $$('.nav nav a'), targets = links.map((link) => $(link.hash)), light = $('.nav-light')
function draw() {
  const middle = innerHeight / 2
  $('.nav').classList.toggle('scrolled', scrollY > 40)

  let step = 0
  steps.forEach((element, i) => { if (element.getBoundingClientRect().top < middle) step = i })
  screens.forEach((screen, i) => screen.classList.toggle('on', i === step))
  steps.forEach((element, i) => element.classList.toggle('away', i !== step))

  let current = -1
  targets.forEach((target, i) => { if (target.getBoundingClientRect().top < middle) current = i })
  if ($('#waitlist').getBoundingClientRect().top < middle) current = -1
  links.forEach((link, i) => i === current ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current'))
  light.classList.toggle('on', current >= 0)
  if (current >= 0) light.style.transform = `translateX(${links[current].offsetLeft}px) scaleX(${links[current].offsetWidth / 100})`

  if (still.matches) return
  turn(Math.round(START + clamp(scrollY / ($('.hero').offsetHeight * 0.8)) * (FRAMES - 1 - START)))
  const across = clamp((innerHeight - rows[0].getBoundingClientRect().top) / (innerHeight + 200))
  rows.forEach((row, i) => { row.style.transform = `translateX(${(i ? across - 1 : -across) * Math.max(0, row.scrollWidth - innerWidth)}px)` })
}
let waiting = false
const queue = () => { if (!waiting) { waiting = true; requestAnimationFrame(() => { waiting = false; draw() }) } }
addEventListener('scroll', queue, { passive: true })
addEventListener('resize', queue)
draw()

// The sun moves to the prayer you choose. It plays through the day once, until you choose.
const sun = $('.sky-sun'), prayers = $$('.day-controls button')
let playing
function choose(button) {
  prayers.forEach((other) => other.setAttribute('aria-pressed', other === button))
  sun.style.transform = `translate(${button.dataset.x}px, ${button.dataset.y}px)`
  $('.day').dataset.now = button.querySelector('b').textContent.toLowerCase()
  $('#notice-name').textContent = button.querySelector('b').textContent
  $('#notice-text').textContent = button.dataset.text
}
prayers.forEach((button) => { button.onclick = () => { clearInterval(playing); choose(button) } })
if (!still.matches) new IntersectionObserver(([entry], observer) => {
  if (!entry.isIntersecting) return
  observer.disconnect()
  let i = 0
  playing = setInterval(() => { choose(prayers[++i]); if (i === prayers.length - 1) clearInterval(playing) }, 1600)
}, { threshold: 1 }).observe($('.day-controls'))

const form = $('#join')
if (form) {
  form.noValidate = true
  form.onsubmit = async (event) => {
    event.preventDefault()
    const button = form.querySelector('.button'), error = $('#error'), label = button.textContent
    error.textContent = ''
    form.email.removeAttribute('aria-invalid')
    button.disabled = true
    button.textContent = 'Adding you…'
    try {
      const reply = await fetch('/waitlist', { method: 'POST', body: new FormData(form), headers: { accept: 'application/json' } })
      if (reply.ok) {
        form.hidden = true
        $('#joined').hidden = false
        return $('#joined').focus()
      }
      error.textContent = (await reply.json()).error
      if (reply.status === 400) { form.email.setAttribute('aria-invalid', 'true'); form.email.focus() }
    } catch {
      error.textContent = 'We could not reach Siraj. Check your connection and try again.'
    }
    button.disabled = false
    button.textContent = label
  }
}
