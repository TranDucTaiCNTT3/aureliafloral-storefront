# Aurelia Floral V13.1 Safe Patch

This folder documents a staged maintenance patch based on the deployed V13.1 Admin Repair V1 source supplied by the project owner.

## Patch scope

- Replace destructive `handleSeedCatalog_()` behavior with SKU-based upsert: update matching SKUs, append new SKUs, and preserve SKUs absent from the incoming payload.
- Remove duplicate declarations of `normalizeRefundStatusServer_()` and `resolveEffectivePaidAmount_()`.
- Disable the expired Black Friday campaign (2026-11-24 through 2026-12-01).
- Reject malformed optimistic-lock `expectedVersion` values in both order-status and payment update handlers.
- Remove the hard-coded initial admin PIN from the staged source; initialize an admin PIN explicitly with `setAdminPin("...")` only when setting up a new deployment. Existing Script Properties hashes are not overwritten.

## Safety boundary

This is a staging patch only. It has not been deployed to Apps Script and has not accessed or modified the live Google Sheet. Before deployment, compare the staged source against the current Apps Script project, test with a copied spreadsheet, and verify the admin frontend payloads.

The full patched .gs artifact is maintained separately for review; do not replace the live script until the staging checks are complete.