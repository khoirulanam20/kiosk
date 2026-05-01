import { QrCode } from 'lucide-react';

export default function QrDisplay({ bookingId, name }) {
  return (
    <div className="flex flex-col items-center gap-3 p-5 bg-white rounded-2xl border-2 border-dashed border-teal-300">
      <div className="relative bg-teal-50 rounded-xl p-4 border border-teal-200">
        <QrCode size={80} className="text-teal-700" aria-hidden="true" />
        <div className="absolute inset-0 rounded-xl border-4 border-teal-300 opacity-30"></div>
      </div>
      <div className="text-center">
        <p className="text-xs font-mono font-bold text-slate-700 tracking-widest bg-slate-100 px-3 py-1 rounded-lg">{bookingId}</p>
        <p className="text-xs text-slate-500 mt-1">Scan QR ini di kiosk Check-In</p>
      </div>
      <p className="text-sm font-semibold text-teal-700">{name}</p>
    </div>
  );
}
