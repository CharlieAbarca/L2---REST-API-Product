const express = require('express')
const router = express.Router()
const productSchema = require('../models/product')

/**
 * @openapi
 * components:
 *   schemas:
 *     ProductInput:
 *       type: object
 *       required:
 *         - sku
 *         - name
 *         - category
 *         - unit
 *         - price
 *         - stock
 *       properties:
 *         sku:
 *           type: string
 *           description: SKU único del producto
 *         name:
 *           type: string
 *           description: Nombre del producto
 *         brand:
 *           type: string
 *           description: Marca del producto
 *         category:
 *           type: string
 *           description: Categoría del producto
 *         unit:
 *           type: string
 *           description: Unidad de medida (ej. pz, kg, lt)
 *         price:
 *           type: number
 *           minimum: 0
 *           description: Precio de venta
 *         cost:
 *           type: number
 *           minimum: 0
 *           description: Costo del producto
 *         stock:
 *           type: integer
 *           minimum: 0
 *           description: Cantidad en stock
 *         minStock:
 *           type: integer
 *           minimum: 0
 *           description: Stock mínimo
 *         location:
 *           type: string
 *           description: Ubicación del producto
 *         supplierId:
 *           type: string
 *           description: ID del proveedor
 *         tags:
 *           type: array
 *           items:
 *             type: string
 *           description: Etiquetas del producto
 *         imageUrl:
 *           type: string
 *           description: URL de la imagen
 *         active:
 *           type: boolean
 *           default: true
 *           description: Si el producto está activo
 *         attributes:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               key:
 *                 type: string
 *               value:
 *                 type: string
 *           description: Atributos adicionales
 *       example:
 *         sku: "HAM-16OZ-STAN001"
 *         name: "Martillo 16oz mango fibra"
 *         brand: "Stanley"
 *         category: "Herramientas"
 *         unit: "pz"
 *         price: 12990
 *         cost: 8500
 *         stock: 24
 *         minStock: 5
 *         tags: ["martillo", "obrero"]
 *         active: true
 *
 *     Product:
 *       allOf:
 *         - $ref: '#/components/schemas/ProductInput'
 *         - type: object
 *           properties:
 *             _id:
 *               type: string
 *               description: Mongo ObjectId
 *             createdAt:
 *               type: string
 *               format: date-time
 *             updatedAt:
 *               type: string
 *               format: date-time
 *
 *     StockUpdate:
 *       type: object
 *       required:
 *         - stock
 *       properties:
 *         stock:
 *           type: integer
 *           minimum: 0
 *           description: Nuevo valor de stock
 *       example:
 *         stock: 10
 *
 *     UpdateResult:
 *       type: object
 *       properties:
 *         acknowledged:
 *           type: boolean
 *           example: true
 *         matchedCount:
 *           type: integer
 *           example: 1
 *         modifiedCount:
 *           type: integer
 *           example: 1
 *
 *     DeleteResult:
 *       type: object
 *       properties:
 *         acknowledged:
 *           type: boolean
 *           example: true
 *         deletedCount:
 *           type: integer
 *           example: 1
 *
 *     Error:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: Error no identificado
 */

/**
 * @openapi
 * /api/products:
 *   post:
 *     summary: Create a new product / Crear un nuevo producto
 *     tags: [Products]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProductInput'
 *     responses:
 *       201:
 *         description: El producto ha sido creado con éxito
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// Post
router.post('/products',
    async (req, res) => {
        console.log(req.body)
        console.log(req.headers)
        const product = productSchema(req.body)
        product
                .save()
                .then((result) => {
                res.status(201).json(result)
            })
            .catch((err) => {
                res.status(500).json({ message: err.message || 'Error no identificado' }) 
            })
})

/**
 * @openapi
 * /api/products:
 *   get:
 *     summary: Get products with filters / Obtener productos con filtros
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Búsqueda general en nombre, marca y categoría
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Filtro por nombre del producto
 *       - in: query
 *         name: brand
 *         schema:
 *           type: string
 *         description: Filtro por marca
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filtro por categoría
 *       - in: query
 *         name: minStockAlert
 *         schema:
 *           type: boolean
 *         description: Productos con stock menor o igual al mínimo
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Número máximo de productos a retornar
 *       - in: query
 *         name: skip
 *         schema:
 *           type: integer
 *           minimum: 0
 *         description: Número de productos a omitir (paginación)
 *     responses:
 *       200:
 *         description: Lista de productos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Product'
 *       400:
 *         description: Parámetros inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// Get con filter

router.get('/products', 
    async (req, res) => {
        try {
            // 1. leer filtros desde query parameters
            const { q, name, brand, category, minStockAlert, limit, skip } = req.query
            
            // 2. construir objeto de filtro
            const query = {} 
            
            // 3. validar query
            if(q) {
                const searchRegex = new RegExp(String(q), 'i')
                query.$or = [
                    { name: searchRegex },
                    { brand: searchRegex },
                    { category: searchRegex }
                ]
            }
            if(name) {
                query.name = new RegExp(String(name), 'i')
            }
            if(brand) {
                query.brand = new RegExp(String(brand), 'i')
            }
            if(category) {
                query.category = new RegExp(String(category), 'i')
            }
            if(minStockAlert === 'true') {
                query.$expr = { $lte: ['$stock', '$minStock'] }
            }
            
            console.log(query)
            
            // 4. validar limit y skip
            let queryBuilder = productSchema.find(query)
            
            if(limit) {
                const n = Number(limit)
                if (!Number.isFinite(n) || n <= 0) {
                    return res.status(400).json({ message: "Limit no es un número válido" })
                }
                queryBuilder = queryBuilder.limit(n)
            }
            
            if(skip) {
                const n = Number(skip)
                if (!Number.isFinite(n) || n < 0) {
                    return res.status(400).json({ message: "Skip no es un número válido" })
                }
                queryBuilder = queryBuilder.skip(n)
            }
            
            // 5. ejecutar consulta
            const products = await queryBuilder.exec()
            res.json(products)
            
        }
        catch(err) {
            res.status(500).json({ message: err.message || 'Error no identificado' }) 
        }
})

/**
 * @openapi
 * /api/products/{id}:
 *   get:
 *     summary: Get product by ID / Obtener producto por ID
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del producto (MongoDB ObjectId)
 *     responses:
 *       200:
 *         description: Producto encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// get con id

router.get('/products/:id',
    async (req,res) => {
        const { id } = req.params
        productSchema
            .findById(id)
            .then((data) => {
                res.json(data)
            })
            .catch((err) => {
                res.status(500).json({ message: err.message || 'Error no identificado' }) 
            })
    }
)

/**
 * @openapi
 * /api/products/{id}:
 *   patch:
 *     summary: Update product / Actualizar producto
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del producto (MongoDB ObjectId)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: Nuevo nombre del producto
 *             example:
 *               name: "Martillo 20oz mango fibra"
 *     responses:
 *       200:
 *         description: Resultado de la actualización
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UpdateResult'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// patch con id

router.patch('/products/:id', (req, res) => {
    const { id } = req.params
    const {name} = req.body
    productSchema
        .updateOne({_id: id}, {$set: {name}})
        .then((data) => {
            res.json(data)
        })
        .catch((error) => {
            res.status(500).json({ message: err.message || 'Error no identificado' }) 
        })
})

/**
 * @openapi
 * /api/products/{id}/adjust-stock:
 *   patch:
 *     summary: Adjust product stock / Ajustar stock del producto
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del producto (MongoDB ObjectId)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/StockUpdate'
 *     responses:
 *       200:
 *         description: Stock actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UpdateResult'
 *       400:
 *         description: Valor de stock inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.patch('/products/:id/adjust-stock', (req, res) => {
    const { id } = req.params
    const { stock } = req.body
    
    // Validar que stock sea un número válido
    const newStock = Number(stock)
    if (!Number.isFinite(newStock) || newStock < 0) {
        return res.status(400).json({ message: "Stock debe ser un número válido mayor o igual a 0" })
    }
    
    productSchema
        .updateOne({_id: id}, {$set: {stock: newStock}})
        .then((data) => {
            res.json(data)
        })
        .catch((error) => {
            res.status(500).json({ message: error.message || 'Error no identificado' }) 
        })
})


/**
 * @openapi
 * /api/products/{id}:
 *   delete:
 *     summary: Delete product / Eliminar producto
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del producto (MongoDB ObjectId)
 *     responses:
 *       200:
 *         description: Producto eliminado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DeleteResult'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// delete con id

router.delete('/products/:id', (req, res) => {
    const { id } = req.params
    productSchema
        .deleteOne({_id: id})
        .then((data) => {
            res.json(data)
        })
        .catch((error) => {
            res.status(500).json({ message: err.message || 'Error no identificado' }) 
        })
})


// Sirve para que el index.js reconozca la ruta
module.exports = router