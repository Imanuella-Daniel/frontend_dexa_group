import { X } from "lucide-react";

interface FotoPreviewModalProps {
  imageUrl: string | null;
  onClose: () => void;
  alt?: string;
}

export default function FotoPreviewModal({ imageUrl, onClose, alt = "Bukti WFH" }: FotoPreviewModalProps) {
  if (!imageUrl) {
    return null;
  }

  return (
    <div onClick={onClose} className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl max-w-lg w-full p-4 shadow-xl">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
          <h3 className="font-bold text-slate-900 text-sm">Bukti Foto Kehadiran WFH</h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        <img src={imageUrl} alt={alt} className="w-full max-h-[70vh] object-contain rounded-lg bg-slate-100" />
      </div>
    </div>
  );
}
