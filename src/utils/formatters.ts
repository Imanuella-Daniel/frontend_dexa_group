export function formatJam(isoString: string | null): string {
  if (!isoString) return "-";
  return new Date(isoString).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}
