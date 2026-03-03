const db = require('../../../models');

const {
    validationResult
} = require('express-validator');
const slugify = require('slugify');
const fs = require("fs");
const formidable = require("formidable");
const path = require('path');
const {
    exit
} = require('process');
const multer = require('multer');
const geolib = require('geolib');
const moment = require('moment-timezone'); // For handling time zones

const crypto = require('crypto');
const nodemailer = require('nodemailer');


const {
    PDFDocument,
    StandardFonts,
    rgb
} = require('pdf-lib');

const upload = multer();



exports.seoUsEnUrlWise = async (req, resp, next) => {
    try {

        if (req.params.url) {
            var fullURL = 'https://www.awlindia.com/us-en/' + req.params.url;
        } else {
            var fullURL = 'https://www.awlindia.com/us-en/';
        }

        resp.status(200).json({
            seo: await db.seo.findOne({
                url: fullURL
            }).exec(),
            message: 'Seo fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}

exports.seoUsEnUrlForBlogs = async (req, resp, next) => {
    try {
        var fullURL = 'https://www.awlindia.com/us-en/blog/' + req.params.url;

        resp.status(200).json({
            seo: await db.seo.findOne({
                url: fullURL
            }).exec(),
            message: 'Seo fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.seoUsEnUrlForCaseStudy = async (req, resp, next) => {
    try 
    {
        var fullURL = 'https://www.awlindia.com/us-en/case-study/'+req.params.url;

        resp.status(200).json({
            seo: await db.seo.findOne({ url: fullURL }).exec(),
            message: 'Seo fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.seoUsEnUrlForCareer = async (req, resp, next) => {
    try 
    {
        var fullURL = 'https://www.awlindia.com/us-en/career/'+req.params.url;

        resp.status(200).json({
            seo: await db.seo.findOne({ url: fullURL }).exec(),
            message: 'Seo fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}