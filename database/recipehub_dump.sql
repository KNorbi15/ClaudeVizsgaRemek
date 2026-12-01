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
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;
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
(5,8,2,'Diót is szórtam bele, nagyon finom lett!','2026-11-05 17:45:00'),
(6,9,3,'Egyszerű és gyors, pont erre volt szükségem.','2026-09-04 19:00:00'),
(7,11,1,'Ez lett a kedvencem!','2026-09-07 12:00:00'),
(8,13,1,'Duplán csináltam, másnap is ettük.','2026-09-12 14:00:00'),
(9,15,1,'Pontos recept, minden elsőre sikerült.','2026-09-14 14:00:00'),
(10,16,3,'A család kérte, hogy legközelebb is ezt főzzem.','2026-09-20 10:00:00'),
(11,20,4,'Kezdőként is meg tudtam csinálni.','2026-09-27 10:00:00'),
(12,30,4,'Ez lett a kedvencem!','2026-10-15 10:00:00'),
(13,36,1,'Egyszerű és gyors, pont erre volt szükségem.','2026-10-26 15:00:00'),
(14,41,1,'Elkészítettem, nagyon finom lett!','2026-11-06 13:00:00'),
(15,42,1,'A család kérte, hogy legközelebb is ezt főzzem.','2026-11-10 16:00:00'),
(16,45,2,'Ez lett a kedvencem!','2026-11-13 18:00:00'),
(17,51,2,'Pontos recept, minden elsőre sikerült.','2026-11-24 12:00:00');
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
(1,9,'2026-11-30 19:14:38'),
(1,10,'2026-11-30 19:14:38'),
(1,31,'2026-11-30 19:14:38'),
(1,32,'2026-11-30 19:14:38'),
(1,33,'2026-11-30 19:14:38'),
(1,42,'2026-11-30 19:14:38'),
(1,46,'2026-11-30 19:14:38'),
(1,49,'2026-11-30 19:14:38'),
(1,51,'2026-11-30 19:14:38'),
(1,52,'2026-11-30 19:14:38'),
(2,5,'2026-11-30 19:14:38'),
(2,8,'2026-11-30 19:14:38'),
(2,12,'2026-11-30 19:14:38'),
(2,36,'2026-11-30 19:14:38'),
(3,1,'2026-11-30 19:14:38'),
(3,2,'2026-11-30 19:14:38'),
(3,8,'2026-11-30 19:14:38'),
(3,41,'2026-11-30 19:14:38'),
(3,47,'2026-11-30 19:14:38'),
(4,1,'2026-11-30 19:14:38'),
(4,5,'2026-11-30 19:14:38'),
(4,26,'2026-11-30 19:14:38');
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
) ENGINE=InnoDB AUTO_INCREMENT=110 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ingredients`
--

LOCK TABLES `ingredients` WRITE;
/*!40000 ALTER TABLE `ingredients` DISABLE KEYS */;
INSERT INTO `ingredients` VALUES
(103,'alma'),
(62,'arborio rizs'),
(107,'babapiskóta'),
(38,'babérlevél'),
(28,'banán'),
(83,'bazsalikom'),
(46,'betűtészta'),
(54,'borjúszelet'),
(12,'bors'),
(95,'bulgur'),
(5,'burgonya'),
(41,'cérnametélt'),
(61,'chili'),
(31,'citrom'),
(93,'csemegeuborka'),
(34,'csiperkegomba'),
(4,'csirkecomb'),
(90,'csirkemell'),
(19,'cukor'),
(86,'darált mák'),
(22,'darált marhahús'),
(49,'darált sertéshús'),
(99,'dió'),
(48,'ecet'),
(64,'egész csirke'),
(106,'élesztő'),
(101,'étcsokoládé'),
(44,'fahéj'),
(7,'fehérrépa'),
(75,'fejes káposzta'),
(84,'fenyőmag'),
(26,'feta sajt'),
(2,'fokhagyma'),
(66,'főzőtök'),
(37,'füstölt csülök'),
(52,'füstölt hús'),
(74,'füstölt szalonna'),
(104,'gesztenyemassza'),
(77,'guanciale'),
(60,'hámozott paradicsom konzerv'),
(98,'kakaópor'),
(33,'kaliforniai paprika'),
(67,'kapor'),
(109,'kávé'),
(91,'kenyér'),
(76,'kockatészta'),
(20,'kolbász'),
(13,'köménymag'),
(59,'kukorica konzerv'),
(80,'lasagne tésztalap'),
(47,'lencse'),
(94,'lilahagyma'),
(16,'liszt'),
(92,'majonéz'),
(3,'marhalábszár'),
(108,'mascarpone'),
(43,'meggy'),
(96,'menta'),
(85,'metélt'),
(81,'mozzarella'),
(70,'mustár'),
(14,'napraforgóolaj'),
(27,'olívaolaj'),
(9,'paradicsom'),
(45,'paradicsomlé'),
(23,'paradicsompüré'),
(24,'parmezán'),
(79,'pecorino romano'),
(82,'penne'),
(42,'petrezselyem'),
(10,'pirospaprika-őrlemény'),
(35,'ponty'),
(87,'porcukor'),
(102,'réteslap'),
(50,'rizs'),
(89,'római saláta'),
(65,'rozmaring'),
(105,'rum'),
(71,'sárgaborsó'),
(6,'sárgarépa'),
(51,'savanyú káposzta'),
(53,'sertészsír'),
(11,'só'),
(21,'spagetti'),
(69,'spenót'),
(30,'sütőpor'),
(72,'széles metélt'),
(36,'tarkabab'),
(73,'tehéntúró'),
(18,'tej'),
(15,'tejföl'),
(100,'tejszín'),
(17,'tojás'),
(78,'tojássárgája'),
(56,'tölteni való paprika'),
(57,'trappista sajt'),
(39,'tyúk'),
(25,'uborka'),
(97,'újhagyma'),
(29,'vaj'),
(88,'vaníliás cukor'),
(68,'virsli'),
(58,'vörösbab konzerv'),
(1,'vöröshagyma'),
(40,'zeller'),
(32,'zöldborsó'),
(8,'zöldpaprika'),
(63,'zöldségalaplé'),
(55,'zsemlemorzsa');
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
(1,1,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,13,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,14,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,16,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,17,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,21,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,22,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,24,3,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,25,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,27,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,29,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,30,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,34,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,35,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,36,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,37,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,40,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,41,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,42,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,45,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,46,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,47,3,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(1,52,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(2,3,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(2,4,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(2,5,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(2,8,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(2,14,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(2,21,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(2,22,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(2,24,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(2,29,3,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(2,30,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(2,35,3,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(2,36,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(2,37,3,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(2,40,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(2,41,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(2,45,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(2,47,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(2,50,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(2,51,3,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(3,1,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(3,2,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(3,4,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(3,8,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(3,13,3,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(3,16,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(3,18,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(3,21,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(3,24,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(3,25,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(3,31,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(3,35,3,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(3,41,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(3,46,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(3,51,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(3,52,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(4,1,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(4,2,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(4,5,3,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(4,11,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(4,14,3,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(4,15,3,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(4,16,4,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(4,20,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(4,22,3,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(4,23,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(4,26,3,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(4,30,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(4,31,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(4,34,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(4,36,3,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(4,37,5,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(4,40,3,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(4,46,5,'2026-11-30 19:14:38','2026-11-30 19:14:38');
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
(8,30,1.00,'tk',NULL,6),
(9,1,3.00,'db',NULL,2),
(9,8,2.00,'db',NULL,4),
(9,9,1.00,'db',NULL,5),
(9,10,3.00,'ek',NULL,3),
(9,11,NULL,NULL,'ízlés szerint',6),
(9,35,1500.00,'g','szeletelve',1),
(10,1,1.00,'db',NULL,6),
(10,6,2.00,'db',NULL,4),
(10,7,1.00,'db',NULL,5),
(10,15,200.00,'g','tálaláshoz',9),
(10,16,2.00,'ek',NULL,8),
(10,20,150.00,'g',NULL,3),
(10,36,300.00,'g','beáztatva',1),
(10,37,500.00,'g',NULL,2),
(10,38,2.00,'db',NULL,7),
(11,1,1.00,'db','héjastul',5),
(11,2,2.00,'gerezd',NULL,6),
(11,6,3.00,'db',NULL,2),
(11,7,2.00,'db',NULL,3),
(11,11,NULL,NULL,'ízlés szerint',8),
(11,12,NULL,NULL,'egész borsként',9),
(11,39,1500.00,'g',NULL,1),
(11,40,0.50,'db',NULL,4),
(11,41,200.00,'g',NULL,7),
(12,1,1.00,'db',NULL,2),
(12,11,NULL,NULL,'ízlés szerint',7),
(12,15,200.00,'g',NULL,5),
(12,16,2.00,'ek',NULL,4),
(12,29,30.00,'g',NULL,3),
(12,34,500.00,'g',NULL,1),
(12,42,1.00,'csokor',NULL,6),
(13,15,200.00,'g',NULL,4),
(13,16,1.00,'ek',NULL,5),
(13,19,100.00,'g',NULL,2),
(13,43,500.00,'g','magozva',1),
(13,44,1.00,'rúd',NULL,3),
(14,11,NULL,NULL,'ízlés szerint',6),
(14,16,2.00,'ek',NULL,3),
(14,19,2.00,'ek',NULL,4),
(14,29,20.00,'g',NULL,2),
(14,45,1000.00,'ml',NULL,1),
(14,46,80.00,'g',NULL,5),
(15,6,2.00,'db',NULL,2),
(15,14,2.00,'ek',NULL,7),
(15,16,2.00,'ek',NULL,5),
(15,20,150.00,'g',NULL,3),
(15,38,2.00,'db',NULL,4),
(15,47,300.00,'g',NULL,1),
(15,48,2.00,'ek',NULL,6),
(16,1,1.00,'db',NULL,3),
(16,5,600.00,'g',NULL,1),
(16,6,1.00,'db',NULL,2),
(16,10,1.00,'ek',NULL,4),
(16,13,1.00,'tk',NULL,5),
(16,15,150.00,'g',NULL,6),
(17,1,1.00,'db',NULL,4),
(17,10,2.00,'ek',NULL,6),
(17,15,200.00,'g',NULL,7),
(17,49,800.00,'g',NULL,1),
(17,50,150.00,'g',NULL,2),
(17,51,1500.00,'g',NULL,3),
(17,52,300.00,'g',NULL,5),
(18,5,1500.00,'g',NULL,1),
(18,15,400.00,'g',NULL,4),
(18,17,6.00,'db',NULL,2),
(18,20,200.00,'g',NULL,3),
(18,29,30.00,'g',NULL,5),
(19,1,3.00,'db',NULL,2),
(19,3,1000.00,'g',NULL,1),
(19,8,1.00,'db',NULL,5),
(19,9,1.00,'db',NULL,4),
(19,10,2.00,'ek',NULL,3),
(19,11,NULL,NULL,'ízlés szerint',7),
(19,53,2.00,'ek',NULL,6),
(20,14,500.00,'ml','a sütéshez',5),
(20,16,100.00,'g',NULL,2),
(20,17,2.00,'db',NULL,3),
(20,31,1.00,'db',NULL,6),
(20,54,600.00,'g',NULL,1),
(20,55,150.00,'g',NULL,4),
(21,16,2.00,'ek',NULL,7),
(21,17,1.00,'db',NULL,4),
(21,19,3.00,'ek',NULL,6),
(21,45,1000.00,'ml',NULL,5),
(21,49,600.00,'g',NULL,2),
(21,50,100.00,'g',NULL,3),
(21,56,10.00,'db',NULL,1),
(22,14,500.00,'ml','a sütéshez',5),
(22,16,80.00,'g',NULL,2),
(22,17,3.00,'db',NULL,3),
(22,55,150.00,'g',NULL,4),
(22,57,500.00,'g',NULL,1),
(23,1,1.00,'db',NULL,5),
(23,2,3.00,'gerezd',NULL,6),
(23,22,600.00,'g',NULL,1),
(23,33,1.00,'db',NULL,7),
(23,58,400.00,'g',NULL,2),
(23,59,300.00,'g',NULL,3),
(23,60,400.00,'g',NULL,4),
(23,61,1.00,'tk',NULL,8),
(24,1,1.00,'db',NULL,3),
(24,24,60.00,'g',NULL,6),
(24,29,50.00,'g',NULL,5),
(24,34,400.00,'g',NULL,2),
(24,62,300.00,'g',NULL,1),
(24,63,1000.00,'ml',NULL,4),
(25,1,2.00,'db',NULL,2),
(25,4,800.00,'g',NULL,1),
(25,10,1.00,'ek',NULL,3),
(25,15,300.00,'g',NULL,4),
(25,16,250.00,'g','a palacsintához',5),
(25,17,2.00,'db',NULL,7),
(25,18,500.00,'ml',NULL,6),
(26,2,1.00,'fej',NULL,4),
(26,5,800.00,'g',NULL,2),
(26,6,3.00,'db',NULL,3),
(26,11,NULL,NULL,'ízlés szerint',7),
(26,27,3.00,'ek',NULL,6),
(26,64,1600.00,'g',NULL,1),
(26,65,2.00,'ág',NULL,5),
(27,15,200.00,'g',NULL,3),
(27,16,2.00,'ek',NULL,4),
(27,19,1.00,'tk',NULL,6),
(27,48,1.00,'ek',NULL,5),
(27,66,1000.00,'g','gyalulva',1),
(27,67,1.00,'csokor',NULL,2),
(28,5,1000.00,'g',NULL,1),
(28,10,1.00,'tk',NULL,4),
(28,15,150.00,'g',NULL,5),
(28,16,2.00,'ek',NULL,3),
(28,38,2.00,'db',NULL,2),
(28,68,4.00,'pár','tálaláshoz',6),
(29,2,2.00,'gerezd',NULL,5),
(29,16,2.00,'ek',NULL,4),
(29,17,4.00,'db','tálaláshoz',6),
(29,18,300.00,'ml',NULL,2),
(29,29,30.00,'g',NULL,3),
(29,69,500.00,'g','mirelit',1),
(30,1,1.00,'db',NULL,2),
(30,14,2.00,'ek',NULL,7),
(30,16,2.00,'ek',NULL,4),
(30,38,2.00,'db',NULL,3),
(30,47,400.00,'g',NULL,1),
(30,48,1.00,'ek',NULL,6),
(30,70,1.00,'tk',NULL,5),
(31,1,2.00,'db',NULL,2),
(31,11,NULL,NULL,'ízlés szerint',4),
(31,12,NULL,NULL,'ízlés szerint',5),
(31,14,3.00,'ek',NULL,3),
(31,71,400.00,'g','beáztatva',1),
(32,11,NULL,NULL,'ízlés szerint',5),
(32,15,300.00,'g',NULL,3),
(32,72,500.00,'g',NULL,1),
(32,73,500.00,'g',NULL,2),
(32,74,200.00,'g',NULL,4),
(33,12,NULL,NULL,'bőven',5),
(33,14,4.00,'ek',NULL,4),
(33,19,1.00,'ek',NULL,3),
(33,75,1000.00,'g',NULL,1),
(33,76,400.00,'g',NULL,2),
(34,12,NULL,NULL,'frissen őrölve',5),
(34,21,400.00,'g',NULL,1),
(34,77,150.00,'g','vagy pancetta',2),
(34,78,4.00,'db',NULL,3),
(34,79,80.00,'g',NULL,4),
(35,1,1.00,'db',NULL,4),
(35,16,60.00,'g',NULL,6),
(35,18,700.00,'ml',NULL,7),
(35,22,700.00,'g',NULL,2),
(35,23,400.00,'g',NULL,3),
(35,29,60.00,'g',NULL,5),
(35,80,250.00,'g',NULL,1),
(35,81,200.00,'g',NULL,8),
(36,2,1.00,'gerezd',NULL,5),
(36,24,50.00,'g',NULL,4),
(36,27,100.00,'ml',NULL,6),
(36,82,400.00,'g',NULL,1),
(36,83,2.00,'csokor',NULL,2),
(36,84,40.00,'g',NULL,3),
(37,2,3.00,'gerezd',NULL,3),
(37,27,3.00,'ek',NULL,5),
(37,42,0.50,'csokor',NULL,6),
(37,60,800.00,'g',NULL,2),
(37,61,1.00,'db','szárított',4),
(37,82,400.00,'g',NULL,1),
(38,29,40.00,'g',NULL,5),
(38,85,400.00,'g',NULL,1),
(38,86,150.00,'g',NULL,2),
(38,87,80.00,'g',NULL,3),
(38,88,1.00,'csomag',NULL,4),
(39,2,4.00,'gerezd',NULL,2),
(39,21,200.00,'g',NULL,1),
(39,27,5.00,'ek',NULL,3),
(39,42,0.50,'csokor',NULL,5),
(39,61,0.50,'tk','pehely',4),
(40,2,1.00,'gerezd',NULL,7),
(40,24,40.00,'g',NULL,4),
(40,31,0.50,'db',NULL,6),
(40,89,1.00,'fej',NULL,1),
(40,90,300.00,'g',NULL,2),
(40,91,2.00,'szelet',NULL,3),
(40,92,3.00,'ek',NULL,5),
(41,9,3.00,'db',NULL,1),
(41,11,NULL,NULL,'ízlés szerint',5),
(41,27,3.00,'ek',NULL,4),
(41,81,250.00,'g',NULL,2),
(41,83,1.00,'csokor',NULL,3),
(42,2,1.00,'gerezd',NULL,3),
(42,10,0.50,'tk',NULL,4),
(42,11,NULL,NULL,'ízlés szerint',5),
(42,15,200.00,'g',NULL,2),
(42,25,2.00,'db',NULL,1),
(43,5,1000.00,'g',NULL,1),
(43,17,4.00,'db',NULL,2),
(43,70,1.00,'tk',NULL,6),
(43,92,200.00,'g',NULL,5),
(43,93,4.00,'db',NULL,3),
(43,94,1.00,'db',NULL,4),
(44,9,2.00,'db',NULL,4),
(44,27,4.00,'ek',NULL,7),
(44,31,1.00,'db',NULL,6),
(44,42,2.00,'csokor',NULL,2),
(44,95,100.00,'g',NULL,1),
(44,96,0.50,'csokor',NULL,3),
(44,97,3.00,'szál',NULL,5),
(45,16,200.00,'g',NULL,3),
(45,17,8.00,'db',NULL,1),
(45,18,500.00,'ml',NULL,6),
(45,19,250.00,'g',NULL,2),
(45,98,30.00,'g',NULL,4),
(45,99,100.00,'g',NULL,5),
(45,100,300.00,'ml',NULL,7),
(45,101,100.00,'g',NULL,8),
(46,19,100.00,'g',NULL,3),
(46,29,100.00,'g',NULL,5),
(46,44,2.00,'tk','őrölt',4),
(46,55,50.00,'g',NULL,6),
(46,87,2.00,'ek','a tetejére',7),
(46,102,500.00,'g',NULL,1),
(46,103,1500.00,'g',NULL,2),
(47,87,2.00,'ek',NULL,3),
(47,100,300.00,'ml',NULL,4),
(47,101,20.00,'g',NULL,5),
(47,104,500.00,'g',NULL,1),
(47,105,2.00,'ek','vagy rumaroma',2),
(48,16,150.00,'g',NULL,3),
(48,17,9.00,'db',NULL,1),
(48,19,350.00,'g',NULL,2),
(48,29,250.00,'g',NULL,4),
(48,101,150.00,'g',NULL,5),
(49,16,500.00,'g',NULL,1),
(49,17,1.00,'db',NULL,6),
(49,18,250.00,'ml',NULL,2),
(49,19,150.00,'g',NULL,4),
(49,29,100.00,'g',NULL,5),
(49,98,40.00,'g',NULL,7),
(49,106,25.00,'g',NULL,3),
(50,16,100.00,'g',NULL,5),
(50,17,3.00,'db',NULL,4),
(50,19,200.00,'g',NULL,3),
(50,29,150.00,'g',NULL,2),
(50,98,30.00,'g',NULL,6),
(50,101,200.00,'g',NULL,1),
(51,17,4.00,'db',NULL,3),
(51,19,100.00,'g',NULL,4),
(51,98,2.00,'ek',NULL,6),
(51,107,300.00,'g',NULL,1),
(51,108,500.00,'g',NULL,2),
(51,109,300.00,'ml','kihűtve',5),
(52,16,1.00,'ek',NULL,5),
(52,17,4.00,'db',NULL,2),
(52,18,1000.00,'ml',NULL,1),
(52,19,120.00,'g',NULL,3),
(52,88,1.00,'csomag',NULL,4),
(53,16,500.00,'g',NULL,1),
(53,17,1.00,'db',NULL,6),
(53,18,250.00,'ml',NULL,2),
(53,19,200.00,'g',NULL,4),
(53,29,60.00,'g',NULL,5),
(53,44,2.00,'tk','őrölt',7),
(53,106,20.00,'g',NULL,3);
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
) ENGINE=InnoDB AUTO_INCREMENT=54 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `recipes`
--

LOCK TABLES `recipes` WRITE;
/*!40000 ALTER TABLE `recipes` DISABLE KEYS */;
INSERT INTO `recipes` VALUES
(1,2,1,'Gulyásleves','Klasszikus, laktató magyar gulyásleves marhahússal és csipetkével vagy anélkül.','A hagymát apróra vágjuk és az olajon üvegesre pároljuk.\nHozzáadjuk a kockára vágott húst, és fehéredésig pirítjuk.\nLehúzzuk a tűzről, megszórjuk pirospaprikával, majd felöntjük vízzel.\nSóval, borssal, köménymaggal fűszerezzük, és fedő alatt puhára főzzük.\nHozzáadjuk a felkockázott zöldségeket és a burgonyát, és készre főzzük.',25,120,6,'medium','/assets/recipes/gulyasleves.jpg','2026-09-01 10:00:00','2026-11-30 19:14:38'),
(2,2,2,'Paprikás csirke','Krémes, tejfölös paprikás csirke, galuskával az igazi.','A hagymát az olajon megdinszteljük.\nHozzáadjuk a csirkecombokat, és körbepirítjuk.\nMegszórjuk pirospaprikával, hozzáadjuk a paradicsomot és a paprikát, kevés vízzel felöntjük.\nFedő alatt puhára pároljuk.\nA tejfölt csomómentesre keverjük a liszttel, és besűrítjük vele a szaftot.',15,50,4,'easy','/assets/recipes/paprikas-csirke.jpg','2026-09-05 12:00:00','2026-11-30 19:14:38'),
(3,4,2,'Lecsó kolbásszal','Nyári kedvenc: paprika, paradicsom és hagyma, egy kis kolbásszal.','A hagymát karikára vágva megpároljuk az olajon.\nHozzáadjuk a felkarikázott kolbászt, és kicsit kisütjük.\nBeletesszük a csíkokra vágott paprikát, majd a paradicsomot.\nSóval, pirospaprikával ízesítjük, és addig főzzük, míg a levét nagyrészt elfövi.',15,30,4,'easy','/assets/recipes/lecso.jpg','2026-09-10 18:30:00','2026-11-30 19:14:38'),
(4,4,6,'Palacsinta','Vékony, hajlékony palacsinta alaprecept, bármilyen töltelékkel.','A tojást, tejet, lisztet, cukrot és egy csipet sót csomómentes tésztává keverjük.\nFél órát pihentetjük.\nForró, kiolajozott serpenyőben vékonyra kisütjük.\nÍzlés szerint töltjük.',10,30,4,'easy','/assets/recipes/palacsinta.jpg','2026-09-15 09:00:00','2026-11-30 19:14:38'),
(5,3,4,'Spagetti bolognese','Gazdag, paradicsomos húsraguval készült olasz klasszikus.','A hagymát és a fokhagymát olívaolajon megpároljuk.\nHozzáadjuk a darált húst, és morzsásra pirítjuk.\nBeletesszük a reszelt sárgarépát és a paradicsompürét, majd 30 percig főzzük.\nKözben a spagettit sós vízben kifőzzük.\nParmezánnal tálaljuk.',15,45,4,'medium','/assets/recipes/spagetti-bolognese.jpg','2026-10-01 19:00:00','2026-11-30 19:14:38'),
(6,3,5,'Görög saláta','Friss saláta uborkával, paradicsommal, paprikával és feta sajttal.','A zöldségeket nagyobb darabokra vágjuk.\nA hagymát vékony karikákra szeleteljük.\nÖsszekeverjük, megszórjuk a morzsolt fetával.\nOlívaolajjal, sóval, borssal ízesítjük.',15,0,2,'easy','/assets/recipes/gorog-salata.jpg','2026-10-12 13:00:00','2026-11-30 19:14:38'),
(7,2,3,'Zöldborsófőzelék','Édeskés, selymes főzelék, ahogy a menzán sosem volt ilyen jó.','A vajon megpirítjuk a lisztet világosra.\nHozzáadjuk a zöldborsót, és felöntjük tejjel.\nCukorral, sóval ízesítjük.\nNéhány perc alatt sűrűre főzzük.',5,20,4,'easy','/assets/recipes/zoldborsofozelek.jpg','2026-10-20 11:00:00','2026-11-30 19:14:38'),
(8,4,6,'Banánkenyér','Puha, nedves banánkenyér a túlérett banánok megmentésére.','A banánt villával összetörjük.\nHozzákeverjük az olvasztott vajat, a cukrot és a tojást.\nBeleforgatjuk a sütőporos lisztet.\nSütőpapírral bélelt formában 175 °C-on kb. 55 percig sütjük.',15,55,8,'easy','/assets/recipes/banankenyer.jpg','2026-11-02 16:00:00','2026-11-30 19:14:38'),
(9,2,1,'Szegedi halászlé','Paprikás, csípős halászlé pontyból, ahogy a Tisza-parton főzik.','A hal fejét, farkát és a hagymát kevés vízben puhára főzzük, majd átpasszírozzuk.\nA levet felforraljuk, belekeverjük a pirospaprikát.\nBeletesszük a szeletekre vágott halat és a felkarikázott paprikát.\nRázogatva, keverés nélkül 15 percig főzzük, sóval ízesítjük.',20,60,6,'medium','/assets/recipes/halaszle.jpg','2026-09-02 19:00:00','2026-11-30 19:14:38'),
(10,4,1,'Jókai bableves','Füstölt csülkös, kolbászos bableves tejföllel – egy tál meleg étel.','Az előző este beáztatott babot a füstölt csülökkel feltesszük főni.\nHozzáadjuk a kockázott sárgarépát, fehérrépát és a babérlevelet.\nRántást készítünk, pirospaprikával meghintjük, és besűrítjük vele a levest.\nBeletesszük a felkarikázott kolbászt, és tejföllel tálaljuk.',20,120,6,'medium','/assets/recipes/jokai-bableves.jpg','2026-09-03 19:00:00','2026-11-30 19:14:38'),
(11,2,1,'Vasárnapi húsleves','Tiszta, aranyszínű tyúkhúsleves sok zöldséggel és cérnametélttel.','A húst hideg vízben feltesszük, a habját leszedjük.\nHozzáadjuk a zöldségeket, a hagymát, a fokhagymát és a fűszereket.\nGyöngyöző forrásban 3 órán át főzzük.\nLeszűrjük, és a külön kifőzött cérnametélttel tálaljuk.',20,180,8,'easy','/assets/recipes/husleves.jpg','2026-09-05 12:00:00','2026-11-30 19:14:38'),
(12,4,1,'Krémes gombaleves','Tejfölös, petrezselymes gombaleves 30 perc alatt.','A hagymát vajon megpároljuk, hozzáadjuk a felszeletelt gombát.\nHa a gomba levét elfőtte, megszórjuk liszttel, felöntjük vízzel.\nSóval, borssal ízesítjük, 10 percig főzzük.\nTejföllel behabarjuk, apróra vágott petrezselyemmel tálaljuk.',10,25,4,'easy','/assets/recipes/gombaleves.jpg','2026-09-07 13:00:00','2026-11-30 19:14:38'),
(13,4,1,'Hideg meggyleves','Nyári, hűsítő gyümölcsleves fahéjjal és tejszínnel.','A magozott meggyet cukorral, fahéjjal és szegfűszeggel kevés vízben felforraljuk.\nA tejfölt a liszttel és kevés levessel simára keverjük.\nBehabarjuk a levest, és még egyszer felforraljuk.\nKihűtjük, és hidegen tálaljuk.',10,15,4,'easy','/assets/recipes/meggyleves.jpg','2026-09-09 14:00:00','2026-11-30 19:14:38'),
(14,3,1,'Paradicsomleves betűtésztával','A gyerekek kedvence: édeskés paradicsomleves.','A vajon világos rántást készítünk.\nFelöntjük a paradicsomlével és vízzel, csomómentesre keverjük.\nCukorral, sóval ízesítjük, beletesszük a betűtésztát.\nAddig főzzük, míg a tészta megpuhul.',5,20,4,'easy','/assets/recipes/paradicsomleves.jpg','2026-09-11 09:00:00','2026-11-30 19:14:38'),
(15,3,1,'Lencseleves','Tartalmas lencseleves füstölt kolbásszal, újévre is.','A lencsét megmossuk, és a babérlevéllel feltesszük főni.\nHozzáadjuk a kockára vágott sárgarépát.\nRántással besűrítjük, ecettel, cukorral savanykásra ízesítjük.\nVégül beletesszük a kolbászt.',10,45,6,'easy','/assets/recipes/lencseleves.jpg','2026-09-13 14:00:00','2026-11-30 19:14:38'),
(16,2,1,'Paprikás krumplileves','Olcsó, gyors és laktató hétköznapi leves.','A hagymát olajon megpároljuk, megszórjuk pirospaprikával.\nHozzáadjuk a kockára vágott krumplit és répát, felöntjük vízzel.\nSóval, köménnyel fűszerezzük, és puhára főzzük.\nTejföllel behabarjuk.',15,30,4,'easy','/assets/recipes/krumplileves.jpg','2026-09-15 10:00:00','2026-11-30 19:14:38'),
(17,2,2,'Töltött káposzta','Savanyú káposztás, füstölt húsos ünnepi étel.','A darált húst összekeverjük a rizzsel, a hagymával és a fűszerekkel.\nA savanyított káposztaleveleket megtöltjük, és feltekerjük.\nEgy fazékba savanyú káposztát, füstölt húst, majd a töltelékeket rétegezzük.\nFelöntjük vízzel, és 2 órán át lassan főzzük.\nTejföllel tálaljuk.',40,120,8,'hard','/assets/recipes/toltott-kaposzta.jpg','2026-09-17 17:00:00','2026-11-30 19:14:38'),
(18,4,2,'Rakott krumpli','Rétegezett krumpli tojással, kolbásszal és sok tejföllel.','A krumplit héjában, a tojásokat keményre főzzük.\nMeghámozzuk és felkarikázzuk.\nKivajazott tálba rétegezzük a krumplit, tojást és kolbászt, közé tejfölt teszünk.\n180 °C-on 40 percig sütjük.',30,40,6,'easy','/assets/recipes/rakott-krumpli.jpg','2026-09-19 19:00:00','2026-11-30 19:14:38'),
(19,2,2,'Marhapörkölt nokedlivel','Hosszan főtt, sűrű szaftú pörkölt.','A hagymát zsíron üvegesre pároljuk.\nHozzáadjuk a húst, és fehéredésig pirítjuk.\nPirospaprikát, paradicsomot, paprikát adunk hozzá, kevés vízzel felöntjük.\nFedő alatt 2 órán át pároljuk, a vizet pótolva.\nGaluskával tálaljuk.',20,150,6,'medium','/assets/recipes/marhaporkolt.jpg','2026-09-21 12:00:00','2026-11-30 19:14:38'),
(20,3,2,'Bécsi szelet','Ropogós, vékonyra klopfolt borjúszelet citrommal.','A húst vékonyra klopfoljuk, sózzuk.\nLisztbe, felvert tojásba, majd zsemlemorzsába forgatjuk.\nBő, forró olajban mindkét oldalát aranybarnára sütjük.\nCitromkarikával és burgonyasalátával tálaljuk.',20,15,4,'medium','/assets/recipes/becsi-szelet.jpg','2026-09-23 10:00:00','2026-11-30 19:14:38'),
(21,4,2,'Töltött paprika paradicsomszósszal','Nyári klasszikus: húsos-rizses töltelék édes paradicsomszószban.','A paprikák csumáját kivágjuk.\nA húst a rizzsel, tojással, sóval, borssal összedolgozzuk, és megtöltjük vele a paprikákat.\nA paradicsomlevet cukorral, sóval ízesítjük, beletesszük a paprikákat.\n1 órán át főzzük, végül rántással besűrítjük.',30,60,6,'medium','/assets/recipes/toltott-paprika.jpg','2026-09-25 19:00:00','2026-11-30 19:14:38'),
(22,3,2,'Rántott sajt','Kívül ropogós, belül olvadó trappista, tartármártással.','A sajtot 1 cm vastag szeletekre vágjuk.\nLisztbe, tojásba, zsemlemorzsába forgatjuk – a tojásba és morzsába kétszer.\nForró olajban gyorsan aranybarnára sütjük.\nRizzsel vagy hasábburgonyával és tartármártással tálaljuk.',15,10,4,'easy','/assets/recipes/rantott-sajt.jpg','2026-09-27 15:00:00','2026-11-30 19:14:38'),
(23,3,2,'Chili con carne','Csípős, babos-húsos tex-mex egytálétel.','A hagymát és fokhagymát olajon megpirítjuk.\nHozzáadjuk a darált húst, és morzsásra sütjük.\nBeletesszük a paradicsomot, a chilit, a köményt és a kaliforniai paprikát.\n30 percig főzzük, majd hozzáadjuk a vörösbabot és a kukoricát.\nTejföllel, rizzsel vagy tortillával tálaljuk.',15,45,6,'easy','/assets/recipes/chili-con-carne.jpg','2026-09-29 11:00:00','2026-11-30 19:14:38'),
(24,4,2,'Gombás rizottó','Krémes olasz rizottó csiperkével és parmezánnal.','A hagymát vajon megpároljuk, hozzáadjuk a rizst, és üvegesre pirítjuk.\nFolyamatos keverés mellett merőkanalanként adjuk hozzá a forró alaplevet.\nKözben a gombát külön megpirítjuk, majd a rizshez keverjük.\nA végén vajat és reszelt parmezánt keverünk bele.',10,30,4,'medium','/assets/recipes/gombas-rizotto.jpg','2026-10-01 18:00:00','2026-11-30 19:14:38'),
(25,2,2,'Hortobágyi húsos palacsinta','Pörkölttel töltött palacsinta tejfölös paprikás mártással.','A csirkepörköltet elkészítjük, a húst apróra vágjuk.\nA darált húst a szaft egy részével összekeverjük, és megtöltjük vele a palacsintákat.\nA palacsintákat feltekerjük vagy batyuba hajtjuk, tűzálló tálba tesszük.\nA maradék szaftot tejföllel elkeverjük, ráöntjük, és 15 percig sütjük.',40,60,6,'hard','/assets/recipes/hortobagyi-palacsinta.jpg','2026-10-03 13:00:00','2026-11-30 19:14:38'),
(26,3,2,'Fokhagymás sült csirke','Egészben sült, ropogós bőrű csirke zöldségágyon.','A csirkét bedörzsöljük sóval, fokhagymával, rozmaringgal és olívaolajjal.\nA burgonyát és a répát egy tepsibe tesszük, rá a csirkét.\n200 °C-on kb. 80 percig sütjük, közben a saját levével locsoljuk.\n10 percig pihentetjük, majd felszeleteljük.',20,80,4,'medium','/assets/recipes/sult-csirke.jpg','2026-10-05 13:00:00','2026-11-30 19:14:38'),
(27,4,3,'Kapros tökfőzelék','Selymes, kapros-tejfölös tökfőzelék, ecettel kicsit savanyítva.','A gyalult tököt sózzuk, 15 percig állni hagyjuk, majd kinyomkodjuk.\nKevés vízzel, kaporral puhára pároljuk.\nTejfölből és lisztből habarást készítünk, és besűrítjük vele.\nEcettel, cukorral ízesítjük, fasírttal tálaljuk.',20,20,4,'easy','/assets/recipes/tokfozelek.jpg','2026-10-07 17:00:00','2026-11-30 19:14:38'),
(28,2,3,'Krumplifőzelék','Babérleveles, tejfölös krumplifőzelék virslivel.','A kockára vágott krumplit babérlevéllel, sóval puhára főzzük.\nPirospaprikás rántást készítünk, és besűrítjük vele.\nTejföllel behabarjuk, kevés ecettel ízesítjük.\nFőtt virslivel tálaljuk.',15,25,4,'easy','/assets/recipes/krumplifozelek.jpg','2026-10-09 17:00:00','2026-11-30 19:14:38'),
(29,4,3,'Spenótfőzelék tükörtojással','Fokhagymás, tejes spenótfőzelék, ahogy a gyerekek is megeszik.','A spenótot kevés vízben felolvasztjuk.\nA vajon a lisztet és a fokhagymát megpirítjuk, felöntjük tejjel.\nHozzáadjuk a spenótot, sóval, szerecsendióval ízesítjük.\nTükörtojással vagy főtt tojással tálaljuk.',5,15,4,'easy','/assets/recipes/spenotfozelek.jpg','2026-10-11 10:00:00','2026-11-30 19:14:38'),
(30,3,3,'Lencsefőzelék','Sűrű, savanykás lencsefőzelék, mellé fasírt vagy virsli.','A lencsét babérlevéllel puhára főzzük.\nA hagymát olajon megpirítjuk, liszttel rántást készítünk.\nBesűrítjük vele a lencsét, mustárral, ecettel, cukorral ízesítjük.\nSűrűre főzzük.',10,40,4,'easy','/assets/recipes/lencsefozelek.jpg','2026-10-13 10:00:00','2026-11-30 19:14:38'),
(31,2,3,'Sárgaborsó-főzelék','Krémes, pürésített sárgaborsó pirított hagymával.','A beáztatott sárgaborsót puhára főzzük, majd összeturmixoljuk.\nA hagymát olajon aranybarnára pirítjuk.\nA pürét a hagyma felével összekeverjük, sóval, borssal ízesítjük.\nA maradék pirított hagymával a tetején tálaljuk.',10,60,4,'easy','/assets/recipes/sargaborso-fozelek.jpg','2026-10-15 12:00:00','2026-11-30 19:14:38'),
(32,2,4,'Túrós csusza','Tepertős, tejfölös, túrós széles metélt.','A tésztát sós vízben kifőzzük, leszűrjük.\nA szalonnát kockára vágjuk és kisütjük.\nA tésztát a zsírral összeforgatjuk, rászórjuk a túrót.\nTejföllel és a pörccel tálaljuk.',10,20,4,'easy','/assets/recipes/turos-csusza.jpg','2026-10-16 14:00:00','2026-11-30 19:14:38'),
(33,3,4,'Káposztás tészta','Édeskés, borsos, karamellizált káposztás kocka.','A káposztát lereszeljük, sózzuk, 20 percig állni hagyjuk, majd kinyomkodjuk.\nOlajon cukrot karamellizálunk, rátesszük a káposztát.\nBarnára pirítjuk, borsozzuk.\nA kifőzött kockatésztával összeforgatjuk.',20,40,4,'easy','/assets/recipes/kaposztas-teszta.jpg','2026-10-18 09:00:00','2026-11-30 19:14:38'),
(34,3,4,'Spagetti carbonara','Az eredeti római recept: tojás, guanciale, pecorino – tejszín nélkül.','A spagettit sós vízben al dente főzzük.\nA guancialét kockára vágva ropogósra sütjük.\nA tojássárgáját a reszelt sajttal és sok borssal elkeverjük.\nA tűzről levett tésztát a szalonnával, majd a tojásos krémmel és kevés főzővízzel összeforgatjuk.',10,15,4,'medium','/assets/recipes/carbonara.jpg','2026-10-20 09:00:00','2026-11-30 19:14:38'),
(35,4,4,'Lasagne bolognese','Rétegezett tészta húsraguval és besamellel.','Bolognai ragut készítünk a darált húsból, hagymából és paradicsomból.\nBesamelmártást főzünk vajból, lisztből és tejből.\nTepsibe rétegezzük a tésztalapokat, a ragut és a besamelt.\nA tetejére sajtot szórunk, és 180 °C-on 45 percig sütjük.',40,45,8,'hard','/assets/recipes/lasagne.jpg','2026-10-22 18:00:00','2026-11-30 19:14:38'),
(36,3,4,'Bazsalikomos pesto tészta','Friss, zöld pesto házilag, 15 perc alatt.','A bazsalikomot, fenyőmagot, fokhagymát és parmezánt aprítóban összedolgozzuk.\nOlívaolajjal krémesre keverjük, sózzuk.\nA tésztát kifőzzük, kevés főzővizet félreteszünk.\nA tésztát összeforgatjuk a pestóval és a főzővízzel.',10,12,4,'easy','/assets/recipes/pesto-teszta.jpg','2026-10-24 15:00:00','2026-11-30 19:14:38'),
(37,3,4,'Penne all’arrabbiata','Csípős, fokhagymás paradicsomos penne.','Az olívaolajon megpirítjuk a fokhagymát és a chilit.\nHozzáadjuk a hámozott paradicsomot, és 15 percig főzzük.\nA pennét kifőzzük, és a szósszal összeforgatjuk.\nPetrezselyemmel tálaljuk.',5,20,4,'easy','/assets/recipes/arrabbiata.jpg','2026-10-26 11:00:00','2026-11-30 19:14:38'),
(38,4,4,'Mákos tészta','Édes, vaníliás mákos metélt – egyszerű és nagyszerű.','A metéltet sós vízben kifőzzük.\nA darált mákot porcukorral és vaníliás cukorral elkeverjük.\nA tésztát vajjal átforgatjuk.\nMegszórjuk a mákos cukorral.',5,12,4,'easy','/assets/recipes/makos-teszta.jpg','2026-10-28 10:00:00','2026-11-30 19:14:38'),
(39,3,4,'Spaghetti aglio e olio','Fokhagymás-olajos spagetti chilivel: a diákok kedvence.','A spagettit kifőzzük.\nAz olívaolajon lassan aranyszínűre pirítjuk a vékonyra szeletelt fokhagymát és a chilit.\nA tésztát a fokhagymás olajjal és kevés főzővízzel összeforgatjuk.\nPetrezselyemmel megszórva tálaljuk.',5,12,2,'easy','/assets/recipes/aglio-olio.jpg','2026-10-30 09:00:00','2026-11-30 19:14:38'),
(40,3,5,'Caesar saláta csirkével','Római saláta, pirított kenyérkocka, parmezán és krémes öntet.','A csirkemellet fűszerezzük és megsütjük, majd csíkokra vágjuk.\nA kenyeret kockára vágjuk, olívaolajon megpirítjuk.\nAz öntethez a majonézt, citromlevet, fokhagymát és parmezánt összekeverjük.\nA salátát összeforgatjuk az öntettel, rá a csirke és a kruton.',20,15,2,'easy','/assets/recipes/caesar-salata.jpg','2026-11-01 11:00:00','2026-11-30 19:14:38'),
(41,4,5,'Caprese saláta','Paradicsom, mozzarella, bazsalikom – az olasz zászló színei.','A paradicsomot és a mozzarellát karikára vágjuk.\nFelváltva egy tányérra rakjuk.\nBazsalikomlevelekkel díszítjük.\nOlívaolajjal meglocsoljuk, sózzuk, borsozzuk.',10,0,2,'easy','/assets/recipes/caprese.jpg','2026-11-03 13:00:00','2026-11-30 19:14:38'),
(42,2,5,'Tejfölös uborkasaláta','Fokhagymás, paprikás uborkasaláta a rántott hús mellé.','Az uborkát vékonyra gyaluljuk, sózzuk, 10 percig állni hagyjuk.\nKinyomkodjuk a levét.\nTejföllel, zúzott fokhagymával összekeverjük.\nPirospaprikával megszórva tálaljuk.',15,0,4,'easy','/assets/recipes/uborkasalata.jpg','2026-11-05 16:00:00','2026-11-30 19:14:38'),
(43,4,5,'Majonézes krumplisaláta','Karácsonyi kedvenc: krumpli, tojás, csemegeuborka, majonéz.','A krumplit héjában, a tojást keményre főzzük.\nKihűtjük, meghámozzuk, és felkockázzuk.\nHozzáadjuk a csemegeuborkát és a lilahagymát.\nMajonézzel, mustárral összeforgatjuk, és pár órára hűtőbe tesszük.',20,25,6,'easy','/assets/recipes/krumplisalata.jpg','2026-11-07 15:00:00','2026-11-30 19:14:38'),
(44,3,5,'Tabulé','Libanoni bulgursaláta sok petrezselyemmel és mentával.','A bulgurt leforrázzuk, és 15 percig állni hagyjuk.\nA petrezselymet, mentát, paradicsomot és újhagymát apróra vágjuk.\nÖsszekeverjük a bulgurral.\nCitromlével, olívaolajjal, sóval ízesítjük.',20,0,4,'easy','/assets/recipes/tabbouleh.jpg','2026-11-09 18:00:00','2026-11-30 19:14:38'),
(45,4,6,'Somlói galuska','Piskóta, vaníliakrém, csokoládéöntet és tejszínhab.','Háromféle piskótát sütünk (natúr, kakaós, diós).\nA piskótákat rumos sziruppal locsoljuk, közéjük vaníliakrémet és diót szórunk.\nEgy éjszakára hűtőbe tesszük.\nKanállal galuskákat szaggatunk, csokoládéöntettel és tejszínhabbal tálaljuk.',60,30,8,'hard','/assets/recipes/somloi-galuska.jpg','2026-11-11 18:00:00','2026-11-30 19:14:38'),
(46,2,6,'Almás rétes','Vékony réteslap, fahéjas almatöltelék, porcukor.','Az almát lereszeljük, cukorral, fahéjjal ízesítjük, kinyomkodjuk.\nA réteslapokat olvasztott vajjal megkenjük, és egymásra fektetjük.\nZsemlemorzsát szórunk rá, majd a tölteléket, és feltekerjük.\n200 °C-on 30 percig sütjük, porcukorral hintjük.',30,30,8,'medium','/assets/recipes/almas-retes.jpg','2026-11-13 13:00:00','2026-11-30 19:14:38'),
(47,4,6,'Gesztenyepüré tejszínhabbal','Rumos gesztenyemassza nokedliszaggatón átnyomva, tejszínhabbal.','A gesztenyemasszát rummal és kevés porcukorral elkeverjük.\nBurgonyanyomón vagy szaggatón át poharakba nyomjuk.\nA tejszínt kemény habbá verjük.\nA püré tetejére habot és reszelt csokoládét teszünk.',15,0,4,'easy','/assets/recipes/gesztenyepure.jpg','2026-11-15 17:00:00','2026-11-30 19:14:38'),
(48,2,6,'Dobostorta','Hat vékony piskótalap, csokoládékrém és roppanós karamell tető.','A tojásos piskótatésztából hat vékony lapot sütünk.\nA csokoládékrémhez a vajat a megolvasztott csokoládéval és a tojásos krémalappal kikeverjük.\nÖt lapot a krémmel megkenünk és egymásra rakunk.\nA hatodik lapot karamellel bevonjuk, cikkekre vágjuk, és a torta tetejére tesszük.',90,40,12,'hard','/assets/recipes/dobos-torta.jpg','2026-11-17 13:00:00','2026-11-30 19:14:38'),
(49,4,6,'Kakaós csiga','Puha kelt tészta kakaós-vajas töltelékkel.','Az élesztőt langyos tejben felfuttatjuk, a liszttel, cukorral, tojással, vajjal tésztává gyúrjuk.\nDuplájára kelesztjük.\nTéglalappá nyújtjuk, megkenjük olvasztott vajjal, megszórjuk kakaós cukorral, és feltekerjük.\n2 cm-es szeletekre vágjuk, és 180 °C-on 25 percig sütjük.',30,25,12,'medium','/assets/recipes/kakaos-csiga.jpg','2026-11-19 19:00:00','2026-11-30 19:14:38'),
(50,3,6,'Csokoládés brownie','Belül szaftos, kívül roppanós amerikai csokis süti.','A csokoládét a vajjal gőz fölött megolvasztjuk.\nA tojást a cukorral habosra keverjük, hozzáadjuk a csokoládét.\nBeleforgatjuk a lisztet és a kakaót.\n180 °C-on 25 percig sütjük – belül maradjon krémes.',15,25,12,'easy','/assets/recipes/brownie.jpg','2026-11-21 10:00:00','2026-11-30 19:14:38'),
(51,4,6,'Tiramisu','Kávéba mártott babapiskóta, mascarponekrém, kakaó.','A tojássárgáját a cukorral habosra keverjük, hozzáadjuk a mascarponét.\nA tojásfehérjét kemény habbá verjük, és a krémbe forgatjuk.\nA babapiskótát a kávéba mártjuk, és a krémmel rétegezzük.\nEgy éjszakát hűtjük, tálalás előtt kakaóval megszórjuk.',30,0,8,'medium','/assets/recipes/tiramisu.jpg','2026-11-23 12:00:00','2026-11-30 19:14:38'),
(52,2,6,'Madártej','Vaníliás tejsodó habgaluskákkal – nagymama-desszert.','A tojásfehérjét a cukor felével kemény habbá verjük.\nA forrásban lévő vaníliás tejbe galuskákat szaggatunk, megfőzzük és kiszedjük.\nA tojássárgáját a maradék cukorral és kevés liszttel elkeverjük, a tejjel sűrű krémmé főzzük.\nA krémet kihűtjük, a habgaluskákat a tetejére tesszük.',15,20,4,'medium','/assets/recipes/madartej.jpg','2026-11-25 19:00:00','2026-11-30 19:14:38'),
(53,2,6,'Kürtőskalács','Fahengeren sült, karamellizált kelt tészta dióval vagy fahéjjal.','Kelt tésztát készítünk lisztből, tejből, élesztőből, cukorból és vajból.\nVékony csíkot vágunk belőle, és a kivajazott fahengerre tekerjük.\nKristálycukorba forgatjuk.\nForgatva aranybarnára sütjük, majd fahéjas cukorba vagy darált dióba forgatjuk.',40,20,4,'hard','/assets/recipes/kurtoskalacs.jpg','2026-11-27 11:00:00','2026-11-30 19:14:38');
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
(1,3,'Gulyásleves hétvégére','2026-11-30 19:14:38');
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
(1,'admin','admin@example.com','$2b$10$p0k7nfFSrzex.sBPUTQey.zrlUYlBalAGXRHrsrXrfn.kK6yb2rcu','ReceptTár Admin','Az oldal moderátora.',NULL,'admin',1,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(2,'kovacsanna','anna@example.com','$2b$10$p0k7nfFSrzex.sBPUTQey.zrlUYlBalAGXRHrsrXrfn.kK6yb2rcu','Kovács Anna','Imádom a hagyományos magyar konyhát.',NULL,'user',1,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(3,'szabopeter','peter@example.com','$2b$10$p0k7nfFSrzex.sBPUTQey.zrlUYlBalAGXRHrsrXrfn.kK6yb2rcu','Szabó Péter','Hétvégi hobbiszakács, főleg tészták.',NULL,'user',1,'2026-11-30 19:14:38','2026-11-30 19:14:38'),
(4,'nagyeszter','eszter@example.com','$2b$10$p0k7nfFSrzex.sBPUTQey.zrlUYlBalAGXRHrsrXrfn.kK6yb2rcu','Nagy Eszter','Édességek és gyors vacsorák.',NULL,'user',1,'2026-11-30 19:14:38','2026-11-30 19:14:38');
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
