const mongoose = require('mongoose');
const models = require('../models');

module.exports = async () => {
  // Connect to MongoDB
  await mongoose.connect(process.env.MONGO_URI);

  // Select models for index initialization
  const list = Object.entries(models).filter(([name]) => {
    return (
      process.env.LOCAL_AUTH === 'true' ||
      !['User', 'Batch'].includes(name)
    );
  });

  // Initialize indexes for selected models
  await Promise.all(
    list.map(([, model]) => model.init())
  );

  console.log(
    'MongoDB connected and indexes ready:',
    mongoose.connection.name
  );
};