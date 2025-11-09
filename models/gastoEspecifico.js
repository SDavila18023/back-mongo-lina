import mongoose from "mongoose";

const gastoEspecificoSchema = new mongoose.Schema({
  nom_gasto: String,
  valor_gasto_especifico: Number,
});

export default mongoose.model('GastoEspecifico', gastoEspecificoSchema);
