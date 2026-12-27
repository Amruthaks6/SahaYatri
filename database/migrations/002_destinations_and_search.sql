-- SAHAYATRI Migration 002: Tourist Destinations, Stop Aliases & Expanded Food Categories
-- Safe & non-destructive: preserves all existing users, saved_trips, and records.

USE sahayatri_db;

CREATE TABLE IF NOT EXISTS destinations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  city_id INT NOT NULL,
  name VARCHAR(180) NOT NULL,
  slug VARCHAR(180) NOT NULL UNIQUE,
  locality VARCHAR(160) NOT NULL,
  district VARCHAR(120) NOT NULL DEFAULT 'Tumakuru',
  scope ENUM('City', 'Outside City') NOT NULL DEFAULT 'City',
  lat DECIMAL(10, 7) NOT NULL,
  lng DECIMAL(10, 7) NOT NULL,
  image_url VARCHAR(500) NULL,
  description TEXT NULL,
  history TEXT NULL,
  things_to_see JSON NULL,
  opening_hours VARCHAR(180) NULL,
  entry_fee VARCHAR(180) NULL,
  aliases JSON NULL,
  source_url VARCHAR(500) NULL,
  verification_status ENUM('Verified', 'Needs Verification', 'Sample') NOT NULL DEFAULT 'Verified',
  last_verified_date DATE NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_dest_city FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE,
  INDEX idx_dest_city_active (city_id, is_active)
);

ALTER TABLE food_businesses
  MODIFY COLUMN primary_category ENUM(
    'Snacks',
    'Chats',
    'Vegetarian',
    'Non-Vegetarian',
    'Both Veg and Non-Veg',
    'Cafe & Bakery',
    'Juice & Ice Cream'
  ) NOT NULL;

ALTER TABLE saved_trips
  MODIFY COLUMN item_type ENUM(
    'accommodation',
    'bus_route',
    'nearby_place',
    'food_place',
    'destination',
    'custom_route'
  ) NOT NULL;
