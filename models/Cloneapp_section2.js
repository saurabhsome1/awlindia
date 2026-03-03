const mongoose = require("mongoose");

const Cloneapp_section2 = mongoose.model(
  "Cloneapp_section2",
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
    box_icon1: { 
        type: String, 
        default: null 
    },
    box_title1: { 
        type: String, 
        default: null 
    },
    box_para1: { 
        type: String, 
        default: null 
    },
    box_icon2: { 
        type: String, 
        default: null 
    },
    box_title2: { 
        type: String, 
        default: null 
    },
    box_para2: { 
        type: String, 
        default: null 
    },
    box_icon3: { 
        type: String, 
        default: null 
    },
    box_title3: { 
        type: String, 
        default: null 
    },
    box_para3: { 
        type: String, 
        default: null 
    },
  },{timestamps:true}));

module.exports = Cloneapp_section2;
