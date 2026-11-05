/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.20-13.0.2-MariaDB, for Linux (x86_64)
--
-- Host: localhost    Database: uploadFiles
-- ------------------------------------------------------
-- Server version	13.0.2-MariaDB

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
-- Table structure for table `files`
--

DROP TABLE IF EXISTS `files`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `files` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `original_name` varchar(255) NOT NULL,
  `storage_name` varchar(255) NOT NULL,
  `storage_path` varchar(500) NOT NULL,
  `mime_type` varchar(150) DEFAULT NULL,
  `file_size` bigint(20) unsigned NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `deleted_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `is_favorite` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_files_user_created` (`user_id`,`created_at`),
  KEY `idx_files_trash_listing` (`user_id`,`deleted_at`,`updated_at`),
  KEY `idx_file_user_deleted` (`user_id`,`deleted_at`),
  KEY `idx_files_user_active` (`user_id`,`deleted_at`,`created_at` DESC),
  KEY `idx_file_name` (`original_name`),
  KEY `idx_file_size` (`file_size`),
  KEY `idx_file_created` (`created_at`),
  CONSTRAINT `fk_files_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `files`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `files` WRITE;
/*!40000 ALTER TABLE `files` DISABLE KEYS */;
INSERT INTO `files` VALUES
(4,31,'ReactJSNotesForProfessionals.pdf','a2b3e146-6a11-434c-9ada-f0edd1b5f6db.pdf','/home/davee/cloudVault/uploads/file/a2b3e146-6a11-434c-9ada-f0edd1b5f6db.pdf','application/pdf',1055852,'2026-10-23 10:21:18',NULL,NULL,0),
(6,31,'1 - Introduction to OO Development.pdf','7675744d-8ec1-4ca4-89b1-9af0dfaf3116.pdf','/home/davee/cloudVault/uploads/file/7675744d-8ec1-4ca4-89b1-9af0dfaf3116.pdf','application/pdf',767868,'2026-10-23 10:23:38',NULL,NULL,0),
(8,31,'31f6bfa45b3cdeeec4a63d7dae88015d.pdf','cd71b799-e540-4645-93aa-20e24f1551be.pdf','/home/davee/cloudVault/uploads/file/cd71b799-e540-4645-93aa-20e24f1551be.pdf','application/pdf',2196693,'2026-10-23 12:03:23',NULL,NULL,0),
(9,31,'ReactJSNotesForProfessionals.pdf','8c999f9b-d2c0-42bd-a720-ce7a24a57354.pdf','/home/davee/cloudVault/uploads/file/8c999f9b-d2c0-42bd-a720-ce7a24a57354.pdf','application/pdf',1055852,'2026-10-25 12:20:01',NULL,'2026-10-26 13:02:06',0),
(10,31,'4 - UML Use Case Diagrams-1.pdf','93b0c152-1708-4a1c-aafe-bdc83c645e30.pdf','/home/davee/cloudVault/uploads/file/93b0c152-1708-4a1c-aafe-bdc83c645e30.pdf','application/pdf',1094181,'2026-10-25 12:20:13','2026-10-26 12:59:43','2026-10-26 12:59:43',0),
(11,31,'4 - UML Use Case Diagrams-1.pdf','c746ab7e-5b2f-45a0-9cbd-acabed5304e6.pdf','/home/davee/cloudVault/uploads/file/c746ab7e-5b2f-45a0-9cbd-acabed5304e6.pdf','application/pdf',1094181,'2026-10-25 13:51:15','2026-10-26 15:09:35','2026-10-26 15:09:35',0),
(12,31,'COSC 231 Eaxam.pdf','b7cce644-21a0-4e97-86bc-4d9ac22e9ceb.pdf','/home/davee/cloudVault/uploads/file/b7cce644-21a0-4e97-86bc-4d9ac22e9ceb.pdf','application/pdf',240507,'2026-10-26 12:10:50','2026-10-26 15:11:40','2026-10-26 15:11:40',0),
(13,31,'COSC 250 DATABASE SYSTEMS.pdf','dd364b48-44e7-4400-819d-de2765e93fb9.pdf','/home/davee/cloudVault/uploads/file/dd364b48-44e7-4400-819d-de2765e93fb9.pdf','application/pdf',154084,'2026-10-26 12:11:04',NULL,'2026-10-26 15:11:04',0),
(14,31,'4 - UML Use Case Diagrams-2.pdf','ac3a6a4b-de5c-4eaf-a9dd-0d0021b5fb7a.pdf','/home/davee/cloudVault/uploads/file/ac3a6a4b-de5c-4eaf-a9dd-0d0021b5fb7a.pdf','application/pdf',1094181,'2026-10-28 10:44:14',NULL,'2026-10-28 13:44:14',0),
(15,31,'IMG_20260928_165710.jpg','91b72d05-efa7-4af8-983b-00d909908e88.jpg','/home/davee/cloudVault/uploads/images/91b72d05-efa7-4af8-983b-00d909908e88.jpg','image/jpeg',1769971,'2026-10-28 10:53:30',NULL,'2026-10-30 15:33:39',0),
(16,31,'balenaEtcher-linux-x64-2.1.4.zip','86024687-f2c2-4337-888c-a94aceabcba5.zip','/home/davee/cloudVault/uploads/zipfiles/86024687-f2c2-4337-888c-a94aceabcba5.zip','application/zip',163380314,'2026-10-30 10:16:26',NULL,'2026-10-30 13:16:26',0);
/*!40000 ALTER TABLE `files` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `password_resets`
--

DROP TABLE IF EXISTS `password_resets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_resets` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `token_hash` varchar(255) NOT NULL COMMENT 'token hash for the user',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `codehash` varchar(255) NOT NULL COMMENT 'the code sent to the user, store its hash here',
  `expires_at` datetime DEFAULT (current_timestamp() + interval '15' minute),
  PRIMARY KEY (`id`),
  KEY `fk_password_resets_user` (`user_id`),
  CONSTRAINT `fk_password_resets_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_resets`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `password_resets` WRITE;
/*!40000 ALTER TABLE `password_resets` DISABLE KEYS */;
INSERT INTO `password_resets` VALUES
(1,31,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMxLCJ1c2VyTmFtZSI6ImRhdmlkMkBnbWFpbC5jb20iLCJlbWFpbCI6ImRhdmlkMkBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MjI2MzczMCwiZXhwIjoxNzkyMjY3MzMwfQ.kaWYbUvGwEZPYGU13FSlqKPXZfstrb0TaWDGBMEIBcU','2026-10-17 22:02:10','3d32f0dbf83e58b3e6d5c7b219f893385006899e1178f08e56e70cbdc50efcf4','2026-10-17 22:17:10'),
(2,31,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMxLCJ1c2VyTmFtZSI6ImRhdmlkMkBnbWFpbC5jb20iLCJlbWFpbCI6ImRhdmlkMkBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MjI2MzkwMiwiZXhwIjoxNzkyMjY3NTAyfQ.dnCr-sveebW62OMOXYxcaBlyOQEzUc4xBvS5X9PGqVI','2026-10-17 22:05:02','e3e9c7e61e7efbf7ddda6a8d19b29583820a070bb8465099d918d7ca060ef599','2026-10-17 22:20:02'),
(3,31,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMxLCJ1c2VyTmFtZSI6ImRhdmlkMkBnbWFpbC5jb20iLCJlbWFpbCI6ImRhdmlkMkBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MjMyNDU3OSwiZXhwIjoxNzkyMzI4MTc5fQ.RoE-FQRN5hWj6r0NO0wu51Zrsw7D0BcnRHyU51hj0Vg','2026-10-18 14:56:19','07d21af55cb6a47d4f8013371aef0fe4a0229adbcc65fdcec4bf5f9d9004638a','2026-10-18 15:11:19'),
(4,31,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMxLCJ1c2VyTmFtZSI6ImRhdmlkMkBnbWFpbC5jb20iLCJlbWFpbCI6ImRhdmlkMkBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MjMyNDkxNywiZXhwIjoxNzkyMzI4NTE3fQ.V5Z2pAiRlRAOXXZ4Nfj2IjFqks_G82QxjKOT9tfZw8A','2026-10-18 15:01:57','d8c58221b8ff237a69da836345126b1f37c8972df1743663b49f8084806a2cb7','2026-10-18 15:16:57'),
(5,31,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMxLCJ1c2VyTmFtZSI6ImRhdmlkMkBnbWFpbC5jb20iLCJlbWFpbCI6ImRhdmlkMkBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MjMyNTI3NiwiZXhwIjoxNzkyMzI4ODc2fQ.DK3cecndWS4eCfsNUm_HsCUaBFke9qq8F9_vxTdZ3A8','2026-10-18 15:07:56','cde8ce9c417d18f1af7ae1a4a8568af1369b0a47957c31a89b4a525271b77377','2026-10-18 15:22:56'),
(6,31,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMxLCJ1c2VyTmFtZSI6ImRhdmlkMkBnbWFpbC5jb20iLCJlbWFpbCI6ImRhdmlkMkBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MjMyNTMwNiwiZXhwIjoxNzkyMzI4OTA2fQ.BK8wolhd4Ze1cCub2fXnRK2tULhsZFrtmBuFpFrTSj0','2026-10-18 15:08:26','784a994800b3b225f1fbf24dcc2d7f5d3757bad2f437bd90839cf06da827fa76','2026-10-18 15:23:26'),
(7,31,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMxLCJ1c2VyTmFtZSI6ImRhdmlkMkBnbWFpbC5jb20iLCJlbWFpbCI6ImRhdmlkMkBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MjMyNTMyMywiZXhwIjoxNzkyMzI4OTIzfQ.P1h-mw3ZS9JZqe8choSezbpaVgreCztG2c037OTDne0','2026-10-18 15:08:43','17df0cb37dcf75388fd9ce4a1dd3d591dcf1d808b52e3bad11a7bb24e1980e5c','2026-10-18 15:23:43'),
(8,31,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMxLCJ1c2VyTmFtZSI6ImRhdmlkMkBnbWFpbC5jb20iLCJlbWFpbCI6ImRhdmlkMkBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MjMyNTM1NSwiZXhwIjoxNzkyMzI4OTU1fQ.sietp5cLInxDeIWORKgwB7Iz2BBPAuwLjoCklZ20cUU','2026-10-18 15:09:15','ee46d709d69fc20fd76fdcfaf6f31cb4f27d3d40b537ea225bfc0dd2fd0c5d86','2026-10-18 15:24:15'),
(9,31,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMxLCJ1c2VyTmFtZSI6ImRhdmlkMkBnbWFpbC5jb20iLCJlbWFpbCI6ImRhdmlkMkBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MjMyNTM3NywiZXhwIjoxNzkyMzI4OTc3fQ.JYzxwNN1ciOhWvMQDK0zXIt5WFOqPrBYx9E0S7cjSoE','2026-10-18 15:09:37','4fa9168d343b1f623a26a3fe8615744a9034f9bb90066821876f205d32456974','2026-10-18 15:24:37'),
(10,31,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMxLCJ1c2VyTmFtZSI6ImRhdmlkMkBnbWFpbC5jb20iLCJlbWFpbCI6ImRhdmlkMkBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MjMyNTQ3NywiZXhwIjoxNzkyMzI5MDc3fQ.P7XjiQ2jpukPV9wsuS6TtwQGTA8MSPs7SqlyT7sYOA4','2026-10-18 15:11:17','5d61a1fd886cf349836448f86c5bb3bf867ba59e48e7ae562d8c818154ad8a4c','2026-10-18 15:26:17'),
(11,31,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMxLCJ1c2VyTmFtZSI6ImRhdmlkMkBnbWFpbC5jb20iLCJlbWFpbCI6ImRhdmlkMkBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MjMyNjQyMywiZXhwIjoxNzkyMzMwMDIzfQ.IqHIKvKGeZZYr4N30peczUxVcjuyEXvrVLIo1-qNIUE','2026-10-18 15:27:03','ac91f837c1e445c05f94404c38776a5afacc522562d5b56354d88133335ce387','2026-10-18 15:42:03'),
(12,31,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMxLCJ1c2VyTmFtZSI6ImRhdmlkMkBnbWFpbC5jb20iLCJlbWFpbCI6ImRhdmlkMkBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MjMyNzQ1MCwiZXhwIjoxNzkyMzI4MzUwfQ.sm6-m9-7tXbvWR7I4oug239qzbckSoUQnhjgKrG030g','2026-10-18 15:44:10','295eaa369ee876aac484140ed8fc7749f2aa0ff625348aab2616b73c6276a5e5','2026-10-18 15:59:10'),
(13,31,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMxLCJ1c2VyTmFtZSI6ImRhdmlkMkBnbWFpbC5jb20iLCJlbWFpbCI6ImRhdmlkMkBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MjMyNzQ2MiwiZXhwIjoxNzkyMzI4MzYyfQ.TPaKwzDhx6W311bxpfe93BPgVDEPG6XkZPUmka4u5RY','2026-10-18 15:44:22','c76a4679c61a7737ac10443ed67e19f35ead459261537162615ba5d1150f2d18','2026-10-18 15:59:22'),
(14,31,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMxLCJ1c2VyTmFtZSI6ImRhdmlkMkBnbWFpbC5jb20iLCJlbWFpbCI6ImRhdmlkMkBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MjMyODUwNiwiZXhwIjoxNzkyMzI5NDA2fQ.kuXue7MLKgze2CzIjNWZgAZmLHLkZTTeoh-3rkfyymw','2026-10-18 16:01:46','cc087109d47ff1e90bf064cb496a6b996aab011b7bb4631693c2afef89caf47d','2026-10-18 16:16:46'),
(15,31,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMxLCJ1c2VyTmFtZSI6ImRhdmlkMkBnbWFpbC5jb20iLCJlbWFpbCI6ImRhdmlkMkBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MjMyOTYwMiwiZXhwIjoxNzkyMzMwNTAyfQ.nXYhc1HzS7-0nhhTstwLrTToLUjNKWnBo1U7PQb1dsc','2026-10-18 16:20:02','728a5f033666cd738848bf8a3a0e0344e64942acd1966c8adfbde7f7746b802e','2026-10-18 16:35:02'),
(16,31,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMxLCJ1c2VyTmFtZSI6ImRhdmlkMkBnbWFpbC5jb20iLCJlbWFpbCI6ImRhdmlkMkBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MjMzMTEwNiwiZXhwIjoxNzkyMzMyMDA2fQ.lTMOBf4Mw0d74pxMZUEIqsa4JgpfGw9JrVEuFd8OrZY','2026-10-18 16:45:06','7069a223fd4615f3984e9ec791dbf101ea0a9375d4833c92db67254aeea14db3','2026-10-18 17:00:06'),
(17,31,'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjMxLCJ1c2VyTmFtZSI6ImRhdmlkMkBnbWFpbC5jb20iLCJlbWFpbCI6ImRhdmlkMkBnbWFpbC5jb20iLCJyb2xlIjoidXNlciIsImlhdCI6MTc5MjMzMjAzNCwiZXhwIjoxNzkyMzMyOTM0fQ.p_qDRPzGJ5FvcvaTEjDzXCigVv_EWo6UMv-q7W6v-u4','2026-10-18 17:00:34','6645a19454b8bc030700811325a35f6d5bf0e67849241e6eeaba6f91607dda3a','2026-10-18 17:15:34'),
(18,29,'4e977797a71d1b7904dd0e88b384db4b1ab3db58b795a156d3c3dcff5caf9055','2026-10-18 17:46:44','716aefe0314f16c36e8ef9182532924e18464ddaf986aea70bcd0d19ff143a68','2026-10-18 15:01:44'),
(21,31,'9320c60e4f31d415132f48c24920fdc179d731e76cd8a902ec9c34fd3415b02b','2026-10-19 16:32:38','7b087aeacfb798baf7895b6c722e0ac79965ad98bf317e44555f17f14ae3bce9','2026-10-19 13:47:38');
/*!40000 ALTER TABLE `password_resets` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `profiles`
--

DROP TABLE IF EXISTS `profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `profiles` (
  `user_id` bigint(20) unsigned NOT NULL,
  `avatar_url` varchar(500) DEFAULT NULL,
  `first_name` varchar(100) DEFAULT NULL,
  `last_name` varchar(100) DEFAULT NULL,
  `bio` text DEFAULT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`user_id`),
  CONSTRAINT `fk_user_id` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `profiles`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `profiles` WRITE;
/*!40000 ALTER TABLE `profiles` DISABLE KEYS */;
INSERT INTO `profiles` VALUES
(31,'/uploads/avatar/1792666962645.jpg','Davido','Smith','Software developer','1234567890','2026-10-14 15:51:48','2026-10-22 11:02:42'),
(35,'/home/davee/nodeprc2/upload file/src/uploads/avatar/1792425818095.jpg','David','david','multer','07545454241','2026-10-15 12:38:52','2026-10-19 16:13:47'),
(37,'/uploads/avatar/1792668297406.jpg','Fidel','Owino','Feedo to the wrld','07495655655','2026-10-22 11:24:01','2026-10-22 11:24:57');
/*!40000 ALTER TABLE `profiles` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `token` varchar(255) NOT NULL,
  `expires_at` datetime NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `token` (`token`),
  KEY `fk_session_per_user` (`user_id`),
  CONSTRAINT `fk_session_per_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `user_social_link`
--

DROP TABLE IF EXISTS `user_social_link`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_social_link` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `platform` varchar(30) NOT NULL,
  `url` varchar(2048) NOT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_platform` (`user_id`,`platform`),
  CONSTRAINT `fk_socials_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_platform` CHECK (`platform` in ('facebook','x','linkedin','likedin','instagram'))
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_social_link`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `user_social_link` WRITE;
/*!40000 ALTER TABLE `user_social_link` DISABLE KEYS */;
INSERT INTO `user_social_link` VALUES
(2,35,'facebook','https://facebook.com/ergwuir','2026-10-15 15:38:52','2026-10-15 15:38:52'),
(3,35,'x','https://x.com/djghs','2026-10-15 15:38:52','2026-10-15 15:38:52'),
(4,35,'linkedin','https://linkedin.com/fedsg','2026-10-15 15:38:52','2026-10-15 15:38:52'),
(5,35,'instagram','https://instagram.com/hdksd','2026-10-15 15:38:52','2026-10-15 15:38:52'),
(9,37,'facebook','https://www.facebook.com/mew','2026-10-22 14:24:57','2026-10-22 14:24:57'),
(10,37,'x','https://x.com/kdk','2026-10-22 14:24:57','2026-10-22 14:24:57'),
(11,31,'facebook','https://facebook.com/tiu','2026-10-27 12:09:07','2026-10-27 12:09:07'),
(12,31,'x','https://x.com/tiu','2026-10-27 12:09:07','2026-10-27 12:09:07'),
(13,31,'linkedin','https://linkedin.com/tiu','2026-10-27 12:09:07','2026-10-27 12:09:07'),
(14,31,'instagram','https://instagram.com/tiu','2026-10-27 12:09:07','2026-10-27 12:09:07');
/*!40000 ALTER TABLE `user_social_link` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `username` varchar(40) NOT NULL,
  `role` enum('admin','user') NOT NULL DEFAULT 'user',
  `password_hash` varchar(255) NOT NULL COMMENT 'bcrypt hash, never plain text',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=38 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES
(28,'dave251133111@gmail.com','dave2511311131@gmail.com','admin','$2b$10$mJv.aBWDeZU2XHjhLdc7GeeNNJN9ORT0gKE9RsaYZI/qLnr7q2ttO','2026-10-14 14:29:29','2026-10-14 17:04:43'),
(29,'davecminiyka@gmail.com','davecminiyka@gmail.com','admin','$2b$10$Yhr4CFBuZ/bFtoYPAMH51uyDQHpjCZDdOUewUnFNWCDsrwcF5KTpa','2026-10-14 14:30:32','2026-10-18 17:50:27'),
(30,'dave@davee','dave@davee','user','$2b$10$qUMGKnPyEQQhUpZbo3mIneg4d16U4dJdt1IV4gDGoZd0eENCFNSYa','2026-10-14 17:03:18','2026-10-14 17:03:18'),
(31,'david2@gmail.com','david2@gmail.com','user','$2b$10$e5DIft98v69agsZbERpPP.35N7zLE1ZAyTjUmPi9TkeBoj5ypD7gC','2026-10-14 17:04:19','2026-10-14 17:21:38'),
(32,'q@eyrey.com','q@eyrey.com','user','$2b$10$N5TbHxvDxAil2lWXUKBkzujKj4UUkfDxsHNMs/oFFg9R8dHvjufzq','2026-10-15 14:23:40','2026-10-15 14:23:40'),
(33,'[object Object]','q@1eyrey.com','user','$2b$10$PC0BXOqyZiqC6VKGmL1LHeZZe2EM8IVdr3/KPd12A9ZQDVM2qZZIK','2026-10-15 14:37:34','2026-10-15 14:37:34'),
(34,'dokoth362@gmail.com','dokoth362@gmail.com','user','$2b$10$/u9ERRnHzmFC4EcM9s2qZu6J5I7qawMwLX39Tus2E3ekG26wDSE3.','2026-10-15 15:00:38','2026-10-15 15:00:38'),
(35,'jovac27833@goldlicai.com','jovac27833@goldlicai.com','user','$2b$10$149pDPbqguqa6.zWl3evNejemL/Yuu4XrdThVcM.8Tol1nv56MiXe','2026-10-15 15:01:09','2026-10-15 15:01:09'),
(36,'dave@gmail.com','dave@gmail.com','user','$2b$10$aRvxOT.PUYTjvuaMY4NFg.GcpA9x/kFoLdg/AhRsqavtO5pA/qTtG','2026-10-20 13:12:58','2026-10-20 13:12:58'),
(37,'feedo@gmail.com','feedo@gmail.com','user','$2b$10$eWn7.syoNfAvYWVLVgp3tuW1/ng9rdfO/X2qXyIE3Uvwra9094tfa','2026-10-22 14:23:16','2026-10-22 14:23:16');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Dumping routines for database 'uploadFiles'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*M!100616 SET NOTE_VERBOSITY=@OLD_NOTE_VERBOSITY */;

-- Dump completed on 2026-11-05 11:29:07
