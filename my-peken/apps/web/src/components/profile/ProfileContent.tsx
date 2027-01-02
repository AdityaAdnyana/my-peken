"use client";

import { useRouter, useSearchParams } from "next/navigation";
import useSWR from "swr";
import { useLogout } from "../../hooks/use-logout";
import { useRequireAuth } from "../../hooks/use-require-auth";
import {
  PROFILE_SWR_KEY,
  fetchMyProfile,
  type UserProfile,
} from "../../services/profile.service";
import { Card } from "../ui/card";
import { Tabs, TabsList, TabsTrigger } from "../ui/tabs";
import { AddressBookTab } from "./AddressBookTab";
import { ProfileBiodataTab } from "./ProfileBiodataTab";
import { ProfileSidebar, type ProfileTabKey } from "./ProfileSidebar";

export function ProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { ready } = useRequireAuth();
  const handleLogout = useLogout();

  const activeTab: ProfileTabKey =
    searchParams.get("tab") === "addresses" ? "addresses" : "biodata";

  const {
    data: profile,
    error,
    isLoading,
    mutate,
  } = useSWR<UserProfile>(ready ? PROFILE_SWR_KEY : null, fetchMyProfile);

  function handleSelectTab(tab: ProfileTabKey) {
    if (tab === "addresses") {
      router.replace("/profile?tab=addresses", { scroll: false });
    } else {
      router.replace("/profile", { scroll: false });
    }
  }

  function handleProfileUpdated(updated: UserProfile) {
    void mutate(updated, { revalidate: false });
  }

  if (!ready) {
    return (
      <div className="py-10 text-center text-sm text-mypeken-gray">
        Memuat pengaturan profil...
      </div>
    );
  }

  const triggerCls =
    "flex-none cursor-pointer px-1 pb-3 text-sm font-semibold text-mypeken-gray after:bottom-0 after:bg-mypeken-brand hover:text-mypeken-black data-active:text-mypeken-brand";

  return (
    <section className="py-4">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <ProfileSidebar
            profile={profile}
            isLoading={isLoading}
            activeTab={activeTab}
            onSelectTab={handleSelectTab}
            onLogout={handleLogout}
          />
        </div>

        <Card className="gap-5 border border-mypeken-light-gray bg-white p-5 shadow-xs ring-0 sm:p-6 lg:col-span-9">
          <Tabs
            value={activeTab}
            onValueChange={(value) =>
              handleSelectTab(value === "addresses" ? "addresses" : "biodata")
            }
          >
            <TabsList
              variant="line"
              className="w-full justify-start gap-6 rounded-none border-b border-mypeken-light-gray p-0"
            >
              <TabsTrigger value="biodata" className={triggerCls}>
                Biodata Diri
              </TabsTrigger>
              <TabsTrigger value="addresses" className={triggerCls}>
                Daftar Alamat
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {activeTab === "biodata" ? (
            <ProfileBiodataTab
              profile={profile}
              isLoading={isLoading}
              error={error as Error | undefined}
              onRetry={() => void mutate()}
              onUpdated={handleProfileUpdated}
            />
          ) : (
            <AddressBookTab
              enabled={ready}
              onCountChange={() => void mutate()}
            />
          )}
        </Card>
      </div>
    </section>
  );
}
