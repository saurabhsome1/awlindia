const mongoose = require("mongoose");

const Cloneapp_section6 = mongoose.model(
  "Cloneapp_section6",
  new mongoose.Schema({
    url: { 
        type: String, 
        default: null 
    },
    title: { 
        type: String, 
        default: null
    },
    para: { 
        type: String, 
        default: null
    },
    pointers: { 
        type: String, 
        default: null
    },
    image: { 
        type: String, 
        default: null 
    },
  },{timestamps:true}));

module.exports = Cloneapp_section6;
