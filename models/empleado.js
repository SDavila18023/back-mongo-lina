// models/Empleado.js
import mongoose from 'mongoose';

const empleadoSchema = new mongoose.Schema({
  nom_empleado: { type: String, required: true },
  tipo_emp: { type: String },
  salario: { type: Number },
  tel_empleado: { type: String },
  frecuencia_pago: { type: String },
  prima: { type: Number, default: 0 },
  liquidacion: { type: Number, default: 0 }
});

export default mongoose.model('Empleado', empleadoSchema);
