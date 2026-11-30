-- =====================================================================
-- RecipeHub – adatbázis séma
-- Kompatibilis: MySQL 8+, MariaDB 10.4+ (XAMPP)
-- Futtatás: phpMyAdmin → Importálás, vagy: cd backend && npm run db:reset
-- FIGYELEM: a meglévő RecipeHub táblákat törli és újra létrehozza!
-- =====================================================================

CREATE DATABASE IF NOT EXISTS recipehub
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_hungarian_ci;

USE recipehub;

SET NAMES utf8mb4;

-- Törlés fordított függőségi sorrendben (előbb a hivatkozó táblák).
DROP TABLE IF EXISTS shopping_list_items;
DROP TABLE IF EXISTS shopping_lists;
DROP TABLE IF EXISTS comments;
DROP TABLE IF EXISTS ratings;
DROP TABLE IF EXISTS favorites;
DROP TABLE IF EXISTS recipe_ingredients;
DROP TABLE IF EXISTS ingredients;
DROP TABLE IF EXISTS recipes;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS sessions;
DROP TABLE IF EXISTS users;

-- ---------------------------------------------------------------------
-- Felhasználók
-- ---------------------------------------------------------------------
CREATE TABLE users (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username       VARCHAR(50)  NOT NULL,
  email          VARCHAR(255) NOT NULL,
  password_hash  CHAR(60)     NOT NULL,              -- bcrypt hash, sosem sima jelszó
  display_name   VARCHAR(100) NULL,
  bio            VARCHAR(500) NULL,
  avatar_url     VARCHAR(500) NULL,
  role           ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  is_active      BOOLEAN      NOT NULL DEFAULT TRUE,  -- admin letilthatja
  created_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Bejelentkezési munkamenetek
-- A böngésző egy véletlen tokent kap HttpOnly cookie-ban; az adatbázisban csak
-- a token SHA-256 hash-ét tároljuk, így egy adatbázis-szivárgásból sem lehet belépni.
-- Kijelentkezéskor vagy letiltáskor a sor törlésével a munkamenet azonnal megszűnik.
-- ---------------------------------------------------------------------
CREATE TABLE sessions (
  token_hash  CHAR(64)     NOT NULL,
  user_id     INT UNSIGNED NOT NULL,
  expires_at  DATETIME     NOT NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (token_hash),
  KEY idx_sessions_user (user_id),
  KEY idx_sessions_expires (expires_at),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Kategóriák (pl. leves, főétel, desszert)
-- ---------------------------------------------------------------------
CREATE TABLE categories (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name         VARCHAR(50)  NOT NULL,
  slug         VARCHAR(60)  NOT NULL,                -- URL-barát név, pl. 'fozelek'
  description  VARCHAR(255) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_name (name),
  UNIQUE KEY uq_categories_slug (slug)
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
  updated_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_recipes_user (user_id),
  KEY idx_recipes_category (category_id),
  KEY idx_recipes_created (created_at),
  FULLTEXT KEY ft_recipes_search (title, description),
  CONSTRAINT fk_recipes_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_recipes_category FOREIGN KEY (category_id)
    REFERENCES categories (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_recipes_servings CHECK (servings BETWEEN 1 AND 50)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Alapanyagok (közös törzsadat, minden recept ezekre hivatkozik)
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
  sort_order     SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (recipe_id, ingredient_id),
  KEY idx_recipe_ingredients_ingredient (ingredient_id),
  CONSTRAINT fk_ri_recipe FOREIGN KEY (recipe_id)
    REFERENCES recipes (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_ri_ingredient FOREIGN KEY (ingredient_id)
    REFERENCES ingredients (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_ri_quantity CHECK (quantity IS NULL OR quantity > 0)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Kedvencek: egy felhasználó egy receptet csak egyszer menthet
-- ---------------------------------------------------------------------
CREATE TABLE favorites (
  user_id     INT UNSIGNED NOT NULL,
  recipe_id   INT UNSIGNED NOT NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, recipe_id),
  KEY idx_favorites_recipe (recipe_id),
  CONSTRAINT fk_favorites_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_favorites_recipe FOREIGN KEY (recipe_id)
    REFERENCES recipes (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Értékelések: egy felhasználó egy receptet csak egyszer értékelhet (1–5)
-- ---------------------------------------------------------------------
CREATE TABLE ratings (
  user_id     INT UNSIGNED NOT NULL,
  recipe_id   INT UNSIGNED NOT NULL,
  score       TINYINT UNSIGNED NOT NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, recipe_id),
  KEY idx_ratings_recipe (recipe_id),
  CONSTRAINT fk_ratings_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_ratings_recipe FOREIGN KEY (recipe_id)
    REFERENCES recipes (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_ratings_score CHECK (score BETWEEN 1 AND 5)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Hozzászólások
-- ---------------------------------------------------------------------
CREATE TABLE comments (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  recipe_id   INT UNSIGNED NOT NULL,
  user_id     INT UNSIGNED NOT NULL,
  body        VARCHAR(1000) NOT NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_comments_recipe_created (recipe_id, created_at),
  KEY idx_comments_user (user_id),
  CONSTRAINT fk_comments_recipe FOREIGN KEY (recipe_id)
    REFERENCES recipes (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_comments_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Bevásárlólisták
-- ---------------------------------------------------------------------
CREATE TABLE shopping_lists (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id     INT UNSIGNED NOT NULL,
  name        VARCHAR(100) NOT NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_shopping_lists_user (user_id),
  CONSTRAINT fk_shopping_lists_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Bevásárlólista tételei
-- A nevet és mennyiséget lemásoljuk, így a lista akkor is megmarad,
-- ha a recept később megváltozik vagy törlődik. Saját tétel is felvehető.
-- ---------------------------------------------------------------------
CREATE TABLE shopping_list_items (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  shopping_list_id  INT UNSIGNED NOT NULL,
  ingredient_id     INT UNSIGNED NULL,
  name              VARCHAR(100) NOT NULL,
  quantity          DECIMAL(8,2) NULL,
  unit              VARCHAR(20)  NULL,
  is_checked        BOOLEAN      NOT NULL DEFAULT FALSE,
  sort_order        SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_sli_list (shopping_list_id),
  KEY idx_sli_ingredient (ingredient_id),
  CONSTRAINT fk_sli_list FOREIGN KEY (shopping_list_id)
    REFERENCES shopping_lists (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_sli_ingredient FOREIGN KEY (ingredient_id)
    REFERENCES ingredients (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;
