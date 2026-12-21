const form = document.querySelector('#planner')
const cards = document.querySelector('#cards')
const heading = document.querySelector('#status')
const sunday = new Date(Date.now() + 330 * 60000)
const minutes = time => Number(time.slice(0,2))*60 + Number(time.slice(3))
const clock = n => String(Math.floor(n/60)).padStart(2,'0') + ':' + String(n%60).padStart(2,'0')
const rides = []

function showRide({name, url, km, description, cost, duration}, plan, date) {
  const card = document.createElement('article')
  function add(tag, text) {
    const node = document.createElement(tag)
    node.textContent = text
    card.append(node)
    return node
  }
  const back = clock(minutes(plan.start) + duration)
  add('small', km*2 + ' km return · ₹' + cost + ' fuel')
  add('h3', name)
  add('p', description)
  add('strong', 'Leave ' + plan.start + ' · Back around ' + back)
  add('a', 'View ride →').href = url
  const invite = ['Sunday ride · ' + date, form.elements.city.selectedOptions[0].text + ' → ' + name,
    plan.meet.trim() && 'Meet at ' + plan.meet.trim(),
    'Leave ' + plan.start + ' IST · Back around ' + back + ' IST',
    'Approx. ' + km*2 + ' km round trip. Coming along?', new URL(url,location.origin).href]
  add('a', 'Invite on WhatsApp ↗').href = 'https://wa.me/?text=' + encodeURIComponent(invite.filter(Boolean).join('\n'))
  const button = add('button', 'Mark as ridden')
  const key = 'ridden:' + url
  function mark(done) {
    button.textContent = done ? '✓ Ridden · Undo' : 'Mark as ridden'
    button.setAttribute('aria-pressed', done)
  }
  try { mark(localStorage.getItem(key) === 'yes') } catch {}
  button.onclick = () => {
    const done = button.getAttribute('aria-pressed') !== 'true'
    try {
      localStorage.setItem(key, done ? 'yes' : 'no')
      mark(done)
    } catch { button.textContent = 'Device storage unavailable' }
  }
  cards.append(card)
}

function recommend() {
  const plan = Object.fromEntries(new FormData(form))
  const start = minutes(plan.start)
  const available = minutes(plan.end) - start
  const target = new Date(sunday)
  target.setUTCDate(target.getUTCDate() + ((7-target.getUTCDay())%7 ||
    (target.getUTCHours()*60+target.getUTCMinutes() >= start ? 7 : 0)))
  const date = target.toLocaleDateString('en-IN',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'})
  document.querySelector('#date').textContent = date
  cards.replaceChildren()
  if (available <= 0) {
    heading.textContent = 'Choose a return time after departure on the same day.'
    return
  }
  const matches = rides.filter(ride => ride.city === plan.city &&
    (!plan.mood || plan.mood.split(' ').some(tag => ride.tags.includes(tag))))
    .map(ride => ({...ride, cost:Math.ceil(2*ride.km*plan.price/plan.mileage)}))
    .filter(ride => ride.cost <= plan.budget && ride.duration <= available)
  heading.textContent = matches.length ? 'Sunday picks from ' + form.elements.city.selectedOptions[0].text :
    'No rides fit. Try more time, a higher fuel budget or another mood.'
  const week = Math.floor(target.getTime()/604800000)
  matches.slice(0,3).forEach((_,i) => showRide(matches[(week+i)%matches.length],plan,date))
}

async function loadCatalogue() {
  const response = await fetch('/discover')
  if (!response.ok) throw Error()
  const template = document.createElement('template')
  template.innerHTML = await response.text()
  const source = template.content
  for (const option of source.querySelectorAll('#city option')) {
    if (option.value) form.elements.city.add(new Option(option.text,option.value))
  }
  for (const card of source.querySelectorAll('.ride-card')) {
    const {city,km,types,duration} = card.dataset
    if (!(Number(km)>0)) continue
    rides.push({city,km:Number(km),tags:types.split(' '),
      duration:Math.max(duration==='long'?480:duration==='half'?180:0,60+Math.ceil(120*km/35)),
      name:card.querySelector('h2').textContent,description:card.querySelector('p').textContent,
      url:card.querySelector('.card-main').getAttribute('href')})
  }
  if (!rides.length) throw Error()
  form.elements.city.value = 'jaipur'
  form.querySelector('button').disabled = false
  form.oninput = () => {
    cards.replaceChildren()
    heading.textContent = 'Find rides to update your picks.'
  }
  form.onsubmit = event => {
    event.preventDefault()
    recommend()
    heading.focus({preventScroll:true})
    heading.scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'})
  }
  recommend()
}
loadCatalogue().catch(() => { heading.textContent = 'Could not load rides. Refresh or explore all destinations below.' })

const toggle = document.querySelector('#motion')
const motionKey = 'hiddenrides-planner-reduce-motion'
function setMotion(off) {
  document.body.classList.toggle('still',off)
  toggle.textContent = off ? 'Enable motion' : 'Reduce motion'
  toggle.setAttribute('aria-pressed',off)
}
let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
try { reduced ||= localStorage.getItem(motionKey)==='1' } catch {}
setMotion(reduced)
toggle.onclick = () => {
  reduced = !reduced
  setMotion(reduced)
  try { localStorage.setItem(motionKey,reduced?'1':'0') } catch {}
}
