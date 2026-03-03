const mongoose = require("mongoose");

const BlogCategory = mongoose.model(
  "BlogCategory",
  new mongoose.Schema({
    name: {
        type: String,
        required: false
    },
    // slug: { 
    //     type: String,
    //     required: false
    // },
    status: {
        type: String,
        default: 0,
        required: false
    },

  },{timestamps:true}));

module.exports = BlogCategory;
