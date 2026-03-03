const mongoose = require("mongoose");

const Newsletter = mongoose.model(
  "Newsletter",
  new mongoose.Schema({
    email: {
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

module.exports = Newsletter;
