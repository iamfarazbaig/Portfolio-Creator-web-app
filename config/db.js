const mongoose = require("mongoose");
const test = require("../config/test");

exports.connectMongo = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI must be configured");
  }
  try {
    await mongoose.connect(uri, { useNewUrlParser: true, useFindAndModify: false });
    console.log("MongoDB Connected");
  } catch (err) {
    console.error("MongoDB connection failed");
    process.exit(1);
  }
};

exports.connectMongoTest = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_TEST_URI || test.db, {
      useNewUrlParser: true,
      useFindAndModify: false
    });
    console.log("MongoDB Connected");
  } catch (err) {
    console.error("MongoDB test connection failed");
    process.exit(1);
  }
};
