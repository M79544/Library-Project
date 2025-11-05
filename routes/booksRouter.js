import express from 'express';
import path from 'path';
import multer from 'multer';
import fs from 'fs';
import { fileURLToPath } from 'url';
import Book from '../models/BookSchema.js';
// import { auth, cookieAuth ,flexibleAuth} from '../auth/middleware.js';

const router = express.Router();

// Get directory name for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create uploads directory if it doesn't exist
const uploadDir = path.join(__dirname, './images');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // cb(null, uploadDir);
    cb(null, './images');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});
router.post('/createBook', upload.single('coverImage'), async (req, res) => {
  try {
    console.log('=== CREATE BOOK REQUEST ===');
    console.log('Request body:', req.body);
    console.log('Uploaded file:', req.file);

    const { title, author, description, price, discountPercent, stock, isFeatured, category, isOnSale } = req.body;

    // تحقق من الحقول المطلوبة
    if (!title || !author || !price || !description || !stock) {
      return res.status(400).json({
        success: false,
        message: 'جميع الحقول مطلوبة',
        error: 'Title, author, price, description, and stock are required',
      });
    }

    const bookData = {
      title: title.trim(),
      author: author.trim(),
      description: description.trim(),
      price: parseFloat(price),
      stock: parseInt(stock),
      discountPercent: discountPercent ? parseInt(discountPercent) : 0,
      isFeatured: isFeatured === 'true',
      isOnSale: isOnSale === 'true',
    };

    if (category && category !== '') {
      bookData.category = category;
    }

    if (req.file) {
      bookData.coverImage = req.file.filename;
    }

    const newBook = new Book(bookData);
    const savedBook = await newBook.save();

    console.log('✅ Book created successfully:', savedBook._id);

    res.status(201).json({
      success: true,
      message: 'تم إضافة الكتاب بنجاح',
      book: savedBook,
    });
  } catch (error) {
    console.error('❌ Error in createBook route:', error);

    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        details: errors,
      });
    }

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'كتاب بنفس العنوان موجود مسبقاً',
      });
    }

    res.status(500).json({
      success: false,
      error: 'خطأ في الخادم: ' + error.message,
    });
  }
});

// ✅ Other routes - OUTSIDE the createBook route
router.get('/test', (req, res) => {
  res.json({ message: 'Books route is working!' });
});

router.get('/getBooks', async (req, res) => {
  try {
    const books = await Book.find().populate('category', 'name');
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/updateBook/:id', async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('category', 'name');
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json({ message: 'Book updated successfully', book });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/deleteBook/:id', async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate('category', 'name');
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json(book);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

