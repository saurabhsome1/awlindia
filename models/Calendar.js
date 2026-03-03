const mongoose = require("mongoose");

const Calendar = mongoose.model(
  "Calendar",
  new mongoose.Schema({
    title: {
        type: String,
        required: false
    },
    calendarcategory_id: { 
        type: String,
        default: null,
        required: false
    },
    start_date: { 
        type: Date,
        default: null,
        required: false
    },
    end_date: { 
        type: Date,
        default: null,
        required: false
    },
    status: {
        type: String,
        default: 0,
        required: false
    },

  },{timestamps:true}));

module.exports = Calendar;
