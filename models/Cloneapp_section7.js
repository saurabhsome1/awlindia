const mongoose = require("mongoose");

const Cloneapp_section7 = mongoose.model(
  "Cloneapp_section7",
  new mongoose.Schema({
    url: { 
        type: String, 
        default: null 
    },
    question: { 
        type: String, 
        default: null
    },
    answer: { 
        type: String, 
        default: null
    },
  },{timestamps:true}));

module.exports = Cloneapp_section7;
