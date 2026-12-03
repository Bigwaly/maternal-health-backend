
import swaggerJsdoc from "swagger-jsdoc";

const options = {
  definition: {
    openapi: "3.0.0",

    info: {
      title: "MamaCare+ API",
      version: "1.0.0",
      description:
        "API documentation for the MamaCare+ Maternal Health Management System."
    },

    servers: [
      {
        url: "http://localhost:5000",
        description: "Local development server"
      }
    ],

    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      }
    }
  },

  apis: [
    "./src/app.js",
    "./src/modules/**/*.js"
  ]
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
