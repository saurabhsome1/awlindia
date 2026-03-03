const mongoose = require("mongoose");

const Seo = mongoose.model(
  "Seo",
  new mongoose.Schema({
    url: {
        type: String,
        required: false
    },
    title: { 
        type: String,
        required: false
    },
    description: { 
        type: String,
        required: false
    },
    keywords: { 
        type: String,
        required: false
    },
    canonical_tag: { 
        type: String,
        required: false
    },
    faq_schema: { 
        type: String,
        required: false
    },
    article_schema: { 
        type: String,
        required: false
    },
    review_schema: { 
        type: String,
        required: false
    },
    organisation_schema: { 
        type: String,
        required: false
    },
    og_locale: { 
        type: String,
        required: false
    },
    og_type: { 
        type: String,
        required: false
    },
    og_title: { 
        type: String,
        required: false
    },
    og_description: { 
        type: String,
        required: false
    },
    og_url: { 
        type: String,
        required: false
    },
    og_site_name: { 
        type: String,
        required: false
    },
    og_image: { 
        type: String,
        required: false
    },
    twitter_card: { 
        type: String,
        required: false
    },
    twitter_title: { 
        type: String,
        required: false
    },
    twitter_description: { 
        type: String,
        required: false
    },
    twitter_image: { 
        type: String,
        required: false
    },
    twitter_site: { 
        type: String,
        required: false
    },
    twitter_creator: { 
        type: String,
        required: false
    },
    status: {
        type: String,
        default: 0,
        required: false
    },

  },{timestamps:true}));

module.exports = Seo;
