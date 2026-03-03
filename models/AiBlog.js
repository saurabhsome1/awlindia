const mongoose = require("mongoose");

const AiBlog = mongoose.model(
  "AiBlog",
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
    thumbnail: { 
        type: String,
        default: null,
        required: false
    },
    alt_thumbnail: { 
        type: String,
        default: null,
        required: false
    },
    banner_image: { 
        type: String,
        default: null,
        required: false
    },
    alt_banner_image: { 
        type: String,
        default: null,
        required: false
    },
    heading1: { 
        type: String,
        default: null,
        required: false
    },
    description1: { 
        type: String,
        default: null,
        required: false
    },
    heading2: { 
        type: String,
        default: null,
        required: false
    },
    description2: { 
        type: String,
        default: null,
        required: false
    },
    heading3: { 
        type: String,
        default: null,
        required: false
    },
    description3: { 
        type: String,
        default: null,
        required: false
    },
    heading4: { 
        type: String,
        default: null,
        required: false
    },
    description4: { 
        type: String,
        default: null,
        required: false
    },
    heading5: { 
        type: String,
        default: null,
        required: false
    },
    description5: { 
        type: String,
        default: null,
        required: false
    },
    heading6: { 
        type: String,
        default: null,
        required: false
    },
    description6: { 
        type: String,
        default: null,
        required: false
    },
    heading7: { 
        type: String,
        default: null,
        required: false
    },
    description7: { 
        type: String,
        default: null,
        required: false
    },
    image1: { 
        type: String,
        default: null,
        required: false
    },
    alt_image1: { 
        type: String,
        default: null,
        required: false
    },
    image2: { 
        type: String,
        default: null,
        required: false
    },
    alt_image2: { 
        type: String,
        default: null,
        required: false
    },
    date: {
        type: Date,
        default: null,
        required: false
    },
    faqs: [
      {
        question: { type: String, required: false },
        answer: { type: String, required: false },
      }
    ],
    status: {
        type: String,
        default: 0,
        required: false
    },
  },{timestamps:true}));

module.exports = AiBlog;
