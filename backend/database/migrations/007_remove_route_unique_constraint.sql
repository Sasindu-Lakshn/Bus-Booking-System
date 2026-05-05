-- Drop the unique constraint on from_location_id and to_location_id
-- The index name is typically the name of the first column in the key
DROP INDEX from_location_id ON routes;
