# Kos OS

[Indonesia](https://alfin.is-a.dev/kos-os/) · [English](https://alfin.is-a.dev/kos-os/?lang=en)

Track boarding house occupancy, rent instalments, electricity and maintenance in a single browser. No server, sign-in or payment processing. MIT.

Start with six fictional rooms. Select Open my rooms for a separate local ledger. Choose a month, add a room and use a tenant alias. Empty rooms require zero charges. All values are whole numbers. Electricity = (end kWh − start kWh) × your rate in rupiah. The demo rate is fictional. Use the rate agreed for your property.

Copy to next month carries forward occupancy, rent, closing readings, rate and unresolved issues. It never overwrites an existing month. Arrears and payments stay in the original month. Later edits are independent. Payment entries are append-only. Check before saving.

## Privacy and backups

Browser storage and JSON files are unencrypted. Other apps on the same web origin can access local storage. Use aliases, never identity numbers or sensitive notes. For private records use a dedicated origin and trusted device. Data does not sync. Clearing site data removes records. Download backups regularly and before restoring. Restore replaces all months. Demo backups cannot replace the real ledger. Limit 500 rooms per month and 4 MB per ledger.

## Test

Open index.html in Chrome for a demo. For reliable persistence host these static files on a dedicated web origin. Run node test.cjs and python test.py (Python Playwright with Chrome). Optionally pass a deployed URL to test.py.
