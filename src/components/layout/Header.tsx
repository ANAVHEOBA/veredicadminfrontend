"use client";

import Link from "next/link";
import { useState } from "react";
import { useAdminAuth } from "@/providers/AdminAuthProvider";
import ConnectModal from "@/components/ui/ConnectModal";

export default function Header() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const { user, isConnected, isAdmin, isLoading, logout } = useAdminAuth();

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-white border-b border-[var(--border)]">
        <div className="max-w-[1600px] mx-auto px-3 md:px-4">
          <div className="flex items-center justify-between h-12 md:h-14">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <div className="w-7 h-7 md:w-8 md:h-8 bg-[var(--primary)] rounded-lg flex items-center justify-center">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="md:w-5 md:h-5"
                >
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
              </div>
              <span className="text-lg md:text-xl font-bold text-[var(--foreground)]">
                Veredic
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--primary)] text-white font-medium">
                Admin
              </span>
            </Link>

            {/* Desktop Search Bar */}
            <div className="hidden md:flex flex-1 max-w-md mx-8">
              <div className="relative w-full">
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--gray-400)]"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="M21 21l-4.35-4.35" />
                </svg>
                <input
                  type="text"
                  placeholder="Search markets, users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-[var(--gray-100)] border border-transparent rounded-full text-sm focus:outline-none focus:border-[var(--primary)] focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Desktop Nav Links */}
            <div className="hidden md:flex items-center gap-2">
              <Link
                href="/"
                className="text-sm font-medium text-[var(--gray-600)] hover:text-[var(--foreground)] transition-colors px-3 py-2"
              >
                Dashboard
              </Link>
              <Link
                href="/markets"
                className="text-sm font-medium text-[var(--gray-600)] hover:text-[var(--foreground)] transition-colors px-3 py-2"
              >
                Markets
              </Link>
              <Link
                href="/oracle"
                className="text-sm font-medium text-[var(--gray-600)] hover:text-[var(--foreground)] transition-colors px-3 py-2"
              >
                Oracle
              </Link>
              <Link
                href="/fees"
                className="text-sm font-medium text-[var(--gray-600)] hover:text-[var(--foreground)] transition-colors px-3 py-2"
              >
                Fees
              </Link>
            </div>

            {/* Auth Section */}
            {isConnected && user ? (
              <div className="flex items-center gap-2">
                {/* Admin Status Badge */}
                {isLoading ? (
                  <span className="text-xs px-2 py-1 rounded-full bg-[var(--gray-100)] text-[var(--gray-500)]">
                    Checking...
                  </span>
                ) : isAdmin ? (
                  <span className="text-xs px-2 py-1 rounded-full bg-[var(--success-light)] text-[var(--success)] font-medium">
                    Admin
                  </span>
                ) : (
                  <span className="text-xs px-2 py-1 rounded-full bg-[var(--danger-light)] text-[var(--danger)] font-medium">
                    Not Admin
                  </span>
                )}

                {/* User Menu */}
                <div className="relative">
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="flex items-center gap-1.5 md:gap-2 px-2 md:px-3 py-1.5 md:py-2 rounded-full border border-[var(--border)] hover:border-[var(--gray-300)] transition-colors"
                  >
                    <div className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-[var(--primary)] flex items-center justify-center">
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="white"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                    </div>
                    <span className="hidden sm:inline text-sm font-medium text-[var(--foreground)]">
                      {formatAddress(user.address)}
                    </span>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={`transition-transform ${isDropdownOpen ? "rotate-180" : ""}`}
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>

                  {/* Dropdown Menu */}
                  {isDropdownOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsDropdownOpen(false)}
                      />
                      <div className="absolute right-0 mt-2 w-56 md:w-64 bg-white rounded-xl border border-[var(--border)] shadow-lg z-20 overflow-hidden">
                        {/* Admin Info */}
                        <div className="p-3 md:p-4 border-b border-[var(--border)]">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-[var(--primary)] flex items-center justify-center">
                              <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="white"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                <circle cx="12" cy="7" r="4" />
                              </svg>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-[var(--foreground)] truncate text-sm">
                                {isAdmin ? "Admin" : "Connected"}
                              </div>
                              <div className="text-xs text-[var(--gray-500)] truncate">
                                {formatAddress(user.address)}
                              </div>
                            </div>
                          </div>
                          <div className="mt-2 flex items-center gap-1">
                            {isAdmin ? (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--success-light)] text-[var(--success)]">
                                AdminCap Owner
                              </span>
                            ) : (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--danger-light)] text-[var(--danger)]">
                                No AdminCap
                              </span>
                            )}
                            <span className="text-xs text-[var(--gray-500)]">
                              Testnet
                            </span>
                          </div>
                        </div>

                        {/* Menu Items */}
                        <div className="p-1.5 md:p-2">
                          <Link
                            href="/settings"
                            className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[var(--gray-50)] transition-colors"
                            onClick={() => setIsDropdownOpen(false)}
                          >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="3" />
                              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                            </svg>
                            <span className="text-sm text-[var(--foreground)]">Settings</span>
                          </Link>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(user.address);
                              setIsDropdownOpen(false);
                            }}
                            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[var(--gray-50)] transition-colors"
                          >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                            </svg>
                            <span className="text-sm text-[var(--foreground)]">Copy Address</span>
                          </button>
                        </div>

                        {/* Disconnect */}
                        <div className="p-1.5 md:p-2 border-t border-[var(--border)]">
                          <button
                            onClick={() => {
                              logout();
                              setIsDropdownOpen(false);
                            }}
                            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[var(--no-red-bg)] text-[var(--no-red)] transition-colors"
                          >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                              <polyline points="16 17 21 12 16 7" />
                              <line x1="21" y1="12" x2="9" y2="12" />
                            </svg>
                            <span className="text-sm">Disconnect</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsConnectModalOpen(true)}
                  className="btn btn-primary text-sm rounded-full px-4 md:px-5 py-2"
                >
                  Connect Wallet
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <ConnectModal
        isOpen={isConnectModalOpen}
        onClose={() => setIsConnectModalOpen(false)}
      />
    </>
  );
}
