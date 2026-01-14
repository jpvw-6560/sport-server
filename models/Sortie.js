const pool = require('../config/database');

class Sortie {
    // Récupérer toutes les sorties
    static async getAll() {
        let conn;
        try {
            conn = await pool.getConnection();
            const rows = await conn.query(`
                SELECT s.*, c.nom as circuit_nom, c.description as circuit_description
                FROM sorties s
                LEFT JOIN circuits c ON s.circuit_id = c.id
                ORDER BY s.date_sortie DESC, s.heure_depart DESC
            `);
            return rows;
        } catch (err) {
            throw err;
        } finally {
            if (conn) conn.release();
        }
    }

    // Récupérer une sortie par ID
    static async getById(id) {
        let conn;
        try {
            conn = await pool.getConnection();
            const rows = await conn.query(`
                SELECT s.*, c.nom as circuit_nom, c.description as circuit_description
                FROM sorties s
                LEFT JOIN circuits c ON s.circuit_id = c.id
                WHERE s.id = ?
            `, [id]);
            return rows[0];
        } catch (err) {
            throw err;
        } finally {
            if (conn) conn.release();
        }
    }

    // Créer une nouvelle sortie
    static async create(sortieData) {
        let conn;
        try {
            conn = await pool.getConnection();
            const result = await conn.query(
                `INSERT INTO sorties (
                    type_activite, date_sortie, heure_depart, duree_minutes, 
                    distance_km, vitesse_moyenne, vitesse_max, denivele_positif,
                    pulsations_sous_seuil, pulsations_zone_normale, 
                    pulsations_au_dessus_seuil, calories, meteo, indice_ruffier_dickson, circuit_id, notes
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    sortieData.type_activite, sortieData.date_sortie, sortieData.heure_depart, 
                    sortieData.duree_minutes, sortieData.distance_km, sortieData.vitesse_moyenne,
                    sortieData.vitesse_max, sortieData.denivele_positif, sortieData.pulsations_sous_seuil, 
                    sortieData.pulsations_zone_normale, sortieData.pulsations_au_dessus_seuil, 
                    sortieData.calories, sortieData.meteo, sortieData.indice_ruffier_dickson, sortieData.circuit_id, sortieData.notes
                ]
            );
            return { id: Number(result.insertId), ...sortieData };
        } catch (err) {
            throw err;
        } finally {
            if (conn) conn.release();
        }
    }

    // Mettre à jour une sortie
    static async update(id, sortieData) {
        let conn;
        try {
            conn = await pool.getConnection();
            await conn.query(
                `UPDATE sorties SET 
                    type_activite = ?, date_sortie = ?, heure_depart = ?, duree_minutes = ?, 
                    distance_km = ?, vitesse_moyenne = ?, vitesse_max = ?, denivele_positif = ?,
                    pulsations_sous_seuil = ?, pulsations_zone_normale = ?, 
                    pulsations_au_dessus_seuil = ?, calories = ?, meteo = ?, indice_ruffier_dickson = ?, circuit_id = ?, notes = ?
                WHERE id = ?`,
                [
                    sortieData.type_activite, sortieData.date_sortie, sortieData.heure_depart, 
                    sortieData.duree_minutes, sortieData.distance_km, sortieData.vitesse_moyenne,
                    sortieData.vitesse_max, sortieData.denivele_positif, sortieData.pulsations_sous_seuil, 
                    sortieData.pulsations_zone_normale, sortieData.pulsations_au_dessus_seuil, 
                    sortieData.calories, sortieData.meteo, sortieData.indice_ruffier_dickson, sortieData.circuit_id, sortieData.notes, id
                ]
            );
            return { id: Number(id), ...sortieData };
        } catch (err) {
            throw err;
        } finally {
            if (conn) conn.release();
        }
    }

    // Supprimer une sortie
    static async delete(id) {
        let conn;
        try {
            conn = await pool.getConnection();
            await conn.query('DELETE FROM sorties WHERE id = ?', [id]);
            return { message: 'Sortie supprimée avec succès' };
        } catch (err) {
            throw err;
        } finally {
            if (conn) conn.release();
        }
    }
}

module.exports = Sortie;
