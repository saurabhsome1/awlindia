const mongoose = require("mongoose");

const Branch = mongoose.model(
  "Branch",
  new mongoose.Schema({
    name: {
        type: String,
        required: false
    },
    address: { 
        type: String,
        default: null,
        required: false
    },
    city: { 
        type: String,
        default: null,
        required: false
    },
    state: { 
        type: String,
        default: null,
        required: false
    },
    contact: {
        type: String,
        default: null,
        required: false
    },
    email: { 
        type: String,
        default: null,
        required: false
    },
    thumbnail: { 
        type: String,
        default: null,
        required: false
    },
    facebook_url: { 
        type: String,
        default: null,
        required: false
    },
    instagram_url: { 
        type: String,
        default: null,
        required: false
    },
    x_url: { 
        type: String,
        default: null,
        required: false
    },
    youtube_url: { 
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

module.exports = Branch;
