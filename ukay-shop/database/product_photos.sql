USE ukay_shop_db;

UPDATE Products SET ProductName = 'Camel Suede Jacket', Brand = NULL WHERE ProductID = 1;
UPDATE Products SET ProductName = 'Brown Knit Polo' WHERE ProductID = 2;
UPDATE Products SET ProductName = 'Cream Sheer Blouse' WHERE ProductID = 3;
UPDATE Products SET ProductName = 'Cream Smocked Knit Top' WHERE ProductID = 4;
UPDATE Products SET ProductName = 'Wide-Leg Cream Trousers' WHERE ProductID = 5;
UPDATE Products SET ProductName = 'Grey Wool Mini Skirt' WHERE ProductID = 6;
UPDATE Products SET ProductName = 'Floral Print Dress' WHERE ProductID = 7;
UPDATE Products SET ProductName = 'Tie-Dye Mini Dress' WHERE ProductID = 8;
UPDATE Products SET ProductName = 'Black Leather Knee Boots', Brand = NULL WHERE ProductID = 9;
UPDATE Products SET ProductName = 'Brown Suede Ankle Boots' WHERE ProductID = 10;
UPDATE Products SET ProductName = 'Plaid Bomber Jacket' WHERE ProductID = 11;
UPDATE Products SET ProductName = 'Brown Suede Shoulder Bag' WHERE ProductID = 12;
UPDATE Products SET ProductName = 'Brown Canvas Tote Bag' WHERE ProductID = 13;
UPDATE Products SET ProductName = 'Black Leather Coat', Brand = NULL WHERE ProductID = 14;
UPDATE Products SET ProductName = 'Grey Boucle Cardigan' WHERE ProductID = 15;
UPDATE Products SET ProductName = 'Leopard Print Mini Skirt', Brand = NULL WHERE ProductID = 16;

INSERT IGNORE INTO Products (ProductID, CategoryID, ProductName, Brand, ItemSize, ItemCondition, Price, StockQuantity, ImageURL) VALUES
(23, 7, 'Plaid Wool Scarf', NULL, 'One Size', 'Like New', 180.00, 1, 'images/p23.jpg'),
(24, 7, 'Gold Knot Earrings', NULL, 'One Size', 'Good', 90.00, 2, 'images/p24.jpg'),
(25, 7, 'Brown Leather Belt', NULL, 'M', 'Good', 120.00, 1, 'images/p25.jpg'),
(26, 7, 'Tortoise Oval Sunglasses', NULL, 'One Size', 'Like New', 150.00, 1, 'images/p26.jpg'),
(27, 7, 'Leopard Print Belt', NULL, 'S', 'Good', 100.00, 1, 'images/p27.jpg'),
(28, 7, 'Brown Strap Tank Watch', NULL, 'One Size', 'Good', 380.00, 1, 'images/p28.jpg'),
(29, 7, 'Tortoise Claw Clip', NULL, 'One Size', 'Like New', 60.00, 3, 'images/p29.jpg'),
(30, 7, 'Cream Claw Clip', NULL, 'One Size', 'Good', 50.00, 2, 'images/p30.jpg');

INSERT IGNORE INTO Products (ProductID, CategoryID, ProductName, Brand, ItemSize, ItemCondition, Price, StockQuantity, ImageURL) VALUES
(31, 5, 'Black Patent Buckle Flats', NULL, '7', 'Good', 280.00, 1, 'images/p31.jpg'),
(32, 5, 'Black Patent Ballet Flats', NULL, '8', 'Like New', 320.00, 1, 'images/p32.jpg'),
(33, 5, 'Burgundy Square-Toe Flats', NULL, '7', 'Good', 260.00, 1, 'images/p33.jpg'),
(34, 5, 'Burgundy Buckle Loafers', NULL, '8', 'Fair', 220.00, 1, 'images/p34.jpg'),
(35, 5, 'Black and White Buckle Flats', NULL, '6', 'Good', 240.00, 1, 'images/p35.jpg'),
(36, 5, 'Brown Suede Ballet Flats', NULL, '7', 'Good', 250.00, 2, 'images/p36.jpg'),
(37, 5, 'Burgundy Patent Mary Janes', NULL, '8', 'Like New', 340.00, 1, 'images/p37.jpg'),
(38, 5, 'Blush Leather Ballet Flats', NULL, '6', 'Good', 260.00, 1, 'images/p38.jpg'),
(39, 5, 'Silver Ballet Flats', NULL, '7', 'Fair', 200.00, 1, 'images/p39.jpg'),
(40, 5, 'Polka Dot Bow Flats', NULL, '8', 'Good', 230.00, 1, 'images/p40.jpg'),
(41, 5, 'Navy Leather Ballet Flats', NULL, '9', 'Like New', 360.00, 1, 'images/p41.jpg'),
(42, 5, 'Navy Suede Ballet Flats', NULL, '7', 'Good', 270.00, 2, 'images/p42.jpg');

INSERT IGNORE INTO Products (ProductID, CategoryID, ProductName, Brand, ItemSize, ItemCondition, Price, StockQuantity, ImageURL) VALUES
(43, 1, 'Plaid Short-Sleeve Shirt', NULL, 'L', 'Good', 160.00, 1, 'images/p43.jpg'),
(44, 2, 'Washed Wide-Leg Jeans', NULL, '30', 'Good', 300.00, 2, 'images/p44.jpg'),
(45, 6, 'Sage Nylon Crossbody Bag', NULL, 'One Size', 'Like New', 220.00, 1, 'images/p45.jpg'),
(46, 5, 'Cream Court Sneakers', NULL, '9', 'Good', 450.00, 1, 'images/p46.jpg'),
(47, 1, 'Green Camp Collar Shirt', NULL, 'M', 'Like New', 190.00, 1, 'images/p47.jpg'),
(48, 7, 'Olive Digital Watch', NULL, 'One Size', 'Good', 280.00, 1, 'images/p48.jpg'),
(49, 7, 'Black Belt with Chrome Buckle', NULL, 'M', 'Good', 140.00, 1, 'images/p49.jpg'),
(50, 6, 'Olive Canvas Messenger Bag', NULL, 'One Size', 'Good', 240.00, 1, 'images/p50.jpg'),
(51, 5, 'Black Platform Oxfords', NULL, '8', 'Good', 520.00, 1, 'images/p51.jpg');

INSERT IGNORE INTO Products (ProductID, CategoryID, ProductName, Brand, ItemSize, ItemCondition, Price, StockQuantity, ImageURL) VALUES
(52, 1, 'Cream Bowling Shirt', NULL, 'M', 'Fair', 180.00, 1, 'images/p52.jpg'),
(53, 4, 'Navy Zip Work Jacket', NULL, 'L', 'Good', 520.00, 1, 'images/p53.jpg'),
(54, 2, 'Light Wash Flare Jeans', NULL, '29', 'Good', 320.00, 1, 'images/p54.jpg'),
(55, 7, 'Silver Link Bracelet', NULL, 'One Size', 'Good', 110.00, 1, 'images/p55.jpg'),
(56, 1, 'Green Fair Isle Sweater', NULL, 'L', 'Good', 260.00, 1, 'images/p56.jpg'),
(57, 2, 'Panelled Straight Jeans', NULL, '30', 'Fair', 240.00, 1, 'images/p57.jpg'),
(58, 4, 'Olive Corduroy Jacket', NULL, 'M', 'Good', 480.00, 1, 'images/p58.jpg'),
(59, 6, 'Charcoal Canvas Sling Bag', NULL, 'One Size', 'Fair', 170.00, 1, 'images/p59.jpg'),
(60, 5, 'Black High-Top Sneakers', NULL, '8', 'Fair', 280.00, 1, 'images/p60.jpg'),
(61, 1, 'White Graphic Tee', NULL, 'L', 'Like New', 150.00, 2, 'images/p61.jpg'),
(62, 2, 'White Wide-Leg Jeans', NULL, '31', 'Good', 340.00, 1, 'images/p62.jpg'),
(63, 7, 'Grey Knit Beanie', NULL, 'One Size', 'Like New', 130.00, 1, 'images/p63.jpg'),
(64, 7, 'Black Square Eyeglasses', NULL, 'One Size', 'Good', 160.00, 1, 'images/p64.jpg'),
(65, 7, 'Brown Leather Belt with Silver Buckle', NULL, 'L', 'Good', 150.00, 1, 'images/p65.jpg'),
(66, 5, 'Brown Suede Trainers', NULL, '9', 'Good', 480.00, 1, 'images/p66.jpg'),
(67, 7, 'Bronze Steel Watch', NULL, 'One Size', 'Good', 420.00, 1, 'images/p67.jpg'),
(68, 1, 'Cream Anime Print Shirt', NULL, 'M', 'Like New', 220.00, 1, 'images/p68.jpg'),
(69, 5, 'Tan Low-Top Sneakers', NULL, '8', 'Good', 550.00, 1, 'images/p69.jpg'),
(70, 7, 'Slim Metal Sunglasses', NULL, 'One Size', 'Good', 140.00, 1, 'images/p70.jpg'),
(71, 2, 'Barrel-Leg Jeans', NULL, '32', 'Good', 330.00, 2, 'images/p71.jpg'),
(72, 4, 'Brown Suede Bomber Jacket', NULL, 'L', 'Good', 650.00, 1, 'images/p72.jpg'),
(73, 7, 'Blue Rimless Sunglasses', NULL, 'One Size', 'Like New', 130.00, 1, 'images/p73.jpg'),
(74, 7, 'Chunky Silver Chain', NULL, 'One Size', 'Good', 160.00, 1, 'images/p74.jpg'),
(75, 2, 'Dark Wash Wide-Leg Jeans', NULL, '32', 'Like New', 350.00, 1, 'images/p75.jpg'),
(76, 5, 'White Stripe Sneakers', NULL, '9', 'Good', 380.00, 1, 'images/p76.jpg');
