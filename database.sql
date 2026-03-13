
CREATE DATABASE IF NOT EXISTS student_management;
USE student_management;

DROP TABLE IF EXISTS students;

CREATE TABLE students (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  student_number  VARCHAR(20) UNIQUE NOT NULL,
  first_name      VARCHAR(100) NOT NULL,
  last_name       VARCHAR(100) NOT NULL,
  course          VARCHAR(100) NOT NULL,
  year_level      INT NOT NULL,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─── Sample Data ─────────────────────────────────────────────────────────────
INSERT INTO students (student_number, first_name, last_name, course, year_level) VALUES
('2024-00001', 'Maria', 'Santos',      'BSIT',    2),
('2024-00002', 'Jose',  'Reyes',       'BSCS',    1),
('2024-00003', 'Ana',   'Cruz',        'BSIT',    3),
('2024-00004', 'Marco', 'Bautista',    'BSME',    2),
('2024-00005', 'Liza',  'Garcia',      'BSCS',    4),
('2024-00006', 'Carlo', 'Mendoza',     'BSIT',    1),
('2024-00007', 'Nina',  'Villanueva',  'BSME',    3),
('2024-00008', 'Ryan',  'Torres',      'BSCS',    2),
('2024-00009', 'Pia',   'Aquino',      'BSIT',    4),
('2024-00010', 'Kevin', 'Ramos',       'BSME',    1);

SELECT * FROM students ORDER BY last_name ASC;
