// controllers/empleadoController.js
import Empleado from "../models/empleado.js";
import Gasto from "../models/gasto.js";

// Obtener todos los empleados
export const getEmployee = async (req, res) => {
  try {
    const empleados = await Empleado.find();

    const empleadosTransformados = empleados.map((empleado) => ({
      id_empleado: empleado._id,
      nom_empleado: empleado.nom_empleado,
      tel_empleado: empleado.tel_empleado,
      tipo_emp: empleado.tipo_emp,
      salario: empleado.salario,
      prima: empleado.prima,
      liquidacion: empleado.liquidacion,
      frecuencia_pago: empleado.frecuencia_pago,
    }));

    res.json(empleadosTransformados);
  } catch (error) {
    console.error("Error al obtener empleados:", error);
    res.status(500).json({ message: "Error al obtener empleados" });
  }
};

// Crear nuevo empleado
export const createEmployee = async (req, res) => {
  try {
    const { nom_empleado, tipo_emp, salario, tel_empleado, frecuencia_pago } =
      req.body;

    const nuevoEmpleado = new Empleado({
      nom_empleado,
      tipo_emp,
      salario,
      tel_empleado,
      frecuencia_pago,
    });

    const empleadoGuardado = await nuevoEmpleado.save();
    res.status(201).json(empleadoGuardado);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: error.message });
  }
};

// Actualizar campo de pago (prima o liquidación)
export const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const { tipo_pago, monto } = req.body;

    if (!id || !tipo_pago || monto === undefined) {
      return res.status(400).json({ message: "Datos inválidos" });
    }

    if (!["prima", "liquidacion"].includes(tipo_pago)) {
      return res.status(400).json({ message: "Tipo de pago no válido" });
    }

    // Actualizamos el empleado
    const updated = await Empleado.findByIdAndUpdate(
      id,
      { [tipo_pago]: monto },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Empleado no encontrado" });
    }

    // Creamos el registro de gasto
    const nuevoGasto = new Gasto({
      concepto_gasto: `${tipo_pago} de ${updated.nom_empleado}`,
      fecha_compra: new Date(),
      total_gasto: monto,
      gasto_emp: updated._id,
    });

    await nuevoGasto.save();

    return res.status(200).json({
      message: "Empleado actualizado y gasto registrado",
      empleado: updated,
      gasto: nuevoGasto,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Error al actualizar el empleado",
      error: err.message,
    });
  }
};

// Eliminar empleado
export const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Empleado.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Empleado no encontrado" });
    }

    res.status(200).json({ message: "Empleado eliminado correctamente" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error al eliminar el empleado", error: error.message });
  }
};
