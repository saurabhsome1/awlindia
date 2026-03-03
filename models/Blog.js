const mongoose = require("mongoose");

const Blog = mongoose.model(
  "Blog",
  new mongoose.Schema({
    category_id: {
        type: mongoose.Schema.ObjectId,
        required: false
    },
    author_id: {
        type: mongoose.Schema.ObjectId,
        required: false
    },
    name: {
        type: String,
        required: false
    },
    slug: { 
        type: String,
        required: false
    },
    description1: { 
        type: String,
        default: null,
        required: false
    },
    tag1: { 
        type: mongoose.Schema.ObjectId,
        required: false
    },
    tag2: { 
        type: mongoose.Schema.ObjectId,
        required: false
    },
    tag3: { 
        type: mongoose.Schema.ObjectId,
        required: false
    },
    image: { 
        type: String,
        default: null,
        required: false
    },
    section_image: { 
        type: String,
        default: null,
        required: false
    },
    // heading2: { 
    //     type: String,
    //     default: null,
    //     required: false
    // },
    quote: { 
        type: String,
        default: null,
        required: false
    },
    description2: { 
        type: String,
        default: null,
        required: false
    },
    // heading3: { 
    //     type: String,
    //     default: null,
    //     required: false
    // },
    // description3: { 
    //     type: String,
    //     default: null,
    //     required: false
    // },
    // heading4: { 
    //     type: String,
    //     default: null,
    //     required: false
    // },
    // description4: { 
    //     type: String,
    //     default: null,
    //     required: false
    // },
    date: {
        type: Date,
        default: null,
        required: false
    },
    status: {
        type: String,
        default: 0,
        required: false
    },

  },{timestamps:true}));

module.exports = Blog;
