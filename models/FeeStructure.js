const mongoose = require("mongoose");

const FeeStructure = mongoose.model(
  "FeeStructure",
  new mongoose.Schema({
    branch_id: {
        type: String,
        required: false
    },
    class_id: { 
        type: String,
        default: null,
        required: false
    },
    fee_type: { 
        type: String,
        default: null,
        required: false
    },
    payment_frequency: { 
        type: String,
        default: null,
        required: false
    },
    year: { 
        type: String,
        default: null,
        required: false
    },
    amount: {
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

module.exports = FeeStructure;
