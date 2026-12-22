const $ = (id) => document.getElementById(id);
const demo = $('demo'), run = $('sd-run'), note = $('bm-note'), bm = $('bm');

bm.addEventListener('click', (e) => {
  e.preventDefault();
  note.textContent = 'Drag it to your bookmarks bar instead. This page’s security policy stops bookmarklets running here, so try it on the crew list below.';
});

for (const b of document.querySelectorAll('[data-copy]')) {
  b.addEventListener('click', async () => {
    const text = b.dataset.copy === 'href' ? bm.getAttribute('href') : document.querySelector('.snippet code').textContent;
    try {
      await navigator.clipboard.writeText(text);
      note.textContent = b.dataset.copy === 'href' ? 'Bookmarklet copied.' : 'Snippet copied. Paste it into the console of a page you own.';
    } catch {
      note.textContent = 'Copying was blocked. Open “Read the snippet first” and copy it from there.';
    }
  });
}

run.addEventListener('click', () => apStress(demo));
document.addEventListener('ap-stress', () => { run.textContent = window.apStressUndo ? 'Put it back' : 'Break it'; });
$('sd-fix').addEventListener('change', (e) => demo.classList.toggle('fixed', e.target.checked));
