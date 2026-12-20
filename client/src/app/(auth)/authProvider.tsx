"use client";

import { useGetAuthUserQuery } from "@/state/api";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect } from "react";

const Auth = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { data: authUser, isLoading } = useGetAuthUserQuery();
  const isAuthPage = pathname === "/signin" || pathname === "/signup";
  const isDashboardPage =
    pathname.startsWith("/managers") || pathname.startsWith("/tenants");
  const userRole = authUser?.userRole;
  const isWrongDashboard =
    (userRole === "manager" && pathname.startsWith("/tenants")) ||
    (userRole === "tenant" && pathname.startsWith("/managers"));

  useEffect(() => {
    if (isAuthPage && authUser) {
      router.replace(
        userRole === "manager" ? "/managers/properties" : "/tenants/favorites"
      );
      return;
    }

    if (isDashboardPage && !isLoading && !authUser) {
      router.replace("/signin");
      return;
    }

    if (isWrongDashboard) {
      router.replace(
        userRole === "manager" ? "/managers/properties" : "/tenants/favorites"
      );
    }
  }, [
    authUser,
    isAuthPage,
    isDashboardPage,
    isLoading,
    isWrongDashboard,
    router,
    userRole,
  ]);

  if (isDashboardPage && (isLoading || !authUser || isWrongDashboard)) {
    return <>Loading...</>;
  }

  return <>{children}</>;
};

export default Auth;
