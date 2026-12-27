-- SAHAYATRI v5: Update 5 user-uploaded local attraction photos
USE sahayatri_db;

UPDATE destinations
SET image_url = '/assets/attractions/vasavi-temple.jpg',
    image_source = 'Local verified photograph'
WHERE slug = 'vasavi-temple';

UPDATE destinations
SET image_url = '/assets/attractions/amanikere.jpg',
    image_source = 'Local verified photograph'
WHERE slug = 'amanikere';

UPDATE destinations
SET image_url = '/assets/attractions/sai-baba-temple.jpg',
    image_source = 'Local verified photograph'
WHERE slug = 'shirdi-sai-baba-temple';

UPDATE destinations
SET image_url = '/assets/attractions/shiva-temple.jpg',
    image_source = 'Local verified photograph'
WHERE slug = 'someshwara-shiva-temple';

UPDATE destinations
SET image_url = '/assets/attractions/raghavendra-swamy-math.jpg',
    image_source = 'Local verified photograph'
WHERE slug = 'raghavendra-mata';
