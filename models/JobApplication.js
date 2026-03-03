const mongoose = require("mongoose");

const JobApplication = mongoose.model(
  "JobApplication",
  new mongoose.Schema({
    vacancy: {
        type: String,
        default:null,
        required: false
    },
    first_name: {
        type: String,
        required: false
    },
    last_name: {
        type: String,
        required: false
    },
    email: {
        type: String,
        default: null,
        required: false
    },
    location: {
        type: String,
        default: null,
        required: false
    },
    phone: {
        type: String,
        default: null,
        required: false
    },
    monthly_current_salary: {
        type: String,
        default: null,
        required: false
    },
    notice_period_in_days: {
        type: String,
        default: null,
        required: false
    },
    experience_designation: {
        type: String,
        default: null,
        required: false
    },
    experience_company: {
        type: String,
        default: null,
        required: false
    },
    experience_location: {
        type: String,
        default: null,
        required: false
    },
    experience_from: {
        type: String,
        default: null,
        required: false
    },
    experience_to: {
        type: String,
        default: null,
        required: false
    },
    experience_currently_working: {
        type: String,
        default: null,
        required: false
    },
    total_work_exp_in_year: {
        type: String,
        default: null,
        required: false
    },
    current_ctc_in_lakh: {
        type: String,
        default: null,
        required: false
    },
    education_are_you: {
        type: String,
        default: null,
        required: false
    },
    education_institutions: {
        type: String,
        default: null,
        required: false
    },
    education_degree: {
        type: String,
        default: null,
        required: false
    },
    education_specialization: {
        type: String,
        default: null,
        required: false
    },
    education_location: {
        type: String,
        default: null,
        required: false
    },
    education_description: {
        type: String,
        default: null,
        required: false
    },
    education_from: {
        type: String,
        default: null,
        required: false
    },
    education_to: {
        type: String,
        default: null,
        required: false
    },
    education_persuing_course: {
        type: String,
        default: null,
        required: false
    },
    linkedin: {
        type: String,
        default: null,
        required: false
    },
    resume: {
        type: String,
        default: null,
        required: false
    },
    cover_note: {
        type: String,
        default: null,
        required: false
    },
    message: {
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

module.exports = JobApplication;
