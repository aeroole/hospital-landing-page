const header = document.querySelector('.site-header');
const menu = header.querySelector('.menu-toggle');
const submenu = header.querySelector('.submenu');
const subToggle = submenu.querySelector('button');
const narrow = matchMedia('(max-width: 1150px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function setServices(open) {
  subToggle.setAttribute('aria-expanded', open);
  submenu.querySelector('.drop').hidden = !open;
}

function setMenu(open) {
  header.classList.toggle('expanded', open);
  menu.setAttribute('aria-expanded', open);
  if (open) header.querySelector('#primary a').focus();
  else setServices(false);
}

menu.addEventListener('click', () => setMenu(!header.classList.contains('expanded')));
subToggle.addEventListener('click', () => setServices(subToggle.getAttribute('aria-expanded') !== 'true'));
narrow.addEventListener('change', () => setMenu(false));
document.addEventListener('click', event => {
  if (!event.target.closest('.submenu')) setServices(false);
  if (!header.contains(event.target) || event.target.closest('a')) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!submenu.contains(event.target)) setServices(false);
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (subToggle.getAttribute('aria-expanded') === 'true') {
    setServices(false);
    subToggle.focus();
  } else if (header.classList.contains('expanded')) {
    setMenu(false);
    menu.focus();
  }
});
function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 8);
}
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

// Native dialogs keep keyboard focus inside and restore it to the initiating link.
function createDialog(id, label, content) {
  const dialog = document.createElement('dialog');
  dialog.id = id;
  dialog.setAttribute('aria-labelledby', id + '-title');
  dialog.innerHTML = `
    <div class="dialog-body">
      <button class="circle dismiss" aria-label="ปิด"><svg aria-hidden="true" class="icon i-close" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg></button>
      <h2 id="${id}-title">${label}</h2>
      ${content}
    </div>`;
  document.body.append(dialog);
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target.closest('.dismiss, a')) dialog.close();
    const link = event.target.closest('a');
    if (link?.hash && link.pathname === location.pathname && link.hash === location.hash) revealStandard();
  });
  return dialog;
}

const booking = createDialog('booking', 'นัดหมายแพทย์', `
  <p>โทรสอบถามตารางแพทย์ แจ้งแผนกและวันที่สะดวก แล้วรอเจ้าหน้าที่ยืนยันเวลานัด</p>
  <a class="btn" href="tel:038345111"><svg aria-hidden="true" class="icon i-phone" viewBox="0 0 24 24"><path d="M7.3 3.2a1.5 1.5 0 0 0-1.9-.8L3 3.6c-1.8.9.2 7.7 5.3 12.5s11 6.3 12.1 4.9l1.2-2.6a1.6 1.6 0 0 0-.8-2l-4.1-1.9c-.8-.4-1.4 0-2 .7l-1.2 1.3a17 17 0 0 1-6-6.1L9 9.1c.5-.5.7-1.2.3-2Z"/></svg>038 345 111</a>
  <a class="btn outline" href="tel:038345333"><svg aria-hidden="true" class="icon i-phone" viewBox="0 0 24 24"><path d="M7.3 3.2a1.5 1.5 0 0 0-1.9-.8L3 3.6c-1.8.9.2 7.7 5.3 12.5s11 6.3 12.1 4.9l1.2-2.6a1.6 1.6 0 0 0-.8-2l-4.1-1.9c-.8-.4-1.4 0-2 .7l-1.2 1.3a17 17 0 0 1-6-6.1L9 9.1c.5-.5.7-1.2.3-2Z"/></svg>038 345 333</a>
  <a class="text-link" href="contact.html">ช่องทางติดต่อและแผนที่ <svg aria-hidden="true" class="icon i-arrow" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></svg></a>
`);
document.querySelectorAll('[data-appointment]').forEach(link => {
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    event.preventDefault();
    booking.showModal();
  });
});

const search = createDialog('search', 'ค้นหาในเว็บไซต์', `
  <label class="search-box"><svg aria-hidden="true" class="icon i-search" viewBox="0 0 24 24"><path d="M18.5 10.5a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM16.3 16.3 22 22"/></svg>
    <input type="search" aria-label="ค้นหา" placeholder="ค้นหาบริการ แผนก หรือข้อมูลโรงพยาบาล" autofocus>
  </label>
  <p class="results-count" role="status"></p>
  <div class="results"></div>
`);
const topics = [
  ['นัดหมายแพทย์', 'contact.html#appointment', 'หมอ พบแพทย์ โทร จองคิว ตารางแพทย์'],
  ['ตรวจสุขภาพ', 'services.html#checkup', 'องค์กร ตรวจก่อนทำงาน ตรวจสุขภาพก่อนเข้าทำงาน พนักงาน วัคซีน ตรวจหู ตรวจตา ปอด x-ray เอกซเรย์ อบรม CPR'],
  ['สิทธิประกันสังคม', 'services.html#social', 'ผู้ประกันตน สอบถามสิทธิ์'],
  ['แผนกห้องคลอด', 'services.html#maternity', 'แม่ เด็ก ทารก สูติ นรีเวช คลอดลูก'],
  ['ศัลยกรรมและห้องผ่าตัด', 'services.html#surgery', 'กระดูก ข้อ เลเซอร์ สูตินรีเวช'],
  ['แผนกและบริการทางการแพทย์', 'services.html', 'หน่วยบริการ'],
  ['ติดต่อและการเดินทาง', 'contact.html#map', 'แผนที่ ที่อยู่ เบอร์โทร 038345111 038345333 อีเมล facebook เวลาทำการ'],
  ['เกี่ยวกับโรงพยาบาล', 'about.html', 'วิสัยทัศน์ พันธกิจ เครือ ประวัติ'],
  ['มาตรฐานบริการ', 'standards.html', 'ประกันสังคม มาตรฐานสถานพยาบาล'],
  ['บริการผู้ป่วยนอก', 'standards.html#outpatient', 'กายภาพบำบัด รักษา ฟื้นฟู OPD'],
  ['บริการเวชระเบียน', 'standards.html#records', 'ประวัติการรักษา'],
  ['บริการผู้ป่วยใน', 'standards.html#inpatient', 'หอผู้ป่วย แพทย์เฉพาะทาง รถช่วยชีวิต ฉุกเฉิน IPD'],
  ['บริการผู้ป่วยหนัก', 'standards.html#intensive', 'ICU'],
  ['บริการรังสีวิทยา', 'standards.html#radiology', 'เอกซเรย์ เอ็กซเรย์ x-ray'],
  ['บริการพยาธิวิทยาและชันสูตร', 'standards.html#laboratory', 'เลือด ห้องแล็บ lab'],
  ['บริการเภสัชกรรม', 'standards.html#pharmacy', 'ยา เภสัชกร ห้องยา'],
  ['สถิติการให้บริการ', 'statistics.html', 'ผู้ป่วย คลินิก โรค ข้อมูล']
];
// A result can link to one of the seven collapsed service standards.
function revealStandard() {
  const section = document.getElementById(location.hash.slice(1));
  if (section?.matches('.standards details')) section.open = true;
}
revealStandard();
window.addEventListener('hashchange', revealStandard);

const field = search.querySelector('input');
function renderResults() {
  const query = field.value.trim().toLowerCase().replace(/\s+/g, '');
  const matches = topics.filter(([title, , keywords]) =>
    (title + keywords).toLowerCase().replace(/\s+/g, '').includes(query)
  );
  search.querySelector('.results-count').textContent = query
    ? (matches.length ? 'พบ ' + matches.length + ' รายการ' : 'ไม่พบข้อมูล ลองใช้คำอื่นหรือติดต่อเจ้าหน้าที่')
    : 'หัวข้อแนะนำ';
  const entries = matches.length ? matches : [['ติดต่อโรงพยาบาล', 'contact.html']];
  search.querySelector('.results').innerHTML = entries.map(([title, url]) =>
    `<a href="${url}">${title} <svg aria-hidden="true" class="icon i-arrow" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></svg></a>`
  ).join('');
}
header.querySelector('.search-toggle').addEventListener('click', () => {
  setMenu(false);
  field.value = '';
  renderResults();
  search.showModal();
});
field.addEventListener('input', renderResults);
field.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.isComposing) search.querySelector('.results a').click();
});

// The progress bar is also the slide timer, so pausing never loses its position.
function initHero(hero) {
  const slides = [...hero.querySelectorAll('.slide')];
  const photos = hero.querySelectorAll('.hero-art img');
  const playButton = hero.querySelector('.toggle-play');
  const timer = hero.querySelector('.track div').animate(
    [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
    { duration: 11000, fill: 'both' }
  );
  let index = 0;
  let paused = reduced.matches;
  let inView = true;

  function syncTimer() {
    const stop = paused || !inView || document.hidden || document.querySelector('dialog[open]');
    if (stop) timer.pause();
    else timer.play();
    hero.classList.toggle('still', Boolean(stop));
    playButton.classList.toggle('paused', paused);
    playButton.setAttribute('aria-label', paused ? 'เล่นสไลด์' : 'หยุดสไลด์');
    hero.querySelector('.slides').setAttribute('aria-live', paused ? 'polite' : 'off');
  }
  function advance(step, manual = false) {
    if (manual) paused = true;
    index = (index + step + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.inert = i !== index;
      slide.classList.toggle('current', i === index);
      photos[i].classList.toggle('current', i === index);
    });
    hero.querySelector('.count').textContent = String(index + 1).padStart(2, '0');
    timer.currentTime = 0;
    syncTimer();
  }
  timer.onfinish = () => advance(1);
  hero.querySelectorAll('[data-move]').forEach(button => {
    button.addEventListener('click', () => advance(Number(button.dataset.move), true));
  });
  playButton.addEventListener('click', () => {
    paused = !paused;
    syncTimer();
  });
  hero.querySelector('.slides').addEventListener('focusin', () => {
    paused = true;
    syncTimer();
  });
  hero.addEventListener('keydown', event => {
    if (!['ArrowRight','ArrowLeft'].includes(event.key)) return;
    const step = event.key === 'ArrowRight' ? 1 : -1;
    hero.querySelector(`[data-move="${step}"]`).focus();
    advance(step, true);
  });
  let start;
  hero.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  hero.addEventListener('touchend', event => {
    if (!start) return;
    const x = event.changedTouches[0].clientX - start.clientX;
    const y = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(x) > Math.max(52, Math.abs(y) * 1.6)) advance(x < 0 ? 1 : -1, true);
  }, { passive: true });

  document.addEventListener('visibilitychange', syncTimer);
  const observer = new MutationObserver(syncTimer);
  // The photo gallery creates its dialog after the slideshow has started.
  observer.observe(document.body, { subtree: true, attributeFilter: ['open'] });
  reduced.addEventListener('change', () => {
    paused = reduced.matches;
    syncTimer();
  });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncTimer();
  }).observe(hero);
  syncTimer();
}
const hero = document.querySelector('.hero');
if (hero) initHero(hero);

const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('revealed');
    reveal.unobserve(entry.target);
  }
}, { rootMargin: '0px 0px 36px 0px' });
document.querySelectorAll('[data-reveal]').forEach(element => reveal.observe(element));
