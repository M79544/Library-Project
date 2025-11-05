
import express from 'express';
const router = express.Router();
// import Category from '../models/CategorySchema.js';
import Category from '../models/categorySchema.js';

// تعريف الدالة محلياً
// const getCategories = async (req, res) => {
//     try {
//         const categories = await Category.find();
//         return res.json(categories);
//     } catch (error) {
//         res.status(500).json({ message: error.message });
//     }
// };

router.post('/createCategory', async (req, res) => {
    try {
        const {name} = req.body;

        if (!name) {
            return res.status(400).json({ message: "Name is required" });
        }
        
        const newCategory = new Category({ name });
        await newCategory.save();
        
        res.status(201).json({
            message: "Category created successfully",
            category: newCategory
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/getCategories',async(req,res)=>{
    try {
        const categories = await Category.find();
        return res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
})


export default router;



