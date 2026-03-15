var express = require('express');
var router = express.Router();
const slugify = require('slugify');
const mongoose = require('mongoose');
const Product = require('../schemas/products');
const Category = require('../schemas/categories');

function parseImages(value) {
  if (!value) {
    return [];
  }
  if (Array.isArray(value)) {
    return value;
  }
  try {
    return JSON.parse(value);
  } catch (error) {
    return [];
  }
}

function toProductResponse(row) {
  return {
    id: row._id.toString(),
    title: row.title,
    slug: row.slug,
    price: Number(row.price),
    description: row.description,
    images: parseImages(row.images),
    category: row.category ? row.category.toString() : null,
    isDeleted: Boolean(row.isDeleted),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  };
}

router.get('/', async function (req, res, next) {
  try {
    const rows = await Product.find({ isDeleted: false }).sort({ createdAt: -1 });
    res.send(rows.map(toProductResponse));
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

router.get('/:id', async function (req, res, next) {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).send({ message: 'ID NOT FOUND' });
    }

    const row = await Product.findOne({ _id: id, isDeleted: false });
    if (!row) {
      return res.status(404).send({ message: 'ID NOT FOUND' });
    }

    res.send(toProductResponse(row));
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

router.post('/', async function (req, res, next) {
  try {
    const title = req.body.title;
    if (!title || !String(title).trim()) {
      return res.status(400).send({ message: 'title is required' });
    }

    const categoryId = String(req.body.category ?? req.body.category_id ?? '');
    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).send({ message: 'category is required and must be a valid ObjectId' });
    }

    const description = req.body.description || '';
    const price = req.body.price === undefined ? 0 : Number(req.body.price);
    if (Number.isNaN(price) || price < 0) {
      return res.status(400).send({ message: 'price must be a non-negative number' });
    }

    const images = Array.isArray(req.body.images)
      ? req.body.images
      : ['https://i.imgur.com/ZANVnHE.jpeg'];

    const category = await Category.findOne({ _id: categoryId, isDeleted: false });
    if (!category) {
      return res.status(400).send({ message: 'category does not exist' });
    }

    const slug = slugify(String(title), {
      replacement: '-',
      remove: undefined,
      lower: true,
      strict: false
    });

    const row = await Product.create({
      title: String(title).trim(),
      slug,
      price,
      description,
      images,
      category: categoryId
    });

    res.status(201).send(toProductResponse(row));
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(400).send({ message: 'title or slug already exists' });
    }
    res.status(400).send({ message: error.message });
  }
});

router.put('/:id', async function (req, res, next) {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).send({ message: 'ID NOT FOUND' });
    }

    const payload = {};

    if (req.body.title !== undefined) {
      payload.title = req.body.title;

      payload.slug = slugify(String(req.body.title), {
        replacement: '-',
        remove: undefined,
        lower: true,
        strict: false
      });
    }

    if (req.body.price !== undefined) {
      const price = Number(req.body.price);
      if (Number.isNaN(price) || price < 0) {
        return res.status(400).send({ message: 'price must be a non-negative number' });
      }
      payload.price = price;
    }

    if (req.body.description !== undefined) {
      payload.description = req.body.description;
    }

    if (req.body.images !== undefined) {
      if (!Array.isArray(req.body.images)) {
        return res.status(400).send({ message: 'images must be an array' });
      }
      payload.images = req.body.images;
    }

    if (req.body.category !== undefined || req.body.category_id !== undefined) {
      const categoryId = String(req.body.category ?? req.body.category_id);
      if (!mongoose.Types.ObjectId.isValid(categoryId)) {
        return res.status(400).send({ message: 'category must be a valid ObjectId' });
      }

      const category = await Category.findOne({ _id: categoryId, isDeleted: false });
      if (!category) {
        return res.status(400).send({ message: 'category does not exist' });
      }

      payload.category = categoryId;
    }

    if (Object.keys(payload).length === 0) {
      return res.status(400).send({ message: 'No data to update' });
    }

    const row = await Product.findOneAndUpdate(
      { _id: id, isDeleted: false },
      payload,
      { new: true, runValidators: true }
    );
    if (!row) {
      return res.status(404).send({ message: 'ID NOT FOUND' });
    }

    res.send(toProductResponse(row));
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(400).send({ message: 'title or slug already exists' });
    }
    res.status(400).send({ message: error.message });
  }
});

router.delete('/:id', async function (req, res, next) {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).send({ message: 'ID NOT FOUND' });
    }

    const row = await Product.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { isDeleted: true },
      { new: true }
    );
    if (!row) {
      return res.status(404).send({ message: 'ID NOT FOUND' });
    }

    res.send(toProductResponse(row));
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

module.exports = router;
