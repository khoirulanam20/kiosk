Requirement List: HD Fast Track Scheduling System

Rumah Sakit Daerah Kabupaten Temanggung

Berikut adalah daftar kebutuhan sistem (System Requirements) yang dirancang berdasarkan proposal inovasi dan tambahan fitur utama.

Business Process Area

Requirement ID

Reference Menu

Requirement

Requirement Description

BPA-01: Landing Page & Information

REQ-LPG-001

Beranda (Home)

Public Schedule Display

Sistem menyediakan landing page yang menampilkan informasi jadwal operasional Hemodialisa secara umum.

BPA-01: Landing Page & Information

REQ-LPG-002

Ketersediaan Mesin

Real-time Machine Availability

Sistem menampilkan indikator ketersediaan mesin/slot kosong secara real-time untuk hari ini dan esok hari.

BPA-02: Booking & Scheduling System

REQ-BKG-001

Registrasi / Login

Patient Authentication

Pasien dapat login menggunakan Nomor Rekam Medis (RM) atau NIK yang terintegrasi dengan database RS.

BPA-02: Booking & Scheduling System

REQ-BKG-002

Buat Jadwal Baru

Online Slot Reservation

Pasien dapat memilih tanggal, sesi (pagi/siang/sore), dan mesin (jika diizinkan) untuk booking jadwal HD secara mandiri.

BPA-02: Booking & Scheduling System

REQ-BKG-003

Jadwal Saya

QR Code Generation

Setelah booking disetujui, sistem menghasilkan QR Code atau Barcode unik sebagai tiket masuk/Check-In pasien.

BPA-02: Booking & Scheduling System

REQ-BKG-004

Waiting List

Digital Waiting List

Jika slot penuh, sistem otomatis memasukkan pasien ke dalam Digital Waiting List berdasarkan urutan waktu mendaftar.

BPA-02: Booking & Scheduling System

REQ-BKG-005

Reschedule Jadwal

Fast Reschedule

Pasien dapat mengajukan perubahan jadwal (reschedule) maksimal H-1 sebelum tindakan.

BPA-03: Kiosk & Check-in System

REQ-KSK-001

Layar Standby Kiosk

Kiosk Interface

Sistem Kiosk menampilkan layar standby dengan instruksi yang jelas untuk melakukan scan QR/Barcode.

BPA-03: Kiosk & Check-in System

REQ-KSK-002

Scan QR/Barcode

Self Check-In

Kiosk terhubung dengan scanner, saat pasien men-scan QR, status pasien di sistem otomatis berubah menjadi "Hadir / Checked-In".

BPA-03: Kiosk & Check-in System

REQ-KSK-003

Cetak Antrian

Print Queue Ticket

Kiosk mencetak struk/tiket antrian fisik (opsional) atau menampilkan nomor bed/mesin di layar Kiosk setelah Check-in berhasil.

BPA-03: Kiosk & Check-in System

REQ-KSK-004

Manual Check-In

Fallback Input

Kiosk menyediakan keyboard virtual (touchscreen) bagi pasien untuk memasukkan No. RM manual jika bawaan QR rusak/hilang.

BPA-04: WhatsApp (WA) Gateway

REQ-WAG-001

Backend System

Booking Confirmation

Sistem otomatis mengirimkan pesan WA berisi detail booking dan gambar QR Code segera setelah jadwal dikonfirmasi.

BPA-04: WhatsApp (WA) Gateway

REQ-WAG-002

Backend System

H-1 Reminder

Sistem mengirimkan pesan pengingat jadwal HD kepada pasien pada H-1 (sehari sebelum tindakan).

BPA-04: WhatsApp (WA) Gateway

REQ-WAG-003

Backend System

H-3 Hours Reminder

Sistem mengirimkan pesan pengingat jadwal HD kepada pasien 3 jam sebelum sesi dimulai.

BPA-04: WhatsApp (WA) Gateway

REQ-WAG-004

Backend System

Auto Slot Offering

Jika ada pasien batal/no-show, sistem otomatis mengirim WA ke pasien urutan pertama di Waiting List untuk menawarkan slot kosong tersebut.

BPA-05: Display Ruang Tunggu

REQ-DSP-001

Monitor Antrian

Queue Display

Sistem menyediakan tampilan UI khusus untuk TV Monitor di ruang tunggu, menampilkan daftar antrian dan status mesin (Ready/In Use/Cleaning).

BPA-05: Display Ruang Tunggu

REQ-DSP-002

Monitor Antrian

Audio Calling System

Monitor menampilkan animasi visual dan suara panggilan (text-to-speech atau rekaman) saat perawat memanggil pasien masuk.

BPA-06: Admin & Nurse Dashboard

REQ-ADM-001

Verifikasi Jadwal

Booking Verification

Perawat/Admin dapat melihat daftar booking masuk dan melakukan verifikasi (Approve/Reject).

BPA-06: Admin & Nurse Dashboard

REQ-ADM-002

Manajemen Antrian

Patient Calling & Routing

Perawat dapat memanggil pasien dari sistem, dan menetapkan pasien ke bed/mesin HD secara spesifik.

BPA-06: Admin & Nurse Dashboard

REQ-ADM-003

Manajemen Kehadiran

No-Show Handling

Perawat dapat menandai pasien sebagai "No-Show". Tindakan ini akan memicu sistem untuk mengosongkan slot dan mengaktifkan Waiting List.

BPA-06: Admin & Nurse Dashboard

REQ-ADM-004

Master Data

Machine Management

Admin IT dapat menambah, mengedit, atau menonaktifkan mesin HD (misal: jika ada mesin rusak/maintenance).

BPA-06: Admin & Nurse Dashboard

REQ-ADM-005

Dashboard Utama

Utilization Monitoring

Sistem menampilkan dashboard statistik berupa grafik: utilisasi mesin (%), angka no-show, waktu tunggu rata-rata, dan jumlah pasien per hari.