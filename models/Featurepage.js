const mongoose = require("mongoose");

const Featurepage = mongoose.model(
  "Featurepage",
  new mongoose.Schema({
    title: { 
        type: String,
        required: false
    },
    slug: { 
        type: String,
        required: false
    },
    status: {
        type: String,
        default: 0,
        required: false
    },

  },{timestamps:true}));

module.exports = Featurepage;
