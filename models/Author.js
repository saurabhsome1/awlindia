const mongoose = require("mongoose");

const Author = mongoose.model(
  "Author",
  new mongoose.Schema({
    name: {
        type: String,
        required: false
    },
    image: {
      type: String,
      default: null,
      required: false
    },
    designation: { 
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

module.exports = Author;
