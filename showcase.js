const dialog = document.querySelector('dialog');
const display = dialog.querySelector('.display');
const caption = dialog.querySelector('#caption');
const pager = dialog.querySelector('.pager');
const shots = [...document.querySelectorAll('.shots a')];
const trailers = [...document.querySelectorAll('.clip')];
let index;

function show(media, label, gallery) {
  caption.textContent = label;
  pager.hidden = !gallery;
  display.replaceChildren(media);
  if (!dialog.open) dialog.showModal();
}

function photo(i) {
  index = (i + shots.length) % shots.length;
  const img = new Image();
  img.src = shots[index].href;
  img.alt = shots[index].querySelector('img').alt;
  pager.querySelector('span').textContent = (index + 1) + ' / ' + shots.length;
  show(img, img.alt, true);
}

function watch(i) {
  const video = document.createElement('video');
  video.controls = true;
  video.playsInline = true;
  video.autoplay = true;
  video.poster = trailers[i].querySelector('img').src;
  video.src = trailers[i].href;
  video.addEventListener('error', () => {
    if (!video.isConnected) return;
    const link = document.createElement('a');
    link.href = trailers[i].href;
    link.download = '';
    link.className = 'button';
    link.textContent = 'Download video (MP4)';
    display.replaceChildren(link);
  });
  show(video, trailers[i].querySelector('h3').textContent, false);
}

// Retain direct links for browsers without dialog support and for opening in a new tab.
function intercept(el, open) {
  el.addEventListener('click', event => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    open();
  });
}
shots.forEach((el,i) => intercept(el, () => photo(i)));
document.querySelectorAll('[data-watch]').forEach(el => intercept(el, () => watch(+el.dataset.watch)));
pager.querySelector('button:first-child').onclick = () => photo(index - 1);
pager.querySelector('button:last-child').onclick = () => photo(index + 1);
dialog.querySelector('.close').onclick = () => dialog.close();
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('keydown', event => {
  if (pager.hidden) return;
  if (event.key === 'ArrowLeft') photo(index - 1);
  if (event.key === 'ArrowRight') photo(index + 1);
});
dialog.addEventListener('close', () => {
  const video = display.querySelector('video');
  if (video) {
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
  display.replaceChildren();
});
