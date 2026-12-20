"use client";

import Navbar from "@/components/Navbar";
import { NAVBAR_HEIGHT } from "@/lib/constants";
import { useGetAuthUserQuery } from "@/state/api";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect } from "react";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { data: authUser, isLoading: authLoading } = useGetAuthUserQuery();
  const router = useRouter();
  const pathname = usePathname();
  const shouldRedirectManager =
    authUser?.userRole?.toLowerCase() === "manager" &&
    (pathname.startsWith("/search") || pathname === "/");

  useEffect(() => {
    if (shouldRedirectManager) {
      router.push("/managers/properties", { scroll: false });
    }
  }, [shouldRedirectManager, router]);

  if (authLoading || shouldRedirectManager) return <>Loading...</>;

  return (
    <div className="h-full w-full">
      <Navbar />
      <main
        className={`h-full flex w-full flex-col`}
        style={{ paddingTop: `${NAVBAR_HEIGHT}px` }}
      >
        {children}
      </main>
    </div>
  );
};

export default Layout;
