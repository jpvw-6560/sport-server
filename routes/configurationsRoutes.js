const express = require('express');
const router = express.Router();
const configurationsController = require('../controllers/configurationsController');

// Routes pour les configurations
router.get('/', configurationsController.getAllConfigurations);
router.get('/latest', configurationsController.getLatestConfiguration);
router.get('/:date', configurationsController.getConfigurationByDate);
router.post('/', configurationsController.createOrUpdateConfiguration);
router.delete('/:date', configurationsController.deleteConfiguration);

module.exports = router;
