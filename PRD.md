Product Requirements Document (PRD)

Project Name: HD Fast Track Scheduling System
Target Organization: RSUD Kabupaten Temanggung
Version: 1.0

1. Executive Summary

Penjadwalan Hemodialisa (HD) secara manual rentan terhadap miskomunikasi, antrian panjang, dan mesin idle akibat pasien no-show. Sistem HD Fast Track adalah solusi digital untuk mendigitalisasi proses registrasi, booking, antrian, dan notifikasi pasien HD guna meningkatkan utilisasi fasilitas dan kepuasan pasien.

2. Objectives (Tujuan)

Mengurangi waktu tunggu pasien menjadi ≤ 10 menit.

Menurunkan angka no-show menjadi ≤ 5% melalui pengingat otomatis.

Meningkatkan utilisasi mesin HD hingga ≥ 85%.

Meningkatkan kepuasan pasien hingga ≥ 85%.

3. User Personas

Pasien HD: Membutuhkan kemudahan booking, kepastian jadwal, dan pengingat.

Perawat/Admin HD: Membutuhkan alat bantu untuk mengatur jadwal, memanggil pasien, dan mengelola ketersediaan mesin.

Admin IT: Mengelola data master (mesin, user access).

4. Key Features & Epics (Scope)

Berdasarkan Requirement List, sistem dibagi menjadi 5 Epic utama:

Epic 1: Patient Portal (Web/PWA)

Landing page informasi ketersediaan slot.

Autentikasi via No. RM / NIK.

Reservasi jadwal dan fitur reschedule maksimal H-1.

Penerbitan QR Code sebagai tiket check-in.

Epic 2: Check-In & Kiosk

Layar standby untuk scan QR Code.

Pembaruan status "Hadir" secara otomatis.

Epic 3: Notification (WA Gateway)

Konfirmasi booking.

Pengingat jadwal (H-1 dan H-3 Jam).

Penawaran slot kosong otomatis kepada Waiting List.

Epic 4: Queue Display

Layar monitor antrian di ruang tunggu dengan audio pemanggilan.

Epic 5: Admin & Nurse Dashboard

Verifikasi jadwal masuk (Approve/Reject).

Manajemen pasien no-show.

Dashboard analitik utilisasi mesin dan statistik kehadiran.

5. Technology Stack (Rekomendasi)

Frontend: React.js / Next.js (Tailwind CSS)

Backend: Node.js / Laravel

Database: PostgreSQL / MySQL

Integration: WhatsApp API (Wablas/Qiscus/Meta), Sistem SIMRS (API).

6. Constraints & Assumptions

Sistem harus mengutamakan keamanan data medis (HIPAA/SatuSehat compliance).

Kiosk menggunakan mode terkunci (kiosk mode) pada tablet/PC berlayar sentuh.