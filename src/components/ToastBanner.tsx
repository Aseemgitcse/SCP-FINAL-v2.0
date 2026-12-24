import React from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'success' | 'info' | 'error';
}

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const ToastBanner: React.FC<ToastBannerProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  const toneStyles =
    toast.tone === 'error'
      ? 'bg-red-50 border-red-200 text-red-900'
      : toast.tone === 'info'
        ? 'bg-slate-900 border-slate-800 text-white'
        : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-16 md:bottom-6 left-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg max-w-sm ${toneStyles}`}
    >
      {toast.tone === 'info' ? (
        <Info className="w-4 h-4 shrink-0" />
      ) : (
        <CheckCircle2 className="w-4 h-4 shrink-0" />
      )}
      <p className="text-sm font-medium leading-snug">{toast.text}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="p-1 rounded hover:bg-black/5 shrink-0 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
