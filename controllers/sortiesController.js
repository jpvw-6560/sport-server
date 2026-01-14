const Sortie = require('../models/Sortie');

// Récupérer toutes les sorties
exports.getAllSorties = async (req, res) => {
    try {
        const sorties = await Sortie.getAll();
        res.json(sorties);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Récupérer une sortie par ID
exports.getSortieById = async (req, res) => {
    try {
        const sortie = await Sortie.getById(req.params.id);
        if (!sortie) {
            return res.status(404).json({ message: 'Sortie non trouvée' });
        }
        res.json(sortie);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Créer une nouvelle sortie
exports.createSortie = async (req, res) => {
    try {
        const newSortie = await Sortie.create(req.body);
        res.status(201).json(newSortie);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Mettre à jour une sortie
exports.updateSortie = async (req, res) => {
    try {
        const updatedSortie = await Sortie.update(req.params.id, req.body);
        res.json(updatedSortie);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Supprimer une sortie
exports.deleteSortie = async (req, res) => {
    try {
        const result = await Sortie.delete(req.params.id);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
