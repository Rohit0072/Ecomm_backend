import swaggerJsdoc from "swagger-jsdoc";
const port = process.env.PORT || 3000
const swaggerDefinition = {
  openapi: "3.0.0",
  info: {
    title: "Ecommerse API Testing",
    version: "1.0.0",
    description: "A simple Ecommerse API to manage users and products",
  },
  servers: [{ url: `http://localhost:${port}` }],
  components: {
    schemas: {
      ProductSchema: {
        type: "object",
        properties: {
          title: { type: "string", example: "H&M Shirts" },
          price: { type: Number, example: 3200 },
          description : { type : "string", example : "Pure cotton"},
          category: {type: "string", example : "Men Fashion"},
          image: {type : String, example :"https://exmple.com/dog.png"},
          rating: {
            type : "object",
            properties : {
              rate: {type : Number, example : 3},
              count: {type : Number, example : 40}
            }
          }
        },
      },
      UserSchema: {
        type: "object",
        required: [""],
        properties: {
          first_name: { type: "string", example: "John" },
          last_name: { type: "string", example: "Doe" },
          email: { type: "string", example: "exmple@kabadcart.com" },
          password: { type: "string", example: "passoword123" },
          googleId: {type: "sting", example : "googleId_nkjk"},
          address: {
            type : Object,
            properties : {
              city: { type: "string", example: "Jaipur" },
              street: { type: "string", example: "Road no. 17" },
              zipcode: { type: Number, example: 302013 },
            }
          }
        },
      },
      CartSchema: {
  type: "object",
  required: ["user_id", "products"],
  properties: {
    user_id: {
      type: "string",
      description: "MongoDB ObjectId",
      example: "692183e082127f767d8c239b"
    },
    products: {
      type: "array",
      items: {
        type: "object",
        properties: {
          productId: { type: "number", example: 20 },
          quantity: { type: "number", example: 10 }
        },
        required: ["productId", "quantity"]
      }
    }
  }
},
    },
  },
};


const options = {
  swaggerDefinition,
  apis: [
    "./routes/*.js",  
    "./controllers/*.js",
  ],
};

export default swaggerJsdoc(options);
