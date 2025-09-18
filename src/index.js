const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();
const userRoutes = require("@/routes/users");
const productRoutes = require("@/routes/products"); // Rutas de productos

//swagger
const path = require("path");
const swaggerUi = require("swagger-ui-express");
const swaggerJsDoc = require("swagger-jsdoc");
// Options
const swaggerOptions = {
  definition: {
    openapi: '3.0.3',
    info: { title: 'Users API', version: '1.0.0' },
    servers: [{ url: 'http://localhost:3000' }],
  },
  apis: [
    path.resolve(__dirname, './routes/users.js'), // Documentación de usuarios
    path.resolve(__dirname, './routes/products.js'), // Documentación de productos
  ],
};
const swaggerSpec = swaggerJsDoc(swaggerOptions);


const app = express();
const PORT = process.env.PORT || 3000;

//middleware
app.use(express.json()); //para que el servidor entienda json //! PONERLO ANTES DE LAS RUTAS

app.use("/api", userRoutes); // Rutas de usuarios
app.use("/api", productRoutes); // Rutas de productos
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
// útil para depurar
app.get('/api-docs.json', (_req, res) => res.json(swaggerSpec));


//routes
app.get("/", (req, res) => {
  res.send("Hello World!");
});

//MONGOOSE CONECTION
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((error) => {
    console.error("Error connecting to MongoDB:", error);
  });

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
