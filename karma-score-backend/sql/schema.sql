-- Karma Score HR Reliability Tool - Database Schema
CREATE DATABASE IF NOT EXISTS karma_score_db;
USE karma_score_db;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('employee', 'manager', 'hr') NOT NULL DEFAULT 'employee',
    department VARCHAR(100),
    joining_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE employee_profiles (
    employee_id INT PRIMARY KEY,
    designation VARCHAR(100) NOT NULL,
    experience DECIMAL(4,1) NOT NULL DEFAULT 0,
    attendance_percentage DECIMAL(5,2) NOT NULL DEFAULT 100.00,
    FOREIGN KEY (employee_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reviewer_id INT NOT NULL,
    employee_id INT NOT NULL,
    rating DECIMAL(3,1) NOT NULL CHECK (rating BETWEEN 1.0 AND 5.0),
    comment TEXT,
    review_type ENUM('peer', 'manager') NOT NULL,
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (employee_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_employee_reviews (employee_id)
);

CREATE TABLE karma_scores (
    employee_id INT PRIMARY KEY,
    manager_score DECIMAL(5,2) NOT NULL DEFAULT 0,
    peer_score DECIMAL(5,2) NOT NULL DEFAULT 0,
    attendance_score DECIMAL(5,2) NOT NULL DEFAULT 0,
    tenure_score DECIMAL(5,2) NOT NULL DEFAULT 0,
    final_score DECIMAL(5,2) NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE karma_score_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    final_score DECIMAL(5,2) NOT NULL,
    triggered_by_review_id INT,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (triggered_by_review_id) REFERENCES reviews(id) ON DELETE SET NULL,
    INDEX idx_employee_history (employee_id, recorded_at)
);

CREATE TABLE disputes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    review_id INT NOT NULL,
    employee_id INT NOT NULL,
    reason TEXT NOT NULL,
    status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE,
    FOREIGN KEY (employee_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE password_reset_tokens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_token_hash (token_hash)
);
