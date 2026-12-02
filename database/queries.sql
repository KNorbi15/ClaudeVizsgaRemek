-- =====================================================================
-- ReceptTár – összetettebb példalekérdezések
-- Ezek mintaként szolgálnak a backendhez és a vizsgán való bemutatáshoz.
-- Az API-ban a konkrét értékek helyére ? paraméter kerül (SQL injection ellen).
-- =====================================================================

USE recipehub;

-- 1) Receptlista szerzővel, kategóriával, átlagos értékeléssel és kedvencszámmal
--    (a főoldal és a böngésző oldal kártyáihoz)
SELECT
  r.id,
  r.title,
  c.name                              AS category,
  u.username                          AS author,
  r.prep_time_minutes + r.cook_time_minutes AS total_minutes,
  ROUND(AVG(rv.score), 1)             AS avg_rating,      -- az AVG a NULL-t kihagyja
  COUNT(DISTINCT rv.id, rv.score)     AS rating_count,    -- csak ahol van csillag
  COUNT(DISTINCT f.user_id)           AS favorite_count
FROM recipes r
JOIN categories c      ON c.id = r.category_id
JOIN users u           ON u.id = r.user_id
LEFT JOIN reviews rv   ON rv.recipe_id = r.id
LEFT JOIN favorites f  ON f.recipe_id = r.id
GROUP BY r.id, r.title, c.name, u.username, r.prep_time_minutes, r.cook_time_minutes
ORDER BY r.created_at DESC
LIMIT 12 OFFSET 0;

-- 2) A legjobbra értékelt receptek (legalább 2 értékeléssel)
SELECT r.id, r.title, ROUND(AVG(rv.score), 2) AS avg_rating, COUNT(rv.score) AS rating_count
FROM recipes r
JOIN reviews rv ON rv.recipe_id = r.id
GROUP BY r.id, r.title
HAVING COUNT(rv.score) >= 2
ORDER BY avg_rating DESC, rating_count DESC;

-- 3) Alapanyagkereső: mely receptekhez van meg a legtöbb hozzávaló?
--    Példa: otthon van vöröshagyma (1), paradicsom (9), zöldpaprika (8), olaj (14).
SELECT
  r.id,
  r.title,
  COUNT(*)                                    AS matched_ingredients,
  (SELECT COUNT(*) FROM recipe_ingredients x WHERE x.recipe_id = r.id) AS total_ingredients
FROM recipes r
JOIN recipe_ingredients ri ON ri.recipe_id = r.id
WHERE ri.ingredient_id IN (1, 9, 8, 14)
GROUP BY r.id, r.title
ORDER BY matched_ingredients DESC, total_ingredients ASC;

-- 4) Adagkalkulátor: a Gulyásleves (id = 1) hozzávalói 6 helyett 3 főre
SELECT
  i.name,
  ri.quantity                                        AS original_quantity,
  ROUND(ri.quantity * 3 / r.servings, 2)             AS scaled_quantity,
  ri.unit,
  ri.note
FROM recipe_ingredients ri
JOIN ingredients i ON i.id = ri.ingredient_id
JOIN recipes r     ON r.id = ri.recipe_id
WHERE ri.recipe_id = 1
ORDER BY ri.sort_order;

-- 5) Kategóriák receptszámmal (a LEFT JOIN miatt az üres kategória is megjelenik)
SELECT c.id, c.name, COUNT(r.id) AS recipe_count
FROM categories c
LEFT JOIN recipes r ON r.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.name;

-- 6) Felhasználói statisztika: hány receptje van, és milyen értékeléseket kapott
SELECT
  u.id,
  u.username,
  COUNT(DISTINCT r.id)        AS recipe_count,
  ROUND(AVG(rv.score), 2)     AS avg_received_rating
FROM users u
LEFT JOIN recipes r  ON r.user_id = u.id
LEFT JOIN reviews rv ON rv.recipe_id = r.id
GROUP BY u.id, u.username
ORDER BY recipe_count DESC;

-- 7) Szöveges keresés a címben és a leírásban (ugyanígy keres az API is)
SELECT id, title
FROM recipes
WHERE title LIKE '%paprika%' OR description LIKE '%paprika%'
ORDER BY title;

-- 9) Egy recept hozzászólásai (csak azok a vélemények, amelyekben van szöveg)
SELECT u.username, rv.score, rv.body, rv.created_at
FROM reviews rv
JOIN users u ON u.id = rv.user_id
WHERE rv.recipe_id = 1 AND rv.body IS NOT NULL
ORDER BY rv.created_at;

-- 8) Egy felhasználó kedvencei a mentés dátumával (id = 3, Szabó Péter)
SELECT r.id, r.title, f.created_at AS saved_at
FROM favorites f
JOIN recipes r ON r.id = f.recipe_id
WHERE f.user_id = 3
ORDER BY f.created_at DESC;
