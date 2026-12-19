# christmas-card

[Buat kartu di christmas-card-ark.pages.dev](https://christmas-card-ark.pages.dev/)

Tulis nama penerima dan isi surat. Nama pengirim boleh dikosongkan. Pilih **Pratinjau surat** untuk membaca hasilnya, lalu **Buat tautan** untuk menyalin tautan atau membagikannya melalui perangkat yang mendukung.

Penerima bisa membuka surat dengan menggoyangkan ponsel tiga kali, memilih **Buka tanpa goyangan**, atau mengeklik pohon di komputer. Kartu juga memuat tiga hadiah ASCII, salju, musik, dan rasi nama yang bisa disimpan sebagai PNG. Tombol **Buat kartu** membuka formulir kosong.

## Isi dan privasi

- Nama penerima dan pengirim dibatasi 60 karakter per kolom. Isi surat hingga 4.000 karakter, termasuk baris baru. Batas mengikuti panjang teks UTF-16 di browser.
- Tautan membawa nama dan pesan dalam fragmen setelah tanda pagar. Browser memprosesnya secara lokal. Situs tidak menyimpan surat di basis data. Tautan ini tidak terenkripsi, bisa disalin dan dimodifikasi. Jangan sertakan rahasia.
- Jika surat diubah, buat dan kirim tautan baru. Tautan lama tetap memuat surat lama dan tidak bisa dicabut satu per satu. Sebagian aplikasi bisa memotong tautan yang sangat panjang.
- Musik mengikuti kebijakan browser. Bila putar otomatis diblokir, sentuh layar. Pilihan mute dan status hadiah disimpan di perangkat.

## Pengembangan

Jalankan dari akar repositori dengan Node.js dan Python 3.

```sh
node build.js --site=https://christmas-card-ark.pages.dev/
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Buka [editor lokal](http://127.0.0.1:8080/). Untuk menguji kartu contoh tanpa formulir, buka [kartu Nadia](http://127.0.0.1:8080/?to=Nadia).

- `creator.js` menangani formulir, pratinjau, validasi dan tautan kartu.
- `index.html` dan `styles.css` memuat antarmuka editor serta kartu.
- `scene.js` dan `santa-art.js` menggambar pohon, Santa, lampu dan salju.
- `interactions.js` dan `experience.js` menangani surat, musik, hadiah, sensor dan rasi bintang.

## Pengujian

Jalankan setelah build. Tes Python memakai Playwright dan Google Chrome. Sensor ponsel disimulasikan.

```sh
node --test tests/audio.test.js tests/build.test.js tests/spiral.test.js
python -m pip install playwright
python test_creator.py
python test_card.py
python test_motion.py
python -m playwright install webkit
python test_regression.py
python test_resilience.py
python test_shared_link.py
```

Tes tautan membuka kartu di tab baru, menguji kondisi tanpa data sensor, dan menyimulasikan tab tersembunyi saat animasi amplop berjalan. Tes regresi memeriksa Chrome dan WebKit saat layar diputar, surat panjang digulir, serta hadiah dan rasi dibuka. Pemeriksaan audio memakai Chrome. Tes ketahanan memeriksa akses keyboard, pembatasan browser dan pemulihan setelah kegagalan ekspor PNG. Tambahkan `--live` pada perintah tes regresi untuk memeriksa situs yang sudah terbit.

Lihat [panduan publikasi](HOSTING.md) untuk menyiapkan paket dan memverifikasi situs.
