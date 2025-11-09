import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  email: String,
  password_hash: String,
  rol: String,
  fecha_creacion: Date,
});

export default mongoose.model("User", userSchema);
