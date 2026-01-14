CREATE DATABASE IF NOT EXISTS sorties_db;
USE sorties_db;

-- Table des circuits
CREATE TABLE IF NOT EXISTS circuits (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    distance_habituelle DECIMAL(6, 2) COMMENT 'Distance habituelle en km',
    denivele_habituel INT COMMENT 'Dénivelé positif habituel en mètres',
    type_terrain VARCHAR(100) COMMENT 'Route, sentier, mixte, etc.',
    carte_url TEXT COMMENT 'URL vers la carte du circuit',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des sorties
CREATE TABLE IF NOT EXISTS sorties (
    id INT AUTO_INCREMENT PRIMARY KEY,
    type_activite ENUM('velo', 'pied', 'rouleaux') NOT NULL,
    date_sortie DATE NOT NULL,
    heure_depart TIME NOT NULL,
    duree_minutes INT NOT NULL COMMENT 'Durée du parcours en minutes',
    distance_km DECIMAL(6, 2) NOT NULL COMMENT 'Distance en kilomètres',
    vitesse_moyenne DECIMAL(5, 2) COMMENT 'Vitesse moyenne en km/h',
    vitesse_max DECIMAL(5, 2) COMMENT 'Vitesse maximale en km/h',
    denivele_positif INT COMMENT 'Dénivelé positif en mètres',
    pulsations_sous_seuil INT DEFAULT 0 COMMENT 'Durée en minutes sous le seuil bas',
    pulsations_zone_normale INT DEFAULT 0 COMMENT 'Durée en minutes entre seuil bas et haut',
    pulsations_au_dessus_seuil INT DEFAULT 0 COMMENT 'Durée en minutes au-dessus du seuil haut',
    calories INT COMMENT 'Calories brûlées',
    meteo VARCHAR(100) COMMENT 'Conditions météo (ensoleillé, nuageux, pluie, etc.)',
    circuit_id INT COMMENT 'Référence au circuit',
    notes TEXT COMMENT 'Notes ou remarques sur la sortie',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (circuit_id) REFERENCES circuits(id) ON DELETE SET NULL
);

-- Données d'exemple circuits
INSERT INTO circuits (nom, description, distance_habituelle, denivele_habituel, type_terrain, carte_url) VALUES
('Circuit des lacs', 'Boucle autour des trois lacs', 35.0, 400, 'Route', 'https://example.com/circuit-lacs'),
('Parc municipal', 'Tour du parc avec quelques montées', 7.0, 90, 'Sentier', NULL),
('Route des collines', 'Parcours vallonné avec belles vues', 28.0, 350, 'Route', 'https://example.com/route-collines'),
('Boucle de la forêt', 'Sentier forestier avec dénivelé', 32.0, 500, 'Mixte', NULL);

-- Données d'exemple sorties
INSERT INTO sorties (type_activite, date_sortie, heure_depart, duree_minutes, distance_km, 
                     vitesse_moyenne, vitesse_max, denivele_positif,
                     pulsations_sous_seuil, pulsations_zone_normale, pulsations_au_dessus_seuil, 
                     calories, meteo, circuit_id, notes) VALUES
('velo', '2026-01-10', '08:30:00', 120, 35.5, 17.75, 42.3, 420, 15, 90, 15, 850, 'Ensoleillé', 1, 'Excellente sortie'),
('pied', '2026-01-12', '07:00:00', 45, 6.8, 9.07, 12.5, 85, 5, 35, 5, 320, 'Nuageux', 2, NULL),
('velo', '2026-01-14', '14:00:00', 90, 28.2, 18.8, 38.6, 350, 10, 70, 10, 680, 'Partiellement nuageux', 3, 'Bon rythme');
