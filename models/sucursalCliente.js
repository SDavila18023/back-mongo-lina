import mongoose from "mongoose";

const sucursalClienteSchema = new mongoose.Schema({
  sucursal: { type: mongoose.Schema.Types.ObjectId, ref: 'Sucursal' },
  cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'Cliente' },
});

export default mongoose.model('SucursalCliente', sucursalClienteSchema);
