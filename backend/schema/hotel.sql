-- =====================================================
-- HOTEL ONLINE BOOKING SYSTEM
-- Aurevia Grand Palace
-- Database : hotel
-- MySQL 8+
-- Version : 1.0
-- =====================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+07:00";

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS restaurant_order_details;
DROP TABLE IF EXISTS restaurant_orders;
DROP TABLE IF EXISTS restaurant_menus;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS rooms;
DROP TABLE IF EXISTS room_types;
DROP TABLE IF EXISTS guests;
DROP TABLE IF EXISTS facilities;
DROP TABLE IF EXISTS hotel_contents;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================
-- TABLE : users
-- =====================================================

CREATE TABLE users (

    id INT AUTO_INCREMENT PRIMARY KEY,

    full_name VARCHAR(100) NOT NULL,

    email VARCHAR(150) NOT NULL UNIQUE,

    password VARCHAR(255) NOT NULL,

    role ENUM(
        'admin',
        'manager',
        'receptionist',
        'customer'
    ) NOT NULL DEFAULT 'customer',

    email_verified BOOLEAN DEFAULT FALSE,

    verification_token VARCHAR(255),

    verification_expired_at DATETIME,

    is_active BOOLEAN DEFAULT TRUE,

    last_login DATETIME NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_users_email
ON users(email);

CREATE INDEX idx_users_role
ON users(role);

-- =====================================================
-- TABLE : guests
-- =====================================================

CREATE TABLE guests (

    id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL,

    identity_number VARCHAR(30) NOT NULL,

    phone VARCHAR(20) NOT NULL,

    gender ENUM(
        'male',
        'female'
    ) NOT NULL,

    birth_date DATE,

    address TEXT,

    identity_photo VARCHAR(255),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_guest_user
        FOREIGN KEY(user_id)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_guest_user
ON guests(user_id);

CREATE INDEX idx_guest_identity
ON guests(identity_number);

CREATE INDEX idx_guest_phone
ON guests(phone);

-- =====================================================
-- TABLE : room_types
-- =====================================================

CREATE TABLE room_types (

    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    description TEXT,

    capacity INT NOT NULL DEFAULT 2,

    bed_type VARCHAR(100),

    room_size INT,

    base_price DECIMAL(12,2) NOT NULL,

    total_rooms INT DEFAULT 0,

    image VARCHAR(255),

    is_active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_room_type_name
ON room_types(name);

CREATE INDEX idx_room_type_price
ON room_types(base_price);

-- =====================================================
-- TABLE : rooms
-- =====================================================

CREATE TABLE rooms (

    id INT AUTO_INCREMENT PRIMARY KEY,

    room_type_id INT NOT NULL,

    room_number VARCHAR(20) NOT NULL UNIQUE,

    floor INT NOT NULL,

    price_override DECIMAL(12,2) DEFAULT NULL,

    room_status ENUM(
        'available',
        'booked',
        'occupied',
        'maintenance'
    ) NOT NULL DEFAULT 'available',

    notes TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_room_roomtype
        FOREIGN KEY(room_type_id)
        REFERENCES room_types(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_room_number
ON rooms(room_number);

CREATE INDEX idx_room_type
ON rooms(room_type_id);

CREATE INDEX idx_room_status
ON rooms(room_status);

CREATE INDEX idx_room_floor
ON rooms(floor);

-- =====================================================
-- TABLE : bookings
-- =====================================================

CREATE TABLE bookings (

    id INT AUTO_INCREMENT PRIMARY KEY,

    booking_code VARCHAR(30) NOT NULL UNIQUE,

    guest_id INT NOT NULL,

    room_id INT NOT NULL,

    check_in DATE NOT NULL,

    check_out DATE NOT NULL,

    adult_guest INT NOT NULL DEFAULT 1,

    child_guest INT NOT NULL DEFAULT 0,

    total_price DECIMAL(12,2) NOT NULL,

    booking_status ENUM(
        'pending',
        'confirmed',
        'checked_in',
        'checked_out',
        'cancelled'
    ) NOT NULL DEFAULT 'pending',

    special_request TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_booking_guest
        FOREIGN KEY (guest_id)
        REFERENCES guests(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_booking_room
        FOREIGN KEY (room_id)
        REFERENCES rooms(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_booking_code
ON bookings(booking_code);

CREATE INDEX idx_booking_guest
ON bookings(guest_id);

CREATE INDEX idx_booking_room
ON bookings(room_id);

CREATE INDEX idx_booking_status
ON bookings(booking_status);

CREATE INDEX idx_booking_checkin
ON bookings(check_in);

CREATE INDEX idx_booking_checkout
ON bookings(check_out);

-- =====================================================
-- TABLE : payments
-- =====================================================

CREATE TABLE payments (

    id INT AUTO_INCREMENT PRIMARY KEY,

    booking_id INT NOT NULL,

    invoice_number VARCHAR(50) NOT NULL UNIQUE,

    midtrans_order_id VARCHAR(100) UNIQUE,

    midtrans_transaction_id VARCHAR(100) UNIQUE,

    payment_method VARCHAR(50),

    amount DECIMAL(12,2) NOT NULL,

    payment_status ENUM(
        'pending',
        'paid',
        'failed',
        'expired',
        'cancelled'
    ) NOT NULL DEFAULT 'pending',

    paid_at DATETIME NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_payment_booking
        FOREIGN KEY (booking_id)
        REFERENCES bookings(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_payment_booking
ON payments(booking_id);

CREATE INDEX idx_payment_invoice
ON payments(invoice_number);

CREATE INDEX idx_payment_order
ON payments(midtrans_order_id);

CREATE INDEX idx_payment_status
ON payments(payment_status);

CREATE INDEX idx_payment_method
ON payments(payment_method);

-- =====================================================
-- TABLE : facilities
-- =====================================================

CREATE TABLE facilities (

    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    icon VARCHAR(100),

    image VARCHAR(255),

    description TEXT,

    is_active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_facility_name
ON facilities(name);

CREATE INDEX idx_facility_active
ON facilities(is_active);

-- =====================================================
-- TABLE : hotel_contents
-- =====================================================

CREATE TABLE hotel_contents (

    id INT AUTO_INCREMENT PRIMARY KEY,

    content_key VARCHAR(100) NOT NULL UNIQUE,

    title VARCHAR(255),

    subtitle VARCHAR(255),

    content TEXT,

    image VARCHAR(255),

    button_text VARCHAR(100),

    button_link VARCHAR(255),

    is_active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_content_key
ON hotel_contents(content_key);

CREATE INDEX idx_content_active
ON hotel_contents(is_active);

-- =====================================================
-- TABLE : restaurant_menus
-- =====================================================

CREATE TABLE restaurant_menus (

    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(150) NOT NULL,

    category ENUM(
        'food',
        'drink',
        'dessert'
    ) NOT NULL,

    description TEXT,

    price DECIMAL(12,2) NOT NULL,

    stock INT DEFAULT 0,

    image VARCHAR(255),

    is_available BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_menu_category
ON restaurant_menus(category);

CREATE INDEX idx_menu_available
ON restaurant_menus(is_available);

-- =====================================================
-- TABLE : restaurant_orders
-- =====================================================

CREATE TABLE restaurant_orders (

    id INT AUTO_INCREMENT PRIMARY KEY,

    booking_id INT NOT NULL,

    room_id INT NOT NULL,

    total_price DECIMAL(12,2) NOT NULL,

    order_status ENUM(
        'pending',
        'processing',
        'completed',
        'cancelled'
    ) NOT NULL DEFAULT 'pending',

    ordered_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_restaurant_booking
        FOREIGN KEY (booking_id)
        REFERENCES bookings(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_restaurant_room
        FOREIGN KEY (room_id)
        REFERENCES rooms(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_restaurant_booking
ON restaurant_orders(booking_id);

CREATE INDEX idx_restaurant_room
ON restaurant_orders(room_id);

-- =====================================================
-- TABLE : restaurant_order_details
-- =====================================================

CREATE TABLE restaurant_order_details (

    id INT AUTO_INCREMENT PRIMARY KEY,

    restaurant_order_id INT NOT NULL,

    menu_id INT NOT NULL,

    quantity INT NOT NULL DEFAULT 1,

    price DECIMAL(12,2) NOT NULL,

    subtotal DECIMAL(12,2) NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_order_detail_order
        FOREIGN KEY (restaurant_order_id)
        REFERENCES restaurant_orders(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_order_detail_menu
        FOREIGN KEY (menu_id)
        REFERENCES restaurant_menus(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_order_detail_order
ON restaurant_order_details(restaurant_order_id);

CREATE INDEX idx_order_detail_menu
ON restaurant_order_details(menu_id);

-- =====================================================
-- DEFAULT ROOM TYPES
-- =====================================================

INSERT INTO room_types
(name, description, capacity, bed_type, room_size, base_price, total_rooms)
VALUES
('Deluxe Room','Elegant room with city view',2,'Queen Bed',28,850000,10),
('Executive Room','Premium room with workspace',2,'King Bed',35,1200000,8),
('Junior Suite','Luxury suite with living area',3,'King Bed',50,1800000,5),
('Royal Suite','Highest luxury room',4,'King Bed',80,3000000,2);

-- =====================================================
-- DEFAULT FACILITIES
-- =====================================================

INSERT INTO facilities
(name, description)
VALUES
('Swimming Pool','Outdoor infinity swimming pool'),
('Fitness Center','Modern gym equipment'),
('Spa & Wellness','Relaxation and massage services'),
('Restaurant','Luxury dining experience'),
('Airport Shuttle','Airport transportation service'),
('Free WiFi','High speed internet access'),
('Meeting Room','Business meeting facilities');

-- =====================================================
-- DEFAULT HOTEL CONTENT
-- =====================================================

INSERT INTO hotel_contents
(content_key,title,subtitle,content)
VALUES
(
'hero',
'Welcome to Aurevia Grand Palace',
'Luxury Redefined',
'Experience five-star hospitality with premium comfort.'
),
(
'about',
'About Aurevia',
'Where Luxury Meets Comfort',
'Aurevia Grand Palace is a premium hotel designed for unforgettable stays.'
),
(
'contact',
'Contact Us',
'We Are Ready To Serve You',
'Contact our reception 24 hours a day.'
);

COMMIT;