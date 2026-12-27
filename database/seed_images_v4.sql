-- SAHAYATRI v4 Authentic Attraction Photos Update
USE sahayatri_db;

UPDATE destinations
SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/8/8c/Siddarabetta-tumkur-panorama.jpg',
    image_source = 'Wikimedia Commons (Siddarabetta-tumkur-panorama.jpg)'
WHERE slug = 'siddharabetta';

UPDATE destinations
SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/2/27/Kaidala_Temple.jpg',
    image_source = 'Wikimedia Commons (Kaidala Temple.jpg)'
WHERE slug = 'kaidala-chennakeshava';

UPDATE destinations
SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/c/cb/Markonahalli_dam.JPG',
    image_source = 'Wikimedia Commons (Markonahalli dam.JPG)'
WHERE slug = 'markonahalli-dam';

UPDATE destinations
SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/6/66/Siddaganga_Matha%2C_Tumkur%2C_Karnataka_%282010%29.jpg',
    image_source = 'Wikimedia Commons (Siddaganga Matha, Tumkur)'
WHERE slug = 'siddaganga-mutt';

UPDATE destinations
SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/1/1f/Gopura_of_Narasimhaswamy_temple_at_Seebi.JPG',
    image_source = 'Wikimedia Commons (Narasimhaswamy temple at Seebi)'
WHERE slug = 'seebi-narasimha-temple';

UPDATE destinations
SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Kote_Anjaney%2C_Tumkur.jpg',
    image_source = 'Wikimedia Commons (Kote Anjaney, Tumkur.jpg)'
WHERE slug = 'kote-anjaneya-temple';

UPDATE destinations
SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/b/ba/Gulur%2C_Tumkuru_District.jpg',
    image_source = 'Wikimedia Commons (Gulur, Tumkuru District.jpg)'
WHERE slug = 'gulur-ganesh-temple';
