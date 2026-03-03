const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
// const Joi = require('Joi');

const userSchema = new mongoose.Schema({
    empID:{
        type:String,
        default: null,
        required:false
    },
    name:{
        type:String,
        minlength:5,
        maxlength:50,
        required:true
    },
    email:{
        type:String,
        minlength:5,
        maxlength:50,
        required:true
    },
    roles: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Role"
        }
      ],
    password:{
        type:String,
        required:true
    },
    organization_id:{
        type:String,
        required:true
    },
    department_id:{
        type:String,
        required:false
    },
    designation_id:{
        type:String,
        required:false
    },
    reporting_manager_name:{
        type:String,
        required:false
    },
    doj:{
        type:String,
        required:false
    },
    pf_acc_no:{
        type:String,
        required:false
    },
    bank_acc_no:{
        type:String,
        required:false
    },
    bank_name:{
        type:String,
        required:false
    },
    ifsc:{
        type:String,
        required:false
    },
    uan:{
        type:String,
        required:false
    },
    esi:{
        type:String,
        required:false
    },
    official_email:{
        type:String,
        required:false
    },
    alter_email:{
        type:String,
        required:false
    },
    phone:{
        type:String,
        required:false
    },
    alter_phone:{
        type:String,
        required:false
    },
    permanent_address:{
        type:String,
        required:false
    },
    permanent_city:{
        type:String,
        required:false
    },
    permanent_state:{
        type:String,
        required:false
    },
    permanent_zipcode:{
        type:String,
        required:false
    },
    current_address:{
        type:String,
        required:false
    },
    current_city:{
        type:String,
        required:false
    },
    current_state:{
        type:String,
        required:false
    },
    current_zipcode:{
        type:String,
        required:false
    },
    year_of_exp:{
        type:String,
        required:false
    },
    pancard:{
        type:String,
        required:false
    },
    assets:{
        type:String,
        required:false
    },
    assets_given_date:{
        type:String,
        required:false
    },
    assets_return_date:{
        type:String,
        required:false
    },
    dob:{
        type:String,
        required:false
    },
    employment_type:{
        type:String,
        required:false
    },
    emergency_contact:{
        type:String,
        required:false
    },
    emergency_contact_name:{
        type:String,
        required:false
    },
    emergency_contact_relationship:{
        type:String,
        required:false
    },
    created_by:{
        type:String,
        default: null,
        required:false
    },
    status: {
        type: String,
        default: 0,
        required: false
    },
    gender:{
        type: String,
        default: 1,   //1 FOR MALE  //0 FOR FEMALE  //2 FOR OTHERS
        required: false
    },
    home_lat: {
        type: String,
        required: false
    },
    home_long: {
        type: String,
        required: false
    },
    notice_period: {
        type: String,
        required: false
    },
    flexishift:{
        type: Number,
        default: 0,
        required: false
    },
    // offer_letter_attach:{
    //     type:String,
    //     default: null,
    //     required:false
    // },
    // pancard_attach:{
    //     type:String,
    //     default: null,
    //     required:false
    // },
    // adhaar_attach:{
    //     type:String,
    //     default: null,
    //     required:false
    // },
    // cheque_attach:{
    //     type:String,
    //     default: null,
    //     required:false
    // },
    // employee_photo:{
    //     type:String,
    //     default: null,
    //     required:false
    // },
    // metric_attach:{
    //     type:String,
    //     default: null,
    //     required:false
    // },
    // intermediate_attach:{
    //     type:String,
    //     default: null,
    //     required:false
    // },
    // graduation_attach:{
    //     type:String,
    //     default: null,
    //     required:false
    // },
    // postgraduation_attach:{
    //     type:String,
    //     default: null,
    //     required:false
    // },
    // total_leaves: {
    //     type: String,
    //     default: 0,
    //     required: false
    // },
    // total_compoff: {
    //     type: String,
    //     default: 0,
    //     required: false
    // },
    temp_otp: {
        type: String,
        default: 0,
        required: false
    },
    fcm_token: {
        type: String,
        default: null,
        required: false
    },
},
{timestamps:true}
);

userSchema.pre("save", function(next) {
    if(!this.isModified("password")) {
        return next();
    }
    this.password = bcrypt.hashSync(this.password, 10);
    next();
});

userSchema.methods.comparePassword = function(plaintext, callback) {
    return callback(null, bcrypt.compareSync(plaintext, this.password));
};



module.exports =  mongoose.model('User', userSchema)