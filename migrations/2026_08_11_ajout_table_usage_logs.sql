-- Migration : ajout de la table usage_logs (journal d'usage append-only)
-- Date    : 2026-08-11
-- Auteur  : sous-agent migrateur
-- Cible   : SQLite (better-sqlite3). Script rejouable (IF NOT EXISTS).
-- Note    : aucune cle etrangere (aucune table users n'existe).

CREATE TABLE IF NOT EXISTS usage_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,

  -- Horodatage UTC ISO 8601 avec millisecondes et suffixe Z
  occurred_at TEXT NOT NULL
    DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),

  -- Nature de l'evenement d'usage
  event_type TEXT NOT NULL
    CHECK (event_type IN (
      'text_generation',
      'report_generation',
      'api_call',
      'auth'
    )),

  username TEXT NULL,
  session_id TEXT NULL,

  -- Correlation d'une requete HTTP de bout en bout
  request_id TEXT NULL,

  route TEXT NULL,

  -- Verbe HTTP, contraint uniquement si renseigne
  http_method TEXT NULL
    CHECK (http_method IS NULL OR http_method IN (
      'GET', 'POST', 'PUT', 'PATCH', 'DELETE'
    )),

  resource TEXT NULL,

  -- Code de statut HTTP, plage valide si renseigne
  status_code INTEGER NULL
    CHECK (status_code IS NULL OR (status_code BETWEEN 100 AND 599)),

  -- Resultat fonctionnel de l'evenement
  outcome TEXT NOT NULL DEFAULT 'success'
    CHECK (outcome IN ('success', 'client_error', 'server_error')),

  -- Duree de traitement en millisecondes
  duration_ms INTEGER NULL
    CHECK (duration_ms IS NULL OR duration_ms >= 0),

  error_code TEXT NULL,

  -- Message d'erreur tronque a 240 caracteres (contrainte projet)
  error_message TEXT NULL
    CHECK (error_message IS NULL OR length(error_message) <= 240),

  -- Charge utile complementaire, JSON valide si renseignee
  details TEXT NULL
    CHECK (details IS NULL OR json_valid(details)),

  client_ip TEXT NULL,
  user_agent TEXT NULL
);

-- 1. Lectures chronologiques et purges par fenetre de temps
CREATE INDEX IF NOT EXISTS idx_usage_logs_occurred_at
  ON usage_logs (occurred_at);

-- 2. Filtrage par type d'evenement sur une periode
CREATE INDEX IF NOT EXISTS idx_usage_logs_event_type_occurred_at
  ON usage_logs (event_type, occurred_at);

-- 3. Activite par utilisateur (index partiel : ignore les lignes anonymes)
CREATE INDEX IF NOT EXISTS idx_usage_logs_username_occurred_at
  ON usage_logs (username, occurred_at)
  WHERE username IS NOT NULL;

-- 4. Supervision des erreurs (index partiel : exclut les succes)
CREATE INDEX IF NOT EXISTS idx_usage_logs_outcome_occurred_at
  ON usage_logs (outcome, occurred_at)
  WHERE outcome <> 'success';

-- 5. Recherche par identifiant de requete (index partiel)
CREATE INDEX IF NOT EXISTS idx_usage_logs_request_id
  ON usage_logs (request_id)
  WHERE request_id IS NOT NULL;
