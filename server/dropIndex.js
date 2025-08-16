// dropIndexAtlas.js example
import mongoose from "mongoose";

const uri = "mongodb+srv://TaskMan:taskman@cluster0.2ggc8zd.mongodb.net/taskmanager?retryWrites=true&w=majority";

async function run() {
  await mongoose.connect(uri);

  const db = mongoose.connection.db;
  console.log("Connected to DB");

  // Drop the unique index on username
  await db.collection("users").dropIndex("username_1");
  console.log("Index dropped");

  await mongoose.disconnect();
  console.log("Disconnected");
}

run().catch(console.error);
