Admin Functions to Implement

  Market Module (requires AdminCap)

  1. resolve_by_admin - Resolve market with YES/NO outcome
  2. void_by_admin - Void any market
  3. set_creation_fee - Set market creation fee
  4. set_treasury - Set treasury address
  5. pause / unpause - Pause/unpause platform

  Fee Module (requires FeeAdminCap)

  1. set_base_fee - Set base trading fee
  2. set_protocol_share - Set protocol's fee share %
  3. set_creator_share - Set creator's fee share %
  4. set_referral_share - Set referral share %
  5. set_maker_rebate - Set maker rebate
  6. set_treasury - Set fee treasury
  7. add_fee_tier / update_fee_tier / remove_fee_tier - Manage fee tiers
  8. add_fee_exemption / remove_fee_exemption - Manage exemptions
  9. pause_fees / unpause_fees - Pause fee collection

  Oracle Module (requires OracleAdminCap)

  1. register_provider / update_provider / deactivate_provider - Manage oracle providers
  2. set_default_bond - Set default bond amount
  3. set_default_dispute_window - Set dispute window
  4. finalize_disputed - Resolve disputed outcomes
  5. resolve_by_price_feed - Manual price resolution
  6. emergency_override / emergency_void - Emergency actions