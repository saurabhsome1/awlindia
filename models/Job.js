const mongoose = require("mongoose");

const Job = mongoose.model(
  "Job",
  new mongoose.Schema({
    title: {
        type: String,
        required: false
    },
    slug: {
        type: String,
        required: false
    },
    department_id: {
        type: mongoose.Schema.ObjectId,
        required: false
    },
    location_id: {
        type: mongoose.Schema.ObjectId,
        required: false
    },
    experience_id: {
        type: mongoose.Schema.ObjectId,
        required: false
    },
    type: {
        type: String,
        default:null,
        required: false
    },
    date: {
        type: String,
        required: false
    },
    job_description: {
        type: String,
        default:null,
        required: false
    },
    qualifications: {
        type: String,
        default:null,
        required: false
    },
    skills: {
        type: String,
        default:null,
        required: false
    },
    additional_information: {
        type: String,
        default:null,
        required: false
    },
    status: {
        type: String,
        default: 0,
        required: false
    },

  },{timestamps:true}));

module.exports = Job;
