import express from "express";
import dotenv from "dotenv";
import session from "express-session";
import passport from "passport";
import path from "path";
import cors from "cors";
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import swaggerUi from "swagger-ui-express";
import swaggerDocs from "./docs/swagger.js";

import homeRoutes from "./routes/home.js"
import authRoutes from "./routes/auth.js";
import cartRoutes from "./routes/cart.js"
import connectDB from "./config/db.js";
import configurePassport from "./config/passport.js";
import User from "./models/User.js";
import productRoutes from "./routes/product.js";


dotenv.config();

const app = express();
const port = process.env.PORT;
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

connectDB();
configurePassport();

app.use(cors({
  origin: "*",
  methods: ["GET","POST","PUT","DELETE","OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    maxAge: 1000 * 60 * 60 * 24
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.use("/", homeRoutes);
app.use("/auth", authRoutes);
app.use("/cart", cartRoutes);
app.use("/api/products", productRoutes);  
app.use(express.static("public"));

// TEMPRARY TESING ROUTES(which create login & signup page)

app.get("/auth/login", (req, res) => {
  res.sendFile(path.join(process.cwd(), "public", "login.html"));
});

app.get("/auth/signup", (req, res) => {
  res.sendFile(path.join(process.cwd(), "public", "signup.html"));
});

app.get("/debug-session", async (req, res) => {
});




app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
