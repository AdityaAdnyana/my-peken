"use client";

import { X } from "lucide-react";

interface ModalBoxProps {
  terbuka: boolean;
  judul: string;
  onTutup: () => void;
  lebar?: "md" | "lg" | "xl";
  children: React.ReactNode;
}

const classLebar = {
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-2xl",
};

export default function ModalBox({
  terbuka,
  judul,
  onTutup,
  lebar = "lg",
  children,
}: ModalBoxProps) {
  if (!terbuka) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onTutup();
      }}
    >
      <div
        className={`w-full ${classLebar[lebar]} max-h-[90vh] flex flex-col bg-white rounded-xl border border-mypeken-light-gray shadow-lg overflow-hidden`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-mypeken-light-gray">
          <h2 className="text-base font-bold text-mypeken-black">{judul}</h2>
          <button
            type="button"
            onClick={onTutup}
            className="p-1.5 rounded-lg border border-mypeken-light-gray text-mypeken-gray hover:bg-mypeken-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
