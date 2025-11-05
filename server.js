
// import express from "express";
// import dotenv from "dotenv";
// import cors from "cors";
// import connectDB from './config/db.js';

// // استيراد الـ Routes بشكل صحيح
// import userRoutes from './routes/users.js';
// import bookRoutes from './routes/books.js'; // من routes وليس models
// import categoryRoutes from './routes/category.js';

// dotenv.config();
// const app = express();

// // إعدادات CORS - مرة واحدة فقط
// app.use(cors({
//   origin: ['http://localhost:3000', 'http://localhost:5000'], // أضف كل البورتات التي تحتاجها
//   credentials: true
// }));

// // الاتصال بقاعدة البيانات
// connectDB();

// // middleware لتحليل JSON
// app.use(express.json({ limit: '10mb' }));
// app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// // استخدام Routes مع prefixes صحيحة
// app.use('/api/users', userRoutes);
// app.use('/api/books', bookRoutes);
// app.use('/api/category', categoryRoutes);

// // route للصفحة الرئيسية للتحقق
// app.get('/', (req, res) => {
//   res.json({ 
//     message: '🚀 Server is working!',
//     endpoints: {
//       users: '/api/users',
//       books: '/api/books',
//       category: '/api/category'
//     }
//   });
// });

// // route لفحص صحة الخادم
// app.get('/api/health', (req, res) => {
//   res.status(200).json({ 
//     status: 'OK',
//     message: 'Server is running successfully',
//     timestamp: new Date().toISOString()
//   });
// });

// // معالجة الـ routes غير الموجودة
// // app.use('*', (req, res) => {
// //   res.status(404).json({ 
// //     success: false,
// //     message: 'Route not found' 
// //   });
// // });

// const PORT = process.env.PORT || 5000;

// app.listen(PORT, () => {
//   console.log(`🚀 Server is running on http://localhost:${PORT}`);
//   console.log(`📊 Check health: http://localhost:${PORT}/api/health`);
//   console.log(`📚 Books API: http://localhost:${PORT}/api/books/getBooks`);
// });


import express from "express";
import dotenv from "dotenv";
import cors from "cors";
// import session from "express-session";
import cookieParser from "cookie-parser";
import connectDB from './config/db.js';
import userRoutes from './routes/users.js'; // استيراد مباشر

// import booksRouter from './routes/books.js'; // استيراد مباشر
import booksRouter from './routes/booksRouter.js'; // استيراد مباشر
import category from './routes/category.js'; // استيراد مباشر
import admin from './routes/admin.js'; // استيراد مباشر
// import img from './images'; // استيراد مباشر
import cartRoutes from './routes/carts.js';
import { readdirSync } from 'fs';
import { join } from 'path';


dotenv.config();
const app = express();
connectDB();
// app.use(cors()); // استخدام كورس بشكل صحيح
// إعدادات CORS
app.use(cors({
  // origin: 'http://localhost:3000', 
   origin: ['http://localhost:3000', 'http://localhost:5000'],
  credentials: true,
  methods:['GET','POST','PUT','DELETE','OPTIONS'],
  allowedHeaders:['Content-Type','Authorization']
}));
// app.use(session({
//   secret: 'your-secret-key',
//   resave: false,
//   saveUninitialized: false,
//   cookie: {
//     secure: false, // ضع true إذا كنت تستخدم HTTPS
//     httpOnly: true,
//     maxAge: 24 * 60 * 60 * 1000 // 24 ساعة
//   }
// }));
// const app = express();
// تحقق من الملفات في مجلد models
const modelsPath = join(process.cwd(), 'models');
try {
  const files = readdirSync(modelsPath);
  console.log('📁 ملفات المجلد models:', files);
} catch (error) {
  console.error('❌ لا يمكن قراءة مجلد models:', error.message);
}

// app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));


// استخدام Routes
app.use('/users', userRoutes);
// app.use('/books', booksRouter);
app.use('/books', booksRouter);
app.use('/category', category);
app.use('/admin', admin);
app.use('/carts', cartRoutes);
app.use('/images',express.static('images'));


const PORT = process.env.PORT || 5000;


app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});











//env-----------





// {
//   "name": "bookstore-api",
//   "type": "module",
//   "version": "1.0.0",
//   "description": "Bookstore API with MongoDB",
//   "main": "server.js",
//   "scripts": {
//     "start": "node server.js",
//     "dev": "nodemon server.js",
//     "test": "echo \"Error: no test specified\" && exit 1"
//   },
//   "dependencies": {
//     "express": "^4.18.2",
//     "mongoose": "^8.0.0",
//     "cors": "^2.8.5",
//     "dotenv": "^16.3.1",
//     "multer": "^1.4.5-lts.1"
//   },
//   "devDependencies": {
//     "nodemon": "^3.0.1"
//   },
//   "keywords": ["mongodb", "express", "bookstore", "api"],
//   "author": "Your Name",
//   "license": "MIT"
// }



