const express = require('express');
const Product = require('@/models/product');
const router = express.Router();

/**
 * @openapi
 * components:
 *   schemas:
 *     Attribute:
 *       type: object
 *       required: [key, value]
 *       properties:
 *         key:
 *           type: string
 *           description: Attribute name
 *         value:
 *           type: string
 *           description: Attribute value
 *       example:
 *         key: peso
 *         value: 16oz
 *
 *     ProductInput:
 *       type: object
 *       required: [sku, name, category, unit, price, stock]
 *       properties:
 *         sku:
 *           type: string
 *           description: Unique product code
 *         name:
 *           type: string
 *         brand:
 *           type: string
 *         category:
 *           type: string
 *         unit:
 *           type: string
 *           description: Sale unit (pz, caja, m, kg, lt)
 *         price:
 *           type: number
 *           minimum: 0
 *         cost:
 *           type: number
 *           minimum: 0
 *         stock:
 *           type: integer
 *           minimum: 0
 *         minStock:
 *           type: integer
 *           minimum: 0
 *           default: 0
 *         location:
 *           type: string
 *         supplierId:
 *           type: string
 *         tags:
 *           type: array
 *           items:
 *             type: string
 *         imageUrl:
 *           type: string
 *           format: uri
 *         active:
 *           type: boolean
 *           default: true
 *         attributes:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Attribute'
 *       example:
 *         sku: HAM-16OZ-STAN001
 *         name: Martillo 16oz mango fibra
 *         brand: Stanley
 *         category: Herramientas
 *         unit: pz
 *         price: 12990
 *         cost: 8500
 *         stock: 24
 *         minStock: 5
 *         tags: [martillo, obrero]
 *         attributes: [{ key: peso, value: 16oz }]
 *
 *     Product:
 *       allOf:
 *         - $ref: '#/components/schemas/ProductInput'
 *         - type: object
 *           properties:
 *             _id:
 *               type: string
 *             createdAt:
 *               type: string
 *               format: date-time
 *             updatedAt:
 *               type: string
 *               format: date-time
 *
 *     ProductUpdate:
 *       type: object
 *       description: Partial update (any subset of fields)
 *       properties:
 *         sku: { type: string }
 *         name: { type: string }
 *         brand: { type: string }
 *         category: { type: string }
 *         unit: { type: string }
 *         price: { type: number, minimum: 0 }
 *         cost: { type: number, minimum: 0 }
 *         stock: { type: integer, minimum: 0 }
 *         minStock: { type: integer, minimum: 0 }
 *         location: { type: string }
 *         supplierId: { type: string }
 *         tags:
 *           type: array
 *           items: { type: string }
 *         imageUrl: { type: string }
 *         active: { type: boolean }
 *         attributes:
 *           type: array
 *           items: { $ref: '#/components/schemas/Attribute' }
 *
 *     AdjustStockInput:
 *       type: object
 *       required: [amount]
 *       properties:
 *         amount:
 *           type: integer
 *           description: Signed integer to increment/decrement stock
 *       example:
 *         amount: -2
 *
 *     Error:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 */

/**
 * @openapi
 * /api/products:
 *   post:
 *     summary: Create a new product
 *     tags: [Products]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductInput'
 *     responses:
 *       201:
 *         description: Product created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/products', async (req, res) => {
  try {
    const product = new Product(req.body); // Construcción del documento
    const saved = await product.save(); // Persistencia en Mongo
    res.status(201).json(saved); // Respuesta con estado 201
  } catch (err) {
    res.status(400).json({ message: err.message }); // Error de validación o similar
  }
});

/**
 * @openapi
 * /api/products:
 *   get:
 *     summary: List products with optional filters and pagination
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Keyword contained in name, brand or category
 *       - in: query
 *         name: minStockAlert
 *         schema:
 *           type: boolean
 *         description: If true, only products with stock <= minStock
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Page size
 *       - in: query
 *         name: skip
 *         schema:
 *           type: integer
 *           minimum: 0
 *         description: Number of documents to skip
 *     responses:
 *       200:
 *         description: Array of products
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Product'
 *       500:
 *         description: Server error
 */
router.get('/products', async (req, res) => {
  try {
    const { q, limit, skip, minStockAlert } = req.query; // Parámetros de consulta
    const filter = { }; // Filtro base
    if (q) { // Filtro por palabra clave en nombre, marca o categoría
      const regex = new RegExp(String(q), 'i');
      filter.$or = [ { name: regex }, { brand: regex }, { category: regex } ];
    }
    if (minStockAlert === 'true') { // Alerta de mínimo
      filter.$expr = { $lte: ['$stock', '$minStock'] }; // stock <= minStock
    }
    const l = Math.max(0, Number(limit) || 0); // Conversión de limit
    const s = Math.max(0, Number(skip) || 0); // Conversión de skip
    let query = Product.find(filter); // Construcción de la consulta
    if (l) query = query.limit(l); // Aplicar límite si procede
    if (s) query = query.skip(s); // Aplicar desplazamiento si procede
    const products = await query.exec(); // Ejecución
    res.json(products); // Respuesta
  } catch (err) {
    res.status(500).json({ message: err.message }); // Error general
  }
});

/**
 * @openapi
 * /api/products/{id}:
 *   get:
 *     summary: Get product by id
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Mongo ObjectId
 *     responses:
 *       200:
 *         description: Product found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       404:
 *         description: Not found
 */
router.get('/products/:id', async (req, res) => {
  try {
    const doc = await Product.findById(req.params.id); // Búsqueda por ID
    if (!doc) return res.status(404).json({ message: 'Product not found' }); // No encontrado
    res.json(doc); // Resultado
  } catch (err) {
    res.status(500).json({ message: err.message }); // Error de formato de ID u otro
  }
});

/**
 * @openapi
 * /api/products/{id}:
 *   patch:
 *     summary: Partially update a product
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductUpdate'
 *     responses:
 *       200:
 *         description: Updated product
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       404:
 *         description: Not found
 *       400:
 *         description: Validation error
 */
router.patch('/products/:id', async (req, res) => {
  try {
    const updates = req.body; // Campos a actualizar
    const updated = await Product.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }); // Actualización parcial
    if (!updated) return res.status(404).json({ message: 'Product not found' }); // No encontrado
    res.json(updated); // Resultado actualizado
  } catch (err) {
    res.status(400).json({ message: err.message }); // Error de validación
  }
});

/**
 * @openapi
 * /api/products/{id}:
 *   delete:
 *     summary: Soft delete a product (set active=false)
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product deactivated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       404:
 *         description: Not found
 */
router.delete('/products/:id', async (req, res) => {
  try {
    const doc = await Product.findByIdAndUpdate(req.params.id, { active: false }, { new: true }); // Desactivación lógica
    if (!doc) return res.status(404).json({ message: 'Product not found' }); // No encontrado
    res.json(doc); // Producto desactivado
  } catch (err) {
    res.status(500).json({ message: err.message }); // Error general
  }
});

/**
 * @openapi
 * /api/products/{id}/adjust-stock:
 *   patch:
 *     summary: Adjust stock by a signed amount
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdjustStockInput'
 *     responses:
 *       200:
 *         description: Product with updated stock
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       400:
 *         description: Invalid amount or resulting negative stock
 *       404:
 *         description: Not found
 */
router.patch('/products/:id/adjust-stock', async (req, res) => {
  try {
    const { amount } = req.body; // Cantidad de ajuste
    const delta = Number(amount); // Conversión numérica
    if (!Number.isFinite(delta) || !Number.isInteger(delta)) { // Validación de entero
      return res.status(400).json({ message: 'amount must be an integer' });
    }
    const product = await Product.findById(req.params.id); // Obtención del producto
    if (!product) return res.status(404).json({ message: 'Product not found' }); // No encontrado
    const newStock = product.stock + delta; // Nuevo stock calculado
    if (newStock < 0) { // Evitar valores negativos
      return res.status(400).json({ message: 'Stock cannot be negative' });
    }
    product.stock = newStock; // Asignación de nuevo stock
    await product.save(); // Persistencia
    res.json(product); // Respuesta con documento actualizado
  } catch (err) {
    res.status(500).json({ message: err.message }); // Error general
  }
});

module.exports = router;
