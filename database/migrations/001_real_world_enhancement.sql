-- SAHAYATRI Migration 001: Real-World Data & Verification Enhancement
-- Safe & non-destructive: preserves all existing users, saved_trips, and records.

USE sahayatri_db;

-- 1. Extend bus_stops
ALTER TABLE bus_stops
  ADD COLUMN IF NOT EXISTS source VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS verification_status ENUM('Verified', 'Needs Verification', 'Sample') NOT NULL DEFAULT 'Verified',
  ADD COLUMN IF NOT EXISTS last_verified_date DATE NULL,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

-- 2. Extend bus_routes
ALTER TABLE bus_routes
  ADD COLUMN IF NOT EXISTS route_source VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS estimated_distance_km DECIMAL(5,2) NULL,
  ADD COLUMN IF NOT EXISTS estimated_duration_note VARCHAR(120) NULL,
  ADD COLUMN IF NOT EXISTS verification_status ENUM('Verified', 'Needs Verification', 'Sample') NOT NULL DEFAULT 'Needs Verification',
  ADD COLUMN IF NOT EXISTS last_verified_date DATE NULL,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

-- 3. Extend accommodations
ALTER TABLE accommodations
  MODIFY COLUMN type ENUM('hotel', 'hostel', 'lodge', 'homestay', 'dormitory', 'guesthouse') NOT NULL DEFAULT 'lodge',
  MODIFY COLUMN price_per_night_estimate INT NULL,
  ADD COLUMN IF NOT EXISTS contact_number VARCHAR(40) NULL,
  ADD COLUMN IF NOT EXISTS room_types JSON NULL,
  ADD COLUMN IF NOT EXISTS room_prices JSON NULL,
  ADD COLUMN IF NOT EXISTS source_url VARCHAR(500) NULL,
  ADD COLUMN IF NOT EXISTS verification_status ENUM('Verified', 'Needs Verification', 'Sample') NOT NULL DEFAULT 'Needs Verification',
  ADD COLUMN IF NOT EXISTS last_verified_date DATE NULL,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

-- 4. Create food_businesses table (Nearby Food Places)
CREATE TABLE IF NOT EXISTS food_businesses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  city_id INT NOT NULL,
  name VARCHAR(180) NOT NULL,
  primary_category ENUM('Snacks', 'Chats', 'Vegetarian', 'Non-Vegetarian', 'Both Veg and Non-Veg') NOT NULL,
  categories JSON NULL,
  address VARCHAR(255) NOT NULL,
  lat DECIMAL(10, 7) NOT NULL,
  lng DECIMAL(10, 7) NOT NULL,
  contact_number VARCHAR(40) NULL,
  opening_hours VARCHAR(140) NULL,
  menu_info VARCHAR(255) NULL,
  source_url VARCHAR(500) NULL,
  verification_status ENUM('Verified', 'Needs Verification', 'Sample') NOT NULL DEFAULT 'Needs Verification',
  last_verified_date DATE NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_food_city FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE,
  UNIQUE KEY uq_food_city_name (city_id, name),
  INDEX idx_food_city_active (city_id, is_active)
);

-- 5. Extend saved_trips item_type enum
ALTER TABLE saved_trips
  MODIFY COLUMN item_type ENUM('accommodation', 'bus_route', 'nearby_place', 'food_place', 'custom_route') NOT NULL;
