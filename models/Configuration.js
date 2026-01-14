const pool = require('../config/database');

class Configuration {
    // Récupérer toutes les configurations
    static async getAll() {
        let conn;
        try {
            conn = await pool.getConnection();
            const rows = await conn.query('SELECT * FROM configuration ORDER BY date DESC');
            return rows;
        } catch (err) {
            throw err;
        } finally {
            if (conn) conn.release();
        }
    }

    // Récupérer la dernière configuration
    static async getLatest() {
        let conn;
        try {
            conn = await pool.getConnection();
            const rows = await conn.query('SELECT * FROM configuration ORDER BY date DESC LIMIT 1');
            return rows[0] || null;
        } catch (err) {
            throw err;
        } finally {
            if (conn) conn.release();
        }
    }

    // Récupérer une configuration par date
    static async getByDate(date) {
        let conn;
        try {
            conn = await pool.getConnection();
            const rows = await conn.query('SELECT * FROM configuration WHERE date = ?', [date]);
            return rows[0];
        } catch (err) {
            throw err;
        } finally {
            if (conn) conn.release();
        }
    }

    // Créer ou mettre à jour une configuration
    static async createOrUpdate(configData) {
        let conn;
        try {
            conn = await pool.getConnection();
            const existing = await conn.query('SELECT id FROM configuration WHERE date = ?', [configData.date]);
            
            if (existing.length > 0) {
                // Update
                await conn.query(
                    `UPDATE configuration SET 
                        poids = ?, pulsations_repos = ?, pulsations_max = ?,
                        seuil_bas = ?, seuil_haut = ?
                    WHERE date = ?`,
                    [
                        configData.poids, configData.pulsations_repos, configData.pulsations_max,
                        configData.seuil_bas, configData.seuil_haut, configData.date
                    ]
                );
                return { id: existing[0].id, ...configData };
            } else {
                // Create
                const result = await conn.query(
                    `INSERT INTO configuration (date, poids, pulsations_repos, pulsations_max, seuil_bas, seuil_haut)
                     VALUES (?, ?, ?, ?, ?, ?)`,
                    [
                        configData.date, configData.poids, configData.pulsations_repos,
                        configData.pulsations_max, configData.seuil_bas, configData.seuil_haut
                    ]
                );
                return { id: Number(result.insertId), ...configData };
            }
        } catch (err) {
            throw err;
        } finally {
            if (conn) conn.release();
        }
    }

    // Supprimer une configuration
    static async delete(date) {
        let conn;
        try {
            conn = await pool.getConnection();
            await conn.query('DELETE FROM configuration WHERE date = ?', [date]);
            return { message: 'Configuration supprimée avec succès' };
        } catch (err) {
            throw err;
        } finally {
            if (conn) conn.release();
        }
    }
}

module.exports = Configuration;
