const Category = require("../models/categories.model");
const createCategory = async (names) => {
  const categoryIds = [];
  for (const name of names) {
    const existingcategory = await Category.findOne({ name: name });
    if (!existingcategory) {
      const newCategory = new Category({ name: name });
      await newCategory.save();
      categoryIds.push(newCategory._id);
    } else {
      categoryIds.push(existingcategory._id);
    }
  }
  console.log(categoryIds);
  return categoryIds;
};

module.exports = { createCategory };
