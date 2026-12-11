/*
# Adiciona CNPJ e nota fiscal aos pedidos

1. Modified Tables
- `pedidos`: new optional columns `cnpj` (14 digits of the customer's company)
  and `nota_fiscal` (invoice number from the manifest or spreadsheet import).

2. Security
- No change to RLS or grants: the new columns inherit the table's existing
  policies and privileges.

3. Important Notes
- Both columns are nullable, so existing orders are unaffected.
- No data is removed or changed.
*/

ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS cnpj text;
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS nota_fiscal text;
