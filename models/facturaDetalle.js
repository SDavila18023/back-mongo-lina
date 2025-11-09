import mongoose from "mongoose";

const facturaDetalleSchema = new mongoose.Schema({
  cantidad_prendas: Number,
  especificacion_prenda: String,
  correct_otros: String,
  valor_uni_prenda: Number,
  factura: { type: mongoose.Schema.Types.ObjectId, ref: 'Factura' },
});

export default mongoose.model('FacturaDetalle', facturaDetalleSchema);
