const mongoose = require("mongoose");

const Casestudy = mongoose.model(
  "Casestudy",
  new mongoose.Schema({
    title: {
        type: String,
        required: false
    },
    slug: {
        type: String,
        required: false
    },
    casestudycategory_id: {
        type: mongoose.Schema.ObjectId,
        required: false
    },
    state: {
        type: String,
        default: null,
        required: false
    },
    thumbnail_image: {
        type: String,
        default: null,
        required: false
    },
    alt_thumbnail: {
        type: String,
        default: null,
        required: false
    },
    banner_image: {
        type: String,
        default: null,
        required: false
    },
    alt_banner_image: {
        type: String,
        default: null,
        required: false
    },
    casestudy_logo: {
        type: String,
        default: null,
        required: false
    },
    alt_casestudy_logo: {
        type: String,
        default: null,
        required: false
    },
    short_description: {
        type: String,
        default: null,
        required: false
    },
    featured: {
        type: String,
        default: 0,
        required: false
    },
    introduction: {
        type: String,
        default: null,
        required: false
    },
    key_challenges: {
        type: String,
        default: null,
        required: false
    },
    key_challenges_banner_image: {
        type: String,
        default: null,
        required: false
    },
    alt_key_challenges_banner_image: {
        type: String,
        default: null,
        required: false
    },
    the_solution: {
        type: String,
        default: null,
        required: false
    },
    key_implementations: {
        type: String,
        default: null,
        required: false
    },
    key_implementations_image: {
        type: String,
        default: null,
        required: false
    },
    alt_key_implementations_image: {
        type: String,
        default: null,
        required: false
    },
    results: {
        type: String,
        default: null,
        required: false
    },
    results_image: {
        type: String,
        default: null,
        required: false
    },
    alt_results_image: {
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

module.exports = Casestudy;