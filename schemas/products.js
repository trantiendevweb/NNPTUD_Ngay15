const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      unique: [true, 'title khong duoc trung'],
      required: [true, 'title khong duoc rong'],
      trim: true
    },
    slug: {
      type: String,
      unique: [true, 'slug khong duoc trung'],
      required: [true, 'slug khong duoc rong'],
      trim: true
    },
    price: {
      type: Number,
      default: 0,
      min: [0, 'gia khong duoc nho hon 0']
    },
    description: {
      type: String,
      default: ''
    },
    images: {
      type: [String],
      default: ['https://i.imgur.com/ZANVnHE.jpeg']
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true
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

module.exports = mongoose.model('Product', productSchema);
