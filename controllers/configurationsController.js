const Configuration = require('../models/Configuration');

// Récupérer toutes les configurations
exports.getAllConfigurations = async (req, res) => {
    try {
        const configurations = await Configuration.getAll();
        res.json(configurations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Récupérer la dernière configuration
exports.getLatestConfiguration = async (req, res) => {
    try {
        const configuration = await Configuration.getLatest();
        if (!configuration) {
            return res.status(404).json({ message: 'Aucune configuration trouvée' });
        }
        res.json(configuration);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Récupérer une configuration par date
exports.getConfigurationByDate = async (req, res) => {
    try {
        const configuration = await Configuration.getByDate(req.params.date);
        if (!configuration) {
            return res.status(404).json({ message: 'Configuration non trouvée' });
        }
        res.json(configuration);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Créer ou mettre à jour une configuration
exports.createOrUpdateConfiguration = async (req, res) => {
    try {
        const configuration = await Configuration.createOrUpdate(req.body);
        res.status(200).json(configuration);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Supprimer une configuration
exports.deleteConfiguration = async (req, res) => {
    try {
        const result = await Configuration.delete(req.params.date);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
