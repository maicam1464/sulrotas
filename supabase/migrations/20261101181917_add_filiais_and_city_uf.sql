/*
# Ponto de partida das filiais (CD) e cidades com UF

1. New Tables
- `filiais`: ponto exato de saída (centro de distribuição) de cada cidade de origem.
  - `id` (uuid, primary key)
  - `cidade` (text, unique): chave "Nome - UF" da cidade de origem
  - `endereco` (text): endereço digitado
  - `lat`, `lng` (double precision): coordenadas do ponto de partida
  - `created_at` (timestamp)

2. Modified Tables
- `pedidos.cidade`: valores existentes passam a ter o formato "Nome - UF".
  Os registros atuais pertencem às cidades do Rio Grande do Sul, então recebem " - RS".

3. Security
- Enable RLS on `filiais`.
- Grant SELECT, INSERT, UPDATE to `anon` and `authenticated` (app compartilhado, sem login).
- Policies: one per verb, all `TO anon, authenticated`.

4. Important Notes
- The UPDATE only touches rows whose city does not already end with a " - UF" suffix.
- No data is deleted or dropped.
*/

CREATE TABLE IF NOT EXISTS filiais (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cidade text NOT NULL UNIQUE,
  endereco text NOT NULL,
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE filiais ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON filiais TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_filiais" ON filiais;
CREATE POLICY "anon_select_filiais" ON filiais FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_filiais" ON filiais;
CREATE POLICY "anon_insert_filiais" ON filiais FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_filiais" ON filiais;
CREATE POLICY "anon_update_filiais" ON filiais FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

UPDATE pedidos
SET cidade = cidade || ' - RS'
WHERE cidade NOT LIKE '% - __';
