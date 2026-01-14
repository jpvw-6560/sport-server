# Sorties Server

Application de gestion de sorties sportives (vélo/pied) développée avec Node.js, Express et MariaDB suivant l'architecture MVC.

## Fonctionnalités

Enregistrement complet de vos sorties sportives :
- Type d'activité (vélo ou pied)
- Date et heure de départ
- Durée et distance du parcours
- Données de pulsations cardiaques (3 zones)
- Calories brûlées
- Conditions météo
- Circuit et carte du parcours

## Installation

```bash
npm install
```

## Configuration

Modifiez le fichier `.env` avec vos paramètres de base de données.

## Démarrage

```bash
npm start
```

## API

- `GET /api/sorties` - Liste toutes les sorties
- `GET /api/sorties/:id` - Récupère une sortie
- `POST /api/sorties` - Crée une sortie
- `PUT /api/sorties/:id` - Met à jour une sortie
- `DELETE /api/sorties/:id` - Supprime une sortie

Consultez `start.txt` pour plus de détails.
