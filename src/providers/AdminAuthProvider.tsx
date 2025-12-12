"use client";

import { createContext, useContext, ReactNode, useEffect, useState } from "react";
import {
  useCurrentAccount,
  useDisconnectWallet,
  useSignAndExecuteTransaction,
  useSuiClient,
} from "@mysten/dapp-kit";
import { Transaction } from "@mysten/sui/transactions";
import { CONTRACT_CONFIG, ADMIN_CAP_TYPE, FEE_ADMIN_CAP_TYPE, ORACLE_ADMIN_CAP_TYPE } from "@/lib/config";

interface AdminUser {
  address: string;
  hasAdminCap: boolean;
  adminCapId: string | null;
  hasFeeAdminCap: boolean;
  feeAdminCapId: string | null;
  hasOracleAdminCap: boolean;
  oracleAdminCapId: string | null;
}

interface AdminAuthContextType {
  // Current admin user
  user: AdminUser | null;
  isConnected: boolean;
  isAdmin: boolean;
  isFeeAdmin: boolean;
  isOracleAdmin: boolean;
  isLoading: boolean;

  // Wallet info
  walletAddress: string | null;

  // Actions
  logout: () => void;
  signAndExecuteTransaction: (tx: Transaction) => Promise<{ digest: string }>;

  // Admin cap info
  adminCapId: string | null;
  feeAdminCapId: string | null;
  oracleAdminCapId: string | null;
}

const AdminAuthContext = createContext<AdminAuthContextType | null>(null);

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider");
  }
  return context;
}

// Convenience hook for fee admin context
export function useFeeAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useFeeAuth must be used within AdminAuthProvider");
  }
  return {
    isFeeAdmin: context.isFeeAdmin,
    feeAdminCapId: context.feeAdminCapId,
    isConnected: context.isConnected,
    isLoading: context.isLoading,
  };
}

// Convenience hook for oracle admin context
export function useOracleAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useOracleAuth must be used within AdminAuthProvider");
  }
  return {
    isOracleAdmin: context.isOracleAdmin,
    oracleAdminCapId: context.oracleAdminCapId,
    isConnected: context.isConnected,
    isLoading: context.isLoading,
  };
}

interface AdminAuthProviderProps {
  children: ReactNode;
}

export default function AdminAuthProvider({ children }: AdminAuthProviderProps) {
  const suiClient = useSuiClient();
  const currentAccount = useCurrentAccount();
  const { mutate: disconnectWallet } = useDisconnectWallet();
  const { mutateAsync: walletSignAndExecute } = useSignAndExecuteTransaction();

  const [isLoading, setIsLoading] = useState(false);
  const [adminCapId, setAdminCapId] = useState<string | null>(null);
  const [hasAdminCap, setHasAdminCap] = useState(false);
  const [feeAdminCapId, setFeeAdminCapId] = useState<string | null>(null);
  const [hasFeeAdminCap, setHasFeeAdminCap] = useState(false);
  const [oracleAdminCapId, setOracleAdminCapId] = useState<string | null>(null);
  const [hasOracleAdminCap, setHasOracleAdminCap] = useState(false);

  const isConnected = !!currentAccount;
  const walletAddress = currentAccount?.address || null;

  // Check if connected wallet owns AdminCap, FeeAdminCap, and OracleAdminCap
  useEffect(() => {
    const checkAdminCaps = async () => {
      if (!currentAccount?.address) {
        setHasAdminCap(false);
        setAdminCapId(null);
        setHasFeeAdminCap(false);
        setFeeAdminCapId(null);
        setHasOracleAdminCap(false);
        setOracleAdminCapId(null);
        return;
      }

      setIsLoading(true);

      try {
        // Query owned objects to find all admin caps
        const [adminCapObjects, feeAdminCapObjects, oracleAdminCapObjects] = await Promise.all([
          suiClient.getOwnedObjects({
            owner: currentAccount.address,
            filter: {
              StructType: ADMIN_CAP_TYPE,
            },
            options: {
              showContent: true,
            },
          }),
          suiClient.getOwnedObjects({
            owner: currentAccount.address,
            filter: {
              StructType: FEE_ADMIN_CAP_TYPE,
            },
            options: {
              showContent: true,
            },
          }),
          suiClient.getOwnedObjects({
            owner: currentAccount.address,
            filter: {
              StructType: ORACLE_ADMIN_CAP_TYPE,
            },
            options: {
              showContent: true,
            },
          }),
        ]);

        // Check AdminCap
        if (adminCapObjects.data.length > 0) {
          const cap = adminCapObjects.data[0];
          setHasAdminCap(true);
          setAdminCapId(cap.data?.objectId || null);
        } else {
          setHasAdminCap(false);
          setAdminCapId(null);
        }

        // Check FeeAdminCap
        if (feeAdminCapObjects.data.length > 0) {
          const cap = feeAdminCapObjects.data[0];
          setHasFeeAdminCap(true);
          setFeeAdminCapId(cap.data?.objectId || null);
        } else {
          setHasFeeAdminCap(false);
          setFeeAdminCapId(null);
        }

        // Check OracleAdminCap
        if (oracleAdminCapObjects.data.length > 0) {
          const cap = oracleAdminCapObjects.data[0];
          setHasOracleAdminCap(true);
          setOracleAdminCapId(cap.data?.objectId || null);
        } else {
          setHasOracleAdminCap(false);
          setOracleAdminCapId(null);
        }
      } catch (error) {
        console.error("Error checking AdminCaps:", error);
        setHasAdminCap(false);
        setAdminCapId(null);
        setHasFeeAdminCap(false);
        setFeeAdminCapId(null);
        setHasOracleAdminCap(false);
        setOracleAdminCapId(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAdminCaps();
  }, [currentAccount?.address, suiClient]);

  // Build user object
  const user: AdminUser | null = isConnected
    ? {
        address: currentAccount.address,
        hasAdminCap,
        adminCapId,
        hasFeeAdminCap,
        feeAdminCapId,
        hasOracleAdminCap,
        oracleAdminCapId,
      }
    : null;

  // Logout
  const logout = () => {
    disconnectWallet();
  };

  // Sign and execute transaction
  const signAndExecuteTransaction = async (
    tx: Transaction
  ): Promise<{ digest: string }> => {
    if (!isConnected) {
      throw new Error("Wallet not connected");
    }

    const result = await walletSignAndExecute({
      transaction: tx,
    });

    return { digest: result.digest };
  };

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        isConnected,
        isAdmin: hasAdminCap,
        isFeeAdmin: hasFeeAdminCap,
        isOracleAdmin: hasOracleAdminCap,
        isLoading,
        walletAddress,
        logout,
        signAndExecuteTransaction,
        adminCapId,
        feeAdminCapId,
        oracleAdminCapId,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}
