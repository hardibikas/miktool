# Hotspot Manager (ala Mikhmon) untuk Vercel

Aplikasi web untuk mengelola hotspot MikroTik: dashboard, daftar user, sesi aktif (kick), dan generate voucher massal + cetak.
Berjalan di Vercel (fungsi serverless Node) lewat **REST API RouterOS v7**. Tidak perlu build atau dependency.

## Syarat router
- RouterOS **v7.1 atau lebih baru** (REST API tidak ada di v6).
- Aktifkan layanan web: `/ip service enable www-ssl` (atau `www`).
- Router harus **bisa diakses dari internet** (IP publik / port forward / DDNS), karena Vercel memanggil dari luar jaringan Anda.
- Buat user khusus: `/user add name=vercel group=write password=KATA_SANDI_KUAT`
- Batasi akses dengan firewall seperlunya. Alamat IP Vercel tidak tetap, jadi lindungi dengan password kuat dan user khusus.

## Deploy
1. Taruh folder ini di repo GitHub, lalu **Import Project** di Vercel (Framework: Other).
2. Isi Environment Variables:

| Nama | Contoh |
|---|---|
| `ROUTER_URL` | `https://router.contoh.com:443` |
| `ROUTER_USER` | `vercel` |
| `ROUTER_PASS` | password user router |
| `ADMIN_USER` | username login aplikasi |
| `ADMIN_PASS` | password login aplikasi |
| `SESSION_SECRET` | string acak panjang (min. 32 karakter) |
| `NODE_TLS_REJECT_UNAUTHORIZED` | `0` (hanya jika sertifikat router self-signed) |

3. Deploy, buka URL-nya, dan login.

## Catatan
- Generate voucher dibatasi 100 per permintaan agar tidak kena timeout fungsi Vercel.
- Laporan penjualan dan fitur lain Mikhmon belum ada; bisa ditambahkan di `api/data.js`.
