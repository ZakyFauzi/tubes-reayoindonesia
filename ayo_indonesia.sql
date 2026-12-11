-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:4306
-- Generation Time: Dec 11, 2026 at 05:25 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `ayo_indonesia`
--

-- --------------------------------------------------------

--
-- Table structure for table `booking`
--

CREATE TABLE `booking` (
  `bookingID` int(11) NOT NULL,
  `userID` int(11) NOT NULL,
  `tglTransaksi` datetime NOT NULL,
  `statusBooking` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `booking`
--

INSERT INTO `booking` (`bookingID`, `userID`, `tglTransaksi`, `statusBooking`) VALUES
(1, 1, '2026-09-02 09:15:00', 'Lunas'),
(2, 2, '2026-09-04 14:20:00', 'Lunas'),
(3, 3, '2026-09-07 18:05:00', 'Dibatalkan'),
(4, 4, '2026-09-10 11:30:00', 'Lunas'),
(5, 5, '2026-09-12 16:45:00', 'Lunas'),
(6, 6, '2026-09-15 19:10:00', 'Kedaluwarsa'),
(7, 7, '2026-09-18 08:50:00', 'Lunas'),
(8, 8, '2026-09-20 13:25:00', 'Lunas'),
(9, 9, '2026-09-23 17:40:00', 'Lunas'),
(10, 10, '2026-09-25 20:00:00', 'Dibatalkan'),
(11, 11, '2026-09-27 10:15:00', 'Lunas'),
(12, 12, '2026-09-28 15:30:00', 'Lunas'),
(13, 13, '2026-09-29 19:50:00', 'Lunas'),
(14, 14, '2026-09-30 12:05:00', 'Menunggu'),
(15, 15, '2026-09-30 18:30:00', 'Lunas'),
(16, 16, '2026-10-02 09:40:00', 'Lunas'),
(17, 17, '2026-10-05 14:10:00', 'Lunas'),
(18, 18, '2026-10-08 16:55:00', 'Kedaluwarsa'),
(19, 19, '2026-10-10 11:20:00', 'Lunas'),
(20, 20, '2026-10-13 19:00:00', 'Lunas'),
(21, 21, '2026-10-15 08:30:00', 'Lunas'),
(22, 22, '2026-10-18 13:45:00', 'Dibatalkan'),
(23, 23, '2026-10-20 17:15:00', 'Lunas'),
(24, 24, '2026-10-22 20:20:00', 'Lunas'),
(25, 25, '2026-10-25 10:50:00', 'Lunas'),
(26, 26, '2026-10-27 15:05:00', 'Lunas'),
(27, 27, '2026-10-29 18:40:00', 'Menunggu'),
(28, 28, '2026-10-30 12:30:00', 'Lunas'),
(29, 29, '2026-10-31 19:25:00', 'Lunas'),
(30, 30, '2026-10-31 21:00:00', 'Lunas'),
(31, 31, '2026-11-02 09:00:00', 'Lunas'),
(32, 32, '2026-11-04 14:35:00', 'Lunas'),
(33, 33, '2026-11-06 16:20:00', 'Lunas'),
(34, 34, '2026-11-08 11:10:00', 'Kedaluwarsa'),
(35, 35, '2026-11-10 18:50:00', 'Lunas'),
(36, 36, '2026-11-12 08:45:00', 'Lunas'),
(37, 37, '2026-11-14 13:15:00', 'Dibatalkan'),
(38, 38, '2026-11-15 17:30:00', 'Lunas'),
(39, 39, '2026-11-16 19:45:00', 'Lunas'),
(40, 40, '2026-11-17 10:25:00', 'Lunas'),
(41, 41, '2026-11-18 15:40:00', 'Lunas'),
(42, 42, '2026-11-18 20:10:00', 'Menunggu'),
(43, 43, '2026-11-19 09:30:00', 'Lunas'),
(44, 44, '2026-11-19 16:00:00', 'Lunas'),
(45, 45, '2026-11-20 11:45:00', 'Lunas');

-- --------------------------------------------------------

--
-- Table structure for table `formasi_taktik`
--

CREATE TABLE `formasi_taktik` (
  `formasiID` int(11) NOT NULL,
  `pembuatUserID` int(11) NOT NULL,
  `namaFormasi` varchar(100) NOT NULL,
  `dataKoordinatJson` text NOT NULL,
  `fileGambarUrl` varchar(255) DEFAULT NULL,
  `tglDibuat` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `formasi_taktik`
--

INSERT INTO `formasi_taktik` (`formasiID`, `pembuatUserID`, `namaFormasi`, `dataKoordinatJson`, `fileGambarUrl`, `tglDibuat`) VALUES
(1, 1, 'Formasi Futsal Diamond 1-2-1', '{\"skema\":\"1-2-1\",\"pemain\":[{\"no\":1,\"pos\":\"GK\",\"x\":10,\"y\":50},{\"no\":4,\"pos\":\"Anchor\",\"x\":30,\"y\":50},{\"no\":7,\"pos\":\"Flank L\",\"x\":55,\"y\":20},{\"no\":10,\"pos\":\"Flank R\",\"x\":55,\"y\":80},{\"no\":9,\"pos\":\"Pivot\",\"x\":80,\"y\":50}]}', 'https://cdn.ayo.co.id/taktik/futsal_diamond.png', '2026-10-12 21:00:00'),
(2, 7, 'Mini Soccer Pressing 2-3-1', '{\"skema\":\"2-3-1\",\"pemain\":[{\"no\":1,\"pos\":\"GK\",\"x\":8,\"y\":50},{\"no\":2,\"pos\":\"CB L\",\"x\":28,\"y\":30},{\"no\":3,\"pos\":\"CB R\",\"x\":28,\"y\":70},{\"no\":6,\"pos\":\"CM\",\"x\":52,\"y\":50},{\"no\":7,\"pos\":\"LW\",\"x\":60,\"y\":15},{\"no\":11,\"pos\":\"RW\",\"x\":60,\"y\":85},{\"no\":9,\"pos\":\"ST\",\"x\":82,\"y\":50}]}', NULL, '2026-11-09 20:30:00');

-- --------------------------------------------------------

--
-- Table structure for table `jadwalslot`
--

CREATE TABLE `jadwalslot` (
  `slotID` int(11) NOT NULL,
  `lapanganID` int(11) NOT NULL,
  `bookingID` int(11) DEFAULT NULL,
  `tanggal` date NOT NULL,
  `jamMulai` time NOT NULL,
  `jamSelesai` time NOT NULL,
  `status` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `jadwalslot`
--

INSERT INTO `jadwalslot` (`slotID`, `lapanganID`, `bookingID`, `tanggal`, `jamMulai`, `jamSelesai`, `status`) VALUES
(1, 1, 1, '2026-09-02', '10:00:00', '11:00:00', 'Booked'),
(2, 3, 2, '2026-09-04', '15:00:00', '17:00:00', 'Booked'),
(3, 5, 3, '2026-09-07', '19:00:00', '20:00:00', 'Tersedia'),
(4, 7, 4, '2026-09-10', '13:00:00', '15:00:00', 'Booked'),
(5, 9, 5, '2026-09-12', '17:00:00', '18:00:00', 'Booked'),
(6, 11, 6, '2026-09-15', '20:00:00', '21:00:00', 'Tersedia'),
(7, 13, 7, '2026-09-18', '09:00:00', '11:00:00', 'Booked'),
(8, 15, 8, '2026-09-20', '14:00:00', '15:00:00', 'Booked'),
(9, 17, 9, '2026-09-23', '18:00:00', '20:00:00', 'Booked'),
(10, 19, 10, '2026-09-25', '21:00:00', '22:00:00', 'Tersedia'),
(11, 21, 11, '2026-09-27', '11:00:00', '12:00:00', 'Booked'),
(12, 22, 12, '2026-09-28', '16:00:00', '17:00:00', 'Booked'),
(13, 24, 13, '2026-09-29', '20:00:00', '21:00:00', 'Booked'),
(14, 25, 14, '2026-09-30', '13:00:00', '14:00:00', 'Terkunci'),
(15, 26, 15, '2026-09-30', '19:00:00', '21:00:00', 'Booked'),
(16, 28, 16, '2026-10-02', '10:00:00', '12:00:00', 'Booked'),
(17, 30, 17, '2026-10-05', '15:00:00', '16:00:00', 'Booked'),
(18, 31, 18, '2026-10-08', '17:00:00', '19:00:00', 'Tersedia'),
(19, 32, 19, '2026-10-10', '12:00:00', '13:00:00', 'Booked'),
(20, 34, 20, '2026-10-13', '20:00:00', '21:00:00', 'Booked'),
(21, 35, 21, '2026-10-15', '09:00:00', '10:00:00', 'Booked'),
(22, 36, 22, '2026-10-18', '14:00:00', '16:00:00', 'Tersedia'),
(23, 37, 23, '2026-10-20', '18:00:00', '19:00:00', 'Booked'),
(24, 2, 24, '2026-10-22', '21:00:00', '22:00:00', 'Booked'),
(25, 4, 25, '2026-10-25', '11:00:00', '12:00:00', 'Booked'),
(26, 6, 26, '2026-10-27', '16:00:00', '17:00:00', 'Booked'),
(27, 8, 27, '2026-10-29', '19:00:00', '21:00:00', 'Terkunci'),
(28, 10, 28, '2026-10-30', '13:00:00', '14:00:00', 'Booked'),
(29, 12, 29, '2026-10-31', '20:00:00', '21:00:00', 'Booked'),
(30, 14, 30, '2026-10-31', '08:00:00', '10:00:00', 'Booked'),
(31, 16, 31, '2026-11-02', '10:00:00', '11:00:00', 'Booked'),
(32, 18, 32, '2026-11-04', '15:00:00', '17:00:00', 'Booked'),
(33, 20, 33, '2026-11-06', '17:00:00', '18:00:00', 'Booked'),
(34, 23, 34, '2026-11-08', '12:00:00', '13:00:00', 'Tersedia'),
(35, 27, 35, '2026-11-10', '19:00:00', '20:00:00', 'Booked'),
(36, 29, 36, '2026-11-12', '09:00:00', '11:00:00', 'Booked'),
(37, 33, 37, '2026-11-14', '14:00:00', '15:00:00', 'Tersedia'),
(38, 1, 38, '2026-11-15', '18:00:00', '20:00:00', 'Booked'),
(39, 7, 39, '2026-11-16', '20:00:00', '22:00:00', 'Booked'),
(40, 9, 40, '2026-11-17', '11:00:00', '12:00:00', 'Booked'),
(41, 17, 41, '2026-11-18', '16:00:00', '18:00:00', 'Booked'),
(42, 28, 42, '2026-11-18', '21:00:00', '22:00:00', 'Terkunci'),
(43, 30, 43, '2026-11-19', '10:00:00', '11:00:00', 'Booked'),
(44, 35, 44, '2026-11-19', '17:00:00', '18:00:00', 'Booked'),
(45, 37, 45, '2026-11-20', '12:00:00', '13:00:00', 'Booked');

-- --------------------------------------------------------

--
-- Table structure for table `kas_komunitas`
--

CREATE TABLE `kas_komunitas` (
  `kasID` int(11) NOT NULL,
  `hostUserID` int(11) NOT NULL,
  `namaKomunitas` varchar(100) NOT NULL,
  `totalSaldo` decimal(12,2) NOT NULL DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `kas_komunitas`
--

INSERT INTO `kas_komunitas` (`kasID`, `hostUserID`, `namaKomunitas`, `totalSaldo`) VALUES
(1, 1, 'Futsal Malam Jumat Bandung', 850000.00),
(2, 7, 'Dago Mini Soccer Club', 1450000.00),
(3, 2, 'Badminton Ceria Siliwangi', 420000.00);

-- --------------------------------------------------------

--
-- Table structure for table `lapangan`
--

CREATE TABLE `lapangan` (
  `lapanganID` int(11) NOT NULL,
  `venueID` int(11) NOT NULL,
  `namaLapangan` varchar(100) NOT NULL,
  `jenisOlahraga` varchar(50) DEFAULT NULL,
  `tarifPerJam` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `lapangan`
--

INSERT INTO `lapangan` (`lapanganID`, `venueID`, `namaLapangan`, `jenisOlahraga`, `tarifPerJam`) VALUES
(1, 1, 'Lapangan Futsal A (Vinyl)', 'Futsal', 120000.00),
(2, 1, 'Lapangan Futsal B (Rumput Sintetis)', 'Futsal', 135000.00),
(3, 2, 'Court Badminton 1 (Karpet BWF)', 'Badminton', 65000.00),
(4, 2, 'Court Badminton 2 (Karpet BWF)', 'Badminton', 65000.00),
(5, 3, 'Lapangan Basket Indoor A', 'Basket', 150000.00),
(6, 3, 'Lapangan Basket Outdoor B', 'Basket', 110000.00),
(7, 4, 'Mini Soccer Pitch 1 (FIFA Quality)', 'Mini Soccer', 450000.00),
(8, 4, 'Mini Soccer Pitch 2', 'Mini Soccer', 400000.00),
(9, 5, 'Court Padel Panorama 1', 'Padel', 220000.00),
(10, 5, 'Court Padel Panorama 2', 'Padel', 220000.00),
(11, 6, 'Lapangan Voli Indoor Utama', 'Voli', 125000.00),
(12, 6, 'Lapangan Voli Latihan B', 'Voli', 95000.00),
(13, 7, 'Tennis Court Hard 1', 'Tenis', 140000.00),
(14, 7, 'Tennis Court Hard 2', 'Tenis', 140000.00),
(15, 8, 'Lapangan Futsal Center 1', 'Futsal', 115000.00),
(16, 8, 'Lapangan Futsal Center 2', 'Futsal', 115000.00),
(17, 9, 'Hall Badminton Court A', 'Badminton', 60000.00),
(18, 9, 'Hall Badminton Court B', 'Badminton', 60000.00),
(19, 10, 'Soccer Arena Field 1', 'Mini Soccer', 425000.00),
(20, 10, 'Soccer Arena Field 2', 'Mini Soccer', 380000.00),
(21, 11, 'Gor Basket Braga Court 1', 'Basket', 160000.00),
(22, 12, 'Lapangan Futsal Cibaduyut 1', 'Futsal', 110000.00),
(23, 12, 'Lapangan Futsal Cibaduyut 2', 'Futsal', 110000.00),
(24, 13, 'Tennis Court Riau 1', 'Tenis', 155000.00),
(25, 14, 'Mini Soccer Arcamanik Field A', 'Mini Soccer', 410000.00),
(26, 15, 'Gor Bulutangkis Court 1', 'Badminton', 55000.00),
(27, 15, 'Gor Bulutangkis Court 2', 'Badminton', 55000.00),
(28, 16, 'Futsal Park Pasirkaliki 1', 'Futsal', 130000.00),
(29, 16, 'Futsal Park Pasirkaliki 2', 'Futsal', 130000.00),
(30, 17, 'Sport Hub Gedebage Court A', 'Basket', 145000.00),
(31, 17, 'Sport Hub Gedebage Field B', 'Mini Soccer', 390000.00),
(32, 18, 'Badminton Arena Cicendo 1', 'Badminton', 70000.00),
(33, 18, 'Badminton Arena Cicendo 2', 'Badminton', 70000.00),
(34, 19, 'Lapangan Voli Sukajadi', 'Voli', 100000.00),
(35, 19, 'Lapangan Futsal Sukajadi', 'Futsal', 125000.00),
(36, 20, 'Grand Sports Complex Court 1', 'Basket', 135000.00),
(37, 20, 'Grand Sports Complex Field 2', 'Mini Soccer', 420000.00);

-- --------------------------------------------------------

--
-- Table structure for table `mutasi_kas`
--

CREATE TABLE `mutasi_kas` (
  `mutasiID` int(11) NOT NULL,
  `kasID` int(11) NOT NULL,
  `aktorUserID` int(11) NOT NULL,
  `jenisMutasi` varchar(20) NOT NULL,
  `nominal` decimal(12,2) NOT NULL,
  `keteranganTujuan` varchar(255) NOT NULL,
  `tglMutasi` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `mutasi_kas`
--

INSERT INTO `mutasi_kas` (`mutasiID`, `kasID`, `aktorUserID`, `jenisMutasi`, `nominal`, `keteranganTujuan`, `tglMutasi`) VALUES
(1, 1, 1, 'Masuk', 500000.00, 'Iuran patungan anggota bulan Oktober', '2026-10-01 19:00:00'),
(2, 1, 3, 'Masuk', 590000.00, 'Iuran patungan anggota bulan November', '2026-11-01 19:15:00'),
(3, 1, 1, 'Keluar', 240000.00, 'Pembayaran sewa Gor Futsal Merdeka (2 jam)', '2026-11-15 17:30:00'),
(4, 2, 7, 'Masuk', 2350000.00, 'Setoran kas awal musim Dago Mini Soccer', '2026-11-05 10:00:00'),
(5, 2, 7, 'Keluar', 900000.00, 'Pelunasan booking Mini Soccer Dago Highland', '2026-11-16 19:45:00'),
(6, 3, 2, 'Masuk', 550000.00, 'Patungan shuttlecock dan sewa lapangan', '2026-09-01 12:00:00'),
(7, 3, 2, 'Keluar', 130000.00, 'Booking Court Badminton Siliwangi', '2026-09-04 14:20:00');

-- --------------------------------------------------------

--
-- Table structure for table `pembayaran`
--

CREATE TABLE `pembayaran` (
  `pembayaranID` int(11) NOT NULL,
  `bookingID` int(11) NOT NULL,
  `metodeBayar` varchar(30) DEFAULT NULL,
  `jumlahBayar` decimal(12,2) NOT NULL,
  `statusBayar` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `pembayaran`
--

INSERT INTO `pembayaran` (`pembayaranID`, `bookingID`, `metodeBayar`, `jumlahBayar`, `statusBayar`) VALUES
(1, 1, 'QRIS', 120000.00, 'Berhasil'),
(2, 2, 'Virtual Account', 130000.00, 'Berhasil'),
(3, 3, 'E-Wallet', 150000.00, 'Gagal'),
(4, 4, 'QRIS', 900000.00, 'Berhasil'),
(5, 5, 'Saldo AYO', 220000.00, 'Berhasil'),
(6, 6, 'Virtual Account', 125000.00, 'Kedaluwarsa'),
(7, 7, 'E-Wallet', 280000.00, 'Berhasil'),
(8, 8, 'QRIS', 115000.00, 'Berhasil'),
(9, 9, 'Virtual Account', 120000.00, 'Berhasil'),
(10, 10, 'E-Wallet', 425000.00, 'Gagal'),
(11, 11, 'QRIS', 160000.00, 'Berhasil'),
(12, 12, 'Saldo AYO', 110000.00, 'Berhasil'),
(13, 13, 'Virtual Account', 155000.00, 'Berhasil'),
(14, 14, 'E-Wallet', 410000.00, 'Menunggu'),
(15, 15, 'QRIS', 110000.00, 'Berhasil'),
(16, 16, 'Virtual Account', 260000.00, 'Berhasil'),
(17, 17, 'E-Wallet', 145000.00, 'Berhasil'),
(18, 18, 'QRIS', 780000.00, 'Kedaluwarsa'),
(19, 19, 'Saldo AYO', 70000.00, 'Berhasil'),
(20, 20, 'Virtual Account', 155000.00, 'Berhasil'),
(21, 21, 'E-Wallet', 125000.00, 'Berhasil'),
(22, 22, 'QRIS', 270000.00, 'Gagal'),
(23, 23, 'Virtual Account', 420000.00, 'Berhasil'),
(24, 24, 'Saldo AYO', 135000.00, 'Berhasil'),
(25, 25, 'QRIS', 65000.00, 'Berhasil'),
(26, 26, 'E-Wallet', 110000.00, 'Berhasil'),
(27, 27, 'Virtual Account', 800000.00, 'Menunggu'),
(28, 28, 'QRIS', 220000.00, 'Berhasil'),
(29, 29, 'Saldo AYO', 95000.00, 'Berhasil'),
(30, 30, 'E-Wallet', 280000.00, 'Berhasil'),
(31, 31, 'QRIS', 130000.00, 'Berhasil'),
(32, 32, 'Virtual Account', 120000.00, 'Berhasil'),
(33, 33, 'E-Wallet', 380000.00, 'Berhasil'),
(34, 34, 'QRIS', 110000.00, 'Kedaluwarsa'),
(35, 35, 'Saldo AYO', 60000.00, 'Berhasil'),
(36, 36, 'Virtual Account', 260000.00, 'Berhasil'),
(37, 37, 'E-Wallet', 155000.00, 'Gagal'),
(38, 38, 'QRIS', 240000.00, 'Berhasil'),
(39, 39, 'Virtual Account', 900000.00, 'Berhasil'),
(40, 40, 'Saldo AYO', 220000.00, 'Berhasil'),
(41, 41, 'QRIS', 120000.00, 'Berhasil'),
(42, 42, 'E-Wallet', 130000.00, 'Menunggu'),
(43, 43, 'Virtual Account', 425000.00, 'Berhasil'),
(44, 44, 'Saldo AYO', 125000.00, 'Berhasil'),
(45, 45, 'QRIS', 420000.00, 'Berhasil');

-- --------------------------------------------------------

--
-- Table structure for table `roster_turnamen`
--

CREATE TABLE `roster_turnamen` (
  `rosterID` int(11) NOT NULL,
  `turnamenID` int(11) NOT NULL,
  `userID` int(11) NOT NULL,
  `namaTim` varchar(100) NOT NULL,
  `statusRoster` varchar(20) NOT NULL,
  `terakhirDiubahOleh` int(11) NOT NULL,
  `waktuPerubahan` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `roster_turnamen`
--

INSERT INTO `roster_turnamen` (`rosterID`, `turnamenID`, `userID`, `namaTim`, `statusRoster`, `terakhirDiubahOleh`, `waktuPerubahan`) VALUES
(1, 1, 1, 'Garuda Muda FC', 'Terkunci', 1, '2026-10-14 20:15:00'),
(2, 1, 3, 'Garuda Muda FC', 'Terkunci', 1, '2026-10-14 20:16:00'),
(3, 1, 5, 'Garuda Muda FC', 'Terkunci', 1, '2026-10-14 20:18:00'),
(4, 2, 7, 'Dago United', 'Aktif', 7, '2026-11-10 12:30:00'),
(5, 2, 9, 'Dago United', 'Aktif', 7, '2026-11-10 12:35:00'),
(6, 2, 11, 'Dago United', 'Cadangan', 7, '2026-11-12 18:00:00'),
(7, 3, 2, 'Siliwangi Smash', 'Aktif', 2, '2026-12-05 09:20:00'),
(8, 3, 4, 'Siliwangi Smash', 'Aktif', 2, '2026-12-05 09:22:00');

-- --------------------------------------------------------

--
-- Table structure for table `turnamen`
--

CREATE TABLE `turnamen` (
  `turnamenID` int(11) NOT NULL,
  `namaTurnamen` varchar(100) NOT NULL,
  `batasPendaftaran` datetime NOT NULL,
  `statusTurnamen` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `turnamen`
--

INSERT INTO `turnamen` (`turnamenID`, `namaTurnamen`, `batasPendaftaran`, `statusTurnamen`) VALUES
(1, 'Bandung Futsal Championship 2026', '2026-10-15 23:59:59', 'Selesai'),
(2, 'AYO Mini Soccer Cup Vol. 4', '2026-11-25 23:59:59', 'Berlangsung'),
(3, 'Siliwangi Badminton Open 2026', '2026-12-20 23:59:59', 'Buka Pendaftaran');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `userID` int(11) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `nomorHp` varchar(20) DEFAULT NULL,
  `kataSandi` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`userID`, `nama`, `email`, `nomorHp`, `kataSandi`) VALUES
(1, 'Raka Pratama', 'raka.pratama01@mail.com', '081234567801', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(2, 'Nadia Kusuma', 'nadia.kusuma02@mail.com', '081234567802', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(3, 'Bagas Wijaya', 'bagas.wijaya03@mail.com', '081234567803', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(4, 'Salsa Maharani', 'salsa.maharani04@mail.com', '081234567804', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(5, 'Fajar Nugroho', 'fajar.nugroho05@mail.com', '081234567805', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(6, 'Aulia Ramadhani', 'aulia.ramadhani06@mail.com', '081234567806', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(7, 'Dimas Saputra', 'dimas.saputra07@mail.com', '081234567807', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(8, 'Tari Anggraini', 'tari.anggraini08@mail.com', '081234567808', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(9, 'Hendra Gunawan', 'hendra.gunawan09@mail.com', '081234567809', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(10, 'Citra Permata', 'citra.permata10@mail.com', '081234567810', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(11, 'Yoga Santoso', 'yoga.santoso11@mail.com', '081234567811', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(12, 'Dina Kartika', 'dina.kartika12@mail.com', '081234567812', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(13, 'Reza Pahlevi', 'reza.pahlevi13@mail.com', '081234567813', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(14, 'Mutiara Putri', 'mutiara.putri14@mail.com', '081234567814', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(15, 'Arif Hidayat', 'arif.hidayat15@mail.com', '081234567815', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(16, 'Sinta Dewi', 'sinta.dewi16@mail.com', '081234567816', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(17, 'Bima Mahendra', 'bima.mahendra17@mail.com', '081234567817', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(18, 'Kirana Larasati', 'kirana.larasati18@mail.com', '081234567818', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(19, 'Rizky Firmansyah', 'rizky.firmansyah19@mail.com', '081234567819', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(20, 'Anisa Wulandari', 'anisa.wulandari20@mail.com', '081234567820', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(21, 'Galih Setiawan', 'galih.setiawan21@mail.com', '081234567821', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(22, 'Nabila Zahra', 'nabila.zahra22@mail.com', '081234567822', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(23, 'Taufik Rahman', 'taufik.rahman23@mail.com', '081234567823', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(24, 'Vina Oktaviani', 'vina.oktaviani24@mail.com', '081234567824', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(25, 'Bayu Aditya', 'bayu.aditya25@mail.com', '081234567825', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(26, 'Lestari Susanti', 'lestari.susanti26@mail.com', '081234567826', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(27, 'Ilham Maulana', 'ilham.maulana27@mail.com', '081234567827', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(28, 'Maya Safitri', 'maya.safitri28@mail.com', '081234567828', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(29, 'Eko Prasetyo', 'eko.prasetyo29@mail.com', '081234567829', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(30, 'Putri Amelia', 'putri.amelia30@mail.com', '081234567830', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(31, 'Hafiz Alfarizi', 'hafiz.alfarizi31@mail.com', '081234567831', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(32, 'Dewi Anggraeni', 'dewi.anggraeni32@mail.com', '081234567832', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(33, 'Satria Permana', 'satria.permana33@mail.com', '081234567833', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(34, 'Rina Marlina', 'rina.marlina34@mail.com', '081234567834', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(35, 'Fikri Haikal', 'fikri.haikal35@mail.com', '081234567835', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(36, 'Salma Salsabila', 'salma.salsabila36@mail.com', '081234567836', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(37, 'Daffa Hakim', 'daffa.hakim37@mail.com', '081234567837', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(38, 'Novianti Sari', 'novianti.sari38@mail.com', '081234567838', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(39, 'Gilang Ramadhan', 'gilang.ramadhan39@mail.com', '081234567839', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(40, 'Yuniar Cahyani', 'yuniar.cahyani40@mail.com', '081234567840', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(41, 'Aldiansyah Putra', 'aldiansyah.putra41@mail.com', '081234567841', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(42, 'Kamelia Azzahra', 'kamelia.azzahra42@mail.com', '081234567842', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(43, 'Wahyu Hermawan', 'wahyu.hermawan43@mail.com', '081234567843', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(44, 'Intan Permatasari', 'intan.permatasari44@mail.com', '081234567844', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(45, 'Kevin Kurniawan', 'kevin.kurniawan45@mail.com', '081234567845', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(46, 'Melani Putri', 'melani.putri46@mail.com', '081234567846', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(47, 'Rendi Gunardi', 'rendi.gunardi47@mail.com', '081234567847', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(48, 'Shifa Fauziah', 'shifa.fauziah48@mail.com', '081234567848', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(49, 'Zaki Fadillah', 'zaki.fadillah49@mail.com', '081234567849', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi'),
(50, 'Amira Khairunnisa', 'amira.khairunnisa50@mail.com', '081234567850', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

-- --------------------------------------------------------

--
-- Table structure for table `venue`
--

CREATE TABLE `venue` (
  `venueID` int(11) NOT NULL,
  `namaVenue` varchar(100) NOT NULL,
  `lokasi` varchar(255) DEFAULT NULL,
  `jamOperasional` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `venue`
--

INSERT INTO `venue` (`venueID`, `namaVenue`, `lokasi`, `jamOperasional`) VALUES
(1, 'Gor Futsal Merdeka Bandung', 'Jl. Merdeka No. 45, Bandung', '06:00 - 23:00'),
(2, 'Arena Badminton Siliwangi', 'Jl. Lombok No. 18, Bandung', '07:00 - 22:00'),
(3, 'Lapangan Basket Cihampelas Sport', 'Jl. Cihampelas No. 112, Bandung', '08:00 - 22:00'),
(4, 'Mini Soccer Dago Highland', 'Jl. Ir. H. Juanda No. 210, Bandung', '06:00 - 24:00'),
(5, 'Padel Club Setiabudi', 'Jl. Dr. Setiabudi No. 88, Bandung', '07:00 - 22:00'),
(6, 'Gor Voli Pajajaran Arena', 'Jl. Pajajaran No. 64, Bandung', '07:00 - 21:00'),
(7, 'Lapangan Tenis Buah Batu', 'Jl. Buah Batu No. 159, Bandung', '06:00 - 21:00'),
(8, 'Futsal Center Antapani', 'Jl. Terusan Jakarta No. 73, Bandung', '08:00 - 23:00'),
(9, 'Badminton Hall Kiaracondong', 'Jl. Ibrahim Adjie No. 92, Bandung', '07:00 - 22:00'),
(10, 'Soccer Arena Soekarno Hatta', 'Jl. Soekarno Hatta No. 410, Bandung', '06:00 - 23:00'),
(11, 'Gor Basket Braga Sport', 'Jl. Braga No. 31, Bandung', '09:00 - 22:00'),
(12, 'Lapangan Futsal Cibaduyut', 'Jl. Cibaduyut Raya No. 54, Bandung', '08:00 - 22:00'),
(13, 'Tennis Court Riau Valley', 'Jl. L.L.R.E. Martadinata No. 129, Bandung', '06:00 - 21:00'),
(14, 'Mini Soccer Arcamanik', 'Jl. Pacuan Kuda No. 19, Bandung', '06:00 - 23:00'),
(15, 'Gor Bulutangkis Ujungberung', 'Jl. A.H. Nasution No. 255, Bandung', '07:00 - 22:00'),
(16, 'Futsal Park Pasirkaliki', 'Jl. Pasirkaliki No. 101, Bandung', '08:00 - 23:00'),
(17, 'Sport Hub Gedebage', 'Jl. Soekarno Hatta No. 615, Bandung', '06:00 - 22:00'),
(18, 'Badminton Arena Cicendo', 'Jl. Cicendo No. 27, Bandung', '07:00 - 22:00'),
(19, 'Lapangan Voli & Futsal Sukajadi', 'Jl. Sukajadi No. 176, Bandung', '07:00 - 22:00'),
(20, 'Grand Sports Complex Cimahi', 'Jl. Amir Mahmud No. 302, Cimahi', '06:00 - 23:00');

-- --------------------------------------------------------

--
-- Table structure for table `verifikasi_identitas`
--

CREATE TABLE `verifikasi_identitas` (
  `verifikasiID` int(11) NOT NULL,
  `userID` int(11) NOT NULL,
  `nik` varchar(16) NOT NULL,
  `fotoKtpUrl` varchar(255) NOT NULL,
  `statusVerifikasi` varchar(20) NOT NULL,
  `tglVerifikasi` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `verifikasi_identitas`
--

INSERT INTO `verifikasi_identitas` (`verifikasiID`, `userID`, `nik`, `fotoKtpUrl`, `statusVerifikasi`, `tglVerifikasi`) VALUES
(1, 1, '3273011205980001', 'https://cdn.ayo.co.id/kyc/ktp_user_01.jpg', 'Terverifikasi', '2026-08-20 10:15:00'),
(2, 2, '3273025408990002', 'https://cdn.ayo.co.id/kyc/ktp_user_02.jpg', 'Terverifikasi', '2026-08-21 14:30:00'),
(3, 3, '3273031503970003', 'https://cdn.ayo.co.id/kyc/ktp_user_03.jpg', 'Terverifikasi', '2026-08-22 09:45:00'),
(4, 4, '3273046211000004', 'https://cdn.ayo.co.id/kyc/ktp_user_04.jpg', 'Menunggu', NULL),
(5, 5, '3273050907960005', 'https://cdn.ayo.co.id/kyc/ktp_user_05.jpg', 'Terverifikasi', '2026-08-25 16:20:00'),
(6, 7, '3273072101990007', 'https://cdn.ayo.co.id/kyc/ktp_user_07.jpg', 'Ditolak', '2026-08-26 11:05:00'),
(7, 11, '3273111809950011', 'https://cdn.ayo.co.id/kyc/ktp_user_11.jpg', 'Terverifikasi', '2026-09-01 13:10:00'),
(8, 15, '3273150404980015', 'https://cdn.ayo.co.id/kyc/ktp_user_15.jpg', 'Terverifikasi', '2026-09-03 17:00:00');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `booking`
--
ALTER TABLE `booking`
  ADD PRIMARY KEY (`bookingID`),
  ADD KEY `fk_booking_user` (`userID`);

--
-- Indexes for table `formasi_taktik`
--
ALTER TABLE `formasi_taktik`
  ADD PRIMARY KEY (`formasiID`),
  ADD KEY `fk_formasi_user` (`pembuatUserID`);

--
-- Indexes for table `jadwalslot`
--
ALTER TABLE `jadwalslot`
  ADD PRIMARY KEY (`slotID`),
  ADD KEY `fk_jadwalslot_lapangan` (`lapanganID`),
  ADD KEY `fk_jadwalslot_booking` (`bookingID`);

--
-- Indexes for table `kas_komunitas`
--
ALTER TABLE `kas_komunitas`
  ADD PRIMARY KEY (`kasID`),
  ADD KEY `fk_kas_host` (`hostUserID`);

--
-- Indexes for table `lapangan`
--
ALTER TABLE `lapangan`
  ADD PRIMARY KEY (`lapanganID`),
  ADD KEY `fk_lapangan_venue` (`venueID`);

--
-- Indexes for table `mutasi_kas`
--
ALTER TABLE `mutasi_kas`
  ADD PRIMARY KEY (`mutasiID`),
  ADD KEY `fk_mutasi_kas` (`kasID`),
  ADD KEY `fk_mutasi_user` (`aktorUserID`);

--
-- Indexes for table `pembayaran`
--
ALTER TABLE `pembayaran`
  ADD PRIMARY KEY (`pembayaranID`),
  ADD UNIQUE KEY `bookingID` (`bookingID`);

--
-- Indexes for table `roster_turnamen`
--
ALTER TABLE `roster_turnamen`
  ADD PRIMARY KEY (`rosterID`),
  ADD KEY `fk_roster_turnamen` (`turnamenID`),
  ADD KEY `fk_roster_user` (`userID`),
  ADD KEY `fk_roster_editor` (`terakhirDiubahOleh`);

--
-- Indexes for table `turnamen`
--
ALTER TABLE `turnamen`
  ADD PRIMARY KEY (`turnamenID`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`userID`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `venue`
--
ALTER TABLE `venue`
  ADD PRIMARY KEY (`venueID`);

--
-- Indexes for table `verifikasi_identitas`
--
ALTER TABLE `verifikasi_identitas`
  ADD PRIMARY KEY (`verifikasiID`),
  ADD UNIQUE KEY `userID` (`userID`),
  ADD UNIQUE KEY `nik` (`nik`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `booking`
--
ALTER TABLE `booking`
  MODIFY `bookingID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=46;

--
-- AUTO_INCREMENT for table `formasi_taktik`
--
ALTER TABLE `formasi_taktik`
  MODIFY `formasiID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `jadwalslot`
--
ALTER TABLE `jadwalslot`
  MODIFY `slotID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=46;

--
-- AUTO_INCREMENT for table `kas_komunitas`
--
ALTER TABLE `kas_komunitas`
  MODIFY `kasID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `lapangan`
--
ALTER TABLE `lapangan`
  MODIFY `lapanganID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=38;

--
-- AUTO_INCREMENT for table `mutasi_kas`
--
ALTER TABLE `mutasi_kas`
  MODIFY `mutasiID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `pembayaran`
--
ALTER TABLE `pembayaran`
  MODIFY `pembayaranID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=46;

--
-- AUTO_INCREMENT for table `roster_turnamen`
--
ALTER TABLE `roster_turnamen`
  MODIFY `rosterID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `turnamen`
--
ALTER TABLE `turnamen`
  MODIFY `turnamenID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `userID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=51;

--
-- AUTO_INCREMENT for table `venue`
--
ALTER TABLE `venue`
  MODIFY `venueID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `verifikasi_identitas`
--
ALTER TABLE `verifikasi_identitas`
  MODIFY `verifikasiID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `booking`
--
ALTER TABLE `booking`
  ADD CONSTRAINT `fk_booking_user` FOREIGN KEY (`userID`) REFERENCES `users` (`userID`);

--
-- Constraints for table `formasi_taktik`
--
ALTER TABLE `formasi_taktik`
  ADD CONSTRAINT `fk_formasi_user` FOREIGN KEY (`pembuatUserID`) REFERENCES `users` (`userID`);

--
-- Constraints for table `jadwalslot`
--
ALTER TABLE `jadwalslot`
  ADD CONSTRAINT `fk_jadwalslot_booking` FOREIGN KEY (`bookingID`) REFERENCES `booking` (`bookingID`),
  ADD CONSTRAINT `fk_jadwalslot_lapangan` FOREIGN KEY (`lapanganID`) REFERENCES `lapangan` (`lapanganID`);

--
-- Constraints for table `kas_komunitas`
--
ALTER TABLE `kas_komunitas`
  ADD CONSTRAINT `fk_kas_host` FOREIGN KEY (`hostUserID`) REFERENCES `users` (`userID`);

--
-- Constraints for table `lapangan`
--
ALTER TABLE `lapangan`
  ADD CONSTRAINT `fk_lapangan_venue` FOREIGN KEY (`venueID`) REFERENCES `venue` (`venueID`);

--
-- Constraints for table `mutasi_kas`
--
ALTER TABLE `mutasi_kas`
  ADD CONSTRAINT `fk_mutasi_kas` FOREIGN KEY (`kasID`) REFERENCES `kas_komunitas` (`kasID`),
  ADD CONSTRAINT `fk_mutasi_user` FOREIGN KEY (`aktorUserID`) REFERENCES `users` (`userID`);

--
-- Constraints for table `pembayaran`
--
ALTER TABLE `pembayaran`
  ADD CONSTRAINT `fk_pembayaran_booking` FOREIGN KEY (`bookingID`) REFERENCES `booking` (`bookingID`);

--
-- Constraints for table `roster_turnamen`
--
ALTER TABLE `roster_turnamen`
  ADD CONSTRAINT `fk_roster_editor` FOREIGN KEY (`terakhirDiubahOleh`) REFERENCES `users` (`userID`),
  ADD CONSTRAINT `fk_roster_turnamen` FOREIGN KEY (`turnamenID`) REFERENCES `turnamen` (`turnamenID`),
  ADD CONSTRAINT `fk_roster_user` FOREIGN KEY (`userID`) REFERENCES `users` (`userID`);

--
-- Constraints for table `verifikasi_identitas`
--
ALTER TABLE `verifikasi_identitas`
  ADD CONSTRAINT `fk_verifikasi_user` FOREIGN KEY (`userID`) REFERENCES `users` (`userID`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
