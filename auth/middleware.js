



import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

// Middleware للمصادقة العادية
export const auth = (requiredRole = null) => {
  return (req, res, next) => {
    try {
      console.log('=== AUTH MIDDLEWARE DEBUG ===');
      console.log('Headers:', req.headers);
      
      // let token = req.headers.authorization?.split(' ')[1];
      let token = req.headers['Authorization']
      if (!token) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
      }
      token = token.split('')[1]
      //decoded بيانات التوكن
      jwt.verify(token,process.env.JWT_SECRET || process.env.SECRET_KEY,(err,decoded)=>{
        if(err){
           return res.status(400).json({ message: 'Invalid token'});
        }else{
          console.log(decoded)  //بيانات التوكن بعد التفكيك
          req.user = decoded
          if(requiredRole && decoded.role !== requiredRole){
            return res.status(403).json({message:'Access denied'});
          }
          next();
        }
      })

      const decoded = jwt.verify(token, process.env.SECRET_KEY || process.env.JWT_SECRET);
      
      // تحقق من الصلاحية إذا كانت مطلوبة
      if (role && decoded.role !== role) {
        return res.status(403).json({ 
          message: "Access denied: insufficient permissions",
          userRole: decoded.role,
          requiredRole: role
        });
      }
      
      req.user = decoded;
      console.log('User authenticated:', decoded);
      next();
    } catch (error) {
      console.error('Auth error:', error.message);
      return res.status(401).json({ message: 'Invalid token.' });
    }
  };
};

// middleware مرن يجرب الكوكيز أولاً ثم token الـ header
export const flexibleAuth = (role) => {
  return (req, res, next) => {
    try {
      console.log('=== FLEXIBLE AUTH DEBUG ===');
      console.log('Cookies:', req.cookies);
      console.log('Headers authorization:', req.headers.authorization);

      let token = req.cookies?.token;
      if (!token && req.headers.authorization) {
        token = req.headers.authorization.split(' ')[1];
      }

      if (!token) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
      }

      const decoded = jwt.verify(token, process.env.SECRET_KEY || process.env.JWT_SECRET);
      
      // تحقق من الصلاحية إذا كانت مطلوبة
      if (role && decoded.role !== role) {
        return res.status(403).json({ 
          message: "Access denied: insufficient permissions",
          userRole: decoded.role,
          requiredRole: role
        });
      }
      
      req.user = decoded;
      console.log('User authenticated:', decoded);
      next();
    } catch (error) {
      console.error('Auth error:', error.message);
      return res.status(401).json({ message: 'Invalid token.' });
    }
  };
};
// Middleware للمصادقة باستخدام الكوكيز
export const cookieAuth = (req, res, next) => {
  try {
    console.log('=== COOKIE AUTH DEBUG ===');
    console.log('Cookies:', req.cookies);
    
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).json({ message: 'Unauthorized: No cookie token' });
    }
//تفكيك شيفرة التوكن
    const decoded = jwt.verify(token, process.env.JWT_SECRET || process.env.SECRET_KEY);
    req.user = decoded;
    console.log('User authenticated via cookie:', decoded);
    next();
  } catch (error) {
    console.error('Cookie auth error:', error.message);
    return res.status(401).json({ message: 'Unauthorized: Invalid cookie token' });
  }
};

