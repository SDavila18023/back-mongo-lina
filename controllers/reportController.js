import Informe from "../models/informe.js";
import Gasto from "../models/gasto.js";
import Factura from "../models/factura.js";
import SucursalCliente from "../models/sucursalCliente.js";
import { jsPDF } from "jspdf";
import "jspdf-autotable";

// Obtener todos los reportes
export const fetchReport = async (req, res) => {
  try {
    const { type } = req.params;
    let data;

    switch (type) {
      case "informe":
        data = await Informe.find()
          .populate("factura")
          .populate("gasto")
          .sort({ fecha_generado: -1 })
          .lean();

        data = data.map((item) => ({
          id_informe: item._id,
          fecha_generado: item.fecha_generado,
          id_factura: item.factura?._id ?? null,
          id_gastos: item.gasto?._id ?? null,
        }));
        break;

      case "gastos":
        data = await Gasto.find().sort({ fecha_compra: -1 }).lean();

        data = data.map((item) => ({
          id_gastos: item._id,
          concepto_gasto: item.concepto_gasto,
          fecha_compra: item.fecha_compra,
          total_gastos: item.total_gasto,
          id_insumo: item.insumo,
          id_gasto_emp: item.gasto_emp,
          id_gasto_esp: item.gasto_esp,
        }));
        break;

      case "factura":
        const facturas = await Factura.find().populate("cliente").lean();

        data = await Promise.all(
          facturas.map(async (factura) => {
            const sucursalCliente = await SucursalCliente.find({
              cliente: factura.cliente._id,
            })
              .populate("sucursal")
              .lean();

            return {
              id_factura: factura._id,
              cod_factura: factura.cod_factura,
              fecha_creacion_fact: factura.fecha_creacion_fct
                ?.toISOString()
                .split("T")[0],
              fecha_final_fact:
                factura.fecha_final_fct?.toISOString().split("T")[0] || null,
              valor_fact: factura.valor_fct,
              estado: factura.estado,
              cliente: {
                tel_cliente: factura.cliente.tel_cliente,
                nombre_cliente: factura.cliente.nombre_cliente,
                sucursal_cliente: sucursalCliente.map((sc) => ({
                  sucursal: {
                    nom_sucursal: sc.sucursal.nom_sucursal,
                    direccion_suc: sc.sucursal.direccion_suc,
                  },
                })),
              },
            };
          })
        );
        break;

      default:
        return res.status(400).json({ error: "Tipo de reporte inválido" });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Buscar reportes por término
export const fetchReportByType = async (req, res) => {
  try {
    const { type } = req.params;
    const { term } = req.query;

    if (!term)
      return res.status(400).json({ error: "Término de búsqueda requerido" });

    const regex = new RegExp(term, "i");
    let data;

    switch (type) {
      case "informe":
        const informes = await Informe.find()
          .populate("factura")
          .populate("gasto")
          .sort({ fecha_generado: -1 })
          .lean();

        data = informes
          .filter(
            (item) =>
              regex.test(item._id.toString()) ||
              regex.test(item.fecha_generado?.toISOString()) ||
              regex.test(item.factura?._id?.toString() || "") ||
              regex.test(item.gasto?._id?.toString() || "")
          )
          .map((item) => ({
            id_informe: item._id,
            fecha_generado: item.fecha_generado,
            id_factura: item.factura?._id ?? null,
            id_gastos: item.gasto?._id ?? null,
          }));
        break;

      case "gastos":
        const gastos = await Gasto.find().sort({ fecha_compra: -1 }).lean();

        data = gastos
          .filter(
            (item) =>
              regex.test(item.concepto_gasto) ||
              regex.test(item.total_gasto?.toString())
          )
          .map((item) => ({
            id_gastos: item._id,
            concepto_gasto: item.concepto_gasto,
            fecha_compra: item.fecha_compra,
            total_gastos: item.total_gasto,
            id_insumo: item.insumo,
            id_gasto_emp: item.gasto_emp,
            id_gasto_esp: item.gasto_esp,
          }));
        break;

      case "factura":
        const facturas = await Factura.find().populate("cliente").lean();

        data = await Promise.all(
          facturas.map(async (factura) => {
            const sucursalCliente = await SucursalCliente.find({
              cliente: factura.cliente._id,
            })
              .populate("sucursal")
              .lean();

            return {
              id_factura: factura._id,
              cod_factura: factura.cod_factura,
              fecha_creacion_fact: factura.fecha_creacion_fct
                ?.toISOString()
                .split("T")[0],
              fecha_final_fact:
                factura.fecha_final_fct?.toISOString().split("T")[0] || null,
              valor_fact: factura.valor_fct,
              estado: factura.estado,
              cliente: {
                tel_cliente: factura.cliente.tel_cliente,
                nombre_cliente: factura.cliente.nombre_cliente,
                sucursal_cliente: sucursalCliente.map((sc) => ({
                  sucursal: {
                    nom_sucursal: sc.sucursal.nom_sucursal,
                    direccion_suc: sc.sucursal.direccion_suc,
                  },
                })),
              },
            };
          })
        );

        // Filtro después del mapeo
        data = data.filter(
          (f) =>
            regex.test(f.cod_factura) ||
            regex.test(f.valor_fact?.toString()) ||
            regex.test(f.cliente?.nombre_cliente || "") ||
            regex.test(f.cliente?.tel_cliente || "") ||
            f.cliente?.sucursal_cliente?.some(
              (s) =>
                regex.test(s.sucursal.nom_sucursal) ||
                regex.test(s.sucursal.direccion_suc)
            )
        );
        break;

      default:
        return res.status(400).json({ error: "Tipo de reporte inválido" });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const generatePDF = async (req, res) => {
  try {
    const { type } = req.params;
    const { data } = req.body;

    console.log("Datos recibidos:", data);

    if (!data || !Array.isArray(data)) {
      return res.status(400).json({ error: "Datos inválidos" });
    }

    const doc = new jsPDF();
    const primaryColor = [89, 65, 169];
    const secondaryColor = [50, 50, 90];
    const accentColor = [255, 140, 0];

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);

    const titles = {
      informe: "REPORTE DE INFORMES",
      gastos: "REPORTE DE GASTOS",
      factura: "REPORTE DE FACTURAS",
    };

    const title = titles[type] || "REPORTE";
    const titleWidth =
      (doc.getStringUnitWidth(title) * 18) / doc.internal.scaleFactor;
    const pageWidth = doc.internal.pageSize.getWidth();
    doc.text(title, (pageWidth - titleWidth) / 2, 25);

    doc.setDrawColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.setLineWidth(0.5);
    doc.line(14, 30, pageWidth - 14, 30);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);

    const fecha = new Date().toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const hora = new Date().toLocaleTimeString("es-ES");

    doc.text(`Fecha de generación: ${fecha}`, 14, 38);
    doc.text(`Hora: ${hora}`, 14, 44);
    doc.text(`Cantidad de registros: ${data.length}`, 14, 50);

    let columns,
      total = 0;
    switch (type) {
      case "informe":
        columns = [
          { header: "ID", dataKey: "id_informe" },
          { header: "Fecha", dataKey: "fecha_generado" },
          { header: "ID Factura", dataKey: "id_factura" },
          { header: "ID Gastos", dataKey: "id_gastos" },
        ];
        break;
      case "gastos":
        columns = [
          { header: "ID", dataKey: "id_gastos" },
          { header: "Concepto", dataKey: "concepto_gasto" },
          { header: "Fecha", dataKey: "fecha_compra" },
          {
            header: "Total",
            dataKey: "total_gastos",
            format: (value) => `$${parseFloat(value).toLocaleString("es-ES")}`,
          },
        ];
        total = data.reduce(
          (sum, item) => sum + parseFloat(item.total_gastos || 0),
          0
        );
        break;
      case "factura":
        columns = [
          { header: "Código", dataKey: "cod_factura" },
          { header: "Cliente", dataKey: "cliente.nombre_cliente" },
          { header: "Teléfono", dataKey: "cliente.tel_cliente" },
          {
            header: "Sucursal",
            dataKey: "cliente.sucursal_cliente.0.sucursal.nom_sucursal",
          },
          { header: "Fecha Creación", dataKey: "fecha_creacion_fact" },
          { header: "Fecha Entrega", dataKey: "fecha_final_fact" },
          { header: "Estado", dataKey: "estado" },
          {
            header: "Valor",
            dataKey: "valor_fact",
            format: (value) => `$${parseFloat(value).toLocaleString("es-ES")}`,
          },
        ];
        total = data.reduce(
          (sum, item) => sum + parseFloat(item.valor_fact || 0),
          0
        );
        break;
      default:
        return res.status(400).json({ error: "Tipo de reporte inválido" });
    }

    const rows = data.map((item) => {
      const row = {};
      columns.forEach((col) => {
        let value;
        if (col.dataKey.includes(".")) {
          const keys = col.dataKey.split(".");
          value = keys.reduce((obj, key) => {
            if (Array.isArray(obj) && !isNaN(key)) {
              return obj[parseInt(key)] || "N/A";
            }
            return obj?.[key] || "N/A";
          }, item);
        } else {
          value = item[col.dataKey] || "N/A";
        }

        row[col.dataKey] = col.format ? col.format(value) : value;
      });
      return row;
    });

    doc.autoTable({
      columns,
      body: rows,
      startY: 60,
      styles: {
        fontSize: 9,
        cellPadding: 4,
        lineColor: [200, 200, 200],
        lineWidth: 0.1,
      },
      headStyles: {
        fillColor: primaryColor,
        textColor: [255, 255, 255],
        fontSize: 10,
        fontStyle: "bold",
        halign: "center",
      },
      columnStyles: {
        total_gastos: { halign: "right" },
        valor_fact: { halign: "right" },
      },
      alternateRowStyles: { fillColor: [245, 245, 255] },
      margin: { top: 60, left: 14, right: 14 },
      didDrawPage: function (data) {
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text(
          `Página ${doc.internal.getNumberOfPages()}`,
          data.settings.margin.left,
          doc.internal.pageSize.height - 10
        );
      },
    });

    if (type === "gastos" || type === "factura") {
      const finalY = doc.autoTable.previous.finalY + 10;

      doc.setFillColor(245, 245, 255);
      doc.rect(pageWidth - 100, finalY - 5, 86, 12, "F");

      doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setLineWidth(0.5);
      doc.line(pageWidth - 100, finalY - 5, pageWidth - 14, finalY - 5);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.text("TOTAL:", pageWidth - 100 + 5, finalY + 2);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
      const totalFormatted = `$${total.toLocaleString("es-ES")} COP`;
      doc.text(
        totalFormatted,
        pageWidth -
          14 -
          (doc.getStringUnitWidth(totalFormatted) * 11) /
            doc.internal.scaleFactor,
        finalY + 2
      );
    }

    const pdfBuffer = doc.output("arraybuffer");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${type}-report-${new Date()
        .toISOString()
        .slice(0, 10)}.pdf`
    );
    return res.send(Buffer.from(pdfBuffer));
  } catch (error) {
    console.error("Error al generar el PDF:", error);
    return res.status(500).json({ error: error.message });
  }
};
