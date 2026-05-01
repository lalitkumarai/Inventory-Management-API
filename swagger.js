'use strict';
/**
 * @file swagger.js
 * Swagger / OpenAPI 3.0 specification setup.
 * Docs available at: GET /api/docs
 */
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Inventory Management API',
      version: '2.0.0',
      description:
        'Production-grade Inventory Management REST API with JWT auth, role-based access, ' +
        'audit logs, bulk upload, soft delete, and dashboard stats.',
      contact: { name: 'API Support' },
    },
    servers: [{ url: 'http://localhost:5000', description: 'Local development server' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Paste your JWT token (without "Bearer" prefix)',
        },
      },
      schemas: {
        Product: {
          type: 'object',
          properties: {
            _id:          { type: 'string' },
            productName:  { type: 'string' },
            sku:          { type: 'string' },
            quantity:     { type: 'number' },
            price:        { type: 'number' },
            supplier:     { type: 'string' },
            category:     { type: 'string' },
            reorderLevel: { type: 'number' },
            instock:      { type: 'boolean' },
            isDeleted:    { type: 'boolean' },
            createdAt:    { type: 'string', format: 'date-time' },
            updatedAt:    { type: 'string', format: 'date-time' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            statusCode: { type: 'integer' },
            message:    { type: 'string' },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);
module.exports = swaggerSpec;
