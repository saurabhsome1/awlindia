const mongoose = require("mongoose");

const Feature = mongoose.model(
  "Feature",
  new mongoose.Schema({
    featurepage_id: { 
        type: String,
        required: false
    },
    heading_name: { 
        type: String,
        required: false
    },
    feature_point: { 
        type: String,
        required: false
    },
    basic: { 
        type: String,
        default: null,
        required: false
    },
    advanced: { 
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

module.exports = Feature;
