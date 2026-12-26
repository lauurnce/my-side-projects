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
