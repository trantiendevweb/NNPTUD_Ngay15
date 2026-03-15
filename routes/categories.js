var express = require('express');
var router = express.Router();
const slugify = require('slugify');
const mongoose = require('mongoose');
const Category = require('../schemas/categories');

function toCategoryResponse(doc) {
  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    description: doc.description,
    image: doc.image,
    isDeleted: Boolean(doc.isDeleted),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt
  };
}

router.get('/', async function (req, res, next) {
  try {
    const rows = await Category.find({ isDeleted: false }).sort({ createdAt: -1 });
    res.send(rows.map(toCategoryResponse));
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

    const row = await Category.findOne({ _id: id, isDeleted: false });
    if (!row) {
      return res.status(404).send({ message: 'ID NOT FOUND' });
    }

    res.send(toCategoryResponse(row));
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

router.post('/', async function (req, res, next) {
  try {
    const name = req.body.name;
    if (!name || !String(name).trim()) {
      return res.status(400).send({ message: 'name is required' });
    }

    const description = req.body.description || '';
    const image = req.body.image || 'https://i.imgur.com/ZANVnHE.jpeg';
    const slug = slugify(String(name), {
      replacement: '-',
      remove: undefined,
      lower: true,
      strict: false
    });

    const row = await Category.create({
      name: String(name).trim(),
      slug,
      description,
      image
    });

    res.status(201).send(toCategoryResponse(row));
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(400).send({ message: 'name or slug already exists' });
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

    if (req.body.name !== undefined) {
      payload.name = req.body.name;

      payload.slug = slugify(String(req.body.name), {
        replacement: '-',
        remove: undefined,
        lower: true,
        strict: false
      });
    }

    if (req.body.description !== undefined) {
      payload.description = req.body.description;
    }

    if (req.body.image !== undefined) {
      payload.image = req.body.image;
    }

    if (Object.keys(payload).length === 0) {
      return res.status(400).send({ message: 'No data to update' });
    }

    const row = await Category.findOneAndUpdate(
      { _id: id, isDeleted: false },
      payload,
      { new: true, runValidators: true }
    );
    if (!row) {
      return res.status(404).send({ message: 'ID NOT FOUND' });
    }

    res.send(toCategoryResponse(row));
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(400).send({ message: 'name or slug already exists' });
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

    const row = await Category.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { isDeleted: true },
      { new: true }
    );
    if (!row) {
      return res.status(404).send({ message: 'ID NOT FOUND' });
    }

    res.send(toCategoryResponse(row));
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

module.exports = router;
