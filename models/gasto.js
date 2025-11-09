import mongoose from "mongoose";

const gastoSchema = new mongoose.Schema({
  concepto_gasto: String,
  fecha_compra: Date,
  total_gasto: Number,
  insumo: { type: mongoose.Schema.Types.ObjectId, ref: "Insumo" },
  gasto_emp: { type: mongoose.Schema.Types.ObjectId, ref: "Empleado" },
  gasto_esp: { type: mongoose.Schema.Types.ObjectId, ref: "GastoEspecifico" },
});

export default mongoose.model("Gasto", gastoSchema);
