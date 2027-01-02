"use client";

import { useState } from "react";
import useSWR from "swr";
import {
  AlertCircle,
  CheckCircle2,
  Plus,
  Search,
} from "lucide-react";
import { ApiError } from "../../lib/api";
import {
  addressesSwrKey,
  deleteAddress,
  fetchMyAddresses,
  setPrimaryAddress,
  type UserAddress,
} from "../../services/address.service";
import { Alert, AlertDescription } from "../ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Skeleton } from "../ui/skeleton";
import { Spinner } from "../ui/spinner";
import { AddressCard } from "./AddressCard";
import { AddressFormModal } from "./AddressFormModal";
import { ErrorRetryState } from "./ErrorRetryState";

interface AddressBookTabProps {
  enabled: boolean;
  onCountChange: () => void;
}

export function AddressBookTab({
  enabled,
  onCountChange,
}: AddressBookTabProps) {
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<UserAddress | null>(null);
  const [deletingAddress, setDeletingAddress] = useState<UserAddress | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const swrKey = enabled ? addressesSwrKey(searchQuery) : null;
  const {
    data: addresses = [],
    error,
    isLoading,
    mutate,
  } = useSWR<UserAddress[]>(swrKey, () => fetchMyAddresses(searchQuery));

  const allSwrKey = enabled && searchQuery ? addressesSwrKey("") : null;
  const { data: allAddresses, mutate: mutateAll } = useSWR<UserAddress[]>(
    allSwrKey,
    () => fetchMyAddresses(""),
  );

  const totalCount = searchQuery
    ? (allAddresses?.length ?? addresses.length)
    : addresses.length;

  async function refreshAddresses() {
    await Promise.all([mutate(), ...(searchQuery ? [mutateAll()] : [])]);
    onCountChange();
  }

  function openCreateModal() {
    setEditingAddress(null);
    setFormOpen(true);
    setFeedback(null);
  }

  function openEditModal(address: UserAddress) {
    setEditingAddress(address);
    setFormOpen(true);
    setFeedback(null);
  }

  async function handleSaved() {
    const wasEditing = Boolean(editingAddress);
    setFormOpen(false);
    setEditingAddress(null);
    await refreshAddresses();
    setFeedback({
      kind: "success",
      text: wasEditing
        ? "Alamat berhasil diperbarui."
        : "Alamat baru berhasil ditambahkan.",
    });
  }

  async function handleSetPrimary(address: UserAddress) {
    setBusyId(address.id);
    setFeedback(null);
    try {
      await setPrimaryAddress(address.id);
      await refreshAddresses();
      setFeedback({
        kind: "success",
        text: `"${address.label || address.recipientName}" ditetapkan sebagai Alamat Utama.`,
      });
    } catch (err) {
      setFeedback({
        kind: "error",
        text:
          err instanceof ApiError
            ? err.message
            : "Gagal mengubah Alamat Utama.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deletingAddress) return;
    setBusyId(deletingAddress.id);
    setFeedback(null);

    try {
      await deleteAddress(deletingAddress.id);
      setDeletingAddress(null);
      await refreshAddresses();
      setFeedback({
        kind: "success",
        text: "Alamat berhasil dihapus.",
      });
    } catch (err) {
      setFeedback({
        kind: "error",
        text:
          err instanceof ApiError ? err.message : "Gagal menghapus alamat.",
      });
    } finally {
      setBusyId(null);
    }
  }

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSearchQuery(searchInput.trim());
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-mypeken-gray"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchInput}
            onChange={(e) => {
              const next = e.target.value;
              setSearchInput(next);
              if (!next.trim() && searchQuery) {
                setSearchQuery("");
              }
            }}
            placeholder="Cari label alamat, kota, atau kecamatan Sarbagita..."
            className="h-10 border-mypeken-light-gray bg-white pl-9 text-mypeken-black placeholder:text-mypeken-gray/70 dark:bg-white"
          />
        </form>

        <Button
          type="button"
          onClick={openCreateModal}
          className="h-10 shrink-0 gap-1.5 bg-mypeken-cta px-4 text-sm font-semibold text-mypeken-white hover:bg-mypeken-cta/90"
        >
          <Plus className="size-4" aria-hidden="true" />
          Tambah Alamat
        </Button>
      </div>

      {feedback && (
        <Alert
          variant={feedback.kind === "error" ? "destructive" : "default"}
          role={feedback.kind === "error" ? "alert" : "status"}
          className={
            feedback.kind === "error"
              ? "border-red-200 bg-red-50 px-3.5 py-2.5 text-red-700"
              : "border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-mypeken-brand"
          }
        >
          {feedback.kind === "error" ? (
            <AlertCircle className="size-4" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="size-4" aria-hidden="true" />
          )}
          <AlertDescription
            className={
              feedback.kind === "error"
                ? "text-xs text-red-700"
                : "text-xs text-mypeken-brand"
            }
          >
            {feedback.text}
          </AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
      ) : error ? (
        <ErrorRetryState
          message={
            error instanceof Error
              ? error.message
              : "Gagal memuat daftar alamat."
          }
          onRetry={() => void mutate()}
        />
      ) : addresses.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
          <p className="text-sm font-semibold text-mypeken-black">
            {searchQuery
              ? "Alamat tidak ditemukan"
              : "Belum ada alamat pengiriman tersimpan"}
          </p>
          <p className="text-xs text-mypeken-gray">
            {searchQuery
              ? "Coba kata kunci nama alamat, kecamatan, atau kota lain."
              : "Tambahkan alamat wilayah Sarbagita untuk checkout dan pengiriman."}
          </p>
          {!searchQuery && (
            <Button
              type="button"
              onClick={openCreateModal}
              className="gap-1.5 bg-mypeken-cta px-4 text-xs font-semibold text-mypeken-white hover:bg-mypeken-cta/90"
            >
              <Plus className="size-4" aria-hidden="true" />
              Tambah Alamat Pertama
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map((address) => (
            <AddressCard
              key={address.id}
              address={address}
              busy={busyId === address.id}
              onEdit={openEditModal}
              onSetPrimary={handleSetPrimary}
              onDelete={(target) => setDeletingAddress(target)}
            />
          ))}
        </div>
      )}

      {formOpen && (
        <AddressFormModal
          key={editingAddress?.id ?? "new-address"}
          address={editingAddress}
          hasAnyAddress={totalCount > 0}
          isSolePrimary={Boolean(editingAddress?.isPrimary && totalCount <= 1)}
          onClose={() => {
            setFormOpen(false);
            setEditingAddress(null);
          }}
          onSaved={() => {
            void handleSaved();
          }}
        />
      )}

      <AlertDialog
        open={Boolean(deletingAddress)}
        onOpenChange={(open) => {
          if (!open && busyId !== deletingAddress?.id) {
            setDeletingAddress(null);
          }
        }}
      >
        <AlertDialogContent className="bg-white sm:max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base font-bold text-mypeken-black">
              Hapus Alamat?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs leading-relaxed text-mypeken-gray">
              Alamat{" "}
              <strong className="text-mypeken-black">
                {deletingAddress?.label || deletingAddress?.recipientName}
              </strong>{" "}
              akan dihapus permanen.
              {deletingAddress?.isPrimary && totalCount > 1
                ? " Alamat lain terbaru akan otomatis menjadi Alamat Utama."
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={busyId === deletingAddress?.id}
              className="border-mypeken-light-gray bg-white text-xs font-semibold text-mypeken-black hover:bg-neutral-50 dark:border-mypeken-light-gray dark:bg-white dark:hover:bg-neutral-50"
            >
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={busyId === deletingAddress?.id}
              onClick={() => void confirmDelete()}
              className="gap-1.5 bg-red-600 text-xs font-semibold text-white hover:bg-red-700"
            >
              {busyId === deletingAddress?.id && (
                <Spinner className="size-3.5" />
              )}
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
