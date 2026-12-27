-- SAHAYATRI Migration 004: Shopping & Entertainment Table
USE sahayatri_db;

CREATE TABLE IF NOT EXISTS shopping_entertainment (
  id INT AUTO_INCREMENT PRIMARY KEY,
  city_id INT NOT NULL,
  name VARCHAR(180) NOT NULL,
  category ENUM('Shopping Mall', 'Movie Theatre', 'Fashion & Retail', 'Textiles & Silks') NOT NULL,
  address VARCHAR(255) NOT NULL,
  lat DECIMAL(10, 7) NOT NULL,
  lng DECIMAL(10, 7) NOT NULL,
  contact_number VARCHAR(40) NULL,
  opening_hours VARCHAR(140) NULL,
  highlights VARCHAR(255) NULL,
  image_url VARCHAR(500) NULL,
  image_source VARCHAR(500) NULL,
  source_url VARCHAR(500) NULL,
  verification_status ENUM('Verified', 'Needs Verification', 'Sample') NOT NULL DEFAULT 'Needs Verification',
  last_verified_date DATE NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_shop_city FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE,
  UNIQUE KEY uq_shop_city_name (city_id, name),
  INDEX idx_shop_city_active (city_id, is_active)
);

ALTER TABLE saved_trips
  MODIFY COLUMN item_type ENUM(
    'accommodation',
    'bus_route',
    'nearby_place',
    'food_place',
    'destination',
    'shopping',
    'custom_route'
  ) NOT NULL;
