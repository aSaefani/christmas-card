# christmas-card

**Kalau Santa membawa suratmu malam ini, untuk siapa?**

[Buat kartu sendiri](https://christmas-card-ark.pages.dev/)

## Lihat cara kerja kartu

https://github.com/user-attachments/assets/dff5de9a-ca89-4cb3-9bae-b3690ed01fbd

[Unduh video asli (MP4)](assets/promo/Christmas-Card-Promotional-Film.mp4)

Video ini menunjukkan alur Christmas Card dari awal sampai akhir: menulis surat dan menambahkan tanda tangan, memilih tema serta musik, membagikan tautan atau QR, lalu penerima menggoyangkan ponsel untuk membuka surat. Di dalamnya juga terlihat animasi Santa, hadiah interaktif, dan rasi bintang nama penerima.

Tulis nama penerima dan isi surat. Nama pengirim boleh dikosongkan. Pilih **Pratinjau surat** untuk membaca hasilnya, lalu **Buat tautan** untuk menyalin tautan atau membagikannya melalui perangkat yang mendukung.

Penerima bisa membuka surat dengan menggoyangkan ponsel tiga kali, memilih **Buka tanpa goyangan**, atau mengeklik pohon di komputer. Kartu juga memuat tiga hadiah ASCII, salju, musik, dan rasi nama yang bisa disimpan sebagai PNG. Di bagian atas editor hanya ada pilihan bahasa. Penerima tetap bisa membisukan suara dari surat atau hadiah.

## Bahasa / Language

Pilih **ID**, **EN**, **日本語**, **中文** (Mandarin sederhana), atau **한국어** di bagian atas editor. Bahasa awal mengikuti browser. Tautan dan QR mengikuti bahasa dan tema saat kartu dibuat. Musik dan animasi aktif secara bawaan. Membisukan suara di pratinjau tidak mengubah kartu yang dikirim. Tautan lama tetap mengikuti pengaturan yang disimpan pengirim. Nama, isi surat dan pesan bintang tetap sesuai tulisan pengirim. Kartu lama tanpa pengaturan memakai bahasa perangkat atau pilihan yang sudah tersimpan.

Kartu bertanda tangan memakai format `#k7`. Kartu tanpa tanda tangan dengan pilihan musik, kertas, tulisan, atau gambar khusus memakai format #k6. Tautan panjang bisa memakai awalan #z dengan nomor versi yang sama bila kompresi lokal memperpendek tautan. Kartu dengan pesan hadiah khusus memakai format `#k5.`. Tanpa pesan hadiah khusus, tautan tema Malam tetap memakai format `#k3.`. Tema Emas dan Biru Salju memakai `#k4.`. Kartu balasan membuka editor dengan bahasa kartu asal dan kedua nama ditukar. Santa mengelilingi pohon, keluar di kanan dan masuk lagi dari kiri setiap 26 detik. Dalam mode kurangi gerak perangkat, jalur Santa tetap sama, salju lebih jarang, dan lampu berayun pelan. Surat langsung terbuka tanpa animasi amplop. Kartu lama yang dikirim dengan pilihan tanpa gerak tetap diam. Browser dapat menunda pemutaran musik hingga layar disentuh.

Choose **EN** in the editor before creating a link. The recipient sees the card in English without the editor menu. Personal letters and star messages stay in the language they were written in.

## Tema Natal

Pilih **Malam**, **Emas**, atau **Biru Salju** (Frosted Blue) di bawah judul formulir. Pilihan langsung terlihat pada pohon dan kertas surat. Setiap tab editor menyimpan pilihannya sendiri selama riwayat halaman tersedia. Tautan dan QR mengikuti tema saat dibuat. Tautan Salju lama otomatis memakai palet Biru Salju. Untuk mengubah kartu yang sudah dibagikan, buat tautan baru.

Tema juga berlaku untuk hadiah, rasi nama, unduhan PNG, dan tampilan awal balasan. Tema Malam adalah tampilan asli untuk kartu lama. Penerima tidak melihat pemilih tema.

## Menulis dan membalas

- **Musik & kertas surat** menyediakan enam melodi instrumental, pilihan kertas dan gaya huruf. Bentuk tulisan tangan mengikuti font yang tersedia di perangkat.
- **Lihat sebagai penerima** membuka pengalaman lengkap di tab baru. **Pratinjau surat** menampilkan tulisan dan catatan hadiah.
- **WhatsApp** membuka layanan berbagi dengan tautan kartu. Pengguna memilih penerima dan menekan kirim. **Simpan surat (PNG)** menyimpan surat beserta pohon ASCII. Pesan tersembunyi tetap berada di tautan. Surat dengan sangat banyak baris mungkin tidak muat dalam satu PNG.
- **Tulis kartu lain** membuka editor kosong di tab baru dengan tema, bahasa, dan gaya yang sama.

- Pilih **Ide ucapan** untuk melihat delapan contoh. Contoh bisa diedit dan ditambahkan di akhir tulisan yang sudah ada.
- Buka **Pesan dalam hadiah** untuk menulis hingga 120 karakter per kotak. Ilustrasi tiap kotak dapat diganti. Secara bawaan kotak merah menampilkan bola salju, emas menampilkan pohon Natal, dan biru menampilkan Rudolf. Kotak kosong tetap memakai ucapan bawaan sesuai bahasa kartu. Pesan pribadi terlihat di pratinjau pengirim dan di kotak masing-masing saat penerima membukanya.
- Buka **Pesan di bintang** untuk menulis kejutan hingga 80 karakter. Pratinjau menampilkan pesan ini. Penerima melihatnya setelah menutup surat dan mengetuk bintang tiga kali. Tanpa isian, kartu tetap memakai pesan bawaan.
- Draf dipulihkan saat halaman dimuat ulang di tab yang sama jika penyimpanan sesi diizinkan. Gunakan **Hapus draf** sebelum meninggalkan perangkat bersama. Tombol **Urungkan** bisa mengembalikan isian sampai pengguna mulai menulis lagi atau memuat ulang halaman.
- Setelah membuat tautan HTTPS, pilih **Kode QR untuk dicetak** untuk menyimpan PNG. Kode dibuat di perangkat. Batas 1.000 karakter berlaku untuk panjang tautan agar gambar tidak terlalu rapat. Surat yang lebih panjang tetap dapat dibagikan lewat tautan.
- Jika pengirim mengisi nama, **Balas dengan kartu** membuka tab penulisan dengan kedua nama ditukar. Isi surat dan kejutan tidak disalin. Pembalas perlu membagikan tautan baru sendiri.

## Tanda tangan dan pembukaan surat

Di **Tanda tangan**, gunakan jari, pena sentuh, atau mouse. Pilih **Urungkan** untuk menghapus satu goresan. Paraf akan ikut tampil di pratinjau, tautan, dan PNG. Gunakan paraf hias saja karena siapa pun yang memiliki tautan dapat menyalinnya. Goresan yang panjang bisa membuat tautan terlalu besar untuk QR.

Saat surat pertama kali dibuka, Santa melintas dan menjatuhkan amplop. Pembacaan ulang pada halaman yang sama dan mode kurangi gerak langsung membuka isi surat.

## Pasang aplikasi dan baca offline

- Buka editor melalui HTTPS. Buka [halaman surat tersimpan](https://christmas-card-ark.pages.dev/?saved=1) lalu pilih **Pasang aplikasi**. Di Safari iPhone, buka menu Bagikan dan pilih Tambahkan ke Layar Utama.
- Saat terhubung ke internet, buka surat dari tautan dan pilih **Simpan offline di perangkat ini**. Tunggu konfirmasi. Untuk membacanya lagi, buka [halaman surat tersimpan](https://christmas-card-ark.pages.dev/?saved=1) di browser atau aplikasi yang sama.
- Yang disimpan adalah salinan tautan lengkap di penyimpanan browser. Orang lain dengan akses ke profil browser yang sama dapat membacanya. Aplikasi terpasang dan browser bisa memiliki penyimpanan berbeda. Tidak ada sinkronisasi antarperangkat.
- Pilih **Hapus** di samping nama penerima untuk menghapus salinan lokal. Penghapusan data situs juga menghapus surat. Simpan tautan asli sebagai cadangan.

## Isi dan privasi

- Nama penerima dan pengirim dibatasi 60 karakter per kolom. Isi surat hingga 4.000 karakter, termasuk baris baru. Batas mengikuti panjang teks UTF-16 di browser.
- Tautan membawa nama dan pesan dalam fragmen setelah tanda pagar. Browser memprosesnya secara lokal. Situs tidak menyimpan surat di basis data. Siapa pun yang memegang kode QR juga bisa membaca surat, pesan hadiah, dan pesan bintang. Tautan ini tidak terenkripsi, bisa disalin dan dimodifikasi. Jangan sertakan rahasia.
- Jika surat diubah, buat dan kirim tautan baru. Tautan lama tetap memuat surat lama dan tidak bisa dicabut satu per satu. Sebagian aplikasi bisa memotong tautan yang sangat panjang.
- Musik mengikuti kebijakan browser. Bila putar otomatis diblokir, sentuh layar. Pilihan mute dan status hadiah disimpan di perangkat.

## Menjalankan website

Dari folder utama, jalankan perintah berikut. Proses build hanya memerlukan Node.js, tanpa instalasi paket tambahan.

~~~sh
node scripts/build-site.js --site=https://christmas-card-ark.pages.dev/
python -m http.server 8080 --bind 127.0.0.1 --directory dist
~~~

Buka [editor lokal](http://127.0.0.1:8080/) atau [contoh kartu](http://127.0.0.1:8080/?to=Nadia). Python hanya dipakai untuk server lokal.

## Susunan kode

| Lokasi | Isi |
| --- | --- |
| `index.html` | Struktur editor, pohon, hadiah, dan surat |
| `src/editor` | Formulir, tanda tangan, draf, pratinjau, tautan, QR, dan ekspor PNG |
| `src/card` | Interaksi hadiah, sensor gerak, dan pembukaan surat |
| `src/animations` | Pohon, salju, jalur Santa, dan rasi bintang |
| `src/audio` | Melodi, pemutar musik, dan efek suara |
| `src/languages` | Kamus Inggris, Jepang, Mandarin, dan Korea dengan teks sumber Indonesia |
| `src/offline` | Manifes aplikasi, penyimpanan surat, dan service worker |
| `src/shared` | Format tautan, penggantian bahasa, dan pengaturan gerak untuk editor dan penerima |
| `src/styles` | Tampilan kartu, animasi, tata letak layar kecil, formulir, dan tema |
| `assets/icons` | Ikon perangko untuk browser dan layar utama |
| `assets/images` | Gambar pratinjau saat tautan dibagikan |
| `vendor` | qrcode-generator 2.0.4 (MIT), pustaka lokal untuk membuat QR |
| `scripts/build-site.js` | Penggabungan HTML, CSS, JavaScript, dan aset publik |

## Publikasi

Edit berkas sumber, lalu jalankan kembali proses build. Untuk domain lain, ubah alamat pada argumen --site. Unggah isi folder dist ke proyek Cloudflare Pages christmas-card melalui Direct Upload. Pastikan index.html berada di akar paket. Push GitHub dan publikasi Cloudflare adalah dua langkah terpisah.

Sebelum menerbitkan, buat satu kartu di editor, buka tautannya di tab baru, lalu periksa bahasa, tema, animasi, hadiah, surat, dan balasan. Pertahankan nama sepucuk-natal.html di hasil build agar tautan lama tetap berfungsi.
