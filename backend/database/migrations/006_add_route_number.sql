ALTER TABLE routes ADD COLUMN route_number VARCHAR(20) AFTER id;
ALTER TABLE routes ADD UNIQUE KEY unique_route_number (route_number);
