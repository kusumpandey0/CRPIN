const Tag = require("../models/tags.model");

const tagsAdd = async (tagNames) => {
  console.log("tags", tagNames);
  const tagIds = [];
  if (!tagNames) {
    return [];
  }
  for (const tagName of tagNames) {
    let tag = await Tag.findOne({ name: tagName.name });
    if (!tag) {
      tag = new Tag({
        name: tagName.name,
      });
      await tag.save();
    }
    tagIds.push(tag._id);
  }
  console.log(tagIds);
  return tagIds;
};
module.exports = { tagsAdd };
