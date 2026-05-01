import { Activity, CheckCircle, Monitor, RefreshCw, User } from 'lucide-react';

export default function MachineCard({ machine, onUpdateStatus }) {
  const statusConfig = {
    Ready: {
      border: 'border-emerald-400',
      bg: 'bg-emerald-50',
      icon: <CheckCircle size={16} className="text-emerald-600" aria-hidden="true" />,
      badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      dot: 'bg-emerald-500',
    },
    'In Use': {
      border: 'border-red-400',
      bg: 'bg-red-50',
      icon: <Activity size={16} className="text-red-600" aria-hidden="true" />,
      badge: 'bg-red-100 text-red-800 border-red-300',
      dot: 'bg-red-500',
    },
    Cleaning: {
      border: 'border-amber-400',
      bg: 'bg-amber-50',
      icon: <RefreshCw size={16} className="text-amber-600" aria-hidden="true" />,
      badge: 'bg-amber-100 text-amber-800 border-amber-300',
      dot: 'bg-amber-500',
    },
  };
  const cfg = statusConfig[machine.status] || statusConfig.Ready;

  const nextStatus = {
    Ready: 'In Use',
    'In Use': 'Cleaning',
    Cleaning: 'Ready',
  };

  return (
    <div className={`rounded-xl border-2 ${cfg.border} ${cfg.bg} p-4 flex flex-col gap-2 shadow-sm`} role="article" aria-label={`${machine.name}: ${machine.status}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Monitor size={18} className="text-slate-600" aria-hidden="true" />
          <span className="font-semibold text-slate-800 text-sm">{machine.name}</span>
        </div>
        <span className="relative flex h-2.5 w-2.5">
          {machine.status === 'In Use' && (
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${cfg.dot} opacity-75`}></span>
          )}
          <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${cfg.dot}`}></span>
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        {cfg.icon}
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${cfg.badge}`}>{machine.status}</span>
      </div>
      {machine.patient && (
        <p className="text-xs text-slate-600 flex items-center gap-1">
          <User size={11} aria-hidden="true" />
          {machine.patient}
        </p>
      )}
      {onUpdateStatus && (
        <button
          type="button"
          onClick={() => onUpdateStatus(machine.id, nextStatus[machine.status])}
          className="mt-1 text-xs text-slate-500 hover:text-teal-600 underline underline-offset-2 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1 rounded transition-colors"
          aria-label={`Ubah status ${machine.name} ke ${nextStatus[machine.status]}`}
        >
          → Set {nextStatus[machine.status]}
        </button>
      )}
    </div>
  );
}
