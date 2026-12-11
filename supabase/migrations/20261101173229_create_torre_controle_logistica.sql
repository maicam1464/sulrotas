/*
# Torre de Controle Logistica - tabelas base

1. New Tables
- `motoristas`: drivers who receive dispatched routes (name, plate, active flag).
- `pedidos`: delivery orders per city, with map coordinates, route order, driver,
  delivery status and proof of delivery (driver GPS at drop-off, photo, signature).

2. Modified Tables
- None (both tables are new).

3. Security
- RLS enabled on both tables.
- The app has no sign-in screen, so policies target `anon` and `authenticated`
  with full CRUD, as the data is shared across the operations team.

4. Important Notes
- Photo and signature are stored as compressed image data strings.
- Status values: pendente, despachado, entregue, insucesso.
*/

CREATE TABLE IF NOT EXISTS motoristas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  placa text,
  ativo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pedidos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cidade text NOT NULL,
  cliente text NOT NULL,
  endereco text NOT NULL,
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  localizacao_confirmada boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'despachado', 'entregue', 'insucesso')),
  motorista_id uuid REFERENCES motoristas(id) ON DELETE SET NULL,
  ordem integer,
  observacoes text,
  lat_baixa double precision,
  lng_baixa double precision,
  baixa_em timestamptz,
  recebedor text,
  foto text,
  assinatura text,
  motivo_insucesso text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS pedidos_cidade_idx ON pedidos (cidade);
CREATE INDEX IF NOT EXISTS pedidos_motorista_idx ON pedidos (motorista_id);

ALTER TABLE motoristas ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON motoristas TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON pedidos TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_motoristas" ON motoristas;
CREATE POLICY "anon_select_motoristas" ON motoristas FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_motoristas" ON motoristas;
CREATE POLICY "anon_insert_motoristas" ON motoristas FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_motoristas" ON motoristas;
CREATE POLICY "anon_update_motoristas" ON motoristas FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_motoristas" ON motoristas;
CREATE POLICY "anon_delete_motoristas" ON motoristas FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_pedidos" ON pedidos;
CREATE POLICY "anon_select_pedidos" ON pedidos FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_pedidos" ON pedidos;
CREATE POLICY "anon_insert_pedidos" ON pedidos FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_pedidos" ON pedidos;
CREATE POLICY "anon_update_pedidos" ON pedidos FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_pedidos" ON pedidos;
CREATE POLICY "anon_delete_pedidos" ON pedidos FOR DELETE
TO anon, authenticated USING (true);
