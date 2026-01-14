const pool = require('../config/database');

class Circuit {
    // Récupérer tous les circuits
    static async getAll() {
        let conn;
        try {
            conn = await pool.getConnection();
            const rows = await conn.query('SELECT * FROM circuits ORDER BY nom');
            return rows;
        } catch (err) {
            throw err;
        } finally {
            if (conn) conn.release();
        }
    }

    // Récupérer un circuit par ID
    static async getById(id) {
        let conn;
        try {
            conn = await pool.getConnection();
            const rows = await conn.query('SELECT * FROM circuits WHERE id = ?', [id]);
            return rows[0];
        } catch (err) {
            throw err;
        } finally {
            if (conn) conn.release();
        }
    }

    // Récupérer un circuit avec ses statistiques
    static async getWithStats(id) {
        let conn;
        try {
            conn = await pool.getConnection();
            const circuit = await conn.query('SELECT * FROM circuits WHERE id = ?', [id]);
            if (!circuit[0]) return null;
            
            const stats = await conn.query(`
                SELECT 
                    CAST(COUNT(*) AS SIGNED) as nombre_sorties,
                    CAST(AVG(distance_km) AS DECIMAL(6,2)) as distance_moyenne,
                    CAST(AVG(duree_minutes) AS SIGNED) as duree_moyenne,
                    CAST(AVG(vitesse_moyenne) AS DECIMAL(5,2)) as vitesse_moyenne,
                    CAST(MAX(vitesse_max) AS DECIMAL(5,2)) as vitesse_max_record
                FROM sorties 
                WHERE circuit_id = ?
            `, [id]);
            
            return {
                ...circuit[0],
                statistiques: {
                    nombre_sorties: Number(stats[0].nombre_sorties),
                    distance_moyenne: Number(stats[0].distance_moyenne),
                    duree_moyenne: Number(stats[0].duree_moyenne),
                    vitesse_moyenne: Number(stats[0].vitesse_moyenne),
                    vitesse_max_record: Number(stats[0].vitesse_max_record)
                }
            };
        } catch (err) {
            throw err;
        } finally {
            if (conn) conn.release();
        }
    }

    // Créer un nouveau circuit
    static async create(circuitData) {
        let conn;
        try {
            conn = await pool.getConnection();
            const result = await conn.query(
                `INSERT INTO circuits (nom, description, distance_habituelle, denivele_habituel, type_terrain, carte_url) 
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    circuitData.nom, circuitData.description, circuitData.distance_habituelle,
                    circuitData.denivele_habituel, circuitData.type_terrain, circuitData.carte_url
                ]
            );
            return { id: Number(result.insertId), ...circuitData };
        } catch (err) {
            throw err;
        } finally {
            if (conn) conn.release();
        }
    }

    // Mettre à jour un circuit
    static async update(id, circuitData) {
        let conn;
        try {
            conn = await pool.getConnection();
            await conn.query(
                `UPDATE circuits SET nom = ?, description = ?, distance_habituelle = ?, 
                 denivele_habituel = ?, type_terrain = ?, carte_url = ? WHERE id = ?`,
                [
                    circuitData.nom, circuitData.description, circuitData.distance_habituelle,
                    circuitData.denivele_habituel, circuitData.type_terrain, circuitData.carte_url, id
                ]
            );
            return { id: Number(id), ...circuitData };
        } catch (err) {
            throw err;
        } finally {
            if (conn) conn.release();
        }
    }

    // Supprimer un circuit
    static async delete(id) {
        let conn;
        try {
            conn = await pool.getConnection();
            await conn.query('DELETE FROM circuits WHERE id = ?', [id]);
            return { message: 'Circuit supprimé avec succès' };
        } catch (err) {
            throw err;
        } finally {
            if (conn) conn.release();
        }
    }
}

module.exports = Circuit;
