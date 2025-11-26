import express from "express";
import passport from "passport";
import path from "path";
import Cart from "../models/Cart.js";

const router = express.Router();

/**
 * @swagger
 * /cart:
 *   get:
 *     summary: Get the user's cart
 *     description: Returns the authenticated user's cart. If the cart does not exist, a new one is created.
 *     tags:
 *       - Cart
 *     responses:
 *       200:
 *         description: User cart retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 userId:
 *                   type: string
 *                 products:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       productId:
 *                         type: number
 *                       quantity:
 *                         type: number
 *       401:
 *         description: User not authenticated
 *       500:
 *         description: Server error
 */
router.get("/", async (req, res) => {
  try {
    if (!req.session.passport || !req.session.passport.user) {
      return res.sendFile(path.join(process.cwd(), "public", "login.html"));
    }

    const userId = req.session.passport.user;

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = new Cart({
        userId,
        products: [] 
      });
      await cart.save();
    }

    return res.json(cart);

  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Server error" });
  }
});

/**
 * @swagger
 * /cart/add:
 *   post:
 *     summary: Add a product to the user's cart
 *     description: Adds a product to the authenticated user's cart. If the product already exists, quantity is increased.
 *     tags:
 *       - Cart
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *               - quantity
 *             properties:
 *               productId:
 *                 type: number
 *                 example: 1
 *               quantity:
 *                 type: number
 *                 example: 4
 *     responses:
 *       200:
 *         description: Product added to cart
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 msg:
 *                   type: string
 *                 cart:
 *                   type: object
 *       400:
 *         description: Missing productId or quantity
 *       401:
 *         description: User not authenticated
 *       500:
 *         description: Server error
 */
router.post("/add", async (req, res) => {
  try {
    if (!req.session.passport || !req.session.passport.user) {
      return res.status(401).json({ msg: "Unauthorized" });
    }

    const userId = req.session.passport.user;
    const { productId, quantity } = req.body;

    if (!productId || !quantity) {
      return res.status(400).json({ msg: "productId and quantity are required" });
    }

    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = new Cart({
        userId,
        products: []
      });
    }

    const existingProduct = cart.products.find(
      (p) => p.productId === productId
    );

    if (existingProduct) {
      existingProduct.quantity += quantity;
    } else {
      cart.products.push({ productId, quantity });
    }

    await cart.save();

    return res.json({ msg: "Product added", cart });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Server error" });
  }
});


export default router;
