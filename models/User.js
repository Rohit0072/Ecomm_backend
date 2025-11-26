import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  first_name: { type: String, required: false },
  last_name: { type: String, required: false },
  email:    { type: String, required: false, unique : true },
  password: { type: String },
  googleId: { type: String },
  address: {
    city: String,
    street: String,
    zipcode: Number,
  },
  phone: String
});

export default mongoose.model("User", userSchema);
