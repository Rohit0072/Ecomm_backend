import mongoose from "mongoose";

const RatingSchema = new mongoose.Schema({
  rate: { type: Number, required: true },
  count: { type: Number, required: true }
});

const ProductSchema = new mongoose.Schema({
  id : {type: Number, require: true},
  title: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String },
  category: { type: String },
  image: { type: String },
  rating: RatingSchema
}, { timestamps: true });

export default mongoose.model("Product", ProductSchema);