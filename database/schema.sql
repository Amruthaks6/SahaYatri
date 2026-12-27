-- SAHAYATRI - Your Journey, Your Way
-- MySQL 8.0+ Database Schema (Enhanced for Real-World Verified Data)

CREATE DATABASE IF NOT EXISTS sahayatri_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE sahayatri_db;

-- 1. Cities (expandable multi-city architecture)
CREATE TABLE IF NOT EXISTS cities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  state VARCHAR(120) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  center_lat DECIMAL(10, 7) NOT NULL,
  center_lng DECIMAL(10, 7) NOT NULL,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Users (JWT + bcrypt authentication)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Accommodations
CREATE TABLE IF NOT EXISTS accommodations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  city_id INT NOT NULL,
  name VARCHAR(180) NOT NULL,
  type ENUM('hotel', 'hostel', 'lodge', 'homestay', 'dormitory', 'guesthouse') NOT NULL DEFAULT 'lodge',
  budget_tier ENUM('budget', 'midrange', 'premium') NOT NULL DEFAULT 'budget',
  price_per_night_estimate INT NULL,
  price_label VARCHAR(120) NOT NULL DEFAULT 'Contact property for price',
  address VARCHAR(255) NOT NULL,
  lat DECIMAL(10, 7) NOT NULL,
  lng DECIMAL(10, 7) NOT NULL,
  contact_number VARCHAR(40) NULL,
  room_types JSON NULL,
  room_prices JSON NULL,
  amenities JSON NULL,
  image_url VARCHAR(500) NULL,
  image_source VARCHAR(500) NULL,
  source_url VARCHAR(500) NULL,
  verification_status ENUM('Verified', 'Needs Verification', 'Sample') NOT NULL DEFAULT 'Needs Verification',
  last_verified_date DATE NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_sample BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_acc_city FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE,
  INDEX idx_acc_city_active (city_id, is_active)
);

-- 4. Bus Stops
CREATE TABLE IF NOT EXISTS bus_stops (
  id INT AUTO_INCREMENT PRIMARY KEY,
  city_id INT NOT NULL,
  name VARCHAR(160) NOT NULL,
  area VARCHAR(140) NOT NULL,
  lat DECIMAL(10, 7) NOT NULL,
  lng DECIMAL(10, 7) NOT NULL,
  is_hub BOOLEAN NOT NULL DEFAULT FALSE,
  aliases JSON NULL,
  source VARCHAR(255) NULL,
  verification_status ENUM('Verified', 'Needs Verification', 'Sample') NOT NULL DEFAULT 'Verified',
  last_verified_date DATE NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_stop_city FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE,
  UNIQUE KEY uq_city_stop_name (city_id, name)
);

-- 5. Bus Routes
CREATE TABLE IF NOT EXISTS bus_routes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  city_id INT NOT NULL,
  route_number VARCHAR(40) NOT NULL,
  route_name VARCHAR(180) NOT NULL,
  frequency_note VARCHAR(160) NOT NULL DEFAULT 'Verify schedule locally at KSRTC Tumakuru',
  sample_fare_range VARCHAR(100) NOT NULL DEFAULT 'Verify fare on board',
  route_source VARCHAR(255) NULL,
  direction VARCHAR(80) NULL,
  estimated_distance_km DECIMAL(5,2) NULL,
  estimated_duration_note VARCHAR(120) NULL,
  verification_status ENUM('Verified', 'Needs Verification', 'Sample') NOT NULL DEFAULT 'Needs Verification',
  last_verified_date DATE NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_sample BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_route_city FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE,
  UNIQUE KEY uq_city_route_number (city_id, route_number)
);

-- 6. Ordered Route Stops
CREATE TABLE IF NOT EXISTS route_stops (
  id INT AUTO_INCREMENT PRIMARY KEY,
  route_id INT NOT NULL,
  stop_id INT NOT NULL,
  stop_order INT NOT NULL,
  approx_minutes_from_start INT NULL,
  CONSTRAINT fk_rs_route FOREIGN KEY (route_id) REFERENCES bus_routes(id) ON DELETE CASCADE,
  CONSTRAINT fk_rs_stop FOREIGN KEY (stop_id) REFERENCES bus_stops(id) ON DELETE CASCADE,
  UNIQUE KEY uq_route_order (route_id, stop_order),
  INDEX idx_rs_stop (stop_id)
);

-- 7. Food Businesses (Nearby Food Places)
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

-- 8. Nearby Places (Hospitals, ATMs, Railway Stations, Landmarks)
CREATE TABLE IF NOT EXISTS nearby_places (
  id INT AUTO_INCREMENT PRIMARY KEY,
  city_id INT NOT NULL,
  name VARCHAR(180) NOT NULL,
  category ENUM('hospital', 'restaurant', 'atm', 'railway_station', 'landmark') NOT NULL,
  address VARCHAR(255) NOT NULL,
  lat DECIMAL(10, 7) NOT NULL,
  lng DECIMAL(10, 7) NOT NULL,
  note VARCHAR(255),
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_place_city FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE
);

-- 9. Saved Trips (User bookmarks & saved itineraries)
CREATE TABLE IF NOT EXISTS saved_trips (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  city_id INT NOT NULL,
  title VARCHAR(180) NOT NULL,
  item_type ENUM('accommodation', 'bus_route', 'nearby_place', 'food_place', 'custom_route') NOT NULL,
  item_id INT NULL,
  metadata JSON,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_trip_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_trip_city FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE
);
