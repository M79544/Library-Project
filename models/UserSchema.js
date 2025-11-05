

import mongoose from'mongoose';
// import bcrypt from "bcrypt";
import bcrypt from "bcryptjs";
const UserSchema = new mongoose.Schema({
    
    email: {
        type: String,
        required: true,
        unique: true
    },
        name: {
        type: String,
        required: true
        // unique: true
    },
    password: {
        type: String,
        required: true
    
    },
    role: {
        type: String,
        default: 'user',
        enum: ["user", "admin"] // اختياري: لتحديد القيم المسموحة
    }


});
UserSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  return user;
};

    UserSchema.pre("save", async function(next) {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});
export default mongoose.model('User', UserSchema);

// module.exports = mongoose.model('User',UserSchema);
