# Sistem Pengurusan Pembinaan Kapal (LimbungPro)

Sistem pengurusan pembinaan kapal versi ringkas (*MVP*) untuk membantu limbungan memantau projek kapal, fasa pembinaan, kos bahan, dan nota pemeriksaan harian.

## Ciri Utama

- **Papan Pemuka (Dashboard)**: Ringkasan KPI kapal, purata kemajuan, bajet vs kos semasa, isu terbuka, dan 5 fasa seterusnya mengikut tarikh sasaran.
- **Pengurusan Projek Kapal (CRUD)**: Tambah, sunting, cari, tapis mengikut status, padam kapal, serta **eksport CSV**.
- **Penjejakan 6 Fasa Standard**: Reka bentuk, fabrikasi keluli, pemasangan badan kapal (*keel laying*), *outfitting*, *sea trial*, dan penyerahan. Kemajuan keseluruhan kapal dikira secara automatik.
- **Kos & Bahan**: Rekod perbelanjaan mengikut kategori dengan amaran visual jika kos mencapai 85% atau melebihi 100% bajet.
- **Log Pemeriksaan & Nota**: Rekod catatan harian berstatus `OK`, `Semakan`, atau `Isu`.
- **Cetakan Ringkasan**: Sokongan `@media print` untuk mencetak ringkasan projek kapal.

## Teknologi

- React 18 + Vite
- Vanilla CSS (reka bentuk maritim responsif)
- Lucide React Icons
- `localStorage` (berserta 3 data contoh sedia ada dan butang *Reset Data Contoh*)

## Cara Menjalankan

```bash
npm install
npm run dev
```

Untuk binaan produksi:

```bash
npm run build
npm run preview
```
