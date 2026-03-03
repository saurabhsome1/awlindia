const mongoose = require("mongoose");

const ApplyNow = mongoose.model(
  "ApplyNow",
  new mongoose.Schema({
    student_first_name: {
        type: String,
        required: false
    },
    student_last_name: { 
        type: String,
        default: null,
        required: false
    },
    gender: { 
        type: String,
        default: null,
        required: false
    },
    dob: { 
        type: String,
        default: null,
        required: false
    },
    school_year: { 
        type: String,
        default: null,
        required: false
    },
    preferred_branch: {
        type: String,
        default: null,
        required: false
    },
    applied_class: {
        type: String,
        default: null,
        required: false
    },
    student_previous_school: {
        type: String,
        default: null,
        required: false
    },
    parent_name: {
        type: String,
        default: null,
        required: false
    },
    phone: {
        type: String,
        default: null,
        required: false
    },
    email: {
        type: String,
        default: null,
        required: false
    },
    father_occupation: {
        type: String,
        default: null,
        required: false
    },
    mother_phone: {
        type: String,
        default: null,
        required: false
    },
    address: {
        type: String,
        default: null,
        required: false
    },
    city: {
        type: String,
        default: null,
        required: false
    },
    state: {
        type: String,
        default: null,
        required: false
    },
    pincode: {
        type: String,
        default: null,
        required: false
    },
    country: {
        type: String,
        default: null,
        required: false
    },
    source_url: {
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

module.exports = ApplyNow;
