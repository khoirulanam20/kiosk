import { useState } from 'react';
import {
  AlertCircle,
  Bell,
  Calendar,
  ChevronDown,
  Clock,
  PlusCircle,
  RefreshCw,
  Server,
  Shield,
  User,
} from 'lucide-react';
import { SESSION_LABELS, SESSION_OPTIONS } from '../data/initialState.js';
import { genId } from '../utils/id.js';
import { today } from '../utils/date.js';
import { getPrimaryQueueBooking, queueEligibleStatuses } from '../utils/queue.js';
import StatusBadge from '../components/common/StatusBadge.jsx';
import QrDisplay from '../components/patient/QrDisplay.jsx';
import { useHemodialisaData } from '../context/HemodialisaDataContext.jsx';
import { usePatientAuth } from '../context/PatientAuthContext.jsx';

export default function PatientPage() {
  const { machines, bookings, setBookings, showToast } = useHemodialisaData();
  const { patientSession } = usePatientAuth();
  const [form, setForm] = useState({ date: '', session: '' });
  const [formError, setFormError] = useState({});
  const [activeTab, setActiveTab] = useState('slot');
  const [rescheduleId, setRescheduleId] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ date: '', session: '' });

  const readySlots = machines.filter(m => m.status === 'Ready').length;
  const totalSlots = machines.length;
  const slotPercent = Math.round((readySlots / totalSlots) * 100);

  const myBookings = bookings.filter(b => b.rm === patientSession.rm);
  const latestBooking = myBookings[myBookings.length - 1] || null;

  function handleSubmit(e) {
    e.preventDefault();
    const errors = {};
    if (!form.date) errors.date = 'Pilih tanggal terlebih dahulu';
    if (!form.session) errors.session = 'Pilih sesi terlebih dahulu';
    if (form.date && form.date < today()) errors.date = 'Tanggal tidak boleh di masa lalu';
    if (Object.keys(errors).length) { setFormError(errors); return; }
    setFormError({});

    const newBooking = {
      id: genId('B'),
      rm: patientSession.rm,
      name: patientSession.name,
      date: form.date,
      session: form.session,
      status: 'Pending',
      machine: null,
      phone: '0812-3456-7890',
      queueNumber: null,
    };
    setBookings(prev => [...prev, newBooking]);
    setForm(f => ({ ...f, date: '', session: '' }));
    showToast('Booking berhasil dibuat! Menunggu persetujuan perawat.', 'success');
    setActiveTab('jadwal');
  }

  function handleReschedule(booking) {
    const diff = Math.floor((new Date(booking.date) - new Date()) / (1000 * 60 * 60 * 24));
    if (diff < 1) {
      showToast('Reschedule hanya bisa dilakukan maksimal H-1 sebelum tindakan.', 'error');
      return;
    }
    setRescheduleId(booking.id);
    setRescheduleForm({ date: booking.date, session: booking.session });
  }

  function handleRescheduleSubmit(e) {
    e.preventDefault();
    if (!rescheduleForm.date || !rescheduleForm.session) return;
    setBookings(prev => prev.map(b =>
      b.id === rescheduleId
        ? {
            ...b,
            date: rescheduleForm.date,
            session: rescheduleForm.session,
            status: 'Reschedule',
            queueNumber: null,
          }
        : b
    ));
    setRescheduleId(null);
    showToast('Permintaan reschedule berhasil dikirim.', 'info');
  }

  const tabs = [
    { id: 'slot',    label: 'Slot Tersedia', Icon: Server },
    { id: 'booking', label: 'Buat Booking',  Icon: PlusCircle },
    { id: 'jadwal',  label: 'Jadwal Saya',   Icon: Calendar },
  ];

  const primaryQueue = getPrimaryQueueBooking(myBookings, today());

  return (
    <main className="max-w-lg mx-auto px-4 pb-10">
      {/* Greeting */}
      <section className="py-5">
        <div className="flex items-center gap-3 bg-gradient-to-r from-teal-600 to-teal-500 text-white rounded-2xl px-5 py-4 shadow-md">
          <div className="bg-white/20 rounded-full p-2">
            <User size={22} aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-teal-100 font-medium">Selamat datang,</p>
            <p className="font-bold text-base leading-tight">{patientSession.name}</p>
            <p className="text-xs text-teal-100">{patientSession.rm}</p>
            {primaryQueue && (
              <p className="mt-3 pt-3 border-t border-white/20 text-teal-50 text-xs font-medium">
                Nomor antrian
                <span className="ml-2 text-2xl font-black font-mono text-white tabular-nums align-middle">
                  {primaryQueue.queueNumber}
                </span>
                <span className="block text-[11px] text-teal-100/90 mt-0.5">
                  {primaryQueue.session} ·{' '}
                  {new Date(primaryQueue.date + 'T00:00:00').toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </span>
              </p>
            )}
          </div>
          <div className="ml-auto text-right shrink-0">
            <p className="text-xs text-teal-100">Hari ini</p>
            <p className="text-sm font-semibold">{new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
          </div>
        </div>
      </section>

      {/* Tab Navigation */}
      <nav aria-label="Tab navigasi pasien" className="flex bg-white rounded-xl border border-slate-200 p-1 mb-5 shadow-sm">
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            aria-selected={activeTab === id}
            role="tab"
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1 ${
              activeTab === id
                ? 'bg-teal-600 text-white shadow-sm'
                : 'text-slate-500 hover:text-teal-600 hover:bg-teal-50'
            }`}
          >
            <Icon size={14} aria-hidden="true" />
            <span className="hidden sm:inline">{label}</span>
            <span className="sm:hidden">{label.split(' ')[0]}</span>
          </button>
        ))}
      </nav>

      {/* Tab: Slot Tersedia */}
      {activeTab === 'slot' && (
        <section aria-labelledby="slot-heading">
          <h2 id="slot-heading" className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
            <Server size={20} className="text-teal-600" aria-hidden="true" />
            Ketersediaan Mesin Hari Ini
          </h2>

          {/* Slot Summary */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm mb-4">
            <div className="flex items-end justify-between mb-3">
              <div>
                <p className="text-slate-500 text-sm mb-1">Slot Tersedia</p>
                <p className="text-5xl font-black text-teal-600">{readySlots}</p>
                <p className="text-slate-500 text-sm">dari {totalSlots} mesin total</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500 mb-1">Terisi</p>
                <p className="text-2xl font-bold text-slate-700">{slotPercent}%</p>
              </div>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-3" role="progressbar" aria-valuenow={readySlots} aria-valuemin={0} aria-valuemax={totalSlots} aria-label={`${readySlots} dari ${totalSlots} slot tersedia`}>
              <div
                className="bg-teal-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${slotPercent}%` }}
              ></div>
            </div>
            <div className="flex justify-between mt-2 text-xs text-slate-400">
              <span>0 slot</span>
              <span>{totalSlots} slot</span>
            </div>
          </div>

          {/* Session Availability */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm mb-4">
            <h3 className="font-semibold text-slate-700 mb-3 text-sm">Sesi Hari Ini</h3>
            <div className="grid grid-cols-3 gap-3">
              {SESSION_LABELS.map((sesi, i) => {
                const bookedCount = bookings.filter(b => b.session === sesi && b.date === today() && b.status !== 'Rejected' && b.status !== 'No-Show').length;
                const slotForSession = Math.max(0, 3 - bookedCount);
                return (
                  <div key={sesi} className={`rounded-xl p-3 text-center border ${slotForSession > 0 ? 'border-teal-200 bg-teal-50' : 'border-red-200 bg-red-50'}`}>
                    <p className="text-xs font-semibold text-slate-600">{sesi}</p>
                    <p className={`text-2xl font-black mt-1 ${slotForSession > 0 ? 'text-teal-700' : 'text-red-600'}`}>{slotForSession}</p>
                    <p className="text-xs text-slate-500">slot</p>
                    {slotForSession === 0 && <p className="text-xs font-semibold text-red-600 mt-1">Penuh</p>}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Schedule Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start gap-2">
              <Clock size={16} className="text-blue-600 mt-0.5 shrink-0" aria-hidden="true" />
              <div className="text-sm text-blue-800">
                <p className="font-semibold">Jadwal Operasional HD</p>
                <ul className="mt-1 space-y-0.5 text-xs text-blue-700">
                  <li>• Pagi: 07:00 – 11:00 WIB</li>
                  <li>• Siang: 11:00 – 15:00 WIB</li>
                  <li>• Sore: 15:00 – 19:00 WIB</li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Tab: Buat Booking */}
      {activeTab === 'booking' && (
        <section aria-labelledby="booking-heading">
          <h2 id="booking-heading" className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
            <PlusCircle size={20} className="text-teal-600" aria-hidden="true" />
            Buat Booking Jadwal
          </h2>

          <form onSubmit={handleSubmit} noValidate className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            {/* No RM */}
            <div>
              <label htmlFor="input-rm" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Nomor Rekam Medis
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <Shield size={16} aria-hidden="true" />
                </span>
                <input
                  id="input-rm"
                  type="text"
                  value={patientSession.rm}
                  readOnly
                  className="w-full pl-9 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 text-sm cursor-not-allowed"
                  aria-readonly="true"
                />
              </div>
            </div>

            {/* Tanggal */}
            <div>
              <label htmlFor="input-date" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Tanggal Tindakan <span className="text-red-500" aria-hidden="true">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <Calendar size={16} aria-hidden="true" />
                </span>
                <input
                  id="input-date"
                  type="date"
                  value={form.date}
                  min={today()}
                  onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                  className={`w-full pl-9 pr-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1 transition-colors ${
                    formError.date ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-white'
                  }`}
                  aria-describedby={formError.date ? 'date-error' : undefined}
                  aria-required="true"
                  aria-invalid={!!formError.date}
                />
              </div>
              {formError.date && (
                <p id="date-error" role="alert" className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle size={12} aria-hidden="true" /> {formError.date}
                </p>
              )}
            </div>

            {/* Sesi */}
            <div>
              <label htmlFor="input-session" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Sesi <span className="text-red-500" aria-hidden="true">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <Clock size={16} aria-hidden="true" />
                </span>
                <select
                  id="input-session"
                  value={form.session}
                  onChange={e => setForm(f => ({ ...f, session: e.target.value }))}
                  className={`w-full pl-9 pr-8 py-3 rounded-xl border text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1 transition-colors ${
                    formError.session ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-white'
                  }`}
                  aria-describedby={formError.session ? 'session-error' : undefined}
                  aria-required="true"
                  aria-invalid={!!formError.session}
                >
                  <option value="">-- Pilih Sesi --</option>
                  {SESSION_LABELS.map((s, i) => (
                    <option key={s} value={s}>{SESSION_OPTIONS[i]}</option>
                  ))}
                </select>
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <ChevronDown size={16} aria-hidden="true" />
                </span>
              </div>
              {formError.session && (
                <p id="session-error" role="alert" className="text-red-600 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle size={12} aria-hidden="true" /> {formError.session}
                </p>
              )}
            </div>

            {/* Info */}
            <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 text-xs text-teal-800">
              <p className="font-semibold flex items-center gap-1.5 mb-1">
                <Bell size={12} aria-hidden="true" /> Informasi Booking
              </p>
              <ul className="space-y-0.5 text-teal-700">
                <li>• Booking membutuhkan verifikasi perawat</li>
                <li>• QR Code dikirim via WhatsApp setelah disetujui</li>
                <li>• Reschedule maksimal H-1 sebelum tindakan</li>
              </ul>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-xl bg-teal-600 text-white font-semibold text-sm hover:bg-teal-700 active:scale-95 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 flex items-center justify-center gap-2 min-h-[44px]"
            >
              <PlusCircle size={18} aria-hidden="true" />
              Ajukan Booking
            </button>
          </form>
        </section>
      )}

      {/* Tab: Jadwal Saya */}
      {activeTab === 'jadwal' && (
        <section aria-labelledby="jadwal-heading">
          <h2 id="jadwal-heading" className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
            <Calendar size={20} className="text-teal-600" aria-hidden="true" />
            Jadwal Saya
          </h2>

          {myBookings.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm">
              <Calendar size={40} className="text-slate-300 mx-auto mb-3" aria-hidden="true" />
              <p className="text-slate-500 text-sm">Belum ada booking.</p>
              <button
                onClick={() => setActiveTab('booking')}
                className="mt-3 text-sm text-teal-600 font-semibold underline underline-offset-2 focus:outline-none focus:ring-2 focus:ring-teal-500 rounded"
              >
                Buat booking sekarang
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {myBookings.map(booking => (
                <article key={booking.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  {/* Header card */}
                  <div className={`px-5 py-3 flex items-center justify-between ${
                    booking.status === 'Checked-In' ? 'bg-teal-600' :
                    booking.status === 'Approved' ? 'bg-blue-600' :
                    booking.status === 'Rejected' ? 'bg-red-600' :
                    booking.status === 'No-Show' ? 'bg-slate-500' :
                    booking.status === 'Reschedule' ? 'bg-purple-600' : 'bg-amber-500'
                  }`}>
                    <span className="text-white font-bold text-sm">{booking.id}</span>
                    <StatusBadge status={booking.status} />
                  </div>

                  <div className="p-5 space-y-3">
                    {/* Details */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs text-slate-400 font-medium">Tanggal</p>
                        <p className="text-sm font-semibold text-slate-800">
                          {new Date(booking.date + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 font-medium">Sesi</p>
                        <p className="text-sm font-semibold text-slate-800">{booking.session}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 font-medium">Nomor antrian</p>
                        <p className="text-sm font-semibold text-slate-800 font-mono tabular-nums">
                          {queueEligibleStatuses.includes(booking.status) && booking.queueNumber != null
                            ? booking.queueNumber
                            : booking.status === 'Pending'
                              ? '—'
                              : queueEligibleStatuses.includes(booking.status)
                                ? 'Menunggu penomoran'
                                : '—'}
                        </p>
                      </div>
                      {booking.machine && (
                        <div>
                          <p className="text-xs text-slate-400 font-medium">Mesin</p>
                          <p className="text-sm font-semibold text-slate-800">{booking.machine}</p>
                        </div>
                      )}
                    </div>

                    {/* QR Code hanya untuk Approved / Checked-In */}
                    {(booking.status === 'Approved' || booking.status === 'Checked-In') && (
                      <QrDisplay bookingId={booking.id} name={booking.name} />
                    )}

                    {/* Pending info */}
                    {booking.status === 'Pending' && (
                      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2">
                        <Clock size={14} className="text-amber-600 mt-0.5 shrink-0" aria-hidden="true" />
                        <p className="text-xs text-amber-800">Booking sedang menunggu verifikasi perawat. QR Code akan muncul setelah disetujui.</p>
                      </div>
                    )}

                    {/* Reschedule Button */}
                    {(booking.status === 'Pending' || booking.status === 'Approved') && rescheduleId !== booking.id && (
                      <button
                        onClick={() => handleReschedule(booking)}
                        className="w-full py-2.5 rounded-xl border-2 border-teal-300 text-teal-700 font-semibold text-sm hover:bg-teal-50 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 transition-all duration-200 flex items-center justify-center gap-2 min-h-[44px]"
                      >
                        <RefreshCw size={15} aria-hidden="true" />
                        Reschedule (Maks. H-1)
                      </button>
                    )}

                    {/* Reschedule Form */}
                    {rescheduleId === booking.id && (
                      <form onSubmit={handleRescheduleSubmit} className="border-t border-slate-100 pt-3 space-y-3">
                        <p className="text-sm font-semibold text-slate-700">Pilih Jadwal Baru</p>
                        <div>
                          <label htmlFor={`rs-date-${booking.id}`} className="text-xs text-slate-600 font-medium">Tanggal Baru</label>
                          <input
                            id={`rs-date-${booking.id}`}
                            type="date"
                            value={rescheduleForm.date}
                            min={today()}
                            onChange={e => setRescheduleForm(f => ({ ...f, date: e.target.value }))}
                            className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                          />
                        </div>
                        <div>
                          <label htmlFor={`rs-session-${booking.id}`} className="text-xs text-slate-600 font-medium">Sesi Baru</label>
                          <select
                            id={`rs-session-${booking.id}`}
                            value={rescheduleForm.session}
                            onChange={e => setRescheduleForm(f => ({ ...f, session: e.target.value }))}
                            className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                          >
                            <option value="">-- Pilih Sesi --</option>
                            {SESSION_LABELS.map((s, i) => <option key={s} value={s}>{SESSION_OPTIONS[i]}</option>)}
                          </select>
                        </div>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => setRescheduleId(null)} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-400 transition-all">Batal</button>
                          <button type="submit" className="flex-1 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all">Simpan</button>
                        </div>
                      </form>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
