const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      unique: [true, 'name khong duoc trung'],
      required: [true, 'name khong duoc rong'],
      trim: true
    },
    slug: {
      type: String,
      unique: [true, 'slug khong duoc trung'],
      required: [true, 'slug khong duoc rong'],
      trim: true
    },
    description: {
      type: String,
      default: ''
    },
    image: {
      type: String,
      default: 'https://i.imgur.com/ZANVnHE.jpeg'
    },
    isDeleted: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Category', categorySchema);
