import { X } from 'lucide-react';

export default function Toast({ message, type, onClose }) {
  if (!message) return null;
  const colors = {
    success: 'bg-teal-600 text-white',
    error: 'bg-red-600 text-white',
    info: 'bg-blue-600 text-white',
  };
  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium max-w-xs ${colors[type] || colors.info} transition-all duration-300`}
    >
      <span>{message}</span>
      <button onClick={onClose} className="ml-2 p-0.5 rounded hover:opacity-75 focus:outline-none focus:ring-2 focus:ring-white" aria-label="Tutup notifikasi">
        <X size={14} />
      </button>
    </div>
  );
}
