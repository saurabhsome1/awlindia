const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const pressReleaseSchema = new Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    slug: {
        type: String,
        required: true,
        unique: true
    },
    thumbnail: {
        type: String,
        default: null
    },
    alt_thumbnail: {
        type: String,
        default: null
    },
    date: {
        type: Date,
        default: Date.now
    },
    author_id: {
        type: Schema.Types.ObjectId,
        ref: 'Author',
        default: null
    },
    banner_image: {
        type: String,
        default: null
    },
    alt_banner_image: {
        type: String,
        default: null
    },
    description: {
        type: String,
        default: null
    },
    status: {
        type: Number,
        enum: [0, 1], // 0 = Inactive, 1 = Active
        default: 0
    }
}, {
    timestamps: true // adds createdAt and updatedAt automatically
});

// Optional: Add a pre-save hook to auto-generate slug if not provided
pressReleaseSchema.pre('validate', function(next) {
    if (!this.slug && this.title) {
        this.slug = this.title.trim().toLowerCase().replace(/\s+/g, '-');
    }
    next();
});

module.exports = mongoose.model('PressRelease', pressReleaseSchema);
