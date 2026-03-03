const mongoose = require("mongoose");

const UserHasRole = mongoose.model(
  "UserHasRole",
  new mongoose.Schema({
    UserId: mongoose.Schema.ObjectId,
    RoleId:mongoose.Schema.ObjectId,
  })
);

module.exports = UserHasRole;
