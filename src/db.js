const knex = require('knex');
const knexConfig = require('../knexfile.js'); // adjust path if needed

// use environment from .env (default to development)
const env = process.env.NODE_ENV || 'development';

const db = knex(knexConfig[env]);

module.exports = db;
