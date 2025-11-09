import mongoose from "mongoose";

const clienteSchema = new mongoose.Schema({
  nombre_cliente: String,
  tel_cliente: String,
});

export default mongoose.model('Cliente', clienteSchema);
