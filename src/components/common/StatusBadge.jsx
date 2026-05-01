import {
  CheckCircle,
  CheckCircle2,
  Clock,
  RefreshCw,
  UserX,
  XCircle,
} from 'lucide-react';

export default function StatusBadge({ status }) {
  const map = {
    Pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-300', Icon: Clock, label: 'Pending' },
    'Checked-In': { bg: 'bg-teal-100', text: 'text-teal-800', border: 'border-teal-300', Icon: CheckCircle2, label: 'Checked-In' },
    Approved: { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-300', Icon: CheckCircle, label: 'Approved' },
    Rejected: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-300', Icon: XCircle, label: 'Rejected' },
    'No-Show': { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-300', Icon: UserX, label: 'No-Show' },
    Reschedule: { bg: 'bg-purple-100', text: 'text-purple-800', border: 'border-purple-300', Icon: RefreshCw, label: 'Reschedule' },
  };
  const cfg = map[status] || map.Pending;
  const { bg, text, border, Icon, label } = cfg;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium ${bg} ${text} ${border}`}>
      <Icon size={12} aria-hidden="true" />
      {label}
    </span>
  );
}
