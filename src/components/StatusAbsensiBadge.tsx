interface StatusAbsensiBadgeProps {
  status: "TEPAT_WAKTU" | "TERLAMBAT";
}

export default function StatusAbsensiBadge({ status }: StatusAbsensiBadgeProps) {
  const tepatWaktu = status === "TEPAT_WAKTU";

  return (
    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${tepatWaktu ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
      {tepatWaktu ? "Tepat Waktu" : "Terlambat"}
    </span>
  );
}
