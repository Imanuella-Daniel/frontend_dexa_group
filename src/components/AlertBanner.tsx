import { AlertCircle, CheckCircle2 } from "lucide-react";

interface AlertBannerProps {
  pesanSukses?: string;
  pesanError?: string;
}

export default function AlertBanner({ pesanSukses, pesanError }: AlertBannerProps) {
  if (!pesanSukses && !pesanError) {
    return null;
  }

  return (
    <>
      {pesanSukses && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
          <span>{pesanSukses}</span>
        </div>
      )}
      {pesanError && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
          <span>{pesanError}</span>
        </div>
      )}
    </>
  );
}
