const mongoose = require("mongoose");

const CasestudyCategory = mongoose.model(
  "CasestudyCategory",
  new mongoose.Schema({
    name: {
        type: String,
        required: false
    },
    status: {
        type: String,
        default: 0,
        required: false
    },

  },{timestamps:true}));

module.exports = CasestudyCategory;
