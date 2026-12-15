import { Image as ImageIcon } from "lucide-react";

interface TombolLihatFotoProps {
  namaFoto: string;
  onPreview: (url: string) => void;
}

export default function TombolLihatFoto({ namaFoto, onPreview }: TombolLihatFotoProps) {
  return (
    <button
      type="button"
      onClick={() => onPreview(`http://localhost:3001/uploads/${namaFoto}`)}
      className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
    >
      <ImageIcon className="w-3.5 h-3.5" />
      Lihat Foto
    </button>
  );
}
