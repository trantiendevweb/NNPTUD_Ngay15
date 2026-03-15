const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nnptud_c3';

let connectionPromise;

function initMongo() {
  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = mongoose
    .connect(MONGO_URI, {
      serverSelectionTimeoutMS: Number(process.env.MONGO_TIMEOUT_MS || 5000)
    })
    .then(() => mongoose.connection);

  return connectionPromise;
}

module.exports = {
  initMongo
};
