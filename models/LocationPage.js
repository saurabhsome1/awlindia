const mongoose = require("mongoose");

const LocationPage = mongoose.model(
  "LocationPage",
  new mongoose.Schema({
    location_page_slug: {
        type: String,
        required: false
    },
    page_city: {
        type: String,
        default: null,
        required: false
    },
    page_title: {
        type: String,
        default: null,
        required: false
    },
    header_menu_image: {
        type: String,
        default: null,
        required: false
    },
    hero_banner: {
        type: String,
        default: null,
        required: false
    },
    section1_title: {
        type: String,
        default: null,
        required: false
    },
    section1_description: {
        type: String,
        default: null,
        required: false
    },
    stat1: {
        type: String,
        default: null,
        required: false
    },
    stat_description1: {
        type: String,
        default: null,
        required: false
    },
    stat2: {
        type: String,
        default: null,
        required: false
    },
    stat_description2: {
        type: String,
        default: null,
        required: false
    },
    stat3: {
        type: String,
        default: null,
        required: false
    },
    stat_description3: {
        type: String,
        default: null,
        required: false
    },
    stat4: {
        type: String,
        default: null,
        required: false
    },
    stat_description4: {
        type: String,
        default: null,
        required: false
    },
    // slider_logo1: {
    //     type: String,
    //     default: null,
    //     required: false
    // },
    slider_image1: {
        type: String,
        default: null,
        required: false
    },
    // slider_logo2: {
    //     type: String,
    //     default: null,
    //     required: false
    // },
    slider_image2: {
        type: String,
        default: null,
        required: false
    },
    // slider_logo3: {
    //     type: String,
    //     default: null,
    //     required: false
    // },
    slider_image3: {
        type: String,
        default: null,
        required: false
    },
    // slider_logo4: {
    //     type: String,
    //     default: null,
    //     required: false
    // },
    slider_image4: {
        type: String,
        default: null,
        required: false
    },
    map_url: {
        type: String,
        default: null,
        required: false
    },
    testimonial_title1: {
        type: String,
        default: null,
        required: false
    },
    testimonial_description1: {
        type: String,
        default: null,
        required: false
    },
    testimonial_image1: {
        type: String,
        default: null,
        required: false
    },
    testimonial_author1: {
        type: String,
        default: null,
        required: false
    },
    testimonial_author_description1: {
        type: String,
        default: null,
        required: false
    },
    testimonial_title2: {
        type: String,
        default: null,
        required: false
    },
    testimonial_description2: {
        type: String,
        default: null,
        required: false
    },
    testimonial_image2: {
        type: String,
        default: null,
        required: false
    },
    testimonial_author2: {
        type: String,
        default: null,
        required: false
    },
    testimonial_author_description2: {
        type: String,
        default: null,
        required: false
    },
    testimonial_title3: {
        type: String,
        default: null,
        required: false
    },
    testimonial_description3: {
        type: String,
        default: null,
        required: false
    },
    testimonial_image3: {
        type: String,
        default: null,
        required: false
    },
    testimonial_author3: {
        type: String,
        default: null,
        required: false
    },
    testimonial_author_description3: {
        type: String,
        default: null,
        required: false
    },
    testimonial_title4: {
        type: String,
        default: null,
        required: false
    },
    testimonial_description4: {
        type: String,
        default: null,
        required: false
    },
    testimonial_image4: {
        type: String,
        default: null,
        required: false
    },
    testimonial_author4: {
        type: String,
        default: null,
        required: false
    },
    testimonial_author_description4: {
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

module.exports = LocationPage;
