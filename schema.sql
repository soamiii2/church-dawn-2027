CREATE TABLE IF NOT EXISTS reflections (
 seq bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 id uuid UNIQUE NOT NULL,
 day text NOT NULL,
 body text NOT NULL CHECK (length(body) BETWEEN 1 AND 1500),
 created timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS prayers (
 seq bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 id uuid UNIQUE NOT NULL,
 day text NOT NULL CHECK (day IN ('mon','tue','wed','thu','fri')),
 name text NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
 body text NOT NULL CHECK (length(body) BETWEEN 1 AND 5000),
 created timestamptz NOT NULL DEFAULT now()
);
