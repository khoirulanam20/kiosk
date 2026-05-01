import { useState } from 'react';
import {
  Activity,
  Bell,
  CheckCircle,
  ChevronRight,
  Clock,
  ListChecks,
  Monitor,
  PlusCircle,
  RefreshCw,
  Settings,
  Stethoscope,
  TrendingUp,
  UserCheck,
  UserX,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { SESSION_LABELS } from '../data/initialState.js';
import { genId } from '../utils/id.js';
import { today } from '../utils/date.js';
import { nextQueueNumber } from '../utils/queue.js';
import StatusBadge from '../components/common/StatusBadge.jsx';
import ConfirmModal from '../components/common/ConfirmModal.jsx';
import MachineCard from '../components/admin/MachineCard.jsx';
import { useHemodialisaData } from '../context/HemodialisaDataContext.jsx';

export default function AdminPage() {
  const {
    machines,
    setMachines,
    bookings,
    setBookings,
    stats,
    waitingList,
    setWaitingList,
    patients,
    addPatient,
    updatePatient,
    removePatient,
    showToast,
  } = useHemodialisaData();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [confirmModal, setConfirmModal] = useState({ open: false, action: null, bookingId: null, bookingName: '' });
  const [patientDeleteModal, setPatientDeleteModal] = useState({ open: false, id: null, name: '' });
  const [showAddPatient, setShowAddPatient] = useState(false);
  const [patientEditor, setPatientEditor] = useState(null);
  const [patientForm, setPatientForm] = useState({ rm: '', name: '', phone: '', password: '' });
  const [callingPatient, setCallingPatient] = useState(null);
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [filterSession, setFilterSession] = useState('Semua');
  const [newMachine, setNewMachine] = useState({ name: '', status: 'Ready' });
  const [showAddMachine, setShowAddMachine] = useState(false);

  // Derived stats
  const checkedInCount = bookings.filter(b => b.status === 'Checked-In').length;
  const noShowCount = bookings.filter(b => b.status === 'No-Show').length;
  const pendingCount = bookings.filter(b => b.status === 'Pending').length;
  const approvedCount = bookings.filter(b => b.status === 'Approved').length;
  const readyMachines = machines.filter(m => m.status === 'Ready').length;
  const inUseMachines = machines.filter(m => m.status === 'In Use').length;

  function handleAction(action, bookingId, bookingName) {
    setConfirmModal({ open: true, action, bookingId, bookingName });
  }

  function executeAction() {
    const { action, bookingId } = confirmModal;
    const statusMap = {
      approve: 'Approved',
      reject:  'Rejected',
      noshow:  'No-Show',
    };
    const newStatus = statusMap[action];
    if (action === 'approve') {
      setBookings(prev => {
        const target = prev.find(b => b.id === bookingId);
        if (!target) return prev;
        const qn = nextQueueNumber(prev, target.date, target.session);
        return prev.map(b => (b.id === bookingId ? { ...b, status: newStatus, queueNumber: qn } : b));
      });
    } else {
      setBookings(prev => prev.map(b => (b.id === bookingId ? { ...b, status: newStatus } : b)));
    }

    if (action === 'noshow') {
      // Trigger waiting list: first WL item gets notified
      if (waitingList.length > 0) {
        showToast(`Slot kosong! Notifikasi WA dikirim ke ${waitingList[0].name} (posisi #1 Waiting List).`, 'info');
      }
    }

    const messages = {
      approve: `Booking ${confirmModal.bookingName} disetujui!`,
      reject:  `Booking ${confirmModal.bookingName} ditolak.`,
      noshow:  `${confirmModal.bookingName} ditandai No-Show.`,
    };
    showToast(messages[action], action === 'reject' || action === 'noshow' ? 'error' : 'success');
    setConfirmModal({ open: false, action: null, bookingId: null, bookingName: '' });
  }

  function handleAssignMachine(bookingId, machineId) {
    const machine = machines.find(m => m.id === machineId);
    if (!machine || machine.status !== 'Ready') {
      showToast('Mesin tidak tersedia atau sedang digunakan.', 'error');
      return;
    }
    const booking = bookings.find(b => b.id === bookingId);
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, machine: machineId, status: 'Checked-In' } : b));
    setMachines(prev => prev.map(m => m.id === machineId ? { ...m, status: 'In Use', patient: booking?.name || '' } : m));
    showToast(`Pasien ditetapkan ke ${machine.name}.`, 'success');
  }

  function handleCallPatient(booking) {
    setCallingPatient(booking.id);
    showToast(`Memanggil: ${booking.name} — silakan menuju ruang HD.`, 'info');
    setTimeout(() => setCallingPatient(null), 5000);
  }

  function handleUpdateMachineStatus(machineId, newStatus) {
    setMachines(prev => prev.map(m =>
      m.id === machineId
        ? { ...m, status: newStatus, patient: newStatus !== 'In Use' ? null : m.patient }
        : m
    ));
    showToast(`Status mesin ${machineId} diubah ke ${newStatus}.`, 'success');
  }

  function handleAddMachine(e) {
    e.preventDefault();
    if (!newMachine.name.trim()) return;
    const id = `M${String(machines.length + 1).padStart(2, '0')}`;
    setMachines(prev => [...prev, { id, name: newMachine.name.trim(), status: newMachine.status, patient: null }]);
    setNewMachine({ name: '', status: 'Ready' });
    setShowAddMachine(false);
    showToast(`Mesin "${newMachine.name}" berhasil ditambahkan.`, 'success');
  }

  function handleRemoveFromWaitingList(id) {
    setWaitingList(prev => prev.filter(w => w.id !== id).map((w, i) => ({ ...w, position: i + 1 })));
    showToast('Pasien dihapus dari Waiting List.', 'info');
  }

  function handlePromoteWaitingList(wl) {
    const d = today();
    setBookings(prev => {
      const qn = nextQueueNumber(prev, d, wl.session);
      const newBooking = {
        id: genId('B'),
        rm: wl.rm,
        name: wl.name,
        date: d,
        session: wl.session,
        status: 'Approved',
        machine: null,
        phone: '-',
        queueNumber: qn,
      };
      return [...prev, newBooking];
    });
    handleRemoveFromWaitingList(wl.id);
    showToast(`${wl.name} dipromosikan dari Waiting List ke Approved.`, 'success');
  }

  const filteredBookings = bookings.filter(b => {
    const statusOk = filterStatus === 'Semua' || b.status === filterStatus;
    const sessionOk = filterSession === 'Semua' || b.session === filterSession;
    return statusOk && sessionOk;
  });

  const tabs = [
    { id: 'dashboard',   label: 'Dashboard',     Icon: TrendingUp },
    { id: 'bookings',    label: 'Booking',        Icon: ListChecks },
    { id: 'machines',    label: 'Mesin',          Icon: Monitor },
    { id: 'waitinglist', label: 'Waiting List',   Icon: Users },
    { id: 'patients',    label: 'Kelola pasien',  Icon: UserPlus },
    { id: 'masterdata',  label: 'Master Data',    Icon: Settings },
  ];

  function openAddPatient() {
    setPatientEditor(null);
    setPatientForm({ rm: '', name: '', phone: '', password: '' });
    setShowAddPatient(true);
  }

  function openEditPatient(p) {
    setShowAddPatient(false);
    setPatientEditor({ id: p.id });
    setPatientForm({ rm: p.rm, name: p.name, phone: p.phone === '-' ? '' : p.phone, password: '' });
  }

  function cancelPatientForm() {
    setShowAddPatient(false);
    setPatientEditor(null);
    setPatientForm({ rm: '', name: '', phone: '', password: '' });
  }

  function handleSavePatient(e) {
    e.preventDefault();
    if (patientEditor) {
      const patch = {
        rm: patientForm.rm.trim(),
        name: patientForm.name.trim(),
        phone: patientForm.phone.trim() || '-',
      };
      if (patientForm.password.trim()) {
        patch.password = patientForm.password.trim();
      }
      const r = updatePatient(patientEditor.id, patch);
      if (!r.ok) {
        showToast(r.error, 'error');
        return;
      }
      showToast('Data pasien diperbarui.', 'success');
    } else {
      const r = addPatient({
        rm: patientForm.rm.trim(),
        name: patientForm.name.trim(),
        phone: patientForm.phone.trim(),
        password: patientForm.password.trim(),
      });
      if (!r.ok) {
        showToast(r.error, 'error');
        return;
      }
      showToast(`Pasien ditambahkan (${r.rm}).`, 'success');
    }
    cancelPatientForm();
  }

  function confirmRemovePatient() {
    if (patientDeleteModal.id) removePatient(patientDeleteModal.id);
    showToast('Pasien dihapus dari master data.', 'info');
    setPatientDeleteModal({ open: false, id: null, name: '' });
  }

  const kpiCards = [
    {
      label: 'Total Mesin',
      value: machines.length,
      Icon: Monitor,
      color: 'bg-blue-50 border-blue-200 text-blue-700',
      iconColor: 'text-blue-600',
      sub: `${readyMachines} Ready, ${inUseMachines} In Use`,
    },
    {
      label: 'Pasien Hadir',
      value: checkedInCount,
      Icon: UserCheck,
      color: 'bg-teal-50 border-teal-200 text-teal-700',
      iconColor: 'text-teal-600',
      sub: `dari ${bookings.length} total booking`,
    },
    {
      label: 'No-Show',
      value: noShowCount,
      Icon: UserX,
      color: 'bg-red-50 border-red-200 text-red-700',
      iconColor: 'text-red-600',
      sub: `${stats.noShowRate}% dari total pasien`,
    },
    {
      label: 'Utilisasi',
      value: `${stats.utilization}%`,
      Icon: TrendingUp,
      color: 'bg-emerald-50 border-emerald-200 text-emerald-700',
      iconColor: 'text-emerald-600',
      sub: `Target ≥ 85%`,
    },
    {
      label: 'Pending',
      value: pendingCount,
      Icon: Clock,
      color: 'bg-amber-50 border-amber-200 text-amber-700',
      iconColor: 'text-amber-600',
      sub: 'Menunggu verifikasi',
    },
    {
      label: 'Avg. Tunggu',
      value: `${stats.avgWaitTime} mnt`,
      Icon: Clock,
      color: 'bg-purple-50 border-purple-200 text-purple-700',
      iconColor: 'text-purple-600',
      sub: 'Target ≤ 10 menit',
    },
  ];

  return (
    <main className="max-w-5xl mx-auto px-4 pb-10">
      {/* Admin Header */}
      <section className="py-5">
        <div className="flex items-center gap-3 bg-gradient-to-r from-slate-800 to-slate-700 text-white rounded-2xl px-5 py-4 shadow-md">
          <div className="bg-white/20 rounded-full p-2">
            <Stethoscope size={22} aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs text-slate-300">Panel Perawat & Admin</p>
            <p className="font-bold text-base">HD Fast Track — Dashboard</p>
            <p className="text-xs text-slate-400">RSUD Kabupaten Temanggung</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="relative">
              {pendingCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">{pendingCount}</span>
              )}
              <Bell size={20} aria-hidden="true" aria-label={`${pendingCount} booking pending`} />
            </span>
          </div>
        </div>
      </section>

      {/* Tab Navigation */}
      <nav aria-label="Tab navigasi admin" className="flex bg-white rounded-xl border border-slate-200 p-1 mb-5 shadow-sm overflow-x-auto gap-1">
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            aria-selected={activeTab === id}
            role="tab"
            className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1 ${
              activeTab === id
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Icon size={14} aria-hidden="true" />
            {label}
          </button>
        ))}
      </nav>

      {/* Tab: Dashboard */}
      {activeTab === 'dashboard' && (
        <section aria-labelledby="dashboard-heading">
          <h2 id="dashboard-heading" className="sr-only">Dashboard Statistik</h2>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
            {kpiCards.map(({ label, value, Icon, color, iconColor, sub }) => (
              <div key={label} className={`bg-white rounded-2xl border p-4 shadow-sm ${color}`}>
                <div className="flex items-start justify-between mb-2">
                  <p className="text-xs font-semibold text-slate-500">{label}</p>
                  <Icon size={18} className={iconColor} aria-hidden="true" />
                </div>
                <p className="text-3xl font-black text-slate-800">{value}</p>
                <p className="text-xs text-slate-500 mt-1">{sub}</p>
              </div>
            ))}
          </div>

          {/* Utilization Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm mb-4">
            <h3 className="font-bold text-slate-700 mb-3 text-sm flex items-center gap-2">
              <Activity size={16} className="text-teal-600" aria-hidden="true" />
              Utilisasi Mesin Hari Ini
            </h3>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <div className="w-full bg-slate-100 rounded-full h-4" role="progressbar" aria-valuenow={stats.utilization} aria-valuemin={0} aria-valuemax={100} aria-label={`Utilisasi mesin ${stats.utilization}%`}>
                  <div
                    className={`h-4 rounded-full transition-all duration-700 ${stats.utilization >= 85 ? 'bg-emerald-500' : stats.utilization >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                    style={{ width: `${stats.utilization}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>0%</span>
                  <span className="text-emerald-600 font-semibold">Target: 85%</span>
                  <span>100%</span>
                </div>
              </div>
              <p className="text-2xl font-black text-slate-800 w-14 text-right">{stats.utilization}%</p>
            </div>
          </div>

          {/* Machine Quick Status */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h3 className="font-bold text-slate-700 mb-3 text-sm flex items-center gap-2">
              <Monitor size={16} className="text-teal-600" aria-hidden="true" />
              Status Mesin Sekarang
            </h3>
            <div className="grid grid-cols-3 gap-2 text-center text-sm">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                <p className="text-2xl font-black text-emerald-700">{machines.filter(m => m.status === 'Ready').length}</p>
                <div className="flex items-center justify-center gap-1 mt-1">
                  <CheckCircle size={12} className="text-emerald-600" aria-hidden="true" />
                  <p className="text-xs text-emerald-700 font-semibold">Ready</p>
                </div>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-xl p-3">
                <p className="text-2xl font-black text-red-700">{machines.filter(m => m.status === 'In Use').length}</p>
                <div className="flex items-center justify-center gap-1 mt-1">
                  <Activity size={12} className="text-red-600" aria-hidden="true" />
                  <p className="text-xs text-red-700 font-semibold">In Use</p>
                </div>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                <p className="text-2xl font-black text-amber-700">{machines.filter(m => m.status === 'Cleaning').length}</p>
                <div className="flex items-center justify-center gap-1 mt-1">
                  <RefreshCw size={12} className="text-amber-600" aria-hidden="true" />
                  <p className="text-xs text-amber-700 font-semibold">Cleaning</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Tab: Bookings */}
      {activeTab === 'bookings' && (
        <section aria-labelledby="bookings-heading">
          <div className="flex items-center justify-between mb-3">
            <h2 id="bookings-heading" className="text-base font-bold text-slate-800 flex items-center gap-2">
              <ListChecks size={18} className="text-teal-600" aria-hidden="true" />
              Daftar Booking Masuk
            </h2>
            <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">{filteredBookings.length} booking</span>
          </div>

          {/* Filter */}
          <div className="flex gap-2 mb-4 flex-wrap">
            <div className="flex items-center gap-1">
              <label htmlFor="filter-status" className="text-xs text-slate-500 font-medium">Status:</label>
              <select
                id="filter-status"
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
                className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {['Semua', 'Pending', 'Approved', 'Checked-In', 'Rejected', 'No-Show', 'Reschedule'].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-1">
              <label htmlFor="filter-session" className="text-xs text-slate-500 font-medium">Sesi:</label>
              <select
                id="filter-session"
                value={filterSession}
                onChange={e => setFilterSession(e.target.value)}
                className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="Semua">Semua</option>
                {SESSION_LABELS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[700px]" role="table">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    {['No', 'No. RM', 'Nama Pasien', 'Tanggal', 'Sesi', 'Status', 'Antrian', 'Mesin', 'Aksi'].map(col => (
                      <th key={col} scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wide whitespace-nowrap">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredBookings.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-8 text-center text-slate-400 text-sm">Tidak ada booking ditemukan</td>
                    </tr>
                  ) : filteredBookings.map((booking, idx) => (
                    <tr
                      key={booking.id}
                      className={`hover:bg-slate-50 transition-colors ${callingPatient === booking.id ? 'bg-teal-50 ring-2 ring-inset ring-teal-400' : ''}`}
                    >
                      <td className="px-4 py-3 text-slate-500 text-xs">{idx + 1}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">{booking.rm}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {callingPatient === booking.id && (
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
                            </span>
                          )}
                          <span className="font-semibold text-slate-800">{booking.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                        {new Date(booking.date + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-medium">{booking.session}</span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={booking.status} />
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700 tabular-nums">
                        {booking.queueNumber != null ? booking.queueNumber : '—'}
                      </td>
                      <td className="px-4 py-3">
                        {booking.status === 'Approved' && !booking.machine ? (
                          <select
                            onChange={e => { if (e.target.value) handleAssignMachine(booking.id, e.target.value); }}
                            defaultValue=""
                            className="text-xs border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-teal-500"
                            aria-label={`Tetapkan mesin untuk ${booking.name}`}
                          >
                            <option value="">Tetapkan...</option>
                            {machines.filter(m => m.status === 'Ready').map(m => (
                              <option key={m.id} value={m.id}>{m.name}</option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-xs text-slate-500">{booking.machine || '—'}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {/* Approve */}
                          <button
                            onClick={() => handleAction('approve', booking.id, booking.name)}
                            disabled={booking.status !== 'Pending' && booking.status !== 'Reschedule'}
                            className="min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-semibold bg-teal-100 text-teal-800 hover:bg-teal-200 disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1 transition-all duration-200 flex items-center gap-1"
                            aria-label={`Approve booking ${booking.name}`}
                          >
                            <CheckCircle size={11} aria-hidden="true" /> Approve
                          </button>
                          {/* Reject */}
                          <button
                            onClick={() => handleAction('reject', booking.id, booking.name)}
                            disabled={booking.status === 'Rejected' || booking.status === 'No-Show' || booking.status === 'Checked-In'}
                            className="min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-100 text-red-800 hover:bg-red-200 disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-1 transition-all duration-200 flex items-center gap-1"
                            aria-label={`Reject booking ${booking.name}`}
                          >
                            <XCircle size={11} aria-hidden="true" /> Reject
                          </button>
                          {/* No-Show */}
                          <button
                            onClick={() => handleAction('noshow', booking.id, booking.name)}
                            disabled={booking.status === 'No-Show' || booking.status === 'Rejected'}
                            className="min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-1 transition-all duration-200 flex items-center gap-1"
                            aria-label={`Tandai no-show ${booking.name}`}
                          >
                            <UserX size={11} aria-hidden="true" /> No-Show
                          </button>
                          {/* Call */}
                          {booking.status === 'Approved' && (
                            <button
                              onClick={() => handleCallPatient(booking)}
                              className="min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-100 text-blue-800 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-1 transition-all duration-200 flex items-center gap-1"
                              aria-label={`Panggil pasien ${booking.name}`}
                            >
                              <Bell size={11} aria-hidden="true" /> Panggil
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Tab: Mesin */}
      {activeTab === 'machines' && (
        <section aria-labelledby="machines-heading">
          <div className="flex items-center justify-between mb-4">
            <h2 id="machines-heading" className="text-base font-bold text-slate-800 flex items-center gap-2">
              <Monitor size={18} className="text-teal-600" aria-hidden="true" />
              Status Mesin Real-Time
            </h2>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">{machines.length} mesin total</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" aria-label="live update aktif"></span>
            </div>
          </div>

          {/* Legend */}
          <div className="flex gap-3 mb-4 flex-wrap text-xs">
            {[
              { status: 'Ready',    color: 'bg-emerald-500', Icon: CheckCircle },
              { status: 'In Use',   color: 'bg-red-500',     Icon: Activity },
              { status: 'Cleaning', color: 'bg-amber-500',   Icon: RefreshCw },
            ].map(({ status, color, Icon }) => (
              <div key={status} className="flex items-center gap-1.5 text-slate-600">
                <Icon size={12} aria-hidden="true" className={color.replace('bg-', 'text-')} />
                <span className={`w-2 h-2 rounded-full ${color}`} aria-hidden="true"></span>
                <span>{status}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-4">
            {machines.map(machine => (
              <MachineCard key={machine.id} machine={machine} onUpdateStatus={handleUpdateMachineStatus} />
            ))}
          </div>
        </section>
      )}

      {/* Tab: Waiting List */}
      {activeTab === 'waitinglist' && (
        <section aria-labelledby="wl-heading">
          <h2 id="wl-heading" className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Users size={18} className="text-teal-600" aria-hidden="true" />
            Digital Waiting List
            <span className="text-xs font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">{waitingList.length} pasien</span>
          </h2>

          {waitingList.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm">
              <CheckCircle size={40} className="text-emerald-300 mx-auto mb-3" aria-hidden="true" />
              <p className="text-slate-500 text-sm">Waiting List kosong.</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm" role="table">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      {['Posisi', 'No. RM', 'Nama', 'Tgl. Daftar', 'Sesi', 'Aksi'].map(col => (
                        <th key={col} scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-600 uppercase">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {waitingList.map(wl => (
                      <tr key={wl.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-teal-100 text-teal-800 text-xs font-bold">#{wl.position}</span>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-700">{wl.rm}</td>
                        <td className="px-4 py-3 font-semibold text-slate-800">{wl.name}</td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          {new Date(wl.requestDate + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">{wl.session}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handlePromoteWaitingList(wl)}
                              className="min-h-[32px] px-2.5 py-1 text-xs font-semibold bg-teal-100 text-teal-800 rounded-lg hover:bg-teal-200 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all flex items-center gap-1"
                              aria-label={`Promosikan ${wl.name} dari waiting list`}
                            >
                              <ChevronRight size={11} aria-hidden="true" /> Promosikan
                            </button>
                            <button
                              onClick={() => handleRemoveFromWaitingList(wl.id)}
                              className="min-h-[32px] p-1.5 text-xs text-red-600 rounded-lg hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-400 transition-all"
                              aria-label={`Hapus ${wl.name} dari waiting list`}
                            >
                              <X size={14} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Tab: Kelola pasien */}
      {activeTab === 'patients' && (
        <section aria-labelledby="patients-heading">
          <h2 id="patients-heading" className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
            <UserPlus size={18} className="text-teal-600" aria-hidden="true" />
            Kelola pasien (master RM)
          </h2>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-4">
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 flex-wrap gap-2">
              <p className="text-sm font-semibold text-slate-700">Daftar pasien terdaftar</p>
              <button
                type="button"
                onClick={openAddPatient}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-600 text-white rounded-lg text-xs font-semibold hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
              >
                <PlusCircle size={13} aria-hidden="true" />
                Tambah pasien
              </button>
            </div>

            {(showAddPatient || patientEditor) && (
              <form
                onSubmit={handleSavePatient}
                className="px-5 py-4 border-b border-slate-100 bg-teal-50/80 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end"
              >
                <div className="min-w-[140px] flex-1">
                  <label htmlFor="admin-patient-rm" className="text-xs text-slate-600 font-medium">
                    No. RM {showAddPatient && !patientEditor ? '(opsional, otomatis jika kosong)' : ''}
                  </label>
                  <input
                    id="admin-patient-rm"
                    type="text"
                    placeholder="RM-9913"
                    value={patientForm.rm}
                    onChange={e => setPatientForm(f => ({ ...f, rm: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    required={!!patientEditor}
                  />
                </div>
                <div className="min-w-[160px] flex-1">
                  <label htmlFor="admin-patient-name" className="text-xs text-slate-600 font-medium">
                    Nama
                  </label>
                  <input
                    id="admin-patient-name"
                    type="text"
                    value={patientForm.name}
                    onChange={e => setPatientForm(f => ({ ...f, name: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    required
                  />
                </div>
                <div className="min-w-[140px] flex-1">
                  <label htmlFor="admin-patient-phone" className="text-xs text-slate-600 font-medium">
                    Telepon
                  </label>
                  <input
                    id="admin-patient-phone"
                    type="text"
                    value={patientForm.phone}
                    onChange={e => setPatientForm(f => ({ ...f, phone: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div className="w-full min-w-[200px] max-w-md">
                  <label htmlFor="admin-patient-password" className="text-xs text-slate-600 font-medium">
                    Kata sandi pasien
                  </label>
                  <input
                    id="admin-patient-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder={patientEditor ? 'Kosongkan jika tidak diubah' : 'Kosongkan = sandi demo'}
                    value={patientForm.password}
                    onChange={e => setPatientForm(f => ({ ...f, password: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Minimal 6 karakter jika diisi. Tambah pasien: kosong memakai sandi demo loket. Edit: hanya mengisi bila sandi diganti.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-semibold hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 min-h-[40px]"
                  >
                    {patientEditor ? 'Simpan perubahan' : 'Simpan'}
                  </button>
                  <button
                    type="button"
                    onClick={cancelPatientForm}
                    className="px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-white min-h-[40px]"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-sm" role="table">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    {['No. RM', 'Nama', 'Telepon', 'Terdaftar', 'Aksi'].map(col => (
                      <th key={col} scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-600 uppercase">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {patients.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-mono font-semibold text-slate-800">{p.rm}</td>
                      <td className="px-4 py-3 text-slate-800">{p.name}</td>
                      <td className="px-4 py-3 text-slate-600">{p.phone}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {p.registeredAt
                          ? new Date(p.registeredAt).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })
                          : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          <button
                            type="button"
                            onClick={() => openEditPatient(p)}
                            className="px-2 py-1 text-xs font-semibold rounded-lg bg-slate-100 text-slate-800 hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setPatientDeleteModal({ open: true, id: p.id, name: p.name })}
                            className="px-2 py-1 text-xs font-semibold rounded-lg bg-red-50 text-red-700 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-400"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className="text-xs text-slate-500">
            Menghapus pasien di sini tidak mengubah riwayat booking lama. Pastikan RM konsisten dengan rekam medis.
          </p>
        </section>
      )}

      {/* Tab: Master Data */}
      {activeTab === 'masterdata' && (
        <section aria-labelledby="master-heading">
          <h2 id="master-heading" className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Settings size={18} className="text-teal-600" aria-hidden="true" />
            Master Data Mesin
          </h2>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-4">
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100">
              <p className="text-sm font-semibold text-slate-700">Daftar Mesin HD</p>
              <button
                onClick={() => setShowAddMachine(!showAddMachine)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-600 text-white rounded-lg text-xs font-semibold hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
                aria-expanded={showAddMachine}
              >
                <PlusCircle size={13} aria-hidden="true" />
                Tambah Mesin
              </button>
            </div>

            {showAddMachine && (
              <form onSubmit={handleAddMachine} className="px-5 py-4 border-b border-slate-100 bg-teal-50 flex gap-3 items-end flex-wrap">
                <div>
                  <label htmlFor="new-machine-name" className="text-xs text-slate-600 font-medium">Nama Mesin</label>
                  <input
                    id="new-machine-name"
                    type="text"
                    placeholder="cth: Mesin 09"
                    value={newMachine.name}
                    onChange={e => setNewMachine(f => ({ ...f, name: e.target.value }))}
                    className="mt-1 block px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="new-machine-status" className="text-xs text-slate-600 font-medium">Status Awal</label>
                  <select
                    id="new-machine-status"
                    value={newMachine.status}
                    onChange={e => setNewMachine(f => ({ ...f, status: e.target.value }))}
                    className="mt-1 block px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option>Ready</option>
                    <option>Cleaning</option>
                  </select>
                </div>
                <button type="submit" className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-semibold hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all min-h-[40px]">
                  Simpan
                </button>
                <button type="button" onClick={() => setShowAddMachine(false)} className="px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-400 transition-all min-h-[40px]" aria-label="Batal tambah mesin">
                  Batal
                </button>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-sm" role="table">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    {['ID', 'Nama Mesin', 'Status', 'Pasien Aktif', 'Aksi'].map(col => (
                      <th key={col} scope="col" className="px-4 py-3 text-left text-xs font-bold text-slate-600 uppercase">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {machines.map(machine => (
                    <tr key={machine.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">{machine.id}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{machine.name}</td>
                      <td className="px-4 py-3"><StatusBadge status={machine.status === 'Ready' ? 'Approved' : machine.status === 'In Use' ? 'Checked-In' : 'Pending'} /></td>
                      <td className="px-4 py-3 text-xs text-slate-600">{machine.patient || '—'}</td>
                      <td className="px-4 py-3">
                        <select
                          value={machine.status}
                          onChange={e => handleUpdateMachineStatus(machine.id, e.target.value)}
                          className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-500"
                          aria-label={`Ubah status ${machine.name}`}
                        >
                          <option>Ready</option>
                          <option>In Use</option>
                          <option>Cleaning</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      <ConfirmModal
        open={patientDeleteModal.open}
        title="Hapus pasien?"
        message={`Hapus ${patientDeleteModal.name} dari master data? Login portal dengan RM ini tidak akan lagi berfungsi.`}
        onConfirm={confirmRemovePatient}
        onCancel={() => setPatientDeleteModal({ open: false, id: null, name: '' })}
      />

      {/* Confirm Modal */}
      <ConfirmModal
        open={confirmModal.open}
        title={
          confirmModal.action === 'approve' ? 'Konfirmasi Approve' :
          confirmModal.action === 'reject'  ? 'Konfirmasi Penolakan' :
          'Tandai No-Show'
        }
        message={
          confirmModal.action === 'approve' ? `Setujui booking untuk ${confirmModal.bookingName}?` :
          confirmModal.action === 'reject'  ? `Tolak booking ${confirmModal.bookingName}? Pasien akan dinotifikasi.` :
          `Tandai ${confirmModal.bookingName} sebagai No-Show? Slot akan dikosongkan dan Waiting List akan dinotifikasi.`
        }
        onConfirm={executeAction}
        onCancel={() => setConfirmModal({ open: false, action: null, bookingId: null, bookingName: '' })}
      />
    </main>
  );
}
