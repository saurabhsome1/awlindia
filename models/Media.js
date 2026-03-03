const mongoose = require("mongoose");

const Media = mongoose.model(
  "Media",
  new mongoose.Schema({
    title: {
        type: String,
        required: false
    },
    slug: { 
        type: String,
        required: false
    },
    thumbnail_image: { 
        type: String,
        default: null,
        required: false
    },
    section_image: { 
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
    status: {
        type: String,
        default: 0,
        required: false
    },

  },{timestamps:true}));

module.exports = Media;