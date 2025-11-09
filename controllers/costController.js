// controllers/costosController.js
import Gasto from "../models/gasto.js";
import GastoEspecifico from "../models/gastoEspecifico.js";

// Obtener todos los gastos (costos generales)
export const getCost = async (req, res) => {
  try {
    const gastos = await Gasto.find()
      .populate('gasto_esp', '_id') // solo trae el _id
      .populate('insumo', '_id')
      .populate('gasto_emp', '_id');

    const resultado = gastos.map(g => ({
      id_gastos: g._id.toString(), // puedes usar un Number si tienes IDs personalizados
      concepto_gasto: g.concepto_gasto,
      fecha_compra: g.fecha_compra.toISOString().split('T')[0], // solo fecha
      total_gastos: g.total_gasto,
      id_insumo: g.insumo?._id || null,
      id_gasto_emp: g.gasto_emp?._id || null,
      id_gasto_esp: g.gasto_esp?._id || null
    }));

    res.json(resultado);
  } catch (err) {
    console.error("Error al obtener gastos:", err);
    res.status(500).json({ error: "Error interno del servidor" });
  }
};

// Obtener todos los costos específicos
export const getCostSpecific = async (req, res) => {
  try {
    const costos = await GastoEspecifico.find();

    const costosTransformados = costos.map((costo) => ({
      id_gasto_esp: costo._id,
      nom_gasto: costo.nom_gasto,
      valor_gasto_especifico: costo.valor_gasto_especifico
    }));

    res.json(costosTransformados);
  } catch (err) {
    res.status(500).json({ error: "Error interno del servidor" });
  }
};


// Obtener un costo específico por ID
export const getCostSpecificById = async (req, res) => {
  try {
    const { id } = req.params;
    const costo = await GastoEspecifico.findById(id);
    
    if (!costo) {
      return res.status(404).json({ error: "No encontrado" });
    }

    const costoTransformado = [{
      id_gasto_esp: costo._id,
      nom_gasto: costo.nom_gasto,
      valor_gasto_especifico: costo.valor_gasto_especifico
    }];

    res.json(costoTransformado);
  } catch (err) {
    res.status(500).json({ error: "Error interno del servidor" });
  }
};


// Crear un nuevo costo específico y reflejarlo en Gasto
export const createSpecificCost = async (req, res) => {
  try {
    const { nom_gasto, valor_gasto_especifico } = req.body;

    const nuevoGastoEsp = new GastoEspecifico({
      nom_gasto,
      valor_gasto_especifico,
    });
    await nuevoGastoEsp.save();

    const gastoPrincipal = new Gasto({
      concepto_gasto: nom_gasto,
      total_gasto: valor_gasto_especifico,
      fecha_compra: new Date(),
      gasto_esp: nuevoGastoEsp._id,
    });

    await gastoPrincipal.save();

    res.status(201).json({ gasto_esp: nuevoGastoEsp, gasto: gastoPrincipal });
  } catch (err) {
    res.status(500).json({ error: "Error al crear el costo específico" });
  }
};

// Actualizar un costo específico y el gasto principal relacionado
export const updateSpecificCost = async (req, res) => {
  try {
    const { id } = req.params;
    const { nom_gasto, valor_gasto_especifico } = req.body;

    const updated = await GastoEspecifico.findByIdAndUpdate(
      id,
      { nom_gasto, valor_gasto_especifico },
      { new: true }
    );

    if (!updated)
      return res.status(404).json({ error: "Costo específico no encontrado" });

    // Actualizar también el gasto principal relacionado
    await Gasto.updateOne(
      { gasto_esp: id },
      {
        $set: {
          concepto_gasto: nom_gasto,
          total_gasto: valor_gasto_especifico,
        },
      }
    );

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Error al actualizar el costo específico" });
  }
};

// Eliminar un costo específico y su gasto relacionado
export const deleteSpecificCost = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await GastoEspecifico.findByIdAndDelete(id);
    if (!deleted)
      return res.status(404).json({ error: "Costo específico no encontrado" });

    // Eliminar también el gasto principal que lo referenciaba
    await Gasto.deleteOne({ gasto_esp: id });

    res.json({ message: "Costo específico y gasto principal eliminados" });
  } catch (err) {
    res.status(500).json({ error: "Error al eliminar el costo específico" });
  }
};
