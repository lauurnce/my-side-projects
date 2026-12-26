-- Online Ukay-Ukay Shop Ordering System
-- COMP 018 - Database Administration, Final Project
-- Group 14: Panes, Reambillo, Sadim

CREATE DATABASE IF NOT EXISTS ukay_shop_db;
USE ukay_shop_db;

-- ------------------------------------------------------------
-- 1. TABLES
-- ------------------------------------------------------------

CREATE TABLE Users (
    UserID INT AUTO_INCREMENT PRIMARY KEY,
    FullName VARCHAR(100) NOT NULL,
    Email VARCHAR(100) NOT NULL UNIQUE,
    PasswordHash VARCHAR(255) NOT NULL,
    ContactNumber VARCHAR(15) NOT NULL,
    Address VARCHAR(255),
    UserRole VARCHAR(20) NOT NULL DEFAULT 'Customer'
        CHECK (UserRole IN ('Customer', 'Admin')),
    DateRegistered DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Categories (
    CategoryID INT AUTO_INCREMENT PRIMARY KEY,
    CategoryName VARCHAR(50) NOT NULL UNIQUE,
    Description VARCHAR(150)
);

CREATE TABLE Products (
    ProductID INT AUTO_INCREMENT PRIMARY KEY,
    CategoryID INT NOT NULL,
    ProductName VARCHAR(100) NOT NULL,
    Brand VARCHAR(50),
    ItemSize VARCHAR(10) NOT NULL,
    ItemCondition VARCHAR(20) NOT NULL
        CHECK (ItemCondition IN ('Like New', 'Good', 'Fair')),
    Price DECIMAL(10, 2) NOT NULL CHECK (Price > 0),
    StockQuantity INT NOT NULL DEFAULT 1 CHECK (StockQuantity >= 0),
    ImageURL VARCHAR(255),
    DateAdded DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (CategoryID) REFERENCES Categories(CategoryID)
);

CREATE TABLE Orders (
    OrderID INT AUTO_INCREMENT PRIMARY KEY,
    UserID INT NOT NULL,
    OrderDate DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ShippingAddress VARCHAR(255) NOT NULL,
    OrderStatus VARCHAR(20) NOT NULL DEFAULT 'Pending'
        CHECK (OrderStatus IN ('Pending', 'Confirmed', 'Shipped',
                               'Delivered', 'Cancelled')),
    FOREIGN KEY (UserID) REFERENCES Users(UserID)
);

CREATE TABLE Order_Items (
    OrderItemID INT AUTO_INCREMENT PRIMARY KEY,
    OrderID INT NOT NULL,
    ProductID INT NOT NULL,
    Quantity INT NOT NULL CHECK (Quantity > 0),
    UnitPrice DECIMAL(10, 2) NOT NULL CHECK (UnitPrice > 0),
    UNIQUE (OrderID, ProductID),
    FOREIGN KEY (OrderID) REFERENCES Orders(OrderID),
    FOREIGN KEY (ProductID) REFERENCES Products(ProductID)
);

CREATE TABLE Payments (
    PaymentID INT AUTO_INCREMENT PRIMARY KEY,
    OrderID INT NOT NULL UNIQUE,
    PaymentMethod VARCHAR(20) NOT NULL
        CHECK (PaymentMethod IN ('GCash', 'Cash on Delivery')),
    Amount DECIMAL(10, 2) NOT NULL CHECK (Amount > 0),
    PaymentStatus VARCHAR(20) NOT NULL DEFAULT 'Pending'
        CHECK (PaymentStatus IN ('Pending', 'Paid', 'Refunded')),
    ReferenceNumber VARCHAR(30) UNIQUE,
    PaymentDate DATETIME,
    FOREIGN KEY (OrderID) REFERENCES Orders(OrderID)
);

CREATE TABLE Order_Status_Log (
    LogID INT AUTO_INCREMENT PRIMARY KEY,
    OrderID INT NOT NULL,
    OldStatus VARCHAR(20),
    NewStatus VARCHAR(20),
    ChangeDate DATETIME,
    FOREIGN KEY (OrderID) REFERENCES Orders(OrderID)
);

-- ------------------------------------------------------------
-- 2. SAMPLE DATA
-- ------------------------------------------------------------

INSERT INTO Users (UserID, FullName, Email, PasswordHash, ContactNumber, Address, UserRole, DateRegistered) VALUES
(1, 'Liza Ramos', 'lramos@email.com', 'bb757603c1d4df37af8fd3ce26ad054bffa9200a89431bcbe286242249023178', '09170000001', NULL, 'Admin', '2026-11-03 09:00:00'),
(2, 'Noel Aquino', 'naquino@email.com', 'b2ee11d563aa5eebf3360e52519f728227494d4a054f4955176539f1de897f2e', '09170000002', NULL, 'Admin', '2026-11-03 09:10:00'),
(3, 'Andrea Santos', 'asantos@email.com', '8dd0c07dcb5fc9ab0d4a06c34d43416bc6c0fee3a64dfc99ca57e5564cf53805', '09170000003', '45 Mabini St., Sampaloc, Manila', 'Customer', '2026-11-18 14:22:00'),
(4, 'Paolo Mendoza', 'pmendoza@email.com', 'd93c5a2cc4141fd2ce58ea57537c181f2b7b70fc194715eaaf92300cd7177ead', '09170000004', '12 Rizal Ave., Caloocan City', 'Customer', '2026-11-21 19:05:00'),
(5, 'Jasmine Cruz', 'jcruz@email.com', '297902ac1a20a2bce7eb095d73a95fcbfa5c78470219ff5c58f3995c9fa36ef9', '09170000005', '88 Aurora Blvd., Cubao, Quezon City', 'Customer', '2026-11-25 10:40:00'),
(6, 'Rafael Garcia', 'rgarcia@email.com', '7a6f297c4f8f7115985ad713e6a8d70d1631811de92f51c9b4df89758621c288', '09170000006', '7 P. Burgos St., Makati City', 'Customer', '2026-11-28 16:15:00'),
(7, 'Bea Villanueva', 'bvillanueva@email.com', '50f3f78ab042a89008c0dfe3ae2e73b02cbdc4e5a185334b0316a009ca2f4511', '09170000007', '101 Shaw Blvd., Mandaluyong City', 'Customer', '2026-12-02 08:30:00'),
(8, 'Marco Dela Cruz', 'mdelacruz@email.com', 'e8e4d235175c8db47418e4877424b38c7955ff8e28cc4d05ea6b940fc706fe01', '09170000008', '56 Ortigas Ave., Pasig City', 'Customer', '2026-12-09 21:12:00');

INSERT INTO Categories (CategoryID, CategoryName, Description) VALUES
(1, 'Tops', 'Shirts, blouses, polos, and cardigans'),
(2, 'Bottoms', 'Jeans, trousers, shorts, and skirts'),
(3, 'Dresses', 'Casual and formal dresses'),
(4, 'Outerwear', 'Jackets, coats, and windbreakers'),
(5, 'Shoes', 'Sneakers, loafers, and sandals'),
(6, 'Bags', 'Shoulder bags, tote bags, and backpacks'),
(7, 'Accessories', 'Belts, caps, and scarves');

INSERT INTO Products (ProductID, CategoryID, ProductName, Brand, ItemSize, ItemCondition, Price, StockQuantity, ImageURL, DateAdded) VALUES
(1, 4, 'Vintage Denim Jacket', 'Lee', 'M', 'Good', 450.00, 0, 'images/p01.jpg', '2026-11-20 10:00:00'),
(2, 1, 'Oversized Graphic Tee', NULL, 'L', 'Good', 120.00, 2, 'images/p02.jpg', '2026-11-20 10:05:00'),
(3, 1, 'Striped Polo Shirt', 'Uniqlo', 'M', 'Like New', 180.00, 0, 'images/p03.jpg', '2026-11-20 10:10:00'),
(4, 1, 'Floral Button-Down Blouse', NULL, 'S', 'Good', 150.00, 1, 'images/p04.jpg', '2026-11-22 15:30:00'),
(5, 2, 'High-Waist Mom Jeans', 'Gap', '28', 'Good', 280.00, 0, 'images/p05.jpg', '2026-11-22 15:35:00'),
(6, 2, 'Pleated Trousers', 'Zara', '30', 'Like New', 320.00, 1, 'images/p06.jpg', '2026-11-22 15:40:00'),
(7, 3, 'Floral Midi Dress', 'H&M', 'M', 'Like New', 350.00, 0, 'images/p07.jpg', '2026-11-26 09:20:00'),
(8, 3, 'Linen Slip Dress', NULL, 'S', 'Fair', 200.00, 1, 'images/p08.jpg', '2026-11-26 09:25:00'),
(9, 5, 'Canvas Low-Top Sneakers', 'Converse', '8', 'Good', 650.00, 0, 'images/p09.jpg', '2026-11-26 09:30:00'),
(10, 5, 'Leather Loafers', NULL, '9', 'Fair', 400.00, 1, 'images/p10.jpg', '2026-11-30 13:00:00'),
(11, 4, 'Corduroy Jacket', 'Wrangler', 'L', 'Good', 500.00, 1, 'images/p11.jpg', '2026-11-30 13:05:00'),
(12, 6, 'Leather Shoulder Bag', NULL, 'One Size', 'Good', 420.00, 0, 'images/p12.jpg', '2026-11-30 13:10:00'),
(13, 6, 'Canvas Tote Bag', NULL, 'One Size', 'Good', 90.00, 3, 'images/p13.jpg', '2026-12-03 11:45:00'),
(14, 4, 'Windbreaker Jacket', 'Nike', 'M', 'Good', 550.00, 0, 'images/p14.jpg', '2026-12-03 11:50:00'),
(15, 1, 'Knitted Cardigan', NULL, 'M', 'Good', 220.00, 0, 'images/p15.jpg', '2026-12-07 16:00:00'),
(16, 2, 'Denim Shorts', 'Lee', '27', 'Good', 160.00, 2, 'images/p16.jpg', '2026-12-07 16:05:00');

INSERT INTO Orders (OrderID, UserID, OrderDate, ShippingAddress, OrderStatus) VALUES
(1, 3, '2026-12-01 13:45:00', '45 Mabini St., Sampaloc, Manila', 'Delivered'),
(2, 4, '2026-12-02 20:10:00', '12 Rizal Ave., Caloocan City', 'Delivered'),
(3, 5, '2026-12-04 11:30:00', '88 Aurora Blvd., Cubao, Quezon City', 'Shipped'),
(4, 3, '2026-12-06 09:15:00', '45 Mabini St., Sampaloc, Manila', 'Confirmed'),
(5, 6, '2026-12-08 17:50:00', '7 P. Burgos St., Makati City', 'Cancelled'),
(6, 7, '2026-12-10 12:05:00', '101 Shaw Blvd., Mandaluyong City', 'Pending'),
(7, 4, '2026-12-12 18:40:00', '12 Rizal Ave., Caloocan City', 'Pending'),
(8, 5, '2026-12-13 10:25:00', '9 Kamias Road, Quezon City', 'Confirmed');

INSERT INTO Order_Items (OrderID, ProductID, Quantity, UnitPrice) VALUES
(1, 1, 1, 450.00),
(1, 5, 1, 280.00),
(2, 9, 1, 650.00),
(3, 7, 1, 350.00),
(3, 12, 1, 420.00),
(4, 3, 1, 180.00),
(5, 10, 1, 400.00),
(6, 15, 1, 220.00),
(7, 2, 2, 120.00),
(8, 14, 1, 550.00);

INSERT INTO Payments (PaymentID, OrderID, PaymentMethod, Amount, PaymentStatus, ReferenceNumber, PaymentDate) VALUES
(1, 1, 'GCash', 730.00, 'Paid', '1001234567801', '2026-12-01 14:30:00'),
(2, 2, 'Cash on Delivery', 650.00, 'Paid', NULL, '2026-12-05 15:20:00'),
(3, 3, 'GCash', 770.00, 'Paid', '1001234567802', '2026-12-04 12:10:00'),
(4, 4, 'GCash', 180.00, 'Paid', '1001234567803', '2026-12-06 10:00:00'),
(5, 5, 'GCash', 400.00, 'Refunded', '1001234567804', '2026-12-08 18:30:00'),
(6, 6, 'GCash', 220.00, 'Pending', NULL, NULL),
(7, 7, 'Cash on Delivery', 240.00, 'Pending', NULL, NULL),
(8, 8, 'GCash', 550.00, 'Paid', '1001234567805', '2026-12-13 11:00:00');

INSERT INTO Order_Status_Log (OrderID, OldStatus, NewStatus, ChangeDate) VALUES
(1, 'Pending', 'Confirmed', '2026-12-01 14:35:00'),
(1, 'Confirmed', 'Shipped', '2026-12-02 09:00:00'),
(1, 'Shipped', 'Delivered', '2026-12-04 16:20:00'),
(2, 'Pending', 'Confirmed', '2026-12-03 08:30:00'),
(2, 'Confirmed', 'Shipped', '2026-12-03 13:00:00'),
(2, 'Shipped', 'Delivered', '2026-12-05 15:20:00'),
(3, 'Pending', 'Confirmed', '2026-12-04 12:15:00'),
(3, 'Confirmed', 'Shipped', '2026-12-05 09:10:00'),
(4, 'Pending', 'Confirmed', '2026-12-06 10:05:00'),
(5, 'Pending', 'Confirmed', '2026-12-08 18:35:00'),
(5, 'Confirmed', 'Cancelled', '2026-12-09 08:50:00'),
(8, 'Pending', 'Confirmed', '2026-12-13 11:05:00');

-- ------------------------------------------------------------
-- 3. VIEWS
-- ------------------------------------------------------------

-- Customer list for the staff. The password column is left out.
CREATE VIEW Customer_Directory AS
SELECT UserID, FullName, Email, ContactNumber, Address, DateRegistered
FROM Users
WHERE UserRole = 'Customer';

-- One row per order with the number of items and the total amount.
CREATE VIEW Order_Summary AS
SELECT o.OrderID, o.UserID, u.FullName AS CustomerName,
       o.OrderDate, o.OrderStatus,
       SUM(oi.Quantity) AS TotalItems,
       SUM(oi.Quantity * oi.UnitPrice) AS TotalAmount
FROM Orders o
INNER JOIN Users u ON o.UserID = u.UserID
INNER JOIN Order_Items oi ON o.OrderID = oi.OrderID
GROUP BY o.OrderID, o.UserID, u.FullName, o.OrderDate, o.OrderStatus;

-- ------------------------------------------------------------
-- 4. STORED PROCEDURES
-- ------------------------------------------------------------

DELIMITER //

-- Order history of one customer.
CREATE PROCEDURE GetOrdersByCustomer(IN p_user_id INT)
BEGIN
    SELECT OrderID, OrderDate, OrderStatus, TotalItems, TotalAmount
    FROM Order_Summary
    WHERE UserID = p_user_id
    ORDER BY OrderDate DESC;
END //

-- Marks a pending order as paid and confirmed in one transaction.
CREATE PROCEDURE ConfirmPayment(IN p_order_id INT, IN p_reference_no VARCHAR(30))
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SELECT 'Payment Failed: Duplicate reference or database error' AS Alert;
    END;

    IF p_order_id IN (SELECT OrderID
                      FROM Orders
                      WHERE OrderStatus = 'Pending') THEN
        START TRANSACTION;

        UPDATE Payments
        SET PaymentStatus = 'Paid',
            ReferenceNumber = p_reference_no,
            PaymentDate = NOW()
        WHERE OrderID = p_order_id;

        UPDATE Orders
        SET OrderStatus = 'Confirmed'
        WHERE OrderID = p_order_id;

        COMMIT;

        SELECT 'Payment Confirmed' AS Alert;
    ELSE
        SELECT 'Payment Failed: Order is not pending' AS Alert;
    END IF;
END //

DELIMITER ;

-- ------------------------------------------------------------
-- 5. TRIGGERS
-- ------------------------------------------------------------

DELIMITER //

-- Logs every change of order status.
CREATE TRIGGER After_Order_Status_Update
AFTER UPDATE ON Orders
FOR EACH ROW
BEGIN
    IF OLD.OrderStatus <> NEW.OrderStatus THEN
        INSERT INTO Order_Status_Log (OrderID, OldStatus, NewStatus, ChangeDate)
        VALUES (OLD.OrderID, OLD.OrderStatus, NEW.OrderStatus, NOW());
    END IF;
END //

-- Blocks an order item when the quantity is more than the stock.
CREATE TRIGGER Before_Order_Item_Insert
BEFORE INSERT ON Order_Items
FOR EACH ROW
BEGIN
    IF NEW.Quantity > (SELECT StockQuantity
                       FROM Products
                       WHERE ProductID = NEW.ProductID) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Order Error: Not enough stock for this item.';
    END IF;
END //

DELIMITER ;
