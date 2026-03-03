const mongoose = require("mongoose");

const CalendarCategory = mongoose.model(
  "CalendarCategory",
  new mongoose.Schema({
    name: {
        type: String,
        required: false
    },
    color: { 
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

module.exports = CalendarCategory;
