const mongoose = require("mongoose");

const Cloneapp_section4 = mongoose.model(
  "Cloneapp_section4",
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
    box_icon4: { 
        type: String, 
        default: null 
    },
    box_title4: { 
        type: String, 
        default: null 
    },
    box_para4: { 
        type: String, 
        default: null 
    },
    box_icon5: { 
        type: String, 
        default: null 
    },
    box_title5: { 
        type: String, 
        default: null 
    },
    box_para5: { 
        type: String, 
        default: null 
    },
    box_icon6: { 
        type: String, 
        default: null 
    },
    box_title6: { 
        type: String, 
        default: null 
    },
    box_para6: { 
        type: String, 
        default: null 
    },
    box_icon7: { 
        type: String, 
        default: null 
    },
    box_title7: { 
        type: String, 
        default: null 
    },
    box_para7: { 
        type: String, 
        default: null 
    },
    box_icon8: { 
        type: String, 
        default: null 
    },
    box_title8: { 
        type: String, 
        default: null 
    },
    box_para8: { 
        type: String, 
        default: null 
    },
  },{timestamps:true}));

module.exports = Cloneapp_section4;
