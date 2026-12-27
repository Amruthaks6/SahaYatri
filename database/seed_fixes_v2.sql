-- SAHAYATRI Real Images & Tumakuru Bus Stand <-> SSIT Stop Sequence Fixes
USE sahayatri_db;

-- 1. Update destinations with authentic Wikimedia Commons URLs + attribution;
--    set NULL where no place-specific Wikimedia Commons photo was verified (renders branded placeholder).
UPDATE destinations
SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/c/c3/Guru_Mandir_-_Mandargiri_Hill.jpg',
    image_source = 'Wikimedia Commons / Wikipedia (Mandaragiri)'
WHERE slug = 'mandaragiri-hills';

UPDATE destinations
SET image_url = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Shivagange_Basavanna.JPG/1280px-Shivagange_Basavanna.JPG',
    image_source = 'Wikimedia Commons / Wikipedia (Shivagange)'
WHERE slug = 'shivagange';

UPDATE destinations
SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/e/ef/Yoga_Narasimha_Temple_Devarayanadurga.JPG',
    image_source = 'Wikimedia Commons / Wikipedia (Devarayanadurga)'
WHERE slug = 'devarayanadurga';

UPDATE destinations
SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/6/6c/Namada_Chilume.jpg',
    image_source = 'Wikimedia Commons / Wikipedia (Namada Chilume)'
WHERE slug = 'namada-chilume';

UPDATE destinations
SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/6/63/Madhugiri_Fort_1.JPG',
    image_source = 'Wikimedia Commons / Wikipedia (Madhugiri)'
WHERE slug = 'madhugiri-fort';

UPDATE destinations
SET image_url = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Channarayanadurga1.jpg/1280px-Channarayanadurga1.jpg',
    image_source = 'Wikimedia Commons / Wikipedia (Channarayana Durga)'
WHERE slug = 'channarayana-durga';

UPDATE destinations
SET image_url = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/Black_Bucks.jpg/1280px-Black_Bucks.jpg',
    image_source = 'Wikimedia Commons / Wikipedia (Jayamangali Blackbuck Reserve)'
WHERE slug = 'jayamangali-blackbuck-reserve';

-- Clear unverified generic Unsplash stock photos so unrelated images (e.g. Taj Mahal) never appear
UPDATE destinations
SET image_url = NULL,
    image_source = NULL
WHERE slug IN (
  'gulur-ganesh-temple',
  'siddaganga-mutt',
  'kaidala-chennakeshava',
  'amanikere',
  'siddharabetta',
  'seebi-narasimha-temple',
  'markonahalli-dam',
  'kote-anjaneya-temple'
);

-- Also ensure Gulur Ganesh Temple is searchable as Gulur Mata
UPDATE destinations
SET aliases = JSON_ARRAY('Gulur Mata', 'Gulur Ganesha', 'Gulur Ganesh Temple')
WHERE slug = 'gulur-ganesh-temple';

-- 2. Add Kunigal Road intermediate stops (Banashankari & Sadashivanagara SBI / Danah Palace)
--    and update SSIT Main Gate aliases for SSIT College search
UPDATE bus_stops
SET aliases = JSON_ARRAY('SSIT Main Gate', 'SSIT College', 'Sri Siddhartha Institute of Technology', 'SSIT')
WHERE id = 11;

INSERT INTO bus_stops (id, city_id, name, area, lat, lng, is_hub, aliases, source, verification_status, last_verified_date, is_active)
VALUES
  (18, 1, 'Banashankari', 'Banashankari Circle / Kunigal Road', 13.3342000, 77.1055000, FALSE,
   JSON_ARRAY('Banashankari', 'Banashankari Stage', 'Banashankari Stags', 'Banashankari Circle'),
   'Tumakuru Smart City / Kunigal Road Corridor', 'Verified', '2026-12-26', TRUE),
  (19, 1, 'Sadashivanagara (SBI / Danah Palace)', 'Kunigal Road, Sadashivanagara', 13.3295000, 77.0998000, FALSE,
   JSON_ARRAY('Sadashivanagara', 'Sadashivanagar', 'SBI Kunigal Road', 'Danah Palace', 'Dana Palace'),
   'Tumakuru Smart City / Kunigal Road Corridor', 'Verified', '2026-12-26', TRUE)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  area = VALUES(area),
  lat = VALUES(lat),
  lng = VALUES(lng),
  aliases = VALUES(aliases),
  verification_status = VALUES(verification_status);

-- 3. Update 203D/1-UP and 203D/1-DN ordered stops with complete Kunigal Road intermediate sequence
UPDATE bus_routes
SET route_source = 'Tumakuru Smart City / KSRTC Kunigal Road Corridor Reference (verify live service locally)',
    direction = 'Inbound (to KSRTC Bus Stand)',
    verification_status = 'Needs Verification'
WHERE id = 6;

UPDATE bus_routes
SET route_source = 'Tumakuru Smart City / KSRTC Kunigal Road Corridor Reference (verify live service locally)',
    direction = 'Outbound (to SSIT / Maralur Dinne)',
    verification_status = 'Needs Verification'
WHERE id = 7;

DELETE FROM route_stops WHERE route_id IN (6, 7);
INSERT INTO route_stops (route_id, stop_id, stop_order, approx_minutes_from_start)
VALUES
  -- 203D/1-UP: Maralur Dinne (12) -> SSIT Main Gate (11) -> Sadashivanagara (19) -> Banashankari (18) -> Caltex Circle (10) -> Town Hall (3) -> Tumakuru KSRTC Bus Stand (1)
  (6, 12, 1, NULL),
  (6, 11, 2, NULL),
  (6, 19, 3, NULL),
  (6, 18, 4, NULL),
  (6, 10, 5, NULL),
  (6, 3, 6, NULL),
  (6, 1, 7, NULL),
  -- 203D/1-DN: Tumakuru KSRTC Bus Stand (1) -> Town Hall (3) -> Caltex Circle (10) -> Banashankari (18) -> Sadashivanagara (19) -> SSIT Main Gate (11) -> Maralur Dinne (12)
  (7, 1, 1, NULL),
  (7, 3, 2, NULL),
  (7, 10, 3, NULL),
  (7, 18, 4, NULL),
  (7, 19, 5, NULL),
  (7, 11, 6, NULL),
  (7, 12, 7, NULL);
