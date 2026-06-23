const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config();
const MONGO_URI = process.env.MONGO_URI;

const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Mongoose Connected Successfully.");
  } catch (err) {
    console.log("Mongoose Connection Failed.");
    console.error("FULL ERROR ↓↓↓");
    console.error(err);
  }
};

module.exports = connectDB;
