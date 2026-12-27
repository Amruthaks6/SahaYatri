-- SAHAYATRI Real-World Enhanced Seed Data (Tumakuru, Karnataka)
-- Preserves existing users and saved_trips via ON DUPLICATE KEY UPDATE.
-- Every record carries explicit verification_status and source metadata.

USE sahayatri_db;

-- Cities
INSERT INTO cities (id, name, state, slug, center_lat, center_lng, description, is_active)
VALUES
  (1, 'Tumakuru', 'Karnataka', 'tumakuru', 13.3379000, 77.1173000,
   'Smart City & Educational Hub of Karnataka, connecting SIT, SSIT (Maralur), Tumkur University, and Siddaganga Betta.', TRUE)
ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description);

-- Default Users (Password for both: Sahayatri@123)
INSERT INTO users (id, name, email, password_hash, role)
VALUES
  (1, 'Admin User', 'admin@sahayatri.in', '$2a$10$9ki1xfVnlwLkqcpojVDoIuhZvZXo36bVR/yR8mcqtlduPvv1ytJEC', 'admin'),
  (2, 'Demo Traveller', 'traveller@sahayatri.in', '$2a$10$9ki1xfVnlwLkqcpojVDoIuhZvZXo36bVR/yR8mcqtlduPvv1ytJEC', 'user')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Tumakuru Bus Stops
INSERT INTO bus_stops (id, city_id, name, area, lat, lng, is_hub, source, verification_status, last_verified_date, is_active)
VALUES
  (1, 1, 'Tumakuru KSRTC Bus Stand', 'Ashoka Road', 13.3409000, 77.1010000, TRUE, 'KSRTC Tumakuru Division', 'Verified', '2026-12-26', TRUE),
  (2, 1, 'Tumakuru Railway Station', 'Station Road', 13.3446000, 77.1038000, TRUE, 'Indian Railways / OSM', 'Verified', '2026-12-26', TRUE),
  (3, 1, 'Town Hall', 'MG Road / CMC Circle', 13.3388000, 77.1135000, TRUE, 'Tumakuru City Transit Hub', 'Verified', '2026-12-26', TRUE),
  (4, 1, 'SIT College', 'B.H. Road, Vidyanagar', 13.3268000, 77.1262000, FALSE, 'SIT Campus / B.H. Road', 'Verified', '2026-12-26', TRUE),
  (5, 1, 'Batawadi Circle', 'B.H. Road', 13.3211000, 77.1335000, TRUE, 'Tumakuru City Transit', 'Verified', '2026-12-26', TRUE),
  (6, 1, 'Kyathsandra', 'NH-48 Corridor', 13.3095000, 77.1492000, FALSE, 'KSRTC Route 201 Terminus', 'Verified', '2026-12-26', TRUE),
  (7, 1, 'Siddaganga Mutt Gate', 'Kyathsandra', 13.3145000, 77.1455000, FALSE, 'Siddaganga Mutt Road', 'Verified', '2026-12-26', TRUE),
  (8, 1, 'Tumkur University', 'B.H. Road', 13.3324000, 77.1189000, FALSE, 'Tumkur University Gate', 'Verified', '2026-12-26', TRUE),
  (9, 1, 'Gubbi Gate', 'B.H. Road West', 13.3422000, 77.0942000, FALSE, 'Tumakuru City Transit', 'Verified', '2026-12-26', TRUE),
  (10, 1, 'Caltex Circle', 'B.H. Road / Station Rd Junction', 13.3396000, 77.1088000, TRUE, 'Tumakuru Central Junction', 'Verified', '2026-12-26', TRUE),
  (11, 1, 'SSIT Main Gate', 'Tumkur-Kunigal Road, Maralur', 13.3206000, 77.0927000, FALSE, 'SSAHE / SSIT Campus', 'Verified', '2026-12-26', TRUE),
  (12, 1, 'Maralur Dinne', 'Maralur Ring Road', 13.3175000, 77.0985000, FALSE, 'KSRTC Route 203 Terminus', 'Verified', '2026-12-26', TRUE),
  (13, 1, 'Siddaganga College', 'B.H. Road, Siddaganga Ext.', 13.3302000, 77.1215000, FALSE, 'B.H. Road Corridor', 'Verified', '2026-12-26', TRUE),
  (14, 1, 'Heggere', 'Kunigal Road', 13.3148000, 77.0825000, FALSE, 'KSRTC Route 201 Terminus', 'Verified', '2026-12-26', TRUE),
  (15, 1, 'Shettihalli', 'Shettihalli Main Road', 13.3310000, 77.0890000, FALSE, 'KSRTC Route 202 Terminus', 'Verified', '2026-12-26', TRUE),
  (16, 1, 'Yellapura', 'Yellapura East', 13.3560000, 77.1350000, FALSE, 'KSRTC Route 202 Terminus', 'Verified', '2026-12-26', TRUE),
  (17, 1, 'Oorukere', 'NH-48 North', 13.3745000, 77.0815000, FALSE, 'KSRTC Route 203 Terminus', 'Verified', '2026-12-26', TRUE)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  area = VALUES(area),
  lat = VALUES(lat),
  lng = VALUES(lng),
  is_hub = VALUES(is_hub),
  source = VALUES(source),
  verification_status = VALUES(verification_status),
  last_verified_date = VALUES(last_verified_date),
  is_active = VALUES(is_active);

-- Published Tumakuru City Bus Routes (Bidirectional corridors; marked Needs Verification for live schedule/stops)
INSERT INTO bus_routes (id, city_id, route_number, route_name, frequency_note, sample_fare_range, route_source, estimated_distance_km, estimated_duration_note, verification_status, last_verified_date, is_active, is_sample)
VALUES
  (1, 1, '201-UP', 'Kyathsandra – Town Hall – Heggere', 'Verify live schedule at KSRTC Tumakuru', 'Verify fare on board', 'KSRTC Tumakuru City Bus Network (Published Route 201)', 9.80, 'Information not verified', 'Needs Verification', '2026-12-26', TRUE, FALSE),
  (2, 1, '201-DN', 'Heggere – KSRTC Bus Stand – Kyathsandra', 'Verify live schedule at KSRTC Tumakuru', 'Verify fare on board', 'KSRTC Tumakuru City Bus Network (Published Route 201)', 9.80, 'Information not verified', 'Needs Verification', '2026-12-26', TRUE, FALSE),
  (3, 1, '202-UP', 'Shettihalli – KSRTC Bus Stand – Yellapura', 'Verify live schedule at KSRTC Tumakuru', 'Verify fare on board', 'KSRTC Tumakuru City Bus Network (Published Route 202)', 7.40, 'Information not verified', 'Needs Verification', '2026-12-26', TRUE, FALSE),
  (4, 1, '202-DN', 'Yellapura – Town Hall – Shettihalli', 'Verify live schedule at KSRTC Tumakuru', 'Verify fare on board', 'KSRTC Tumakuru City Bus Network (Published Route 202)', 7.40, 'Information not verified', 'Needs Verification', '2026-12-26', TRUE, FALSE),
  (5, 1, '203-UP', 'Oorukere – KSRTC Bus Stand – Maralur Dinne', 'Verify live schedule at KSRTC Tumakuru', 'Verify fare on board', 'KSRTC Tumakuru City Bus Network (Published Route 203)', 8.90, 'Information not verified', 'Needs Verification', '2026-12-26', TRUE, FALSE),
  (6, 1, '203D/1-UP', 'SSIT Main Gate – Town Hall – Tumakuru KSRTC Bus Stand', 'Verify live schedule at KSRTC Tumakuru', 'Verify fare on board', 'KSRTC Tumakuru City Bus Network (Published Route 203D/1)', 4.20, 'Information not verified', 'Needs Verification', '2026-12-26', TRUE, FALSE),
  (7, 1, '203D/1-DN', 'Tumakuru KSRTC Bus Stand – Town Hall – SSIT Main Gate', 'Verify live schedule at KSRTC Tumakuru', 'Verify fare on board', 'KSRTC Tumakuru City Bus Network (Published Route 203D/1)', 4.20, 'Information not verified', 'Needs Verification', '2026-12-26', TRUE, FALSE)
ON DUPLICATE KEY UPDATE
  route_number = VALUES(route_number),
  route_name = VALUES(route_name),
  frequency_note = VALUES(frequency_note),
  sample_fare_range = VALUES(sample_fare_range),
  route_source = VALUES(route_source),
  estimated_distance_km = VALUES(estimated_distance_km),
  estimated_duration_note = VALUES(estimated_duration_note),
  verification_status = VALUES(verification_status),
  last_verified_date = VALUES(last_verified_date),
  is_active = VALUES(is_active),
  is_sample = VALUES(is_sample);

-- Ordered Route Stops (clear existing sequence for these IDs and re-insert cleanly)
DELETE FROM route_stops WHERE route_id IN (1, 2, 3, 4, 5, 6, 7);
INSERT INTO route_stops (route_id, stop_id, stop_order, approx_minutes_from_start)
VALUES
  -- 201-UP: Kyathsandra (6) -> Batawadi (5) -> SIT College (4) -> Siddaganga College (13) -> Tumkur Univ (8) -> Town Hall (3) -> Caltex Circle (10) -> KSRTC Bus Stand (1) -> SSIT Main Gate (11) -> Heggere (14)
  (1, 6, 1, NULL), (1, 5, 2, NULL), (1, 4, 3, NULL), (1, 13, 4, NULL), (1, 8, 5, NULL), (1, 3, 6, NULL), (1, 10, 7, NULL), (1, 1, 8, NULL), (1, 11, 9, NULL), (1, 14, 10, NULL),
  -- 201-DN: Heggere (14) -> SSIT Main Gate (11) -> KSRTC Bus Stand (1) -> Caltex Circle (10) -> Town Hall (3) -> Tumkur Univ (8) -> Siddaganga College (13) -> SIT College (4) -> Batawadi (5) -> Kyathsandra (6)
  (2, 14, 1, NULL), (2, 11, 2, NULL), (2, 1, 3, NULL), (2, 10, 4, NULL), (2, 3, 5, NULL), (2, 8, 6, NULL), (2, 13, 7, NULL), (2, 4, 8, NULL), (2, 5, 9, NULL), (2, 6, 10, NULL),
  -- 202-UP: Shettihalli (15) -> Gubbi Gate (9) -> KSRTC Bus Stand (1) -> Caltex Circle (10) -> Town Hall (3) -> Yellapura (16)
  (3, 15, 1, NULL), (3, 9, 2, NULL), (3, 1, 3, NULL), (3, 10, 4, NULL), (3, 3, 5, NULL), (3, 16, 6, NULL),
  -- 202-DN: Yellapura (16) -> Town Hall (3) -> Caltex Circle (10) -> KSRTC Bus Stand (1) -> Gubbi Gate (9) -> Shettihalli (15)
  (4, 16, 1, NULL), (4, 3, 2, NULL), (4, 10, 3, NULL), (4, 1, 4, NULL), (4, 9, 5, NULL), (4, 15, 6, NULL),
  -- 203-UP: Oorukere (17) -> Railway Station (2) -> KSRTC Bus Stand (1) -> Caltex Circle (10) -> Town Hall (3) -> Maralur Dinne (12)
  (5, 17, 1, NULL), (5, 2, 2, NULL), (5, 1, 3, NULL), (5, 10, 4, NULL), (5, 3, 5, NULL), (5, 12, 6, NULL),
  -- 203D/1-UP: Maralur Dinne (12) -> SSIT Main Gate (11) -> Town Hall (3) -> Caltex Circle (10) -> Tumakuru KSRTC Bus Stand (1)
  (6, 12, 1, NULL), (6, 11, 2, NULL), (6, 3, 3, NULL), (6, 10, 4, NULL), (6, 1, 5, NULL),
  -- 203D/1-DN: Tumakuru KSRTC Bus Stand (1) -> Caltex Circle (10) -> Town Hall (3) -> SSIT Main Gate (11) -> Maralur Dinne (12)
  (7, 1, 1, NULL), (7, 10, 2, NULL), (7, 3, 3, NULL), (7, 11, 4, NULL), (7, 12, 5, NULL);

-- Real Tumakuru Accommodations
INSERT INTO accommodations (id, city_id, name, type, budget_tier, price_per_night_estimate, price_label, address, lat, lng, contact_number, room_types, room_prices, amenities, image_url, source_url, verification_status, last_verified_date, is_active, is_sample)
VALUES
  (1, 1, 'Sri GMS Lodge', 'lodge', 'budget', 800, 'Approx. INR 800 - 1,500 / night (verify locally)',
   'Opposite KSRTC Bus Stand, Ward No. 18, Ashoka Road, Tumakuru 572101', 13.3412000, 77.1014000, '+91 94831 12133',
   JSON_ARRAY('Single Room', 'Double Room', 'Non-AC Room', 'AC Room'),
   JSON_OBJECT('Non-AC / AC', 'INR 800 - 1,500 (verify with property)'),
   JSON_ARRAY('Opposite KSRTC Bus Stand', '24h Front Desk'),
   'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
   'https://magicpin.in', 'Verified', '2026-12-26', TRUE, FALSE),

  (2, 1, 'Indraprastha Dormitory Lodge', 'dormitory', 'budget', NULL, 'Contact property for price',
   '1st Floor, Devaraj Urs KSRTC New Bus Stand, Ashoka Road, Ward No. 18, Tumakuru 572101', 13.3408000, 77.1011000, '+91 97416 98586',
   JSON_ARRAY('Dormitory'),
   NULL,
   JSON_ARRAY('Inside KSRTC Bus Stand Complex', 'Budget Dormitory Beds'),
   'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=80',
   'https://magicpin.in', 'Verified', '2026-12-26', TRUE, FALSE),

  (3, 1, 'Sri Krishna Pearl', 'hotel', 'midrange', NULL, 'Contact property for price',
   '12th Cross, Ring Road, Near Ashwini Ayurvedic College, Maralur, Tumakuru 572105', 13.3186000, 77.0978000, '+91 99877 00540',
   JSON_ARRAY('Double Room', 'Deluxe Room'),
   NULL,
   JSON_ARRAY('Near Maralur & SSIT', 'Private Rooms'),
   'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80',
   'https://magicpin.in', 'Verified', '2026-12-26', TRUE, FALSE),

  (4, 1, 'Max Lodge', 'lodge', 'midrange', 1200, 'Approx. INR 1,200 - 2,500 / night (verify locally)',
   '34th Cross, SIT Main Road, Ashok Nagar, Tumakuru 572103', 13.3285000, 77.1235000, '+91 81508 60046',
   JSON_ARRAY('Double Room', 'AC Room', 'Deluxe Room'),
   JSON_OBJECT('AC Double / Club', 'INR 1,200 - 2,500+ (verify with property)'),
   JSON_ARRAY('Near SIT Main Road', 'AC Rooms'),
   'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80',
   'https://magicpin.in', 'Verified', '2026-12-26', TRUE, FALSE),

  (5, 1, 'Vaishali Comforts', 'hotel', 'midrange', 1300, 'Approx. INR 1,300 - 2,200 / night (verify locally)',
   'B.H. Road, Opposite SP Office, near SIT College, Vidyanagar, Tumakuru 572103', 13.3274000, 77.1251000, '+91 70266 45836',
   JSON_ARRAY('Non-AC Room', 'AC Room', 'Deluxe Room'),
   JSON_OBJECT('Standard / Suite', 'INR 1,300 - 2,200+ (verify with property)'),
   JSON_ARRAY('On-site Family Restaurant', 'Near SIT College', 'Parking'),
   'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=80',
   'https://vaishalicomfort.com', 'Verified', '2026-12-26', TRUE, FALSE),

  (6, 1, 'Apoorva Residency', 'lodge', 'budget', 850, 'Budget sub-INR 1,000 tier (verify locally)',
   'Banashankari Circle, Kunigal Road, Sadashivanagar, Tumakuru 572102', 13.3342000, 77.1055000, '+91 81622 01633',
   JSON_ARRAY('Non-AC Room', 'Double Room'),
   NULL,
   JSON_ARRAY('Near Railway Station Corridor', 'Budget Stay'),
   'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
   'https://agoda.com', 'Verified', '2026-12-26', TRUE, FALSE),

  (7, 1, 'Mitra Comforts', 'lodge', 'budget', NULL, 'Contact property for price',
   'Opp. District Hospital, 3rd Main, Gandhi Nagar, B.H. Road, Tumakuru 572102', 13.3375000, 77.1145000, NULL,
   JSON_ARRAY('Double Room'),
   NULL,
   JSON_ARRAY('Central B.H. Road', 'Near District Hospital'),
   'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80',
   'https://magicpin.in', 'Needs Verification', '2026-12-26', TRUE, FALSE)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  type = VALUES(type),
  budget_tier = VALUES(budget_tier),
  price_per_night_estimate = VALUES(price_per_night_estimate),
  price_label = VALUES(price_label),
  address = VALUES(address),
  lat = VALUES(lat),
  lng = VALUES(lng),
  contact_number = VALUES(contact_number),
  room_types = VALUES(room_types),
  room_prices = VALUES(room_prices),
  amenities = VALUES(amenities),
  image_url = VALUES(image_url),
  source_url = VALUES(source_url),
  verification_status = VALUES(verification_status),
  last_verified_date = VALUES(last_verified_date),
  is_active = VALUES(is_active),
  is_sample = VALUES(is_sample);

-- Real Tumakuru Food Businesses (Nearby Food Places)
INSERT INTO food_businesses (id, city_id, name, primary_category, categories, address, lat, lng, contact_number, opening_hours, menu_info, source_url, verification_status, last_verified_date, is_active)
VALUES
  (1, 1, 'Pavithra Idli Hotel (Original Thatte Idli)', 'Vegetarian', JSON_ARRAY('Vegetarian', 'Snacks'),
   'NH 48, near Karnataka Bank ATM, Kyathasandra Bus Stop, Tumakuru 572104', 13.3098000, 77.1489000,
   '+91 99640 96327', '6:00 AM - 10:30 PM (Daily)', 'Known for Thatte Idli & South Indian tiffins',
   'https://tumakuru.me', 'Verified', '2026-12-26', TRUE),

  (2, 1, 'Memories Cafe', 'Snacks', JSON_ARRAY('Snacks', 'Chats'),
   '21st Cross, SIT Main Road, Sri Krishna Nagar, Siddalingaiahna Palya, Tumakuru 572103', 13.3259000, 77.1241000,
   '+91 98456 78985', '11:00 AM - 9:30 PM (Daily)', 'Cafe beverages & quick snacks',
   'https://magicpin.in', 'Verified', '2026-12-26', TRUE),

  (3, 1, 'Hotel The Meridien', 'Both Veg and Non-Veg', JSON_ARRAY('Both Veg and Non-Veg', 'Vegetarian', 'Non-Vegetarian'),
   'B.H. Road, near S.I.T. College, Siddalingaiahna Palya, Tumakuru 572103', 13.3271000, 77.1256000,
   '+91 81622 82434', '11:00 AM - 11:00 PM (Daily)', 'Multi-cuisine family dining',
   'https://wanderboat.ai', 'Verified', '2026-12-26', TRUE),

  (4, 1, 'Vaishali Comforts Family Restaurant', 'Both Veg and Non-Veg', JSON_ARRAY('Both Veg and Non-Veg', 'Vegetarian', 'Non-Vegetarian'),
   'B.H. Road, Opposite SP Office, Vidyanagar, Tumakuru 572103', 13.3274000, 77.1251000,
   '+91 70266 45836', NULL, 'Vegetarian & Non-Vegetarian family meals',
   'https://vaishalicomfort.com', 'Verified', '2026-12-26', TRUE),

  (5, 1, 'Raghu Canteen & Chat Center', 'Chats', JSON_ARRAY('Chats', 'Snacks'),
   'SIT Main Road, Siddalingaiahna Palya, Tumakuru 572103', 13.3263000, 77.1249000,
   NULL, NULL, 'Chaats & quick student bites',
   'https://justdial.com', 'Needs Verification', '2026-12-26', TRUE),

  (6, 1, 'Goli Vada Pav', 'Snacks', JSON_ARRAY('Snacks', 'Vegetarian'),
   'SIT Main Road, Gandhi Nagar, Tumakuru 572102', 13.3289000, 77.1228000,
   NULL, NULL, 'Vada pav & packaged snacks',
   'https://justdial.com', 'Needs Verification', '2026-12-26', TRUE),

  (7, 1, 'Laa Baa Family Restaurant', 'Both Veg and Non-Veg', JSON_ARRAY('Both Veg and Non-Veg'),
   'Opposite BSNL Quarters, Near Ring Road By-Pass, Maralur Amanikere, Tumakuru 572105', 13.3189000, 77.0955000,
   NULL, NULL, 'Call ahead to confirm active hours',
   'https://justdial.com', 'Needs Verification', '2026-12-26', TRUE)
ON DUPLICATE KEY UPDATE
  primary_category = VALUES(primary_category),
  categories = VALUES(categories),
  address = VALUES(address),
  contact_number = VALUES(contact_number),
  opening_hours = VALUES(opening_hours),
  verification_status = VALUES(verification_status);

-- Nearby Essential Landmarks (Hospitals, ATMs, Railway Station, Landmarks)
INSERT INTO nearby_places (id, city_id, name, category, address, lat, lng, note, is_sample)
VALUES
  (1, 1, 'District Government Hospital', 'hospital', 'B.H. Road, Near Town Hall, Tumakuru', 13.3372000, 77.1149000, '24/7 District Hospital landmark', FALSE),
  (2, 1, 'Siddaganga Medical Centre', 'hospital', 'B.H. Road, Batawadi, Tumakuru', 13.3228000, 77.1301000, 'Multi-speciality hospital on B.H. Road', FALSE),
  (3, 1, 'Tumakuru Railway Station', 'railway_station', 'Station Road, Tumakuru', 13.3446000, 77.1038000, 'Main rail hub connecting Bengaluru & Hubballi', FALSE),
  (4, 1, 'Siddaganga Mutt', 'landmark', 'Kyathsandra, Tumakuru', 13.3145000, 77.1455000, 'Historic spiritual & educational centre', FALSE),
  (5, 1, 'SBI ATM - Ashoka Road', 'atm', 'Opposite KSRTC Bus Stand, Tumakuru', 13.3405000, 77.1016000, 'Sample ATM landmark near KSRTC Bus Stand', TRUE)
ON DUPLICATE KEY UPDATE name = VALUES(name), is_sample = VALUES(is_sample);
