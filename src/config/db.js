const mongoose = require('mongoose');
const logger = require('./logger');

async function connect(uri) {
    if (!uri) throw new Error('MongoDB connection URI is required');
    mongoose.set('strictQuery', false);
    await mongoose.connect(uri);
    mongoose.connection.on('connected', () => logger.info('MongoDB connected successfully'));
    mongoose.connection.on('error', (err) => logger.error(`MongoDB connection error: ${err.message}`));
    mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected successfully'));
}


async function disconnect() {
    await mongoose.disconnect();
}

module.exports = { connect, disconnect };