import mongoose from "mongoose";

const detalleInsumoSchema = new mongoose.Schema({
  concepto: String,
  peso: Number,
});

export default mongoose.model('DetalleInsumo', detalleInsumoSchema);
