-- Migration to change machine ID from UUID to random text

-- Create function to generate random text ID
CREATE OR REPLACE FUNCTION generate_random_id(length INTEGER DEFAULT 32)
RETURNS TEXT AS $$
DECLARE
    chars TEXT := 'abcdefghijklmnopqrstuvwxyz0123456789';
    result TEXT := '';
    i INTEGER;
BEGIN
    FOR i IN 1..length LOOP
        result := result || substr(chars, floor(random() * length(chars) + 1)::INTEGER, 1);
    END LOOP;
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Drop the existing default constraint
ALTER TABLE machines ALTER COLUMN id DROP DEFAULT;

-- Update existing records to use random text IDs
UPDATE machines SET id = generate_random_id(32);

-- Set new default for future inserts
ALTER TABLE machines ALTER COLUMN id SET DEFAULT generate_random_id(32);