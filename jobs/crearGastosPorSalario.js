import cron from 'node-cron';
import Empleado from '../models/empleado.js';
import Gasto from '../models/gasto.js';

function esDiaDePago(frecuencia, fechaActual) {
  const dia = fechaActual.getDate();
  const mes = fechaActual.getMonth();
  const anio = fechaActual.getFullYear();
  const ultimoDiaDelMes = new Date(anio, mes + 1, 0).getDate();

  if (frecuencia === 'quincenal') {
    return dia === 15 || dia === ultimoDiaDelMes;
  } else if (frecuencia === 'mensual') {
    return dia === ultimoDiaDelMes;
  }
  return false;
}

export function crearGastosPorSalario() {
  // Corre todos los días a las 8AM
  cron.schedule('0 8 * * *', async () => {
    const hoy = new Date();

    try {
      const empleados = await Empleado.find();

      for (const empleado of empleados) {
        if (esDiaDePago(empleado.frecuencia_pago, hoy)) {
          const yaExiste = await Gasto.findOne({
            concepto_gasto: `Pago salario ${empleado.nom_empleado}`,
            fecha_compra: {
              $gte: new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()),
              $lt: new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1)
            },
            gasto_emp: empleado._id
          });

          if (!yaExiste) {
            const nuevoGasto = new Gasto({
              concepto_gasto: `Pago salario ${empleado.nom_empleado}`,
              fecha_compra: hoy,
              total_gasto: empleado.salario,
              gasto_emp: empleado._id
            });

            await nuevoGasto.save();
            console.log(`✔️ Gasto creado para ${empleado.nom_empleado}`);
          }
        }
      }
    } catch (error) {
      console.error('❌ Error al crear gastos de salario:', error.message);
    }
  });
}