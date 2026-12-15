import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

interface AlertBannerProps {
  pesanSukses?: string;
  pesanError?: string;
  durasi?: number;
  onClear?: () => void;
}

export default function AlertBanner({ pesanSukses, pesanError, durasi = 3500, onClear }: AlertBannerProps) {
  const [closedSukses, setClosedSukses] = useState<string | null>(null);
  const [closedError, setClosedError] = useState<string | null>(null);

  const tampilSukses = Boolean(pesanSukses) && closedSukses !== pesanSukses;
  const tampilError = Boolean(pesanError) && closedError !== pesanError;

  useEffect(() => {
    if (!pesanSukses) return;

    const timer = setTimeout(() => {
      setClosedSukses(pesanSukses);
      onClear?.();
    }, durasi);

    return () => clearTimeout(timer);
  }, [pesanSukses, durasi, onClear]);

  useEffect(() => {
    if (!pesanError) return;

    const timer = setTimeout(() => {
      setClosedError(pesanError);
      onClear?.();
    }, durasi);

    return () => clearTimeout(timer);
  }, [pesanError, durasi, onClear]);

  if (!tampilSukses && !tampilError) {
    return null;
  }

  return (
    <div aria-live="polite" className="fixed top-5 right-5 z-50 flex flex-col gap-2.5 w-[calc(100%-2.5rem)] max-w-sm pointer-events-none">
      {tampilSukses && (
        <div className="pointer-events-auto p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm shadow-lg flex items-start gap-2.5">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 mt-0.5" />
          <span className="flex-1">{pesanSukses}</span>
          <button
            type="button"
            onClick={() => {
              setClosedSukses(pesanSukses ?? null);
              onClear?.();
            }}
            aria-label="Tutup notifikasi"
            className="text-emerald-600 hover:text-emerald-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {tampilError && (
        <div className="pointer-events-auto p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm shadow-lg flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
          <span className="flex-1">{pesanError}</span>
          <button
            type="button"
            onClick={() => {
              setClosedError(pesanError ?? null);
              onClear?.();
            }}
            aria-label="Tutup notifikasi"
            className="text-red-600 hover:text-red-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
