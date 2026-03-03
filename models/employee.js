const mongoose = require("mongoose");

const Employee = mongoose.model(
  "Employee",
  new mongoose.Schema({
    name:{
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
    emp_id:{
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
    current_address:{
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
  })
);

module.exports = Employee;
