USE Camera_rental;

-- Seed Equipment
INSERT INTO equipment (name, category, description, price, price_unit, image, available) VALUES
('Canon EOS R5', 'Camera', 'Professional mirrorless Camera with 45MP full-frame sensor', 3500.00, 'per day', 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80', TRUE),
('Sony A7 IV', 'Camera', 'Versatile full-frame Camera for photo and video', 3000.00, 'per day', 'https://images.unsplash.com/photo-1516724562728-afc824a36e84?w=800&q=80', TRUE),
('Nikon Z9', 'Camera', 'Flagship mirrorless Camera for professionals', 4500.00, 'per day', 'https://images.unsplash.com/photo-1564466019553-3b5553716638?w=800&q=80', TRUE),
('Canon RF 24-70mm f/2.8', 'Lens', 'Professional standard zoom lens', 1200.00, 'per day', 'https://images.unsplash.com/photo-1617005082133-548c4dd27f35?w=800&q=80', TRUE),
('Sony FE 70-200mm f/2.8', 'Lens', 'Professional telephoto zoom lens', 1500.00, 'per day', 'https://images.unsplash.com/photo-1620217036465-27878d227b40?w=800&q=80', TRUE),
('DJI Ronin RS3', 'Gimbal', 'Professional Camera stabilizer', 2000.00, 'per day', 'https://images.unsplash.com/photo-1588483977959-badc9893d432?w=800&q=80', TRUE),
('Godox AD600Pro', 'Lighting', 'Portable studio flash', 1000.00, 'per day', 'https://images.unsplash.com/photo-1527011046414-4781f1f94f8c?w=800&q=80', TRUE),
('Manfrotto MT055', 'Tripod', 'Professional aluminum tripod', 800.00, 'per day', 'https://images.unsplash.com/photo-1473181488821-2d23949a045a?w=800&q=80', TRUE);

-- Seed Equipment Specs
INSERT INTO equipment_specs (equipment_id, spec) VALUES
(1, '45MP Full-Frame'), (1, '8K Video'), (1, 'Dual Card Slots'),
(2, '33MP Full-Frame'), (2, '4K 60fps'), (2, 'In-Body Stabilization'),
(3, '45.7MP Stacked Sensor'), (3, '8K 30fps'), (3, 'No Blackout EVF'),
(4, 'f/2.8 Aperture'), (4, 'Weather Sealed'), (4, 'Image Stabilization'),
(5, 'f/2.8 Constant Aperture'), (5, 'Fast AF'), (5, 'Optical Stabilization'),
(6, '3-Axis Stabilization'), (6, '4.5kg Payload'), (6, 'Automated Modes'),
(7, '600Ws Power'), (7, 'TTL Support'), (7, 'High-Speed Sync'),
(8, 'Max Height 170cm'), (8, '9kg Load Capacity'), (8, 'Quick Release');

-- Seed Admin User (password is 'admin123')
-- Note: In real app, we should use hash. For seeding initially, we might use plain then hash it via script.
-- But since I'll implement bcrypt, I'll use a hashed version if possible, or just seed it via Python script.
-- For now, let's keep it simple for the SQL.
INSERT INTO users (name, email, password, role) VALUES
('Administrator', 'admin@gmail.com', 'admin123', 'admin');
