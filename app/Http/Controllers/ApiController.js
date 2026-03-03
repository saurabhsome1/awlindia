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




// FOR TOGOPOOL NODEJS PROJECT'S APIs

//BLOG AUTHORS
exports.authorView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            authors: await db.author.find().exec(),
            message: 'Authors list fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


// exports.authorStore = async (req, resp, next) => {
//     try {
//         if (req.body.name) {
//             await new db.author(req.body).save()
//                 .then((result) => {
//                     resp.status(200).json({
//                         message: 'Author created successfully.',
//                         error: false
//                     });
//                 })
//                 .catch((err) => {
//                     resp.status(500).json({
//                         message: 'Something went wrong!',
//                         error: true,
//                         errorDetails: err
//                     });
//                 });
//         } else {
//             resp.status(200).json({
//                 message: 'Author name not found.',
//                 error: true,
//             });
//         }
//     } catch (err) {
//         resp.status(500).send('Internal Server Error');
//     }
// }



exports.authorStore = async (req, resp, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occured!",
                error: true
            });
        }

        const publicPath = path.join(
            __dirname,
            "../../../public/author/"
        );

        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        var image = "";

        var form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {

            const existingRecord = await db.author.findOne({
                name: fields.name.trim()
            });
            if (existingRecord) {
                return resp.status(200).json({
                    message: 'Author already exists',
                    error: true
                });
            }


            min = Math.ceil(111111);
            max = Math.floor(9999999999);
            var new_number1 = Math.floor(Math.random() * (max - min)) + min;


            if (files.image) {
                var oldpathImage = files.image.filepath;
                var newpathImage = publicPath + files.image.originalFilename;
                image = files.image.originalFilename;

                const imageExtension = path.extname(files.image.originalFilename).toLowerCase();

                newfile = new_number1 + imageExtension;

                newpathImage = publicPath + newfile;

                check = fs.existsSync(newpathImage);

                fs.rename(oldpathImage, newpathImage, function (err) {
                    if (err) throw err;
                });

                fields.image = '/author/' + newfile;
            }


            await new db.author(fields).save()
                .then(async (result) => {
                    resp.status(200).json({
                        message: 'Author created successfully',
                        error: false,
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong while saving author!',
                        error: true,
                        errorDetails: err
                    });
                });
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.authorEdit = async (req, resp, next) => {
    try {
        if (req.params.author_id) {
            resp.status(200).json({
                author: await db.author.findOne({
                    _id: req.params.author_id
                }).exec(),
                message: 'Author fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Author ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.authorDelete = async (req, resp, next) => {
    try {
        var result = await db.author.deleteOne({
            _id: req.body.author_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'Author deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Author not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



// exports.authorUpdate = async (req, resp, next) => {
//     try {
//         if (req.body.author_id) {
//             await db.author.findOneAndUpdate({
//                     '_id': req.body.author_id
//                 }, {
//                     $set: {
//                         'name': req.body.name,
//                         'status': req.body.status,
//                     }
//                 })
//                 .then((result) => {
//                     resp.status(200).json({
//                         message: 'Author updated successfully',
//                         error: false
//                     });

//                 });
//         } else {
//             resp.status(200).json({
//                 message: 'Author ID not found',
//                 error: true
//             });
//         }
//     } catch (err) {
//         resp.status(500).send('Internal Server Error');
//     }
// }




exports.authorUpdate = async (req, resp, next) => {
   try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occurred!",
                error: true
            });
        }

        const publicPath = path.join(__dirname, "../../../public/author/");
        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        const form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {
            if (err) {
                return resp.status(500).json({
                    message: 'Error parsing the files',
                    error: true,
                    errorDetails: err
                });
            }

            const min = Math.ceil(111111);
            const max = Math.floor(9999999999);
            const new_number1 = Math.floor(Math.random() * (max - min)) + min;


            if (files.image && files.image.originalFilename) {
                const oldpathImage = files.image.filepath;
                const imageExtension = path.extname(files.image.originalFilename).toLowerCase();
                const newfile = new_number1 + imageExtension;
                const newpathImage = publicPath + newfile;

                fs.rename(oldpathImage, newpathImage, function (err) {
                    if (err) throw err;
                });

                fields.image = '/author/' + newfile;
            } else {
                delete fields.image;
            }


            await db.author.findByIdAndUpdate(req.params.author_id, fields)
                .then((result) => {
                    resp.status(200).json({
                        message: 'Author updated successfully',
                        error: false,
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong while updating author!',
                        error: true,
                        errorDetails: err
                    });
                });
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}





//BLOG CATEGORIES
exports.blogCategoryView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            blog_categories: await db.blog_category.find().exec(),
            message: 'Blog category list fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.blogCategoryStore = async (req, resp, next) => {
    try {
        if (req.body.name) {
            const existingRecord = await db.blog_category.findOne({
                name: req.body.name.trim()
            });
            if (existingRecord) {
                return resp.status(200).json({
                    message: 'Blog category name already exists',
                    error: true
                });
            }

            await new db.blog_category(req.body).save()
                .then((result) => {
                    resp.json({
                        message: 'Blog category created successfully.',
                        error: false
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong!',
                        error: true,
                        errorDetails: err
                    });
                });
        } else {
            resp.status(200).json({
                message: 'Blog category name not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.blogCategoryEdit = async (req, resp, next) => {
    try {
        if (req.params.blogcategory_id) {
            resp.status(200).json({
                blogcategory: await db.blog_category.findOne({
                    _id: req.params.blogcategory_id
                }).exec(),
                message: 'Blog category fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Blog Category ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.blogCategoryDelete = async (req, resp, next) => {
    try {
        var result = await db.blog_category.deleteOne({
            _id: req.body.blogcategory_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'Blog category deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Blog category not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.blogCategoryUpdate = async (req, resp, next) => {
    try {
        if (req.body.blogcategory_id) {
            await db.blog_category.findOneAndUpdate({
                    '_id': req.body.blogcategory_id
                }, {
                    $set: {
                        'name': req.body.name,
                        'status': req.body.status
                    }
                })
                .then((result) => {
                    resp.status(200).json({
                        message: 'Blog category updated successfully',
                        error: false
                    });

                });
        } else {
            resp.status(200).json({
                message: 'Blog category ID not found',
                error: true
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}




//BLOG TAGS 
exports.tagView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            tags: await db.tag.find().exec(),
            message: 'Blog tag list fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.tagStore = async (req, resp, next) => {
    try {
        if (req.body.name) {
            await new db.tag(req.body).save()
                .then((result) => {
                    resp.json({
                        message: 'Tag created successfully.',
                        error: false
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong!',
                        error: true,
                        errorDetails: err
                    });
                });
        } else {
            resp.status(200).json({
                message: 'Tag name not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.tagEdit = async (req, resp, next) => {
    try {
        if (req.params.tag_id) {
            resp.status(200).json({
                tag: await db.tag.findOne({
                    _id: req.params.tag_id
                }).exec(),
                message: 'Tag fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Tag ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.tagDelete = async (req, resp, next) => {
    try {
        var result = await db.tag.deleteOne({
            _id: req.body.tag_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'Tag deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Tag not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.tagUpdate = async (req, resp, next) => {
    try {
        if (req.body.tag_id) {
            await db.tag.findOneAndUpdate({
                    '_id': req.body.tag_id
                }, {
                    $set: {
                        'name': req.body.name,
                        'status': req.body.status
                    }
                })
                .then((result) => {
                    resp.status(200).json({
                        message: 'Tag updated successfully',
                        error: false
                    });

                });
        } else {
            resp.status(200).json({
                message: 'Tag ID not found',
                error: true
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



//BLOGS
exports.blogsApi = async (req, resp, next) => {
    try {            
        var blogsData = [];

        // Fetch all blogs
        var blogs = await db.blog.find().exec();

        if (blogs.length > 0) {
            for (var i = 0; i < blogs.length; i++) {
                var blog_category = await db.blog_category.findOne({
                    _id: blogs[i].category_id
                }).exec();
                var author = await db.author.findOne({
                    _id: blogs[i].author_id
                }).exec();

                if (blog_category) {
                    blogsData.push({
                        _id: blogs[i]._id,
                        // category_id: blogs[i].category_id,
                        category_name: blog_category.name,
                        // author_id: blogs[i].author_id,
                        author_name: author.name,
                        name: blogs[i].name,
                        slug: blogs[i].slug,
                        description1: blogs[i].description1 ? blogs[i].description1.substring(0, 75) + '...' : '',
                        // tag1: blogs[i].tag1,
                        // tag2: blogs[i].tag2,
                        // tag3: blogs[i].tag3,
                        image: blogs[i].image,
                        // section_image: blogs[i].section_image,
                        date: blogs[i].date,
                        status: blogs[i].status,
                        createdAt: blogs[i].createdAt,
                        // updatedAt: blogs[i].updatedAt,
                    });
                }
            }

            // Sort blogsData by createdAt in descending order
            blogsData.sort((a, b) => new Date(b.date) - new Date(a.date));

            resp.status(200).json({
                message: 'blogs listing page.',
                error: false,
                blogs: blogsData
            });
        } else {
            resp.status(200).json({
                message: 'No record found!',
                error: true
            });
        }
    } catch (err) {
        console.error('Error in blogsApi:', err);  // Add this line
        resp.status(500).send('Internal Server Error');
    }
}




exports.blogsStoreApi = async (req, resp, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occured!",
                error: true
            });
        }

        const publicPath = path.join(
            __dirname,
            "../../../public/blog/"
        );

        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        var image = "";
        var section_image = "";
        var form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {

            const existingRecord = await db.blog.findOne({
                slug: fields.slug.trim()
            });
            if (existingRecord) {
                return resp.status(200).json({
                    message: 'Blog url already exists',
                    error: true
                });
            }


            min = Math.ceil(111111);
            max = Math.floor(9999999999);
            var new_number1 = Math.floor(Math.random() * (max - min)) + min;
            var new_number2 = Math.floor(Math.random() * (max - min)) + min;
            // var new_number3 = Math.floor(Math.random() * (max - min)) + min;
            // var new_number4 = Math.floor(Math.random() * (max - min)) + min;


            if (files.image && files.section_image) {
                var oldpathImage = files.image.filepath;
                var newpathImage = publicPath + files.image.originalFilename;
                image = files.image.originalFilename;

                var oldpathSectionImage = files.section_image.filepath;
                var newpathSectionImage = publicPath + files.section_image.originalFilename;
                section_image = files.section_image.originalFilename;



                const imageExtension = path.extname(files.image.originalFilename).toLowerCase();
                const imageSectionExtension = path.extname(files.section_image.originalFilename).toLowerCase();


                newfile = new_number1 + imageExtension;
                newfileSection = new_number2 + imageSectionExtension;


                newpathImage = publicPath + newfile;
                newpathSectionImage = publicPath + newfileSection;

                // console.log('newpathImage: ' + newpathImage);

                check = fs.existsSync(newpathImage);
                check = fs.existsSync(newpathSectionImage);



                fs.rename(oldpathImage, newpathImage, function (err) {
                    if (err) throw err;
                });

                fs.rename(oldpathSectionImage, newpathSectionImage, function (err) {
                    if (err) throw err;
                });
            }

            if (fields.tag1 != undefined) {
                fields.tag1 = fields.tag1
            }
            if (fields.tag2 != undefined) {
                fields.tag2 = fields.tag2
            }
            if (fields.tag3 != undefined) {
                fields.tag3 = fields.tag3
            }
            if (fields.tag4 != undefined) {
                fields.tag4 = fields.tag4
            }
            if (fields.tag5 != undefined) {
                fields.tag5 = fields.tag5
            }

            // fields.slug = slugify(fields.slug.toLowerCase());
            fields.slug = slugify(fields.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'));

            if (files.image && files.section_image) {
                fields.image = '/blog/' + newfile;
                fields.section_image = '/blog/' + newfileSection;
            }

            // fields.name = fields.name;
            // fields.description = fields.description;
            // fields.author_id = fields.author_id;
            // fields.category_id = fields.category_id;


            await new db.blog(fields).save()
                .then(async (result) => {
                    resp.status(200).json({
                        message: 'Blog created successfully',
                        error: false,
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong while saving blog!',
                        error: true,
                        errorDetails: err
                    });
                });
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.blogsEditApi = async (req, resp, next) => {
    try {
        if (req.params.blog_id) {
            resp.status(200).json({
                blog: await db.blog.findOne({
                    _id: req.params.blog_id
                }).exec(),
                tags: await db.tag.find().exec(),
                authors: await db.author.find().exec(),
                categories: await db.blog_category.find().exec(),
                message: 'Blog fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Blog ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.blogDetailApi = async (req, resp, next) => {
    try {
        if (req.params.slug) {

            var blog = await db.blog.findOne({
                slug: req.params.slug
            }).exec();

            if (blog) {
                var blog_category = await db.blog_category.findOne({
                    _id: blog.category_id
                }).exec();

                var author = await db.author.findOne({
                    _id: blog.author_id
                }).exec();


                if (blog_category && author) {

                    var blogData = {
                        _id: blog._id,
                        category_id: blog.category_id,
                        category_name: blog_category.name,
                        author_id: blog.author_id,
                        author_name: author.name,
                        author_image: author.image,
                        designation: author.designation,
                        name: blog.name,
                        slug: blog.slug,
                        description1: blog.description1,
                        tag1: blog.tag1,
                        tag2: blog.tag2,
                        tag3: blog.tag3,
                        // image: blog.image,
                        section_image: blog.section_image,
                        quote: blog.quote,
                        description2: blog.description2,
                        status: blog.status,
                        date: blog.date,
                        createdAt: blog.createdAt,
                        updatedAt: blog.updatedAt,
                        message: 'Blog fetched successfully.',
                        error: false,
                    };
                }

                resp.status(200).json({
                    blog: blogData
                });
            } else {
                resp.status(200).json({
                    message: 'No record found!',
                    error: true
                });
            }
        } else {
            resp.status(200).json({
                message: 'Blog ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.blogsUpdateApi = async (req, resp, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occurred!",
                error: true
            });
        }

        const publicPath = path.join(__dirname, "../../../public/blog/");
        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        const form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {
            if (err) {
                return resp.status(500).json({
                    message: 'Error parsing the files',
                    error: true,
                    errorDetails: err
                });
            }

            const min = Math.ceil(111111);
            const max = Math.floor(9999999999);
            const new_number1 = Math.floor(Math.random() * (max - min)) + min;
            const new_number2 = Math.floor(Math.random() * (max - min)) + min;

            if (files.section_image && files.section_image.originalFilename) {
                const oldpathSectionImage = files.section_image.filepath;
                const imageSectionExtension = path.extname(files.section_image.originalFilename).toLowerCase();
                const newfileSection = new_number2 + imageSectionExtension;
                const newpathSectionImage = publicPath + newfileSection;

                fs.rename(oldpathSectionImage, newpathSectionImage, function (err) {
                    if (err) throw err;
                });

                fields.section_image = '/blog/' + newfileSection;
            } else {
                delete fields.section_image;
            }

            if (files.image && files.image.originalFilename) {
                const oldpathImage = files.image.filepath;
                const imageExtension = path.extname(files.image.originalFilename).toLowerCase();
                const newfile = new_number1 + imageExtension;
                const newpathImage = publicPath + newfile;

                fs.rename(oldpathImage, newpathImage, function (err) {
                    if (err) throw err;
                });

                fields.image = '/blog/' + newfile;
            } else {
                delete fields.image;
            }

            // fields.slug = slugify(fields.slug.toLowerCase());
            fields.slug = slugify(fields.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'));


            await db.blog.findByIdAndUpdate(req.params.id, fields)
                .then((result) => {
                    resp.status(200).json({
                        message: 'Blog updated successfully',
                        error: false,
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong while updating blog!',
                        error: true,
                        errorDetails: err
                    });
                });
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.blogsDeleteApi = async (req, resp, next) => {
    try {
        var result = await db.blog.deleteOne({
            _id: req.body.blog_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'Blog deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Blog not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}

exports.blogsStatusChangeApi = async (req, resp, next) => {
    await db.blog.findByIdAndUpdate(req.params.id, {
            status: req.params.status
        })
        .then(async (result) => {
            errorMessage: null,
            req.flash('success', `New Blog status updated successfully!`);
            resp.status(200).json('status updated successfully...');
        })
        .catch((err) => {
            throw new Error(err);
            const error = new Error(err);
            error.httpStatusCode = 500;
            return next(error);
        });
}




//AI BLOGS API START
exports.aiBlogsApi = async (req, resp, next) => {
    try {            
        var aiblogsData = [];

        // Fetch all aiblogs
        var aiblogs = await db.aiblog.find().exec();

        if (aiblogs.length > 0) {
            for (var i = 0; i < aiblogs.length; i++) {
                var blog_category = await db.blog_category.findOne({
                    _id: aiblogs[i].category_id
                }).exec();
                var author = await db.author.findOne({
                    _id: aiblogs[i].author_id
                }).exec();

                if (blog_category) {
                    aiblogsData.push({
                        _id: aiblogs[i]._id,
                        // category_id: aiblogs[i].category_id,
                        category_name: blog_category.name,
                        // author_id: aiblogs[i].author_id,
                        // author_name: author.name,
                        name: aiblogs[i].name,
                        slug: aiblogs[i].slug,
                        thumbnail: aiblogs[i].thumbnail,
                        alt_thumbnail: aiblogs[i].alt_thumbnail,
                        // banner_image: aiblogs[i].banner_image,
                        // alt_banner_image: aiblogs[i].alt_banner_image,
                        // heading1: aiblogs[i].heading1 ? aiblogs[i].heading1 : null,
                        // description1: aiblogs[i].description1 ? aiblogs[i].description1 : null,
                        // heading2: aiblogs[i].heading2 ? aiblogs[i].heading2 : null,
                        // description2: aiblogs[i].description2 ? aiblogs[i].description2 : null,
                        // heading3: aiblogs[i].heading3 ? aiblogs[i].heading3 : null,
                        // description3: aiblogs[i].description3 ? aiblogs[i].description3 : null,
                        // heading4: aiblogs[i].heading4 ? aiblogs[i].heading4 : null,
                        // description4: aiblogs[i].description4 ? aiblogs[i].description4 : null,
                        // heading5: aiblogs[i].heading5 ? aiblogs[i].heading5 : null,
                        // description5: aiblogs[i].description5 ? aiblogs[i].description5 : null,
                        // heading6: aiblogs[i].heading6 ? aiblogs[i].heading6 : null,
                        // description6: aiblogs[i].description6 ? aiblogs[i].description6 : null,
                        // heading7: aiblogs[i].heading7 ? aiblogs[i].heading7 : null,
                        // description7: aiblogs[i].description7 ? aiblogs[i].description7 : null,
                        // image1: aiblogs[i].image1,
                        // alt_image1: aiblogs[i].alt_image1,
                        // image2: aiblogs[i].image2,
                        // alt_image2: aiblogs[i].alt_image2,
                        date: aiblogs[i].date,
                        status: aiblogs[i].status,
                        createdAt: aiblogs[i].createdAt,
                        // updatedAt: aiblogs[i].updatedAt,
                    });
                }
            }

            // Sort aiblogsData by createdAt in descending order
            aiblogsData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            resp.status(200).json({
                message: 'AI blogs listing page.',
                error: false,
                aiblogs: aiblogsData
            });
        } else {
            resp.status(200).json({
                message: 'No record found!',
                error: true
            });
        }
    } catch (err) {
        console.error('Error in ai blogs Api:', err);  // Add this line
        resp.status(500).send('Internal Server Error');
    }
}




exports.aiBlogsStoreApi = async (req, resp, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occured!",
                error: true
            });
        }

        const publicPath = path.join(
            __dirname,
            "../../../public/aiblog/"
        );

        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        var thumbnail = "";
        var banner_image = "";
        var image1 = "";
        var image2 = "";

        var form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {

            const existingRecord = await db.aiblog.findOne({
                slug: fields.slug.trim()
            });
            if (existingRecord) {
                return resp.status(200).json({
                    message: 'AI Blog url already exists',
                    error: true
                });
            }


            min = Math.ceil(111111);
            max = Math.floor(9999999999);
            var new_number1 = Math.floor(Math.random() * (max - min)) + min;
            var new_number2 = Math.floor(Math.random() * (max - min)) + min;
            var new_number3 = Math.floor(Math.random() * (max - min)) + min;
            var new_number4 = Math.floor(Math.random() * (max - min)) + min;


            if(files.thumbnail)
            {
                var oldpath_thumbnail = files.thumbnail.filepath;
                var newpath_thumbnail = publicPath + files.thumbnail.originalFilename;
                thumbnail = files.thumbnail.originalFilename;

                const extension_thumbnail = path.extname(files.thumbnail.originalFilename).toLowerCase();

                newfile_thumbnail = new_number1 + extension_thumbnail;

                newpath_thumbnail = publicPath + newfile_thumbnail;

                check = fs.existsSync(newpath_thumbnail);

                fs.rename(oldpath_thumbnail, newpath_thumbnail, function (err) {
                    if (err) throw err;
                });

                fields.thumbnail = '/aiblog/' + newfile_thumbnail;
            }


            if(files.banner_image)
            {
                var oldpath_banner_image = files.banner_image.filepath;
                var newpath_banner_image = publicPath + files.banner_image.originalFilename;
                banner_image = files.banner_image.originalFilename;

                const extension_banner_image = path.extname(files.banner_image.originalFilename).toLowerCase();

                newfile_banner_image = new_number2 + extension_banner_image;

                newpath_banner_image = publicPath + newfile_banner_image;

                check = fs.existsSync(newpath_banner_image);

                fs.rename(oldpath_banner_image, newpath_banner_image, function (err) {
                    if (err) throw err;
                });

                fields.banner_image = '/aiblog/' + newfile_banner_image;
            }

            if(files.image1)
            {
                var oldpath_image1 = files.image1.filepath;
                var newpath_image1 = publicPath + files.image1.originalFilename;
                image1 = files.image1.originalFilename;

                const extension_image1 = path.extname(files.image1.originalFilename).toLowerCase();

                newfile_image1 = new_number3 + extension_image1;

                newpath_image1 = publicPath + newfile_image1;

                check = fs.existsSync(newpath_image1);

                fs.rename(oldpath_image1, newpath_image1, function (err) {
                    if (err) throw err;
                });

                fields.image1 = '/aiblog/' + newfile_image1;
            }

            if(files.image2)
            {
                var oldpath_image2 = files.image2.filepath;
                var newpath_image2 = publicPath + files.image2.originalFilename;
                image2 = files.image2.originalFilename;

                const extension_image2 = path.extname(files.image2.originalFilename).toLowerCase();

                newfile_image2 = new_number4 + extension_image2;

                newpath_image2 = publicPath + newfile_image2;

                check = fs.existsSync(newpath_image2);

                fs.rename(oldpath_image2, newpath_image2, function (err) {
                    if (err) throw err;
                });

                fields.image2 = '/aiblog/' + newfile_image2;
            }

            fields.slug = slugify(fields.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'));


            console.log('faqs: '+fields.faqs);
            
            if (fields.faqs) {
                try {
                    // If FAQs come as JSON string (depends on frontend)
                    if (typeof fields.faqs === "string") {
                        fields.faqs = JSON.parse(fields.faqs);
                    }
                } catch (e) {
                    console.log("Invalid FAQ format", e);
                    fields.faqs = [];
                }
            }
            
            await new db.aiblog(fields).save()
                .then(async (result) => {
                    resp.status(200).json({
                        message: 'AI Blog created successfully',
                        error: false,
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong while saving ai blog!',
                        error: true,
                        errorDetails: err
                    });
                });
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.aiBlogsEditApi = async (req, resp, next) => {
    try {
        if (req.params.aiblog_id) {
            resp.status(200).json({
                aiblog: await db.aiblog.findOne({
                    _id: req.params.aiblog_id
                }).exec(),
                authors: await db.author.find().exec(),
                categories: await db.blog_category.find().exec(),
                message: 'AI Blog fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'AI Blog ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.aiBlogDetailApi = async (req, resp, next) => {
    try {
        if (req.params.slug) {

            var aiblog = await db.aiblog.findOne({
                slug: req.params.slug
            }).exec();

            if (aiblog) {
                var blog_category = await db.blog_category.findOne({
                    _id: aiblog.category_id
                }).exec();

                var author = await db.author.findOne({
                    _id: aiblog.author_id
                }).exec();


                if (blog_category && author) {

                    var aiblogData = {
                        _id: aiblog._id,
                        // category_id: aiblog.category_id,
                        category_name: blog_category.name,
                        // author_id: aiblog.author_id,
                        author_name: author.name,
                        author_image: author.image,
                        name: aiblog.name,
                        slug: aiblog.slug,
                        // thumbnail: aiblog.thumbnail,
                        // alt_thumbnail: aiblog.alt_thumbnail,
                        banner_image: aiblog.banner_image,
                        alt_banner_image: aiblog.alt_banner_image,
                        heading1: aiblog.heading1 ? aiblog.heading1 : null,
                        description1: aiblog.description1 ? aiblog.description1 : null,
                        heading2: aiblog.heading2 ? aiblog.heading2 : null,
                        description2: aiblog.description2 ? aiblog.description2 : null,
                        heading3: aiblog.heading3 ? aiblog.heading3 : null,
                        description3: aiblog.description3 ? aiblog.description3 : null,
                        heading4: aiblog.heading4 ? aiblog.heading4 : null,
                        description4: aiblog.description4 ? aiblog.description4 : null,
                        heading5: aiblog.heading5 ? aiblog.heading5 : null,
                        description5: aiblog.description5 ? aiblog.description5 : null,
                        heading6: aiblog.heading6 ? aiblog.heading6 : null,
                        description6: aiblog.description6 ? aiblog.description6 : null,
                        heading7: aiblog.heading7 ? aiblog.heading7 : null,
                        description7: aiblog.description7 ? aiblog.description7 : null,
                        image1: aiblog.image1,
                        alt_image1: aiblog.alt_image1,
                        image2: aiblog.image2,
                        alt_image2: aiblog.alt_image2,
                        date: aiblog.date,
                        faqs: aiblog.faqs ? aiblog.faqs : null,
                        status: aiblog.status,
                        createdAt: aiblog.createdAt,
                        updatedAt: aiblog.updatedAt,
                        message: 'AI Blog fetched successfully.',
                        error: false,                       
                    };
                }

                resp.status(200).json({
                    aiblog: aiblogData
                });
            } else {
                resp.status(200).json({
                    message: 'No record found!',
                    error: true
                });
            }
        } else {
            resp.status(200).json({
                message: 'Blog ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.aiBlogsUpdateApi = async (req, resp, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occurred!",
                error: true
            });
        }

        const publicPath = path.join(__dirname, "../../../public/aiblog/");
        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        const form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {
            if (err) {
                return resp.status(500).json({
                    message: 'Error parsing the files',
                    error: true,
                    errorDetails: err
                });
            }

            const min = Math.ceil(111111);
            const max = Math.floor(9999999999);
            const new_number1 = Math.floor(Math.random() * (max - min)) + min;
            const new_number2 = Math.floor(Math.random() * (max - min)) + min;
            const new_number3 = Math.floor(Math.random() * (max - min)) + min;
            const new_number4 = Math.floor(Math.random() * (max - min)) + min;

            if (files.thumbnail && files.thumbnail.originalFilename) {
                const oldpath_thumbnail = files.thumbnail.filepath;
                const image_thumbnail = path.extname(files.thumbnail.originalFilename).toLowerCase();
                const newfile_thumbnail = new_number2 + image_thumbnail;
                const newpath_thumbnail = publicPath + newfile_thumbnail;

                fs.rename(oldpath_thumbnail, newpath_thumbnail, function (err) {
                    if (err) throw err;
                });

                fields.thumbnail = '/aiblog/' + newfile_thumbnail;
            } else {
                delete fields.thumbnail;
            }

            if (files.banner_image && files.banner_image.originalFilename) {
                const oldpath_banner_image = files.banner_image.filepath;
                const image_banner_image = path.extname(files.banner_image.originalFilename).toLowerCase();
                const newfile_banner_image = new_number2 + image_banner_image;
                const newpath_banner_image = publicPath + newfile_banner_image;

                fs.rename(oldpath_banner_image, newpath_banner_image, function (err) {
                    if (err) throw err;
                });

                fields.banner_image = '/aiblog/' + newfile_banner_image;
            } else {
                delete fields.banner_image;
            }

            if (files.image1 && files.image1.originalFilename) {
                const oldpath_image1 = files.image1.filepath;
                const image_image1 = path.extname(files.image1.originalFilename).toLowerCase();
                const newfile_image1 = new_number2 + image_image1;
                const newpath_image1 = publicPath + newfile_image1;

                fs.rename(oldpath_image1, newpath_image1, function (err) {
                    if (err) throw err;
                });

                fields.image1 = '/aiblog/' + newfile_image1;
            } else {
                delete fields.image1;
            }


            if (files.image2 && files.image2.originalFilename) {
                const oldpath_image2 = files.image2.filepath;
                const image_image2 = path.extname(files.image2.originalFilename).toLowerCase();
                const newfile_image2 = new_number2 + image_image2;
                const newpath_image2 = publicPath + newfile_image2;

                fs.rename(oldpath_image2, newpath_image2, function (err) {
                    if (err) throw err;
                });

                fields.image2 = '/aiblog/' + newfile_image2;
            } else {
                delete fields.image2;
            }

            
            fields.slug = slugify(fields.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'));


            if (fields.faqs) {
                try {
                    if (typeof fields.faqs === "string") {
                    fields.faqs = JSON.parse(fields.faqs);
                    }
                } catch (e) {
                    console.log("Invalid FAQ format", e);
                    fields.faqs = [];
                }
            }

            await db.aiblog.findByIdAndUpdate(req.params.id, fields)
                .then((result) => {
                    resp.status(200).json({
                        message: 'AI blog updated successfully',
                        error: false,
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong while updating ai blog!',
                        error: true,
                        errorDetails: err
                    });
                });
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.aiBlogsDeleteApi = async (req, resp, next) => {
    try {
        var result = await db.aiblog.deleteOne({
            _id: req.body.aiblog_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'AI Blog deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'AI Blog not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}

exports.aiBlogsStatusChangeApi = async (req, resp, next) => {
    await db.aiblog.findByIdAndUpdate(req.params.id, {
            status: req.params.status
        })
        .then(async (result) => {
            errorMessage: null,
            req.flash('success', `New AI Blog status updated successfully!`);
            resp.status(200).json('status updated successfully...');
        })
        .catch((err) => {
            throw new Error(err);
            const error = new Error(err);
            error.httpStatusCode = 500;
            return next(error);
        });
}


//SEO API
exports.seoView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            seos: await db.seo.find().exec(),
            message: 'Seo list fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}




exports.seoUrlWise = async (req, resp, next) => {
    try {

        if (req.params.url) {
            var fullURL = 'https://www.awlindia.com/' + req.params.url;
            // resp.status(200).json({ url:fullURL });
        } else {
            var fullURL = 'https://www.awlindia.com/';
            // resp.status(200).json({ url:fullURL });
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

exports.seoUrlForBlogs = async (req, resp, next) => {
    try {
        var fullURL = 'https://www.awlindia.com/ai-blog/' + req.params.url;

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

// exports.seoUrlForCloneApp = async (req, resp, next) => {
//     try 
//     {
//         var fullURL = 'https://www.mobilityinfotech.com/clone-app/'+req.params.url;

//         resp.status(200).json({
//             seo: await db.seo.findOne({ url: fullURL }).exec(),
//             message: 'Seo fetched successfully.',
//             error: false,
//         });
//     } catch (err) {
//         resp.status(500).send('Internal Server Error');
//     }
// }

exports.seoUrlForCaseStudy = async (req, resp, next) => {
    try 
    {
        var fullURL = 'https://www.awlindia.com/case-study/'+req.params.url;

        resp.status(200).json({
            seo: await db.seo.findOne({ url: fullURL }).exec(),
            message: 'Seo fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.seoUrlForCareer = async (req, resp, next) => {
    try 
    {
        var fullURL = 'https://www.awlindia.com/career/'+req.params.url;

        resp.status(200).json({
            seo: await db.seo.findOne({ url: fullURL }).exec(),
            message: 'Seo fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}

// exports.seoUrlForFeaturesPage = async (req, resp, next) => {
//     try 
//     {
//         var fullURL = 'https://www.mobilityinfotech.com/features/'+req.params.url;

//         resp.status(200).json({
//             seo: await db.seo.findOne({ url: fullURL }).exec(),
//             message: 'Seo fetched successfully.',
//             error: false,
//         });
//     } catch (err) {
//         resp.status(500).send('Internal Server Error');
//     }
// }

exports.seoStore = async (req, resp, next) => {
    try {
        if (req.body.url) {
            await new db.seo(req.body).save()
                .then((result) => {
                    resp.json({
                        message: 'Seo created successfully.',
                        error: false
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong!',
                        error: true,
                        errorDetails: err
                    });
                });
        } else {
            resp.status(200).json({
                message: 'Seo URL not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.seoEdit = async (req, resp, next) => {
    try {
        if (req.params.seo_id) {
            resp.status(200).json({
                seo: await db.seo.findOne({
                    _id: req.params.seo_id
                }).exec(),
                message: 'Seo fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Seo ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.seoDelete = async (req, resp, next) => {
    try {
        var result = await db.seo.deleteOne({
            _id: req.body.seo_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'Seo deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Seo not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.seoUpdate = async (req, resp, next) => {
    try {
        if (req.body.seo_id) {
            await db.seo.findOneAndUpdate({
                    '_id': req.body.seo_id
                }, {
                    $set: {
                        'url': req.body.url,
                        'title': req.body.title,
                        'description': req.body.description,
                        'keywords': req.body.keywords,
                        'canonical_tag': req.body.canonical_tag,
                        'faq_schema': req.body.faq_schema,
                        'article_schema': req.body.article_schema,
                        'review_schema': req.body.review_schema,
                        'organisation_schema': req.body.organisation_schema,
                        'og_locale': req.body.og_locale,
                        'og_type': req.body.og_type,
                        'og_title': req.body.og_title,
                        'og_description': req.body.og_description,
                        'og_url': req.body.og_url,
                        'og_site_name': req.body.og_site_name,
                        'og_image': req.body.og_image,
                        'twitter_card': req.body.twitter_card,
                        'twitter_title': req.body.twitter_title,
                        'twitter_description': req.body.twitter_description,
                        'twitter_image': req.body.twitter_image,
                        'twitter_site': req.body.twitter_site,
                        'twitter_creator': req.body.twitter_creator,
                    }
                })
                .then((result) => {
                    resp.status(200).json({
                        message: 'Seo updated successfully',
                        error: false
                    });

                });
        } else {
            resp.status(200).json({
                message: 'Seo ID not found',
                error: true
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}





//CONTACT US API
exports.contactStore = async (req, resp, next) => {
    try {
        if (req.body.email) {
            await new db.contact(req.body).save()
                .then((result) => {

                    // MAIL FUNCTION START
                    async function sendEmail() {
                        // Step 1: Create the transporter for Brevo
                        let transporter = nodemailer.createTransport({
                            host: 'smtp-relay.brevo.com',
                            port: 587,
                            secure: false, // true for 465, false for 587
                            auth: {
                                user: 'analytics@88gravity.com', // Brevo login email
                                pass: 'gwhs9CTHDqd23V60', // Brevo SMTP password
                            },
                        });

                        // Step 2: Prepare email HTML content
                        const data = `
                            <h3>Contact Form Enquiry:</h3><br>
                            <b>First Name:</b> ${req.body.first_name}<br>
                            <b>Last Name:</b> ${req.body.last_name}<br>
                            <b>Mobile:</b> ${req.body.phoneNumber}<br>
                            <b>Email:</b> ${req.body.email}<br>
                            <b>Service:</b> ${req.body.service}<br>
                            <b>Message:</b> ${req.body.message}<br>
                            <b>Company:</b> ${req.body.company}<br>
                            <b>Source URL:</b> ${req.body.source_url}
                        `;

                        // Step 3: Mail options
                        let mailOptions = {
                            from: '"AWL India" <contactus@awlindia.com>', // must be your Brevo-verified sender
                            to: 'rituraj@awlindia.com',
                            cc: ['info@awlindia.com', 'sales@awlindia.com','rahul@awlindia.com','lovely@awlindia.com','depreet@88gravity.com','contact@88gravity.com','kuldeep@88gravity.com'], // use array for multiple CCs
                            subject: 'Contact Form Query',
                            html: data,
                        };

                        // Step 4: Send the email
                        try {
                            let info = await transporter.sendMail(mailOptions);
                            console.log('Email sent: %s', info.messageId);
                        } catch (err) {
                            console.error('Error sending email:', err);
                            return resp.status(500).json({
                                message: 'Error sending email!',
                                error: true,
                                errorDetails: err
                            });
                        }
                    }

                    // Call sendEmail()
                    sendEmail();
                    // MAIL FUNCTION END

                    resp.json({
                        message: 'Contact details saved successfully.',
                        error: false
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong!',
                        error: true,
                        errorDetails: err
                    });
                });
        } else {
            resp.status(200).json({
                message: 'User email not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.contactViewAll = async (req, resp, next) => {
    try {
        resp.status(200).json({
            contacts: await db.contact.find().sort({
                createdAt: -1
            }).exec(),
            message: 'Contact details fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.valueAddedServiceContactStore = async (req, resp, next) => {
    try {
        if (req.body.email) {
            await new db.PressReleaseContact(req.body).save()
                .then((result) => {


                    //MAIL FUNCTION START
                    async function sendEmail() {
                        // Step 1: Create the transporter
                        let transporter = nodemailer.createTransport({
                            host: 'smtp-relay.brevo.com',
                            port: 587,
                            secure: false, // true for 465, false for 587
                            auth: {
                                user: 'analytics@88gravity.com', // Brevo login email
                                pass: 'gwhs9CTHDqd23V60', // Brevo SMTP password
                            },
                        });

                        var data = '<h3>Value Added Service Form Leads:-</h3><br>' + '<b>First Name:</b> ' + req.body.first_name + '<br><b>Last Name:</b> ' + req.body.last_name + '<br><b>Mobile:</b> ' + req.body.phoneNumber + '<br><b>Email:</b> ' + req.body.email + '<br><b>Solutions: </b> ' + req.body.solutions + '<br><b>Message:</b> ' + req.body.message + '<br><b>Industries: </b> ' + req.body.industries + '<br><b>Source URL:</b> ' + req.body.source_url;

                        // Step 2: Set up email data
                        let mailOptions = {
                            from: '"AWL India" <contactus@awlindia.com>', // must be your Brevo-verified sender
                            to: 'rituraj@awlindia.com',
                            cc: ['info@awlindia.com', 'sales@awlindia.com','rahul@awlindia.com','lovely@awlindia.com','depreet@88gravity.com','contact@88gravity.com','kuldeep@88gravity.com'], // use array for multiple CCs
                            subject: 'Value added service Leads', // Subject line
                            html: data, // HTML body content
                        };

                        // Step 3: Send the email
                        try {
                            let info = await transporter.sendMail(mailOptions);
                            console.log('Email sent: %s', info.messageId);
                        } catch (err) {
                            //   console.error('Error sending email: ', err);
                            resp.status(500).json({
                                message: 'Error sending email!',
                                error: true,
                                errorDetails: err
                            });
                        }
                    }

                    // Call the sendEmail function
                    sendEmail();
                    //MAIL FUNCTION END

                    resp.json({
                        message: 'Value added service form details saved successfully.',
                        error: false
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong!',
                        error: true,
                        errorDetails: err
                    });
                });
        } else {
            resp.status(200).json({
                message: 'User email not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.valueAddedServiceContactViewAll = async (req, resp, next) => {
    try {
        resp.status(200).json({
            vas_form_data: await db.PressReleaseContact.find().sort({
                createdAt: -1
            }).exec(),
            message: 'Value added service form details fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}




//FEATURES PAGE API
exports.featurePageStore = async (req, resp, next) => {
    try {
        if (req.body.title) {
            req.body.slug = slugify(req.body.title.toLowerCase().replace(/[^a-z0-9-]+/g, '-'));

            await new db.featurepage(req.body).save()
                .then((result) => {
                    resp.status(200).json({
                        message: 'Page name saved successfully.',
                        error: false
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong!',
                        error: true,
                        errorDetails: err
                    });
                });
        } else {
            resp.status(200).json({
                message: 'Page name not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}




exports.featurePageView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            featurepages: await db.featurepage.find().exec(),
            message: 'Feature pages list fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.featurePageEdit = async (req, resp, next) => {
    try {
        if (req.params.featurepage_id) {
            resp.status(200).json({
                featurepage: await db.featurepage.findOne({
                    _id: req.params.featurepage_id
                }).exec(),
                message: 'Feature page fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'featurepage ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.featurePageUpdate = async (req, resp, next) => {
    try {
        if (req.body.featurepage_id) {
            await db.featurepage.findOneAndUpdate({
                    '_id': req.body.featurepage_id
                }, {
                    $set: {
                        'title': req.body.title,
                        'slug': req.body.slug = slugify(req.body.title.toLowerCase().replace(/[^a-z0-9-]+/g, '-'))
                    }
                })
                .then((result) => {
                    resp.status(200).json({
                        message: 'Feature page updated successfully',
                        error: false
                    });

                });
        } else {
            resp.status(200).json({
                message: 'Feature page ID not found',
                error: true
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.featurePageDelete = async (req, resp, next) => {
    try {
        var result = await db.featurepage.deleteOne({
            _id: req.body.featurepage_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'Feature page deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Feature page not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}
//FEATURE PAGE API END








exports.featureStore = async (req, resp, next) => {


    try {
        const {
            featurepage_id,
            features
        } = req.body;

        // Validate featurepage_id and features array
        if (!featurepage_id || !Array.isArray(features)) {
            console.log('Invalid input: featurepage_id or features array missing');
            return resp.status(400).json({
                message: 'Invalid input: featurepage_id or features array missing'
            });
        }

        // Validate each feature in the features array
        for (const feature of features) {
            const {
                heading_name,
                feature_points
            } = feature;

            if (!heading_name || !Array.isArray(feature_points)) {
                console.log('Invalid feature data: heading_name or feature_points missing');
                return resp.status(400).json({
                    message: 'Invalid feature data: heading_name or feature_points missing'
                });
            }

            // Save each feature point under the heading with basic and advanced fields
            for (const pointObj of feature_points) {
                const {
                    point,
                    basic,
                    advanced
                } = pointObj;

                if (!point) {
                    console.log('Invalid feature point data: point missing');
                    return resp.status(400).json({
                        message: 'Invalid feature point data: point missing'
                    });
                }

                // Your logic to save to the database
                console.log(`Saving feature point: ${point}, basic: ${basic}, advanced: ${advanced} under heading: ${heading_name} for featurepage_id: ${featurepage_id}`);

                await new db.feature({
                    featurepage_id: featurepage_id,
                    heading_name: heading_name,
                    feature_point: point,
                    basic: basic === undefined ? null : basic, // Default to null if not provided
                    advanced: advanced === undefined ? null : advanced // Default to null if not provided
                }).save();
            }
        }

        resp.status(200).json({
            message: 'Features saved successfully'
        });
    } catch (error) {
        console.error('Error occurred:', error);
        resp.status(500).json({
            message: 'Internal Server Error',
            error
        });
    }






    // try {
    //     const { featurepage_id, features } = req.body;

    //     // Validate featurepage_id and features array
    //     if (!featurepage_id || !Array.isArray(features)) {
    //         console.log('Invalid input: featurepage_id or features array missing');
    //         return resp.status(400).json({ message: 'Invalid input: featurepage_id or features array missing' });
    //     }

    //     // Validate each feature in the features array
    //     for (const feature of features) {
    //         const { heading_name, feature_points } = feature;

    //         if (!heading_name || !Array.isArray(feature_points)) {
    //             console.log('Invalid feature data: heading_name or feature_points missing');
    //             return resp.status(400).json({ message: 'Invalid feature data: heading_name or feature_points missing' });
    //         }

    //         // Save each feature point under the heading
    //         for (const point of feature_points) {
    //             // Your logic to save to the database
    //             // For example, replace with your actual DB logic:
    //             console.log(`Saving feature point: ${point} under heading: ${heading_name} for featurepage_id: ${featurepage_id}`);
    //             await new db.feature({
    //                 featurepage_id: featurepage_id,
    //                 heading_name: heading_name,
    //                 feature_point: point
    //             }).save();
    //         }
    //     }

    //     resp.status(200).json({ message: 'Features saved successfully' });
    // } catch (error) {
    //     console.error('Error occurred:', error);
    //     resp.status(500).json({ message: 'Internal Server Error', error });
    // }


}




// exports.featureView = async (req, resp, next) => {
//     try {
//         const { featurepage_id } = req.query;

//         // Define a query object
//         let query = {};

//         // If featurepage_id is provided, add it to the query
//         if (featurepage_id) {
//             query.featurepage_id = featurepage_id;
//         }

//         // Fetch features from the database based on the query
//         const features = await db.feature.find(query);

//         // Check if features were found
//         if (!features.length) {
//             return resp.status(404).json({ message: 'No features found' });
//         }

//         // Group features by heading_name
//         const groupedFeatures = features.reduce((acc, feature) => {
//             const { heading_name, feature_point, basic, advanced } = feature;

//             if (!acc[heading_name]) {
//                 acc[heading_name] = {
//                     heading_name,
//                     feature_points: []
//                 };
//             }

//             acc[heading_name].feature_points.push({
//                 point: feature_point,
//                 basic,
//                 advanced
//             });

//             return acc;
//         }, {});

//         // Convert grouped features object to an array
//         const formattedFeatures = Object.values(groupedFeatures);

//         // Send response with all features
//         resp.status(200).json({ featurepage_id: featurepage_id, features: formattedFeatures });
//     } catch (err) {
//         // console.error('Error occurred:', err);
//         resp.status(500).json({ error: 'error', message: 'Internal Server Error', err });
//     }
// }



// exports.featureView = async (req, resp, next) => {
//     try {
//         const { featurepage_id } = req.query;

//         // Define a query object
//         let query = {};

//         // If featurepage_id is provided, add it to the query
//         if (featurepage_id) {
//             query.featurepage_id = featurepage_id;
//         }

//         // Fetch features from the database based on the query
//         const features = await db.feature.find(query);


//         // Check if features were found
//         if (!features.length) {
//             return resp.status(404).json({ message: 'No features found' });
//         }

//         // Group features by featurepage_id, then by heading_name
//         // const groupedByPageId = features.reduce((pageAcc, feature) => {
//         //     const { featurepage_id, heading_name, feature_point, basic, advanced } = feature;

//         //     // var featutepage = await db.featurepage.findOne({_id: featurepage_id});

//         //     // Check if featurepage_id exists in accumulator
//         //     if (!pageAcc[featurepage_id]) {
//         //         pageAcc[featurepage_id] = {};
//         //     }

//         //     // Check if heading_name exists under featurepage_id
//         //     if (!pageAcc[featurepage_id][heading_name]) {
//         //         pageAcc[featurepage_id][heading_name] = {
//         //             heading_name,
//         //             feature_points: []
//         //         };
//         //     }

//         //     // Push feature points to the respective heading_name
//         //     pageAcc[featurepage_id][heading_name].feature_points.push({
//         //         point: feature_point,
//         //         basic,
//         //         advanced
//         //     });

//         //     return pageAcc;
//         // }, {});


//         // Initialize an empty object to store the grouped features
//         const groupedByPageId = {};

//         // Loop through each feature in the features array
//         for (let i = 0; i < features.length; i++) {
//             const feature = features[i];
//             const { featurepage_id, heading_name, feature_point, basic, advanced } = feature;

//             var featutepage = await db.featurepage.findOne({_id: featurepage_id});
//             var featurepage_title = featutepage.title;

//             // Check if featurepage_id exists in the accumulator
//             if (!groupedByPageId[featurepage_id]) {
//                 groupedByPageId[featurepage_id] = {};
//             }

//             // Check if heading_name exists under featurepage_id
//             if (!groupedByPageId[featurepage_id][heading_name]) {
//                 groupedByPageId[featurepage_id][heading_name] = {
//                     heading_name,
//                     feature_points: []
//                 };
//             }

//             // Push feature points to the respective heading_name
//             groupedByPageId[featurepage_id][heading_name].feature_points.push({
//                 point: feature_point,
//                 basic,
//                 advanced
//             });
//         }





//         // Convert the grouped features into a more readable format
//         const formattedFeatures = Object.entries(groupedByPageId).map(([featurepage_id, headings]) => ({
//             featurepage_id,
//             headings: Object.values(headings)
//         }));

//         // Send response with grouped features
//         resp.status(200).json({ features: formattedFeatures });
//     } catch (err) {
//         console.error('Error occurred:', err);
//         resp.status(500).json({ error: 'error', message: 'Internal Server Error', err });
//     }
// }




// exports.featureView = async (req, resp, next) => {
//     try {
//         const { featurepage_id } = req.query;

//         // Define a query object
//         let query = {};

//         // If featurepage_id is provided, add it to the query
//         if (featurepage_id) {
//             query.featurepage_id = featurepage_id;
//         }

//         // Fetch features from the database based on the query
//         const features = await db.feature.find(query);

//         // Check if features were found
//         if (!features.length) {
//             return resp.status(404).json({ message: 'No features found' });
//         }

//         // Initialize an empty object to store the grouped features
//         const groupedByPageId = {};

//         // Loop through each feature in the features array
//         for (let i = 0; i < features.length; i++) {
//             const feature = features[i];
//             const { featurepage_id, heading_name, feature_point, basic, advanced } = feature;

//             // Fetch the featurepage title based on featurepage_id
//             var featurepage = await db.featurepage.findOne({ _id: featurepage_id });
//             var featurepage_title = featurepage ? featurepage.title : 'Unknown Title'; // Handle case where title might not exist

//             // Check if featurepage_id exists in the accumulator
//             if (!groupedByPageId[featurepage_id]) {
//                 groupedByPageId[featurepage_id] = {
//                     title: featurepage_title, // Store the title at the featurepage_id level
//                     headings: {}
//                 };
//             }

//             // Check if heading_name exists under featurepage_id
//             if (!groupedByPageId[featurepage_id].headings[heading_name]) {
//                 groupedByPageId[featurepage_id].headings[heading_name] = {
//                     heading_name,
//                     feature_points: []
//                 };
//             }

//             // Push feature points to the respective heading_name
//             groupedByPageId[featurepage_id].headings[heading_name].feature_points.push({
//                 point: feature_point,
//                 basic,
//                 advanced
//             });
//         }

//         // Convert the grouped features into a more readable format
//         const formattedFeatures = Object.entries(groupedByPageId).map(([featurepage_id, { title, headings }]) => ({
//             featurepage_id,
//             title,
//             headings: Object.values(headings)
//         }));

//         // Send response with grouped features
//         resp.status(200).json({ features: formattedFeatures });
//     } catch (err) {
//         console.error('Error occurred:', err);
//         resp.status(500).json({ error: 'error', message: 'Internal Server Error', err });
//     }
// }





exports.featureView = async (req, resp, next) => {
    try {
        const {
            featurepage_id
        } = req.query;

        // Define a query object
        let query = {};

        // If featurepage_id is provided, add it to the query
        if (featurepage_id) {
            query.featurepage_id = featurepage_id;
        }

        // Fetch features from the database based on the query
        const features = await db.feature.find(query);

        // Check if features were found
        if (!features.length) {
            return resp.status(404).json({
                message: 'No features found'
            });
        }

        // Initialize an empty object to store the grouped features
        const groupedByPageId = {};

        // Loop through each feature in the features array
        for (let i = 0; i < features.length; i++) {
            const feature = features[i];
            const {
                featurepage_id,
                heading_name,
                feature_point,
                basic,
                advanced
            } = feature;

            // Fetch the featurepage title and slug based on featurepage_id
            const featurepage = await db.featurepage.findOne({
                _id: featurepage_id
            });
            const featurepage_title = featurepage ? featurepage.title : 'Unknown Title';
            const featurepage_slug = featurepage ? featurepage.slug : 'unknown-slug'; // Handle case where slug might not exist

            // Check if featurepage_id exists in the accumulator
            if (!groupedByPageId[featurepage_id]) {
                groupedByPageId[featurepage_id] = {
                    title: featurepage_title, // Store the title at the featurepage_id level
                    slug: featurepage_slug, // Store the slug
                    headings: {}
                };
            }

            // Check if heading_name exists under featurepage_id
            if (!groupedByPageId[featurepage_id].headings[heading_name]) {
                groupedByPageId[featurepage_id].headings[heading_name] = {
                    heading_name,
                    feature_points: []
                };
            }

            // Push feature points to the respective heading_name
            groupedByPageId[featurepage_id].headings[heading_name].feature_points.push({
                point: feature_point,
                basic,
                advanced
            });
        }

        // Convert the grouped features into a more readable format
        const formattedFeatures = Object.entries(groupedByPageId).map(([featurepage_id, {
            title,
            slug,
            headings
        }]) => ({
            featurepage_id,
            title,
            slug,
            headings: Object.values(headings)
        }));

        // Send response with grouped features
        resp.status(200).json({
            features: formattedFeatures
        });
    } catch (err) {
        console.error('Error occurred:', err);
        resp.status(500).json({
            error: 'error',
            message: 'Internal Server Error',
            err
        });
    }
}









exports.featureSingleView = async (req, resp, next) => {
    try {
        const {
            featurepage_id
        } = req.params; // Use req.params to get the featurepage_id from the route

        // Fetch features from the database based on the featurepage_id
        const features = await db.feature.find({
            featurepage_id
        });

        // Check if features were found
        if (!features.length) {
            return resp.status(404).json({
                message: 'No features found for this featurepage_id'
            });
        }

        // Fetch the featurepage title based on featurepage_id
        const featurepage = await db.featurepage.findOne({
            _id: featurepage_id
        });
        const featurepage_title = featurepage ? featurepage.title : 'Unknown Title'; // Handle case where title might not exist

        // Initialize an empty object to store the grouped features
        const groupedByHeadings = {};

        // Loop through each feature in the features array
        for (let i = 0; i < features.length; i++) {
            const feature = features[i];
            const {
                heading_name,
                feature_point,
                basic,
                advanced
            } = feature;

            // Check if heading_name exists in the accumulator
            if (!groupedByHeadings[heading_name]) {
                groupedByHeadings[heading_name] = {
                    heading_name,
                    feature_points: []
                };
            }

            // Push feature points to the respective heading_name
            groupedByHeadings[heading_name].feature_points.push({
                point: feature_point,
                basic,
                advanced
            });
        }

        // Convert the grouped features into a more readable format
        const formattedFeatures = {
            featurepage_id,
            title: featurepage_title,
            headings: Object.values(groupedByHeadings)
        };

        // Send response with grouped features
        resp.status(200).json({
            features: formattedFeatures
        });
    } catch (err) {
        console.error('Error occurred:', err);
        resp.status(500).json({
            error: 'error',
            message: 'Internal Server Error',
            err
        });
    }
}




exports.featureEdit = async (req, resp, next) => {
    try {
        // Extract featurepage_id from route parameters
        const {
            featurepage_id
        } = req.params;

        // Define a query object
        let query = {};

        // If featurepage_id is provided, add it to the query
        if (featurepage_id) {
            query.featurepage_id = featurepage_id;
        }

        // Fetch features from the database based on the query
        const features = await db.feature.find(query);

        // Check if features were found
        if (!features.length) {
            return resp.status(404).json({
                message: 'No features found'
            });
        }

        // Group features by heading_name
        const groupedFeatures = features.reduce((acc, feature) => {
            const {
                heading_name,
                feature_point,
                basic,
                advanced
            } = feature;

            if (!acc[heading_name]) {
                acc[heading_name] = {
                    heading_name,
                    feature_points: []
                };
            }

            acc[heading_name].feature_points.push({
                point: feature_point,
                basic,
                advanced
            });

            return acc;
        }, {});

        // Convert grouped features object to an array
        const formattedFeatures = Object.values(groupedFeatures);

        // Send response with all features
        resp.status(200).json({
            features: formattedFeatures
        });
    } catch (error) {
        console.error('Error occurred:', error);
        resp.status(500).json({
            message: 'Internal Server Error',
            error
        });
    }
}



exports.featureUpdate = async (req, resp, next) => {
    try {
        const {
            featurepage_id,
            features
        } = req.body;

        // Validate featurepage_id and features array
        if (!featurepage_id || !Array.isArray(features)) {
            console.log('Invalid input: featurepage_id or features array missing');
            return resp.status(400).json({
                message: 'Invalid input: featurepage_id or features array missing'
            });
        }

        await db.feature.deleteMany({
            featurepage_id: featurepage_id
        }).exec();

        // Validate each feature in the features array
        for (const feature of features) {
            const {
                heading_name,
                feature_points
            } = feature;

            if (!heading_name || !Array.isArray(feature_points)) {
                console.log('Invalid feature data: heading_name or feature_points missing');
                return resp.status(400).json({
                    message: 'Invalid feature data: heading_name or feature_points missing'
                });
            }

            // Save each feature point under the heading with basic and advanced fields
            for (const pointObj of feature_points) {
                const {
                    point,
                    basic,
                    advanced
                } = pointObj;

                if (!point) {
                    console.log('Invalid feature point data: point missing');
                    return resp.status(400).json({
                        message: 'Invalid feature point data: point missing'
                    });
                }

                // Your logic to save to the database
                console.log(`Saving feature point: ${point}, basic: ${basic}, advanced: ${advanced} under heading: ${heading_name} for featurepage_id: ${featurepage_id}`);

                // const result = await feature.deleteMany({ featurepage_id: featurepage_id });


                await new db.feature({
                    featurepage_id: featurepage_id,
                    heading_name: heading_name,
                    feature_point: point,
                    basic: basic === undefined ? null : basic, // Default to null if not provided
                    advanced: advanced === undefined ? null : advanced // Default to null if not provided
                }).save();
            }
        }

        resp.status(200).json({
            message: 'Features saved successfully'
        });
    } catch (error) {
        console.error('Error occurred:', error);
        resp.status(500).json({
            message: 'Internal Server Error',
            error
        });
    }
}



//  exports.featureDelete = async (req, resp, next) => {
//     try 
//     {
//         var result = await db.blog.deleteOne({ _id: req.body.blog_id });

//         if (result.deletedCount === 1) {
//             resp.status(200).json({
//                 message: 'Blog deleted successfully.',
//                 error: false,
//             });
//         } else {
//             resp.status(200).json({
//                 message: 'Blog not found.',
//                 error: true,
//             });
//         }
//     } catch (err) {
//         resp.status(500).send('Internal Server Error');
//     }
// }



exports.getFeaturePageBySlug = async (req, resp, next) => {
    try {
        if (req.params.slug) {
            const featurePage = await db.featurepage.findOne({
                slug: req.params.slug
            }).exec();

            if (featurePage) {
                // If the feature page is found
                resp.status(200).json({
                    featurepage: featurePage,
                    message: 'Feature page fetched successfully.',
                    error: false,
                });
            } else {
                // If no feature page is found with the given slug
                resp.status(404).json({
                    message: 'Feature page not found.',
                    error: true,
                });
            }
        } else {
            // If no slug is provided in the request
            resp.status(400).json({
                message: 'Feature page slug not found.',
                error: true,
            });
        }
    } catch (err) {
        // If an error occurs during the database query
        console.error(err); // Log the error for debugging
        resp.status(500).json({
            message: 'Internal Server Error',
            error: true,
        });
    }
}







//MEDIA CATEGORIES
exports.casestudyCategoryView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            casestudy_categories: await db.casestudy_category.find().exec(),
            message: 'casestudy category list fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.casestudyCategoryStore = async (req, resp, next) => {
    try {
        if (req.body.name) {
            await new db.casestudy_category(req.body).save()
                .then((result) => {
                    resp.json({
                        message: 'Case study category created successfully.',
                        error: false
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong!',
                        error: true,
                        errorDetails: err
                    });
                });
        } else {
            resp.status(200).json({
                message: 'casestudy category name not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.casestudyCategoryEdit = async (req, resp, next) => {
    try {
        if (req.params.casestudycategory_id) {
            resp.status(200).json({
                casestudycategory: await db.casestudy_category.findOne({
                    _id: req.params.casestudycategory_id
                }).exec(),
                message: 'casestudy category fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'casestudy Category ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.casestudyCategoryDelete = async (req, resp, next) => {
    try {
        var result = await db.casestudy_category.deleteOne({
            _id: req.body.casestudycategory_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'casestudy category deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'casestudy category not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.casestudyCategoryUpdate = async (req, resp, next) => {
    try {
        if (req.params.casestudycategory_id) {
            await db.casestudy_category.findOneAndUpdate({
                    '_id': req.params.casestudycategory_id
                }, {
                    $set: {
                        'name': req.body.name
                    }
                })
                .then((result) => {
                    resp.status(200).json({
                        message: 'Case study category updated successfully',
                        error: false
                    });

                });
        } else {
            resp.status(200).json({
                message: 'Case study category ID not found',
                error: true
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}







//casestudyS
// exports.casestudysApi = async (req, resp, next) => {
//     try {
//         var casestudysData = [];

//         // Fetch all casestudys
//         var casestudys = await db.casestudy.find().exec();

//         if (casestudys.length > 0) {
//             for (var i = 0; i < casestudys.length; i++) {
//                 var casestudy_category = await db.casestudy_category.findOne({
//                     _id: casestudys[i].casestudycategory_id
//                 }).exec();
//                 // var author = await db.author.findOne({
//                 //     _id: casestudys[i].author_id
//                 // }).exec();

//                 if (casestudy_category) {
//                     casestudysData.push({
//                         _id: casestudys[i]._id,
//                         casestudycategory_id: casestudys[i].casestudycategory_id,
//                         category_name: casestudy_category.name,
//                         // author_id: casestudys[i].author_id,
//                         // author_name: author.name,
//                         title: casestudys[i].title,
//                         slug: casestudys[i].slug,
//                         country: casestudys[i].country,
//                         thumbnail_image: casestudys[i].thumbnail_image,
//                         banner_image: casestudys[i].banner_image,
//                         casestudy_logo: casestudys[i].casestudy_logo,
//                         short_description: casestudys[i].short_description,
//                         featured: casestudys[i].featured,
//                         introduction: casestudys[i].introduction,
//                         key_challenges: casestudys[i].key_challenges,
//                         key_challenges_banner_image: casestudys[i].key_challenges_banner_image,
//                         the_solution: casestudys[i].the_solution,
//                         key_implementations: casestudys[i].key_implementations,
//                         key_implementations_image: casestudys[i].key_implementations_image,
//                         results: casestudys[i].results,
//                         results_image: casestudys[i].results_image,
//                         status: casestudys[i].status,
//                         createdAt: casestudys[i].createdAt,
//                         updatedAt: casestudys[i].updatedAt,
//                         message: 'casestudy listing page.',
//                         error: false,
//                     });
//                 }
//             }

//             // Sort casestudysData by createdAt in descending order
//             casestudysData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

//             resp.status(200).json({
//                 casestudys: casestudysData
//             });
//         } else {
//             resp.status(200).json({
//                 message: 'No record found!',
//                 error: true
//             });
//         }
//     } catch (err) {
//         resp.status(500).send('Internal Server Error');
//     }
// }




// exports.casestudysStoreApi = async (req, resp, next) => {
//     try {
//         const errors = validationResult(req);

//         if (!errors.isEmpty()) {
//             return resp.status(422).json({
//                 message: "Error occured!",
//                 error: true
//             });
//         }

//         const publicPath = path.join(
//             __dirname,
//             "../../../public/casestudy/"
//         );

//         if (!fs.existsSync(publicPath)) {
//             fs.mkdirSync(publicPath, {
//                 recursive: true
//             });
//         }

//         var thumbnail_image = "";
//         var banner_image = "";

//         var casestudy_logo = "";
//         // var key_implementations_image = "";
//         // var results_image = "";
//         // var casestudy_logo = "";



//         var form = new formidable.IncomingForm();

//         form.parse(req, async function (err, fields, files) {

//             min = Math.ceil(111111);
//             max = Math.floor(9999999999);
//             var new_number1 = Math.floor(Math.random() * (max - min)) + min;
//             var new_number2 = Math.floor(Math.random() * (max - min)) + min;
//             var new_number3 = Math.floor(Math.random() * (max - min)) + min;
//             var new_number4 = Math.floor(Math.random() * (max - min)) + min;




//             if (files.thumbnail_image) {
//                 var oldpath_thumbnail_image = files.thumbnail_image.filepath;
//                 var newpath_thumbnail_image = publicPath + files.thumbnail_image.originalFilename;
//                 thumbnail_image = files.thumbnail_image.originalFilename;

//                 const extension_thumbnail_image = path.extname(files.thumbnail_image.originalFilename).toLowerCase();

//                 newfile_thumbnail_image = new_number1 + extension_thumbnail_image;

//                 newpath_thumbnail_image = publicPath + newfile_thumbnail_image;

//                 check = fs.existsSync(newpath_thumbnail_image);

//                 fs.rename(oldpath_thumbnail_image, newpath_thumbnail_image, function (err) {
//                     if (err) throw err;
//                 });

//                 fields.thumbnail_image = '/casestudy/' + newfile_thumbnail_image;
//             }



//             if (files.banner_image) {
//                 var oldpath_banner_image = files.banner_image.filepath;
//                 var newpath_banner_image = publicPath + files.banner_image.originalFilename;
//                 banner_image = files.banner_image.originalFilename;

//                 const extension_banner_image = path.extname(files.banner_image.originalFilename).toLowerCase();

//                 newfile_banner_image = new_number2 + extension_banner_image;

//                 newpath_banner_image = publicPath + newfile_banner_image;

//                 check = fs.existsSync(newpath_banner_image);

//                 fs.rename(oldpath_banner_image, newpath_banner_image, function (err) {
//                     if (err) throw err;
//                 });

//                 fields.banner_image = '/casestudy/' + newfile_banner_image;
//             }


//             if (files.casestudy_logo) {
//                 var oldpath_casestudy_logo = files.casestudy_logo.filepath;
//                 var newpath_casestudy_logo = publicPath + files.casestudy_logo.originalFilename;
//                 casestudy_logo = files.casestudy_logo.originalFilename;

//                 const extension_casestudy_logo = path.extname(files.casestudy_logo.originalFilename).toLowerCase();

//                 newfile_casestudy_logo = new_number3 + extension_casestudy_logo;

//                 newpath_casestudy_logo = publicPath + newfile_casestudy_logo;

//                 check = fs.existsSync(newpath_casestudy_logo);

//                 fs.rename(oldpath_casestudy_logo, newpath_casestudy_logo, function (err) {
//                     if (err) throw err;
//                 });

//                 fields.casestudy_logo = '/casestudy/' + newfile_casestudy_logo;
//             }



//             if (files.author_image) {
//                 var oldpath_author_image = files.author_image.filepath;
//                 var newpath_author_image = publicPath + files.author_image.originalFilename;
//                 author_image = files.author_image.originalFilename;

//                 const extension_author_image = path.extname(files.author_image.originalFilename).toLowerCase();

//                 newfile_author_image = new_number4 + extension_author_image;

//                 newpath_author_image = publicPath + newfile_author_image;

//                 check = fs.existsSync(newpath_author_image);

//                 fs.rename(oldpath_author_image, newpath_author_image, function (err) {
//                     if (err) throw err;
//                 });

//                 fields.author_image = '/casestudy/' + newfile_author_image;
//             }



            

//             // if (files.thumbnail_image && files.banner_image && files.key_challenges_banner_image && files.key_implementations_image && files.results_image && files.casestudy_logo) {
//             //     var oldpathImage = files.thumbnail_image.filepath;
//             //     var newpathImage = publicPath + files.thumbnail_image.originalFilename;
//             //     thumbnail_image = files.thumbnail_image.originalFilename;

//             //     var oldpathSectionImage = files.banner_image.filepath;
//             //     var newpathSectionImage = publicPath + files.banner_image.originalFilename;
//             //     banner_image = files.banner_image.originalFilename;





//             //     /////////

//             //     var oldpathkey_challenges_banner_image = files.key_challenges_banner_image.filepath;
//             //     var newpathkey_challenges_banner_image = publicPath + files.key_challenges_banner_image.originalFilename;
//             //     key_challenges_banner_image = files.key_challenges_banner_image.originalFilename;

//             //     var oldpathkey_implementations_image = files.key_implementations_image.filepath;
//             //     var newpathkey_implementations_image = publicPath + files.key_implementations_image.originalFilename;
//             //     key_implementations_image = files.key_implementations_image.originalFilename;

//             //     var oldpathresults_image = files.results_image.filepath;
//             //     var newpathresults_image = publicPath + files.results_image.originalFilename;
//             //     results_image = files.results_image.originalFilename;

//             //     var oldpathcasestudy_logo = files.casestudy_logo.filepath;
//             //     var newpathcasestudy_logo = publicPath + files.casestudy_logo.originalFilename;
//             //     casestudy_logo = files.casestudy_logo.originalFilename;

//             //     //////////////







//             //     const imageExtension = path.extname(files.thumbnail_image.originalFilename).toLowerCase();
//             //     const imageSectionExtension = path.extname(files.banner_image.originalFilename).toLowerCase();





//             //     /////////
//             //     const key_challenges_banner_imageExtension = path.extname(files.key_challenges_banner_image.originalFilename).toLowerCase();
//             //     const key_implementations_imageExtension = path.extname(files.key_implementations_image.originalFilename).toLowerCase();
//             //     const results_imageExtension = path.extname(files.results_image.originalFilename).toLowerCase();
//             //     const casestudy_logoExtension = path.extname(files.casestudy_logo.originalFilename).toLowerCase();

//             //     /////////





//             //     newfile = new_number1 + imageExtension;
//             //     newfileSection = new_number2 + imageSectionExtension;




//             //     //////////
//             //     newfile_key_challenges_banner_image = new_number3 + key_challenges_banner_imageExtension;
//             //     newfile_key_implementations_image = new_number4 + key_implementations_imageExtension;
//             //     newfile_results_image = new_number5 + results_imageExtension;
//             //     newfile_casestudy_logo = new_number6 + casestudy_logoExtension;

//             //     /////////





//             //     newpathImage = publicPath + newfile;
//             //     newpathSectionImage = publicPath + newfileSection;




//             //     ///////////
//             //     newpath_key_challenges_banner_image = publicPath + newfile_key_challenges_banner_image;
//             //     newpath_key_implementations_image = publicPath + newfile_key_implementations_image;
//             //     newpath_results_image = publicPath + newfile_results_image;
//             //     newpath_casestudy_logo = publicPath + newfile_casestudy_logo;

//             //     //////////





//             //     // console.log('newpathImage: ' + newpathImage);

//             //     check = fs.existsSync(newpathImage);
//             //     check = fs.existsSync(newpathSectionImage);




//             //     //////////
//             //     check = fs.existsSync(newpath_key_challenges_banner_image);
//             //     check = fs.existsSync(newpath_key_implementations_image);
//             //     check = fs.existsSync(newpath_results_image);
//             //     check = fs.existsSync(newpath_casestudy_logo);

//             //     //////////




//             //     fs.rename(oldpathImage, newpathImage, function (err) {
//             //         if (err) throw err;
//             //     });

//             //     fs.rename(oldpathSectionImage, newpathSectionImage, function (err) {
//             //         if (err) throw err;
//             //     });



//             //     //////////
//             //     fs.rename(oldpathkey_challenges_banner_image, newpath_key_challenges_banner_image, function (err) {
//             //         if (err) throw err;
//             //     });
//             //     fs.rename(oldpathkey_implementations_image, newpath_key_implementations_image, function (err) {
//             //         if (err) throw err;
//             //     });
//             //     fs.rename(oldpathresults_image, newpath_results_image, function (err) {
//             //         if (err) throw err;
//             //     });
//             //     fs.rename(oldpathcasestudy_logo, newpath_casestudy_logo, function (err) {
//             //         if (err) throw err;
//             //     });
//             //     /////////




//             // }

//             // if(fields.tag1 != undefined){ fields.tag1 = fields.tag1 }
//             // if(fields.tag2 != undefined){ fields.tag2 = fields.tag2 }
//             // if(fields.tag3 != undefined){ fields.tag3 = fields.tag3 }
//             // if(fields.tag4 != undefined){ fields.tag4 = fields.tag4 }
//             // if(fields.tag5 != undefined){ fields.tag5 = fields.tag5 }

//             fields.slug = slugify(fields.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'));

//             // fields.name = fields.name;
//             // fields.description = fields.description;
//             // fields.author_id = fields.author_id;
//             // fields.category_id = fields.category_id;

//             await new db.casestudy(fields).save()
//                 .then(async (result) => {
//                     resp.status(200).json({
//                         message: 'Case study created successfully',
//                         error: false,
//                     });
//                 })
//                 .catch((err) => {
//                     resp.status(500).json({
//                         message: 'Something went wrong while saving case study!',
//                         error: true,
//                         errorDetails: err
//                     });
//                 });
//         });
//     } catch (err) {
//         resp.status(500).send('Internal Server Error');
//     }
// }



// exports.casestudysEditApi = async (req, resp, next) => {
//     try {
//         if (req.params.casestudy_id) {
//             resp.status(200).json({
//                 casestudy: await db.casestudy.findOne({
//                     _id: req.params.casestudy_id
//                 }).exec(),

//                 categories: await db.casestudy_category.find().exec(),
//                 message: 'casestudy fetched successfully.',
//                 error: false,
//             });
//         } else {
//             resp.status(200).json({
//                 message: 'casestudy ID not found.',
//                 error: true,
//             });
//         }
//     } catch (err) {
//         resp.status(500).send('Internal Server Error');
//     }
// }



// exports.casestudyDetailApi = async (req, resp, next) => {
//     try {
//         if (req.params.slug) {

//             var casestudy = await db.casestudy.findOne({
//                 slug: req.params.slug
//             }).exec();

//             if (casestudy) {
//                 var casestudy_category = await db.casestudy_category.findOne({
//                     _id: casestudy.casestudycategory_id
//                 }).exec();

//                 if (casestudy_category) {
//                     var casestudyData = {
//                         _id: casestudy._id,
//                         casestudycategory_id: casestudy.casestudycategory_id,
//                         category_name: casestudy_category.name,
//                         // author_id: casestudy.author_id,
//                         // author_name: author.name,
//                         title: casestudy.title,
//                         slug: casestudy.slug,
//                         thumbnail_image: casestudy.thumbnail_image,
//                         banner_image: casestudy.banner_image,
//                         casestudy_logo: casestudy.casestudy_logo,
//                         description1: casestudy.description1,
//                         quote: casestudy.quote,
//                         description2: casestudy.description2,
//                         author_image: casestudy.author_image,
//                         author_name: casestudy.author_name,
//                         author_designation: casestudy.author_designation,
//                         featured: casestudy.featured,
//                         status: casestudy.status,
//                         createdAt: casestudy.createdAt,
//                         updatedAt: casestudy.updatedAt,
//                         message: 'casestudy fetched successfully.',
//                         error: false,
//                     };
//                 }

//                 resp.status(200).json({
//                     casestudy: casestudyData
//                 });
//             } else {
//                 resp.status(200).json({
//                     message: 'No record found!',
//                     error: true
//                 });
//             }
//         } else {
//             resp.status(200).json({
//                 message: 'casestudy ID not found.',
//                 error: true,
//             });
//         }
//     } catch (err) {
//         resp.status(500).send('Internal Server Error');
//     }
// }


// exports.casestudysUpdateApi = async (req, resp, next) => {
//     try {
//         const errors = validationResult(req);
//         if (!errors.isEmpty()) {
//             return resp.status(422).json({
//                 message: "Error occurred!",
//                 error: true
//             });
//         }

//         const publicPath = path.join(__dirname, "../../../public/casestudy/");
//         if (!fs.existsSync(publicPath)) {
//             fs.mkdirSync(publicPath, {
//                 recursive: true
//             });
//         }

//         const form = new formidable.IncomingForm();

//         form.parse(req, async function (err, fields, files) {
//             if (err) {
//                 return resp.status(500).json({
//                     message: 'Error parsing the files',
//                     error: true,
//                     errorDetails: err
//                 });
//             }

//             const min = Math.ceil(111111);
//             const max = Math.floor(9999999999);
//             const new_number1 = Math.floor(Math.random() * (max - min)) + min;
//             const new_number2 = Math.floor(Math.random() * (max - min)) + min;




//             /////
//             const new_number3 = Math.floor(Math.random() * (max - min)) + min;
//             const new_number4 = Math.floor(Math.random() * (max - min)) + min;
//             const new_number5 = Math.floor(Math.random() * (max - min)) + min;
//             const new_number6 = Math.floor(Math.random() * (max - min)) + min;


//             /////




//             if (files.thumbnail_image && files.thumbnail_image.originalFilename) {
//                 const oldpaththumbnail_image = files.thumbnail_image.filepath;
//                 const thumbnail_imageExtension = path.extname(files.thumbnail_image.originalFilename).toLowerCase();
//                 const newfile_thumbnail_image = new_number1 + thumbnail_imageExtension;
//                 const newpaththumbnail_image = publicPath + newfile_thumbnail_image;

//                 fs.rename(oldpaththumbnail_image, newpaththumbnail_image, function (err) {
//                     if (err) throw err;
//                 });

//                 fields.thumbnail_image = '/casestudy/' + newfile_thumbnail_image;
//             } else {
//                 delete fields.thumbnail_image;
//             }


//             if (files.banner_image && files.banner_image.originalFilename) {
//                 const oldpathbanner_image = files.banner_image.filepath;
//                 const banner_imageExtension = path.extname(files.banner_image.originalFilename).toLowerCase();
//                 const newfile_banner_image = new_number2 + banner_imageExtension;
//                 const newpathbanner_image = publicPath + newfile_banner_image;

//                 fs.rename(oldpathbanner_image, newpathbanner_image, function (err) {
//                     if (err) throw err;
//                 });

//                 fields.banner_image = '/casestudy/' + newfile_banner_image;
//             } else {
//                 delete fields.banner_image;
//             }





//             ////
//             if (files.casestudy_logo && files.casestudy_logo.originalFilename) {
//                 const oldpathcasestudy_logo = files.casestudy_logo.filepath;
//                 const casestudy_logoExtension = path.extname(files.casestudy_logo.originalFilename).toLowerCase();
//                 const newfile_casestudy_logo = new_number3 + casestudy_logoExtension;
//                 const newpathcasestudy_logo = publicPath + newfile_casestudy_logo;

//                 fs.rename(oldpathcasestudy_logo, newpathcasestudy_logo, function (err) {
//                     if (err) throw err;
//                 });

//                 fields.casestudy_logo = '/casestudy/' + newfile_casestudy_logo;
//             } else {
//                 delete fields.casestudy_logo;
//             }


//             if (files.author_image && files.author_image.originalFilename) {
//                 const oldpathauthor_image = files.author_image.filepath;
//                 const author_imageExtension = path.extname(files.author_image.originalFilename).toLowerCase();
//                 const newfile_author_image = new_number4 + author_imageExtension;
//                 const newpathauthor_image = publicPath + newfile_author_image;

//                 fs.rename(oldpathauthor_image, newpathauthor_image, function (err) {
//                     if (err) throw err;
//                 });

//                 fields.author_image = '/casestudy/' + newfile_author_image;
//             } else {
//                 delete fields.author_image;
//             }



//             // fields.slug = slugify(fields.slug.toLowerCase());
//             fields.slug = slugify(fields.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'));

//             await db.casestudy.findByIdAndUpdate(req.params.id, fields)
//                 .then((result) => {
//                     resp.status(200).json({
//                         message: 'casestudy updated successfully',
//                         error: false,
//                     });
//                 })
//                 .catch((err) => {
//                     resp.status(500).json({
//                         message: 'Something went wrong while updating casestudy!',
//                         error: true,
//                         errorDetails: err
//                     });
//                 });
//         });
//     } catch (err) {
//         resp.status(500).send('Internal Server Error');
//     }
// };



// exports.casestudysDeleteApi = async (req, resp, next) => {
//     try {
//         var result = await db.casestudy.deleteOne({
//             _id: req.body.casestudy_id
//         });

//         if (result.deletedCount === 1) {
//             resp.status(200).json({
//                 message: 'casestudy deleted successfully.',
//                 error: false,
//             });
//         } else {
//             resp.status(200).json({
//                 message: 'casestudy not found.',
//                 error: true,
//             });
//         }
//     } catch (err) {
//         resp.status(500).send('Internal Server Error');
//     }
// }

// exports.casestudysStatusChangeApi = async (req, resp, next) => {
//     try {
//         await db.casestudy.findByIdAndUpdate(req.params.id, {
//                 status: req.params.status
//             })
//             .then(async (result) => {
//                 errorMessage: null,
//                 req.flash('success', `New casestudy status updated successfully!`);
//                 resp.status(200).json('status updated successfully...');
//             })
//             .catch((err) => {
//                 resp.status(500).send(err);
//             });
//     } catch (err) {
//         resp.status(500).send('Internal Server Error');
//     }
// }






exports.casestudysApi = async (req, resp, next) => {
    try {
        var casestudysData = [];

        // Fetch all casestudys
        var casestudys = await db.casestudy.find().exec();

        if (casestudys.length > 0) {
            for (var i = 0; i < casestudys.length; i++) {
                
                var casestudy_category = await db.casestudy_category.findOne({
                    _id: casestudys[i].casestudycategory_id
                }).exec();

                if (casestudy_category) {
                    casestudysData.push({
                        _id: casestudys[i]._id,
                        casestudycategory_id: casestudys[i].casestudycategory_id,
                        category_name: casestudy_category.name,
                        title: casestudys[i].title,
                        slug: casestudys[i].slug,
                        state: casestudys[i].state,
                        thumbnail_image: casestudys[i].thumbnail_image,
                        alt_thumbnail_image: casestudys[i].alt_thumbnail_image,
                        banner_image: casestudys[i].banner_image,
                        alt_banner_image: casestudys[i].alt_banner_image,
                        casestudy_logo: casestudys[i].casestudy_logo,
                        alt_casestudy_logo: casestudys[i].alt_casestudy_logo,
                        short_description: casestudys[i].short_description,
                        featured: casestudys[i].featured,
                        introduction: casestudys[i].introduction,
                        key_challenges: casestudys[i].key_challenges,
                        key_challenges_banner_image: casestudys[i].key_challenges_banner_image,
                        alt_key_challenges_banner_image: casestudys[i].alt_key_challenges_banner_image,
                        the_solution: casestudys[i].the_solution,
                        key_implementations: casestudys[i].key_implementations,
                        key_implementations_image: casestudys[i].key_implementations_image,
                        alt_key_implementations_image: casestudys[i].alt_key_implementations_image,
                        results: casestudys[i].results,
                        results_image: casestudys[i].results_image,
                        alt_results_image: casestudys[i].alt_results_image,
                        status: casestudys[i].status,
                        createdAt: casestudys[i].createdAt,
                        updatedAt: casestudys[i].updatedAt,
                        message: 'casestudy listing page.',
                        error: false,
                    });
                }
            }

            // Sort casestudysData by createdAt in descending order
            casestudysData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            resp.status(200).json({
                casestudys: casestudysData
            });
        } else {
            resp.status(200).json({
                message: 'No record found!',
                error: true
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}




exports.casestudysStoreApi = async (req, resp, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occured!",
                error: true
            });
        }

        const publicPath = path.join(
            __dirname,
            "../../../public/casestudy/"
        );

        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        var thumbnail_image = "";
        var banner_image = "";

        var key_challenges_banner_image = "";
        var key_implementations_image = "";
        var results_image = "";
        var casestudy_logo = "";



        var form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {

            // console.log(fields);


            min = Math.ceil(111111);
            max = Math.floor(9999999999);
            var new_number1 = Math.floor(Math.random() * (max - min)) + min;
            var new_number2 = Math.floor(Math.random() * (max - min)) + min;
            var new_number3 = Math.floor(Math.random() * (max - min)) + min;
            var new_number4 = Math.floor(Math.random() * (max - min)) + min;
            var new_number5 = Math.floor(Math.random() * (max - min)) + min;
            var new_number6 = Math.floor(Math.random() * (max - min)) + min;




            if (files.thumbnail_image && files.banner_image && files.key_challenges_banner_image && files.key_implementations_image && files.results_image && files.casestudy_logo) {
                var oldpathImage = files.thumbnail_image.filepath;
                var newpathImage = publicPath + files.thumbnail_image.originalFilename;
                thumbnail_image = files.thumbnail_image.originalFilename;

                var oldpathSectionImage = files.banner_image.filepath;
                var newpathSectionImage = publicPath + files.banner_image.originalFilename;
                banner_image = files.banner_image.originalFilename;





                /////////

                var oldpathkey_challenges_banner_image = files.key_challenges_banner_image.filepath;
                var newpathkey_challenges_banner_image = publicPath + files.key_challenges_banner_image.originalFilename;
                key_challenges_banner_image = files.key_challenges_banner_image.originalFilename;

                var oldpathkey_implementations_image = files.key_implementations_image.filepath;
                var newpathkey_implementations_image = publicPath + files.key_implementations_image.originalFilename;
                key_implementations_image = files.key_implementations_image.originalFilename;

                var oldpathresults_image = files.results_image.filepath;
                var newpathresults_image = publicPath + files.results_image.originalFilename;
                results_image = files.results_image.originalFilename;

                var oldpathcasestudy_logo = files.casestudy_logo.filepath;
                var newpathcasestudy_logo = publicPath + files.casestudy_logo.originalFilename;
                casestudy_logo = files.casestudy_logo.originalFilename;

                //////////////







                const imageExtension = path.extname(files.thumbnail_image.originalFilename).toLowerCase();
                const imageSectionExtension = path.extname(files.banner_image.originalFilename).toLowerCase();





                /////////
                const key_challenges_banner_imageExtension = path.extname(files.key_challenges_banner_image.originalFilename).toLowerCase();
                const key_implementations_imageExtension = path.extname(files.key_implementations_image.originalFilename).toLowerCase();
                const results_imageExtension = path.extname(files.results_image.originalFilename).toLowerCase();
                const casestudy_logoExtension = path.extname(files.casestudy_logo.originalFilename).toLowerCase();

                /////////





                newfile = new_number1 + imageExtension;
                newfileSection = new_number2 + imageSectionExtension;




                //////////
                newfile_key_challenges_banner_image = new_number3 + key_challenges_banner_imageExtension;
                newfile_key_implementations_image = new_number4 + key_implementations_imageExtension;
                newfile_results_image = new_number5 + results_imageExtension;
                newfile_casestudy_logo = new_number6 + casestudy_logoExtension;

                /////////





                newpathImage = publicPath + newfile;
                newpathSectionImage = publicPath + newfileSection;




                ///////////
                newpath_key_challenges_banner_image = publicPath + newfile_key_challenges_banner_image;
                newpath_key_implementations_image = publicPath + newfile_key_implementations_image;
                newpath_results_image = publicPath + newfile_results_image;
                newpath_casestudy_logo = publicPath + newfile_casestudy_logo;

                //////////





                // console.log('newpathImage: ' + newpathImage);

                check = fs.existsSync(newpathImage);
                check = fs.existsSync(newpathSectionImage);




                //////////
                check = fs.existsSync(newpath_key_challenges_banner_image);
                check = fs.existsSync(newpath_key_implementations_image);
                check = fs.existsSync(newpath_results_image);
                check = fs.existsSync(newpath_casestudy_logo);

                //////////




                fs.rename(oldpathImage, newpathImage, function (err) {
                    if (err) throw err;
                });

                fs.rename(oldpathSectionImage, newpathSectionImage, function (err) {
                    if (err) throw err;
                });



                //////////
                fs.rename(oldpathkey_challenges_banner_image, newpath_key_challenges_banner_image, function (err) {
                    if (err) throw err;
                });
                fs.rename(oldpathkey_implementations_image, newpath_key_implementations_image, function (err) {
                    if (err) throw err;
                });
                fs.rename(oldpathresults_image, newpath_results_image, function (err) {
                    if (err) throw err;
                });
                fs.rename(oldpathcasestudy_logo, newpath_casestudy_logo, function (err) {
                    if (err) throw err;
                });
                /////////




            }

            // if(fields.tag1 != undefined){ fields.tag1 = fields.tag1 }
            // if(fields.tag2 != undefined){ fields.tag2 = fields.tag2 }
            // if(fields.tag3 != undefined){ fields.tag3 = fields.tag3 }
            // if(fields.tag4 != undefined){ fields.tag4 = fields.tag4 }
            // if(fields.tag5 != undefined){ fields.tag5 = fields.tag5 }

            // fields.slug = slugify(fields.slug.toLowerCase());
            fields.slug = slugify(fields.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'));

            if (files.thumbnail_image && files.banner_image && files.key_challenges_banner_image && files.key_implementations_image && files.results_image && files.casestudy_logo) {
                fields.thumbnail_image = '/casestudy/' + newfile;
                fields.banner_image = '/casestudy/' + newfileSection;



                /////////////
                fields.key_challenges_banner_image = '/casestudy/' + newfile_key_challenges_banner_image;
                fields.key_implementations_image = '/casestudy/' + newfile_key_implementations_image;
                fields.results_image = '/casestudy/' + newfile_results_image;
                fields.casestudy_logo = '/casestudy/' + newfile_casestudy_logo;

                /////////////
            }

            // fields.name = fields.name;
            // fields.description = fields.description;
            // fields.author_id = fields.author_id;
            // fields.category_id = fields.category_id;

            await new db.casestudy(fields).save()
                .then(async (result) => {
                    resp.status(200).json({
                        message: 'casestudy created successfully',
                        error: false,
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong while saving casestudy!',
                        error: true,
                        errorDetails: err
                    });
                });
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.casestudysEditApi = async (req, resp, next) => {
    try {
        if (req.params.casestudy_id) {
            resp.status(200).json({
                casestudy: await db.casestudy.findOne({
                    _id: req.params.casestudy_id
                }).exec(),
                // tags: await db.tag.find().exec(),
                // authors: await db.author.find().exec(),
                categories: await db.casestudy_category.find().exec(),
                message: 'casestudy fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'casestudy ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.casestudyDetailApi = async (req, resp, next) => {
    try {
        if (req.params.slug) {

            var casestudy = await db.casestudy.findOne({
                slug: req.params.slug
            }).exec();

            if (casestudy) {
                var casestudy_category = await db.casestudy_category.findOne({
                    _id: casestudy.casestudycategory_id
                }).exec();

                // var author = await db.author.findOne({
                //     _id: casestudy.author_id
                // }).exec();


                if (casestudy_category) {

                    var casestudyData = {
                        _id: casestudy._id,
                        casestudycategory_id: casestudy.casestudycategory_id,
                        category_name: casestudy_category.name,
                        title: casestudy.title,
                        slug: casestudy.slug,
                        state: casestudy.state,
                        thumbnail_image: casestudy.thumbnail_image,
                        alt_thumbnail_image: casestudy.alt_thumbnail_image,
                        banner_image: casestudy.banner_image,
                        alt_banner_image: casestudy.alt_banner_image,
                        casestudy_logo: casestudy.casestudy_logo,
                        alt_casestudy_logo: casestudy.alt_casestudy_logo,
                        short_description: casestudy.short_description,
                        featured: casestudy.featured,
                        introduction: casestudy.introduction,
                        key_challenges: casestudy.key_challenges,
                        key_challenges_banner_image: casestudy.key_challenges_banner_image,
                        alt_key_challenges_banner_image: casestudy.alt_key_challenges_banner_image,
                        the_solution: casestudy.the_solution,
                        key_implementations: casestudy.key_implementations,
                        key_implementations_image: casestudy.key_implementations_image,
                        alt_key_implementations_image: casestudy.alt_key_implementations_image,
                        results: casestudy.results,
                        results_image: casestudy.results_image,
                        alt_results_image: casestudy.alt_results_image,
                        status: casestudy.status,
                        createdAt: casestudy.createdAt,
                        updatedAt: casestudy.updatedAt,
                        message: 'Case study fetched successfully.',
                        error: false,
                    };
                }

                resp.status(200).json({
                    casestudy: casestudyData
                });
            } else {
                resp.status(200).json({
                    message: 'No record found!',
                    error: true
                });
            }
        } else {
            resp.status(200).json({
                message: 'casestudy ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.casestudysUpdateApi = async (req, resp, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occurred!",
                error: true
            });
        }

        const publicPath = path.join(__dirname, "../../../public/casestudy/");
        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        const form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {
            if (err) {
                return resp.status(500).json({
                    message: 'Error parsing the files',
                    error: true,
                    errorDetails: err
                });
            }

            const min = Math.ceil(111111);
            const max = Math.floor(9999999999);
            const new_number1 = Math.floor(Math.random() * (max - min)) + min;
            const new_number2 = Math.floor(Math.random() * (max - min)) + min;




            /////
            const new_number3 = Math.floor(Math.random() * (max - min)) + min;
            const new_number4 = Math.floor(Math.random() * (max - min)) + min;
            const new_number5 = Math.floor(Math.random() * (max - min)) + min;
            const new_number6 = Math.floor(Math.random() * (max - min)) + min;


            /////




            if (files.thumbnail_image && files.thumbnail_image.originalFilename) {
                const oldpaththumbnail_image = files.thumbnail_image.filepath;
                const thumbnail_imageExtension = path.extname(files.thumbnail_image.originalFilename).toLowerCase();
                const newfile_thumbnail_image = new_number1 + thumbnail_imageExtension;
                const newpaththumbnail_image = publicPath + newfile_thumbnail_image;

                fs.rename(oldpaththumbnail_image, newpaththumbnail_image, function (err) {
                    if (err) throw err;
                });

                fields.thumbnail_image = '/casestudy/' + newfile_thumbnail_image;
            } else {
                delete fields.thumbnail_image;
            }


            if (files.banner_image && files.banner_image.originalFilename) {
                const oldpathbanner_image = files.banner_image.filepath;
                const banner_imageExtension = path.extname(files.banner_image.originalFilename).toLowerCase();
                const newfile_banner_image = new_number2 + banner_imageExtension;
                const newpathbanner_image = publicPath + newfile_banner_image;

                fs.rename(oldpathbanner_image, newpathbanner_image, function (err) {
                    if (err) throw err;
                });

                fields.banner_image = '/casestudy/' + newfile_banner_image;
            } else {
                delete fields.banner_image;
            }





            ////
            if (files.casestudy_logo && files.casestudy_logo.originalFilename) {
                const oldpathcasestudy_logo = files.casestudy_logo.filepath;
                const casestudy_logoExtension = path.extname(files.casestudy_logo.originalFilename).toLowerCase();
                const newfile_casestudy_logo = new_number3 + casestudy_logoExtension;
                const newpathcasestudy_logo = publicPath + newfile_casestudy_logo;

                fs.rename(oldpathcasestudy_logo, newpathcasestudy_logo, function (err) {
                    if (err) throw err;
                });

                fields.casestudy_logo = '/casestudy/' + newfile_casestudy_logo;
            } else {
                delete fields.casestudy_logo;
            }


            if (files.key_challenges_banner_image && files.key_challenges_banner_image.originalFilename) {
                const oldpathkey_challenges_banner_image = files.key_challenges_banner_image.filepath;
                const key_challenges_banner_imageExtension = path.extname(files.key_challenges_banner_image.originalFilename).toLowerCase();
                const newfile_key_challenges_banner_image = new_number4 + key_challenges_banner_imageExtension;
                const newpathkey_challenges_banner_image = publicPath + newfile_key_challenges_banner_image;

                fs.rename(oldpathkey_challenges_banner_image, newpathkey_challenges_banner_image, function (err) {
                    if (err) throw err;
                });

                fields.key_challenges_banner_image = '/casestudy/' + newfile_key_challenges_banner_image;
            } else {
                delete fields.key_challenges_banner_image;
            }

            if (files.key_implementations_image && files.key_implementations_image.originalFilename) {
                const key_implementations_imageImage = files.key_implementations_image.filepath;
                const key_implementations_imageExtension = path.extname(files.key_implementations_image.originalFilename).toLowerCase();
                const newfile_key_implementations_image = new_number5 + key_implementations_imageExtension;
                const newpathSectionImage = publicPath + newfile_key_implementations_image;

                fs.rename(key_implementations_imageImage, newpathSectionImage, function (err) {
                    if (err) throw err;
                });

                fields.key_implementations_image = '/casestudy/' + newfile_key_implementations_image;
            } else {
                delete fields.key_implementations_image;
            }

            if (files.results_image && files.results_image.originalFilename) {
                const oldpathresults_image = files.results_image.filepath;
                const results_imageExtension = path.extname(files.results_image.originalFilename).toLowerCase();
                const newfile_results_image = new_number6 + results_imageExtension;
                const newpathresults_image = publicPath + newfile_results_image;

                fs.rename(oldpathresults_image, newpathresults_image, function (err) {
                    if (err) throw err;
                });

                fields.results_image = '/casestudy/' + newfile_results_image;
            } else {
                delete fields.results_image;
            }
            ////





            // fields.slug = slugify(fields.slug.toLowerCase());
            fields.slug = slugify(fields.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'));

            await db.casestudy.findByIdAndUpdate(req.params.id, fields)
                .then((result) => {
                    resp.status(200).json({
                        message: 'casestudy updated successfully',
                        error: false,
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong while updating casestudy!',
                        error: true,
                        errorDetails: err
                    });
                });
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
};



exports.casestudysDeleteApi = async (req, resp, next) => {
    try {
        var result = await db.casestudy.deleteOne({
            _id: req.body.casestudy_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'casestudy deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'casestudy not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}

exports.casestudysStatusChangeApi = async (req, resp, next) => {
    try {
        await db.casestudy.findByIdAndUpdate(req.params.id, {
                status: req.params.status
            })
            .then(async (result) => {
                errorMessage: null,
                req.flash('success', `New casestudy status updated successfully!`);
                resp.status(200).json('status updated successfully...');
            })
            .catch((err) => {
                //    throw new Error(err);
                //    const error = new Error(err);
                //    error.httpStatusCode = 500;
                //    return next(error);

                resp.status(500).send(err);
            });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}






//MEDIA FUNCTIONS START
exports.mediasApi = async (req, resp, next) => {
    try {
        var mediasData = [];

        // Fetch all medias
        var medias = await db.media.find().sort({
            createdAt: -1
        }).exec();

        if (medias.length > 0) {
            // for (var i = 0; i < medias.length; i++) {
            //     var media_category = await db.media_category.findOne({
            //         _id: medias[i].mediacategory_id
            //     }).exec();
            //     // var author = await db.author.findOne({
            //     //     _id: medias[i].author_id
            //     // }).exec();

            //     if (media_category) {
            //         mediasData.push({
            //             _id: medias[i]._id,
            //             mediacategory_id: medias[i].mediacategory_id,
            //             category_name: media_category.name,
            //             // author_id: medias[i].author_id,
            //             // author_name: author.name,
            //             title: medias[i].title,
            //             slug: medias[i].slug,
            //             country: medias[i].country,
            //             thumbnail_image: medias[i].thumbnail_image,
            //             banner_image: medias[i].banner_image,
            //             media_logo: medias[i].media_logo,
            //             short_description: medias[i].short_description,
            //             featured: medias[i].featured,
            //             introduction: medias[i].introduction,
            //             key_challenges: medias[i].key_challenges,
            //             key_challenges_banner_image: medias[i].key_challenges_banner_image,
            //             the_solution: medias[i].the_solution,
            //             key_implementations: medias[i].key_implementations,
            //             key_implementations_image: medias[i].key_implementations_image,
            //             results: medias[i].results,
            //             results_image: medias[i].results_image,
            //             status: medias[i].status,
            //             createdAt: medias[i].createdAt,
            //             updatedAt: medias[i].updatedAt,
            //             message: 'media listing page.',
            //             error: false,
            //         });
            //     }
            // }

            // Sort mediasData by createdAt in descending order
            // mediasData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            resp.status(200).json({
                medias: medias
            });
        } else {
            resp.status(200).json({
                message: 'No record found!',
                error: true
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}




exports.mediaStoreApi = async (req, resp, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occured!",
                error: true
            });
        }

        const publicPath = path.join(
            __dirname,
            "../../../public/media_news/"
        );

        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        // var image = "";
        // var banner_image = "";

        // var key_challenges_banner_image = "";
        // var key_implementations_image = "";
        // var results_image = "";
        var section_image = "";
        var thumbnail_image = "";



        var form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {

            const existingRecord = await db.media.findOne({
                slug: fields.slug.trim()
            });
            if (existingRecord) {
                return resp.status(200).json({
                    message: 'News url already exists',
                    error: true
                });
            }


            min = Math.ceil(111111);
            max = Math.floor(9999999999);
            var new_number1 = Math.floor(Math.random() * (max - min)) + min;
            var new_number2 = Math.floor(Math.random() * (max - min)) + min;
            // var new_number3 = Math.floor(Math.random() * (max - min)) + min;
            // var new_number4 = Math.floor(Math.random() * (max - min)) + min;
            // var new_number5 = Math.floor(Math.random() * (max - min)) + min;
            // var new_number6 = Math.floor(Math.random() * (max - min)) + min;




            if (files.thumbnail_image && files.section_image) {
                var oldpathImage = files.thumbnail_image.filepath;
                var newpathImage = publicPath + files.thumbnail_image.originalFilename;
                thumbnail_image = files.thumbnail_image.originalFilename;

                // var oldpathSectionImage = files.banner_image.filepath;
                // var newpathSectionImage = publicPath + files.banner_image.originalFilename;
                // banner_image = files.banner_image.originalFilename;





                // /////////

                // var oldpathkey_challenges_banner_image = files.key_challenges_banner_image.filepath;
                // var newpathkey_challenges_banner_image = publicPath + files.key_challenges_banner_image.originalFilename;
                // key_challenges_banner_image = files.key_challenges_banner_image.originalFilename;

                // var oldpathkey_implementations_image = files.key_implementations_image.filepath;
                // var newpathkey_implementations_image = publicPath + files.key_implementations_image.originalFilename;
                // key_implementations_image = files.key_implementations_image.originalFilename;

                // var oldpathresults_image = files.results_image.filepath;
                // var newpathresults_image = publicPath + files.results_image.originalFilename;
                // results_image = files.results_image.originalFilename;

                var oldpathsection_image = files.section_image.filepath;
                var newpathsection_image = publicPath + files.section_image.originalFilename;
                section_image = files.section_image.originalFilename;

                //////////////







                const imageExtension = path.extname(files.thumbnail_image.originalFilename).toLowerCase();
                // const imageSectionExtension = path.extname(files.banner_image.originalFilename).toLowerCase();





                // /////////
                // const key_challenges_banner_imageExtension = path.extname(files.key_challenges_banner_image.originalFilename).toLowerCase();
                // const key_implementations_imageExtension = path.extname(files.key_implementations_image.originalFilename).toLowerCase();
                // const results_imageExtension = path.extname(files.results_image.originalFilename).toLowerCase();
                const section_imageExtension = path.extname(files.section_image.originalFilename).toLowerCase();

                /////////





                newfile = new_number1 + imageExtension;
                // newfileSection = new_number2 + imageSectionExtension;




                // //////////
                // newfile_key_challenges_banner_image = new_number3 + key_challenges_banner_imageExtension;
                // newfile_key_implementations_image = new_number4 + key_implementations_imageExtension;
                // newfile_results_image = new_number5 + results_imageExtension;
                newfile_section_image = new_number2 + section_imageExtension;

                /////////





                newpathImage = publicPath + newfile;
                // newpathSectionImage = publicPath + newfileSection;




                // ///////////
                // newpath_key_challenges_banner_image = publicPath + newfile_key_challenges_banner_image;
                // newpath_key_implementations_image = publicPath + newfile_key_implementations_image;
                // newpath_results_image = publicPath + newfile_results_image;
                newpath_section_image = publicPath + newfile_section_image;

                //////////





                // console.log('newpathImage: ' + newpathImage);

                check = fs.existsSync(newpathImage);
                // check = fs.existsSync(newpathSectionImage);




                // //////////
                // check = fs.existsSync(newpath_key_challenges_banner_image);
                // check = fs.existsSync(newpath_key_implementations_image);
                // check = fs.existsSync(newpath_results_image);
                check = fs.existsSync(newpath_section_image);

                //////////




                fs.rename(oldpathImage, newpathImage, function (err) {
                    if (err) throw err;
                });

                // fs.rename(oldpathSectionImage, newpathSectionImage, function (err) {
                //     if (err) throw err;
                // });



                // //////////
                // fs.rename(oldpathkey_challenges_banner_image, newpath_key_challenges_banner_image, function (err) {
                //     if (err) throw err;
                // });
                // fs.rename(oldpathkey_implementations_image, newpath_key_implementations_image, function (err) {
                //     if (err) throw err;
                // });
                // fs.rename(oldpathresults_image, newpath_results_image, function (err) {
                //     if (err) throw err;
                // });
                fs.rename(oldpathsection_image, newpath_section_image, function (err) {
                    if (err) throw err;
                });
                /////////




            }

            // if(fields.tag1 != undefined){ fields.tag1 = fields.tag1 }
            // if(fields.tag2 != undefined){ fields.tag2 = fields.tag2 }
            // if(fields.tag3 != undefined){ fields.tag3 = fields.tag3 }
            // if(fields.tag4 != undefined){ fields.tag4 = fields.tag4 }
            // if(fields.tag5 != undefined){ fields.tag5 = fields.tag5 }

            // fields.slug = slugify(fields.slug.toLowerCase());
            // fields.slug = slugify(fields.title.toLowerCase().replace(/[^a-z0-9-]+/g, '-'));

            if (files.thumbnail_image && files.section_image) {
                fields.thumbnail_image = '/media_news/' + newfile;
                // fields.banner_image = '/media/'+newfileSection;



                // /////////////
                // fields.key_challenges_banner_image = '/media/'+newfile_key_challenges_banner_image;
                // fields.key_implementations_image = '/media/'+newfile_key_implementations_image;
                // fields.results_image = '/media/'+newfile_results_image;
                fields.section_image = '/media_news/' + newfile_section_image;

                /////////////
            }

            // fields.name = fields.name;
            // fields.description = fields.description;
            // fields.author_id = fields.author_id;
            // fields.category_id = fields.category_id;

            await new db.media(fields).save()
                .then(async (result) => {
                    resp.status(200).json({
                        message: 'media created successfully',
                        error: false,
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong while saving media!',
                        error: true,
                        errorDetails: err
                    });
                });
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.mediaEditApi = async (req, resp, next) => {
    try {
        if (req.params.media_id) {
            resp.status(200).json({
                media: await db.media.findOne({
                    _id: req.params.media_id
                }).exec(),
                // tags: await db.tag.find().exec(),
                // authors: await db.author.find().exec(),
                // categories: await db.media_category.find().exec(),
                message: 'media fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'media ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



// exports.casestudyDetailApi = async (req, resp, next) => {
//     try 
//     {
//         if(req.params.slug)
//         {

//         var casestudy = await db.casestudy.findOne({ slug: req.params.slug }).exec();

//             if(casestudy) 
//                 {
//                     var casestudy_category = await db.casestudy_category.findOne({
//                         _id: casestudy.casestudycategory_id
//                     }).exec();

//                     // var author = await db.author.findOne({
//                     //     _id: casestudy.author_id
//                     // }).exec();


//                     if (casestudy_category) {

//                         var casestudyData = {
//                             _id: casestudy._id,
//                             casestudycategory_id: casestudy.casestudycategory_id,
//                             category_name: casestudy_category.name,
//                             // author_id: casestudy.author_id,
//                             // author_name: author.name,
//                             title: casestudy.title,
//                             slug: casestudy.slug,
//                             country: casestudy.country,
//                             thumbnail_image: casestudy.thumbnail_image,
//                             banner_image: casestudy.banner_image,
//                             casestudy_logo: casestudy.casestudy_logo,
//                             short_description: casestudy.short_description,
//                             featured: casestudy.featured,
//                             introduction: casestudy.introduction,
//                             key_challenges: casestudy.key_challenges,
//                             key_challenges_banner_image: casestudy.key_challenges_banner_image,
//                             the_solution: casestudy.the_solution,
//                             key_implementations: casestudy.key_implementations,
//                             key_implementations_image: casestudy.key_implementations_image,
//                             results: casestudy.results,
//                             results_image: casestudy.results_image,
//                             status: casestudy.status,
//                             createdAt: casestudy.createdAt,
//                             updatedAt: casestudy.updatedAt,
//                             message: 'casestudy fetched successfully.',
//                             error: false,
//                         };
//                     }

//                 resp.status(200).json({casestudy: casestudyData});
//             } else {
//                 resp.status(200).json({
//                     message: 'No record found!',
//                     error: true
//                 });
//             }
//         }
//         else
//         {
//             resp.status(200).json({
//                 message: 'casestudy ID not found.',
//                 error: true,
//             });
//         }
//     } catch (err) {
//         resp.status(500).send('Internal Server Error');
//     }
// }


exports.mediaUpdateApi = async (req, resp, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occurred!",
                error: true
            });
        }

        const publicPath = path.join(__dirname, "../../../public/media_news/");
        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        const form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {
            if (err) {
                return resp.status(500).json({
                    message: 'Error parsing the files',
                    error: true,
                    errorDetails: err
                });
            }

            const min = Math.ceil(111111);
            const max = Math.floor(9999999999);
            const new_number1 = Math.floor(Math.random() * (max - min)) + min;
            const new_number2 = Math.floor(Math.random() * (max - min)) + min;




            if (files.thumbnail_image && files.thumbnail_image.originalFilename) {
                const oldpaththumbnail_image = files.thumbnail_image.filepath;
                const thumbnail_imageExtension = path.extname(files.thumbnail_image.originalFilename).toLowerCase();
                const newfile_thumbnail_image = new_number1 + thumbnail_imageExtension;
                const newpaththumbnail_image = publicPath + newfile_thumbnail_image;

                fs.rename(oldpaththumbnail_image, newpaththumbnail_image, function (err) {
                    if (err) throw err;
                });

                fields.thumbnail_image = '/media_news/' + newfile_thumbnail_image;
            } else {
                delete fields.thumbnail_image;
            }


            if (files.section_image && files.section_image.originalFilename) {
                const oldpathsection_image = files.section_image.filepath;
                const section_imageExtension = path.extname(files.section_image.originalFilename).toLowerCase();
                const newfile_section_image = new_number2 + section_imageExtension;
                const newpathsection_image = publicPath + newfile_section_image;

                fs.rename(oldpathsection_image, newpathsection_image, function (err) {
                    if (err) throw err;
                });

                fields.section_image = '/media_news/' + newfile_section_image;
            } else {
                delete fields.section_image;
            }




            // fields.slug = slugify(fields.slug.toLowerCase());
            // fields.slug = slugify(fields.title.toLowerCase().replace(/[^a-z0-9-]+/g, '-'));

            await db.media.findByIdAndUpdate(req.params.id, fields)
                .then((result) => {
                    resp.status(200).json({
                        message: 'media updated successfully',
                        error: false,
                        data: fields,
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong while updating media!',
                        error: true,
                        errorDetails: err
                    });
                });
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
};



exports.mediaDeleteApi = async (req, resp, next) => {
    try {
        var result = await db.media.deleteOne({
            _id: req.body.media_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'media deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'media not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}









//CLONE APP FUNCTIONS START


// exports.cloneAppViewApi = async (req, resp, next) => {



//     try {
//         // Fetch all data from each section collection
//         const section1 = await db.cloneapp_section1.find().exec();
//         const section2 = await db.cloneapp_section2.find().exec();
//         const section3 = await db.cloneapp_section3.find().exec();
//         const section4 = await db.cloneapp_section4.find().exec();
//         const section5 = await db.cloneapp_section5.find().exec();
//         const section6 = await db.cloneapp_section6.find().exec();
//         const section7 = await db.cloneapp_section7.find().exec();

//         // Combine all data by URL
//         const combinedData = {};

//         const addToCombinedData = (sectionData, sectionName) => {
//             sectionData.forEach(item => {
//                 const url = item.url;
//                 if (!combinedData[url]) {
//                     combinedData[url] = { url, sections: {} };
//                 }
//                 combinedData[url].sections[sectionName] = combinedData[url].sections[sectionName] || [];
//                 combinedData[url].sections[sectionName].push(item);
//             });
//         };

//         // Add data from all sections
//         addToCombinedData(section1, 'section1');
//         addToCombinedData(section2, 'section2');
//         addToCombinedData(section3, 'section3');
//         addToCombinedData(section4, 'section4');
//         addToCombinedData(section5, 'section5');
//         addToCombinedData(section6, 'section6');
//         addToCombinedData(section7, 'section7');

//         // Convert combined data to an array if needed
//         const result = Object.values(combinedData);

//         resp.status(200).json({
//             message: 'Data retrieved successfully.',
//             error: false,
//             data: result,
//         });
//     } catch (err) {
//         console.error('Error fetching clone app data:', err);
//         resp.status(500).json({
//             message: 'Internal Server Error',
//             error: true,
//             details: err.message,
//         });
//     }
// }


// exports.cloneAppViewApi = async (req, resp, next) => {
//     try {
//         // Fetch all data from each section collection
//         const section1 = await db.cloneapp_section1.find().exec();
//         const section2 = await db.cloneapp_section2.find().exec();
//         const section3 = await db.cloneapp_section3.find().exec();
//         const section4 = await db.cloneapp_section4.find().exec();
//         const section5 = await db.cloneapp_section5.find().exec();
//         const section6 = await db.cloneapp_section6.find().exec();
//         const section7 = await db.cloneapp_section7.find().exec();

//         // Combine all data by URL
//         const combinedData = {};

//         const addToCombinedData = (sectionData, sectionName, isSpecial = false) => {
//             sectionData.forEach(item => {
//                 const url = item.url;
//                 if (!combinedData[url]) {
//                     combinedData[url] = { url, sections: {} };
//                 }

//                 if (isSpecial && sectionName === 'section3') {
//                     // Special handling for section3
//                     if (!combinedData[url].sections[sectionName]) {
//                         combinedData[url].sections[sectionName] = { url, images: [] };
//                     }
//                     combinedData[url].sections[sectionName].images.push(item);
//                 } else {
//                     // Default handling
//                     combinedData[url].sections[sectionName] = combinedData[url].sections[sectionName] || [];
//                     combinedData[url].sections[sectionName].push(item);
//                 }
//             });
//         };

//         // Add data from all sections
//         addToCombinedData(section1, 'section1');
//         addToCombinedData(section2, 'section2');
//         addToCombinedData(section3, 'section3', true); // Mark as special handling for section3
//         addToCombinedData(section4, 'section4');
//         addToCombinedData(section5, 'section5');
//         addToCombinedData(section6, 'section6');
//         addToCombinedData(section7, 'section7');

//         // Convert combined data to an array if needed
//         const result = Object.values(combinedData);

//         resp.status(200).json({
//             message: 'Data retrieved successfully.',
//             error: false,
//             data: result,
//         });
//     } catch (err) {
//         console.error('Error fetching clone app data:', err);
//         resp.status(500).json({
//             message: 'Internal Server Error',
//             error: true,
//             details: err.message,
//         });
//     }
// }


exports.cloneAppViewApi = async (req, resp, next) => {
    try {
        // Fetch all data from each section collection
        const section1 = await db.cloneapp_section1.find().exec();
        const section2 = await db.cloneapp_section2.find().exec();
        const section3 = await db.cloneapp_section3.find().exec();
        const section4 = await db.cloneapp_section4.find().exec();
        const section5 = await db.cloneapp_section5.find().exec();
        const section6 = await db.cloneapp_section6.find().exec();
        const section7 = await db.cloneapp_section7.find().exec();

        // Combine all data by URL
        const combinedData = {};

        const addToCombinedData = (sectionData, sectionName, isSpecial = false) => {
            sectionData.forEach(item => {
                const url = item.url;
                if (!combinedData[url]) {
                    combinedData[url] = {
                        url,
                        sections: {}
                    };
                }

                if (isSpecial) {
                    // Special handling for specific sections
                    if (!combinedData[url].sections[sectionName]) {
                        combinedData[url].sections[sectionName] = {
                            url,
                            data: []
                        };
                    }
                    combinedData[url].sections[sectionName].data.push(item);
                } else {
                    // Default handling
                    combinedData[url].sections[sectionName] = combinedData[url].sections[sectionName] || [];
                    combinedData[url].sections[sectionName].push(item);
                }
            });
        };

        // Add data from all sections
        addToCombinedData(section1, 'section1');
        addToCombinedData(section2, 'section2');
        addToCombinedData(section3, 'section3', true); // Special handling for section3
        addToCombinedData(section4, 'section4');
        addToCombinedData(section5, 'section5');
        addToCombinedData(section6, 'section6');
        addToCombinedData(section7, 'section7', true); // Special handling for section7

        // Convert combined data to an array if needed
        const result = Object.values(combinedData);

        resp.status(200).json({
            message: 'Data retrieved successfully.',
            error: false,
            data: result,
        });
    } catch (err) {
        console.error('Error fetching clone app data:', err);
        resp.status(500).json({
            message: 'Internal Server Error',
            error: true,
            details: err.message,
        });
    }
}


exports.cloneAppViewSection1 = async (req, resp, next) => {
    try {
        // Fetch all records from cloneapp_section1
        const section1_data = await db.cloneapp_section1.find().exec();

        if (!section1_data.length) {
            return resp.status(404).json({
                message: 'No records found!',
                error: true,
            });
        }

        // Organize data by URL
        const dataByUrl = {};
        section1_data.forEach(record => {
            dataByUrl[record.url] = record; // Each URL will have a single record
        });

        resp.status(200).json({
            message: 'Section 1 data retrieved successfully.',
            error: false,
            data: dataByUrl,
        });
    } catch (err) {
        resp.status(500).json({
            message: 'Internal Server Error in section 1',
            error: true,
            details: err.message,
        });
    }
}


exports.cloneAppViewSection2 = async (req, resp, next) => {
    try {
        // Fetch all records from cloneapp_section2
        const section2_data = await db.cloneapp_section2.find().exec();

        if (!section2_data.length) {
            return resp.status(404).json({
                message: 'No records found in section 2!',
                error: true,
            });
        }

        // Organize data by URL
        const dataByUrl = {};
        section2_data.forEach(record => {
            dataByUrl[record.url] = record; // Each URL will have a single record
        });

        resp.status(200).json({
            message: 'Section 2 data retrieved successfully.',
            error: false,
            data: dataByUrl,
        });
    } catch (err) {
        resp.status(500).json({
            message: 'Internal Server Error in section 2',
            error: true,
            details: err.message,
        });
    }
}


exports.cloneAppViewSection3 = async (req, resp, next) => {
    try {
        // Fetch all records from cloneapp_section3
        const section3_data = await db.cloneapp_section3.find().exec();

        if (!section3_data.length) {
            return resp.status(404).json({
                message: 'No records found in section 3!',
                error: true,
            });
        }

        // Organize data by URL
        const dataByUrl = {};
        section3_data.forEach(record => {
            dataByUrl[record.url] = record; // Each URL will have a single record
        });

        resp.status(200).json({
            message: 'Section 3 data retrieved successfully.',
            error: false,
            data: dataByUrl,
        });
    } catch (err) {
        resp.status(500).json({
            message: 'Internal Server Error in section 3',
            error: true,
            details: err.message,
        });
    }
}


exports.cloneAppViewSection4 = async (req, resp, next) => {
    try {
        // Fetch all records from cloneapp_section4
        const section4_data = await db.cloneapp_section4.find().exec();

        if (!section4_data.length) {
            return resp.status(404).json({
                message: 'No records found in section 4!',
                error: true,
            });
        }

        // Organize data by URL
        const dataByUrl = {};
        section4_data.forEach(record => {
            dataByUrl[record.url] = record; // Each URL will have a single record
        });

        resp.status(200).json({
            message: 'Section 4 data retrieved successfully.',
            error: false,
            data: dataByUrl,
        });
    } catch (err) {
        resp.status(500).json({
            message: 'Internal Server Error in section 4',
            error: true,
            details: err.message,
        });
    }
}


exports.cloneAppViewSection5 = async (req, resp, next) => {
    try {
        // Fetch all records from cloneapp_section5
        const section5_data = await db.cloneapp_section5.find().exec();

        if (!section5_data.length) {
            return resp.status(404).json({
                message: 'No records found in section 5!',
                error: true,
            });
        }

        // Organize data by URL
        const dataByUrl = {};
        section5_data.forEach(record => {
            dataByUrl[record.url] = record; // Each URL will have a single record
        });

        resp.status(200).json({
            message: 'Section 5 data retrieved successfully.',
            error: false,
            data: dataByUrl,
        });
    } catch (err) {
        resp.status(500).json({
            message: 'Internal Server Error in section 5',
            error: true,
            details: err.message,
        });
    }
}


exports.cloneAppViewSection6 = async (req, resp, next) => {
    try {
        // Fetch all records from cloneapp_section6
        const section6_data = await db.cloneapp_section6.find().exec();

        if (!section6_data.length) {
            return resp.status(404).json({
                message: 'No records found in section 6!',
                error: true,
            });
        }

        // Organize data by URL
        const dataByUrl = {};
        section6_data.forEach(record => {
            dataByUrl[record.url] = record; // Each URL will have a single record
        });

        resp.status(200).json({
            message: 'Section 6 data retrieved successfully.',
            error: false,
            data: dataByUrl,
        });
    } catch (err) {
        resp.status(500).json({
            message: 'Internal Server Error in section 6',
            error: true,
            details: err.message,
        });
    }
}


// exports.cloneAppViewSection7 = async (req, resp, next) => {
//     try {
//         // Fetch all records from cloneapp_section7
//         const section7_data = await db.cloneapp_section7.find().exec();

//         if (!section7_data.length) {
//             return resp.status(404).json({
//                 message: 'No records found in section 7!',
//                 error: true,
//             });
//         }

//         // Organize data by URL
//         const dataByUrl = {};
//         section7_data.forEach(record => {
//             dataByUrl[record.url] = record; // Each URL will have a single record
//         });

//         resp.status(200).json({
//             message: 'Section 7 data retrieved successfully.',
//             error: false,
//             data: dataByUrl,
//         });
//     } catch (err) {
//         resp.status(500).json({
//             message: 'Internal Server Error in section 7',
//             error: true,
//             details: err.message,
//         });
//     }
// }


exports.cloneAppViewSection7 = async (req, resp, next) => {
    try {
        // Fetch all records from cloneapp_section7
        const section7Data = await db.cloneapp_section7.find().exec();

        if (!section7Data.length) {
            return resp.status(404).json({
                message: 'No records found in section 7!',
                error: true,
            });
        }

        // Group data by URL in the desired format
        const section7 = section7Data.reduce((result, record) => {
            const url = record.url;

            // Initialize a new object for the URL if it doesn't exist
            if (!result[url]) {
                result[url] = {
                    url: url,
                    data: [],
                };
            }

            // Push the record's data into the `data` array
            result[url].data.push({
                _id: record._id,
                question: record.question,
                answer: record.answer,
                createdAt: record.createdAt,
                updatedAt: record.updatedAt,
            });

            return result;
        }, {});

        // Return the final response
        resp.status(200).json({
            message: 'Section 7 data retrieved successfully.',
            error: false,
            section7, // Output structured as desired
        });
    } catch (err) {
        resp.status(500).json({
            message: 'Internal Server Error in section 7',
            error: true,
            details: err.message,
        });
    }
};







// exports.mediasApi = async (req, resp, next) => {
//     try {
//         var mediasData = [];

//         // Fetch all medias
//         var medias = await db.media.find().exec();

//         if (medias.length > 0) {
//             // for (var i = 0; i < medias.length; i++) {
//             //     var media_category = await db.media_category.findOne({
//             //         _id: medias[i].mediacategory_id
//             //     }).exec();
//             //     // var author = await db.author.findOne({
//             //     //     _id: medias[i].author_id
//             //     // }).exec();

//             //     if (media_category) {
//             //         mediasData.push({
//             //             _id: medias[i]._id,
//             //             mediacategory_id: medias[i].mediacategory_id,
//             //             category_name: media_category.name,
//             //             // author_id: medias[i].author_id,
//             //             // author_name: author.name,
//             //             title: medias[i].title,
//             //             slug: medias[i].slug,
//             //             country: medias[i].country,
//             //             thumbnail_image: medias[i].thumbnail_image,
//             //             banner_image: medias[i].banner_image,
//             //             media_logo: medias[i].media_logo,
//             //             short_description: medias[i].short_description,
//             //             featured: medias[i].featured,
//             //             introduction: medias[i].introduction,
//             //             key_challenges: medias[i].key_challenges,
//             //             key_challenges_banner_image: medias[i].key_challenges_banner_image,
//             //             the_solution: medias[i].the_solution,
//             //             key_implementations: medias[i].key_implementations,
//             //             key_implementations_image: medias[i].key_implementations_image,
//             //             results: medias[i].results,
//             //             results_image: medias[i].results_image,
//             //             status: medias[i].status,
//             //             createdAt: medias[i].createdAt,
//             //             updatedAt: medias[i].updatedAt,
//             //             message: 'media listing page.',
//             //             error: false,
//             //         });
//             //     }
//             // }

//             // Sort mediasData by createdAt in descending order
//             // mediasData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

//             resp.status(200).json({ medias: medias });
//         } else {
//             resp.status(200).json({
//                 message: 'No record found!',
//                 error: true
//             });
//         }
//     } catch (err) {
//         resp.status(500).send('Internal Server Error');
//     }
// }


// In apiController.js
exports.cloneAppStoreApi = async (req, resp, next) => {
    try {

        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occured!",
                error: true
            });
        }

        const publicPath = path.join(
            __dirname,
            "../../../public/cloneapp/"
        );

        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        var image = "";
        var box_icon1 = "";
        var box_icon2 = "";
        var box_icon3 = "";




        var form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {




            if (fields.section_name) {
                if (fields.section_name == "section1") {

                    var section1_url = await db.cloneapp_section1.findOne({
                        url: fields.url
                    }).exec();

                    if (section1_url) { // Check if the URL exist
                        return resp.status(404).json({
                            message: 'This url is already exist in section 1!',
                            error: true,
                        });
                    }


                    //FOR IMAGE UPLOAD START
                    min = Math.ceil(111111);
                    max = Math.floor(9999999999);
                    var new_number = Math.floor(Math.random() * (max - min)) + min;

                    if (files.image) {
                        var oldpath_image = files.image.filepath;
                        var newpath_image = publicPath + files.image.originalFilename;
                        image = files.image.originalFilename;

                        const image_Extension = path.extname(files.image.originalFilename).toLowerCase();

                        newfile_image = new_number + image_Extension;

                        newpath_image = publicPath + newfile_image;

                        check = fs.existsSync(newpath_image);

                        fs.rename(oldpath_image, newpath_image, function (err) {
                            if (err) throw err;
                        });


                        fields.image = '/cloneapp/' + newfile_image;
                    }
                    //FOR IMAGE UPLOAD START



                    await new db.cloneapp_section1(fields).save()
                        .then((result) => {
                            resp.status(200).json({
                                message: 'Section 1 created successfully.',
                                error: false
                            });
                        })
                        .catch((err) => {
                            resp.status(500).json({
                                message: 'Something went wrong in section 1!',
                                error: true,
                                errorDetails: err
                            });
                        });
                } else if (fields.section_name == "section2") {

                    var section2_url = await db.cloneapp_section2.findOne({
                        url: fields.url
                    }).exec();

                    if (section2_url) { // Check if the URL exist
                        return resp.status(404).json({
                            message: 'This url is already exist in section 2!',
                            error: true,
                        });
                    }


                    //FOR IMAGE UPLOAD START
                    min = Math.ceil(111111);
                    max = Math.floor(9999999999);
                    var new_number = Math.floor(Math.random() * (max - min)) + min;
                    var new_number2 = Math.floor(Math.random() * (max - min)) + min;
                    var new_number3 = Math.floor(Math.random() * (max - min)) + min;



                    if (files.box_icon1) {
                        var oldpath_box_icon1 = files.box_icon1.filepath;
                        var newpath_box_icon1 = publicPath + files.box_icon1.originalFilename;
                        box_icon1 = files.box_icon1.originalFilename;

                        const box_icon1_Extension = path.extname(files.box_icon1.originalFilename).toLowerCase();

                        newfile_box_icon1 = new_number + box_icon1_Extension;

                        newpath_box_icon1 = publicPath + newfile_box_icon1;

                        check = fs.existsSync(newpath_box_icon1);

                        fs.rename(oldpath_box_icon1, newpath_box_icon1, function (err) {
                            if (err) throw err;
                        });


                        fields.box_icon1 = '/cloneapp/' + newfile_box_icon1;
                    }


                    if (files.box_icon2) {
                        var oldpath_box_icon2 = files.box_icon2.filepath;
                        var newpath_box_icon2 = publicPath + files.box_icon2.originalFilename;
                        box_icon2 = files.box_icon2.originalFilename;

                        const box_icon2_Extension = path.extname(files.box_icon2.originalFilename).toLowerCase();

                        newfile_box_icon2 = new_number2 + box_icon2_Extension;

                        newpath_box_icon2 = publicPath + newfile_box_icon2;

                        check = fs.existsSync(newpath_box_icon2);

                        fs.rename(oldpath_box_icon2, newpath_box_icon2, function (err) {
                            if (err) throw err;
                        });


                        fields.box_icon2 = '/cloneapp/' + newfile_box_icon2;
                    }


                    if (files.box_icon3) {
                        var oldpath_box_icon3 = files.box_icon3.filepath;
                        var newpath_box_icon3 = publicPath + files.box_icon3.originalFilename;
                        box_icon3 = files.box_icon3.originalFilename;

                        const box_icon3_Extension = path.extname(files.box_icon3.originalFilename).toLowerCase();

                        newfile_box_icon3 = new_number3 + box_icon3_Extension;

                        newpath_box_icon3 = publicPath + newfile_box_icon3;

                        check = fs.existsSync(newpath_box_icon3);

                        fs.rename(oldpath_box_icon3, newpath_box_icon3, function (err) {
                            if (err) throw err;
                        });


                        fields.box_icon3 = '/cloneapp/' + newfile_box_icon3;
                    }
                    //FOR IMAGE UPLOAD START



                    await new db.cloneapp_section2(fields).save()
                        .then((result) => {
                            resp.status(200).json({
                                message: 'Section 2 created successfully.',
                                error: false
                            });
                        })
                        .catch((err) => {
                            resp.status(500).json({
                                message: 'Something went wrong in section 2!',
                                error: true,
                                errorDetails: err
                            });
                        });
                } else if (fields.section_name == "section3") {

                    try {

                        var section3_url = await db.cloneapp_section3.findOne({
                            url: fields.url
                        }).exec();

                        if (section3_url) { // Check if the URL exist
                            return resp.status(404).json({
                                message: 'This url is already exist in section 3!',
                                error: true,
                            });
                        }


                        const section3Collection = db.cloneapp_section3;

                        // Check and log the uploaded files and fields
                        console.log("Uploaded files:", files);
                        console.log("Fields:", fields);

                        // Extract the URL from fields
                        const {
                            url
                        } = fields; // Ensure `url` is passed in the request
                        if (!url) {
                            return resp.status(400).json({
                                message: 'URL is required.',
                                error: true,
                            });
                        }

                        // Extract file objects into an array
                        const fileEntries = Object.values(files); // Convert `files` object into an array
                        if (fileEntries.length === 0) {
                            return resp.status(400).json({
                                message: 'No images provided.',
                                error: true,
                            });
                        }

                        // Delete existing images associated with the provided URL
                        const existingRecords = await section3Collection.find({
                            url
                        }); // Fetch records with the same URL
                        existingRecords.forEach(record => {
                            if (record.image) {
                                const oldImagePath = path.join(publicPath, record.image);
                                if (fs.existsSync(oldImagePath)) {
                                    fs.unlinkSync(oldImagePath); // Delete old image
                                }
                            }
                        });
                        await section3Collection.deleteMany({
                            url
                        }); // Remove entries with the same URL

                        // Save new images
                        const savedImages = [];
                        for (const imageFile of fileEntries) {
                            const min = Math.ceil(111111);
                            const max = Math.floor(9999999999);
                            const newNumber = Math.floor(Math.random() * (max - min)) + min;

                            const imageExtension = path.extname(imageFile.originalFilename).toLowerCase();
                            const newImageName = `${newNumber}${imageExtension}`;
                            const newImagePath = path.join(publicPath, newImageName);

                            fs.renameSync(imageFile.filepath, newImagePath); // Move uploaded file

                            const imageUrl = `/cloneapp/${newImageName}`;
                            savedImages.push({
                                url,
                                image: imageUrl
                            }); // Include the `url` here
                        }

                        // Insert new image records into MongoDB
                        await section3Collection.insertMany(savedImages);

                        return resp.status(200).json({
                            message: 'Section 3 images updated successfully.',
                            error: false,
                            data: savedImages,
                        });
                    } catch (err) {
                        console.error('Error updating Section 3 images:', err);
                        return resp.status(500).json({
                            message: 'Error updating Section 3 images.',
                            error: true,
                            details: err.message,
                        });
                    }

                } else if (fields.section_name == "section4") {

                    var section4_url = await db.cloneapp_section4.findOne({
                        url: fields.url
                    }).exec();

                    if (section4_url) { // Check if the URL exist
                        return resp.status(404).json({
                            message: 'This url is already exist in section 4!',
                            error: true,
                        });
                    }


                    //FOR IMAGE UPLOAD START
                    min = Math.ceil(111111);
                    max = Math.floor(9999999999);
                    var new_number = Math.floor(Math.random() * (max - min)) + min;
                    var new_number2 = Math.floor(Math.random() * (max - min)) + min;
                    var new_number3 = Math.floor(Math.random() * (max - min)) + min;
                    var new_number4 = Math.floor(Math.random() * (max - min)) + min;
                    var new_number5 = Math.floor(Math.random() * (max - min)) + min;
                    var new_number6 = Math.floor(Math.random() * (max - min)) + min;
                    var new_number7 = Math.floor(Math.random() * (max - min)) + min;
                    var new_number8 = Math.floor(Math.random() * (max - min)) + min;




                    if (files.box_icon1) {
                        var oldpath_box_icon1 = files.box_icon1.filepath;
                        var newpath_box_icon1 = publicPath + files.box_icon1.originalFilename;
                        box_icon1 = files.box_icon1.originalFilename;

                        const box_icon1_Extension = path.extname(files.box_icon1.originalFilename).toLowerCase();

                        newfile_box_icon1 = new_number + box_icon1_Extension;

                        newpath_box_icon1 = publicPath + newfile_box_icon1;

                        check = fs.existsSync(newpath_box_icon1);

                        fs.rename(oldpath_box_icon1, newpath_box_icon1, function (err) {
                            if (err) throw err;
                        });


                        fields.box_icon1 = '/cloneapp/' + newfile_box_icon1;
                    }


                    if (files.box_icon2) {
                        var oldpath_box_icon2 = files.box_icon2.filepath;
                        var newpath_box_icon2 = publicPath + files.box_icon2.originalFilename;
                        box_icon2 = files.box_icon2.originalFilename;

                        const box_icon2_Extension = path.extname(files.box_icon2.originalFilename).toLowerCase();

                        newfile_box_icon2 = new_number2 + box_icon2_Extension;

                        newpath_box_icon2 = publicPath + newfile_box_icon2;

                        check = fs.existsSync(newpath_box_icon2);

                        fs.rename(oldpath_box_icon2, newpath_box_icon2, function (err) {
                            if (err) throw err;
                        });


                        fields.box_icon2 = '/cloneapp/' + newfile_box_icon2;
                    }


                    if (files.box_icon3) {
                        var oldpath_box_icon3 = files.box_icon3.filepath;
                        var newpath_box_icon3 = publicPath + files.box_icon3.originalFilename;
                        box_icon3 = files.box_icon3.originalFilename;

                        const box_icon3_Extension = path.extname(files.box_icon3.originalFilename).toLowerCase();

                        newfile_box_icon3 = new_number3 + box_icon3_Extension;

                        newpath_box_icon3 = publicPath + newfile_box_icon3;

                        check = fs.existsSync(newpath_box_icon3);

                        fs.rename(oldpath_box_icon3, newpath_box_icon3, function (err) {
                            if (err) throw err;
                        });


                        fields.box_icon3 = '/cloneapp/' + newfile_box_icon3;
                    }


                    if (files.box_icon4) {
                        var oldpath_box_icon4 = files.box_icon4.filepath;
                        var newpath_box_icon4 = publicPath + files.box_icon4.originalFilename;
                        box_icon4 = files.box_icon4.originalFilename;

                        const box_icon4_Extension = path.extname(files.box_icon4.originalFilename).toLowerCase();

                        newfile_box_icon4 = new_number4 + box_icon4_Extension;

                        newpath_box_icon4 = publicPath + newfile_box_icon4;

                        check = fs.existsSync(newpath_box_icon4);

                        fs.rename(oldpath_box_icon4, newpath_box_icon4, function (err) {
                            if (err) throw err;
                        });


                        fields.box_icon4 = '/cloneapp/' + newfile_box_icon4;
                    }


                    if (files.box_icon5) {
                        var oldpath_box_icon5 = files.box_icon5.filepath;
                        var newpath_box_icon5 = publicPath + files.box_icon5.originalFilename;
                        box_icon5 = files.box_icon5.originalFilename;

                        const box_icon5_Extension = path.extname(files.box_icon5.originalFilename).toLowerCase();

                        newfile_box_icon5 = new_number5 + box_icon5_Extension;

                        newpath_box_icon5 = publicPath + newfile_box_icon5;

                        check = fs.existsSync(newpath_box_icon5);

                        fs.rename(oldpath_box_icon5, newpath_box_icon5, function (err) {
                            if (err) throw err;
                        });


                        fields.box_icon5 = '/cloneapp/' + newfile_box_icon5;
                    }


                    if (files.box_icon6) {
                        var oldpath_box_icon6 = files.box_icon6.filepath;
                        var newpath_box_icon6 = publicPath + files.box_icon6.originalFilename;
                        box_icon6 = files.box_icon6.originalFilename;

                        const box_icon6_Extension = path.extname(files.box_icon6.originalFilename).toLowerCase();

                        newfile_box_icon6 = new_number6 + box_icon6_Extension;

                        newpath_box_icon6 = publicPath + newfile_box_icon6;

                        check = fs.existsSync(newpath_box_icon6);

                        fs.rename(oldpath_box_icon6, newpath_box_icon6, function (err) {
                            if (err) throw err;
                        });


                        fields.box_icon6 = '/cloneapp/' + newfile_box_icon6;
                    }


                    if (files.box_icon7) {
                        var oldpath_box_icon7 = files.box_icon7.filepath;
                        var newpath_box_icon7 = publicPath + files.box_icon7.originalFilename;
                        box_icon7 = files.box_icon7.originalFilename;

                        const box_icon7_Extension = path.extname(files.box_icon7.originalFilename).toLowerCase();

                        newfile_box_icon7 = new_number7 + box_icon7_Extension;

                        newpath_box_icon7 = publicPath + newfile_box_icon7;

                        check = fs.existsSync(newpath_box_icon7);

                        fs.rename(oldpath_box_icon7, newpath_box_icon7, function (err) {
                            if (err) throw err;
                        });


                        fields.box_icon7 = '/cloneapp/' + newfile_box_icon7;
                    }


                    if (files.box_icon8) {
                        var oldpath_box_icon8 = files.box_icon8.filepath;
                        var newpath_box_icon8 = publicPath + files.box_icon8.originalFilename;
                        box_icon8 = files.box_icon8.originalFilename;

                        const box_icon8_Extension = path.extname(files.box_icon8.originalFilename).toLowerCase();

                        newfile_box_icon8 = new_number8 + box_icon8_Extension;

                        newpath_box_icon8 = publicPath + newfile_box_icon8;

                        check = fs.existsSync(newpath_box_icon8);

                        fs.rename(oldpath_box_icon8, newpath_box_icon8, function (err) {
                            if (err) throw err;
                        });


                        fields.box_icon8 = '/cloneapp/' + newfile_box_icon8;
                    }
                    //FOR IMAGE UPLOAD START



                    await new db.cloneapp_section4(fields).save()
                        .then((result) => {
                            resp.status(200).json({
                                message: 'Section 4 created successfully.',
                                error: false
                            });
                        })
                        .catch((err) => {
                            resp.status(500).json({
                                message: 'Something went wrong in section 4!',
                                error: true,
                                errorDetails: err
                            });
                        });
                    // resp.status(200).json({
                    //     message: 'Section 4 created successfully.',
                    //     error: false
                    // });
                } else if (fields.section_name == "section5") {

                    var section5_url = await db.cloneapp_section5.findOne({
                        url: fields.url
                    }).exec();

                    if (section5_url) { // Check if the URL exist
                        return resp.status(404).json({
                            message: 'This url is already exist in section 5!',
                            error: true,
                        });
                    }


                    //FOR IMAGE UPLOAD START
                    min = Math.ceil(111111);
                    max = Math.floor(9999999999);
                    var new_number = Math.floor(Math.random() * (max - min)) + min;

                    if (files.image) {
                        var oldpath_image = files.image.filepath;
                        var newpath_image = publicPath + files.image.originalFilename;
                        image = files.image.originalFilename;

                        const image_Extension = path.extname(files.image.originalFilename).toLowerCase();

                        newfile_image = new_number + image_Extension;

                        newpath_image = publicPath + newfile_image;

                        check = fs.existsSync(newpath_image);

                        fs.rename(oldpath_image, newpath_image, function (err) {
                            if (err) throw err;
                        });


                        fields.image = '/cloneapp/' + newfile_image;
                    }
                    //FOR IMAGE UPLOAD START



                    await new db.cloneapp_section5(fields).save()
                        .then((result) => {
                            resp.status(200).json({
                                message: 'Section 5 created successfully.',
                                error: false
                            });
                        })
                        .catch((err) => {
                            resp.status(500).json({
                                message: 'Something went wrong in section 5!',
                                error: true,
                                errorDetails: err
                            });
                        });
                } else if (fields.section_name == "section6") {

                    var section6_url = await db.cloneapp_section6.findOne({
                        url: fields.url
                    }).exec();

                    if (section6_url) { // Check if the URL exist
                        return resp.status(404).json({
                            message: 'This url is already exist in section 6!',
                            error: true,
                        });
                    }


                    //FOR IMAGE UPLOAD START
                    min = Math.ceil(111111);
                    max = Math.floor(9999999999);
                    var new_number = Math.floor(Math.random() * (max - min)) + min;

                    if (files.image) {
                        var oldpath_image = files.image.filepath;
                        var newpath_image = publicPath + files.image.originalFilename;
                        image = files.image.originalFilename;

                        const image_Extension = path.extname(files.image.originalFilename).toLowerCase();

                        newfile_image = new_number + image_Extension;

                        newpath_image = publicPath + newfile_image;

                        check = fs.existsSync(newpath_image);

                        fs.rename(oldpath_image, newpath_image, function (err) {
                            if (err) throw err;
                        });


                        fields.image = '/cloneapp/' + newfile_image;
                    }
                    //FOR IMAGE UPLOAD START



                    await new db.cloneapp_section6(fields).save()
                        .then((result) => {
                            resp.status(200).json({
                                message: 'Section 6 created successfully.',
                                error: false
                            });
                        })
                        .catch((err) => {
                            resp.status(500).json({
                                message: 'Something went wrong in section 6!',
                                error: true,
                                errorDetails: err
                            });
                        });
                } else if (fields.section_name == "section7") {

                    try {
                        var section7_url = await db.cloneapp_section7.findOne({
                            url: fields.url
                        }).exec();

                        if (section7_url) { // Check if the URL exist
                            return resp.status(404).json({
                                message: 'This url is already exist in section 7!',
                                error: true,
                            });
                        }


                        const {
                            url,
                            section_name,
                            ...rest
                        } = fields;

                        // Validate input
                        if (!url) {
                            return resp.status(400).json({
                                message: 'URL is required.',
                                error: true,
                            });
                        }


                        // Extract and organize data from form-data
                        const data = [];
                        for (const key in rest) {
                            const match = key.match(/^data\[(\d+)\]\[(question|answer)\]$/); // Match keys like data[0][question]
                            if (match) {
                                const index = parseInt(match[1], 10); // Extract the index (e.g., 0, 1, 2)
                                const field = match[2]; // Extract the field name (e.g., question or answer)
                                data[index] = data[index] || {}; // Initialize the object if not already
                                data[index][field] = rest[key]; // Assign the value to the field
                            }
                        }

                        // Validate the parsed data
                        if (!data.length || data.some(item => !item.question || !item.answer)) {
                            return resp.status(400).json({
                                message: 'Data should be an array of valid question-answer pairs.',
                                error: true,
                            });
                        }

                        // Prepare the data for insertion
                        const entries = data.map(item => ({
                            url,
                            question: item.question || null,
                            answer: item.answer || null,
                        }));

                        // Insert multiple records
                        await db.cloneapp_section7.insertMany(entries);

                        return resp.status(200).json({
                            message: 'Questions and answers saved successfully.',
                            error: false,
                            data: entries, // Optional: Return saved entries for confirmation
                        });
                    } catch (err) {
                        console.error('Error saving questions and answers:', err);
                        return resp.status(500).json({
                            message: 'Error saving data.',
                            error: true,
                            details: err.message,
                        });
                    }
                } else {
                    resp.status(200).json({
                        message: 'Section name not matched.',
                        error: true
                    });
                }

            } else {
                resp.status(200).json({
                    message: 'Section name not found.',
                    error: true,
                });
            }
        });

    } catch (err) {
        console.error('Error in API:', err);
        return resp.status(500).json({
            error: true,
            details: err.message,
        });
    }
}




exports.cloneAppUpdateApi = async (req, resp, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Validation errors occurred!",
                error: true,
            });
        }

        const publicPath = path.join(__dirname, "../../../public/cloneapp/");
        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        var form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {
            if (err) {
                return resp.status(500).json({
                    message: "Error parsing the form data.",
                    error: true,
                    details: err.message,
                });
            }

            if (!fields.section_name || !fields.url) {
                return resp.status(400).json({
                    message: "Section name and URL are required.",
                    error: true,
                });
            }

            const sectionName = fields.section_name;
            const url = fields.url;
            const collections = {
                section1: db.cloneapp_section1,
                section2: db.cloneapp_section2,
                section3: db.cloneapp_section3,
                section4: db.cloneapp_section4,
                section5: db.cloneapp_section5,
                section6: db.cloneapp_section6,
                section7: db.cloneapp_section7,
            };

            const selectedCollection = collections[sectionName];
            if (!selectedCollection) {
                return resp.status(400).json({
                    message: "Invalid section name.",
                    error: true,
                });
            }

            // Find the existing record
            const existingRecord = await selectedCollection.findOne({
                url
            }).exec();
            if (!existingRecord) {
                return resp.status(404).json({
                    message: `No record found for URL in ${sectionName}.`,
                    error: true,
                });
            }

            // Handle file uploads and update fields
            const updatedFields = {
                ...fields
            };
            for (const key in files) {
                if (files.hasOwnProperty(key)) {
                    const file = files[key];
                    const fileExtension = path.extname(file.originalFilename).toLowerCase();
                    const newFileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}${fileExtension}`;
                    const newFilePath = path.join(publicPath, newFileName);

                    fs.renameSync(file.filepath, newFilePath); // Move the uploaded file
                    updatedFields[key] = `/cloneapp/${newFileName}`;
                }
            }

            // Update the record in the database
            await selectedCollection.updateOne({
                url
            }, {
                $set: updatedFields
            });

            return resp.status(200).json({
                message: `${sectionName} updated successfully.`,
                error: false,
            });
        });
    } catch (err) {
        console.error("Error in Update API:", err);
        return resp.status(500).json({
            message: "Internal server error.",
            error: true,
            details: err.message,
        });
    }
}


exports.replaceSection3ImagesApi = async (req, resp) => {
    try {

        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occured!",
                error: true
            });
        }

        const publicPath = path.join(
            __dirname,
            "../../../public/cloneapp/"
        );

        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        var image = "";

        var form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {

            if (fields.section_name) {
                try {
                    const section3Collection = db.cloneapp_section3;

                    // Check and log the uploaded files and fields
                    console.log("Uploaded files:", files);
                    console.log("Fields:", fields);

                    // Extract the URL from fields
                    const {
                        url
                    } = fields; // Ensure `url` is passed in the request
                    if (!url) {
                        return resp.status(400).json({
                            message: 'URL is required.',
                            error: true,
                        });
                    }

                    // Extract file objects into an array
                    const fileEntries = Object.values(files); // Convert `files` object into an array
                    if (fileEntries.length === 0) {
                        return resp.status(400).json({
                            message: 'No images provided.',
                            error: true,
                        });
                    }

                    // Delete existing images associated with the provided URL
                    const existingRecords = await section3Collection.find({
                        url
                    }); // Fetch records with the same URL
                    existingRecords.forEach(record => {
                        if (record.image) {
                            const oldImagePath = path.join(publicPath, record.image);
                            if (fs.existsSync(oldImagePath)) {
                                fs.unlinkSync(oldImagePath); // Delete old image
                            }
                        }
                    });
                    await section3Collection.deleteMany({
                        url
                    }); // Remove entries with the same URL

                    // Save new images
                    const savedImages = [];
                    for (const imageFile of fileEntries) {
                        const min = Math.ceil(111111);
                        const max = Math.floor(9999999999);
                        const newNumber = Math.floor(Math.random() * (max - min)) + min;

                        const imageExtension = path.extname(imageFile.originalFilename).toLowerCase();
                        const newImageName = `${newNumber}${imageExtension}`;
                        const newImagePath = path.join(publicPath, newImageName);

                        fs.renameSync(imageFile.filepath, newImagePath); // Move uploaded file

                        const imageUrl = `/cloneapp/${newImageName}`;
                        savedImages.push({
                            url,
                            image: imageUrl
                        }); // Include the `url` here
                    }

                    // Insert new image records into MongoDB
                    await section3Collection.insertMany(savedImages);

                    return resp.status(200).json({
                        message: 'Section 3 images updated successfully.',
                        error: false,
                        data: savedImages,
                    });
                } catch (err) {
                    console.error('Error updating Section 3 images:', err);
                    return resp.status(500).json({
                        message: 'Error updating Section 3 images.',
                        error: true,
                        details: err.message,
                    });
                }
            } else {
                resp.status(200).json({
                    message: 'Section name not found.',
                    error: true,
                });
            }
        });

    } catch (err) {
        console.error('Error in API:', err);
        return resp.status(500).json({
            error: true,
            details: err.message,
        });
    }
}


exports.replaceSection7Api = async (req, resp) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occured!",
                error: true
            });
        }



        var form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {


            const {
                url,
                section_name,
                ...rest
            } = fields;

            // Validate input
            if (!url) {
                return resp.status(400).json({
                    message: 'URL is required.',
                    error: true,
                });
            }


            // Extract and organize data from form-data
            const data = [];
            for (const key in rest) {
                const match = key.match(/^data\[(\d+)\]\[(question|answer)\]$/); // Match keys like data[0][question]
                if (match) {
                    const index = parseInt(match[1], 10); // Extract the index (e.g., 0, 1, 2)
                    const field = match[2]; // Extract the field name (e.g., question or answer)
                    data[index] = data[index] || {}; // Initialize the object if not already
                    data[index][field] = rest[key]; // Assign the value to the field
                }
            }

            // Validate the parsed data
            if (!data.length || data.some(item => !item.question || !item.answer)) {
                return resp.status(400).json({
                    message: 'Data should be an array of valid question-answer pairs.',
                    error: true,
                });
            }

            // Prepare the data for insertion
            const entries = data.map(item => ({
                url,
                question: item.question || null,
                answer: item.answer || null,
            }));

            await db.cloneapp_section7.deleteMany({
                url
            }); // Remove entries with the same URL

            // Insert multiple records
            await db.cloneapp_section7.insertMany(entries);

            return resp.status(200).json({
                message: 'Questions and answers saved successfully.',
                error: false,
                data: entries, // Optional: Return saved entries for confirmation
            });
        });
    } catch (err) {
        console.error('Error saving questions and answers:', err);
        return resp.status(500).json({
            message: 'Error saving data.',
            error: true,
            details: err.message,
        });
    }
}


exports.deleteByUrl = async (req, resp, next) => {
    try {
        // Extract URL from request body
        const {
            url
        } = req.body;

        // Validate input
        if (!url) {
            return resp.status(400).json({
                message: 'URL is required.',
                error: true,
            });
        }

        const collections = [
            db.cloneapp_section1,
            db.cloneapp_section2,
            db.cloneapp_section3,
            db.cloneapp_section4,
            db.cloneapp_section5,
            db.cloneapp_section6,
            db.cloneapp_section7,
        ];

        let totalDeleted = 0;

        // Iterate through collections
        for (const collection of collections) {
            try {
                // Attempt to delete matching documents
                const result = await collection.deleteMany({
                    url
                });
                totalDeleted += result.deletedCount; // Track the number of deleted records
            } catch (innerErr) {
                // Log error and continue to the next collection
                console.warn(
                    `Skipping collection due to error: ${collection.collectionName}`,
                    innerErr.message
                );
            }
        }

        if (totalDeleted === 0) {
            return resp.status(404).json({
                message: `No records found.`,
                error: true,
            });
        }

        resp.status(200).json({
            message: `All records deleted successfully.`,
            error: false,
        });
    } catch (err) {
        console.error('Error deleting records by URL:', err);
        resp.status(500).json({
            message: 'Error deleting records.',
            error: true,
            details: err.message,
        });
    }
}


//VIDEO TESTIMONIALS  
// exports.videoTestimonialStore = async (req, resp, next) => {
//     try{
//         if(req.body.url)
//         {
//             await new db.videotestimonial(req.body).save()
//             .then((result) => {
//                 resp.status(200).json({
//                     message: 'Video testimonial created successfully.',
//                     error: false
//                 });
//             })
//             .catch((err) => {
//                 resp.status(500).json({
//                     message: 'Something went wrong!',
//                     error: true,
//                     errorDetails: err
//                 });
//             });
//         }
//         else
//         {
//             resp.status(200).json({
//                 message: 'Url not found.',
//                 error: true,
//             });
//         }
//     } catch (err) {
//         resp.status(500).send('Internal Server Error');
//     }
// }



exports.videoTestimonialStore = async (req, resp, next) => {
    try {
        // Define the upload directory for thumbnails
        const uploadDir = path.join(__dirname, "../../../public/video_thumbnails");

        // Ensure the directory exists
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, {
                recursive: true
            });
        }

        // Configure formidable
        const form = new formidable.IncomingForm({
            keepExtensions: true,
            maxFileSize: 5 * 1024 * 1024, // 5MB max file size
            multiples: false, // No multiple file uploads
        });

        form.parse(req, async (err, fields, files) => {
            if (err) {
                return resp.status(400).json({
                    message: "File upload error",
                    error: err.message
                });
            }

            // Validate the URL field
            if (!fields.url) {
                return resp.status(400).json({
                    message: "URL not found.",
                    error: true,
                });
            }

            // Function to move and return the relative file path
            const moveFile = (file) => {
                return new Promise((resolve, reject) => {
                    if (!file) return resolve(null);

                    const fileExt = path.extname(file.originalFilename);
                    const newFileName = `${Date.now()}-${Math.random().toString(36).substring(7)}${fileExt}`;
                    const newFilePath = path.join(uploadDir, newFileName);

                    fs.rename(file.filepath, newFilePath, (err) => {
                        if (err) reject(err);
                        resolve(`video_thumbnails/${newFileName}`); // Store only the relative path
                    });
                });
            };

            const thumbnailPath = await moveFile(files.thumbnail);

            // Save Video Testimonial
            await new db.videotestimonial({
                    url: fields.url,
                    thumbnail: thumbnailPath,
                    status: fields.status || 0,
                })
                .save()
                .then(() => {
                    resp.status(200).json({
                        message: "Video testimonial created successfully.",
                        error: false,
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: "Something went wrong!",
                        error: true,
                        errorDetails: err,
                    });
                });
        });
    } catch (err) {
        console.error("Error in videoTestimonialStore API:", err);
        return resp.status(500).json({
            message: "Internal Server Error",
            error: true,
            errorDetail: err.message,
        });
    }
}



exports.videoTestimonialView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            video_testimonial: await db.videotestimonial.findOne({
                _id: req.params.id
            }).exec(),
            message: 'Video testimonial fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.videoTestimonialsViewAll = async (req, resp, next) => {
    try {
        resp.status(200).json({
            video_testimonials: await db.videotestimonial.find().exec(),
            message: 'Video testimonials fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.videoTestimonialDelete = async (req, resp, next) => {
    try {
        var result = await db.videotestimonial.deleteOne({
            _id: req.body.id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'Video testimonial deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Video testimonial not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



// exports.videoTestimonialUpdate = async (req, resp, next) => {
//     try 
//     {
//         if(req.body.id)
//         {
//             await db.author.findOneAndUpdate({
//                 '_id': req.body.id
//             }, {
//                 $set: {
//                     'url': req.body.url
//                 }
//             })
//             .then((result) => {
//                 resp.status(200).json({
//                     message: 'Video testimonial updated successfully',
//                     error: false
//                 });

//             });
//         }
//         else
//         {
//             resp.status(200).json({
//                 message: 'Video testimonial ID not found',
//                 error: true
//             });
//         }
//     } catch (err) {
//         resp.status(500).send('Internal Server Error');
//     }
// }




exports.videoTestimonialUpdate = async (req, resp, next) => {
    try {
        // Define the upload directory for thumbnails
        const uploadDir = path.join(__dirname, "../../../public/video_thumbnails");

        // Ensure the directory exists
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, {
                recursive: true
            });
        }

        // Configure formidable
        const form = new formidable.IncomingForm({
            keepExtensions: true,
            maxFileSize: 5 * 1024 * 1024, // 5MB max file size
            multiples: false, // No multiple file uploads
        });

        form.parse(req, async (err, fields, files) => {
            if (err) {
                return resp.status(400).json({
                    message: "File upload error",
                    error: err.message
                });
            }

            // Get video testimonial ID
            const {
                id
            } = fields;
            if (!id) {
                return resp.status(400).json({
                    message: "Video testimonial ID is required.",
                    error: true
                });
            }

            // Find existing testimonial
            const testimonial = await db.videotestimonial.findById(id);
            if (!testimonial) {
                return resp.status(404).json({
                    message: "Video testimonial not found.",
                    error: true
                });
            }

            // Function to move and return the relative file path
            const moveFile = (file) => {
                return new Promise((resolve, reject) => {
                    if (!file) return resolve(null);

                    const fileExt = path.extname(file.originalFilename);
                    const newFileName = `${Date.now()}-${Math.random().toString(36).substring(7)}${fileExt}`;
                    const newFilePath = path.join(uploadDir, newFileName);

                    fs.rename(file.filepath, newFilePath, (err) => {
                        if (err) reject(err);
                        resolve(`video_thumbnails/${newFileName}`); // Store only the relative path
                    });
                });
            };

            let newThumbnailPath = null;
            if (files.thumbnail) {
                newThumbnailPath = await moveFile(files.thumbnail);

                // Delete the old thumbnail if it exists
                if (testimonial.thumbnail) {
                    const oldThumbnailPath = path.join(__dirname, "../../../", testimonial.thumbnail);
                    if (fs.existsSync(oldThumbnailPath)) {
                        fs.unlinkSync(oldThumbnailPath);
                    }
                }
            }

            // Update the testimonial fields
            testimonial.url = fields.url || testimonial.url;
            testimonial.thumbnail = newThumbnailPath || testimonial.thumbnail;
            testimonial.status = fields.status || testimonial.status;

            await testimonial.save();

            return resp.status(200).json({
                message: "Video testimonial updated successfully.",
                testimonial,
                error: false,
            });
        });
    } catch (err) {
        console.error("Error in updateVideoTestimonial API:", err);
        return resp.status(500).json({
            message: "Internal Server Error",
            error: true,
            errorDetail: err.message,
        });
    }
}





//  exports.mediaStoreApi = async (req, resp, next) => {
//     try
//     {
//         const errors = validationResult(req);

//         if (!errors.isEmpty()) {
//         return resp.status(422).json({
//             message: "Error occured!",
//             error: true
//         });
//         }

//         const publicPath = path.join(
//         __dirname,
//         "../../../public/media_news/"
//         );

//         if (!fs.existsSync(publicPath)) {
//         fs.mkdirSync(publicPath, {
//             recursive: true
//         });
//         }

//         var logo = "";
//         var thumbnail_image = "";



//         var form = new formidable.IncomingForm();

//         form.parse(req, async function (err, fields, files) {


//             min = Math.ceil(111111);
//             max = Math.floor(9999999999);
//             var new_number1 = Math.floor(Math.random() * (max - min)) + min;
//             var new_number2 = Math.floor(Math.random() * (max - min)) + min;




//             if(files.thumbnail_image && files.logo)
//             {
//                 var oldpathImage = files.thumbnail_image.filepath;
//                 var newpathImage = publicPath + files.thumbnail_image.originalFilename;
//                 thumbnail_image = files.thumbnail_image.originalFilename;



//                 var oldpathlogo = files.logo.filepath;
//                 var newpathlogo = publicPath + files.logo.originalFilename;
//                 logo = files.logo.originalFilename;




//                 const imageExtension = path.extname(files.thumbnail_image.originalFilename).toLowerCase();
//                 const logoExtension = path.extname(files.logo.originalFilename).toLowerCase();




//                 newfile = new_number1 + imageExtension;
//                 newfile_logo = new_number2 + logoExtension;




//                 newpathImage = publicPath + newfile;
//                 newpath_logo = publicPath + newfile_logo;




//                 check = fs.existsSync(newpathImage);
//                 check = fs.existsSync(newpath_logo);




//                 fs.rename(oldpathImage, newpathImage, function (err) {
//                     if (err) throw err;
//                 });
//                 fs.rename(oldpathlogo, newpath_logo, function (err) {
//                     if (err) throw err;
//                 });




//             }

//             // if(fields.tag1 != undefined){ fields.tag1 = fields.tag1 }
//             // if(fields.tag2 != undefined){ fields.tag2 = fields.tag2 }
//             // if(fields.tag3 != undefined){ fields.tag3 = fields.tag3 }
//             // if(fields.tag4 != undefined){ fields.tag4 = fields.tag4 }
//             // if(fields.tag5 != undefined){ fields.tag5 = fields.tag5 }

//             // fields.slug = slugify(fields.slug.toLowerCase());
//             // fields.slug = slugify(fields.title.toLowerCase().replace(/[^a-z0-9-]+/g, '-'));

//             if(files.thumbnail_image && files.logo)
//             {
//                 fields.thumbnail_image = '/media_news/'+newfile;
//                 // fields.banner_image = '/media/'+newfileSection;



//                 // /////////////
//                 // fields.key_challenges_banner_image = '/media/'+newfile_key_challenges_banner_image;
//                 // fields.key_implementations_image = '/media/'+newfile_key_implementations_image;
//                 // fields.results_image = '/media/'+newfile_results_image;
//                 fields.logo = '/media_news/'+newfile_logo;

//                 /////////////
//             }

//             // fields.name = fields.name;
//             // fields.description = fields.description;
//             // fields.author_id = fields.author_id;
//             // fields.category_id = fields.category_id;

//             await new db.media(fields).save()
//                 .then(async (result) => {
//                     resp.status(200).json({
//                         message: 'media created successfully',
//                         error: false,
//                     });
//                 })
//                 .catch((err) => {
//                     resp.status(500).json({
//                         message: 'Something went wrong while saving media!',
//                         error: true,
//                         errorDetails: err
//                     });
//                 });
//             });
//     } catch (err) {
//         resp.status(500).send('Internal Server Error');
//     }
//  }



// exports.mediaEditApi = async (req, resp, next) => {
//     try 
//     {
//         if(req.params.media_id)
//         {            
//             resp.status(200).json({
//                 media: await db.media.findOne({
//                     _id: req.params.media_id
//                 }).exec(),
//                 // tags: await db.tag.find().exec(),
//                 // authors: await db.author.find().exec(),
//                 // categories: await db.media_category.find().exec(),
//                 message: 'media fetched successfully.',
//                 error: false,
//             });
//         }
//         else
//         {
//             resp.status(200).json({
//                 message: 'media ID not found.',
//                 error: true,
//             });
//         }
//     } catch (err) {
//         resp.status(500).send('Internal Server Error');
//     }
// }



// exports.casestudyDetailApi = async (req, resp, next) => {
//     try 
//     {
//         if(req.params.slug)
//         {

//         var casestudy = await db.casestudy.findOne({ slug: req.params.slug }).exec();

//             if(casestudy) 
//                 {
//                     var casestudy_category = await db.casestudy_category.findOne({
//                         _id: casestudy.casestudycategory_id
//                     }).exec();

//                     // var author = await db.author.findOne({
//                     //     _id: casestudy.author_id
//                     // }).exec();


//                     if (casestudy_category) {

//                         var casestudyData = {
//                             _id: casestudy._id,
//                             casestudycategory_id: casestudy.casestudycategory_id,
//                             category_name: casestudy_category.name,
//                             // author_id: casestudy.author_id,
//                             // author_name: author.name,
//                             title: casestudy.title,
//                             slug: casestudy.slug,
//                             country: casestudy.country,
//                             thumbnail_image: casestudy.thumbnail_image,
//                             banner_image: casestudy.banner_image,
//                             casestudy_logo: casestudy.casestudy_logo,
//                             short_description: casestudy.short_description,
//                             featured: casestudy.featured,
//                             introduction: casestudy.introduction,
//                             key_challenges: casestudy.key_challenges,
//                             key_challenges_banner_image: casestudy.key_challenges_banner_image,
//                             the_solution: casestudy.the_solution,
//                             key_implementations: casestudy.key_implementations,
//                             key_implementations_image: casestudy.key_implementations_image,
//                             results: casestudy.results,
//                             results_image: casestudy.results_image,
//                             status: casestudy.status,
//                             createdAt: casestudy.createdAt,
//                             updatedAt: casestudy.updatedAt,
//                             message: 'casestudy fetched successfully.',
//                             error: false,
//                         };
//                     }

//                 resp.status(200).json({casestudy: casestudyData});
//             } else {
//                 resp.status(200).json({
//                     message: 'No record found!',
//                     error: true
//                 });
//             }
//         }
//         else
//         {
//             resp.status(200).json({
//                 message: 'casestudy ID not found.',
//                 error: true,
//             });
//         }
//     } catch (err) {
//         resp.status(500).send('Internal Server Error');
//     }
// }


// exports.mediaUpdateApi = async (req, resp, next) => {
//     try {
//       const errors = validationResult(req);
//       if (!errors.isEmpty()) {
//         return resp.status(422).json({
//           message: "Error occurred!",
//           error: true
//         });
//       }

//       const publicPath = path.join(__dirname, "../../../public/media_news/");
//       if (!fs.existsSync(publicPath)) {
//         fs.mkdirSync(publicPath, { recursive: true });
//       }

//       const form = new formidable.IncomingForm();

//       form.parse(req, async function (err, fields, files) {
//         if (err) {
//           return resp.status(500).json({
//             message: 'Error parsing the files',
//             error: true,
//             errorDetails: err
//           });
//         }

//         const min = Math.ceil(111111);
//         const max = Math.floor(9999999999);
//         const new_number1 = Math.floor(Math.random() * (max - min)) + min;
//         const new_number2 = Math.floor(Math.random() * (max - min)) + min;




//         if (files.thumbnail_image && files.thumbnail_image.originalFilename) {
//           const oldpaththumbnail_image = files.thumbnail_image.filepath;
//           const thumbnail_imageExtension = path.extname(files.thumbnail_image.originalFilename).toLowerCase();
//           const newfile_thumbnail_image = new_number1 + thumbnail_imageExtension;
//           const newpaththumbnail_image = publicPath + newfile_thumbnail_image;

//           fs.rename(oldpaththumbnail_image, newpaththumbnail_image, function (err) {
//             if (err) throw err;
//           });

//           fields.thumbnail_image = '/media_news/' + newfile_thumbnail_image;
//         } else {
//           delete fields.thumbnail_image;
//         }


//         if (files.logo && files.logo.originalFilename) {
//           const oldpathlogo = files.logo.filepath;
//           const logoExtension = path.extname(files.logo.originalFilename).toLowerCase();
//           const newfile_logo = new_number2 + logoExtension;
//           const newpathlogo = publicPath + newfile_logo;

//           fs.rename(oldpathlogo, newpathlogo, function (err) {
//             if (err) throw err;
//           });

//           fields.logo = '/media_news/' + newfile_logo;
//         } else {
//           delete fields.logo;
//         }




//         // fields.slug = slugify(fields.slug.toLowerCase());
//         // fields.slug = slugify(fields.title.toLowerCase().replace(/[^a-z0-9-]+/g, '-'));

//         await db.media.findByIdAndUpdate(req.params.id, fields)
//           .then((result) => {
//             resp.status(200).json({
//               message: 'media updated successfully',
//               error: false,
//             });
//           })
//           .catch((err) => {
//             resp.status(500).json({
//               message: 'Something went wrong while updating media!',
//               error: true,
//               errorDetails: err
//             });
//           });
//       });
//     } catch (err) {
//       resp.status(500).send('Internal Server Error');
//     }
//   };



//  exports.mediaDeleteApi = async (req, resp, next) => {
//     try 
//     {
//         var result = await db.media.deleteOne({ _id: req.body.media_id });

//         if (result.deletedCount === 1) {
//             resp.status(200).json({
//                 message: 'media deleted successfully.',
//                 error: false,
//             });
//         } else {
//             resp.status(200).json({
//                 message: 'media not found.',
//                 error: true,
//             });
//         }
//     } catch (err) {
//         resp.status(500).send('Internal Server Error');
//     }
// }






//SCHEDULE A VISIT API
exports.scheduleVisitView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            schedulevisits: await db.schedule_visit.find().exec(),
            message: 'schedule a visits list fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.scheduleVisitStore = async (req, resp, next) => {
    try {
        if (req.body.name) {
            await new db.schedule_visit(req.body).save()
                .then((result) => {
                    resp.status(200).json({
                        message: 'schedule a visit form data saved successfully.',
                        error: false
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong!',
                        error: true,
                        errorDetails: err
                    });
                });
        } else {
            resp.status(200).json({
                message: 'schedule a visit name not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}




//APPLY MOW FORM API
exports.applyNowFormView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            applynow_data: await db.apply_now.find().exec(),
            message: 'Apply now form records fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.applyNowFormStore = async (req, resp, next) => {
    try {
        if (req.body.student_first_name) {
            await new db.apply_now(req.body).save()
                .then((result) => {
                    resp.status(200).json({
                        message: 'Form saved successfully.',
                        error: false
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong!',
                        error: true,
                        errorDetails: err
                    });
                });
        } else {
            resp.status(200).json({
                message: 'Name not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}





//STAFF API
exports.staffView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            staffs: await db.staff.find().exec(),
            message: 'Staff list fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.staffStore = async (req, resp, next) => {
    try {
        if (req.body.name) {
            await new db.staff(req.body).save()
                .then((result) => {
                    resp.status(200).json({
                        message: 'Staff created successfully.',
                        error: false
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong!',
                        error: true,
                        errorDetails: err
                    });
                });
        } else {
            resp.status(200).json({
                message: 'Staff name not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.staffEdit = async (req, resp, next) => {
    try {
        if (req.params.staff_id) {
            resp.status(200).json({
                staff: await db.staff.findOne({
                    _id: req.params.staff_id
                }).exec(),
                message: 'Staff fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Staff ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.staffDelete = async (req, resp, next) => {
    try {
        var result = await db.staff.deleteOne({
            _id: req.body.staff_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'Staff deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Staff not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.staffUpdate = async (req, resp, next) => {
    try {
        if (req.body.staff_id) {
            await db.staff.findOneAndUpdate({
                    '_id': req.body.staff_id
                }, {
                    $set: {
                        'name': req.body.name,
                        'staff_type': req.body.staff_type
                    }
                })
                .then((result) => {
                    resp.status(200).json({
                        message: 'Staff updated successfully',
                        error: false
                    });

                });
        } else {
            resp.status(200).json({
                message: 'Staff ID not found',
                error: true
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}




//CALENDAR CATEGORY API
exports.calendarCategoryView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            calendarcategorys: await db.calendar_category.find().exec(),
            message: 'Calendar categories fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.calendarCategoryStore = async (req, resp, next) => {
    try {
        if (req.body.name) {
            await new db.calendar_category(req.body).save()
                .then((result) => {
                    resp.status(200).json({
                        message: 'Calendar category created successfully.',
                        error: false
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong!',
                        error: true,
                        errorDetails: err
                    });
                });
        } else {
            resp.status(200).json({
                message: 'Calendar category name not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.calendarCategoryEdit = async (req, resp, next) => {
    try {
        if (req.params.calendarcategory_id) {
            resp.status(200).json({
                calendarcategory: await db.calendar_category.findOne({
                    _id: req.params.calendarcategory_id
                }).exec(),
                message: 'Calendar category fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Calendar category ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.calendarCategoryDelete = async (req, resp, next) => {
    try {
        var result = await db.calendar_category.deleteOne({
            _id: req.body.calendarcategory_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'Calendar category deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Calendar category not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.calendarCategoryUpdate = async (req, resp, next) => {
    try {
        if (req.body.calendarcategory_id) {
            await db.calendar_category.findOneAndUpdate({
                    '_id': req.body.calendarcategory_id
                }, {
                    $set: {
                        'name': req.body.name,
                        'color': req.body.color
                    }
                })
                .then((result) => {
                    resp.status(200).json({
                        message: 'Calendar category updated successfully',
                        error: false
                    });

                });
        } else {
            resp.status(200).json({
                message: 'Calendar category ID not found',
                error: true
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}





//CALENDAR API
exports.calendarView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            calendar: await db.calendar.find().exec(),
            message: 'Calendar fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.calendarStore = async (req, resp, next) => {
    try {
        if (req.body.title) {
            await new db.calendar(req.body).save()
                .then((result) => {
                    resp.status(200).json({
                        message: 'Calendar created successfully.',
                        error: false
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong!',
                        error: true,
                        errorDetails: err
                    });
                });
        } else {
            resp.status(200).json({
                message: 'Calendar title not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.calendarEdit = async (req, resp, next) => {
    try {
        if (req.params.calendar_id) {
            resp.status(200).json({
                calendar: await db.calendar.findOne({
                    _id: req.params.calendar_id
                }).exec(),
                message: 'Calendar fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Calendar ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.calendarDelete = async (req, resp, next) => {
    try {
        var result = await db.calendar.deleteOne({
            _id: req.body.calendar_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'Calendar deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Calendar not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.calendarUpdate = async (req, resp, next) => {
    try {
        if (req.body.calendar_id) {
            await db.calendar.findOneAndUpdate({
                    '_id': req.body.calendar_id
                }, {
                    $set: {
                        'title': req.body.title,
                        'calendarcategory_id': req.body.calendarcategory_id,
                        'start_date': req.body.start_date,
                        'end_date': req.body.end_date,
                    }
                })
                .then((result) => {
                    resp.status(200).json({
                        message: 'Calendar updated successfully',
                        error: false
                    });

                });
        } else {
            resp.status(200).json({
                message: 'Calendar ID not found',
                error: true
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}




//BRANCH API
exports.branchView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            branch: await db.branch.find().exec(),
            message: 'Branches fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.branchStore = async (req, resp, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occured!",
                error: true
            });
        }

        const publicPath = path.join(
            __dirname,
            "../../../public/branch/"
        );

        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        var thumbnail = "";
        var form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {

            const existingRecord = await db.branch.findOne({
                name: fields.name.trim()
            });
            if (existingRecord) {
                return resp.status(200).json({
                    message: 'Branch name already exists',
                    error: true
                });
            }


            min = Math.ceil(111111);
            max = Math.floor(9999999999);
            var new_number1 = Math.floor(Math.random() * (max - min)) + min;


            if (files.thumbnail) {

                var oldpathSectionImage = files.thumbnail.filepath;
                var newpathSectionImage = publicPath + files.thumbnail.originalFilename;
                thumbnail = files.thumbnail.originalFilename;

                const imageSectionExtension = path.extname(files.thumbnail.originalFilename).toLowerCase();

                newfileSection = new_number1 + imageSectionExtension;

                newpathSectionImage = publicPath + newfileSection;

                check = fs.existsSync(newpathSectionImage);


                fs.rename(oldpathSectionImage, newpathSectionImage, function (err) {
                    if (err) throw err;
                });

                fields.thumbnail = '/branch/' + newfileSection;

            }

            if (fields.tag1 != undefined) {
                fields.tag1 = fields.tag1
            }
            if (fields.tag2 != undefined) {
                fields.tag2 = fields.tag2
            }
            if (fields.tag3 != undefined) {
                fields.tag3 = fields.tag3
            }
            if (fields.tag4 != undefined) {
                fields.tag4 = fields.tag4
            }
            if (fields.tag5 != undefined) {
                fields.tag5 = fields.tag5
            }


            await new db.branch(fields).save()
                .then(async (result) => {
                    resp.status(200).json({
                        message: 'Branch created successfully',
                        error: false,
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong while saving branch!',
                        error: true,
                        errorDetails: err
                    });
                });
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}




exports.branchEdit = async (req, resp, next) => {
    try {
        if (req.params.branch_id) {
            resp.status(200).json({
                branch: await db.branch.findOne({
                    _id: req.params.branch_id
                }).exec(),
                message: 'Branch fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Branch ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.branchDelete = async (req, resp, next) => {
    try {
        var result = await db.branch.deleteOne({
            _id: req.body.branch_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'Branch deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Branch not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}




exports.branchUpdate = async (req, resp, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occurred!",
                error: true
            });
        }

        const publicPath = path.join(__dirname, "../../../public/branch/");
        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        const form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {
            if (err) {
                return resp.status(500).json({
                    message: 'Error parsing the files',
                    error: true,
                    errorDetails: err
                });
            }

            const min = Math.ceil(111111);
            const max = Math.floor(9999999999);
            const new_number1 = Math.floor(Math.random() * (max - min)) + min;

            if (files.thumbnail && files.thumbnail.originalFilename) {
                const oldpathSectionImage = files.thumbnail.filepath;
                const imageSectionExtension = path.extname(files.thumbnail.originalFilename).toLowerCase();
                const newfileSection = new_number1 + imageSectionExtension;
                const newpathSectionImage = publicPath + newfileSection;

                fs.rename(oldpathSectionImage, newpathSectionImage, function (err) {
                    if (err) throw err;
                });

                fields.thumbnail = '/branch/' + newfileSection;
            } else {
                delete fields.thumbnail;
            }


            await db.branch.findByIdAndUpdate(fields.branch_id, fields)
                .then((result) => {
                    resp.status(200).json({
                        message: 'Branch updated successfully',
                        error: false,
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong while updating branch!',
                        error: true,
                        errorDetails: err
                    });
                });
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}




//CLASS API
exports.classView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            classs: await db.class.find().exec(),
            message: 'Classes fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.classStore = async (req, resp, next) => {
    try {
        if (req.body.name) {
            await new db.class(req.body).save()
                .then((result) => {
                    resp.status(200).json({
                        message: 'Class created successfully.',
                        error: false
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong!',
                        error: true,
                        errorDetails: err
                    });
                });
        } else {
            resp.status(200).json({
                message: 'Class name not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.classEdit = async (req, resp, next) => {
    try {
        if (req.params.class_id) {
            resp.status(200).json({
                class: await db.class.findOne({
                    _id: req.params.class_id
                }).exec(),
                message: 'Class fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Class ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.classDelete = async (req, resp, next) => {
    try {
        var result = await db.class.deleteOne({
            _id: req.body.class_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'Class deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Class not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.classUpdate = async (req, resp, next) => {
    try {
        if (req.body.class_id) {
            await db.class.findOneAndUpdate({
                    '_id': req.body.class_id
                }, {
                    $set: {
                        'name': req.body.name,
                        'branch_id': req.body.branch_id,
                    }
                })
                .then((result) => {
                    resp.status(200).json({
                        message: 'Class updated successfully',
                        error: false
                    });

                });
        } else {
            resp.status(200).json({
                message: 'Class ID not found',
                error: true
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}




//DEPARTMENT API
exports.departmentView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            departments: await db.department.find().exec(),
            message: 'Departments fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.departmentStore = async (req, resp, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occured!",
                error: true
            });
        }

        const publicPath = path.join(
            __dirname,
            "../../../public/department/"
        );

        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        var image1 = "";
        var image2 = "";
        var image3 = "";

        var form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {

            const existingRecord = await db.department.findOne({
                title: fields.title.trim()
            });
            if (existingRecord) {
                return resp.status(200).json({
                    message: 'Department title already exists',
                    error: true
                });
            }


            min = Math.ceil(111111);
            max = Math.floor(9999999999);
            var new_number1 = Math.floor(Math.random() * (max - min)) + min;
            var new_number2 = Math.floor(Math.random() * (max - min)) + min;
            var new_number3 = Math.floor(Math.random() * (max - min)) + min;




            if (files.image1) {
                var oldpath_image1 = files.image1.filepath;
                var newpath_image1 = publicPath + files.image1.originalFilename;
                image1 = files.image1.originalFilename;

                const Extension_image1 = path.extname(files.image1.originalFilename).toLowerCase();

                newfile_image1 = new_number1 + Extension_image1;

                newpath_image1 = publicPath + newfile_image1;

                check = fs.existsSync(newpath_image1);


                fs.rename(oldpath_image1, newpath_image1, function (err) {
                    if (err) throw err;
                });

                fields.image1 = '/department/' + newfile_image1;
            }



            if (files.image2) {
                var oldpath_image2 = files.image2.filepath;
                var newpath_image2 = publicPath + files.image2.originalFilename;
                image2 = files.image2.originalFilename;

                const Extension_image2 = path.extname(files.image2.originalFilename).toLowerCase();

                newfile_image2 = new_number2 + Extension_image2;

                newpath_image2 = publicPath + newfile_image2;

                check = fs.existsSync(newpath_image2);


                fs.rename(oldpath_image2, newpath_image2, function (err) {
                    if (err) throw err;
                });

                fields.image2 = '/department/' + newfile_image2;
            }



            if (files.image3) {
                var oldpath_image3 = files.image3.filepath;
                var newpath_image3 = publicPath + files.image3.originalFilename;
                image3 = files.image3.originalFilename;

                const Extension_image3 = path.extname(files.image3.originalFilename).toLowerCase();

                newfile_image3 = new_number3 + Extension_image3;

                newpath_image3 = publicPath + newfile_image3;

                check = fs.existsSync(newpath_image3);


                fs.rename(oldpath_image3, newpath_image3, function (err) {
                    if (err) throw err;
                });

                fields.image3 = '/department/' + newfile_image3;
            }


            await new db.department(fields).save()
                .then(async (result) => {
                    resp.status(200).json({
                        message: 'Department created successfully',
                        error: false,
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong while saving department!',
                        error: true,
                        errorDetails: err
                    });
                });
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}




exports.departmentEdit = async (req, resp, next) => {
    try {
        if (req.params.department_id) {
            resp.status(200).json({
                department: await db.department.findOne({
                    _id: req.params.department_id
                }).exec(),
                message: 'Department fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Department ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.departmentDelete = async (req, resp, next) => {
    try {
        var result = await db.department.deleteOne({
            _id: req.body.department_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'Department deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Department not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}




exports.departmentUpdate = async (req, resp, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occurred!",
                error: true
            });
        }

        const publicPath = path.join(__dirname, "../../../public/department/");
        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        const form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {
            if (err) {
                return resp.status(500).json({
                    message: 'Error parsing the files',
                    error: true,
                    errorDetails: err
                });
            }

            const min = Math.ceil(111111);
            const max = Math.floor(9999999999);
            const new_number1 = Math.floor(Math.random() * (max - min)) + min;
            const new_number2 = Math.floor(Math.random() * (max - min)) + min;
            const new_number3 = Math.floor(Math.random() * (max - min)) + min;


            if (files.image1 && files.image1.originalFilename) {
                const oldpathSectionImage = files.image1.filepath;
                const imageSectionExtension = path.extname(files.image1.originalFilename).toLowerCase();
                const newfileSection = new_number1 + imageSectionExtension;
                const newpathSectionImage = publicPath + newfileSection;

                fs.rename(oldpathSectionImage, newpathSectionImage, function (err) {
                    if (err) throw err;
                });

                fields.image1 = '/department/' + newfileSection;
            } else {
                delete fields.image1;
            }


            if (files.image2 && files.image2.originalFilename) {
                const oldpathSectionImage = files.image2.filepath;
                const imageSectionExtension = path.extname(files.image2.originalFilename).toLowerCase();
                const newfileSection = new_number1 + imageSectionExtension;
                const newpathSectionImage = publicPath + newfileSection;

                fs.rename(oldpathSectionImage, newpathSectionImage, function (err) {
                    if (err) throw err;
                });

                fields.image2 = '/department/' + newfileSection;
            } else {
                delete fields.image2;
            }


            if (files.image3 && files.image3.originalFilename) {
                const oldpathSectionImage = files.image3.filepath;
                const imageSectionExtension = path.extname(files.image3.originalFilename).toLowerCase();
                const newfileSection = new_number1 + imageSectionExtension;
                const newpathSectionImage = publicPath + newfileSection;

                fs.rename(oldpathSectionImage, newpathSectionImage, function (err) {
                    if (err) throw err;
                });

                fields.image3 = '/department/' + newfileSection;
            } else {
                delete fields.image3;
            }


            await db.department.findByIdAndUpdate(fields.department_id, fields)
                .then((result) => {
                    resp.status(200).json({
                        message: 'Department updated successfully',
                        error: false,
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong while updating department!',
                        error: true,
                        errorDetails: err
                    });
                });
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}





//CAREER API
exports.careerView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            career: await db.career.find().exec(),
            message: 'Career records fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.careerStore = async (req, resp, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occured!",
                error: true
            });
        }

        const publicPath = path.join(
            __dirname,
            "../../../public/career/"
        );

        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        var resume = "";

        var form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {

            const existingRecord = await db.career.findOne({
                name: fields.name.trim()
            });
            if (existingRecord) {
                return resp.status(200).json({
                    message: 'career name already exists',
                    error: true
                });
            }


            min = Math.ceil(111111);
            max = Math.floor(9999999999);
            var new_number1 = Math.floor(Math.random() * (max - min)) + min;


            if (files.resume) {
                var oldpath_resume = files.resume.filepath;
                var newpath_resume = publicPath + files.resume.originalFilename;
                resume = files.resume.originalFilename;

                const Extension_resume = path.extname(files.resume.originalFilename).toLowerCase();

                newfile_resume = new_number1 + Extension_resume;

                newpath_resume = publicPath + newfile_resume;

                check = fs.existsSync(newpath_resume);


                fs.rename(oldpath_resume, newpath_resume, function (err) {
                    if (err) throw err;
                });

                fields.resume = '/career/' + newfile_resume;
            }


            await new db.career(fields).save()
                .then(async (result) => {
                    resp.status(200).json({
                        message: 'Career form saved successfully',
                        error: false,
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong while saving career!',
                        error: true,
                        errorDetails: err
                    });
                });
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}





//FEE STRUCTURE API
exports.feeStructureView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            fee_structures: await db.fee_structure.find().exec(),
            message: 'Fee structure list fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.feeStructureStore = async (req, resp, next) => {
    try {
        if (req.body.branch_id) {
            await new db.fee_structure(req.body).save()
                .then((result) => {
                    resp.status(200).json({
                        message: 'Fee structure created successfully.',
                        error: false
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong!',
                        error: true,
                        errorDetails: err
                    });
                });
        } else {
            resp.status(200).json({
                message: 'Branch ID not found for fee structure.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.feeStructureEdit = async (req, resp, next) => {
    try {
        if (req.params.feestructure_id) {
            resp.status(200).json({
                feestructure: await db.fee_structure.findOne({
                    _id: req.params.feestructure_id
                }).exec(),
                message: 'Fee structure fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Fee structure ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.feeStructureDelete = async (req, resp, next) => {
    try {
        var result = await db.fee_structure.deleteOne({
            _id: req.body.feestructure_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'Fee structure deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Fee structure not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.feeStructureUpdate = async (req, resp, next) => {
    try {
        if (req.body.feestructure_id) {
            await db.fee_structure.findOneAndUpdate({
                    '_id': req.body.feestructure_id
                }, {
                    $set: {
                        'branch_id': req.body.branch_id,
                        'class_id': req.body.class_id,
                        'fee_type': req.body.fee_type,
                        'payment_frequency': req.body.payment_frequency,
                        'year': req.body.year,
                        'amount': req.body.amount
                    }
                })
                .then((result) => {
                    resp.status(200).json({
                        message: 'Fee structure updated successfully',
                        error: false
                    });

                });
        } else {
            resp.status(200).json({
                message: 'Fee structure ID not found',
                error: true
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}





//CAREER DEPARTMENT
exports.departmentView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            departments: await db.department.find().exec(),
            message: 'Departments fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.departmentStore = async (req, resp, next) => {
    try {
        if (req.body.name) {
            await new db.department(req.body).save()
                .then((result) => {
                    resp.json({
                        message: 'Department created successfully.',
                        error: false
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong!',
                        error: true,
                        errorDetails: err
                    });
                });
        } else {
            resp.status(200).json({
                message: 'Department name not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.departmentEdit = async (req, resp, next) => {
    try {
        if (req.params.department_id) {
            resp.status(200).json({
                department: await db.department.findOne({
                    _id: req.params.department_id
                }).exec(),
                message: 'Department fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Department ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.departmentDelete = async (req, resp, next) => {
    try {
        var result = await db.department.deleteOne({
            _id: req.body.department_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'Department deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Department not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.departmentUpdate = async (req, resp, next) => {
    try {
        if (req.body.department_id) {
            await db.department.findOneAndUpdate({
                    '_id': req.body.department_id
                }, {
                    $set: {
                        'name': req.body.name,
                        'status': req.body.status
                    }
                })
                .then((result) => {
                    resp.status(200).json({
                        message: 'Department updated successfully',
                        error: false
                    });

                });
        } else {
            resp.status(200).json({
                message: 'Department ID not found',
                error: true
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}





//CAREER LOCATION
exports.locationView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            locations: await db.location.find().exec(),
            message: 'Locations fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.locationStore = async (req, resp, next) => {
    try {
        if (req.body.name) {
            await new db.location(req.body).save()
                .then((result) => {
                    resp.json({
                        message: 'Location created successfully.',
                        error: false
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong!',
                        error: true,
                        errorDetails: err
                    });
                });
        } else {
            resp.status(200).json({
                message: 'Location name not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.locationEdit = async (req, resp, next) => {
    try {
        if (req.params.location_id) {
            resp.status(200).json({
                location: await db.location.findOne({
                    _id: req.params.location_id
                }).exec(),
                message: 'Location fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Location ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.locationDelete = async (req, resp, next) => {
    try {
        var result = await db.location.deleteOne({
            _id: req.body.location_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'Location deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Location not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.locationUpdate = async (req, resp, next) => {
    try {
        if (req.body.location_id) {
            await db.location.findOneAndUpdate({
                    '_id': req.body.location_id
                }, {
                    $set: {
                        'name': req.body.name,
                        'status': req.body.status
                    }
                })
                .then((result) => {
                    resp.status(200).json({
                        message: 'Location updated successfully',
                        error: false
                    });

                });
        } else {
            resp.status(200).json({
                message: 'Location ID not found',
                error: true
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}




//CAREER EXPERIENCE
exports.experienceView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            experiences: await db.experience.find().exec(),
            message: 'Experiences fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.experienceStore = async (req, resp, next) => {
    try {
        if (req.body.title) {
            await new db.experience(req.body).save()
                .then((result) => {
                    resp.json({
                        message: 'Experience created successfully.',
                        error: false
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong!',
                        error: true,
                        errorDetails: err
                    });
                });
        } else {
            resp.status(200).json({
                message: 'Experience name not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.experienceEdit = async (req, resp, next) => {
    try {
        if (req.params.experience_id) {
            resp.status(200).json({
                experience: await db.experience.findOne({
                    _id: req.params.experience_id
                }).exec(),
                message: 'Experience fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Experience ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.experienceDelete = async (req, resp, next) => {
    try {
        var result = await db.experience.deleteOne({
            _id: req.body.experience_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'Experience deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Experience not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.experienceUpdate = async (req, resp, next) => {
    try {
        if (req.body.experience_id) {
            await db.experience.findOneAndUpdate({
                    '_id': req.body.experience_id
                }, {
                    $set: {
                        'title': req.body.title,
                        'status': req.body.status
                    }
                })
                .then((result) => {
                    resp.status(200).json({
                        message: 'Experience updated successfully',
                        error: false
                    });

                });
        } else {
            resp.status(200).json({
                message: 'Experience ID not found',
                error: true
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}





//CAREER JOB (JOB POSTING) API
exports.jobView = async (req, resp, next) => {
    try {





        var jobsData = [];

        // Fetch all jobs
        var jobs = await db.job.find().exec();

        if (jobs.length > 0) {
            for (var i = 0; i < jobs.length; i++) {

                    var department = await db.department.findOne({ _id: jobs[i].department_id }).exec();
                    var location = await db.location.findOne({ _id: jobs[i].location_id }).exec();
                    var experience = await db.experience.findOne({ _id: jobs[i].experience_id }).exec();

                    
                    jobsData.push({
                        _id: jobs[i]._id,
                        title: jobs[i].title,
                        slug: jobs[i].slug,
                        department_name: department.name,
                        location_name: location.name,
                        experience_name: experience.title,
                        type: jobs[i].type,
                        date: jobs[i].date,
                        job_description: jobs[i].job_description,
                        qualifications: jobs[i].qualifications,
                        skills: jobs[i].skills,
                        additional_information: jobs[i].additional_information,
                        status: jobs[i].status,
                        createdAt: jobs[i].createdAt,
                    });
            }

            // Sort jobsData by createdAt in descending order
            jobsData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));







            resp.status(200).json({
                jobs: jobsData,
                message: 'Jobs fetched successfully.',
                error: false,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.jobStore = async (req, resp, next) => {
    try {
        if (req.body.title) {


            const existingRecord = await db.job.findOne({
                slug: req.body.slug.trim()
            });
            if (existingRecord) {
                return resp.status(200).json({
                    message: 'Job slug already exists',
                    error: true
                });
            }


            req.body.slug = slugify(req.body.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'));


            await new db.job(req.body).save()
                .then((result) => {
                    resp.json({
                        message: 'Job created successfully.',
                        error: false
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong!',
                        error: true,
                        errorDetails: err
                    });
                });
        } else {
            resp.status(200).json({
                message: 'Job not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.jobEdit = async (req, resp, next) => {
    try {
        if (req.params.job_id) {
            resp.status(200).json({
                job: await db.job.findOne({
                    _id: req.params.job_id
                }).exec(),
                message: 'Job fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Job ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.jobDelete = async (req, resp, next) => {
    try {
        var result = await db.job.deleteOne({
            _id: req.body.job_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'Job deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Job not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.jobUpdate = async (req, resp, next) => {
    try {
        if (req.body.job_id) {

            req.body.slug = slugify(req.body.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'));

            await db.job.findOneAndUpdate({
                    '_id': req.body.job_id
                }, {
                    $set: {
                        'title': req.body.title,
                        'slug': req.body.slug,
                        'department_id': req.body.department_id,
                        'location_id': req.body.location_id,
                        'experience_id': req.body.experience_id,
                        'type': req.body.type,
                        'date': req.body.date,
                        'job_description': req.body.job_description,
                        'qualifications': req.body.qualifications,
                        'skills': req.body.skills,
                        'additional_information': req.body.additional_information,
                        'status': req.body.status
                    }
                })
                .then((result) => {
                    resp.status(200).json({
                        message: 'Job updated successfully',
                        error: false
                    });

                });
        } else {
            resp.status(200).json({
                message: 'Job ID not found',
                error: true
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.jobSlugWise = async (req, resp, next) => {
    try {
        if (req.params.slug) {


            var job = await db.job.findOne({ slug: req.params.slug }).exec()
            var department = await db.department.findOne({ _id:job.department_id }).exec();
            var location = await db.location.findOne({ _id:job.location_id }).exec();
            var experience = await db.experience.findOne({ _id:job.experience_id }).exec();


            let jobObj = job.toObject(); // convert to plain JS object

            jobObj.department_name = department.name;
            jobObj.location_name = location.name;
            jobObj.experience_title = experience.title;

            
            resp.status(200).json({
                job: jobObj,
                message: 'Job fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Job slug not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



//JOB APPLICATION FORM
exports.jobApplicationView = async (req, resp, next) => {
    try {            
        var applicationData = [];

        // Fetch all jobs
        var application = await db.jobapplication.find().exec();

        if (application.length > 0) {
            for (var i = 0; i < application.length; i++) {

                    applicationData.push({
                        _id: application[i]._id,
                        vacancy: application[i].vacancy,
                        first_name: application[i].first_name,
                        last_name: application[i].last_name,
                        email: application[i].email,
                        location: application[i].location,
                        phone: application[i].phone,
                        monthly_current_salary: application[i].monthly_current_salary,
                        notice_period_in_days: application[i].notice_period_in_days,
                        experience_designation: application[i].experience_designation,
                        experience_company: application[i].experience_company,
                        experience_location: application[i].experience_location,
                        experience_from: application[i].experience_from,
                        experience_to: application[i].experience_to,
                        experience_currently_working: application[i].experience_currently_working,
                        total_work_exp_in_year: application[i].total_work_exp_in_year,
                        current_ctc_in_lakh: application[i].current_ctc_in_lakh,
                        education_are_you: application[i].education_are_you,
                        education_institutions: application[i].education_institutions,
                        education_degree: application[i].education_degree,
                        education_specialization: application[i].education_specialization,
                        education_location: application[i].education_location,
                        education_description: application[i].education_description,
                        education_from: application[i].education_from,
                        education_to: application[i].education_to,
                        education_persuing_course: application[i].education_persuing_course,
                        linkedin: application[i].linkedin,
                        resume: application[i].resume,
                        cover_note: application[i].cover_note,
                        message: application[i].message,
                        status: application[i].status,
                        createdAt: application[i].createdAt,
                    });
            }

            // Sort applicationData by createdAt in descending order
            applicationData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            resp.status(200).json({
                message: 'Job applications fetched.',
                error: false,
                jobs: applicationData
            });
        } else {
            resp.status(200).json({
                message: 'No record found!',
                error: true
            });
        }
    } catch (err) {
        console.error('Error in jobsApi:', err);  // Add this line
        resp.status(500).send('Internal Server Error');
    }
}




exports.jobApplicationApply = async (req, resp, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occured!",
                error: true
            });
        }

        const publicPath = path.join(
            __dirname,
            "../../../public/job_application/"
        );

        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        var resume = "";
        var cover_note = "";
        var form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {


            min = Math.ceil(111111);
            max = Math.floor(9999999999);
            var new_number1 = Math.floor(Math.random() * (max - min)) + min;
            var new_number2 = Math.floor(Math.random() * (max - min)) + min;


            if (files.resume && files.cover_note) {
                var oldpathImage = files.resume.filepath;
                var newpathImage = publicPath + files.resume.originalFilename;
                image = files.resume.originalFilename;

                var oldpathSectionImage = files.cover_note.filepath;
                var newpathSectionImage = publicPath + files.cover_note.originalFilename;
                cover_note = files.cover_note.originalFilename;



                const imageExtension = path.extname(files.resume.originalFilename).toLowerCase();
                const imageSectionExtension = path.extname(files.cover_note.originalFilename).toLowerCase();


                newfile = new_number1 + imageExtension;
                newfileSection = new_number2 + imageSectionExtension;


                newpathImage = publicPath + newfile;
                newpathSectionImage = publicPath + newfileSection;

                // console.log('newpathImage: ' + newpathImage);

                check = fs.existsSync(newpathImage);
                check = fs.existsSync(newpathSectionImage);



                fs.rename(oldpathImage, newpathImage, function (err) {
                    if (err) throw err;
                });

                fs.rename(oldpathSectionImage, newpathSectionImage, function (err) {
                    if (err) throw err;
                });
            }



            if (files.resume && files.cover_note) {
                fields.resume = '/job_application/' + newfile;
                fields.cover_note = '/job_application/' + newfileSection;
            }


            await new db.jobapplication(fields).save()
                .then(async (result) => {


                    // MAIL FUNCTION START
                    async function sendEmail() {
                        // Step 1: Create the transporter for Brevo
                        let transporter = nodemailer.createTransport({
                            host: 'smtp-relay.brevo.com',
                            port: 587,
                            secure: false, // true for 465, false for 587
                            auth: {
                                user: 'analytics@88gravity.com', // Brevo login email
                                pass: 'gwhs9CTHDqd23V60', // Brevo SMTP password
                            },
                        });

                        // Step 2: Prepare email HTML content
                        const data = `
                            <h3>Job Application Applied:</h3><br>
                            <b>First Name:</b> ${fields.first_name}<br>
                            <b>Last Name:</b> ${fields.last_name}<br>
                            <b>Mobile:</b> ${fields.phone}<br>
                            <b>Email:</b> ${fields.email}<br>
                            <b>Location:</b> ${fields.location}<br>
                            <b>Application appied for:</b> ${fields.vacancy}<br>
                            <b>Linkedin URL:</b> ${fields.linkedin}<br>
                            <b>Message (Days):</b> ${fields.message}<br>
                            <p>For more candidate details, Please check job application section in admin panel.</p>
                        `;

                        // Step 3: Mail options
                        let mailOptions = {
                            from: '"AWL India" <contactus@awlindia.com>', // must be your Brevo-verified sender
                            to: 'charu.chauhan@awlindia.com',
                            cc: ['rahul@awlindia.com','lovely@awlindia.com','anmol@88gravity.com','rituraj@awlindia.com'], // use array for multiple CCs
                            subject: 'Job Application Applied',
                            html: data,
                        };

                        // Step 4: Send the email
                        try {
                            let info = await transporter.sendMail(mailOptions);
                            console.log('Email sent: %s', info.messageId);
                        } catch (err) {
                            console.error('Error sending email:', err);
                            return resp.status(500).json({
                                message: 'Error sending email!',
                                error: true,
                                errorDetails: err
                            });
                        }
                    }

                    // Call sendEmail()
                    sendEmail();
                    // MAIL FUNCTION END


                    resp.status(200).json({
                        message: 'Job applied successfully',
                        error: false,
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong while saving blog!',
                        error: true,
                        errorDetails: err
                    });
                });
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}




//Dynamic Location Page Stats Section
exports.locationPages = async (req, resp, next) => {
    try {
        resp.status(200).json({
            location_pages: await db.locationpage.find().sort({
                page_city: 1
            }).exec(),
            message: 'Location data fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.locationPageView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            location_page: await db.locationpage.findOne({ location_page_slug:req.params.slug }).exec(),
            message: 'Location data fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.locationPageStore = async (req, resp, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occured!",
                error: true
            });
        }

        const publicPath = path.join(
            __dirname,
            "../../../public/location_page/"
        );

        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        var testimonial_image1 = "";
        var testimonial_image2 = "";
        var testimonial_image3 = "";
        var testimonial_image4 = "";

        var slider_image1 = "";
        var slider_image2 = "";
        var slider_image3 = "";
        var slider_image4 = "";

        var hero_banner="";
        var header_menu_image="";


        var form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {

            const existingRecord = await db.locationpage.findOne({ location_page_slug: slugify(fields.location_page_slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-')) });
            if (existingRecord) {
                return resp.status(200).json({
                    message: 'Location page url already exists',
                    error: true
                });
            }


            min = Math.ceil(111111);
            max = Math.floor(9999999999);
            var new_number1 = Math.floor(Math.random() * (max - min)) + min;
            var new_number2 = Math.floor(Math.random() * (max - min)) + min;
            var new_number3 = Math.floor(Math.random() * (max - min)) + min;
            var new_number4 = Math.floor(Math.random() * (max - min)) + min;
            var new_number5 = Math.floor(Math.random() * (max - min)) + min;
            var new_number6 = Math.floor(Math.random() * (max - min)) + min;
            var new_number7 = Math.floor(Math.random() * (max - min)) + min;
            var new_number8 = Math.floor(Math.random() * (max - min)) + min;
            var new_number9 = Math.floor(Math.random() * (max - min)) + min;




            if (files.testimonial_image1) {
                var oldpath_testimonial_image1 = files.testimonial_image1.filepath;
                var newpath_testimonial_image1 = publicPath + files.testimonial_image1.originalFilename;
                testimonial_image1 = files.testimonial_image1.originalFilename;

                const extension_testimonial_image1 = path.extname(files.testimonial_image1.originalFilename).toLowerCase();
                newfile_testimonial_image1 = new_number1 + extension_testimonial_image1;
                newpath_testimonial_image1 = publicPath + newfile_testimonial_image1;
                check = fs.existsSync(newpath_testimonial_image1);

                fs.rename(oldpath_testimonial_image1, newpath_testimonial_image1, function (err) {
                    if (err) throw err;
                });

                fields.testimonial_image1 = '/location_page/' + newfile_testimonial_image1;
            }

            if (files.testimonial_image2) {
                var oldpath_testimonial_image2 = files.testimonial_image2.filepath;
                var newpath_testimonial_image2 = publicPath + files.testimonial_image2.originalFilename;
                testimonial_image2 = files.testimonial_image2.originalFilename;

                const extension_testimonial_image2 = path.extname(files.testimonial_image2.originalFilename).toLowerCase();
                newfile_testimonial_image2 = new_number2 + extension_testimonial_image2;
                newpath_testimonial_image2 = publicPath + newfile_testimonial_image2;
                check = fs.existsSync(newpath_testimonial_image2);

                fs.rename(oldpath_testimonial_image2, newpath_testimonial_image2, function (err) {
                    if (err) throw err;
                });

                fields.testimonial_image2 = '/location_page/' + newfile_testimonial_image2;
            }

            if (files.testimonial_image3) {
                var oldpath_testimonial_image3 = files.testimonial_image3.filepath;
                var newpath_testimonial_image3 = publicPath + files.testimonial_image3.originalFilename;
                testimonial_image3 = files.testimonial_image3.originalFilename;

                const extension_testimonial_image3 = path.extname(files.testimonial_image3.originalFilename).toLowerCase();
                newfile_testimonial_image3 = new_number3 + extension_testimonial_image3;
                newpath_testimonial_image3 = publicPath + newfile_testimonial_image3;
                check = fs.existsSync(newpath_testimonial_image3);

                fs.rename(oldpath_testimonial_image3, newpath_testimonial_image3, function (err) {
                    if (err) throw err;
                });

                fields.testimonial_image3 = '/location_page/' + newfile_testimonial_image3;
            }

            if (files.testimonial_image4) {
                var oldpath_testimonial_image4 = files.testimonial_image4.filepath;
                var newpath_testimonial_image4 = publicPath + files.testimonial_image4.originalFilename;
                testimonial_image4 = files.testimonial_image4.originalFilename;

                const extension_testimonial_image4 = path.extname(files.testimonial_image4.originalFilename).toLowerCase();
                newfile_testimonial_image4 = new_number4 + extension_testimonial_image4;
                newpath_testimonial_image4 = publicPath + newfile_testimonial_image4;
                check = fs.existsSync(newpath_testimonial_image4);

                fs.rename(oldpath_testimonial_image4, newpath_testimonial_image4, function (err) {
                    if (err) throw err;
                });

                fields.testimonial_image4 = '/location_page/' + newfile_testimonial_image4;
            }

            if (files.slider_image1) {
                var oldpath_slider_image1 = files.slider_image1.filepath;
                var newpath_slider_image1 = publicPath + files.slider_image1.originalFilename;
                slider_image1 = files.slider_image1.originalFilename;

                const extension_slider_image1 = path.extname(files.slider_image1.originalFilename).toLowerCase();
                newfile_slider_image1 = new_number5 + extension_slider_image1;
                newpath_slider_image1 = publicPath + newfile_slider_image1;
                check = fs.existsSync(newpath_slider_image1);

                fs.rename(oldpath_slider_image1, newpath_slider_image1, function (err) {
                    if (err) throw err;
                });

                fields.slider_image1 = '/location_page/' + newfile_slider_image1;
            }


            if (files.slider_image2) {
                var oldpath_slider_image2 = files.slider_image2.filepath;
                var newpath_slider_image2 = publicPath + files.slider_image2.originalFilename;
                slider_image2 = files.slider_image2.originalFilename;

                const extension_slider_image2 = path.extname(files.slider_image2.originalFilename).toLowerCase();
                newfile_slider_image2 = new_number6 + extension_slider_image2;
                newpath_slider_image2 = publicPath + newfile_slider_image2;
                check = fs.existsSync(newpath_slider_image2);

                fs.rename(oldpath_slider_image2, newpath_slider_image2, function (err) {
                    if (err) throw err;
                });

                fields.slider_image2 = '/location_page/' + newfile_slider_image2;
            }

            if (files.slider_image3) {
                var oldpath_slider_image3 = files.slider_image3.filepath;
                var newpath_slider_image3 = publicPath + files.slider_image3.originalFilename;
                slider_image3 = files.slider_image3.originalFilename;

                const extension_slider_image3 = path.extname(files.slider_image3.originalFilename).toLowerCase();
                newfile_slider_image3 = new_number7 + extension_slider_image3;
                newpath_slider_image3 = publicPath + newfile_slider_image3;
                check = fs.existsSync(newpath_slider_image3);

                fs.rename(oldpath_slider_image3, newpath_slider_image3, function (err) {
                    if (err) throw err;
                });

                fields.slider_image3 = '/location_page/' + newfile_slider_image3;
            }

            if (files.slider_image4) {
                var oldpath_slider_image4 = files.slider_image4.filepath;
                var newpath_slider_image4 = publicPath + files.slider_image4.originalFilename;
                slider_image4 = files.slider_image4.originalFilename;

                const extension_slider_image4 = path.extname(files.slider_image4.originalFilename).toLowerCase();
                newfile_slider_image4 = new_number8 + extension_slider_image4;
                newpath_slider_image4 = publicPath + newfile_slider_image4;
                check = fs.existsSync(newpath_slider_image4);

                fs.rename(oldpath_slider_image4, newpath_slider_image4, function (err) {
                    if (err) throw err;
                });

                fields.slider_image4 = '/location_page/' + newfile_slider_image4;
            }


            if (files.hero_banner) {
                var oldpath_hero_banner = files.hero_banner.filepath;
                var newpath_hero_banner = publicPath + files.hero_banner.originalFilename;
                hero_banner = files.hero_banner.originalFilename;

                const extension_hero_banner = path.extname(files.hero_banner.originalFilename).toLowerCase();
                newfile_hero_banner = new_number5 + extension_hero_banner;
                newpath_hero_banner = publicPath + newfile_hero_banner;
                check = fs.existsSync(newpath_hero_banner);

                fs.rename(oldpath_hero_banner, newpath_hero_banner, function (err) {
                    if (err) throw err;
                });

                fields.hero_banner = '/location_page/' + newfile_hero_banner;
            }


            if (files.header_menu_image) {
                var oldpath_header_menu_image = files.header_menu_image.filepath;
                var newpath_header_menu_image = publicPath + files.header_menu_image.originalFilename;
                header_menu_image = files.header_menu_image.originalFilename;

                const extension_header_menu_image = path.extname(files.header_menu_image.originalFilename).toLowerCase();
                newfile_header_menu_image = new_number5 + extension_header_menu_image;
                newpath_header_menu_image = publicPath + newfile_header_menu_image;
                check = fs.existsSync(newpath_header_menu_image);

                fs.rename(oldpath_header_menu_image, newpath_header_menu_image, function (err) {
                    if (err) throw err;
                });

                fields.header_menu_image = '/location_page/' + newfile_header_menu_image;
            }


            fields.location_page_slug = slugify(fields.location_page_slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'));

            await new db.locationpage(fields).save()
                .then(async (result) => {
                    resp.status(200).json({
                        message: 'Location page created successfully',
                        error: false,
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong while saving blog!',
                        error: true,
                        errorDetails: err
                    });
                });
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}




exports.locationPageEdit = async (req, resp, next) => {
    try {
        if (req.params.locationpage_id) {
            resp.status(200).json({
                locationpage: await db.locationpage.findOne({
                    _id: req.params.locationpage_id
                }).exec(),
                message: 'Location page fetched successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Location page ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}





exports.locationPageUpdate = async (req, resp, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occurred!",
                error: true
            });
        }

        const publicPath = path.join(__dirname, "../../../public/location_page/");
        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, {
                recursive: true
            });
        }

        const form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {
            if (err) {
                return resp.status(500).json({
                    message: 'Error parsing the files',
                    error: true,
                    errorDetails: err
                });
            }

            const min = Math.ceil(111111);
            const max = Math.floor(9999999999);
            const new_number1 = Math.floor(Math.random() * (max - min)) + min;
            const new_number2 = Math.floor(Math.random() * (max - min)) + min;
            const new_number3 = Math.floor(Math.random() * (max - min)) + min;
            const new_number4 = Math.floor(Math.random() * (max - min)) + min;
            const new_number5 = Math.floor(Math.random() * (max - min)) + min;
            const new_number6 = Math.floor(Math.random() * (max - min)) + min;
            const new_number7 = Math.floor(Math.random() * (max - min)) + min;
            const new_number8 = Math.floor(Math.random() * (max - min)) + min;
            const new_number9 = Math.floor(Math.random() * (max - min)) + min;


            if (files.testimonial_image1 && files.testimonial_image1.originalFilename) {
                const oldpath_testimonial_image1 = files.testimonial_image1.filepath;
                const extension_testimonial_image1 = path.extname(files.testimonial_image1.originalFilename).toLowerCase();
                const newfile_testimonial_image1 = new_number1 + extension_testimonial_image1;
                const newpath_testimonial_image1 = publicPath + newfile_testimonial_image1;

                fs.rename(oldpath_testimonial_image1, newpath_testimonial_image1, function (err) {
                    if (err) throw err;
                });

                fields.testimonial_image1 = '/location_page/' + newfile_testimonial_image1;
            } else {
                delete fields.testimonial_image1;
            }


            if (files.testimonial_image2 && files.testimonial_image2.originalFilename) {
                const oldpath_testimonial_image2 = files.testimonial_image2.filepath;
                const extension_testimonial_image2 = path.extname(files.testimonial_image2.originalFilename).toLowerCase();
                const newfile_testimonial_image2 = new_number2 + extension_testimonial_image2;
                const newpath_testimonial_image2 = publicPath + newfile_testimonial_image2;

                fs.rename(oldpath_testimonial_image2, newpath_testimonial_image2, function (err) {
                    if (err) throw err;
                });

                fields.testimonial_image2 = '/location_page/' + newfile_testimonial_image2;
            } else {
                delete fields.testimonial_image2;
            }


            if (files.testimonial_image3 && files.testimonial_image3.originalFilename) {
                const oldpath_testimonial_image3 = files.testimonial_image3.filepath;
                const extension_testimonial_image3 = path.extname(files.testimonial_image3.originalFilename).toLowerCase();
                const newfile_testimonial_image3 = new_number3 + extension_testimonial_image3;
                const newpath_testimonial_image3 = publicPath + newfile_testimonial_image3;

                fs.rename(oldpath_testimonial_image3, newpath_testimonial_image3, function (err) {
                    if (err) throw err;
                });

                fields.testimonial_image3 = '/location_page/' + newfile_testimonial_image3;
            } else {
                delete fields.testimonial_image3;
            }



            if (files.testimonial_image4 && files.testimonial_image4.originalFilename) {
                const oldpath_testimonial_image4 = files.testimonial_image4.filepath;
                const extension_testimonial_image4 = path.extname(files.testimonial_image4.originalFilename).toLowerCase();
                const newfile_testimonial_image4 = new_number4 + extension_testimonial_image4;
                const newpath_testimonial_image4 = publicPath + newfile_testimonial_image4;

                fs.rename(oldpath_testimonial_image4, newpath_testimonial_image4, function (err) {
                    if (err) throw err;
                });

                fields.testimonial_image4 = '/location_page/' + newfile_testimonial_image4;
            } else {
                delete fields.testimonial_image4;
            }



            if (files.slider_image1 && files.slider_image1.originalFilename) {
                const oldpath_slider_image1 = files.slider_image1.filepath;
                const extension_slider_image1 = path.extname(files.slider_image1.originalFilename).toLowerCase();
                const newfile_slider_image1 = new_number5 + extension_slider_image1;
                const newpath_slider_image1 = publicPath + newfile_slider_image1;

                fs.rename(oldpath_slider_image1, newpath_slider_image1, function (err) {
                    if (err) throw err;
                });

                fields.slider_image1 = '/location_page/' + newfile_slider_image1;
            } else {
                delete fields.slider_image1;
            }



            if (files.slider_image2 && files.slider_image2.originalFilename) {
                const oldpath_slider_image2 = files.slider_image2.filepath;
                const extension_slider_image2 = path.extname(files.slider_image2.originalFilename).toLowerCase();
                const newfile_slider_image2 = new_number6 + extension_slider_image2;
                const newpath_slider_image2 = publicPath + newfile_slider_image2;

                fs.rename(oldpath_slider_image2, newpath_slider_image2, function (err) {
                    if (err) throw err;
                });

                fields.slider_image2 = '/location_page/' + newfile_slider_image2;
            } else {
                delete fields.slider_image2;
            }


            if (files.slider_image3 && files.slider_image3.originalFilename) {
                const oldpath_slider_image3 = files.slider_image3.filepath;
                const extension_slider_image3 = path.extname(files.slider_image3.originalFilename).toLowerCase();
                const newfile_slider_image3 = new_number7 + extension_slider_image3;
                const newpath_slider_image3 = publicPath + newfile_slider_image3;

                fs.rename(oldpath_slider_image3, newpath_slider_image3, function (err) {
                    if (err) throw err;
                });

                fields.slider_image3 = '/location_page/' + newfile_slider_image3;
            } else {
                delete fields.slider_image3;
            }




            if (files.slider_image4 && files.slider_image4.originalFilename) {
                const oldpath_slider_image4 = files.slider_image4.filepath;
                const extension_slider_image4 = path.extname(files.slider_image4.originalFilename).toLowerCase();
                const newfile_slider_image4 = new_number8 + extension_slider_image4;
                const newpath_slider_image4 = publicPath + newfile_slider_image4;

                fs.rename(oldpath_slider_image4, newpath_slider_image4, function (err) {
                    if (err) throw err;
                });

                fields.slider_image4 = '/location_page/' + newfile_slider_image4;
            } else {
                delete fields.slider_image4;
            }
            


            if (files.hero_banner && files.hero_banner.originalFilename) {
                const oldpath_hero_banner = files.hero_banner.filepath;
                const extension_hero_banner = path.extname(files.hero_banner.originalFilename).toLowerCase();
                const newfile_hero_banner = new_number9 + extension_hero_banner;
                const newpath_hero_banner = publicPath + newfile_hero_banner;

                fs.rename(oldpath_hero_banner, newpath_hero_banner, function (err) {
                    if (err) throw err;
                });

                fields.hero_banner = '/location_page/' + newfile_hero_banner;
            } else {
                delete fields.hero_banner;
            }


            if (files.header_menu_image && files.header_menu_image.originalFilename) {
                const oldpath_header_menu_image = files.header_menu_image.filepath;
                const extension_header_menu_image = path.extname(files.header_menu_image.originalFilename).toLowerCase();
                const newfile_header_menu_image = new_number9 + extension_header_menu_image;
                const newpath_header_menu_image = publicPath + newfile_header_menu_image;

                fs.rename(oldpath_header_menu_image, newpath_header_menu_image, function (err) {
                    if (err) throw err;
                });

                fields.header_menu_image = '/location_page/' + newfile_header_menu_image;
            } else {
                delete fields.header_menu_image;
            }

            


            fields.location_page_slug = slugify(fields.location_page_slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'));

            await db.locationpage.findByIdAndUpdate(req.params.id, fields)
                .then((result) => {
                    resp.status(200).json({
                        message: 'Location page updated successfully',
                        error: false,
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong while updating blog!',
                        error: true,
                        errorDetails: err
                    });
                });
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}



exports.locationPageDelete = async (req, resp, next) => {
    try {
        var result = await db.locationpage.deleteOne({
            _id: req.body.locationpage_id
        });

        if (result.deletedCount === 1) {
            resp.status(200).json({
                message: 'Location page deleted successfully.',
                error: false,
            });
        } else {
            resp.status(200).json({
                message: 'Job not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}





exports.newsletterView = async (req, resp, next) => {
    try {
        resp.status(200).json({
            newsletters: await db.newsletter.find().exec(),
            message: 'Newsletter list fetched successfully.',
            error: false,
        });
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}


exports.newsletterStore = async (req, resp, next) => {
    try {
        if (req.body.email) {
            await new db.newsletter(req.body).save()
                .then((result) => {

                    // MAIL FUNCTION START
                    async function sendEmail() {
                        // Step 1: Create the transporter for Brevo
                        let transporter = nodemailer.createTransport({
                            host: 'smtp-relay.brevo.com',
                            port: 587,
                            secure: false, // true for 465, false for 587
                            auth: {
                                user: 'analytics@88gravity.com', // Brevo login email
                                pass: 'gwhs9CTHDqd23V60', // Brevo SMTP password
                            },
                        });

                        // Step 2: Prepare email HTML content
                        const data = `
                            <h3>Newsletter Details:</h3><br>
                            <b>Email ID:</b> ${req.body.email}<br>
                        `;

                        // Step 3: Mail options
                        let mailOptions = {
                            from: '"AWL India" <contactus@awlindia.com>', // must be your Brevo-verified sender
                            to: 'rituraj@awlindia.com',
                            cc: ['info@awlindia.com', 'sales@awlindia.com','rahul@awlindia.com','lovely@awlindia.com','depreet@88gravity.com','contact@88gravity.com','kuldeep@88gravity.com'], // use array for multiple CCs
                            subject: 'Book a demo',
                            html: data,
                        };

                        // Step 4: Send the email
                        try {
                            let info = await transporter.sendMail(mailOptions);
                            console.log('Email sent: %s', info.messageId);
                        } catch (err) {
                            console.error('Error sending email:', err);
                            return resp.status(500).json({
                                message: 'Error sending email!',
                                error: true,
                                errorDetails: err
                            });
                        }
                    }

                    // Call sendEmail()
                    sendEmail();
                    // MAIL FUNCTION END


                    resp.json({
                        message: 'Newsletter created successfully.',
                        error: false
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: 'Something went wrong!',
                        error: true,
                        errorDetails: err
                    });
                });
        } else {
            resp.status(200).json({
                message: 'Email not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}

// PRESS RELEASE 

exports.pressReleaseView = async (req, resp, next) => {
    try {            
        var pressReleasesData = [];

        // Fetch all pressReleases
        var pressReleases = await db.PressRelease.find().exec();

        if (pressReleases.length > 0) {
            for (var i = 0; i < pressReleases.length; i++) {
              
                var author = await db.author.findOne({
                    _id: pressReleases[i].author_id
                }).exec();

                if (author) {
                    pressReleasesData.push({
                        _id: pressReleases[i]._id,
                        title:pressReleases[i].title,
                        author_name: author.name,
                        slug:pressReleases[i].slug,
                        thumbnail:pressReleases[i].thumbnail,
                        alt_thumbnail:pressReleases[i].alt_thumbnail,
                        date:pressReleases[i].date,
                        banner_image:pressReleases[i].banner_image,
                        alt_banner_image:pressReleases[i].alt_banner_image,
                        description:pressReleases[i].description,
                        status:pressReleases[i].status,
                        createdAt: pressReleases[i].createdAt,
                        updatedAt: pressReleases[i].updatedAt,
                    });
                }
            }

            // Sort pressReleasesData by createdAt in descending order
            pressReleasesData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            resp.status(200).json({
                message: 'Press release data list fetched successfully',
                error: false,
                pressReleases: pressReleasesData
            });
        } else {
            resp.status(200).json({
                message: 'No record found!',
                error: true
            });
        }
    } catch (err) {
        console.error('Error in pressReleasesApi:', err);  // Add this line
        resp.status(500).send('Internal Server Error');
    }
}



exports.pressReleaseStore = async (req, resp, next) => {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return resp.status(422).json({
                message: "Error occurred!",
                error: true
            });
        }

        const publicPath = path.join(__dirname, "../../../public/pressrelease/");

        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, { recursive: true });
        }

        let thumbnail = "";
        let banner_image = "";
        let form = new formidable.IncomingForm();

        form.parse(req, async function (err, fields, files) {
            if (err) {
                return resp.status(500).json({
                    message: "Error parsing form data",
                    error: true,
                    errorDetails: err
                });
            }

            // Generate slug
            fields.slug = slugify(
                fields.slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-")
            );

            // Duplicate check
            const existingRecord = await db.PressRelease.findOne({ slug: fields.slug });
            if (existingRecord) {
                return resp.status(200).json({
                    message: "Press Release slug already exists",
                    error: true
                });
            }

            // Random numbers for filenames
            const min = Math.ceil(111111);
            const max = Math.floor(9999999999);
            const rand1 = Math.floor(Math.random() * (max - min)) + min;
            const rand2 = Math.floor(Math.random() * (max - min)) + min;

            // Thumbnail
            if (files.thumbnail) {
                const ext = path.extname(files.thumbnail.originalFilename).toLowerCase();
                const newFile = rand1 + ext;
                const newPath = publicPath + newFile;
                fs.rename(files.thumbnail.filepath, newPath, function (err) {
                    if (err) throw err;
                });
                thumbnail = "/pressrelease/" + newFile;
                fields.thumbnail = thumbnail;
            }

            // Banner image
            if (files.banner_image) {
                const ext = path.extname(files.banner_image.originalFilename).toLowerCase();
                const newFile = rand2 + ext;
                const newPath = publicPath + newFile;
                fs.rename(files.banner_image.filepath, newPath, function (err) {
                    if (err) throw err;
                });
                banner_image = "/pressrelease/" + newFile;
                fields.banner_image = banner_image;
            }

            // Save Press Release
            await new db.PressRelease(fields)
                .save()
                .then(() => {
                    resp.status(200).json({
                        message: "Press Release created successfully",
                        error: false,
                    });
                })
                .catch((err) => {
                    resp.status(500).json({
                        message: "Something went wrong while saving press release!",
                        error: true,
                        errorDetails: err
                    });
                });
        });
    } catch (err) {
        resp.status(500).json({
            message: "Internal Server Error",
            error: true,
            errorDetails: err
        });
    }
};



exports.pressReleaseEdit = async (req, res) => {
    try {
        if (!req.params.pressrelease_id) {
            return res.status(400).json({ message: 'Press Release ID not found.', error: true });
        }

        const pressRelease = await db.PressRelease.findById(req.params.pressrelease_id).exec();
        if (!pressRelease) {
            return res.status(404).json({ message: 'Press Release not found.', error: true });
        }

        res.status(200).json({ pressrelease: pressRelease, message: 'Press Release fetched successfully.', error: false });
    } catch (err) {
        res.status(500).send('Internal Server Error');
    }
}

exports.pressReleaseDelete = async (req, res) => {
    try {
        const result = await db.PressRelease.deleteOne({ _id: req.body.pressrelease_id });

        if (result.deletedCount === 1) {
            res.status(200).json({ message: 'Press Release deleted successfully.', error: false });
        } else {
            res.status(404).json({ message: 'Press Release not found.', error: true });
        }
    } catch (err) {
        res.status(500).send('Internal Server Error');
    }
}

exports.pressReleaseUpdate = async (req, resp) => {
    try {
        const publicPath = path.join(__dirname, '../../../public/pressrelease/');
        if (!fs.existsSync(publicPath)) {
            fs.mkdirSync(publicPath, { recursive: true });
        }

        const form = new formidable.IncomingForm();

        form.parse(req, async (err, fields, files) => {
            if (err) {
                return resp.status(500).json({
                    message: 'Error parsing form',
                    error: true,
                    errorDetails: err
                });
            }

            const pressReleaseId = fields.pressrelease_id;
            if (!pressReleaseId) {
                return resp.status(400).json({ message: 'Press Release ID not found.', error: true });
            }

            const pressRelease = await db.PressRelease.findById(pressReleaseId);
            if (!pressRelease) {
                return resp.status(404).json({ message: 'Press Release not found', error: true });
            }

            if (fields.slug) {
                fields.slug = slugify(fields.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'));

                // Duplicate check
                const existingRecord = await db.PressRelease.findOne({
                    slug: fields.slug,
                    _id: { $ne: pressRelease._id }
                });
                if (existingRecord) {
                    return resp.status(200).json({
                        message: 'Press Release slug already exists',
                        error: true
                    });
                }
            } else {
                fields.slug = pressRelease.slug;
            }

            // Handle thumbnail image
            if (files.thumbnail) {
                const ext = path.extname(files.thumbnail.originalFilename).toLowerCase();
                const newFile = Date.now() + '_' + Math.floor(Math.random() * 10000) + ext;
                const newPath = path.join(publicPath, newFile);
                fs.renameSync(files.thumbnail.filepath, newPath);
                fields.thumbnail = '/pressrelease/' + newFile;
            } else {
                delete fields.thumbnail;

            }

            // Handle banner image
            if (files.banner_image) {
                const ext = path.extname(files.banner_image.originalFilename).toLowerCase();
                const newFile = Date.now() + '_' + Math.floor(Math.random() * 10000) + ext;
                const newPath = path.join(publicPath, newFile);
                fs.renameSync(files.banner_image.filepath, newPath);
                fields.banner_image = '/pressrelease/' + newFile;
            } else {
                delete fields.banner_image;

            }

            await db.PressRelease.findByIdAndUpdate(pressReleaseId, fields);

            resp.status(200).json({
                message: 'Press Release updated successfully.',
                error: false
            });
        });
    } catch (err) {
        console.error('PressRelease Update Error:', err);
        resp.status(500).json({ message: 'Internal Server Error', error: true, errorDetails: err.message });
    }
};

exports.pressReleaseDetailApi = async (req, resp, next) => {
    try {
        if (req.params.slug) {

            var pressrelease = await db.PressRelease.findOne({
                slug: req.params.slug
            }).exec();

            if (pressrelease) {

                var author = await db.author.findOne({
                    _id: pressrelease.author_id
                }).exec();

                if (pressrelease && author) {

                    var pressReleaseData = {
                        _id: pressrelease._id,
                        title:pressrelease.title,
                        slug:pressrelease.slug,
                        author_name: author.name,
                        thumbnail:pressrelease.thumbnail,
                        alt_thumbnail:pressrelease.alt_thumbnail,
                        banner_image:pressrelease.banner_image,
                        alt_banner_image:pressrelease.alt_banner_image,
                        description:pressrelease.description,
                        status:pressrelease.status,
                        date:pressrelease.date,
                        createdAt: pressrelease.createdAt,
                        updatedAt: pressrelease.updatedAt,
                        message: 'Press release data fetched successfully.',
                        error: false,
                    };
                }

                resp.status(200).json({
                    pr_data: pressReleaseData
                });
            } else {
                resp.status(200).json({
                    message: 'No record found!',
                    error: true
                });
            }
        } else {
            resp.status(200).json({
                message: 'Press release ID not found.',
                error: true,
            });
        }
    } catch (err) {
        resp.status(500).send('Internal Server Error');
    }
}




//CONTACT MANAGEMENT (ADMIN PANEL)
exports.leadsCount = async (req, resp, next) => {
    try {
        const [
            aiblog_count,
            blog_count,
            press_release_count,
            job_application_count,
            contact_form_count,
            service_form_count,
            newsletter_count,
            casestudy_count
        ] = await Promise.all([
            db.aiblog.countDocuments(),
            db.blog.countDocuments(),
            db.PressRelease.countDocuments(),
            db.jobapplication.countDocuments(),
            db.contact.countDocuments(),
            db.PressReleaseContact.countDocuments(),
            db.newsletter.countDocuments(),
            db.casestudy.countDocuments()
        ]);

        resp.status(200).json({
            aiblog_count,
            blog_count,
            press_release_count,
            job_application_count,
            contact_form_count,
            service_form_count,
            newsletter_count,
            casestudy_count,
            message: 'Counts fetched successfully.',
            error: false,
        });

    } catch (err) {
        console.error(err);
        resp.status(500).json({
            error: true,
            message: 'Internal Server Error',
        });
    }
};




exports.leadsCountFilter = async (req, resp, next) => {
    try {
        const month = req.params.month; // format: YYYY-MM
        const [year, monthNumber] = month.split('-').map(Number);

        if (!year || !monthNumber || monthNumber < 1 || monthNumber > 12) {
            return resp.status(400).json({
                error: true,
                message: 'Invalid month format. Use YYYY-MM',
            });
        }

        const startDate = new Date(year, monthNumber - 1, 1);
        const endDate = new Date(year, monthNumber, 1);

        const query = {
            createdAt: {
                $gte: startDate,
                $lt: endDate
            }
        };

        const [
            aiblog_count,
            blog_count,
            press_release_count,
            job_application_count,
            contact_form_count,
            service_form_count,
            newsletter_count,
            casestudy_count
        ] = await Promise.all([
            db.aiblog.countDocuments(query),
            db.blog.countDocuments(query),
            db.PressRelease.countDocuments(query),
            db.jobapplication.countDocuments(query),
            db.contact.countDocuments(query),
            db.PressReleaseContact.countDocuments(query),
            db.newsletter.countDocuments(query),
            db.casestudy.countDocuments(query)
        ]);

        resp.status(200).json({
            aiblog_count,
            blog_count,
            press_release_count,
            job_application_count,
            contact_form_count,
            service_form_count,
            newsletter_count,
            casestudy_count,
            month,
            message: 'Monthly counts fetched successfully.',
            error: false,
        });

    } catch (err) {
        console.error(err);
        resp.status(500).json({
            error: true,
            message: 'Internal Server Error',
        });
    }
};
