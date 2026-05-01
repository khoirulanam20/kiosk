import { useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle,
  Hospital,
  Monitor,
  RefreshCw,
  Tv,
  User,
} from 'lucide-react';
import { useHemodialisaData } from '../context/HemodialisaDataContext.jsx';

const STATUS_TILE = {
  Ready: {
    border: 'border-emerald-400',
    bg: 'bg-emerald-50',
    Icon: CheckCircle,
    iconClass: 'text-emerald-600',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    dot: 'bg-emerald-500',
    label: 'Siap / Kosong',
    hint: 'Ruangan tersedia untuk penugasan',
  },
  'In Use': {
    border: 'border-red-400',
    bg: 'bg-red-50',
    Icon: Activity,
    iconClass: 'text-red-600',
    badge: 'bg-red-100 text-red-800 border-red-300',
    dot: 'bg-red-500',
    label: 'Sedang Berjalan',
    hint: null,
  },
  Cleaning: {
    border: 'border-amber-400',
    bg: 'bg-amber-50',
    Icon: RefreshCw,
    iconClass: 'text-amber-600',
    badge: 'bg-amber-100 text-amber-800 border-amber-300',
    dot: 'bg-amber-500',
    label: 'Pembersihan',
    hint: 'Tunggu selesai pembersihan',
  },
};

function MachineMonitorTile({ machine }) {
  const cfg = STATUS_TILE[machine.status] || STATUS_TILE.Ready;
  const { border, bg, Icon, iconClass, badge, dot, label, hint } = cfg;

  return (
    <article
      className={`rounded-2xl border-2 ${border} ${bg} p-5 lg:p-6 flex flex-col gap-3 shadow-sm min-h-[200px] lg:min-h-[220px]`}
      aria-label={`${machine.name}: ${machine.status}. ${label}.`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="rounded-xl bg-white/80 border border-slate-200/80 p-2.5 shadow-sm shrink-0">
            <Monitor className="w-7 h-7 text-slate-600" strokeWidth={2} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xl lg:text-2xl font-black text-slate-800 tracking-tight truncate">{machine.name}</h3>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">{label}</p>
          </div>
        </div>
        <span className="relative flex h-3 w-3 shrink-0 mt-1.5" aria-hidden="true">
          {machine.status === 'In Use' && (
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${dot} opacity-70`} />
          )}
          <span className={`relative inline-flex rounded-full h-3 w-3 ${dot}`} />
        </span>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <Icon className={`w-5 h-5 shrink-0 ${iconClass}`} aria-hidden="true" />
        <span className={`text-sm font-bold px-3 py-1 rounded-full border ${badge}`}>{machine.status}</span>
      </div>

      {machine.status === 'In Use' && machine.patient && (
        <div className="mt-auto pt-4 border-t border-slate-200/80">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Pasien</p>
          <p className="text-lg lg:text-xl font-bold text-slate-800 mt-1 flex items-center gap-2">
            <User className="w-5 h-5 shrink-0 text-teal-600" aria-hidden="true" />
            <span className="truncate">{machine.patient}</span>
          </p>
        </div>
      )}

      {machine.status === 'Ready' && hint && (
        <p className="mt-auto pt-4 text-sm font-semibold text-emerald-800 border-t border-emerald-200/60">{hint}</p>
      )}
      {machine.status === 'Cleaning' && hint && (
        <p className="mt-auto pt-4 text-sm font-semibold text-amber-900 border-t border-amber-200/60">{hint}</p>
      )}
    </article>
  );
}

export default function MonitorPage() {
  const { machines } = useHemodialisaData();
  const [tick, setTick] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setTick(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const ready = machines.filter(m => m.status === 'Ready').length;
  const inUse = machines.filter(m => m.status === 'In Use').length;
  const cleaning = machines.filter(m => m.status === 'Cleaning').length;
  const tgl = new Date(tick).toLocaleString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const summary = [
    {
      label: 'Total mesin / ruang',
      value: machines.length,
      sub: 'Kapasitas HD',
      ring: 'ring-slate-200',
      accent: 'bg-slate-100 text-slate-700',
    },
    {
      label: 'Siap (Ready)',
      value: ready,
      sub: 'Dapat ditugaskan',
      ring: 'ring-emerald-200',
      accent: 'bg-emerald-100 text-emerald-800',
    },
    {
      label: 'Berjalan (In Use)',
      value: inUse,
      sub: 'Sedang tindakan',
      ring: 'ring-red-200',
      accent: 'bg-red-100 text-red-800',
    },
    {
      label: 'Pembersihan',
      value: cleaning,
      sub: 'Cleaning',
      ring: 'ring-amber-200',
      accent: 'bg-amber-100 text-amber-900',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-3">
            <div className="flex items-center gap-3">
              <div className="bg-teal-600 rounded-xl p-1.5 shrink-0">
                <Hospital size={20} className="text-white" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Tv size={16} className="text-teal-600 shrink-0" aria-hidden="true" />
                  <p className="text-xs font-bold text-teal-700 uppercase tracking-wide">Monitor status</p>
                </div>
                <h1 id="monitor-mesin-title" className="text-sm font-black text-slate-800 leading-tight">
                  Status Mesin HD
                </h1>
                <p className="text-xs text-slate-400 mt-0.5">RSUD Kab. Temanggung — ruang tunggu & koridor</p>
              </div>
            </div>
            <div className="text-left sm:text-right sm:pl-4 border-t sm:border-t-0 sm:border-l border-slate-100 pt-3 sm:pt-0 sm:mt-0">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Diperbarui</p>
              <p className="text-sm font-semibold text-slate-700 tabular-nums">{tgl}</p>
              <div className="mt-1 flex items-center gap-1.5 text-emerald-600 text-xs font-semibold">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                Sinkron dengan panel perawat
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 lg:py-8" aria-labelledby="monitor-mesin-title">
        <section aria-label="Ringkasan ketersediaan" className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-6 lg:mb-8">
          {summary.map(({ label, value, sub, ring, accent }) => (
            <div
              key={label}
              className={`bg-white rounded-2xl border border-slate-200 shadow-sm px-4 py-3 lg:px-5 lg:py-4 ring-1 ${ring}`}
              role="status"
            >
              <p className="text-[10px] lg:text-xs font-semibold text-slate-500 uppercase tracking-wide">{label}</p>
              <p className="text-2xl lg:text-3xl font-black text-slate-800 mt-0.5 tabular-nums">{value}</p>
              <p className={`inline-flex mt-1 text-[10px] lg:text-xs font-semibold px-2 py-0.5 rounded-full ${accent}`}>{sub}</p>
            </div>
          ))}
        </section>

        <section aria-label="Detail status per mesin">
          <h2 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
            <Monitor size={20} className="text-teal-600" aria-hidden="true" />
            Daftar mesin
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5">
            {machines.map(m => (
              <MachineMonitorTile key={m.id} machine={m} />
            ))}
          </div>
        </section>

        <footer className="mt-8 lg:mt-10 pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-slate-500 text-xs">
          <p>
            <span className="text-slate-600 font-semibold">Legenda:</span>{' '}
            hijau = siap; merah = berjalan (ada pasien); kuning = pembersihan. Data mengikuti perubahan dari admin.
          </p>
          <p className="text-slate-400 font-medium">HD Fast Track</p>
        </footer>
      </main>
    </div>
  );
}
