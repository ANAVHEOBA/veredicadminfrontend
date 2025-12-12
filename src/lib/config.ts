// Network configuration
export const NETWORK = "testnet" as const;

// Contract addresses (testnet deployment)
export const CONTRACT_CONFIG = {
  PACKAGE_ID: "0x9d006bf5d2141570cf19e4cee42ed9638db7aff56cb30ad1a4b1aa212caf9adb",
  MARKET_REGISTRY: "0xdb9b4975c219f9bfe8755031d467a274c94eacb317f7dbb144c5285a023fdc10",
  ADMIN_CAP: "0xf729d4b7c157cfa3e1cda4098caf2a57fe7e60ffff8be62e46bda906ec4ff462",
  UPGRADE_CAP: "0xc11f4572360048eb24ef64967b4a1f0c419ec7318aa849e448252d33fc54291d",
  // Fee module
  FEE_REGISTRY: "0xed9fa20dbcb342ca3741b1dfc523ede13326b33f34f9d1047849f361ffca1145",
  FEE_ADMIN_CAP: "0x462d1188eecddebba236be9d34c996071adf8b67d85d5488895b017bd2944c9d",
  REFERRAL_REGISTRY: "0x8b1be35881c790f6a66aacebd16bec9138aa91f817df4feef3a4fcfaef24d5f4",
  // Oracle module
  ORACLE_REGISTRY: "0xcbb1e0740c25e9a047cc5519670bcb204c8ebc3f623a99e692800e75ce814595",
  ORACLE_ADMIN_CAP: "0x8d48d42034e55de6431b7fa8990b92d203dcc839bb834496f893c9311ebce2ee",
} as const;

// RPC endpoints
export const RPC_URLS = {
  mainnet: "https://fullnode.mainnet.sui.io:443",
  testnet: "https://fullnode.testnet.sui.io:443",
  devnet: "https://fullnode.devnet.sui.io:443",
} as const;

// Resolution Types
export const RESOLUTION_TYPE = {
  ADMIN: 0,
  ORACLE: 1,
} as const;

// Market Status
export const MARKET_STATUS = {
  OPEN: 0,
  TRADING_ENDED: 1,
  RESOLVED: 2,
  VOIDED: 3,
} as const;

// Outcomes
export const OUTCOME = {
  YES: 0,
  NO: 1,
  VOID: 2,
  UNSET: 255,
} as const;

// Admin Cap type for checking ownership
export const ADMIN_CAP_TYPE = `${CONTRACT_CONFIG.PACKAGE_ID}::market_types::AdminCap`;

// Fee Admin Cap type for checking ownership
export const FEE_ADMIN_CAP_TYPE = `${CONTRACT_CONFIG.PACKAGE_ID}::fee_types::FeeAdminCap`;

// Fee constants
export const FEE_CONSTANTS = {
  MAX_FEE_BPS: 1000,           // 10% max fee
  MIN_FEE_BPS: 0,              // 0% min fee
  MAX_MAKER_REBATE_BPS: 50,    // 0.5% max rebate
  BPS_PRECISION: 10000,        // 100% = 10000 basis points
  DEFAULT_BASE_FEE_BPS: 100,   // 1%
  DEFAULT_PROTOCOL_SHARE: 5000, // 50%
  DEFAULT_CREATOR_SHARE: 4000,  // 40%
  DEFAULT_REFERRAL_SHARE: 1000, // 10%
  DEFAULT_MAKER_REBATE: 5,      // 0.05%
} as const;

// Oracle Admin Cap type for checking ownership
export const ORACLE_ADMIN_CAP_TYPE = `${CONTRACT_CONFIG.PACKAGE_ID}::oracle_types::OracleAdminCap`;

// Oracle constants
export const ORACLE_CONSTANTS = {
  // Request Status
  STATUS_PENDING: 0,
  STATUS_PROPOSED: 1,
  STATUS_DISPUTED: 2,
  STATUS_FINALIZED: 3,
  STATUS_CANCELLED: 4,
  // Provider Types
  PROVIDER_OPTIMISTIC: 0,
  PROVIDER_PRICE_FEED: 1,
  PROVIDER_API: 2,
  // Price Comparison Types
  COMPARE_GREATER: 0,
  COMPARE_LESS: 1,
  COMPARE_EQUAL: 2,
  COMPARE_GREATER_OR_EQUAL: 3,
  COMPARE_LESS_OR_EQUAL: 4,
  // Defaults
  DEFAULT_BOND: 10_000_000,           // 0.01 SUI
  DEFAULT_DISPUTE_WINDOW: 7_200_000,  // 2 hours in ms
  MIN_BOND: 1_000_000,                // 0.001 SUI
  MAX_DISPUTE_WINDOW: 86_400_000,     // 24 hours in ms
} as const;
