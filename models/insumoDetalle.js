import mongoose from "mongoose";

const insumoDetalleSchema = new mongoose.Schema({
  insumo: { type: mongoose.Schema.Types.ObjectId, ref: 'Insumo' },
  detalle_insumo: { type: mongoose.Schema.Types.ObjectId, ref: 'DetalleInsumo' },
});

export default mongoose.model('InsumoDetalle', insumoDetalleSchema);
