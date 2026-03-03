const mongoose = require("mongoose");

const Videotestimonial = mongoose.model(
  "Videotestimonial",
  new mongoose.Schema({
    url: {
        type: String,
        required: false
    },
    thumbnail: {
      type: String,
      required: false
    },
    status: {
        type: String,
        default: 0,
        required: false
    },

  },{timestamps:true}));

module.exports = Videotestimonial;
