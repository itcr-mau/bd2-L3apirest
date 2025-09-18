const mongoose = require('mongoose');

// Esquema de Producto con validaciones básicas y timestamps automáticos
const attributeSchema = new mongoose.Schema({
  key: { type: String, required: true }, // Clave del atributo libre
  value: { type: String, required: true }, // Valor del atributo libre
}, { _id: false }); // No se requiere _id para subdocumentos simples

const productSchema = new mongoose.Schema({
  sku: { type: String, required: true, unique: true, trim: true }, // Código único del producto
  name: { type: String, required: true, trim: true }, // Nombre comercial
  brand: { type: String, trim: true }, // Marca opcional
  category: { type: String, required: true, trim: true }, // Categoría requerida
  unit: { type: String, required: true, trim: true }, // Unidad de venta
  price: { type: Number, required: true, min: 0 }, // Precio >= 0
  cost: { type: Number, min: 0 }, // Costo opcional >= 0
  stock: { type: Number, required: true, min: 0 }, // Existencias actuales >= 0
  minStock: { type: Number, min: 0, default: 0 }, // Nivel mínimo de inventario
  location: { type: String, trim: true }, // Ubicación física opcional
  supplierId: { type: String, trim: true }, // Referencia a proveedor
  tags: [{ type: String, trim: true }], // Lista de etiquetas de búsqueda
  imageUrl: { type: String, trim: true }, // URL de imagen
  active: { type: Boolean, default: true }, // Estado activo/inactivo
  attributes: [attributeSchema], // Atributos libres (pares clave-valor)
}, { timestamps: true });

// Índice de texto para facilitar la búsqueda por nombre, marca y categoría (q)
productSchema.index({ name: 'text', brand: 'text', category: 'text' });

module.exports = mongoose.model('Product', productSchema);
