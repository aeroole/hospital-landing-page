(() => {
  const triggers = document.querySelectorAll('[data-open-gallery]');
  if (!triggers.length) return;
  const photos = [
    { file: 'building', title: 'อาคารโรงพยาบาลปิยะเวชช์ บ่อวิน', edited: true },
    { file: 'ward', title: 'หอผู้ป่วย', edited: true },
    { file: 'labour-room', title: 'แผนกห้องคลอด', edited: true },
    { file: 'operating-room', title: 'ห้องผ่าตัด' },
    { file: 'radiology', title: 'รังสีวิทยา' },
    { file: 'emergency-cart', title: 'รถช่วยชีวิตฉุกเฉิน' }
  ];

  const viewer = document.createElement('dialog');
  viewer.className = 'photo-dialog';
  viewer.setAttribute('aria-labelledby', 'photo-title');
  viewer.innerHTML = `
    <div class="photo-content">
      <div class="photo-header">
        <h2 id="photo-title" aria-live="polite"></h2>
        <button class="circle" aria-label="ปิดภาพ" autofocus><svg aria-hidden="true" class="icon i-close" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg></button>
      </div>
      <div class="photo-stage"><img alt=""></div>
      <div class="photo-tools">
        <button class="circle" data-step="-1" aria-label="ภาพก่อนหน้า"><svg aria-hidden="true" class="icon i-prev" viewBox="0 0 24 24"><path d="M15 5 8 12l7 7"/></svg></button>
        <span class="photo-count"></span>
        <button class="circle" data-step="1" aria-label="ภาพถัดไป"><svg aria-hidden="true" class="icon i-next" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
        <button class="photo-toggle"></button>
      </div>
      <p class="photo-credit"></p>
    </div>`;
  document.body.append(viewer);
  const title = viewer.querySelector('h2');
  const picture = viewer.querySelector('img');
  const toggle = viewer.querySelector('.photo-toggle');
  const credit = viewer.querySelector('.photo-credit');
  const counter = viewer.querySelector('.photo-count');
  let current = 0;
  let original = false;

  function render() {
    const photo = photos[current];
    const edited = photo.edited && !original;
    picture.src = 'assets/photo/' + photo.file + (edited ? '.webp' : '.jpg');
    picture.classList.toggle('source', !edited);
    picture.alt = photo.title;
    title.textContent = photo.title;
    counter.textContent = (current + 1) + ' / ' + photos.length;
    if (!photo.edited && document.activeElement === toggle) {
      viewer.querySelector('[data-step="1"]').focus({ preventScroll: true });
    }
    toggle.hidden = !photo.edited;
    toggle.textContent = edited ? 'ดูภาพต้นฉบับ' : 'ดูภาพปรับแต่ง';
    credit.textContent = edited
      ? 'ภาพปรับแต่งด้วย AI จากภาพถ่ายของโรงพยาบาล'
      : 'ภาพต้นฉบับจากเอกสารของโรงพยาบาล';
  }

  function select(index) {
    current = (index + photos.length) % photos.length;
    original = false;
    render();
  }

  triggers.forEach(button => {
    button.addEventListener('click', () => {
      // The cover button follows the active slide. Other buttons point to a fixed room.
      const slide = [...document.querySelectorAll('.slide')].findIndex(item => item.classList.contains('current'));
      select(button.dataset.openGallery === '' ? slide : Number(button.dataset.openGallery));
      viewer.showModal();
    });
  });
  viewer.querySelector('.photo-header button').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  toggle.addEventListener('click', () => {
    original = !original;
    render();
  });
  viewer.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => select(current + Number(button.dataset.step)));
  });
  const stage = viewer.querySelector('.photo-stage');
  let start;
  stage.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  stage.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      select(current - Math.sign(dx));
    }
  }, { passive: true });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') select(current - 1);
    if (event.key === 'ArrowRight') select(current + 1);
  });
})();
