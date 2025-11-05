


// const express = require('express');
import express from "express";
const router = express.Router();
// const Book = require('../models/BookSchema');
import Book from'../models/BookSchema.js';
// const path = require('path');
import path from'path';
// const multer = require('multer');
import multer from 'multer';
// const {auth} = require('../auth/middleware');
import { auth, cookieAuth} from '../auth/middleware.js';
// const fs = require('fs');
import fs from 'fs';

// Create uploads directory if it doesn't exist
const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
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
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

router.post('/createBook',cookieAuth,auth('admin'), upload.single('coverImage'), async (req, res) => {
  try {
    console.log('Received book creation request');
    console.log('Request body:', req.body);
    console.log('Uploaded file:', req.file);
    
    const { title, author, description, price, discountPercent, stock, isFeatured, category, isOnSale } = req.body;

    // Validation - make category optional since it's causing issues
    if (!title || !author || !price || !description || !stock) {
      return res.status(400).json({ 
        message: "All fields are required",
        success: false,
        error: 'Title, author, price, description, and stock are required'
      });           
    }

    // Create new book object
    const bookData = {
      title: title.trim(),
      author: author.trim(),
      description: description.trim(),
      price: parseFloat(price),
      stock: parseInt(stock),
      discountPercent: discountPercent ? parseInt(discountPercent) : 0,
      isFeatured: isFeatured === 'true',
      isOnSale: isOnSale === 'true'
    };

    // Add category if provided (make it optional)
    if (category && category !== '') {
      bookData.category = category;
    }

    // Add cover image if uploaded
    if (req.file) {
      bookData.coverImage = req.file.filename;
    }

    const newBook = new Book(bookData);
    const savedBook = await newBook.save();

    console.log('Book created successfully:', savedBook._id);

    res.status(201).json({
      success: true,
      message: 'Book created successfully',
      book: savedBook
    });

  } catch (error) {
    console.error('Error in createBook route:', error);
    
    // MongoDB validation error
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        details: errors
      });
    }

    // MongoDB duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'Book with this title already exists'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Internal server error: ' + error.message
    });
  }
});

// Test route
router.get('/test', (req, res) => {
  res.json({ message: 'Books route is working!' });
});

// Get all books
router.get("/getBooks",cookieAuth,auth('admin'),async (req, res) => {
  try {
    const books = await Book.find().populate("category", "name");
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single book by ID - FIXED THIS ROUTE
router.get("/:id", async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate("category", "name");
    
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    
    return res.json(book);
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update book - FIXED THIS ROUTE
  router.put("/updateBook/:id", async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true }
    ).populate("category", "name");
    
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    
    res.json({ message: "Book updated successfully", book });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete book
router.delete("/deleteBook/:id", async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    
    res.json({ message: "Book deleted successfully" });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
