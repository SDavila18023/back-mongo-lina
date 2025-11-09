// controllers/dashboardController.js
import Factura from "../models/factura.js";
import Gasto from "../models/gasto.js";

export const getDashboard = async (req, res) => {
  try {
    // Obtener facturas ordenadas por fecha_final_fct descendente
    const ingresosData = await Factura.find(
      {},
      "cod_factura valor_fct fecha_final_fct"
    ).sort({ fecha_final_fct: -1 });

    // Obtener gastos ordenados por fecha_compra descendente
    const gastosData = await Gasto.find(
      {},
      "total_gasto concepto_gasto fecha_compra"
    ).sort({ fecha_compra: -1 });

    // Formatear ingresos
    const ingresos = ingresosData.map((fact) => ({
      codigo: fact.cod_factura || "Desconocido",
      fecha: fact.fecha_final_fct || "Desconocido",
      ingresos: fact.valor_fct,
    }));

    // Formatear gastos
    const gastos = gastosData.map((gasto) => ({
      concepto: gasto.concepto_gasto,
      costos: gasto.total_gasto,
      fecha: gasto.fecha_compra || "Desconocido",
    }));

    const dashboardData = {
      ingresos,
      gastos,
    };

    res.status(200).json(dashboardData);
  } catch (error) {
    console.error("Error obteniendo datos del dashboard:", error.message);
    res.status(500).json({ message: "Error al obtener datos del dashboard" });
  }
};
