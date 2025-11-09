import mongoose from "mongoose";

const sucursalSchema = new mongoose.Schema({
  nom_sucursal: String,
  direccion_suc: String,
});

export default mongoose.model('Sucursal', sucursalSchema);
