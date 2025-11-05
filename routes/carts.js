
import express from "express";
const router = express.Router();

// استيراد النماذج - استخدم مساراً نسبياً
import Cart from "../models/CartSchema.js";
import Book from "../models/BookSchema.js"; 
import { cookieAuth } from "../auth/middleware.js";

// GET /carts - احصل على سلة المستخدم
router.get("/", cookieAuth, async (req, res) => {
    try {
        console.log("🔍 جلب سلة المستخدم:", req.user.id);
        
        let cart = await Cart.findOne({ user: req.user.id })
            .populate("items.book", "title price coverImage stock");
        
        if (!cart) {
            console.log("🆕 إنشاء سلة جديدة للمستخدم");
            cart = new Cart({ user: req.user.id, items: [] });
            await cart.save();
        }
        
        console.log("✅ تم جلب السلة بنجاح");
        return res.status(200).json({
            success: true,
            message: "Cart retrieved successfully",
            cart,
        });
    } catch (error) {
        console.error("❌ خطأ في جلب السلة:", error);
        return res.status(500).json({
            success: false,
            message: "Error retrieving cart",
            error: error.message,
        });
    }
});

// POST /carts/add - أضف منتج للسلة
router.post("/add", cookieAuth, async (req, res) => {
    try {
        const { bookId } = req.body;

        console.log("➕ إضافة كتاب للسلة:", bookId);
        
        if (!bookId) {
            return res.status(400).json({ 
                success: false, 
                message: "Book ID is required" 
            });
        }

        const book = await Book.findById(bookId);
        if (!book) {
            return res.status(404).json({ 
                success: false, 
                message: "Book not found" 
            });
        }

        let cart = await Cart.findOne({ user: req.user.id }).populate("items.book",
            "title price coverImage stock")
        
        if (!cart) {
            cart = new Cart({ user: req.user.id, items: [] });
        }

        const itemIndex = cart.items.findIndex(item => 
            (item.book._id ? item.book._id.toString() :item.book.toString()) === bookId
        );

        if (itemIndex > -1) {
            cart.items[itemIndex].quantity += 1;
            book.stock -= 1;
        } else {
            cart.items.push({ 
                book: bookId, 
                price: book.price, 
                stock:book.stock,
                quantity: 1 
            });
            book.stock -=1;
        }
        //حساب المصفوفة بعد التعديل
        cart.totalItems = cart.items.reduce((sum,item)=> sum + item.quantity,0);
        cart.totalAmount = cart.items.reduce((sum,item)=> sum + item.price * item.quantity,0);

        await cart.save();
        await book.save();

        // return res.json({success:true,cart})


        // إعادة تحميل السلة مع البيانات المحدثة
        const updatedCart = await Cart.findById(cart._id)
            .populate("items.book", "title price coverImage stock");

        console.log("✅ تم إضافة الكتاب للسلة");
        return res.json({ 
            success: true, 
            cart: updatedCart 
        });
        
    } catch (error) {
        console.error("❌ خطأ في إضافة للسلة:", error);
        res.status(500).json({ 
            success: false,
            message: "Error adding to cart", 
            error: error.message 
        });
    }
});


// PUT /carts/update - تحديث الكمية
router.put("/update", cookieAuth, async (req, res) => {
    try {
        const { bookId, quantity } = req.body;

        let cart = await Cart.findOne({ user: req.user.id })
        
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        const item = cart.items.find(item => item.book.toString() === bookId);
        const book = await Book.findById(bookId);
        
        if (!item || !book) {
            return res.status(404).json({ message: "Item or book not found" });
        }

        const diff = quantity - item.quantity;
        
        if (diff > 0) {
            if (book.stock < diff) {
                return res.status(400).json({ message: 'Not enough stock' });
            }
            book.stock -= diff;
        } else {
            book.stock += Math.abs(diff);
        }
        
        item.quantity = quantity;
        await book.save();

//حساب المصفوفة بعد التعديل
        cart.totalItems = cart.items.reduce((sum,item)=> sum + item.quantity,0);
        cart.totalAmount = cart.items.reduce((sum,item)=> sum + item.price * item.quantity,0);

        await cart.save();
        
        const updatedCart = await Cart.findById(cart._id).populate("items.book", "title price coverImage stock");
        
        res.json({ 
            success: true, 
            cart: updatedCart 
        });
        
    } catch (error) {
        console.error("Error updating cart:", error);
        res.status(500).json({ 
            message: "Error updating cart", 
            error: error.message 
        });
    }
});

// DELETE /carts/remove - إزالة منتج من السلة
router.delete("/remove/:bookId", cookieAuth, async (req, res) => {
    try {
        // const { bookId } = req.body;
        const { bookId } = req.params;
        const cart = await Cart.findOne({ user: req.user.id });
        
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }
        
        const itemIndex = cart.items.findIndex(item => item.book.toString() === bookId);
        
        if (itemIndex === -1) {
            return res.status(404).json({ message: "Item not found in cart" });
        }
        
        const item = cart.items[itemIndex];
        const book = await Book.findById(bookId);
        
        if (book) {
            book.stock += item.quantity;
            await book.save();
        }
        
        cart.items.splice(itemIndex, 1);
        await cart.save();
        
        const updatedCart = await Cart.findById(cart._id).populate("items.book", "title price coverImage stock");
        
        res.json({ 
            success: true, 
            cart: updatedCart 
        });
        
    } catch (error) {
        console.error("Error removing item:", error);
        res.status(500).json({ 
            message: "Error removing item", 
            error: error.message 
        });
    }
});

export default router;

        // const itemIndex = cart.items.findIndex(item => 
        //     item.book._id ? item.book._id.toString() : item.book.toString())=== bookId
        // );
        
