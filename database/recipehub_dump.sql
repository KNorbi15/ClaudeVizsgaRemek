-- MariaDB dump 10.19-11.4.14-MariaDB, for debian-linux-gnu (x86_64)
--
-- Host: localhost    Database: recipehub
-- ------------------------------------------------------
-- Server version	11.4.14-MariaDB-ubu2404

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*M!100616 SET @OLD_NOTE_VERBOSITY=@@NOTE_VERBOSITY, NOTE_VERBOSITY=0 */;

--
-- Current Database: `recipehub`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `recipehub` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci */;

USE `recipehub`;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `slug` varchar(60) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categories_name` (`name`),
  UNIQUE KEY `uq_categories_slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES
(1,'Leves','leves','Meleg és hideg levesek'),
(2,'Főétel','foetel','Húsos és vegetáriánus főételek'),
(3,'Főzelék','fozelek','Hagyományos magyar főzelékek'),
(4,'Tészta','teszta','Tésztaételek'),
(5,'Saláta','salata','Könnyű saláták'),
(6,'Desszert','desszert','Sütemények és édességek');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `comments`
--

DROP TABLE IF EXISTS `comments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `comments` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `recipe_id` int(10) unsigned NOT NULL,
  `user_id` int(10) unsigned NOT NULL,
  `body` varchar(1000) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_comments_recipe_created` (`recipe_id`,`created_at`),
  KEY `idx_comments_user` (`user_id`),
  CONSTRAINT `fk_comments_recipe` FOREIGN KEY (`recipe_id`) REFERENCES `recipes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_comments_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `comments`
--

LOCK TABLES `comments` WRITE;
/*!40000 ALTER TABLE `comments` DISABLE KEYS */;
INSERT INTO `comments` VALUES
(1,1,3,'Pont olyan, mint a nagymamámé! Csipetkével főztem.','2026-09-03 12:00:00'),
(2,1,4,'Én egy kis csípős paprikát is tettem bele, isteni lett.','2026-09-04 18:20:00'),
(3,2,3,'Nokedlivel tálaltam, a család imádta.','2026-09-07 19:10:00'),
(4,5,4,'Kicsit több fokhagymával még jobb.','2026-10-03 20:00:00'),
(5,8,2,'Diót is szórtam bele, nagyon finom lett!','2026-11-05 17:45:00');
/*!40000 ALTER TABLE `comments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `favorites`
--

DROP TABLE IF EXISTS `favorites`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `favorites` (
  `user_id` int(10) unsigned NOT NULL,
  `recipe_id` int(10) unsigned NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`user_id`,`recipe_id`),
  KEY `idx_favorites_recipe` (`recipe_id`),
  CONSTRAINT `fk_favorites_recipe` FOREIGN KEY (`recipe_id`) REFERENCES `recipes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_favorites_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `favorites`
--

LOCK TABLES `favorites` WRITE;
/*!40000 ALTER TABLE `favorites` DISABLE KEYS */;
INSERT INTO `favorites` VALUES
(2,5,'2026-11-30 17:15:19'),
(2,8,'2026-11-30 17:15:19'),
(3,1,'2026-11-30 17:15:19'),
(3,2,'2026-11-30 17:15:19'),
(3,8,'2026-11-30 17:15:19'),
(4,1,'2026-11-30 17:15:19'),
(4,5,'2026-11-30 17:15:19');
/*!40000 ALTER TABLE `favorites` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ingredients`
--

DROP TABLE IF EXISTS `ingredients`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ingredients` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_ingredients_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ingredients`
--

LOCK TABLES `ingredients` WRITE;
/*!40000 ALTER TABLE `ingredients` DISABLE KEYS */;
INSERT INTO `ingredients` VALUES
(28,'banán'),
(12,'bors'),
(5,'burgonya'),
(31,'citrom'),
(34,'csiperkegomba'),
(4,'csirkecomb'),
(19,'cukor'),
(22,'darált marhahús'),
(7,'fehérrépa'),
(26,'feta sajt'),
(2,'fokhagyma'),
(33,'kaliforniai paprika'),
(20,'kolbász'),
(13,'köménymag'),
(16,'liszt'),
(3,'marhalábszár'),
(14,'napraforgóolaj'),
(27,'olívaolaj'),
(9,'paradicsom'),
(23,'paradicsompüré'),
(24,'parmezán'),
(10,'pirospaprika-őrlemény'),
(6,'sárgarépa'),
(11,'só'),
(21,'spagetti'),
(30,'sütőpor'),
(18,'tej'),
(15,'tejföl'),
(17,'tojás'),
(25,'uborka'),
(29,'vaj'),
(1,'vöröshagyma'),
(32,'zöldborsó'),
(8,'zöldpaprika');
/*!40000 ALTER TABLE `ingredients` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ratings`
--

DROP TABLE IF EXISTS `ratings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ratings` (
  `user_id` int(10) unsigned NOT NULL,
  `recipe_id` int(10) unsigned NOT NULL,
  `score` tinyint(3) unsigned NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`user_id`,`recipe_id`),
  KEY `idx_ratings_recipe` (`recipe_id`),
  CONSTRAINT `fk_ratings_recipe` FOREIGN KEY (`recipe_id`) REFERENCES `recipes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_ratings_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_ratings_score` CHECK (`score` between 1 and 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ratings`
--

LOCK TABLES `ratings` WRITE;
/*!40000 ALTER TABLE `ratings` DISABLE KEYS */;
INSERT INTO `ratings` VALUES
(1,1,4,'2026-11-30 17:15:19','2026-11-30 17:15:19'),
(2,3,4,'2026-11-30 17:15:19','2026-11-30 17:15:19'),
(2,4,5,'2026-11-30 17:15:19','2026-11-30 17:15:19'),
(2,5,4,'2026-11-30 17:15:19','2026-11-30 17:15:19'),
(2,8,5,'2026-11-30 17:15:19','2026-11-30 17:15:19'),
(3,1,5,'2026-11-30 17:15:19','2026-11-30 17:15:19'),
(3,2,4,'2026-11-30 17:15:19','2026-11-30 17:15:19'),
(3,4,4,'2026-11-30 17:15:19','2026-11-30 17:15:19'),
(3,8,5,'2026-11-30 17:15:19','2026-11-30 17:15:19'),
(4,1,5,'2026-11-30 17:15:19','2026-11-30 17:15:19'),
(4,2,5,'2026-11-30 17:15:19','2026-11-30 17:15:19'),
(4,5,3,'2026-11-30 17:15:19','2026-11-30 17:15:19');
/*!40000 ALTER TABLE `ratings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `recipe_ingredients`
--

DROP TABLE IF EXISTS `recipe_ingredients`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `recipe_ingredients` (
  `recipe_id` int(10) unsigned NOT NULL,
  `ingredient_id` int(10) unsigned NOT NULL,
  `quantity` decimal(8,2) DEFAULT NULL,
  `unit` varchar(20) DEFAULT NULL,
  `note` varchar(100) DEFAULT NULL,
  `sort_order` smallint(5) unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`recipe_id`,`ingredient_id`),
  KEY `idx_recipe_ingredients_ingredient` (`ingredient_id`),
  CONSTRAINT `fk_ri_ingredient` FOREIGN KEY (`ingredient_id`) REFERENCES `ingredients` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_ri_recipe` FOREIGN KEY (`recipe_id`) REFERENCES `recipes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_ri_quantity` CHECK (`quantity` is null or `quantity` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `recipe_ingredients`
--

LOCK TABLES `recipe_ingredients` WRITE;
/*!40000 ALTER TABLE `recipe_ingredients` DISABLE KEYS */;
INSERT INTO `recipe_ingredients` VALUES
(1,1,2.00,'db','apróra vágva',2),
(1,3,600.00,'g','kockára vágva',1),
(1,5,500.00,'g','kockára vágva',3),
(1,6,2.00,'db',NULL,4),
(1,7,1.00,'db',NULL,5),
(1,10,2.00,'ek',NULL,6),
(1,11,NULL,NULL,'ízlés szerint',9),
(1,12,NULL,NULL,'ízlés szerint',10),
(1,13,1.00,'tk',NULL,7),
(1,14,2.00,'ek',NULL,8),
(2,1,1.00,'db',NULL,2),
(2,4,1000.00,'g',NULL,1),
(2,8,1.00,'db',NULL,5),
(2,9,1.00,'db',NULL,4),
(2,10,1.00,'ek',NULL,3),
(2,11,NULL,NULL,'ízlés szerint',9),
(2,14,2.00,'ek',NULL,8),
(2,15,200.00,'g',NULL,6),
(2,16,1.00,'ek',NULL,7),
(3,1,1.00,'db',NULL,3),
(3,8,800.00,'g',NULL,1),
(3,9,400.00,'g',NULL,2),
(3,10,1.00,'tk',NULL,6),
(3,11,NULL,NULL,'ízlés szerint',7),
(3,14,2.00,'ek',NULL,5),
(3,20,150.00,'g',NULL,4),
(4,11,1.00,'csipet',NULL,6),
(4,14,2.00,'ek','a sütéshez',5),
(4,16,250.00,'g',NULL,1),
(4,17,2.00,'db',NULL,3),
(4,18,500.00,'ml',NULL,2),
(4,19,1.00,'ek',NULL,4),
(5,1,1.00,'db',NULL,3),
(5,2,2.00,'gerezd',NULL,4),
(5,6,1.00,'db','lereszelve',5),
(5,21,400.00,'g',NULL,1),
(5,22,500.00,'g',NULL,2),
(5,23,200.00,'g',NULL,6),
(5,24,50.00,'g','tálaláshoz',8),
(5,27,2.00,'ek',NULL,7),
(6,1,0.50,'db','lilahagyma is jó',4),
(6,9,2.00,'db',NULL,2),
(6,25,1.00,'db',NULL,1),
(6,26,100.00,'g',NULL,5),
(6,27,3.00,'ek',NULL,6),
(6,33,1.00,'db',NULL,3),
(7,11,NULL,NULL,'ízlés szerint',6),
(7,16,2.00,'ek',NULL,3),
(7,18,300.00,'ml',NULL,4),
(7,19,1.00,'tk',NULL,5),
(7,29,30.00,'g',NULL,2),
(7,32,500.00,'g',NULL,1),
(8,16,200.00,'g',NULL,2),
(8,17,1.00,'db',NULL,5),
(8,19,100.00,'g',NULL,4),
(8,28,3.00,'db','túlérett',1),
(8,29,80.00,'g','olvasztva',3),
(8,30,1.00,'tk',NULL,6);
/*!40000 ALTER TABLE `recipe_ingredients` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `recipes`
--

DROP TABLE IF EXISTS `recipes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `recipes` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int(10) unsigned NOT NULL,
  `category_id` int(10) unsigned NOT NULL,
  `title` varchar(150) NOT NULL,
  `description` varchar(1000) NOT NULL,
  `instructions` text NOT NULL,
  `prep_time_minutes` smallint(5) unsigned NOT NULL DEFAULT 0,
  `cook_time_minutes` smallint(5) unsigned NOT NULL DEFAULT 0,
  `servings` tinyint(3) unsigned NOT NULL DEFAULT 4,
  `difficulty` enum('easy','medium','hard') NOT NULL DEFAULT 'medium',
  `image_url` varchar(500) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_recipes_user` (`user_id`),
  KEY `idx_recipes_category` (`category_id`),
  KEY `idx_recipes_created` (`created_at`),
  FULLTEXT KEY `ft_recipes_search` (`title`,`description`),
  CONSTRAINT `fk_recipes_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_recipes_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_recipes_servings` CHECK (`servings` between 1 and 50)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `recipes`
--

LOCK TABLES `recipes` WRITE;
/*!40000 ALTER TABLE `recipes` DISABLE KEYS */;
INSERT INTO `recipes` VALUES
(1,2,1,'Gulyásleves','Klasszikus, laktató magyar gulyásleves marhahússal és csipetkével vagy anélkül.','A hagymát apróra vágjuk és az olajon üvegesre pároljuk.\nHozzáadjuk a kockára vágott húst, és fehéredésig pirítjuk.\nLehúzzuk a tűzről, megszórjuk pirospaprikával, majd felöntjük vízzel.\nSóval, borssal, köménymaggal fűszerezzük, és fedő alatt puhára főzzük.\nHozzáadjuk a felkockázott zöldségeket és a burgonyát, és készre főzzük.',25,120,6,'medium',NULL,'2026-09-01 10:00:00','2026-11-30 17:15:19'),
(2,2,2,'Paprikás csirke','Krémes, tejfölös paprikás csirke, galuskával az igazi.','A hagymát az olajon megdinszteljük.\nHozzáadjuk a csirkecombokat, és körbepirítjuk.\nMegszórjuk pirospaprikával, hozzáadjuk a paradicsomot és a paprikát, kevés vízzel felöntjük.\nFedő alatt puhára pároljuk.\nA tejfölt csomómentesre keverjük a liszttel, és besűrítjük vele a szaftot.',15,50,4,'easy',NULL,'2026-09-05 12:00:00','2026-11-30 17:15:19'),
(3,4,2,'Lecsó kolbásszal','Nyári kedvenc: paprika, paradicsom és hagyma, egy kis kolbásszal.','A hagymát karikára vágva megpároljuk az olajon.\nHozzáadjuk a felkarikázott kolbászt, és kicsit kisütjük.\nBeletesszük a csíkokra vágott paprikát, majd a paradicsomot.\nSóval, pirospaprikával ízesítjük, és addig főzzük, míg a levét nagyrészt elfövi.',15,30,4,'easy',NULL,'2026-09-10 18:30:00','2026-11-30 17:15:19'),
(4,4,6,'Palacsinta','Vékony, hajlékony palacsinta alaprecept, bármilyen töltelékkel.','A tojást, tejet, lisztet, cukrot és egy csipet sót csomómentes tésztává keverjük.\nFél órát pihentetjük.\nForró, kiolajozott serpenyőben vékonyra kisütjük.\nÍzlés szerint töltjük.',10,30,4,'easy',NULL,'2026-09-15 09:00:00','2026-11-30 17:15:19'),
(5,3,4,'Spagetti bolognese','Gazdag, paradicsomos húsraguval készült olasz klasszikus.','A hagymát és a fokhagymát olívaolajon megpároljuk.\nHozzáadjuk a darált húst, és morzsásra pirítjuk.\nBeletesszük a reszelt sárgarépát és a paradicsompürét, majd 30 percig főzzük.\nKözben a spagettit sós vízben kifőzzük.\nParmezánnal tálaljuk.',15,45,4,'medium',NULL,'2026-10-01 19:00:00','2026-11-30 17:15:19'),
(6,3,5,'Görög saláta','Friss saláta uborkával, paradicsommal, paprikával és feta sajttal.','A zöldségeket nagyobb darabokra vágjuk.\nA hagymát vékony karikákra szeleteljük.\nÖsszekeverjük, megszórjuk a morzsolt fetával.\nOlívaolajjal, sóval, borssal ízesítjük.',15,0,2,'easy',NULL,'2026-10-12 13:00:00','2026-11-30 17:15:19'),
(7,2,3,'Zöldborsófőzelék','Édeskés, selymes főzelék, ahogy a menzán sosem volt ilyen jó.','A vajon megpirítjuk a lisztet világosra.\nHozzáadjuk a zöldborsót, és felöntjük tejjel.\nCukorral, sóval ízesítjük.\nNéhány perc alatt sűrűre főzzük.',5,20,4,'easy',NULL,'2026-10-20 11:00:00','2026-11-30 17:15:19'),
(8,4,6,'Banánkenyér','Puha, nedves banánkenyér a túlérett banánok megmentésére.','A banánt villával összetörjük.\nHozzákeverjük az olvasztott vajat, a cukrot és a tojást.\nBeleforgatjuk a sütőporos lisztet.\nSütőpapírral bélelt formában 175 °C-on kb. 55 percig sütjük.',15,55,8,'easy',NULL,'2026-11-02 16:00:00','2026-11-30 17:15:19');
/*!40000 ALTER TABLE `recipes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `token_hash` char(64) NOT NULL,
  `user_id` int(10) unsigned NOT NULL,
  `expires_at` datetime NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`token_hash`),
  KEY `idx_sessions_user` (`user_id`),
  KEY `idx_sessions_expires` (`expires_at`),
  CONSTRAINT `fk_sessions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shopping_list_items`
--

DROP TABLE IF EXISTS `shopping_list_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `shopping_list_items` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `shopping_list_id` int(10) unsigned NOT NULL,
  `ingredient_id` int(10) unsigned DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `quantity` decimal(8,2) DEFAULT NULL,
  `unit` varchar(20) DEFAULT NULL,
  `is_checked` tinyint(1) NOT NULL DEFAULT 0,
  `sort_order` smallint(5) unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_sli_list` (`shopping_list_id`),
  KEY `idx_sli_ingredient` (`ingredient_id`),
  CONSTRAINT `fk_sli_ingredient` FOREIGN KEY (`ingredient_id`) REFERENCES `ingredients` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_sli_list` FOREIGN KEY (`shopping_list_id`) REFERENCES `shopping_lists` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shopping_list_items`
--

LOCK TABLES `shopping_list_items` WRITE;
/*!40000 ALTER TABLE `shopping_list_items` DISABLE KEYS */;
INSERT INTO `shopping_list_items` VALUES
(1,1,3,'marhalábszár',600.00,'g',1,1),
(2,1,1,'vöröshagyma',2.00,'db',0,2),
(3,1,5,'burgonya',500.00,'g',0,3),
(4,1,6,'sárgarépa',2.00,'db',0,4),
(5,1,NULL,'kenyér a leveshez',1.00,'db',0,5);
/*!40000 ALTER TABLE `shopping_list_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shopping_lists`
--

DROP TABLE IF EXISTS `shopping_lists`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `shopping_lists` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int(10) unsigned NOT NULL,
  `name` varchar(100) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_shopping_lists_user` (`user_id`),
  CONSTRAINT `fk_shopping_lists_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shopping_lists`
--

LOCK TABLES `shopping_lists` WRITE;
/*!40000 ALTER TABLE `shopping_lists` DISABLE KEYS */;
INSERT INTO `shopping_lists` VALUES
(1,3,'Gulyásleves hétvégére','2026-11-30 17:15:19');
/*!40000 ALTER TABLE `shopping_lists` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password_hash` char(60) NOT NULL,
  `display_name` varchar(100) DEFAULT NULL,
  `bio` varchar(500) DEFAULT NULL,
  `avatar_url` varchar(500) DEFAULT NULL,
  `role` enum('user','admin') NOT NULL DEFAULT 'user',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_username` (`username`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES
(1,'admin','admin@example.com','$2b$10$p0k7nfFSrzex.sBPUTQey.zrlUYlBalAGXRHrsrXrfn.kK6yb2rcu','RecipeHub Admin','Az oldal moderátora.',NULL,'admin',1,'2026-11-30 17:15:19','2026-11-30 17:15:19'),
(2,'kovacsanna','anna@example.com','$2b$10$p0k7nfFSrzex.sBPUTQey.zrlUYlBalAGXRHrsrXrfn.kK6yb2rcu','Kovács Anna','Imádom a hagyományos magyar konyhát.',NULL,'user',1,'2026-11-30 17:15:19','2026-11-30 17:15:19'),
(3,'szabopeter','peter@example.com','$2b$10$p0k7nfFSrzex.sBPUTQey.zrlUYlBalAGXRHrsrXrfn.kK6yb2rcu','Szabó Péter','Hétvégi hobbiszakács, főleg tészták.',NULL,'user',1,'2026-11-30 17:15:19','2026-11-30 17:15:19'),
(4,'nagyeszter','eszter@example.com','$2b$10$p0k7nfFSrzex.sBPUTQey.zrlUYlBalAGXRHrsrXrfn.kK6yb2rcu','Nagy Eszter','Édességek és gyors vacsorák.',NULL,'user',1,'2026-11-30 17:15:19','2026-11-30 17:15:19');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*M!100616 SET NOTE_VERBOSITY=@OLD_NOTE_VERBOSITY */;

-- Dump completed
