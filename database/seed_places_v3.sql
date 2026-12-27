-- SAHAYATRI v3 Seed: Additional Food Places, Temples & Shopping/Entertainment
USE sahayatri_db;

-- 1. Additional Real Food & Restaurant Establishments
INSERT INTO food_businesses (
  city_id, name, primary_category, categories, address, lat, lng,
  contact_number, opening_hours, menu_info, source_url, verification_status, last_verified_date, is_active
) VALUES
  (1, 'RR Juice Center', 'Juice & Ice Cream', JSON_ARRAY('Juice & Ice Cream', 'Snacks'),
   'Sri Lakshmi Ranganatha Complex, P.G. Layout, near SSIT Main Gate, Maralur Dinne, Tumakuru 572105', 13.3201000, 77.0933000,
   NULL, NULL, 'Fresh juices & quick snacks near SSIT Main Gate',
   'https://magicpin.in', 'Verified', '2026-12-26', TRUE),

  (1, 'Basaveshwara Khanavali', 'Vegetarian', JSON_ARRAY('Vegetarian'),
   'Sri Lakshmi Ranganatha Complex, 149/167, P.G. Layout, near SSIT Main Gate, Sadashivanagar, Tumakuru 572105', 13.3203000, 77.0935000,
   NULL, NULL, 'North Karnataka style vegetarian meals near SSIT Main Gate',
   'https://magicpin.in', 'Verified', '2026-12-26', TRUE),

  (1, 'Tumkur Chat Street', 'Chats', JSON_ARRAY('Chats', 'Snacks'),
   'Vidyanagar, near S.S. Circle / SIT Back Gate, Tumakuru 572103', 13.3221000, 77.1210000,
   NULL, NULL, 'Street-style chats & evening snacks',
   'https://justdial.com', 'Verified', '2026-12-26', TRUE),

  (1, 'Hashtag Cafe', 'Cafe & Bakery', JSON_ARRAY('Cafe & Bakery', 'Snacks'),
   '3rd Cross, Opposite University, S.S. Circle, Ashok Nagar, Tumakuru 572102', 13.3316000, 77.1184000,
   NULL, NULL, 'Cafe beverages & quick bites',
   'https://magicpin.in', 'Verified', '2026-12-26', TRUE),

  (1, 'Cafe Fourpier', 'Cafe & Bakery', JSON_ARRAY('Cafe & Bakery', 'Snacks'),
   '32nd Cross Road, SIT Main Road, Ashok Nagar, Tumakuru 572103', 13.3278000, 77.1238000,
   NULL, NULL, 'Cafe snacks & beverages',
   'https://localsaathi.in', 'Verified', '2026-12-26', TRUE),

  (1, 'The Vibe Cafe', 'Cafe & Bakery', JSON_ARRAY('Cafe & Bakery', 'Snacks'),
   '1867/27, SIT Extension, near SIT Back Gate, Sri Krishna Nagar, Tumakuru 572103', 13.3245000, 77.1229000,
   NULL, NULL, 'Student hangout cafe near SIT Back Gate',
   'https://magicpin.in', 'Verified', '2026-12-26', TRUE),

  (1, 'The Desi Cafe', 'Cafe & Bakery', JSON_ARRAY('Cafe & Bakery', 'Snacks'),
   'SIT Extension / Tumakuru City, Karnataka', 13.3260000, 77.1230000,
   NULL, NULL, 'Cafe & snacks (exact street address needs verification)',
   NULL, 'Needs Verification', '2026-12-26', TRUE),

  (1, 'Nammura Aahaar', 'Vegetarian', JSON_ARRAY('Vegetarian', 'Cafe & Bakery', 'Snacks'),
   'Aahaar Complex, SS Puram Main Road, Coffee Board Colony, S.S. Puram, Tumakuru 572102', 13.3292000, 77.1128000,
   NULL, NULL, 'Bakery & South Indian vegetarian tiffins',
   'https://magicpin.in', 'Verified', '2026-12-26', TRUE),

  (1, 'Sunitha Hotel', 'Vegetarian', JSON_ARRAY('Vegetarian'),
   'SS Puram Main Road, S.S. Puram, Tumakuru 572102', 13.3304000, 77.1112000,
   NULL, NULL, 'Traditional vegetarian meals & tiffins',
   'https://magicpin.in', 'Verified', '2026-12-26', TRUE),

  (1, 'Vilasi Delight', 'Vegetarian', JSON_ARRAY('Vegetarian'),
   'MG Road, Behind Krishna Theatre, Ward No. 18, Tumakuru 572101', 13.3395000, 77.1121000,
   NULL, NULL, 'Vegetarian dining near MG Road',
   'https://vilasidelight.com', 'Verified', '2026-12-26', TRUE),

  (1, 'Pruthvi Hotel', 'Both Veg and Non-Veg', JSON_ARRAY('Both Veg and Non-Veg', 'Vegetarian'),
   'Railway Station Road, near Tumakuru Railway Station, Tumakuru 572102', 13.3441000, 77.1045000,
   NULL, NULL, 'Dining & lodging near Railway Station',
   'https://justdial.com', 'Verified', '2026-12-26', TRUE),

  (1, 'The Hut', 'Both Veg and Non-Veg', JSON_ARRAY('Both Veg and Non-Veg', 'Cafe & Bakery'),
   '2nd Floor, Silver Landmark, 2nd Cross, M.G. Road, Tumakuru 572101', 13.3385000, 77.1130000,
   NULL, NULL, 'Multi-cuisine restaurant on MG Road',
   'https://thehutrestaurant.in', 'Verified', '2026-12-26', TRUE),

  (1, 'Udupi Grand (New Udupi Grand)', 'Vegetarian', JSON_ARRAY('Vegetarian', 'Snacks'),
   'Sri Basaveshwara Road, Tumakuru, Karnataka', 13.3398000, 77.1105000,
   NULL, NULL, 'South Indian vegetarian restaurant',
   'https://magicpin.in', 'Needs Verification', '2026-12-26', TRUE),

  (1, 'Urban Resort', 'Both Veg and Non-Veg', JSON_ARRAY('Both Veg and Non-Veg'),
   'Next to Sriraj Theater, Sree Nagar Extension, Kyathsandra, Tumakuru 572104', 13.3118000, 77.1471000,
   NULL, NULL, 'Highway family restaurant & resort',
   'https://urbanresorts.in', 'Verified', '2026-12-26', TRUE)
ON DUPLICATE KEY UPDATE
  address = VALUES(address),
  lat = VALUES(lat),
  lng = VALUES(lng),
  primary_category = VALUES(primary_category),
  categories = VALUES(categories),
  verification_status = VALUES(verification_status);

-- 2. Additional Temples & Religious Places (image_url = NULL -> branded placeholder)
INSERT INTO destinations (
  city_id, name, slug, locality, district, scope, lat, lng, image_url, image_source,
  description, history, things_to_see, opening_hours, entry_fee, aliases,
  source_url, verification_status, last_verified_date, is_active
) VALUES
  (1, 'Sri Shirdi Sai Baba Temple', 'shirdi-sai-baba-temple', 'Opposite TUDA Office, Belagumba Road', 'Tumakuru', 'City',
   13.3472000, 77.1165000, NULL, NULL,
   'Peaceful Shirdi Sai Baba temple near TUDA Office on Belagumba Road in Tumakuru.',
   'Local devotional centre dedicated to Shirdi Sai Baba.',
   JSON_ARRAY('Sai Baba Sanctum', 'Prayer Hall'),
   NULL, 'Free',
   JSON_ARRAY('Baba Temple', 'Sai Baba Temple', 'Shirdi Sai Baba Mandir'),
   'https://saiamrithadhara.com', 'Verified', '2026-12-26', TRUE),

  (1, 'Shree Vasavi Kanyaka Parameswari Temple', 'vasavi-temple', 'S.S. Puram 1st Cross Road, Coffee Board Colony', 'Tumakuru', 'City',
   13.3301000, 77.1120000, NULL, NULL,
   'Prominent city temple in S.S. Puram dedicated to Goddess Vasavi Kanyaka Parameswari.',
   'Community spiritual landmark in Coffee Board Colony, S.S. Puram.',
   JSON_ARRAY('Vasavi Amman Shrine', 'Mandapa'),
   NULL, 'Free',
   JSON_ARRAY('Vasavi Temple', 'Vasavi Kanyaka Parameswari Temple'),
   'https://justdial.com', 'Verified', '2026-12-26', TRUE),

  (1, 'Sri Raghavendra Swamy Mutt (Chikka Mutt)', 'raghavendra-mata', 'Achar Street, Garden Road, Chickpet', 'Tumakuru', 'City',
   13.3412000, 77.1072000, NULL, NULL,
   'Revered Raghavendra Swamy Brindavana Mutt in Chickpet, Tumakuru.',
   'Devotional centre for followers of Sri Raghavendra Swamy.',
   JSON_ARRAY('Brindavana Shrine', 'Daily Pooja Hall'),
   NULL, 'Free',
   JSON_ARRAY('Raghavendra Mata', 'Raghavendra Mutt', 'Chikka Mutt'),
   'https://trip.com', 'Verified', '2026-12-26', TRUE),

  (1, 'Sri Someshwara Temple (Shiva Temple)', 'someshwara-shiva-temple', 'Someshwarapuram, Tumakuru', 'Tumakuru', 'City',
   13.3358000, 77.1082000, NULL, NULL,
   'Historic local Shiva temple located in the Someshwarapuram neighbourhood of Tumakuru.',
   NULL,
   JSON_ARRAY('Shiva Linga Sanctum'),
   NULL, 'Free',
   JSON_ARRAY('Shiva Temple', 'Someshwara Temple', 'Someshwarapuram Temple'),
   NULL, 'Needs Verification', '2026-12-26', TRUE)
ON DUPLICATE KEY UPDATE
  locality = VALUES(locality),
  lat = VALUES(lat),
  lng = VALUES(lng),
  aliases = VALUES(aliases),
  verification_status = VALUES(verification_status);

-- 3. Shopping & Entertainment Establishments
INSERT INTO shopping_entertainment (
  city_id, name, category, address, lat, lng, contact_number, opening_hours,
  highlights, source_url, verification_status, last_verified_date, is_active
) VALUES
  (1, 'S Mall', 'Shopping Mall', 'Sira Road (Sira Gate), near Maruthi Suzuki Showroom, TUDA Layout, Tumakuru',
   13.3578000, 77.1028000, NULL, NULL, 'Premier mall with PVR INOX multiplex, retail brands & food court',
   'https://s-malltumkur.in', 'Verified', '2026-12-26', TRUE),

  (1, 'PVR INOX (S Mall)', 'Movie Theatre', '2nd Floor, S Mall, Sira Road, TUDA Layout, Tumakuru',
   13.3578000, 77.1028000, NULL, NULL, 'Multiplex cinema with Laser/3D & Dolby Atmos (check BookMyShow for live timings)',
   'https://inoxmovies.com', 'Verified', '2026-12-26', TRUE),

  (1, 'Max Fashion (S Mall)', 'Fashion & Retail', 'S Mall, Sira Road, TUDA Layout, Tumakuru',
   13.3578000, 77.1028000, NULL, NULL, 'Apparel & lifestyle store for men, women & kids',
   'https://s-malltumkur.in', 'Verified', '2026-12-26', TRUE),

  (1, 'Zudio', 'Fashion & Retail', 'Tumakuru City, Karnataka',
   13.3440000, 77.1090000, NULL, NULL, 'Pocket-friendly fashion & footwear retail',
   'https://joonsquare.com', 'Needs Verification', '2026-12-26', TRUE),

  (1, 'Vishal Mega Mart', 'Shopping Mall', 'Tumakuru City, Karnataka',
   13.3420000, 77.1060000, NULL, NULL, 'Hypermarket for groceries, apparel & home essentials',
   'https://joonsquare.com', 'Needs Verification', '2026-12-26', TRUE),

  (1, 'Kancheepuram Varamahalakshmi Silks', 'Textiles & Silks', 'Field Marshal General Cariappa Road, Tumakuru',
   13.3382000, 77.1108000, NULL, NULL, 'Traditional silk sarees & bridal ethnic wear',
   'https://justdial.com', 'Verified', '2026-12-26', TRUE),

  (1, 'Karan Textiles', 'Textiles & Silks', 'Tumakuru City Centre, Karnataka',
   13.3402000, 77.1080000, NULL, NULL, 'Regional family clothing & textile retailer',
   NULL, 'Needs Verification', '2026-12-26', TRUE),

  (1, 'Senthil Textiles', 'Textiles & Silks', 'Tumakuru City Centre, Karnataka',
   13.3405000, 77.1085000, NULL, NULL, 'Regional sarees, fabrics & garments store',
   NULL, 'Needs Verification', '2026-12-26', TRUE),

  (1, 'Unlimited Fashion', 'Fashion & Retail', 'Tumakuru City, Karnataka',
   13.3415000, 77.1095000, NULL, NULL, 'Family fashion store',
   NULL, 'Needs Verification', '2026-12-26', TRUE),

  (1, 'Maruthi Digital 4K Cinemas', 'Movie Theatre', 'B.H. Road, Tumakuru, Karnataka',
   13.3365000, 77.1155000, NULL, NULL, '4K digital cinema theatre on B.H. Road',
   'https://bookmyshow.com', 'Verified', '2026-12-26', TRUE),

  (1, 'Jai Bharat Theatre', 'Movie Theatre', 'Mandipet, Tumakuru, Karnataka',
   13.3418000, 77.1052000, NULL, NULL, 'Popular local cinema theatre in Mandipet',
   'https://justdial.com', 'Verified', '2026-12-26', TRUE),

  (1, 'Padma Cinemas', 'Movie Theatre', 'Tumakuru City, Karnataka',
   13.3409000, 77.1045000, NULL, NULL, 'Local cinema theatre',
   'https://justdial.com', 'Needs Verification', '2026-12-26', TRUE)
ON DUPLICATE KEY UPDATE
  address = VALUES(address),
  lat = VALUES(lat),
  lng = VALUES(lng),
  highlights = VALUES(highlights),
  verification_status = VALUES(verification_status);
