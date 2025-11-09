import mongoose from "mongoose";

const informeSchema = new mongoose.Schema({
  fecha_generado: Date,
  factura: { type: mongoose.Schema.Types.ObjectId, ref: 'Factura' },
  gasto: { type: mongoose.Schema.Types.ObjectId, ref: 'Gasto' },
});

export default mongoose.model('Informe', informeSchema);
