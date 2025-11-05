
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI,{
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }};
// معالج الأحداث لاتصالات MongoDB
mongoose.connection.on('connected', () => {
  console.log('✅ متصل بـ MongoDB بنجاح');
});
mongoose.connection.on('error', (err) => {
  console.error('❌ خطأ في اتصال MongoDB:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('⚠️  تم قطع الاتصال بـ MongoDB');
});
export default connectDB;
