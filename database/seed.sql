-- =====================================================================
-- ReceptTár – tesztadatok
-- Előbb a schema.sql-t kell futtatni!
-- Minden tesztfelhasználó jelszava: Jelszo123!
-- A személyek kitaláltak, az e-mail címek az example.com tesztdomainen vannak.
-- =====================================================================

USE recipehub;
SET NAMES utf8mb4;

-- ---------------------------------------------------------------------
-- Felhasználók (1 admin, 3 normál felhasználó)
-- ---------------------------------------------------------------------
INSERT INTO users (id, username, email, password_hash, display_name, bio, role) VALUES
  (1, 'admin',      'admin@example.com', '$2b$10$p0k7nfFSrzex.sBPUTQey.zrlUYlBalAGXRHrsrXrfn.kK6yb2rcu', 'ReceptTár Admin', 'Az oldal moderátora.', 'admin'),
  (2, 'kovacsanna', 'anna@example.com',  '$2b$10$p0k7nfFSrzex.sBPUTQey.zrlUYlBalAGXRHrsrXrfn.kK6yb2rcu', 'Kovács Anna', 'Imádom a hagyományos magyar konyhát.', 'user'),
  (3, 'szabopeter', 'peter@example.com', '$2b$10$p0k7nfFSrzex.sBPUTQey.zrlUYlBalAGXRHrsrXrfn.kK6yb2rcu', 'Szabó Péter', 'Hétvégi hobbiszakács, főleg tészták.', 'user'),
  (4, 'nagyeszter', 'eszter@example.com','$2b$10$p0k7nfFSrzex.sBPUTQey.zrlUYlBalAGXRHrsrXrfn.kK6yb2rcu', 'Nagy Eszter', 'Édességek és gyors vacsorák.', 'user');

-- ---------------------------------------------------------------------
-- Kategóriák
-- ---------------------------------------------------------------------
INSERT INTO categories (id, name, slug, description) VALUES
  (1, 'Leves',     'leves',     'Meleg és hideg levesek'),
  (2, 'Főétel',    'foetel',    'Húsos és vegetáriánus főételek'),
  (3, 'Főzelék',   'fozelek',   'Hagyományos magyar főzelékek'),
  (4, 'Tészta',    'teszta',    'Tésztaételek'),
  (5, 'Saláta',    'salata',    'Könnyű saláták'),
  (6, 'Desszert',  'desszert',  'Sütemények és édességek');

-- ---------------------------------------------------------------------
-- Alapanyagok
-- ---------------------------------------------------------------------
INSERT INTO ingredients (id, name) VALUES
  (1, 'vöröshagyma'), (2, 'fokhagyma'), (3, 'marhalábszár'), (4, 'csirkecomb'),
  (5, 'burgonya'), (6, 'sárgarépa'), (7, 'fehérrépa'), (8, 'zöldpaprika'),
  (9, 'paradicsom'), (10, 'pirospaprika-őrlemény'), (11, 'só'), (12, 'bors'),
  (13, 'köménymag'), (14, 'napraforgóolaj'), (15, 'tejföl'), (16, 'liszt'),
  (17, 'tojás'), (18, 'tej'), (19, 'cukor'), (20, 'kolbász'),
  (21, 'spagetti'), (22, 'darált marhahús'), (23, 'paradicsompüré'), (24, 'parmezán'),
  (25, 'uborka'), (26, 'feta sajt'), (27, 'olívaolaj'), (28, 'banán'),
  (29, 'vaj'), (30, 'sütőpor'), (31, 'citrom'), (32, 'zöldborsó'),
  (33, 'kaliforniai paprika'), (34, 'csiperkegomba');

-- ---------------------------------------------------------------------
-- Receptek
-- ---------------------------------------------------------------------
INSERT INTO recipes (id, user_id, category_id, title, description, instructions, prep_time_minutes, cook_time_minutes, servings, difficulty, created_at) VALUES
  (1, 2, 1, 'Gulyásleves',
   'Klasszikus, laktató magyar gulyásleves marhahússal és csipetkével vagy anélkül.',
   'A hagymát apróra vágjuk és az olajon üvegesre pároljuk.\nHozzáadjuk a kockára vágott húst, és fehéredésig pirítjuk.\nLehúzzuk a tűzről, megszórjuk pirospaprikával, majd felöntjük vízzel.\nSóval, borssal, köménymaggal fűszerezzük, és fedő alatt puhára főzzük.\nHozzáadjuk a felkockázott zöldségeket és a burgonyát, és készre főzzük.',
   25, 120, 6, 'medium', '2026-09-01 10:00:00'),
  (2, 2, 2, 'Paprikás csirke',
   'Krémes, tejfölös paprikás csirke, galuskával az igazi.',
   'A hagymát az olajon megdinszteljük.\nHozzáadjuk a csirkecombokat, és körbepirítjuk.\nMegszórjuk pirospaprikával, hozzáadjuk a paradicsomot és a paprikát, kevés vízzel felöntjük.\nFedő alatt puhára pároljuk.\nA tejfölt csomómentesre keverjük a liszttel, és besűrítjük vele a szaftot.',
   15, 50, 4, 'easy', '2026-09-05 12:00:00'),
  (3, 4, 2, 'Lecsó kolbásszal',
   'Nyári kedvenc: paprika, paradicsom és hagyma, egy kis kolbásszal.',
   'A hagymát karikára vágva megpároljuk az olajon.\nHozzáadjuk a felkarikázott kolbászt, és kicsit kisütjük.\nBeletesszük a csíkokra vágott paprikát, majd a paradicsomot.\nSóval, pirospaprikával ízesítjük, és addig főzzük, míg a levét nagyrészt elfövi.',
   15, 30, 4, 'easy', '2026-09-10 18:30:00'),
  (4, 4, 6, 'Palacsinta',
   'Vékony, hajlékony palacsinta alaprecept, bármilyen töltelékkel.',
   'A tojást, tejet, lisztet, cukrot és egy csipet sót csomómentes tésztává keverjük.\nFél órát pihentetjük.\nForró, kiolajozott serpenyőben vékonyra kisütjük.\nÍzlés szerint töltjük.',
   10, 30, 4, 'easy', '2026-09-15 09:00:00'),
  (5, 3, 4, 'Spagetti bolognese',
   'Gazdag, paradicsomos húsraguval készült olasz klasszikus.',
   'A hagymát és a fokhagymát olívaolajon megpároljuk.\nHozzáadjuk a darált húst, és morzsásra pirítjuk.\nBeletesszük a reszelt sárgarépát és a paradicsompürét, majd 30 percig főzzük.\nKözben a spagettit sós vízben kifőzzük.\nParmezánnal tálaljuk.',
   15, 45, 4, 'medium', '2026-10-01 19:00:00'),
  (6, 3, 5, 'Görög saláta',
   'Friss saláta uborkával, paradicsommal, paprikával és feta sajttal.',
   'A zöldségeket nagyobb darabokra vágjuk.\nA hagymát vékony karikákra szeleteljük.\nÖsszekeverjük, megszórjuk a morzsolt fetával.\nOlívaolajjal, sóval, borssal ízesítjük.',
   15, 0, 2, 'easy', '2026-10-12 13:00:00'),
  (7, 2, 3, 'Zöldborsófőzelék',
   'Édeskés, selymes főzelék, ahogy a menzán sosem volt ilyen jó.',
   'A vajon megpirítjuk a lisztet világosra.\nHozzáadjuk a zöldborsót, és felöntjük tejjel.\nCukorral, sóval ízesítjük.\nNéhány perc alatt sűrűre főzzük.',
   5, 20, 4, 'easy', '2026-10-20 11:00:00'),
  (8, 4, 6, 'Banánkenyér',
   'Puha, nedves banánkenyér a túlérett banánok megmentésére.',
   'A banánt villával összetörjük.\nHozzákeverjük az olvasztott vajat, a cukrot és a tojást.\nBeleforgatjuk a sütőporos lisztet.\nSütőpapírral bélelt formában 175 °C-on kb. 55 percig sütjük.',
   15, 55, 8, 'easy', '2026-11-02 16:00:00');

-- ---------------------------------------------------------------------
-- Receptek hozzávalói
-- ---------------------------------------------------------------------
INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit, note, sort_order) VALUES
  -- Gulyásleves
  (1, 3, 600, 'g', 'kockára vágva', 1), (1, 1, 2, 'db', 'apróra vágva', 2),
  (1, 5, 500, 'g', 'kockára vágva', 3), (1, 6, 2, 'db', NULL, 4), (1, 7, 1, 'db', NULL, 5),
  (1, 10, 2, 'ek', NULL, 6), (1, 13, 1, 'tk', NULL, 7), (1, 14, 2, 'ek', NULL, 8),
  (1, 11, NULL, NULL, 'ízlés szerint', 9), (1, 12, NULL, NULL, 'ízlés szerint', 10),
  -- Paprikás csirke
  (2, 4, 1000, 'g', NULL, 1), (2, 1, 1, 'db', NULL, 2), (2, 10, 1, 'ek', NULL, 3),
  (2, 9, 1, 'db', NULL, 4), (2, 8, 1, 'db', NULL, 5), (2, 15, 200, 'g', NULL, 6),
  (2, 16, 1, 'ek', NULL, 7), (2, 14, 2, 'ek', NULL, 8), (2, 11, NULL, NULL, 'ízlés szerint', 9),
  -- Lecsó
  (3, 8, 800, 'g', NULL, 1), (3, 9, 400, 'g', NULL, 2), (3, 1, 1, 'db', NULL, 3),
  (3, 20, 150, 'g', NULL, 4), (3, 14, 2, 'ek', NULL, 5), (3, 10, 1, 'tk', NULL, 6),
  (3, 11, NULL, NULL, 'ízlés szerint', 7),
  -- Palacsinta
  (4, 16, 250, 'g', NULL, 1), (4, 18, 500, 'ml', NULL, 2), (4, 17, 2, 'db', NULL, 3),
  (4, 19, 1, 'ek', NULL, 4), (4, 14, 2, 'ek', 'a sütéshez', 5), (4, 11, 1, 'csipet', NULL, 6),
  -- Spagetti bolognese
  (5, 21, 400, 'g', NULL, 1), (5, 22, 500, 'g', NULL, 2), (5, 1, 1, 'db', NULL, 3),
  (5, 2, 2, 'gerezd', NULL, 4), (5, 6, 1, 'db', 'lereszelve', 5), (5, 23, 200, 'g', NULL, 6),
  (5, 27, 2, 'ek', NULL, 7), (5, 24, 50, 'g', 'tálaláshoz', 8),
  -- Görög saláta
  (6, 25, 1, 'db', NULL, 1), (6, 9, 2, 'db', NULL, 2), (6, 33, 1, 'db', NULL, 3),
  (6, 1, 0.5, 'db', 'lilahagyma is jó', 4), (6, 26, 100, 'g', NULL, 5), (6, 27, 3, 'ek', NULL, 6),
  -- Zöldborsófőzelék
  (7, 32, 500, 'g', NULL, 1), (7, 29, 30, 'g', NULL, 2), (7, 16, 2, 'ek', NULL, 3),
  (7, 18, 300, 'ml', NULL, 4), (7, 19, 1, 'tk', NULL, 5), (7, 11, NULL, NULL, 'ízlés szerint', 6),
  -- Banánkenyér
  (8, 28, 3, 'db', 'túlérett', 1), (8, 16, 200, 'g', NULL, 2), (8, 29, 80, 'g', 'olvasztva', 3),
  (8, 19, 100, 'g', NULL, 4), (8, 17, 1, 'db', NULL, 5), (8, 30, 1, 'tk', NULL, 6);

-- ---------------------------------------------------------------------
-- Kedvencek
-- ---------------------------------------------------------------------
INSERT INTO favorites (user_id, recipe_id) VALUES
  (2, 5), (2, 8), (3, 1), (3, 2), (3, 8), (4, 1), (4, 5);

-- ---------------------------------------------------------------------
-- Értékelések
-- ---------------------------------------------------------------------
INSERT INTO ratings (user_id, recipe_id, score) VALUES
  (3, 1, 5), (4, 1, 5), (1, 1, 4),
  (3, 2, 4), (4, 2, 5),
  (2, 3, 4),
  (2, 4, 5), (3, 4, 4),
  (2, 5, 4), (4, 5, 3),
  (2, 8, 5), (3, 8, 5);

-- ---------------------------------------------------------------------
-- Hozzászólások
-- ---------------------------------------------------------------------
INSERT INTO comments (recipe_id, user_id, body, created_at) VALUES
  (1, 3, 'Pont olyan, mint a nagymamámé! Csipetkével főztem.', '2026-09-03 12:00:00'),
  (1, 4, 'Én egy kis csípős paprikát is tettem bele, isteni lett.', '2026-09-04 18:20:00'),
  (2, 3, 'Nokedlivel tálaltam, a család imádta.', '2026-09-07 19:10:00'),
  (5, 4, 'Kicsit több fokhagymával még jobb.', '2026-10-03 20:00:00'),
  (8, 2, 'Diót is szórtam bele, nagyon finom lett!', '2026-11-05 17:45:00');

-- ---------------------------------------------------------------------
-- Bevásárlólista (Péter a gulyásleveshez)
-- ---------------------------------------------------------------------
INSERT INTO shopping_lists (id, user_id, name) VALUES
  (1, 3, 'Gulyásleves hétvégére');

INSERT INTO shopping_list_items (shopping_list_id, ingredient_id, name, quantity, unit, is_checked, sort_order) VALUES
  (1, 3, 'marhalábszár', 600, 'g', TRUE, 1),
  (1, 1, 'vöröshagyma', 2, 'db', FALSE, 2),
  (1, 5, 'burgonya', 500, 'g', FALSE, 3),
  (1, 6, 'sárgarépa', 2, 'db', FALSE, 4),
  (1, NULL, 'kenyér a leveshez', 1, 'db', FALSE, 5);
