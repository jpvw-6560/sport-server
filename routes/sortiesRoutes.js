const express = require('express');
const router = express.Router();
const sortiesController = require('../controllers/sortiesController');

// Routes CRUD pour les sorties
router.get('/', sortiesController.getAllSorties);
router.get('/:id', sortiesController.getSortieById);
router.post('/', sortiesController.createSortie);
router.put('/:id', sortiesController.updateSortie);
router.delete('/:id', sortiesController.deleteSortie);

module.exports = router;
