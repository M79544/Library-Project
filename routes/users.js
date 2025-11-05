

import express from 'express';
import jwt from 'jsonwebtoken';
const router = express.Router();
import bcrypt from 'bcryptjs';
import { auth, cookieAuth } from '../auth/middleware.js';
import User from '../models/UserSchema.js';



// /// تسجيل مستخدم جديد

router.post("/register", async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ 
      message: "Name, email and password are required!" 
    });
  }

  try {
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ 
        message: "User Already Exists!" 
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      email,
      password: hashedPassword,
      name,
      role: role || "user" // إضافة role
    });

    await newUser.save();

    // إنشاء التوكن
    let token = jwt.sign({ 
      email, 
      id: newUser._id, 
      role: newUser.role 
    }, process.env.JWT_SECRET, { expiresIn: '1w' });

    // إرجاع بيانات المستخدم بشكل صحيح
    return res.status(201).json({
      message: "User registered successfully",
      user: {  // ⬅️ هذا هو التصحيح المهم!
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      },
      token
    });
  } catch (error) { // ⬅️ إصلاح الخطأ هنا أيضاً
    console.error('Registration error:', error);
    return res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
});

// تسجيل الدخول
router.post('/signin', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required!" });
    }
    
    let user = await User.findOne({ email }).select('+password');
    if(!user){
      return res.status(400).json({message:'Invalid email or password!'})
    }
    // if (user && await bcrypt.compare(password, user.password)) {   
    //   console.log('===DEBUG INFO===');
    //   console.log("User found:", user.email);
    //   console.log("Raw role value:", user.role);
    //   console.log("Role type:", typeof user.role);
    //   console.log("Role length:", user.role?.length);
      
      const role = (user.role || "user").trim();
      
      // استخدام JWT_SECRET بدلاً من SECRET_KEY
      let token = jwt.sign(
        {email, id:user._id, role },process.env.JWT_SECRET,{ expiresIn:'1w' }
      );

      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      const redirectPath = role === "admin" ? "/admin" : "/";

      return res.status(201).json({ // استخدام 200 بدلاً من 201 لتسجيل الدخول
        message: "User signed in successfully!", 
        // user: {id: user._id,name: user.name,email: user.email,role: user.role}, 
        user, 
        token, 
        role, 
        redirect: redirectPath
      });
    // } else {
    //   return res.status(400).json({ message: "Invalid email or password!" });
    // }
  } catch (error) {
    console.error('Signin error:', error);
    return res.status(500).json({ message: "Server error during signin" });
  }
});

// التحقق من المصادقة
router.get('/verify',cookieAuth, async (req, res) => {
  try {
     const user = await User.findById(req.user.id).select('-password');   
      if (!user) {
        return res.status(401).json({message:"User not found"})
      }
      res.status(200).json({
        message:"Token valid",
        user:{
           id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      })
    
  } catch (error) {
     res.status(401).json({message:"Invalid token"})
  }
})

router.post("/logout",(req,res)=>{
  res.clearCookie('token',{
    httpOnly:true,
    secure:process.env.NODE_ENV === "production",
    sameSite:"lax",
  })
  res.status(200).json({message:"Logged out successfully"});
})


// الحصول على بيانات مستخدم
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found!" });
    }
    return res.status(200).json({ message: "User profile get successfully!", user });
  } catch (error) {
    console.error('Get user error:', error);
    return res.status(500).json({ message: "Server error" });
  }
});


export default router;