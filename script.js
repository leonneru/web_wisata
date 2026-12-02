const DESTINASI = [
  { id: "danau-toba", nama: "Danau Toba", lokasi: "Sumatera Utara", jenis: ["alam", "budaya"], suka: 128,
    foto: {
      alam:   { src: "assets/img/danau-toba-alam",   ket: "Panorama Danau Toba dan Pulau Samosir" },
      budaya: { src: "assets/img/danau-toba-budaya", ket: "Rumah adat Batak di Pulau Samosir" }
    },
    deskripsi: "Danau vulkanik terbesar di Asia Tenggara dengan Pulau Samosir di tengahnya. Kunjungi rumah adat Batak, belajar tenun ulos, lalu nikmati senja di tepi danau." },

  { id: "banda-neira", nama: "Banda Neira", lokasi: "Kepulauan Banda, Maluku", jenis: ["budaya", "alam"], suka: 86,
    foto: {
      alam:   { src: "assets/img/banda-neira-alam",   ket: "Gunung Api dan laut Banda" },
      budaya: { src: "assets/img/banda-neira-budaya", ket: "Benteng Belgica, peninggalan masa kolonial" }
    },
    deskripsi: "Pulau pala yang dulu diperebutkan dunia. Jelajahi Benteng Belgica dan rumah pengasingan Bung Hatta, lalu snorkeling di depan Gunung Api." },

  { id: "wakatobi", nama: "Wakatobi", lokasi: "Sulawesi Tenggara", jenis: ["alam"], suka: 154,
    foto: {
      alam: { src: "assets/img/wakatobi-alam", ket: "Terumbu karang di perairan Wakatobi" }
    },
    deskripsi: "Taman nasional laut dengan terumbu karang yang termasuk paling beragam di dunia. Air jernihnya cocok untuk menyelam dan snorkeling sepanjang tahun." },

  { id: "yogyakarta", nama: "Yogyakarta", lokasi: "DI Yogyakarta, Pulau Jawa", jenis: ["budaya", "kuliner"], suka: 203,
    foto: {
      budaya:  { src: "assets/img/yogyakarta-budaya",  ket: "Candi Prambanan di waktu senja" },
      kuliner: { src: "assets/img/yogyakarta-kuliner", ket: "Gudeg, kuliner khas Yogyakarta" }
    },
    deskripsi: "Kota budaya dengan Keraton, Candi Prambanan, dan Malioboro. Cicipi gudeg, bakpia, dan angkringan yang ramai sampai malam." },

  { id: "lombok", nama: "Lombok", lokasi: "Nusa Tenggara Barat", jenis: ["alam", "kuliner"], suka: 117,
    foto: {
      alam:    { src: "assets/img/lombok-alam",    ket: "Pantai dan Gunung Rinjani" },
      kuliner: { src: "assets/img/lombok-kuliner", ket: "Ayam taliwang, hidangan pedas khas Lombok" }
    },
    deskripsi: "Pantai pasir putih, Gunung Rinjani, dan Gili yang tenang. Jangan lewatkan ayam taliwang dan plecing kangkung yang pedasnya khas." }
];

const KEY = "panduan-wisata-v1";
let state = { suka: {}, komentar: {} };
try { state = Object.assign(state, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
const simpan = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

const daftar = document.getElementById("daftar");
const info = document.getElementById("info-hasil");
const kosong = document.getElementById("kosong");
const inputCari = document.getElementById("cari");
const modalFoto = new bootstrap.Modal("#modalFoto");
const modalKomentar = new bootstrap.Modal("#modalKomentar");
let filterAktif = "semua";
let kataCari = "";
let destAktif = null;

const ikonLokasi = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>';
const ikonHati = '<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.3-8-11.2A4.8 4.8 0 0 1 12 7a4.8 4.8 0 0 1 8 2.8C20 15.7 12 21 12 21z"/></svg>';
const huruf = s => s.charAt(0).toUpperCase() + s.slice(1);
const jumlahSuka = d => d.suka + (state.suka[d.id] ? 1 : 0);
const jumlahKomentar = d => (state.komentar[d.id] || []).length;

function fotoUntuk(d) {
  const j = (filterAktif === "semua" || filterAktif === "alam")
    ? (d.foto.alam ? "alam" : d.jenis[0])
    : filterAktif;
  return { jenis: j, ...d.foto[j] };
}

const WARNA = { alam: ["#2d6a4f", "#48cae4"], budaya: ["#7b2d26", "#f2b134"], kuliner: ["#c1121f", "#ffb703"] };
function placeholder(nama, jenis) {
  const [a, b] = WARNA[jenis];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    <rect width="1200" height="900" fill="url(#g)"/>
    <text x="60" y="720" font-family="Georgia,serif" font-size="44" fill="#fff" opacity=".85">${huruf(jenis)}</text>
    <text x="60" y="800" font-family="Georgia,serif" font-size="76" font-weight="700" fill="#fff">${nama}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function render(animasi = true) {
  const q = kataCari.trim().toLowerCase();
  const tampil = DESTINASI.filter(d =>
    (filterAktif === "semua" || d.jenis.includes(filterAktif)) &&
    (!q || d.nama.toLowerCase().includes(q) || d.lokasi.toLowerCase().includes(q))
  );

  info.textContent = `Menampilkan ${tampil.length} dari ${DESTINASI.length} destinasi` +
    (filterAktif === "semua" ? "" : ` jenis ${filterAktif}`) +
    (q ? ` untuk "${kataCari.trim()}"` : "");

  kosong.classList.toggle("d-none", tampil.length > 0);
  if (!tampil.length) {
    document.getElementById("kosongTeks").textContent = q
      ? `Tidak ada destinasi yang cocok dengan "${kataCari.trim()}".`
      : "Belum ada destinasi untuk jenis ini.";
  }

  daftar.innerHTML = tampil.map((d, i) => {
    const f = fotoUntuk(d);
    return `
    <div class="col-12 col-md-6 col-lg-4 dest ${animasi ? "masuk" : ""}" style="animation-delay:${i * 70}ms" data-id="${d.id}">
      <div class="foto-wrap" role="button" tabindex="0" data-zoom data-ket="${f.ket}" aria-label="Perbesar foto ${d.nama}">
        <img src="${f.src}.jpg" alt="${f.ket}" loading="lazy" data-nama="${d.nama}" data-jenis="${f.jenis}">
        <span class="zoom">Perbesar foto</span>
      </div>
      <div class="dest-body">
        <h3>${d.nama}</h3>
        <div class="lokasi">${ikonLokasi}<span>${d.lokasi}</span></div>
        <div>${d.jenis.map(j => `<span class="chip">${huruf(j)}</span>`).join("")}</div>
        <p>${d.deskripsi}</p>
        <div class="aksi">
          <button class="btn btn-wisata btn-like ${state.suka[d.id] ? "liked" : ""}" data-like aria-pressed="${!!state.suka[d.id]}">
            ${ikonHati}<span data-jml>${jumlahSuka(d)}</span>
          </button>
          <button class="btn btn-wisata" data-komentar>Komentar (<span data-kom>${jumlahKomentar(d)}</span>)</button>
        </div>
      </div>
    </div>`;
  }).join("");

  daftar.querySelectorAll("img").forEach(img =>
    img.addEventListener("error", () => { img.src = placeholder(img.dataset.nama, img.dataset.jenis); }, { once: true })
  );
}

document.querySelector(".filter-bar").addEventListener("click", e => {
  const btn = e.target.closest("[data-filter]");
  if (!btn) return;
  document.querySelectorAll("[data-filter]").forEach(b => b.classList.toggle("active", b === btn));
  filterAktif = btn.dataset.filter;
  render(true);
});

inputCari.addEventListener("input", () => {
  kataCari = inputCari.value;
  render(false);
});

document.getElementById("resetCari").addEventListener("click", () => {
  inputCari.value = "";
  kataCari = "";
  filterAktif = "semua";
  document.querySelectorAll("[data-filter]").forEach(b => b.classList.toggle("active", b.dataset.filter === "semua"));
  render(true);
  inputCari.focus();
});

daftar.addEventListener("click", e => {
  const kartu = e.target.closest("[data-id]");
  if (!kartu) return;
  const d = DESTINASI.find(x => x.id === kartu.dataset.id);

  if (e.target.closest("[data-like]")) {
    const btn = e.target.closest("[data-like]");
    state.suka[d.id] = !state.suka[d.id];
    simpan();
    btn.classList.toggle("liked", state.suka[d.id]);
    btn.setAttribute("aria-pressed", state.suka[d.id]);
    btn.querySelector("[data-jml]").textContent = jumlahSuka(d);
    btn.classList.remove("pop"); void btn.offsetWidth; btn.classList.add("pop");
  } else if (e.target.closest("[data-komentar]")) {
    destAktif = d;
    document.getElementById("judulKomentar").textContent = `Komentar tentang ${d.nama}`;
    tampilKomentar();
    modalKomentar.show();
  } else if (e.target.closest("[data-zoom]")) {
    const wrap = e.target.closest("[data-zoom]");
    const img = wrap.querySelector("img");
    const besar = document.getElementById("fotoBesar");
    besar.src = img.currentSrc || img.src;
    besar.alt = wrap.dataset.ket;
    document.getElementById("fotoCaption").textContent = `${d.nama} - ${wrap.dataset.ket}`;
    modalFoto.show();
  }
});

daftar.addEventListener("keydown", e => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-zoom]")) { e.preventDefault(); e.target.click(); }
});

function tampilKomentar() {
  const ul = document.getElementById("daftarKomentar");
  const list = state.komentar[destAktif.id] || [];
  ul.innerHTML = "";
  if (!list.length) {
    ul.innerHTML = '<li class="text-muted">Belum ada komentar. Jadilah yang pertama bercerita.</li>';
    return;
  }
  list.slice().reverse().forEach(k => {
    const li = document.createElement("li");
    li.className = "komentar";
    const b = document.createElement("b"); b.textContent = k.nama;
    const s = document.createElement("small"); s.textContent = k.waktu;
    const p = document.createElement("p"); p.textContent = k.teks;
    li.append(b, s, p);
    ul.append(li);
  });
}

document.getElementById("formKomentar").addEventListener("submit", e => {
  e.preventDefault();
  const nama = document.getElementById("inNama").value.trim();
  const teks = document.getElementById("inTeks").value.trim();
  const err = document.getElementById("errKomentar");
  if (!nama || !teks) { err.textContent = "Isi nama dan komentarmu dulu."; return; }
  err.textContent = "";
  (state.komentar[destAktif.id] ||= []).push({
    nama, teks,
    waktu: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
  });
  simpan();
  document.getElementById("inTeks").value = "";
  tampilKomentar();
  const kom = document.querySelector(`[data-id="${destAktif.id}"] [data-kom]`);
  if (kom) kom.textContent = jumlahKomentar(destAktif);
});

const nav = document.getElementById("nav");
const atur = () => nav.classList.toggle("scrolled", window.scrollY > 40);
window.addEventListener("scroll", atur, { passive: true });
atur();

render(true);