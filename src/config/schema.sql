CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(254) NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('seeker', 'advertiser', 'admin') NOT NULL DEFAULT 'seeker',
  advertiser_type ENUM('landlord', 'agent', 'property_manager', 'caretaker') NULL,
  location VARCHAR(120) NULL,
  account_status ENUM('active', 'suspended', 'closed') NOT NULL DEFAULT 'active',
  identity_status ENUM('unverified', 'pending', 'verified', 'rejected') NOT NULL DEFAULT 'unverified',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_users_phone (phone),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role (role, account_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS properties (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  advertiser_id BIGINT UNSIGNED NOT NULL,
  contact_phone VARCHAR(20) NOT NULL,
  contact_phone_consent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  title VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  property_type ENUM('Single room', 'Bedsitter', 'Studio', '1 bedroom', '2 bedroom', '3+ bedroom', 'Other') NOT NULL,
  monthly_rent DECIMAL(12,2) UNSIGNED NOT NULL,
  deposit DECIMAL(12,2) UNSIGNED NULL,
  service_charge DECIMAL(12,2) UNSIGNED NULL,
  agency_fee DECIMAL(12,2) UNSIGNED NULL,
  bedrooms TINYINT UNSIGNED NOT NULL DEFAULT 0,
  bathrooms TINYINT UNSIGNED NOT NULL DEFAULT 1,
  town VARCHAR(100) NOT NULL,
  estate VARCHAR(100) NOT NULL,
  landmark VARCHAR(160) NULL,
  amenities JSON NULL,
  image_url VARCHAR(2048) NULL,
  status ENUM('draft', 'pending', 'active', 'rejected', 'paused', 'expired') NOT NULL DEFAULT 'pending',
  moderation_note VARCHAR(1000) NULL,
  property_check_status ENUM('unverified', 'checked') NOT NULL DEFAULT 'unverified',
  available_from DATE NULL,
  last_confirmed_at TIMESTAMP NULL,
  expires_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_properties_advertiser FOREIGN KEY (advertiser_id) REFERENCES users(id),
  KEY idx_properties_search (status, town, estate, property_type, monthly_rent),
  KEY idx_properties_advertiser (advertiser_id, status),
  FULLTEXT KEY ft_properties_search (title, description, town, estate, landmark)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS favourites (
  user_id BIGINT UNSIGNED NOT NULL,
  property_id BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, property_id),
  CONSTRAINT fk_favourites_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_favourites_property FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS enquiries (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  property_id BIGINT UNSIGNED NOT NULL,
  seeker_id BIGINT UNSIGNED NULL,
  advertiser_id BIGINT UNSIGNED NOT NULL,
  channel ENUM('whatsapp', 'phone', 'viewing') NOT NULL DEFAULT 'whatsapp',
  message VARCHAR(1000) NULL,
  status ENUM('new', 'contacted', 'closed') NOT NULL DEFAULT 'new',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_enquiries_property FOREIGN KEY (property_id) REFERENCES properties(id),
  CONSTRAINT fk_enquiries_seeker FOREIGN KEY (seeker_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_enquiries_advertiser FOREIGN KEY (advertiser_id) REFERENCES users(id),
  KEY idx_enquiries_advertiser (advertiser_id, status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS listing_reports (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  property_id BIGINT UNSIGNED NOT NULL,
  reporter_id BIGINT UNSIGNED NULL,
  reason ENUM('unavailable', 'inaccurate', 'suspected_scam', 'misleading_photos', 'other') NOT NULL,
  details VARCHAR(2000) NULL,
  status ENUM('open', 'reviewing', 'resolved', 'dismissed') NOT NULL DEFAULT 'open',
  resolution_note VARCHAR(1000) NULL,
  reviewed_by BIGINT UNSIGNED NULL,
  reviewed_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reports_property FOREIGN KEY (property_id) REFERENCES properties(id),
  CONSTRAINT fk_reports_reporter FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_reports_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
  KEY idx_reports_status (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS verification_checks (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NULL,
  property_id BIGINT UNSIGNED NULL,
  check_type ENUM('identity', 'advertiser_authority', 'property') NOT NULL,
  result ENUM('pending', 'passed', 'failed') NOT NULL,
  evidence_reference VARCHAR(500) NOT NULL,
  reviewer_id BIGINT UNSIGNED NOT NULL,
  note VARCHAR(1000) NULL,
  performed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_verifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_verifications_property FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL,
  CONSTRAINT fk_verifications_reviewer FOREIGN KEY (reviewer_id) REFERENCES users(id),
  KEY idx_verifications_user (user_id, performed_at),
  KEY idx_verifications_property (property_id, performed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
