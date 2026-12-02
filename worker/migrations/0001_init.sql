PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS participants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL COLLATE NOCASE UNIQUE,
  group_name TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS attendance (
  participant_id INTEGER PRIMARY KEY REFERENCES participants(id) ON DELETE CASCADE,
  attended INTEGER NOT NULL DEFAULT 0 CHECK (attended IN (0,1)),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question_text TEXT NOT NULL,
  options_json TEXT NOT NULL,
  correct_option INTEGER NOT NULL CHECK (correct_option >= 0),
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS test_attempts (
  id TEXT PRIMARY KEY,
  participant_id INTEGER NOT NULL UNIQUE REFERENCES participants(id) ON DELETE CASCADE,
  started_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  submitted_at INTEGER,
  score INTEGER CHECK (score BETWEEN 0 AND 10)
);

CREATE TABLE IF NOT EXISTS test_answers (
  attempt_id TEXT NOT NULL REFERENCES test_attempts(id) ON DELETE CASCADE,
  question_id INTEGER NOT NULL REFERENCES questions(id),
  selected_option INTEGER NOT NULL,
  PRIMARY KEY (attempt_id, question_id)
);

CREATE TABLE IF NOT EXISTS scores (
  participant_id INTEGER PRIMARY KEY REFERENCES participants(id) ON DELETE CASCADE,
  simulator_gates INTEGER NOT NULL DEFAULT 0 CHECK (simulator_gates >= 0),
  flight_gates INTEGER NOT NULL DEFAULT 0 CHECK (flight_gates >= 0),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT INTO questions (question_text, options_json, correct_option) VALUES
('Что необходимо сделать перед первым полётом после настройки?', '["Проверить failsafe и направление моторов","Сразу взлететь","Отключить проверку каналов","Установить максимальный rates"]', 0),
('Для чего нужен failsafe?', '["Для увеличения дальности","Для безопасной реакции при потере сигнала","Для записи видео","Для изменения частоты камеры"]', 1),
('Что показывает напряжение LiPo?', '["Температуру моторов","Состояние заряда аккумулятора","Мощность видеопередатчика","Скорость вращения пропеллеров"]', 1),
('Что следует сделать перед подключением аккумулятора?', '["Установить пропеллеры","Убедиться, что пропеллеры сняты при настройке на столе","Включить моторы вручную","Отключить приёмник"]', 1),
('Какова основная функция полётного контроллера?', '["Обработка команд и стабилизация дрона","Зарядка аккумулятора","Запись звука","Усиление Wi-Fi"]', 0),
('Что означает RSSI/LQ в системе управления?', '["Качество радиоканала","Остаток памяти","Температуру батареи","Частоту вращения мотора"]', 0),
('Почему нельзя касаться вращающихся пропеллеров?', '["Они могут повредить руки","Они размагничиваются","Они сбрасывают настройки","Они увеличивают задержку видео"]', 0),
('Что нужно проверить при неправильном направлении мотора?', '["Порядок моторов и настройки направления в конфигураторе","Яркость OSD","Имя модели","Громкость зуммера"]', 0),
('Для чего используется OSD?', '["Для отображения полётной информации в видео","Для управления зарядкой","Для охлаждения контроллера","Для настройки Wi-Fi"]', 0),
('Что следует сделать после жёсткой посадки?', '["Осмотреть раму, пропеллеры, аккумулятор и проводку","Сразу продолжить полёт","Увеличить мощность VTX","Сбросить настройки радио"]', 0);
