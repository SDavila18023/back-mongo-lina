import mongoose from "mongoose";

const facturaSchema = new mongoose.Schema({
  cod_factura: String,
  fecha_creacion_fct: Date,
  fecha_final_fct: Date,
  valor_fct: Number,
  cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'Cliente' },
  estado: String,

  // 🔽 Agrega esta línea para permitir el populate
  factura_detalle: [{ type: mongoose.Schema.Types.ObjectId, ref: 'FacturaDetalle' }]
});

export default mongoose.model('Factura', facturaSchema);
