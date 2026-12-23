interface StatusBadgeProps {
  label: string;
  warna: "hijau" | "kuning" | "merah" | "biru" | "abu";
}

const styleWarna = {
  hijau: "bg-mypeken-brand/15 text-mypeken-brand",
  kuning: "bg-mypeken-cta/20 text-amber-800",
  merah: "bg-mypeken-highligh/15 text-mypeken-highligh",
  biru: "bg-blue-100 text-blue-700",
  abu: "bg-mypeken-light-gray/60 text-mypeken-black",
};

export default function StatusBadge({ label, warna }: StatusBadgeProps) {
  return (
    <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${styleWarna[warna]}`}>
      {label}
    </span>
  );
}
