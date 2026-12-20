"use client";

import StoreProvider from "@/state/redux";
import { Authenticator } from "@aws-amplify/ui-react";
import Auth from "./(auth)/authProvider";
import { isCognitoConfigured } from "@/lib/amplify";

const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <StoreProvider>
      {isCognitoConfigured ? (
        <Authenticator.Provider>
          <Auth>{children}</Auth>
        </Authenticator.Provider>
      ) : (
        <Auth>{children}</Auth>
      )}
    </StoreProvider>
  );
};

export default Providers;
