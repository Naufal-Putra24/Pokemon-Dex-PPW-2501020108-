// ---------- 1. PENGATURAN ----------
const API = 'https://pokeapi.co/api/v2';
const PICKS = [25, 6, 150, 448, 9, 94, 149, 133, 143, 282]; // nomor Pokémon untuk carousel
const PAGE = 12; // jumlah kartu per "Tampilkan lebih banyak"

// Warna label untuk tiap tipe
const TYPE_COLOR = {
  normal: '#8A8A5C', fire: '#EE8130', water: '#4F7FEA', electric: '#D9AB0E', grass: '#5FAE36',
  ice: '#5BB8B3', fighting: '#C22E28', poison: '#A33EA1', ground: '#C79A32', flying: '#8F76EA',
  psychic: '#F95587', bug: '#8E9C12', rock: '#A08F2C', ghost: '#735797', dragon: '#6F35FC',
  dark: '#705746', steel: '#8E8EAE', fairy: '#D1699E'
};

// Nama statistik dalam bahasa Indonesia
const STAT_ID = {
  hp: 'HP', attack: 'Serangan', defense: 'Pertahanan',
  'special-attack': 'Serangan Khusus', 'special-defense': 'Pertahanan Khusus', speed: 'Kecepatan'
};

// Ikon panah (SVG) untuk tombol bulat di kartu
const ARROW = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

// ---------- 2. VARIABEL BANTU ----------
const $ = selector => document.querySelector(selector)
const cache = new Map(); // simpan data yang sudah diambil agar tidak diminta dua kali
const state = {
  all: [],   // semua nama Pokémon
  pool: [],  // nama Pokémon setelah disaring (pencarian + tipe)
  q: '',     // kata pencarian
  shown: 0   // berapa kartu yang sudah tampil
};

// ---------- 3. FUNGSI KECIL ----------
// "pikachu" -> "Pikachu", "mr-mime" -> "Mr mime"
const cap = s => s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, ' ');
const pad = n => String(n).padStart(3, '0');
// Ambil gambar resmi Pokémon dari data API
const art = d => d.sprites.other['official-artwork'].front_default || d.sprites.front_default || '';
// Buat label tipe berwarna
const chips = d => d.types.map(t =>
  `<span class="rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white" style="background:${TYPE_COLOR[t.type.name] || '#777'}">${cap(t.type.name)}</span>`
).join(' ');

// ---------- 4. MENGAMBIL DATA DARI API ----------
// Ambil data JSON dari sebuah alamat
async function getJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response.json();
}

// Ambil detail satu Pokémon (berdasarkan nama atau nomor), dengan cache
async function getPoke(key) {
  const k = String(key).toLowerCase();
  if (cache.has(k)) return cache.get(k);
  const data = await getJSON(`${API}/pokemon/${k}`);
  cache.set(String(data.id), data);
  cache.set(data.name, data);
  return data;
}

// ---------- 5. MEMBUAT TAMPILAN ----------
// Membuat HTML satu kartu Pokémon
function card(d, extra = '') {
  return `<button data-open="${d.name}" class="${extra} flex flex-col rounded-3xl bg-[#E9E7F3] p-4 text-left transition hover:bg-[#DFDAF3]">
    <span class="grid h-36 place-items-center rounded-2xl bg-white/60"><img loading="lazy" src="${art(d)}" alt="${cap(d.name)}" class="h-32 w-32 object-contain drop-shadow-lg"></span>
    <span class="mt-3 flex items-end justify-between gap-2">
      <span class="min-w-0">
        <span class="block truncate text-sm font-bold">${cap(d.name)}</span>
        <span class="mb-1.5 block text-xs text-ink/60">#${pad(d.id)}</span>
        <span class="flex flex-wrap gap-1">${chips(d)}</span>
      </span>
      <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-lime">${ARROW}</span>
    </span>
  </button>`;
}

// Membuka jendela detail
async function openModal(key) {
  const body = $('#modal-body');
  body.innerHTML = '<p class="p-10 text-center text-sm">Memuat…</p>';
  $('#modal').showModal();
  try {
    const d = await getPoke(key);
    body.innerHTML = `
      <div class="relative grid place-items-center rounded-t-3xl bg-gradient-to-br from-[#D9D0FC] to-[#B9A8FA] p-6">
        <button id="close" aria-label="Tutup" class="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white/80 text-lg font-bold hover:bg-white">×</button>
        <img src="${art(d)}" alt="${cap(d.name)}" class="h-48 w-48 object-contain drop-shadow-xl">
      </div>
      <div class="p-6">
        <p class="text-xs text-ink/60">#${pad(d.id)}</p>
        <h3 class="text-2xl font-extrabold">${cap(d.name)}</h3>
        <div class="mt-2 flex gap-1">${chips(d)}</div>
        <dl class="mt-5 grid grid-cols-3 gap-3 text-sm">
          <div><dt class="text-xs text-ink/60">Tinggi</dt><dd class="font-semibold">${d.height / 10} m</dd></div>
          <div><dt class="text-xs text-ink/60">Berat</dt><dd class="font-semibold">${d.weight / 10} kg</dd></div>
          <div><dt class="text-xs text-ink/60">Kemampuan</dt><dd class="font-semibold">${d.abilities.map(a => cap(a.ability.name)).join(', ')}</dd></div>
        </dl>
        <h4 class="mb-3 mt-6 text-sm font-bold">Statistik dasar</h4>
        <div class="space-y-2">${d.stats.map(s => `
          <div class="grid grid-cols-[110px_32px_1fr] items-center gap-2 text-xs">
            <span class="text-ink/70">${STAT_ID[s.stat.name] || cap(s.stat.name)}</span>
            <span class="font-bold">${s.base_stat}</span>
            <span class="h-2 rounded-full bg-ink/10"><span class="block h-2 rounded-full bg-violet" style="width:${Math.min(100, s.base_stat / 255 * 100)}%"></span></span>
          </div>`).join('')}
        </div>
      </div>`;
  } catch (error) {
    body.innerHTML = '<p class="p-10 text-center text-sm">Data tidak dapat dimuat. Periksa koneksi internet lalu coba lagi.</p>';
  }
}

// Menampilkan 12 kartu berikutnya di grid
async function renderMore() {
  const names = state.pool.slice(state.shown, state.shown + PAGE);
  if (!names.length) return;
  $('#more').disabled = true;
  $('#msg').textContent = 'Memuat…';

  const results = await Promise.allSettled(names.map(getPoke)); // ambil 12 sekaligus
  const html = results.filter(r => r.status === 'fulfilled').map(r => card(r.value)).join('');
  $('#grid').insertAdjacentHTML('beforeend', html);

  state.shown += names.length;
  $('#msg').textContent = '';
  $('#more').disabled = false;
  $('#more').classList.toggle('hidden', state.shown >= state.pool.length); // sembunyikan jika sudah habis
}

// Menyaring daftar berdasarkan pencarian dan tipe, lalu tampilkan ulang dari awal
async function applyFilter() {
  const type = $('#type').value;
  let base = state.all;
  $('#msg').textContent = 'Memuat…';

  if (type !== 'all') {
    try {
      const t = await getJSON(`${API}/type/${type}`);
      const names = new Set(t.pokemon.map(p => p.pokemon.name));
      base = state.all.filter(n => names.has(n));
    } catch (error) {
      $('#msg').textContent = 'Gagal memuat tipe. Coba lagi.';
      return;
    }
  }

  state.pool = base.filter(n => n.includes(state.q));
  state.shown = 0;
  $('#grid').innerHTML = '';
  $('#more').classList.add('hidden');

  if (!state.pool.length) {
    $('#msg').textContent = `Tidak ada Pokémon untuk “${state.q}”. Ubah kata kunci atau tipe.`;
    return;
  }
  renderMore();
}

// ---------- 6. MEMULAI HALAMAN ----------
async function init() {
  lucide.createIcons(); // ubah <i data-lucide="..."> menjadi ikon

  // Gambar hero dan gambar bagian bawah
  [['#hero1', 6], ['#hero2', 150], ['#hero3', 25], ['#cta-img', 94]].forEach(async ([selector, id]) => {
    try {
      const d = await getPoke(id);
      const img = $(selector);
      img.src = art(d);
      img.onload = () => img.classList.remove('opacity-0'); // munculkan perlahan
    } catch (error) { /* abaikan jika gagal */ }
  });

  // Carousel "Pilihan Teratas"
  Promise.allSettled(PICKS.map(getPoke)).then(results => {
    const ok = results.filter(r => r.status === 'fulfilled').map(r => r.value);
    $('#picks').innerHTML = ok.length
      ? ok.map(d => card(d, 'w-56 shrink-0 snap-start')).join('')
      : '<p class="text-sm text-ink/60">Pilihan tidak dapat dimuat.</p>';
  });

  // Daftar semua nama, tipe, dan angka statistik
  try {
    const [list, types, gens, abilities] = await Promise.all([
      getJSON(`${API}/pokemon?limit=100000`),
      getJSON(`${API}/type`),
      getJSON(`${API}/generation`),
      getJSON(`${API}/ability?limit=1`)
    ]);

    state.all = list.results.map(p => p.name);

    // Isi pilihan tipe (buang "unknown" dan "shapeless")
    const realTypes = types.results.filter(t => !['unknown', 'shapeless'].includes(t.name));
    $('#type').insertAdjacentHTML('beforeend', realTypes.map(t => `<option value="${t.name}">${cap(t.name)}</option>`).join(''));

    // Isi angka statistik
    $('#s-total').textContent = list.count.toLocaleString('id-ID') + '+';
    $('#s-types').textContent = realTypes.length;
    $('#s-gens').textContent = gens.count;
    $('#s-abil').textContent = abilities.count.toLocaleString('id-ID') + '+';

    applyFilter(); // tampilkan kartu pertama
  } catch (error) {
    $('#msg').innerHTML = 'Tidak dapat terhubung ke PokéAPI. <button class="font-bold text-violet underline" onclick="init()">Coba lagi</button>';
  }
}

// ---------- 7. REAKSI TERHADAP KLIK DAN KETIKAN ----------
// Pencarian: tunggu 0,25 detik setelah berhenti mengetik
let timer;
$('#q').addEventListener('input', e => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    state.q = e.target.value.trim().toLowerCase();
    applyFilter();
  }, 250);
});

$('#type').addEventListener('change', applyFilter);
$('#more').addEventListener('click', renderMore);
$('#prev').addEventListener('click', () => $('#picks').scrollBy({ left: -480 }));
$('#next').addEventListener('click', () => $('#picks').scrollBy({ left: 480 }));

// Satu pendengar klik untuk semua kartu dan tombol (termasuk yang dibuat belakangan)
document.addEventListener('click', e => {
  const opener = e.target.closest('[data-open]');
  if (opener) return openModal(opener.dataset.open);

  if (e.target.closest('[data-random]')) return openModal(1 + Math.floor(Math.random() * 1025));

  if (e.target.closest('#close') || e.target === $('#modal')) $('#modal').close();
});

init()
