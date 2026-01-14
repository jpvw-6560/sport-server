const Circuit = require('../models/Circuit');

// Récupérer tous les circuits
exports.getAllCircuits = async (req, res) => {
    try {
        const circuits = await Circuit.getAll();
        res.json(circuits);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Récupérer un circuit par ID
exports.getCircuitById = async (req, res) => {
    try {
        const circuit = await Circuit.getById(req.params.id);
        if (!circuit) {
            return res.status(404).json({ message: 'Circuit non trouvé' });
        }
        res.json(circuit);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Récupérer un circuit avec ses statistiques
exports.getCircuitWithStats = async (req, res) => {
    try {
        const circuit = await Circuit.getWithStats(req.params.id);
        if (!circuit) {
            return res.status(404).json({ message: 'Circuit non trouvé' });
        }
        res.json(circuit);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Créer un nouveau circuit
exports.createCircuit = async (req, res) => {
    try {
        const newCircuit = await Circuit.create(req.body);
        res.status(201).json(newCircuit);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Mettre à jour un circuit
exports.updateCircuit = async (req, res) => {
    try {
        const updatedCircuit = await Circuit.update(req.params.id, req.body);
        res.json(updatedCircuit);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Supprimer un circuit
exports.deleteCircuit = async (req, res) => {
    try {
        const result = await Circuit.delete(req.params.id);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
