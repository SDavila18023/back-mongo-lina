// Reemplazo de todos los endpoints que usaban Supabase por Mongoose

import Factura from '../models/factura.js';
import Cliente from '../models/cliente.js';
import Sucursal from '../models/sucursal.js';
import SucursalCliente from '../models/sucursalCliente.js';
import FacturaDetalle from '../models/facturaDetalle.js';
import Informe from '../models/informe.js';

export const getBills = async (req, res) => {
  try {
    const facturas = await Factura.find()
      .populate('cliente')
      .populate('factura_detalle')
      .lean();

    const facturasFormateadas = await Promise.all(
      facturas.map(async (factura) => {
        const sucursalCliente = await SucursalCliente.find({ cliente: factura.cliente._id })
          .populate('sucursal')
          .lean();

        return {
          id_factura: factura._id,
          cod_factura: factura.cod_factura,
          fecha_creacion_fact: factura.fecha_creacion_fct?.toISOString().split('T')[0],
          fecha_final_fact: factura.fecha_final_fct?.toISOString().split('T')[0] || null,
          valor_fact: factura.valor_fct,
          estado: factura.estado,
          cliente: {
            tel_cliente: factura.cliente.tel_cliente,
            nombre_cliente: factura.cliente.nombre_cliente,
            sucursal_cliente: sucursalCliente.map((sc) => ({
              sucursal: {
                nom_sucursal: sc.sucursal.nom_sucursal,
                direccion_suc: sc.sucursal.direccion_suc
              }
            }))
          },
          factura_detalle: factura.factura_detalle.map((d) => ({
            cantidad_prendas: d.cantidad_prendas,
            valor_uni_prenda: d.valor_uni_prenda,
            id_factura_detalle: d._id,
            especificacion_prenda: d.especificacion_prenda
          }))
        };
      })
    );

    res.status(200).json(facturasFormateadas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


export const createBill = async (req, res) => {
  try {
    const {
      cliente,
      sucursal,
      cod_factura,
      fecha_creacion_fact,
      fecha_final_fact,
      valor_fact,
      factura_detalle
    } = req.body;

    if (!cliente || !sucursal || !cod_factura || !fecha_creacion_fact || !valor_fact || !factura_detalle?.length) {
      return res.status(400).json({
        error: "Todos los campos son obligatorios."
      });
    }

    const nuevoCliente = new Cliente({
      nombre_cliente: cliente.nombre_cliente,
      tel_cliente: cliente.tel_cliente
    });
    await nuevoCliente.save();

    const nuevaSucursal = new Sucursal({
      nom_sucursal: sucursal.nom_sucursal,
      direccion_suc: sucursal.direccion_suc
    });
    await nuevaSucursal.save();

    const relacionSucursalCliente = new SucursalCliente({
      cliente: nuevoCliente._id,
      sucursal: nuevaSucursal._id
    });
    await relacionSucursalCliente.save();

    const nuevaFactura = new Factura({
      cod_factura,
      fecha_creacion_fct: fecha_creacion_fact,
      fecha_final_fct: fecha_final_fact,
      valor_fct: valor_fact,
      cliente: nuevoCliente._id,
      estado: 'Pendiente'
    });
    await nuevaFactura.save();

    const detalles = await Promise.all(factura_detalle.map(async d => {
      const detalle = new FacturaDetalle({ ...d, factura: nuevaFactura._id });
      await detalle.save();
      return detalle;
    }));

    nuevaFactura.factura_detalle = detalles.map(d => d._id);
    await nuevaFactura.save();

    res.status(201).json({
      message: "Factura creada exitosamente",
      cliente: nuevoCliente,
      sucursal: nuevaSucursal,
      factura: nuevaFactura,
      detalles
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateBill = async (req, res) => {
  try {
    const { idFactura } = req.params;
    const { fecha_final_fact, valor_fact } = req.body;

    const factura = await Factura.findById(idFactura);
    if (!factura) return res.status(404).json({ message: "Factura no encontrada" });

    factura.valor_fct = valor_fact;
    if (fecha_final_fact) {
      factura.fecha_final_fct = fecha_final_fact;
      factura.estado = 'Entregado';
    }

    await factura.save();

    res.status(200).json({ message: "Factura actualizada exitosamente", factura });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const changeState = async (req, res) => {
  try {
    const { idFactura } = req.params;
    const factura = await Factura.findById(idFactura);

    if (!factura) return res.status(404).json({ message: "Factura no encontrada" });

    const nuevoEstado = factura.estado === 'Pendiente' ? 'Entregado' : 'Pendiente';
    factura.estado = nuevoEstado;
    factura.fecha_final_fct = nuevoEstado === 'Entregado' ? new Date() : null;

    await factura.save();

    res.status(200).json({ message: "Estado actualizado", factura });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteBill = async (req, res) => {
  try {
    const { id } = req.params;

    await Informe.deleteMany({ factura: id });
    await FacturaDetalle.deleteMany({ factura: id });
    await Factura.findByIdAndDelete(id);

    res.status(200).json({ message: "Factura eliminada exitosamente" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
