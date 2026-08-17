-- Demo account per DATA_MODEL.md §6. Password is "Demo@1234" hashed with BCrypt.
INSERT INTO users (email, password_hash, name, role, is_demo)
VALUES ('demo@equityhut.app', '$2b$10$J1/GqUk07gl5bs8E7VFggudQjm.cwFFKZ.DjFvEYILGdFLuHeZ1ya', 'Demo Investor', 'USER', TRUE);

INSERT INTO portfolio (user_id, symbol, shares, avg_price)
SELECT id, 'TCS', 10, 3550.00 FROM users WHERE email = 'demo@equityhut.app';

INSERT INTO portfolio (user_id, symbol, shares, avg_price)
SELECT id, 'HDFCBANK', 25, 1480.50 FROM users WHERE email = 'demo@equityhut.app';

INSERT INTO portfolio (user_id, symbol, shares, avg_price)
SELECT id, 'INFY', 15, 1420.00 FROM users WHERE email = 'demo@equityhut.app';
