# Recurring Transactions (Transaksi Berulang)

Fitur untuk mencatat transaksi yang berulang secara otomatis setiap periode tertentu.

## 🎯 Use Case

- **Gaji bulanan**: Otomatis tercatat setiap tanggal 25
- **Tagihan rutin**: Listrik, air, internet, Netflix setiap bulan
- **Langganan**: Spotify, iCloud, gym membership
- **Belanja rutin**: Bensin setiap minggu, belanja bulanan
- **Transfer rutin**: Kiriman orang tua, cicilan, investasi

## 📋 Fitur

✅ **Frekuensi fleksibel**: Harian, mingguan, bulanan, tahunan  
✅ **Interval custom**: Setiap 2 minggu, setiap 3 bulan, dll  
✅ **Tanggal spesifik**: Bulanan tanggal 5, mingguan hari Senin  
✅ **Tanggal mulai & akhir**: Bisa set batas waktu atau tanpa batas  
✅ **Auto-generate**: Cron job jalan setiap hari jam 00:00 WIB  
✅ **Pause/Resume**: Jeda sementara tanpa hapus template  
✅ **Badge auto**: Transaksi yang di-generate punya link ke template  

## 🗂️ File Structure

```
src/
├── app/
│   ├── (app)/recurring/
│   │   └── page.tsx                    # Halaman daftar recurring
│   └── api/cron/recurring/
│       └── route.ts                    # Cron job endpoint
├── components/recurring/
│   ├── recurring-transaction-card.tsx  # Card item dengan action
│   └── recurring-transaction-dialog.tsx# Form create/edit
├── server/
│   ├── queries/recurring.ts            # Database queries
│   └── actions/recurring.ts            # Server actions (CRUD)
├── lib/
│   ├── recurring.ts                    # Helper kalkulasi & format
│   └── validators/recurring.ts         # Zod schemas
└── prisma/
    └── schema.prisma                   # Model RecurringTransaction

vercel.json                              # Cron config (00:00 WIB)
```

## 🔧 Setup

### 1. Database Migration

Migration sudah applied:
- `20261221100909_add_recurring_transactions` → Model `RecurringTransaction`
- `20261221101539_add_recurring_link_to_transaction` → Link `Transaction.recurringId`

### 2. Cron Job (Vercel)

**`vercel.json`:**
```json
{
  "crons": [{
    "path": "/api/cron/recurring",
    "schedule": "0 17 * * *"
  }]
}
```

Schedule `0 17 * * *` = **00:00 WIB** (17:00 UTC).

**Environment Variable:**
```bash
CRON_SECRET=your-secret-token
```

Set di Vercel dashboard → Project Settings → Environment Variables.

Vercel akan otomatis hit `/api/cron/recurring` dengan header:
```
Authorization: Bearer {CRON_SECRET}
```

### 3. Test Lokal

**Run cron manually:**
```bash
curl -X GET http://localhost:3000/api/cron/recurring \
  -H "Authorization: Bearer your-secret-token"
```

**Check log:**
```bash
# Dev server akan print:
# [Recurring Cron] Running for date: 2026-12-21T00:00:00.000Z
# [Recurring Cron] Found 3 transactions to generate
# [Recurring Cron] Created transaction for Gaji, next: 2027-01-25T00:00:00.000Z
```

## 📖 Cara Pakai

### 1. Buat Recurring Transaction

**Desktop:**
1. Sidebar → **Berulang**
2. Klik **Tambah**
3. Isi form:
   - Tipe: Pengeluaran / Pemasukan / Transfer
   - Nominal & deskripsi
   - Dompet & kategori
   - **Frekuensi**: Harian / Mingguan / Bulanan / Tahunan
   - **Interval**: Setiap N periode (default 1)
   - **Tanggal**: Untuk bulanan (1-31) atau hari untuk mingguan (Senin-Minggu)
   - **Mulai**: Kapan mulai generate
   - **Berakhir**: Opsional, kosongkan kalau tidak ada batas
4. Simpan

**Mobile:**
1. Bottom nav → **Berulang**
2. Sama seperti desktop

### 2. Kelola Recurring

**Card actions:**
- **⏸️ Pause**: Jeda sementara, tidak akan generate transaksi baru
- **▶️ Resume**: Aktifkan kembali
- **✏️ Edit**: Ubah nominal, jadwal, dll
- **🗑️ Hapus**: Hapus template (transaksi yang sudah di-generate tetap ada)

### 3. Lihat Transaksi Auto-Generated

Transaksi yang otomatis dibuat dari recurring akan punya badge kecil atau indikator. Bisa dilihat di halaman **Transaksi**.

## 🧮 Logic Kalkulasi

### Next Occurrence

**Harian:**
```js
nextOccurrence = currentOccurrence + (interval * 1 hari)
// Contoh: interval=2 → setiap 2 hari
```

**Mingguan:**
```js
nextOccurrence = currentOccurrence + (interval * 7 hari)
// Lalu adjust ke dayOfWeek yang dipilih
// Contoh: interval=1, dayOfWeek=1 (Senin) → setiap Senin
```

**Bulanan:**
```js
nextOccurrence = currentOccurrence + (interval * 1 bulan)
// Lalu set tanggal ke dayOfMonth
// Edge case: 31 Januari → 28/29 Februari (last day of month)
// Contoh: interval=1, dayOfMonth=25 → setiap tanggal 25
```

**Tahunan:**
```js
nextOccurrence = currentOccurrence + (interval * 1 tahun)
// Contoh: interval=1 → setiap tahun di tanggal yang sama
```

### Auto-disable

Kalau `nextOccurrence > endDate`, recurring otomatis di-set `isActive = false`.

## 🛠️ Troubleshooting

### Cron tidak jalan

1. **Cek Vercel Cron dashboard**: Vercel → Project → Cron Jobs
2. **Cek logs**: Vercel → Project → Logs, filter `/api/cron/recurring`
3. **Test manual**:
   ```bash
   curl https://your-app.vercel.app/api/cron/recurring \
     -H "Authorization: Bearer $CRON_SECRET"
   ```

### Transaksi tidak ter-generate

1. **Cek `nextOccurrence`**: Harus `<= today`
2. **Cek `isActive`**: Harus `true`
3. **Cek `endDate`**: Kalau ada, harus `>= today`
4. **Cek wallet/category**: Jangan archived
5. **Cek cron logs**: Ada error?

### Format tanggal salah

Cron pakai **Asia/Jakarta timezone**. Kalau server UTC, convert dulu:
```js
const today = new Date(); // UTC
today.setHours(0, 0, 0, 0);
// Di production, Vercel Cron jalan di UTC tapi kita adjust di code
```

## 📊 Database Schema

```prisma
model RecurringTransaction {
  id               String   @id @default(uuid())
  userId           String
  walletId         String
  categoryId       String?
  type             TransactionType  // income | expense | transfer
  amount           BigInt
  description      String
  note             String?
  transferWalletId String?
  
  // Recurring settings
  frequency        RecurringFrequency // daily | weekly | monthly | yearly
  interval         Int      @default(1)
  dayOfMonth       Int?     // 1-31 untuk monthly
  dayOfWeek        Int?     // 0-6 untuk weekly (0=Minggu)
  startDate        DateTime @db.Date
  endDate          DateTime? @db.Date
  nextOccurrence   DateTime @db.Date
  lastGenerated    DateTime? @db.Date
  
  isActive         Boolean  @default(true)
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
  
  // Relations
  user             User
  wallet           Wallet
  category         Category?
  transferWallet   Wallet?
  transactions     Transaction[] // Transaksi yang di-generate dari template ini
}

model Transaction {
  // ... existing fields
  recurringId      String? // Link ke template recurring
  recurring        RecurringTransaction?
}
```

## 🎨 UI Components

### RecurringTransactionCard

Props:
- `recurring`: Data recurring transaction
- `categories`: List kategori untuk dialog edit
- `wallets`: List dompet untuk dialog edit

Actions:
- Toggle active/inactive
- Edit (open dialog)
- Delete (dengan confirm)

### RecurringTransactionDialog

Props:
- `categories`: List kategori
- `wallets`: List dompet
- `initial?`: Data awal untuk mode edit
- `trigger?`: Custom trigger button

Mode:
- **Create**: `initial` kosong
- **Edit**: `initial` ada

## 🚀 Future Enhancements

- [ ] **Notifikasi**: Email/push sebelum transaksi di-generate
- [ ] **Skip occurrence**: Lewati sekali tanpa ubah jadwal
- [ ] **Batch edit**: Ubah banyak recurring sekaligus
- [ ] **Template library**: Template umum (gaji, Netflix, dll)
- [ ] **Smart suggestions**: Deteksi transaksi berulang dari history
- [ ] **Variasi nominal**: Random ±10%, atau input manual setiap bulan
- [ ] **Reminder manual**: Ingatkan tapi jangan auto-create

## 📝 Notes

- Cron job berjalan **1x sehari** jam **00:00 WIB**
- Transaksi yang di-generate punya `occurredOn = nextOccurrence`
- Kalau wallet/category archived, cron **skip** generate tapi template tetap aktif
- Edit recurring **tidak mengubah** transaksi yang sudah di-generate sebelumnya
- Delete recurring **tidak menghapus** transaksi yang sudah di-generate

---

**Dibuat**: 21 Desember 2026  
**Versi**: 1.0.0  
**Status**: ✅ Production Ready
