import bcrypt from "bcrypt";
import User from "../models/User.js";

export const signup = async (req, res) => {
  const { first_name, last_name, email, password, conf_password } = req.body;

  if (!first_name || !last_name || !email || !password) {
    return res.status(400).json({ msg: "Fill all fields!" });
  }

  if (password !== conf_password) {
    return res.status(400).json({ msg: "Passwords do not match" });
  }

  const hashed = await bcrypt.hash(password, 10);

  const user = await User.create({ first_name, last_name, email, password: hashed });
  req.login(user, (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ msg: "Session creation failed" });
    }
    return res.redirect("/");
  });
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ ok: false, msg: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ ok: false, msg: "User not found" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ ok: false, msg: "Invalid password" });
    }
    req.login(user, (err) => {
      if (err) return res.status(500).json({ ok: false, msg: "Login failed" });
      return res.redirect("/");
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, msg: "Server error" });
  }
};