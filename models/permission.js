const mongoose = require("mongoose");

const Permission = mongoose.model(
  "Permission",
  new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
        default: null,
        required: false
    },
    slug: {
      type: String,
      required: true
    },
    status: {
        type: String,
        default: 0,
        required: false
    },
  },{timestamps:true})
);

module.exports = Permission;
