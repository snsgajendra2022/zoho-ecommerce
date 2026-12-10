"use client";
import React from "react";
import { SessionProvider } from "next-auth/react";

interface AuthProviderProps {
  children: React.ReactNode;
  session?: any;
}

const AuthProvider = ({ children, session }: AuthProviderProps) => {
  return (
    <SessionProvider
      session={session ?? null}
      refetchInterval={0}
      refetchOnWindowFocus={false}
      refetchWhenOffline={false}
    >
      {children}
    </SessionProvider>
  );
};

export default AuthProvider;