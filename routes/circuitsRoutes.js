const express = require('express');
const router = express.Router();
const circuitsController = require('../controllers/circuitsController');

// Routes CRUD pour les circuits
router.get('/', circuitsController.getAllCircuits);
router.get('/:id', circuitsController.getCircuitById);
router.get('/:id/stats', circuitsController.getCircuitWithStats);
router.post('/', circuitsController.createCircuit);
router.put('/:id', circuitsController.updateCircuit);
router.delete('/:id', circuitsController.deleteCircuit);

module.exports = router;
