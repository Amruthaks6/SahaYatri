-- SAHAYATRI Tumakuru Expansion Seed
-- 1. Corrects Shettihalli Main Circle / SIT Back Gate / S.S. Puram coordinates & aliases
-- 2. Adds 16 genuine Tumakuru City & District tourist destinations
-- 3. Adds more real hotels, cafes, bakeries, juice centres & chat centres

USE sahayatri_db;

-- 1. Correct Shettihalli Main Circle location (near SIT Back Gate / S.S. Puram)
UPDATE bus_stops
SET
  name = 'Shettihalli Main Circle',
  area = 'Near SIT Back Gate / S.S. Puram',
  lat = 13.3204000,
  lng = 77.1205000,
  is_hub = TRUE,
  aliases = JSON_ARRAY('Shettihalli Main Circle', 'SIT Back Gate', 'S.S. Puram', 'SS Puram', 'Saraswathipuram', 'Shettihalli'),
  source = 'Tumakuru Local Geography / SIT Back Gate - S.S. Puram Corridor',
  verification_status = 'Verified',
  last_verified_date = '2026-12-26'
WHERE id = 15;

-- 2. Genuine Tumakuru Tourist Destinations (City & Outside City)
INSERT INTO destinations (
  city_id, name, slug, locality, district, scope, lat, lng, image_url,
  description, history, things_to_see, opening_hours, entry_fee, aliases,
  source_url, verification_status, last_verified_date, is_active
) VALUES
  (1, 'Mandaragiri Hills (Basadi Betta)', 'mandaragiri-hills', 'Pandithanahalli, NH-48', 'Tumakuru', 'Outside City',
   13.4069000, 77.1097000,
   'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
   'Scenic rocky hillock famous for its peacock-feather-shaped Jain Pinchi temple and tranquil hilltop basadis overlooking Maidala Lake.',
   'An important Digambara Jain pilgrimage site featuring ancient stone basadis on the hill summit and a modern 81-foot Pinchi-shaped shrine at the base.',
   JSON_ARRAY('81-ft Pinchi-shaped Jain Temple', 'Hilltop Jain Basadis', 'Maidala Lake Viewpoint', '450+ stone steps climb'),
   '6:00 AM - 6:00 PM', 'Free (nominal shoe/parking fee)',
   JSON_ARRAY('Mandaragiri', 'Basadi Betta', 'Pinchi Temple'),
   'https://trawell.in', 'Verified', '2026-12-26', TRUE),

  (1, 'Shivagange (Shivaganga Hills)', 'shivagange', 'Shivagange, Dobbaspet Road', 'Tumakuru / Bengaluru Rural Border', 'Outside City',
   13.1561000, 77.2428000,
   'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
   'A sacred 1,368-metre rocky peak shaped like a Shivalinga, popular for trekking, rock-cut cave temples, and panoramic views.',
   'Known as Dakshina Kashi, Shivagange has been a revered Shaivite pilgrimage and trekking hill with temples carved into natural granite formations.',
   JSON_ARRAY('Gavi Gangadhareshwara Cave Temple', 'Nandi Statue on Peak', 'Olakal Teertha', 'Patalagange'),
   '6:00 AM - 7:00 PM (Temples break 1:00 PM - 3:30 PM)', 'Free (nominal parking/seva charges)',
   JSON_ARRAY('Shivaganga Hills', 'Dakshina Kashi'),
   'https://traveltriangle.com', 'Verified', '2026-12-26', TRUE),

  (1, 'Devarayanadurga (DD Hills)', 'devarayanadurga', 'Devarayanadurga Reserve Forest', 'Tumakuru', 'Outside City',
   13.3753000, 77.1292000,
   'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
   'Lush forested hill station and temple complex at 1,204 m elevation, famous for sunrise viewpoints and Dravidian hill temples.',
   'Named after Mysore ruler Chikka Devaraja Wodeyar, the hill features historic fort walls and two major Narasimha temples.',
   JSON_ARRAY('Yoga Narasimha Swamy Temple', 'Bhoga Narasimha Temple', 'Garudagambha Viewpoint', 'Forest Drive'),
   'Daytime (Temples 9:00 AM - 1:00 PM, 2:00 PM - 5:00 PM)', 'Free (forest/parking charges may apply)',
   JSON_ARRAY('DD Hills', 'Yoga Narasimha Temple'),
   'https://bozapp.in', 'Verified', '2026-12-26', TRUE),

  (1, 'Namada Chilume', 'namada-chilume', 'Devarayanadurga Forest Base', 'Tumakuru', 'Outside City',
   13.3458000, 77.1542000,
   'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80',
   'Perennial natural rock spring surrounded by Devarayanadurga forest and a small deer park.',
   'According to local legend, Lord Rama created this spring by shooting an arrow into the rock to find water for applying tilak (nama).',
   JSON_ARRAY('Natural Rock Spring', 'Deer Park', 'Forest Picnic Trails'),
   '9:00 AM - 5:30 PM', 'INR 10 - 20 (Adults), INR 5 - 10 (Children)',
   JSON_ARRAY('Namada Chilume Deer Park', 'Rama Spring'),
   'https://tumakuru.me', 'Verified', '2026-12-26', TRUE),

  (1, 'Madhugiri Fort', 'madhugiri-fort', 'Madhugiri', 'Tumakuru', 'Outside City',
   13.6603000, 77.2278000,
   'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
   'Asia’s second-largest monolith hill fort, offering a thrilling steep granite trek with ancient gateways and granaries.',
   'Originally built by Raja Hera Gowda and later fortified by Hyder Ali, Madhugiri Fort rises to 3,930 feet with steep stone steps.',
   JSON_ARRAY('Monolith Granite Trek', 'Ancient Fort Gateways', 'Gopalakrishna Temple Ruins', 'Summit Views'),
   '6:00 AM - 5:00 PM / 6:00 PM (No night entry)', 'Free (registration at base)',
   JSON_ARRAY('Madhugiri Betta', 'Madhugiri Monolith'),
   'https://tumakuru.me', 'Verified', '2026-12-26', TRUE),

  (1, 'Channarayana Durga', 'channarayana-durga', 'Near Koratagere / Madhugiri', 'Tumakuru', 'Outside City',
   13.5897000, 77.2067000,
   'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1200&q=80',
   '17th-century hill fort offering a scenic, less-crowded trek through multi-tiered stone fortifications.',
   'Built by Channaraya Gowda and later contested by the Marathas and Mysore Kingdom, the fort sits at 3,734 feet.',
   JSON_ARRAY('Multi-tiered Stone Fort Walls', 'Old Temples & Water Tanks', 'Panoramic Valley Views'),
   'Daytime (hours not formally published)', 'Free',
   JSON_ARRAY('Channarayana Durga Fort'),
   'https://en.wikipedia.org', 'Verified', '2026-12-26', TRUE),

  (1, 'Siddharabetta (Siddara Betta)', 'siddharabetta', 'Koratagere Taluk', 'Tumakuru', 'Outside City',
   13.4542000, 77.3278000,
   'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80',
   'Known as the Hill of Saints, famous for natural granite caves, medicinal herbs, and the cave shrine of Siddeshwara Swamy.',
   'Revered for centuries as a meditation retreat for Siddhas (sages), featuring a cave temple and a perennial spring.',
   JSON_ARRAY('Siddeshwara Swamy Cave Temple', 'Granite Cave Passages', 'Medicinal Herb Trails'),
   '6:00 AM - 6:00 PM recommended', 'Free',
   JSON_ARRAY('Siddara Betta', 'Hill of Saints'),
   'https://myholidayhappiness.com', 'Verified', '2026-12-26', TRUE),

  (1, 'Amanikere', 'amanikere', 'Amanikere Lakefront, Tumakuru', 'Tumakuru', 'City',
   13.3542000, 77.1103000,
   'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
   'Tumakuru’s iconic urban lake and walking park, popular for morning walks, sunset views, and family relaxation.',
   'A historic irrigation tank in the heart of Tumakuru developed into a landscaped lakefront promenade.',
   JSON_ARRAY('Lakefront Walking Track', 'Glass House & Park Area', 'Sunset Views'),
   NULL, NULL,
   JSON_ARRAY('Amanikere Lake', 'Amanikere Park'),
   'https://wikimapia.org', 'Verified', '2026-12-26', TRUE),

  (1, 'Siddaganga Mutt', 'siddaganga-mutt', 'Kyathsandra, Tumakuru', 'Tumakuru', 'City',
   13.3145000, 77.1455000,
   'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80',
   'One of Karnataka’s most revered spiritual, educational, and humanitarian centres, nestled at the base of Siddaganga Betta.',
   'Founded in the 14th century and renowned for the lifelong service of Dr. Shivakumara Swamiji in education and annadasoha.',
   JSON_ARRAY('Gaddige & Temple Complex', 'Siddaganga Betta Steps', 'Annadasoha Dining Hall'),
   NULL, 'Free',
   JSON_ARRAY('Siddaganga Matha', 'Siddaganga Betta'),
   'https://siddagangamutt.org', 'Verified', '2026-12-26', TRUE),

  (1, 'Kaidala Chennakeshava Temple', 'kaidala-chennakeshava', 'Kaidala, near Gulur', 'Tumakuru', 'City',
   13.3085000, 77.0620000,
   'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80',
   '12th-century Hoysala-style temple associated with legendary sculptor Amarashilpi Jakanachari.',
   'Built in 1151 CE, local tradition links this temple to Jakanachari regaining his hand after carving the Chennakeshava idol.',
   JSON_ARRAY('Hoysala Stone Carvings', 'Chennakeshava Garbhagriha', 'Historic Mandapa'),
   NULL, NULL,
   JSON_ARRAY('Kaidala Temple', 'Jakanachari Temple'),
   'https://hireacamp.com', 'Verified', '2026-12-26', TRUE),

  (1, 'Gulur Ganesh Temple', 'gulur-ganesh-temple', 'Gulur, Tumakuru', 'Tumakuru', 'City',
   13.2914000, 77.0924000,
   'https://images.unsplash.com/photo-1567591370504-80142b28f1c1?auto=format&fit=crop&w=1200&q=80',
   'Famous historic Ganesha temple known for its centuries-old tradition of sculpting a massive clay Ganesha idol.',
   'Renowned across Karnataka for its annual clay Ganesha idol crafted over months using traditional natural materials.',
   JSON_ARRAY('Traditional Clay Ganesha Shrine', 'Village Temple Courtyard'),
   NULL, NULL,
   JSON_ARRAY('Gulur Ganesha'),
   'https://maptons.com', 'Verified', '2026-12-26', TRUE),

  (1, 'Seebi Narasimha Swamy Temple', 'seebi-narasimha-temple', 'Seebi, NH-48', 'Tumakuru', 'Outside City',
   13.5306000, 77.0014000,
   'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80',
   '18th-century temple celebrated for its rare Vijayanagara-Mysore style ceiling and wall mural paintings.',
   'Built by local chieftains Nallappa and Lakshminarasappa during the 18th century, preserving vivid mythological murals.',
   JSON_ARRAY('Historic Ceiling Murals', 'Narasimha Swamy Sanctum', 'Stone Prakara'),
   NULL, NULL,
   JSON_ARRAY('Sibi Narasimha Temple'),
   'https://en.wikipedia.org', 'Verified', '2026-12-26', TRUE),

  (1, 'Markonahalli Dam', 'markonahalli-dam', 'Kunigal Taluk', 'Tumakuru', 'Outside City',
   12.9354000, 76.8819000,
   'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
   'Scenic masonry dam across the Shimsha River, featuring rare siphon spillways and tranquil backwaters.',
   'Constructed in 1939 under the guidance of Sir M. Visvesvaraya during the reign of Krishna Raja Wadiyar IV.',
   JSON_ARRAY('Siphon Spillways', 'Shimsha Reservoir Views', 'Dam Embankment Walk'),
   NULL, NULL,
   JSON_ARRAY('Markonahalli Reservoir'),
   'https://wikimapia.org', 'Verified', '2026-12-26', TRUE),

  (1, 'Jayamangali Blackbuck Reserve', 'jayamangali-blackbuck-reserve', 'Talekere, Madhugiri Taluk', 'Tumakuru', 'Outside City',
   13.7389000, 77.3222000,
   'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80',
   'Protected grassland sanctuary near Maidenahalli, home to one of Karnataka’s largest populations of Indian Blackbucks.',
   'Declared a conservation reserve in 2007 to protect the open-plains grassland habitat along the Jayamangali river basin.',
   JSON_ARRAY('Wild Blackbuck Herds', 'Grassland Birdwatching', 'Watchtower'),
   NULL, NULL,
   JSON_ARRAY('Maidenahalli Blackbuck Reserve'),
   'https://en.wikipedia.org', 'Verified', '2026-12-26', TRUE),

  (1, 'Kote Anjaneya Temple', 'kote-anjaneya-temple', 'Kote, Tumakuru City', 'Tumakuru', 'City',
   13.3480000, 77.1022000,
   'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=80',
   'Prominent Tumakuru city temple famed for its towering 75-foot Hanuman statue visible from across town.',
   'Located in the historic Kote (Fort) area of Tumakuru, serving as a major spiritual landmark for city visitors.',
   JSON_ARRAY('75-ft Hanuman Statue', 'Main Prayer Hall'),
   NULL, NULL,
   JSON_ARRAY('Kote Hanuman Temple', '75ft Anjaneya'),
   'https://en.wikipedia.org', 'Verified', '2026-12-26', TRUE)
ON DUPLICATE KEY UPDATE
  locality = VALUES(locality),
  scope = VALUES(scope),
  lat = VALUES(lat),
  lng = VALUES(lng),
  description = VALUES(description),
  history = VALUES(history),
  things_to_see = VALUES(things_to_see),
  opening_hours = VALUES(opening_hours),
  entry_fee = VALUES(entry_fee),
  aliases = VALUES(aliases),
  verification_status = VALUES(verification_status);

-- 3. Expand Real Accommodations (S.S. Puram / SIT Area / City Centre)
INSERT INTO accommodations (
  city_id, name, type, budget_tier, price_per_night_estimate, price_label,
  address, lat, lng, contact_number, room_types, amenities, image_url,
  source_url, verification_status, last_verified_date, is_active, is_sample
) VALUES
  (1, 'Hotel S L N Comforts', 'hotel', 'midrange', NULL, 'Contact property for price',
   'Near S.I.T. College, B.H. Road, Tumakuru 572103', 13.3261000, 77.1246000, NULL,
   JSON_ARRAY('AC Room', 'Double Room'),
   JSON_ARRAY('Wi-Fi', '24h Front Desk', 'Near SIT College'),
   'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
   'https://trip.com', 'Needs Verification', '2026-12-26', TRUE, FALSE),

  (1, 'Vilasi Comforts', 'hotel', 'midrange', NULL, 'Contact property for price',
   'S.S. Puram Main Road, Tumakuru 572102', 13.3258000, 77.1152000, NULL,
   JSON_ARRAY('Double Room', 'Deluxe Room', 'AC Room'),
   JSON_ARRAY('In-house Restaurant', 'S.S. Puram Commercial Hub'),
   'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80',
   'https://goibibo.com', 'Needs Verification', '2026-12-26', TRUE, FALSE),

  (1, 'FabHotel Shrinidhi Comfort', 'hotel', 'budget', NULL, 'Contact property for price',
   'Ward No. 18, S.S. Puram / Ashok Nagar, Tumakuru 572102', 13.3272000, 77.1182000, NULL,
   JSON_ARRAY('Double Room', 'AC Room'),
   JSON_ARRAY('Budget Corporate Stay', 'Near S.S. Puram'),
   'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80',
   'https://makemytrip.com', 'Needs Verification', '2026-12-26', TRUE, FALSE);

-- 4. Expand Real Cafes, Bakeries, Juice Centres & Chat Centres (SIT Back Gate / S.S. Puram / SIT Main Road)
INSERT INTO food_businesses (
  city_id, name, primary_category, categories, address, lat, lng,
  contact_number, opening_hours, menu_info, source_url, verification_status, last_verified_date, is_active
) VALUES
  (1, 'Daily Bread', 'Cafe & Bakery', JSON_ARRAY('Cafe & Bakery', 'Snacks'),
   '12th Cross, S.I.T. Back Gate, Gangothri Nagar, Tumakuru 572101', 13.3212000, 77.1201000,
   '0816-4021458', '9:00 AM - 9:00 PM (Mon - Sat)', 'Fresh bakery items, cakes, pastries & puffs',
   'https://tumakuruonline.in', 'Verified', '2026-12-26', TRUE),

  (1, 'Tea Bench Cafe', 'Cafe & Bakery', JSON_ARRAY('Cafe & Bakery', 'Snacks'),
   'Gangotri Road, Near S.I.T. Back Gate, Tumakuru 572103', 13.3215000, 77.1208000,
   NULL, NULL, 'Tea, coffee & quick student snacks',
   'https://justdial.com', 'Needs Verification', '2026-12-26', TRUE),

  (1, 'Hideout Cafe', 'Cafe & Bakery', JSON_ARRAY('Cafe & Bakery', 'Snacks'),
   'Siddalingaiahna Palya, Sri Krishna Nagar, Tumakuru 572103', 13.3248000, 77.1232000,
   NULL, NULL, 'Beverages, shakes & fast food',
   'https://justdial.com', 'Needs Verification', '2026-12-26', TRUE),

  (1, 'Stop And Jerry', 'Snacks', JSON_ARRAY('Snacks', 'Chats'),
   'Sri Krishna Nagar, Siddalingaiahna Palya, Tumakuru 572103', 13.3252000, 77.1236000,
   NULL, NULL, 'Quick bites & student snacks',
   'https://justdial.com', 'Needs Verification', '2026-12-26', TRUE),

  (1, 'Friends Juice Centre & Ice Cream Magic', 'Juice & Ice Cream', JSON_ARRAY('Juice & Ice Cream', 'Snacks'),
   'S.I.T. Main Road, Tumakuru 572103', 13.3266000, 77.1244000,
   NULL, NULL, 'Fresh fruit juices, milkshakes & ice cream',
   'https://justdial.com', 'Needs Verification', '2026-12-26', TRUE),

  (1, 'S.S.B. Soda Center', 'Juice & Ice Cream', JSON_ARRAY('Juice & Ice Cream', 'Snacks'),
   'Sri Krishna Nagar, Siddalingaiahna Palya, Tumakuru 572103', 13.3255000, 77.1239000,
   NULL, NULL, 'Sodas, lassi & milkshakes',
   'https://justdial.com', 'Needs Verification', '2026-12-26', TRUE),

  (1, 'SS Biriyani Zone & Fast Food', 'Non-Vegetarian', JSON_ARRAY('Non-Vegetarian', 'Both Veg and Non-Veg'),
   '1st Floor, S.I.T. Back Gate Area, Tumakuru 572103', 13.3218000, 77.1211000,
   NULL, NULL, 'Biryani & fast food',
   'https://justdial.com', 'Needs Verification', '2026-12-26', TRUE)
ON DUPLICATE KEY UPDATE
  address = VALUES(address),
  lat = VALUES(lat),
  lng = VALUES(lng),
  primary_category = VALUES(primary_category),
  categories = VALUES(categories),
  contact_number = VALUES(contact_number),
  opening_hours = VALUES(opening_hours),
  verification_status = VALUES(verification_status);
