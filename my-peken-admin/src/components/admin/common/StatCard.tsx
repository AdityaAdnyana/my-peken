import Link from "next/link";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  judul: string;
  nilai: number | string;
  keterangan?: string;
  icon: LucideIcon;
  warna?: "brand" | "cta" | "danger" | "netral";
  href?: string;
}

const warnaIcon = {
  brand: "bg-mypeken-brand/10 text-mypeken-brand",
  cta: "bg-mypeken-cta/15 text-amber-700",
  danger: "bg-mypeken-highligh/15 text-mypeken-highligh",
  netral: "bg-mypeken-white text-mypeken-black",
};

export default function StatCard({
  judul,
  nilai,
  keterangan,
  icon: Icon,
  warna = "brand",
  href,
}: StatCardProps) {
  const isiCard = (
    <div className="bg-white rounded-xl border border-mypeken-light-gray p-4 shadow-xs hover:border-mypeken-brand transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-mypeken-black">{judul}</p>
          <p className="font-heading text-2xl font-bold text-mypeken-black mt-2">{nilai}</p>
          {keterangan && (
            <p className="text-xs text-mypeken-gray mt-1">{keterangan}</p>
          )}
        </div>
        <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${warnaIcon[warna]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );

  if (href) {
    return <Link href={href}>{isiCard}</Link>;
  }

  return isiCard;
}
