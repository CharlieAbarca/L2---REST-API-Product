const express = require('express')
const mongoose = require('mongoose')
require('dotenv').config()
const productsRoutes = require('./routes/products') // Dirección de la ruta "products"

// Configuración del Swagger 
const path = require("path");
const swaggerUi = require("swagger-ui-express");
const swaggerJsDoc = require("swagger-jsdoc");

const swaggerOptions = {
  definition: {
    openapi: '3.0.3',
    info: { title: 'Products API', version: '1.0.0' },
    servers: [{ url: 'http://localhost:3000' }],
  },
  apis: [path.resolve(__dirname, './routes/products.js')],
};
const swaggerSpec = swaggerJsDoc(swaggerOptions);

const app = express(); // Objeto de express
const PORT = process.env.PORT || 3000; 

// Rutas
app.use(express.json()); // Recibimos los datos en JSON
app.use('/api', productsRoutes)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec)); // Dirección de Swagger

app.get('/', (req,res) => {
    res.status(200);
    res.send('Hola Saúl');
});

// Conexión con Mongo
mongoose
.connect(process.env.MONGODB_URI)
.then(() => console.log('Conectado a MongoDB'))
.catch((err) => console.log('No se conectó con la base de datos', err));

app.listen(PORT, () => {
    console.log(`Servidor corriendo en ${PORT}`)
})