CREATE TABLE IF NOT EXISTS country (
    country_code CHAR(2) PRIMARY KEY,
    name VARCHAR(80) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS city (
    city_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    country_code CHAR(2) NOT NULL,
    name VARCHAR(80) NOT NULL,
    UNIQUE (country_code, name),
    FOREIGN KEY (country_code) REFERENCES country (country_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS trip (
    trip_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    member_id BIGINT NOT NULL,
    title VARCHAR(120) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    route_is_public BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CHECK (start_date <= end_date),
    FOREIGN KEY (member_id) REFERENCES member (member_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS trip_city (
    trip_id BIGINT NOT NULL,
    city_id BIGINT NOT NULL,
    PRIMARY KEY (trip_id, city_id),
    FOREIGN KEY (trip_id) REFERENCES trip (trip_id) ON DELETE CASCADE,
    FOREIGN KEY (city_id) REFERENCES city (city_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS trip_day (
    trip_id BIGINT NOT NULL,
    day_number INT NOT NULL,
    PRIMARY KEY (trip_id, day_number),
    CHECK (day_number > 0),
    FOREIGN KEY (trip_id) REFERENCES trip (trip_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS route_stop (
    route_stop_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    trip_id BIGINT NOT NULL,
    day_number INT NOT NULL,
    city_id BIGINT NOT NULL,
    position INT NOT NULL,
    place_name VARCHAR(120) NOT NULL,
    google_place_id VARCHAR(1024),
    note VARCHAR(1000) NOT NULL DEFAULT '',
    UNIQUE (trip_id, day_number, position),
    CHECK (position > 0),
    FOREIGN KEY (trip_id, day_number) REFERENCES trip_day (trip_id, day_number) ON DELETE CASCADE,
    FOREIGN KEY (trip_id, city_id) REFERENCES trip_city (trip_id, city_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET @add_place_id = IF(EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'route_stop' AND column_name = 'google_place_id'
), 'SELECT 1 WHERE FALSE', 'ALTER TABLE route_stop ADD COLUMN google_place_id VARCHAR(1024)');
PREPARE add_place_id FROM @add_place_id;
EXECUTE add_place_id;
DEALLOCATE PREPARE add_place_id;

CREATE TABLE IF NOT EXISTS trip_reflection (
    trip_id BIGINT PRIMARY KEY,
    content TEXT NOT NULL,
    is_public BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    FOREIGN KEY (trip_id) REFERENCES trip (trip_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO country (country_code, name) VALUES
    ('JP', '일본'), ('TW', '대만'), ('VN', '베트남')
ON DUPLICATE KEY UPDATE country_code = country.country_code;

INSERT INTO city (country_code, name) VALUES
    ('JP', '오사카'), ('JP', '나라'), ('JP', '교토'), ('JP', '히메지'),
    ('JP', '고베'), ('JP', '후쿠오카'), ('JP', '유후인'), ('JP', '다카마쓰'),
    ('JP', '히로시마'), ('JP', '도쿄'), ('JP', '사가'),
    ('TW', '타이베이'), ('TW', '가오슝'), ('VN', '다낭')
ON DUPLICATE KEY UPDATE city_id = city.city_id;
