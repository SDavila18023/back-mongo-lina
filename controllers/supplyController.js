import Insumo from "../models/insumo.js";
import DetalleInsumo from "../models/detalleInsumo.js";
import Gasto from "../models/gasto.js";

export const getSupplyCost = async (req, res) => {
  try {
    const insumos = await Insumo.find().populate("detalle_insumo");

    const formattedData = insumos.map((insumo) => {
      const detalle = insumo.detalle_insumo;

      const detalleFormateado = {
        peso: detalle?.peso,
        concepto: detalle?.concepto,
        id_detalle_insumo: detalle?._id?.toString(),
      };

      return {
        id_insumo: insumo._id.toString(),
        nom_insumo: insumo.nom_insumo,
        valor_insumo: insumo.valor_insumo,
        insumo_detalle: [
          {
            detalle: detalleFormateado,
            id_detalle_insumo: detalleFormateado.id_detalle_insumo,
          },
        ],
        detalle_insumo: [detalleFormateado],
      };
    });

    res.json(formattedData);
  } catch (error) {
    console.error("Error en getSupplyCost:", error);
    res.status(500).json({ error: error.message });
  }
};

export const createSupplyCost = async (req, res) => {
  try {
    const { nom_insumo, valor_insumo, detalle_insumo } = req.body;

    if (
      !detalle_insumo ||
      !Array.isArray(detalle_insumo) ||
      detalle_insumo.length === 0
    ) {
      return res
        .status(400)
        .json({ error: "detalle_insumo es requerido y debe ser un array" });
    }

    // Crear detalles (puedes permitir varios si ajustas el modelo)
    const detalles = await DetalleInsumo.insertMany(detalle_insumo);
    const detalleRef = detalles[0]; // por diseño actual, solo se referencia uno

    // Crear insumo
    const nuevoInsumo = new Insumo({
      nom_insumo,
      valor_insumo,
      detalle_insumo: detalleRef._id,
    });
    const insumoGuardado = await nuevoInsumo.save();

    // Crear gasto vinculado al insumo
    const nuevoGasto = new Gasto({
      concepto_gasto: nom_insumo,
      fecha_compra: new Date(),
      total_gasto: valor_insumo,
      insumo: insumoGuardado._id,
    });
    await nuevoGasto.save();

    res.status(201).json({ insumo: insumoGuardado, detalle: detalles });
  } catch (error) {
    console.error("Error en createSupplyCost:", error);
    res.status(500).json({ error: error.message });
  }
};

export const updateSupplyCost = async (req, res) => {
  try {
    const { id } = req.params;
    const { nom_insumo, valor_insumo, detalle_insumo } = req.body;

    const insumo = await Insumo.findById(id);
    if (!insumo) return res.status(404).json({ error: "Insumo no encontrado" });

    // Actualizar detalle asociado
    if (detalle_insumo && detalle_insumo.length > 0) {
      const detalleData = detalle_insumo[0]; // Por diseño actual
      await DetalleInsumo.findByIdAndUpdate(insumo.detalle_insumo, detalleData);
    }

    // Actualizar insumo
    insumo.nom_insumo = nom_insumo;
    insumo.valor_insumo = valor_insumo;
    await insumo.save();

    // Actualizar gasto relacionado
    await Gasto.updateMany(
      { insumo: insumo._id },
      { concepto_gasto: nom_insumo, total_gasto: valor_insumo }
    );

    const insumoActualizado = await Insumo.findById(id).populate(
      "detalle_insumo"
    );

    res.json(insumoActualizado);
  } catch (error) {
    console.error("Error en updateSupplyCost:", error);
    res.status(500).json({ error: error.message });
  }
};

export const deleteSupplyCost = async (req, res) => {
  try {
    const { id } = req.params;

    const insumo = await Insumo.findById(id);
    if (!insumo) return res.status(404).json({ error: "Insumo no encontrado" });

    // Eliminar gastos relacionados
    await Gasto.deleteMany({ insumo: insumo._id });

    // Eliminar detalle asociado
    await DetalleInsumo.findByIdAndDelete(insumo.detalle_insumo);

    // Eliminar insumo
    await Insumo.findByIdAndDelete(id);

    res.status(204).send();
  } catch (error) {
    console.error("Error en deleteSupplyCost:", error);
    res.status(500).json({ error: error.message });
  }
};
