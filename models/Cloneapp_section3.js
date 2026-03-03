const mongoose = require("mongoose");

const Cloneapp_section3 = mongoose.model(
  "Cloneapp_section3",
  new mongoose.Schema({
    url: { 
        type: String, 
        default: null 
    },
    image: { 
        type: String, 
        default: null
    },
  },{timestamps:true}));

module.exports = Cloneapp_section3;
