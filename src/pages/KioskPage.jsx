import { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import {
  AlertCircle,
  Camera,
  CheckCircle,
  CheckCircle2,
  Hospital,
  Keyboard,
  LogIn,
  Monitor,
  RefreshCw,
  ScanLine,
  UserPlus,
  VideoOff,
} from 'lucide-react';
import PatientRegistrationForm from '../components/patient/PatientRegistrationForm.jsx';
import { useHemodialisaData } from '../context/HemodialisaDataContext.jsx';

const KIOSK_READER_ID = 'kiosk-qr-reader';

export default function KioskPage() {
  const { bookings, setBookings, machines, setMachines, showToast } = useHemodialisaData();
  const [kioskMode, setKioskMode] = useState('checkin');
  const [registerSuccess, setRegisterSuccess] = useState(null);
  const [manualInput, setManualInput] = useState('');
  const [phase, setPhase] = useState('standby');
  const [feedback, setFeedback] = useState('');
  const [detail, setDetail] = useState(null);
  const [cameraState, setCameraState] = useState('idle'); // idle | starting | live | error
  const [cameraMessage, setCameraMessage] = useState('');

  const bookingsRef = useRef(bookings);
  const machinesRef = useRef(machines);
  bookingsRef.current = bookings;
  machinesRef.current = machines;

  const scannerRef = useRef(null);
  const acceptingScansRef = useRef(true);
  const lastScanRef = useRef({ text: '', t: 0 });
  /** Serialisasi destroy/start agar React StrictMode tidak menumpuk beberapa <video> */
  const scannerMutexRef = useRef(Promise.resolve());

  function runScannerExclusive(task) {
    const next = scannerMutexRef.current.then(() => task(), () => task());
    scannerMutexRef.current = next.catch(() => {});
    return next;
  }

  async function destroyKioskScanner() {
    const instance = scannerRef.current;
    scannerRef.current = null;
    if (instance) {
      try {
        if (instance.isScanning) await instance.stop();
      } catch (_) {
        /* ignore */
      }
      try {
        instance.clear();
      } catch (_) {
        /* ignore */
      }
    }
    const el = document.getElementById(KIOSK_READER_ID);
    if (el) el.innerHTML = '';
  }

  function normRmKey(s) {
    return String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
  }

  function findBooking(raw) {
    const list = bookingsRef.current;
    const s = raw.trim();
    if (!s) return null;
    const norm = s.toUpperCase().replace(/\s+/g, '');
    const byId = list.find(b => b.id.toUpperCase() === norm);
    if (byId) return byId;
    return list.find(b => normRmKey(b.rm) === normRmKey(s)) || null;
  }

  function resolveBookingFromScanText(text) {
    const t = text.trim();
    let b = findBooking(t);
    if (b) return b;
    const idM = t.match(/\b(B[A-Z0-9]{3,})\b/i);
    if (idM) {
      b = findBooking(idM[1]);
      if (b) return b;
    }
    const rmM = t.match(/\b(RM\s*[-]?\s*\d+)\b/i);
    if (rmM) {
      b = findBooking(rmM[0]);
      if (b) return b;
    }
    return null;
  }

  function pauseScanner() {
    try {
      const s = scannerRef.current;
      if (s?.isScanning) s.pause(true);
    } catch (_) {
      /* ignore */
    }
  }

  function resumeScanner() {
    acceptingScansRef.current = true;
    try {
      scannerRef.current?.resume();
    } catch (_) {
      /* ignore */
    }
  }

  function resetKiosk() {
    setManualInput('');
    setPhase('standby');
    setFeedback('');
    setDetail(null);
    resumeScanner();
  }

  function runCheckIn(booking) {
    if (!booking) {
      setPhase('error');
      setFeedback('Data tidak ditemukan. Periksa kembali QR atau No. RM.');
      setDetail(null);
      return;
    }

    if (booking.status === 'Pending') {
      setPhase('error');
      setFeedback('Booking belum disetujui. Silakan tunggu konfirmasi dari perawat.');
      setDetail({ name: booking.name, rm: booking.rm });
      return;
    }
    if (booking.status === 'Rejected' || booking.status === 'No-Show') {
      setPhase('error');
      setFeedback('Booking tidak dapat digunakan. Silakan hubungi loket Hemodialisa.');
      setDetail({ name: booking.name, rm: booking.rm });
      return;
    }
    if (booking.status === 'Reschedule') {
      setPhase('error');
      setFeedback('Jadwal sedang dalam proses perubahan. Hubungi perawat HD.');
      setDetail({ name: booking.name, rm: booking.rm });
      return;
    }
    if (booking.status === 'Checked-In') {
      const mList = machinesRef.current;
      const machineLabel =
        mList.find(x => x.id === booking.machine)?.name || booking.machine || null;
      setPhase('success');
      setFeedback('Anda sudah terdaftar hadir sebelumnya.');
      setDetail({
        name: booking.name,
        rm: booking.rm,
        machine: machineLabel,
        session: booking.session,
        queueNumber: booking.queueNumber ?? null,
        already: true,
      });
      return;
    }

    if (booking.status === 'Approved') {
      setPhase('processing');
      setTimeout(() => {
        const machinesNow = machinesRef.current;
        const ready = machinesNow.find(m => m.status === 'Ready');
        const machineId = booking.machine || ready?.id;
        if (!machineId) {
          setPhase('error');
          setFeedback('Tidak ada mesin siap saat ini. Silakan tunggu di ruang tunggu HD.');
          setDetail({ name: booking.name, rm: booking.rm });
          return;
        }
        const m = machinesNow.find(x => x.id === machineId);
        if (m?.status === 'Ready') {
          setMachines(prev =>
            prev.map(x =>
              x.id === machineId ? { ...x, status: 'In Use', patient: booking.name } : x
            )
          );
        }
        setBookings(prev =>
          prev.map(b =>
            b.id === booking.id ? { ...b, status: 'Checked-In', machine: machineId } : b
          )
        );
        const machineLabel =
          machinesNow.find(x => x.id === machineId)?.name || machineId;
        setPhase('success');
        setFeedback('Check-in berhasil. Silakan menuju mesin yang ditetapkan.');
        setDetail({
          name: booking.name,
          rm: booking.rm,
          machine: machineLabel,
          session: booking.session,
          queueNumber: booking.queueNumber ?? null,
          already: false,
        });
        showToast(`Check-in: ${booking.name} → ${machineLabel}`, 'success');
      }, 700);
    }
  }

  const runCheckInRef = useRef(runCheckIn);
  runCheckInRef.current = runCheckIn;

  async function startCameraScanner() {
    return runScannerExclusive(async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraState('error');
        setCameraMessage('Peramban tidak mendukung akses kamera.');
        return;
      }
      setCameraState('starting');
      setCameraMessage('Mengaktifkan kamera…');
      await destroyKioskScanner();

      const html5 = new Html5Qrcode(KIOSK_READER_ID, { verbose: false });
      scannerRef.current = html5;

      const scanConfig = {
        fps: 12,
        qrbox: (viewfinderW, viewfinderH) => {
          const edge = Math.floor(Math.min(viewfinderW, viewfinderH) * 0.72);
          const size = Math.max(200, Math.min(edge, 520));
          return { width: size, height: size };
        },
      };

      const onScanSuccess = (decodedText) => {
        if (!acceptingScansRef.current) return;
        const now = Date.now();
        const { text: prev, t: prevT } = lastScanRef.current;
        if (decodedText === prev && now - prevT < 2500) return;
        lastScanRef.current = { text: decodedText, t: now };

        acceptingScansRef.current = false;
        pauseScanner();
        const booking = resolveBookingFromScanText(decodedText);
        runCheckInRef.current(booking);
      };

      const onScanFailure = () => {
        /* frame tanpa QR — normal */
      };

      try {
        const cameras = await Html5Qrcode.getCameras();
        if (!cameras?.length) {
          try {
            html5.clear();
          } catch (_) {
            /* ignore */
          }
          scannerRef.current = null;
          setCameraState('error');
          setCameraMessage('Tidak ada kamera yang terdeteksi. Hubungkan webcam atau izinkan akses perangkat.');
          return;
        }
        const preferred =
          cameras.find(c => /back|rear|environment|belakang/i.test(c.label)) || cameras[0];
        await html5.start(preferred.id, scanConfig, onScanSuccess, onScanFailure);
        setCameraState('live');
        setCameraMessage('Arahkan QR tiket ke kotak pemindaian.');
      } catch (err) {
        console.warn('Kiosk camera:', err);
        setCameraState('error');
        setCameraMessage(
          err?.message?.includes('Permission') || err?.name === 'NotAllowedError'
            ? 'Akses kamera ditolak. Klik «Aktifkan kamera» lalu izinkan di bilah alamat peramban.'
            : 'Gagal mengaktifkan kamera. Periksa izin perangkat atau coba lagi.'
        );
        await destroyKioskScanner();
      }
    });
  }

  useEffect(() => {
    setRegisterSuccess(null);
  }, [kioskMode]);

  useEffect(() => {
    if (kioskMode !== 'checkin') {
      acceptingScansRef.current = true;
      void runScannerExclusive(() => destroyKioskScanner());
      setCameraState('idle');
      setCameraMessage('');
      return undefined;
    }
    void startCameraScanner();
    return () => {
      acceptingScansRef.current = true;
      void runScannerExclusive(() => destroyKioskScanner());
    };
    // startCameraScanner stabil memakai ref; dependensi utama adalah kioskMode
    // eslint-disable-next-line react-hooks/exhaustive-deps -- siklus kamera mengikuti mode kiosk
  }, [kioskMode]);

  function handleSubmitManual(e) {
    e.preventDefault();
    acceptingScansRef.current = false;
    pauseScanner();
    runCheckIn(findBooking(manualInput));
  }

  function simulateScan(code) {
    setManualInput(code);
    acceptingScansRef.current = false;
    pauseScanner();
    runCheckIn(findBooking(code));
  }

  const clock = new Date().toLocaleString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <main
      id="kiosk-main"
      className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white"
      aria-labelledby="kiosk-title"
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-6 lg:py-10">
        {/* Bar atas — kios depan loket */}
        <header className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-8 pb-6 border-b border-slate-600/80">
          <div className="flex items-start gap-4">
            <div className="rounded-2xl bg-teal-600 p-3 shadow-lg shrink-0">
              <Hospital className="text-white" size={36} aria-hidden="true" />
            </div>
            <div>
              <p className="text-teal-300/90 text-xs font-bold uppercase tracking-[0.2em] mb-1">
                RSUD Kabupaten Temanggung — Hemodialisa
              </p>
              <h1 id="kiosk-title" className="text-3xl lg:text-4xl font-black text-white leading-tight">
                Self Check-In HD
              </h1>
              <p className="mt-2 text-slate-300 text-base max-w-2xl leading-relaxed">
                {kioskMode === 'checkin'
                  ? (
                    <>
                      Mode <strong className="text-white">check-in</strong>: arahkan <strong className="text-white">QR tiket</strong> ke kamera
                      atau gunakan keyboard untuk No. RM / kode booking.
                    </>
                  )
                  : (
                    <>
                      Mode <strong className="text-white">registrasi</strong>: isi data untuk mendapat <strong className="text-white">No. RM</strong>,
                      lalu gunakan No. RM tersebut untuk login portal pasien.
                    </>
                  )}
              </p>
            </div>
          </div>
          <div className="text-right text-slate-400">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Waktu lokal</p>
            <p className="text-lg font-semibold text-slate-200 tabular-nums">{clock}</p>
            {kioskMode === 'checkin' && (
              <div className="mt-2 flex items-center justify-end gap-2 text-sm text-teal-300">
                <Camera size={18} aria-hidden="true" />
                <span>{cameraState === 'live' ? 'Kamera aktif' : cameraState === 'starting' ? 'Menghubungkan kamera…' : cameraState === 'error' ? 'Kamera tidak aktif' : 'Kamera'}</span>
              </div>
            )}
          </div>
        </header>

        <div
          className="flex rounded-2xl border border-slate-600 bg-slate-900/60 p-1.5 mb-8 max-w-2xl"
          role="tablist"
          aria-label="Mode kiosk"
        >
          <button
            type="button"
            role="tab"
            aria-selected={kioskMode === 'checkin'}
            onClick={() => setKioskMode('checkin')}
            className={`flex-1 flex items-center justify-center gap-2 min-h-[52px] rounded-xl text-sm font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 focus:ring-offset-slate-900 ${
              kioskMode === 'checkin' ? 'bg-teal-600 text-white shadow-lg' : 'text-slate-300 hover:bg-slate-800/80'
            }`}
          >
            <ScanLine size={20} aria-hidden="true" />
            Scan / Check-in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={kioskMode === 'register'}
            onClick={() => setKioskMode('register')}
            className={`flex-1 flex items-center justify-center gap-2 min-h-[52px] rounded-xl text-sm font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 focus:ring-offset-slate-900 ${
              kioskMode === 'register' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-300 hover:bg-slate-800/80'
            }`}
          >
            <UserPlus size={20} aria-hidden="true" />
            Registrasi pasien
          </button>
        </div>

        {kioskMode === 'register' && (
          <section
            aria-labelledby="kiosk-register-heading"
            className="max-w-xl mx-auto mb-10 rounded-2xl border-2 border-slate-600 bg-slate-800/60 p-6 lg:p-8 shadow-xl"
          >
            <h2 id="kiosk-register-heading" className="text-xl font-bold text-white mb-2 flex items-center gap-2">
              <UserPlus className="text-emerald-400" size={22} aria-hidden="true" />
              Daftar pasien baru
            </h2>
            <p className="text-sm text-slate-400 mb-6">Data tersimpan di prototipe lokal (tanpa server).</p>
            {registerSuccess ? (
              <div className="rounded-xl border border-emerald-500/60 bg-emerald-950/40 p-6 text-center">
                <CheckCircle className="mx-auto text-emerald-400 mb-3" size={48} aria-hidden="true" />
                <p className="text-emerald-100 font-semibold">Registrasi berhasil</p>
                <p className="text-3xl font-black text-white mt-3 font-mono tracking-tight">{registerSuccess.rm}</p>
                <p className="text-sm text-slate-300 mt-1">{registerSuccess.name}</p>
                <p className="text-xs text-slate-500 mt-4">Simpan No. RM dan kata sandi untuk login portal pasien.</p>
                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setRegisterSuccess(null);
                      setKioskMode('checkin');
                    }}
                    className="flex-1 min-h-[48px] rounded-xl bg-teal-600 text-white font-bold hover:bg-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-300"
                  >
                    Lanjut ke check-in
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegisterSuccess(null)}
                    className="flex-1 min-h-[48px] rounded-xl border border-slate-500 text-slate-200 font-semibold hover:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-slate-400"
                  >
                    Daftar lagi
                  </button>
                </div>
              </div>
            ) : (
              <PatientRegistrationForm
                variant="kiosk"
                onSuccess={({ rm, name }) => setRegisterSuccess({ rm, name })}
              />
            )}
          </section>
        )}

        {kioskMode === 'checkin' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 xl:gap-10 items-start">
          {/* Kolom kiri — pratinjau kamera + pemindaian */}
          <div className="xl:col-span-7 space-y-4">
            <section aria-label="Pemindaian QR dengan kamera" className="rounded-2xl border-2 border-slate-600 bg-slate-950/50 overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between px-5 py-3 bg-slate-800/90 border-b border-slate-600">
                <div className="flex items-center gap-2">
                  <ScanLine className="text-teal-400" size={22} aria-hidden="true" />
                  <h2 className="text-lg font-bold text-white">Pemindaian QR</h2>
                </div>
                {cameraState === 'error' && (
                  <button
                    type="button"
                    onClick={() => startCameraScanner()}
                    className="min-h-[44px] px-4 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-300 focus:ring-offset-2 focus:ring-offset-slate-800"
                  >
                    Aktifkan kamera lagi
                  </button>
                )}
              </div>

              <div className="relative bg-black min-h-[420px] lg:min-h-[520px]">
                <div id={KIOSK_READER_ID} className="w-full min-h-[420px] lg:min-h-[520px]" />

                {cameraState === 'starting' && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/85 text-slate-200 z-10" role="status" aria-live="polite">
                    <RefreshCw className="animate-spin text-teal-400 mb-3" size={40} aria-hidden="true" />
                    <p className="text-base font-semibold">{cameraMessage}</p>
                  </div>
                )}

                {cameraState === 'error' && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 text-center px-8 z-10" role="alert">
                    <VideoOff className="text-red-300 mb-3" size={48} aria-hidden="true" />
                    <p className="text-base font-semibold text-red-100 max-w-md">{cameraMessage}</p>
                    <button
                      type="button"
                      onClick={() => startCameraScanner()}
                      className="mt-6 min-h-[48px] px-8 rounded-xl bg-teal-600 text-white font-semibold hover:bg-teal-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-slate-900"
                    >
                      Coba aktifkan kamera
                    </button>
                  </div>
                )}

                {phase === 'processing' && cameraState === 'live' && (
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 rounded-full bg-teal-600/95 px-5 py-2 text-sm font-bold text-white shadow-lg animate-pulse" role="status">
                    Memproses check-in…
                  </div>
                )}
              </div>

              <p className="px-5 py-3 text-sm text-slate-400 bg-slate-900/80 border-t border-slate-700">
                <span className="text-teal-400 font-semibold">Petunjuk:</span> pegang QR stabil di depan lensa ± 15–25 cm. Pastikan pencahayaan cukup. Jika kamera tidak muncul, gunakan input manual di samping.
              </p>
            </section>

            {/* Demo horizontal — desktop */}
            <section aria-label="Tombol uji coba pemindaian" className="rounded-2xl border border-slate-600 bg-slate-800/40 p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Uji tanpa QR fisik (demo)</p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => simulateScan('B004')}
                  disabled={phase === 'processing'}
                  className="min-h-[48px] flex-1 min-w-[200px] rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold px-4 py-3 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-300 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50"
                  aria-label="Simulasi scan booking B004"
                >
                  Demo: B004 (Approved)
                </button>
                <button
                  type="button"
                  onClick={() => simulateScan('RM-9902')}
                  disabled={phase === 'processing'}
                  className="min-h-[48px] flex-1 min-w-[200px] rounded-xl bg-slate-700 hover:bg-slate-600 border border-slate-600 text-slate-100 text-sm font-semibold px-4 py-3 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-300 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50"
                  aria-label="Simulasi RM-9902 pending"
                >
                  Demo: RM-9902 (Pending)
                </button>
                <button
                  type="button"
                  onClick={() => simulateScan('B001')}
                  disabled={phase === 'processing'}
                  className="min-h-[48px] flex-1 min-w-[200px] rounded-xl bg-slate-700 hover:bg-slate-600 border border-slate-600 text-slate-100 text-sm font-semibold px-4 py-3 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-300 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50"
                  aria-label="Simulasi B001 sudah check-in"
                >
                  Demo: B001 (Sudah hadir)
                </button>
              </div>
            </section>
          </div>

          {/* Kolom kanan — manual + hasil */}
          <div className="xl:col-span-5 space-y-6">
            <section aria-labelledby="kiosk-manual-heading">
              <h2 id="kiosk-manual-heading" className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                <Keyboard size={20} className="text-teal-400" aria-hidden="true" />
                Input manual (loket)
              </h2>
              <form onSubmit={handleSubmitManual} className="rounded-2xl border border-slate-600 bg-slate-800/80 p-6 shadow-xl">
                <label htmlFor="kiosk-manual-input" className="block text-sm text-slate-300 mb-2 font-medium">
                  Nomor Rekam Medis atau kode booking
                </label>
                <input
                  id="kiosk-manual-input"
                  type="text"
                  value={manualInput}
                  onChange={e => setManualInput(e.target.value)}
                  placeholder="Contoh: RM-9904 atau B004"
                  autoComplete="off"
                  className="w-full min-h-[52px] px-4 rounded-xl border-2 border-slate-500 bg-slate-900 text-white text-lg placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-teal-400"
                  aria-describedby="kiosk-manual-hint"
                />
                <p id="kiosk-manual-hint" className="text-sm text-slate-500 mt-2">
                  Huruf besar/kecil tidak mempengaruhi. Tekan Enter atau tombol di bawah.
                </p>
                <button
                  type="submit"
                  disabled={phase === 'processing' || !manualInput.trim()}
                  className="mt-5 w-full min-h-[52px] rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-900 font-bold text-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-slate-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <LogIn size={22} aria-hidden="true" />
                  Proses Check-In
                </button>
              </form>
            </section>

            <div role="status" aria-live="polite" aria-atomic="true" className="min-h-[140px]">
              {phase === 'success' && detail && (
                <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-950/60 p-6 text-center shadow-lg">
                  <div className="flex justify-center mb-2">
                    {detail.already ? (
                      <CheckCircle2 size={48} className="text-emerald-300" aria-hidden="true" />
                    ) : (
                      <CheckCircle size={48} className="text-emerald-400" aria-hidden="true" />
                    )}
                  </div>
                  <p className="text-base font-semibold text-emerald-100">{feedback}</p>
                  <p className="text-2xl font-black text-white mt-3">{detail.name}</p>
                  <p className="text-sm text-emerald-200/90 font-mono mt-1">{detail.rm}</p>
                  {detail.queueNumber != null && (
                    <p className="mt-3 text-lg font-bold text-teal-200">
                      Nomor antrian{' '}
                      <span className="font-mono text-3xl text-white tabular-nums">{detail.queueNumber}</span>
                    </p>
                  )}
                  {detail.session && (
                    <p className="text-base text-slate-200 mt-3">
                      Sesi: <span className="font-bold text-white">{detail.session}</span>
                    </p>
                  )}
                  {detail.machine && (
                    <p className="mt-4 text-xl font-black text-teal-300 flex items-center justify-center gap-2">
                      <Monitor size={22} aria-hidden="true" />
                      Mesin: {detail.machine}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={resetKiosk}
                    className="mt-6 w-full min-h-[52px] rounded-xl bg-white text-slate-900 font-bold text-base hover:bg-slate-100 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 focus:ring-offset-emerald-950"
                  >
                    Check-in pasien berikutnya
                  </button>
                </div>
              )}
              {phase === 'error' && (
                <div className="rounded-2xl border-2 border-red-400 bg-red-950/50 p-6 text-center shadow-lg">
                  <div className="flex justify-center mb-2">
                    <AlertCircle size={48} className="text-red-300" aria-hidden="true" />
                  </div>
                  <p className="text-base font-semibold text-red-100">{feedback}</p>
                  {detail?.name && (
                    <p className="text-sm text-red-200/80 mt-2">
                      {detail.name} — {detail.rm}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={resetKiosk}
                    className="mt-6 w-full min-h-[52px] rounded-xl bg-slate-700 text-white font-bold text-base hover:bg-slate-600 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-300 focus:ring-offset-2 focus:ring-offset-red-950"
                  >
                    Coba lagi
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        )}
      </div>
    </main>
  );
}
