import mongoose from "mongoose";

const insumoSchema = new mongoose.Schema({
  nom_insumo: String,
  valor_insumo: Number,
  detalle_insumo: { type: mongoose.Schema.Types.ObjectId, ref: 'DetalleInsumo' },
});

export default mongoose.model('Insumo', insumoSchema);
