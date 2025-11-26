import express from "express";
import passport from "passport";
import path from "path";
import User from "../models/User.js";

const router = express.Router();

/**
 * @swagger
 * /:
 *   get:
 *     summary: Check user profile completion status
 *     description: |
 *       Determines whether the authenticated user has completed their profile.  
 *       - If not logged in → returns login page  
 *       - If profile incomplete → returns the profile completion page  
 *       - If profile complete → returns the main index page  
 *     tags:
 *       - User
 *     responses:
 *       200:
 *         description: Page served based on the user profile status
 *         content:
 *           text/html:
 *             schema:
 *               type: string
 *       401:
 *         description: User is not authenticated
 *       500:
 *         description: Server error
 */
router.get("/", async (req, res) => {
  try {
    if (!req.session.passport || !req.session.passport.user) {
      return res.sendFile(path.join(process.cwd(), "public", "login.html"));
    }
    const user_id = req.session.passport.user;
    const user = await User.findById(user_id);
    if (!user) {
      return res.sendFile(path.join(process.cwd(), "public", "login.html"));
    }
    if (!user.address || !user.phone) {
      return res.sendFile(path.join(process.cwd(), "public", "form_page.html"));
    }
    return res.sendFile(path.join(process.cwd(), "public", "index.html"));

  }catch (err) {
    console.error(err);
    return res.status(500).send("Server error");
  }
});

/**
 * @swagger
 * /user/complete-profile:
 *   post:
 *     summary: Complete the user's profile
 *     description: |
 *       Updates the user's profile with address and phone information.  
 *       Requires authentication.
 *     tags:
 *       - User
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             required:
 *               - city
 *               - street
 *               - zipcode
 *               - phone
 *             properties:
 *               city:
 *                 type: string
 *               street:
 *                 type: string
 *               zipcode:
 *                 type: string
 *               phone:
 *                 type: string
 *     responses:
 *       302:
 *         description: Redirects user to homepage after successful update
 *       400:
 *         description: Missing required fields
 *       401:
 *         description: User not authenticated
 *       500:
 *         description: Server error
 */
router.post("/complete-profile", async (req, res) => {
  try {
    if (!req.session.passport || !req.session.passport.user) {
      return res.status(401).send("Not logged in");
    }
    const user_id = req.session.passport.user;
    const { city, street, number, zipcode, phone } = req.body;

    if (!city || !street || !zipcode || !phone) {
      return res.status(400).send("All fields are required");
    }
    const updatedUser = await User.findByIdAndUpdate(
      user_id,
      {
        address: { city, street, number, zipcode },
        phone
      },
      { new: true }
    );
    return res.redirect("/");
  } catch (err) {
    console.error(err);
    return res.status(500).send("Server error");
  }
});

export default router;
