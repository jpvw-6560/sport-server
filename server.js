const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3003;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Routes
const sortiesRoutes = require('./routes/sortiesRoutes');
const circuitsRoutes = require('./routes/circuitsRoutes');
const configurationsRoutes = require('./routes/configurationsRoutes');
app.use('/api/sorties', sortiesRoutes);
app.use('/api/circuits', circuitsRoutes);
app.use('/api/configurations', configurationsRoutes);

// Route de test
app.get('/', (req, res) => {
    res.json({ message: 'Bienvenue sur le serveur Sorties!' });
});

// Démarrage du serveur
app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
});
