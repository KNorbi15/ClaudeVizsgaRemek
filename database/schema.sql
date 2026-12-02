-- =====================================================================
-- ReceptTár – adatbázis séma (8 tábla, 9 idegen kulcs)
-- Kompatibilis: MySQL 8+, MariaDB 10.4+ (XAMPP)
-- Futtatás: phpMyAdmin → Importálás, vagy: cd backend && npm run db:reset
-- FIGYELEM: a meglévő ReceptTár táblákat törli és újra létrehozza!
--
-- Kapcsolatok:
--   users 1:N recipes, categories 1:N recipes
--   recipes N:M ingredients   (kapcsolótábla: recipe_ingredients)
--   users N:M recipes         (kapcsolótábla: favorites – kedvencek)
--   users N:M recipes         (kapcsolótábla: reviews – értékelés és hozzászólás)
--   users 1:N shopping_items  (bevásárlólista)
-- Az idegen kulcsokhoz az InnoDB magától indexet készít, ezért ezeket nem írjuk ki külön.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS recipehub
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_hungarian_ci;

USE recipehub;

SET NAMES utf8mb4;

-- Törlés fordított sorrendben (előbb a hivatkozó táblák). A régi (11 táblás) változat
-- tábláit is töröljük, hogy egy régi adatbázis is gond nélkül frissüljön.
DROP TABLE IF EXISTS shopping_list_items;
DROP TABLE IF EXISTS shopping_lists;
DROP TABLE IF EXISTS comments;
DROP TABLE IF EXISTS ratings;
DROP TABLE IF EXISTS sessions;
DROP TABLE IF EXISTS shopping_items;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS favorites;
DROP TABLE IF EXISTS recipe_ingredients;
DROP TABLE IF EXISTS ingredients;
DROP TABLE IF EXISTS recipes;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

-- ---------------------------------------------------------------------
-- Felhasználók
-- A bejelentkezés is itt van: belépéskor a böngésző egy véletlen tokent kap
-- HttpOnly cookie-ban, ide pedig csak a token SHA-256 hash-e kerül.
-- Kijelentkezéskor vagy letiltáskor a mezőt NULL-ra állítjuk.
-- ---------------------------------------------------------------------
CREATE TABLE users (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username         VARCHAR(50)  NOT NULL,
  email            VARCHAR(255) NOT NULL,
  password_hash    CHAR(60)     NOT NULL,              -- bcrypt hash, sosem sima jelszó
  display_name     VARCHAR(100) NULL,
  bio              VARCHAR(500) NULL,
  role             ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  is_active        BOOLEAN      NOT NULL DEFAULT TRUE,  -- admin letilthatja
  session_token    CHAR(64)     NULL,                   -- a bejelentkezési token hash-e
  session_expires  DATETIME     NULL,
  created_at       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email),
  UNIQUE KEY uq_users_session (session_token)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Kategóriák (pl. leves, főétel, desszert)
-- ---------------------------------------------------------------------
CREATE TABLE categories (
  id    INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name  VARCHAR(50)  NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_name (name)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Receptek
-- ---------------------------------------------------------------------
CREATE TABLE recipes (
  id                 INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id            INT UNSIGNED NOT NULL,           -- a recept szerzője
  category_id        INT UNSIGNED NOT NULL,
  title              VARCHAR(150) NOT NULL,
  description        VARCHAR(1000) NOT NULL,
  instructions       TEXT         NOT NULL,           -- lépések, soronként egy
  prep_time_minutes  SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  cook_time_minutes  SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  servings           TINYINT UNSIGNED  NOT NULL DEFAULT 4,
  difficulty         ENUM('easy', 'medium', 'hard') NOT NULL DEFAULT 'medium',
  image_url          VARCHAR(500) NULL,
  created_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_recipes_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_recipes_category FOREIGN KEY (category_id)
    REFERENCES categories (id) ON DELETE RESTRICT,
  CONSTRAINT chk_recipes_servings CHECK (servings BETWEEN 1 AND 50)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Alapanyagok: minden alapanyag neve csak egyszer szerepel az adatbázisban
-- ---------------------------------------------------------------------
CREATE TABLE ingredients (
  id    INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name  VARCHAR(100) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_ingredients_name (name)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Recept–alapanyag kapcsolótábla (N:M) mennyiséggel
-- ---------------------------------------------------------------------
CREATE TABLE recipe_ingredients (
  recipe_id      INT UNSIGNED NOT NULL,
  ingredient_id  INT UNSIGNED NOT NULL,
  quantity       DECIMAL(8,2) NULL,                   -- NULL = "ízlés szerint"
  unit           VARCHAR(20)  NULL,                   -- pl. g, dkg, ml, db, ek, tk
  note           VARCHAR(100) NULL,                   -- pl. "apróra vágva"
  sort_order     SMALLINT UNSIGNED NOT NULL DEFAULT 0, -- a hozzávalók sorrendje a receptben
  PRIMARY KEY (recipe_id, ingredient_id),
  CONSTRAINT fk_ri_recipe FOREIGN KEY (recipe_id)
    REFERENCES recipes (id) ON DELETE CASCADE,
  CONSTRAINT fk_ri_ingredient FOREIGN KEY (ingredient_id)
    REFERENCES ingredients (id) ON DELETE RESTRICT,
  CONSTRAINT chk_ri_quantity CHECK (quantity IS NULL OR quantity > 0)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Kedvencek (N:M): egy felhasználó egy receptet csak egyszer menthet
-- ---------------------------------------------------------------------
CREATE TABLE favorites (
  user_id     INT UNSIGNED NOT NULL,
  recipe_id   INT UNSIGNED NOT NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, recipe_id),
  CONSTRAINT fk_favorites_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_favorites_recipe FOREIGN KEY (recipe_id)
    REFERENCES recipes (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Vélemények: értékelés (1–5 csillag) és hozzászólás egy sorban.
-- Egy felhasználónak egy receptről egy véleménye lehet. Bármelyik rész hiányozhat:
-- a saját receptre csak hozzászólni lehet, értékelni nem (score = NULL).
-- ---------------------------------------------------------------------
CREATE TABLE reviews (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id     INT UNSIGNED NOT NULL,
  recipe_id   INT UNSIGNED NOT NULL,
  score       TINYINT UNSIGNED NULL,                  -- NULL = csak hozzászólt
  body        VARCHAR(1000) NULL,                     -- NULL = csak értékelt
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_reviews_user_recipe (user_id, recipe_id),
  CONSTRAINT fk_reviews_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_reviews_recipe FOREIGN KEY (recipe_id)
    REFERENCES recipes (id) ON DELETE CASCADE,
  CONSTRAINT chk_reviews_score CHECK (score IS NULL OR score BETWEEN 1 AND 5)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Bevásárlólista: minden felhasználónak egy listája van, ennek a tételei.
-- A nevet szövegként tároljuk (nem alapanyag-azonosítóként), mert saját tétel is
-- felvehető (pl. "kenyér a leveshez"), és a lista nem függ a receptek változásától.
-- ---------------------------------------------------------------------
CREATE TABLE shopping_items (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id     INT UNSIGNED NOT NULL,
  name        VARCHAR(100) NOT NULL,
  quantity    DECIMAL(8,2) NULL,
  unit        VARCHAR(20)  NULL,
  is_checked  BOOLEAN      NOT NULL DEFAULT FALSE,
  PRIMARY KEY (id),
  CONSTRAINT fk_shopping_items_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;
