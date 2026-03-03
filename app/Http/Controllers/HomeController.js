const db = require('../../../models');
const {
   validationResult
} = require('express-validator');
const slugify = require('slugify');
const fs = require("fs");
const formidable = require("formidable");
const path = require('path');
const { exit } = require('process');
const multer = require('multer');

// const PDFDocument = require('pdfkit');

const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');


const upload = multer();

exports.home = (req, resp, next) => {
   return resp.render('dashboard/layout/index');
}

exports.welcome = (req, resp, next) => {
   return resp.render('front-end/layout/index')
}

//EMPLOYEE
exports.employee = async (req, resp, next) => {
   try {
      resp.render('dashboard/admin/employee/index', {
         employees: await db.employee.find().exec()
      });
   } catch (error) {
      return next(error);
   }

}

exports.employeeCreate = (req, resp, next) => {
   return resp.render('dashboard/admin/employee/create');
}

exports.employeeStore = async (req, res, next) => {

   // await new db.employee(req.body).save()
   //  .then((employee) => {
   //      req.flash('success', `New employee added ${ req.body.name } successfully!`);
   //      res.status(200).redirect('/employee');

   //  })
   //  .catch((err) => {
   //      throw new Error(err);
   //      const error = new Error(err);
   //      error.httpStatusCode = 500;
   //      return next(error);
   //  });




   req.body.password = 12345678;
   req.body.email = req.body.official_email;

    await new db.user(req.body).save()
    .then((user) => {
         req.flash('success', `New employee added ${ req.body.name } successfully!`);
         res.status(200).redirect('/employee');
    })
    .catch((err) => {
        throw new Error(err);
        const error = new Error(err);
        error.httpStatusCode = 500;
        return next(error);
    });




   // const errors = validationResult(req);
   // if (!errors.isEmpty()) {
   //    return res.status(422).render('/employee/create', {
   //       pageTitle: "Add Author",
   //       errorMessage: errors.array()
   //    });
   // }

   // const publicPath = path.join(
   //    __dirname,
   //    "../../../public/author/"
   // );

   // if (!fs.existsSync(publicPath)) {
   //    fs.mkdirSync(publicPath, {
   //       recursive: true
   //    });
   // }

   // var image = "";
   // var form = new formidable.IncomingForm();

   // form.parse(req, async function (err, fields, files) {
   //    var oldpath = files.image.filepath;
   //    var newpath = publicPath + files.image.originalFilename;
   //    image = files.image.originalFilename;

   //    min = Math.ceil(111111);
   //    max = Math.floor(9999999999);
   //    var new_number = Math.floor(Math.random() * (max - min)) + min;
   //    const imageExtension = path.extname(files.image.originalFilename).toLowerCase();

   //    newfile = new_number + imageExtension;

   //    newpath = publicPath + newfile;
   //    console.log('newpath: ' + newpath);

   //    check = fs.existsSync(newpath);

   //    fs.rename(oldpath, newpath, function (err) {
   //       if (err) throw err;
   //    });

   //    fields.slug = slugify(fields.name.toLowerCase());
   //    // console.log('fields.name' + fields.name);
   //    fields.image = newfile;
   //    fields.name = fields.name;
   //    await new db.author(fields).save()
   //       .then(async (result) => {
   //          errorMessage: null,
   //          req.flash('success', `New author added successfully!`);
   //          res.status(200).redirect('/employee');
   //       })
   //       .catch((err) => {
   //          throw new Error(err);
   //          const error = new Error(err);
   //          error.httpStatusCode = 500;
   //          return next(error);
   //       });
   // });
}


exports.employeeEdit = async (req, resp, next) => {
   await db.employee.findById(req.params.id)
        .then( async(result) => {   
            // var role_new = await db.employeeHasRole.findOne({ employeeId: result._id })
               //  .then(async (has_role) => {
               //      const role = await db.role.findOne({ _id: has_role.RoleId });
               //      return role;
               //  })
               //  .then(async (final) => {
               //      return final.name;
               //  });
            // .then( (roles,result) =>{
               resp.render('dashboard/admin/employee/edit',{
                pageTitle: "Edit employee",
                errorMessage: null,
                employee: result
               //  role: role_new,
               //  roleList: roles
            // });    
            });
    })
    .catch(err => {
        throw new Error(err);
        const error = new Error(err);
        error.httpStatusCode = 500;
        return next(error);
    });
}

exports.employeeUpdate = async (req, resp, next) => {

   db.employee.findByIdAndUpdate(req.params.id,
      req.body
  )
  .then(async(result) => {
      // await db.UserHasRole.updateOne({UserId:req.params.id},{
      //     RoleId: req.body.role
      // });
      req.flash('success', `Employee updated successfully!`);
      resp.status(200).redirect('/employee');
  })
  .catch(err =>{
      throw new Error(err);
      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
  });


//    const publicPath = path.join(
//       __dirname,
//       "../../../public/author/"
//     );
//     if (!fs.existsSync(publicPath)) {
//       fs.mkdirSync(publicPath, { recursive: true });
//     }
//   var image = "";
//   var form = new formidable.IncomingForm();
//   form.parse(req, async function (err, fields, files) {
   
     
//    if(files.image.originalFilename)
//    {
//       var oldpath = files.image.filepath;
//       var newpath = publicPath + files.image.originalFilename;
//       image = files.image.originalFilename;

//       min = Math.ceil(111111);
//       max = Math.floor(9999999999);
//       var new_number = Math.floor(Math.random() * (max - min)) + min;
//       const imageExtension = path.extname(files.image.originalFilename).toLowerCase();

//       newfile = new_number + imageExtension;

//       newpath = publicPath + newfile;
//       console.log('newpath: ' + newpath);

//       check = fs.existsSync(newpath);
      
//       fs.rename(oldpath, newpath, function (err) {
//         if (err) throw err;
//       });

//       fields.image = newfile;
//    }
//       fields.slug = slugify(fields.name);
//       fields.name = fields.name;
//       await db.author.findByIdAndUpdate(req.params.id,fields)
//         .then(async (result) => {
//           errorMessage: null,
//           req.flash('success', `blog author updated successfully!`);
//           resp.status(200).redirect('/employee');
//         })
//         .catch((err) => {
//           throw new Error(err);
//           const error = new Error(err);
//           error.httpStatusCode = 500;
//           return next(error);
//       });
//   })   
}


exports.employeeDelete = (req, resp, next) => {
   console.log('started.....');
   db.employee.deleteOne({_id: req.params.id})
    .then(() => {
        req.flash('success', `Employee deleted successfully!`);
        resp.status(200).redirect('/employee');
    })
    .catch(err => {
        throw new Error(err);
        const error = new Error(err);
        error.httpStatusCode = 500;
        return next(error);
    }); 
}


//SALARY
exports.salary = async (req, resp, next) => {
   try {
      resp.render('dashboard/admin/salary/index',{
         salaries: await db.salary.find().exec()
      });
   } catch (error) {
      return next(error);
   }
}

exports.salaryCreate = async (req, resp, next) => {
   return resp.render('dashboard/admin/salary/create',{
      employees: await db.employee.find().exec()
   });
}

exports.salaryStore = async (req, resp, next) => {
   req.body.gross_earning = parseInt(req.body.basic)+parseInt(req.body.house_rent_allowance)+parseInt(req.body.conveyance_allowance)+parseInt(req.body.transport_allowance)+parseInt(req.body.travelling_allowance)+parseInt(req.body.commision)+parseInt(req.body.fixed_allowance)+parseInt(req.body.flexible_allowance)+parseInt(req.body.miscellaneous_allowance);
   req.body.total_deduction = parseInt(req.body.miscellaneous_deduction)+parseInt(req.body.income_tax_deduction);
   
   await new db.salary(req.body).save()
    .then((salary) => {
        req.flash('success', `New salary added successfully!`);
        resp.status(200).redirect('/salary');

    })
    .catch((err) => {
        throw new Error(err);
        const error = new Error(err);
        error.httpStatusCode = 500;
        return next(error);
    });

   // const errors = validationResult(req);
   // if (!errors.isEmpty()) {
   //    return res.status(422).render('dashboard/admin/blog/category/create', {
   //       pageTitle: "Add User",
   //       errorMessage: errors.array()
   //    });
   // }
   // req.body.slug = slugify(req.body.name.toLowerCase());
   // await new db.blog_category(req.body).save()
   //    .then((user) => {
   //       req.flash('success', `New Category added successfully!`);
   //       res.status(200).redirect('/salary');

   //    })
   //    .catch((err) => {
   //       throw new Error(err);
   //       const error = new Error(err);
   //       error.httpStatusCode = 500;
   //       return next(error);
   //    });
}

exports.salaryEdit = async (req, resp, next) => {
   try {
      var employee = await db.employee.findOne({_id: req.params.id}).exec();

      resp.render('dashboard/admin/salary/edit', {
         salary: await db.salary.findOne({employee_id: req.params.id}).exec(),
         employeeName: employee.name
      });
   } catch (error) {
      return next(error);
   }
}

exports.salaryUpdate = async (req, resp, next) => {
   req.body.gross_earning = parseInt(req.body.basic)+parseInt(req.body.house_rent_allowance)+parseInt(req.body.conveyance_allowance)+parseInt(req.body.transport_allowance)+parseInt(req.body.travelling_allowance)+parseInt(req.body.commision)+parseInt(req.body.fixed_allowance)+parseInt(req.body.flexible_allowance)+parseInt(req.body.miscellaneous_allowance);
   req.body.total_deduction = parseInt(req.body.miscellaneous_deduction)+parseInt(req.body.income_tax_deduction);

   db.salary.updateOne({employee_id: req.params.id},
      req.body
  )
  .then(async(result) => {
      req.flash('success', `salary updated successfully!`);
      resp.status(200).redirect('/salary');
  })
  .catch(err =>{
      throw new Error(err);
      const error = new Error(err);
      error.httpStatusCode = 500;
      return next(error);
  });
  
   // const errors = validationResult(req);
   // if (!errors.isEmpty()) {
   //    return resp.status(422).render('dashboard/admin/salary/edit', {
   //       pageTitle: "Add User",
   //       errorMessage: errors.array()
   //    });
   // }
   // req.body.slug = slugify(req.body.name.toLowerCase());
   // await db.blog_category.findByIdAndUpdate(req.params.id, req.body)
   //    .then((user) => {
   //       req.flash('success', `New Category added successfully!`);
   //       resp.status(200).redirect('/salary');

   //    })
   //    .catch((err) => {
   //       throw new Error(err);
   //       const error = new Error(err);
   //       error.httpStatusCode = 500;
   //       return next(error);
   //    });
}

exports.salaryDelete = (req, resp, next) => {
   db.salary.deleteOne({employee_id: req.params.id})
    .then(() => {
        req.flash('success', `Salary deleted successfully!`);
        resp.status(200).redirect('/salary');
    })
    .catch(err => {
        throw new Error(err);
        const error = new Error(err);
        error.httpStatusCode = 500;
        return next(error);
    });
}



//PAYSLIP
exports.payslip = async (req, resp, next) => {
   try {
      resp.render('dashboard/admin/payslip/index',{
         payslips: await db.payslip.find().exec()
      });
   } catch (error) {
      return next(error);
   }
}

exports.payslipCreate = async (req, resp, next) => {
   return resp.render('dashboard/admin/payslip/create',{
      employees: await db.employee.find().exec()
   });
}

exports.payslipStore = async (req, resp, next) => {
      var basicPerMonth = 0;
      var hraPerMonth = 0;
      var caPerMonth = 0;
      var taPerMonth = 0;
      var travelAllowPerMonth = 0;
      var commisionPerMonth = 0;
      var faPerMonth = 0;
      var flexAllowPerMonth = 0;
      var maPerMonth = 0;
      var mdPerMonth = 0;
      var incomeTaxDPerMonth = 0;
      var gross_monthly_salary = 0;
      var take_home_monthly_salary = 0;
      var leave_without_pay = 0;

      if(req.body.income_tax_deduction_monthly == null || req.body.income_tax_deduction_monthly == '')
        {
            var income_tax_deduction_monthly = 0;
        }
        else
        {
            var income_tax_deduction_monthly = req.body.income_tax_deduction_monthly;
        }

        if(req.body.other_deduction == null || req.body.other_deduction == '')
        {
            var other_deduction = 0;
        }
        else
        {
            var other_deduction = req.body.other_deduction;
        }

      //   $salary = Salary::where('employee_id',req.body.employee_id)->first();
        var salary = await db.salary.findOne({employee_id: req.body.employee_id}).exec(); 
        
        if(salary)
        {
            basicPerMonth = salary.basic/12;
            hraPerMonth = salary.house_rent_allowance/12;
            caPerMonth = salary.conveyance_allowance/12;
            taPerMonth = salary.transport_allowance/12;
            travelAllowPerMonth = salary.travelling_allowance/12;
            commisionPerMonth = salary.commision/12;
            faPerMonth = salary.fixed_allowance/12;
            // leave_encashment
            flexAllowPerMonth = salary.flexible_allowance/12;
            maPerMonth = salary.miscellaneous_allowance/12;

            // DEDUCTIONS
            // mdPerMonth = salary.miscellaneous_deduction/12;
            // incomeTaxDPerMonth = salary.income_tax_deduction/12;

            gross_monthly_salary = parseInt(basicPerMonth)+parseInt(hraPerMonth)+parseInt(caPerMonth)+parseInt(taPerMonth)+parseInt(travelAllowPerMonth)+parseInt(commisionPerMonth)+parseInt(faPerMonth)+parseInt(flexAllowPerMonth)+parseInt(maPerMonth);
            // take_home_monthly_salary = (parseInt(basicPerMonth)+parseInt(hraPerMonth)+parseInt(caPerMonth)+parseInt(taPerMonth)+parseInt(travelAllowPerMonth)+parseInt(commisionPerMonth)+parseInt(faPerMonth)+parseInt(flexAllowPerMonth)+parseInt(maPerMonth))-parseInt(mdPerMonth)-parseInt(incomeTaxDPerMonth;
            leave_without_pay = req.body.lop_days;

            const selectedMonth = req.body.pay_period;
            const [year, month] = selectedMonth.split('-');

            // Calculate the total days of the selected month
            var totalDays = new Date(year, month, 0).getDate();


            // carbon = Carbon::parse(req.body.pay_period);
            // totalDays = carbon.endOfMonth().day;
            
            var perDaySalary = parseInt(gross_monthly_salary)/parseInt(totalDays);

            take_home_monthly_salary = ((parseInt(totalDays)-parseInt(leave_without_pay))*parseInt(perDaySalary))-parseInt(income_tax_deduction_monthly)-parseInt(other_deduction);

        }

        req.body.gross_monthly_salary = Math.ceil(gross_monthly_salary);
        req.body.leave_without_pay = leave_without_pay;
        req.body.totalDays = totalDays;
        req.body.take_home_monthly_salary = take_home_monthly_salary;
        req.body.income_tax_deduction_monthly = income_tax_deduction_monthly;
        req.body.other_deduction = other_deduction;

        req.body.basic = Math.ceil(basicPerMonth);
        req.body.house_rent_allowance = Math.ceil(hraPerMonth);
        req.body.conveyance_allowance = Math.ceil(caPerMonth);
        req.body.transport_allowance = Math.ceil(taPerMonth);
        req.body.travelling_allowance = Math.ceil(travelAllowPerMonth);
        req.body.commision = Math.ceil(commisionPerMonth);
        req.body.fixed_allowance = Math.ceil(faPerMonth);
        req.body.flexible_allowance = Math.ceil(flexAllowPerMonth);
        req.body.miscellaneous_allowance = Math.ceil(maPerMonth);

        //DEDUCTIONS
        req.body.miscellaneous_deduction = Math.ceil(mdPerMonth);



        

         await new db.payslip(req.body).save()
         .then((payslip) => {
            req.flash('success', `New payslip added successfully!`);
            resp.status(200).redirect('/payslip');

         })
         .catch((err) => {
            throw new Error(err);
            const error = new Error(err);
            error.httpStatusCode = 500;
            return next(error);
         });



   // const errors = validationResult(req);
   // if (!errors.isEmpty()) {
   //    return resp.status(422).render('dashboard/admin/payslip/index', {
   //       pageTitle: "Add User",
   //       errorMessage: errors.array()
   //    });
   // }
   // req.body.slug = slugify(req.body.name.toLowerCase());
   // await new db.payslip(req.body).save()
   //    .then((user) => {
   //       req.flash('success', `New Category added successfully!`);
   //       resp.status(200).redirect('/payslip');

   //    })
   //    .catch((err) => {
   //       throw new Error(err);
   //       const error = new Error(err);
   //       error.httpStatusCode = 500;
   //       return next(error);
   //    });
}

exports.payslipEdit = async (req, resp, next) => {
   try {
      var employee = await db.employee.findOne({_id: req.params.id}).exec();

      resp.render('dashboard/admin/payslip/edit', {
         payslip: await db.payslip.findOne({employee_id: req.params.id}).exec(),
         employeeName: employee.name
      });
   } catch (error) {
      return next(error);
   }
}

exports.payslipUpdate = async (req, resp, next) => {
   var basicPerMonth = 0;
   var hraPerMonth = 0;
   var caPerMonth = 0;
   var taPerMonth = 0;
   var travelAllowPerMonth = 0;
   var commisionPerMonth = 0;
   var faPerMonth = 0;
   var flexAllowPerMonth = 0;
   var maPerMonth = 0;
   var mdPerMonth = 0;
   var incomeTaxDPerMonth = 0;
   var gross_monthly_salary = 0;
   var take_home_monthly_salary = 0;
   var leave_without_pay = 0;

   if(req.body.income_tax_deduction_monthly == null || req.body.income_tax_deduction_monthly == '')
      {
         var income_tax_deduction_monthly = 0;
      }
      else
      {
         var income_tax_deduction_monthly = req.body.income_tax_deduction_monthly;
      }

      if(req.body.other_deduction == null || req.body.other_deduction == '')
      {
         var other_deduction = 0;
      }
      else
      {
         var other_deduction = req.body.other_deduction;
      }

      var salary = await db.salary.findOne({employee_id: req.body.employee_id}).exec(); 
      
      if(salary)
      {
         basicPerMonth = salary.basic/12;
         hraPerMonth = salary.house_rent_allowance/12;
         caPerMonth = salary.conveyance_allowance/12;
         taPerMonth = salary.transport_allowance/12;
         travelAllowPerMonth = salary.travelling_allowance/12;
         commisionPerMonth = salary.commision/12;
         faPerMonth = salary.fixed_allowance/12;
         flexAllowPerMonth = salary.flexible_allowance/12;
         maPerMonth = salary.miscellaneous_allowance/12;

         // DEDUCTIONS
         // mdPerMonth = salary.miscellaneous_deduction/12;
         // incomeTaxDPerMonth = salary.income_tax_deduction/12;

         gross_monthly_salary = parseInt(basicPerMonth)+parseInt(hraPerMonth)+parseInt(caPerMonth)+parseInt(taPerMonth)+parseInt(travelAllowPerMonth)+parseInt(commisionPerMonth)+parseInt(faPerMonth)+parseInt(flexAllowPerMonth)+parseInt(maPerMonth);
         // take_home_monthly_salary = (parseInt(basicPerMonth)+parseInt(hraPerMonth)+parseInt(caPerMonth)+parseInt(taPerMonth)+parseInt(travelAllowPerMonth)+parseInt(commisionPerMonth)+parseInt(faPerMonth)+parseInt(flexAllowPerMonth)+parseInt(maPerMonth))-parseInt(mdPerMonth)-parseInt(incomeTaxDPerMonth;
         leave_without_pay = req.body.lop_days;

         const selectedMonth = req.body.pay_period;
         const [year, month] = selectedMonth.split('-');

         // Calculate the total days of the selected month
         var totalDays = new Date(year, month, 0).getDate();

         var perDaySalary = parseInt(gross_monthly_salary)/parseInt(totalDays);
         take_home_monthly_salary = ((parseInt(totalDays)-parseInt(leave_without_pay))*parseInt(perDaySalary))-parseInt(income_tax_deduction_monthly)-parseInt(other_deduction);
      }

      req.body.gross_monthly_salary = Math.ceil(gross_monthly_salary);
      req.body.leave_without_pay = leave_without_pay;
      req.body.totalDays = totalDays;
      req.body.take_home_monthly_salary = take_home_monthly_salary;
      req.body.income_tax_deduction_monthly = income_tax_deduction_monthly;
      req.body.other_deduction = other_deduction;
      req.body.basic = Math.ceil(basicPerMonth);
      req.body.house_rent_allowance = Math.ceil(hraPerMonth);
      req.body.conveyance_allowance = Math.ceil(caPerMonth);
      req.body.transport_allowance = Math.ceil(taPerMonth);
      req.body.travelling_allowance = Math.ceil(travelAllowPerMonth);
      req.body.commision = Math.ceil(commisionPerMonth);
      req.body.fixed_allowance = Math.ceil(faPerMonth);
      req.body.flexible_allowance = Math.ceil(flexAllowPerMonth);
      req.body.miscellaneous_allowance = Math.ceil(maPerMonth);
      //DEDUCTIONS
      req.body.miscellaneous_deduction = Math.ceil(mdPerMonth);
      

      db.payslip.updateOne({employee_id: req.params.id},
         req.body
      )
      .then(async(result) => {
            req.flash('success', `Payslip updated successfully!`);
            resp.status(200).redirect('/payslip');
      })
      .catch(err =>{
            throw new Error(err);
            const error = new Error(err);
            error.httpStatusCode = 500;
            return next(error);
      });

   // const errors = validationResult(req);
   // if (!errors.isEmpty()) {
   //    return resp.status(422).render('dashboard/admin/payslip/edit', {
   //       pageTitle: "Add User",
   //       errorMessage: errors.array()
   //    });
   // }
   // req.body.slug = slugify(req.body.name.toLowerCase());
   // await db.payslip.findByIdAndUpdate(req.params.id, req.body)
   //    .then((user) => {
   //       req.flash('success', `New Category added successfully!`);
   //       resp.status(200).redirect('/payslip');

   //    })
   //    .catch((err) => {
   //       throw new Error(err);
   //       const error = new Error(err);
   //       error.httpStatusCode = 500;
   //       return next(error);
   //    });
}

exports.payslipDelete = (req, resp, next) => {
   db.payslip.deleteOne({employee_id: req.params.id})
    .then(() => {
        req.flash('success', `payslip deleted successfully!`);
        resp.status(200).redirect('/payslip');
    })
    .catch(err => {
        throw new Error(err);
        const error = new Error(err);
        error.httpStatusCode = 500;
        return next(error);
    });
}



//BLOGS
exports.blogs = async (req, resp, next) => {
   try {
      resp.render('dashboard/admin/blogs/index', {
         blogs: await db.blog.find().exec()
      });
   } catch (error) {
      return next(error);
   }
}

exports.blogsCreate = async (req, resp, next) => {
   try {
      resp.render('dashboard/admin/blogs/create', {
         tags: await db.tag.find().exec(),
         authors: await db.author.find().exec(),
         categories: await db.blog_category.find().exec()
      });
   } catch (error) {
      return next(error);
   }

}


exports.blogsStore = async (req, resp, next) => {
   console.log('aaaaa');

   const errors = validationResult(req);
   if (!errors.isEmpty()) {
      return resp.status(422).render('/blogs/create', {
         pageTitle: "Add Author",
         errorMessage: errors.array()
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


      // console.log('tag1: '+fields.tag1);
      // console.log('tag2: '+fields.tag2);
      // console.log('tag3: '+fields.tag3);
      // console.log('tag4: '+fields.tag4);
      // console.log('tag5: '+fields.tag5);

      // const selectedValues = fields.tags ? [].concat(fields.tags) : [];
      // console.log('Selected filesss:', fields.tags);



      min = Math.ceil(111111);
      max = Math.floor(9999999999);
      var new_number1 = Math.floor(Math.random() * (max - min)) + min;
      var new_number2 = Math.floor(Math.random() * (max - min)) + min;
      var new_number3 = Math.floor(Math.random() * (max - min)) + min;
      var new_number4 = Math.floor(Math.random() * (max - min)) + min;



      if(files.section_image2.originalFilename)
      {
         var oldpathSection2Image = files.section_image2.filepath;
         var newpathSection2Image = publicPath + files.section_image2.originalFilename;
         section_image2 = files.section_image2.originalFilename;

         const imageSectionExtension2 = path.extname(files.section_image2.originalFilename).toLowerCase();

         newfileSection2 = new_number3 + imageSectionExtension2;
         newpathSection2Image = publicPath + newfileSection2;
         check = fs.existsSync(newpathSection2Image);

         fs.rename(oldpathSection2Image, newpathSection2Image, function (err) {
            if (err) throw err;
         });

         fields.section_image2 = newfileSection2;
      }

      if(files.section_image3.originalFilename)
      {
         var oldpathSection3Image = files.section_image3.filepath;
         var newpathSection3Image = publicPath + files.section_image3.originalFilename;
         section_image3 = files.section_image3.originalFilename;

         const imageSectionExtension3 = path.extname(files.section_image3.originalFilename).toLowerCase();

         newfileSection3 = new_number4 + imageSectionExtension3;
         newpathSection3Image = publicPath + newfileSection3;
         check = fs.existsSync(newpathSection3Image);

         fs.rename(oldpathSection3Image, newpathSection3Image, function (err) {
            if (err) throw err;
         });

         fields.section_image3 = newfileSection3;
      }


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

      if(fields.tag1 != undefined){ fields.tag1 = fields.tag1 }
      if(fields.tag2 != undefined){ fields.tag2 = fields.tag2 }
      if(fields.tag3 != undefined){ fields.tag3 = fields.tag3 }
      if(fields.tag4 != undefined){ fields.tag4 = fields.tag4 }
      if(fields.tag5 != undefined){ fields.tag5 = fields.tag5 }

      fields.slug = slugify(fields.name.toLowerCase());
      // console.log('fields.name' + fields.name);
      fields.image = newfile;
      fields.section_image = newfileSection;
      fields.name = fields.name;
      fields.description = fields.description;
      // fields.tags = fields.tags;
      fields.author_id = fields.author_id;
      fields.category_id = fields.category_id;



      await new db.blog(fields).save()
         .then(async (result) => {
            errorMessage: null,
            req.flash('success', `New Blog added successfully!`);
            resp.status(200).redirect('/blogs');
         })
         .catch((err) => {
            throw new Error(err);
            const error = new Error(err);
            error.httpStatusCode = 500;
            return next(error);
         });
   });
}

exports.blogsEdit = async (req, resp, next) => {
   try {

      resp.render('dashboard/admin/blogs/edit', {
         blog: await db.blog.findOne({_id: req.params.id}).exec(),
         tags: await db.tag.find().exec(),
         authors: await db.author.find().exec(),
         categories: await db.blog_category.find().exec()
      });
   } catch (error) {
      return next(error);
   }
}

exports.blogsUpdate = (req, resp, next) => {
   const errors = validationResult(req);
   if (!errors.isEmpty()) {
      return resp.status(422).render('/blogs/create', {
         pageTitle: "Add Author",
         errorMessage: errors.array()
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
      min = Math.ceil(111111);
      max = Math.floor(9999999999);
      var new_number1 = Math.floor(Math.random() * (max - min)) + min;
      var new_number2 = Math.floor(Math.random() * (max - min)) + min;
      var new_number3 = Math.floor(Math.random() * (max - min)) + min;
      var new_number4 = Math.floor(Math.random() * (max - min)) + min;


      if(files.section_image.originalFilename)
      {
         var oldpathSectionImage = files.section_image.filepath;
         var newpathSectionImage = publicPath + files.section_image.originalFilename;
         section_image = files.section_image.originalFilename;

         const imageSectionExtension = path.extname(files.section_image.originalFilename).toLowerCase();

         newfileSection = new_number2 + imageSectionExtension;
         newpathSectionImage = publicPath + newfileSection;
         check = fs.existsSync(newpathSectionImage);

         fs.rename(oldpathSectionImage, newpathSectionImage, function (err) {
            if (err) throw err;
         });

         fields.section_image = newfileSection;
      }

      if(files.section_image2.originalFilename)
      {
         var oldpathSection2Image = files.section_image2.filepath;
         var newpathSection2Image = publicPath + files.section_image2.originalFilename;
         section_image2 = files.section_image2.originalFilename;

         const imageSectionExtension2 = path.extname(files.section_image2.originalFilename).toLowerCase();

         newfileSection2 = new_number3 + imageSectionExtension2;
         newpathSection2Image = publicPath + newfileSection2;
         check = fs.existsSync(newpathSection2Image);

         fs.rename(oldpathSection2Image, newpathSection2Image, function (err) {
            if (err) throw err;
         });

         fields.section_image2 = newfileSection2;
      }

      if(files.section_image3.originalFilename)
      {
         var oldpathSection3Image = files.section_image3.filepath;
         var newpathSection3Image = publicPath + files.section_image3.originalFilename;
         section_image3 = files.section_image3.originalFilename;

         const imageSectionExtension3 = path.extname(files.section_image3.originalFilename).toLowerCase();

         newfileSection3 = new_number4 + imageSectionExtension3;
         newpathSection3Image = publicPath + newfileSection3;
         check = fs.existsSync(newpathSection3Image);

         fs.rename(oldpathSection3Image, newpathSection3Image, function (err) {
            if (err) throw err;
         });

         fields.section_image3 = newfileSection3;
      }

      if(files.image.originalFilename)
      {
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

         fields.image = newfile;
      }

      fields.slug = slugify(fields.name.toLowerCase());
      // console.log('fields.name' + fields.name);
      
      fields.name = fields.name;
      fields.description = fields.description;
      fields.tags = fields.tags;
      fields.author_id = fields.author_id;
      fields.category_id = fields.category_id;


      await db.blog.findByIdAndUpdate(req.params.id,fields)
         .then(async (result) => {
            errorMessage: null,
            req.flash('success', `New Blog updated successfully!`);
            resp.status(200).redirect('/blogs');
         })
         .catch((err) => {
            throw new Error(err);
            const error = new Error(err);
            error.httpStatusCode = 500;
            return next(error);
         });
   });
}

exports.blogsDelete = (req, resp, next) => {
   db.blog.findByIdAndRemove(req.params.id)
    .then(() => {
        req.flash('success', `Blog deleted successfully!`);
        resp.status(200).redirect('/blogs');
    })
    .catch(err => {
        throw new Error(err);
        const error = new Error(err);
        error.httpStatusCode = 500;
        return next(error);
    });
}


exports.blogsStatusChange = async (req, resp, next) => {
   // console.log('status : '+req.params.status);
   // console.log('blog ID : '+req.params.id);


   await db.blog.findByIdAndUpdate(req.params.id, {status: req.params.status})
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



exports.salarySlip = async (req, resp, next) => {
   try {
      resp.render('dashboard/admin/salaryslip/index');
   } catch (error) {
      return next(error);
   }
}

exports.salarySlip2 = async (req, resp, next) => {
   try {
      // const fs = require('fs');
      
      function generatePDF() {
        // Create a new PDF document
        const doc = new PDFDocument();
      
        // Pipe the PDF to a writable stream (e.g., a file)
        const outputPath = 'public/salaryslip_pdfs/output.pdf';
      //   const outputPath = path.join(
      //    __dirname,
      //    "../../../public/"+output.pdf
      // );
        const outputStream = fs.createWriteStream(outputPath);
      
        // Register event listeners for errors and stream closure
        outputStream.on('error', (err) => {
          console.error('Error writing the PDF:', err);
        });
      
        doc.pipe(outputStream);
      
        // Add content to the PDF
        doc.fontSize(24).text('Hello, World!', 100, 100);
      
        // Finalize the PDF and close the stream
        doc.end(() => {
          console.log(`PDF generated and saved to: ${outputPath}`);
        });
      }
      
      generatePDF();

      resp.render('dashboard/admin/salaryslip/index2');
   } catch (error) {
      return next(error);
   }
}



exports.pdfPreview = async (req, resp, next) => {
   async function generatePDF() {
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([600, 400]);
      const font = await pdfDoc.embedFont(PDFDocument.Font.Helvetica);
      page.drawText('Hello, PDF!', {
          x: 50,
          y: page.getHeight() - 50,
          font,
          size: 24,
          color: rgb(0, 0, 0),
      });
      const pdfBytes = await pdfDoc.save();
      return pdfBytes;
   }



   const pdfBytes = await generatePDF();
   resp.contentType('application/pdf');
   resp.send(pdfBytes);
}


exports.downloadPdf = async (req, resp, next) => {

   async function generatePDF() {
      // const customFontBytes = fs.readFileSync('Helvetica.ttf');
      
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([600, 400]);
      console.log('PDFDocument.Font:  '+PDFDocument);


      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      page.drawText('Hello, PDF!', {
          x: 50,
          y: page.getHeight() - 50,
          font,
          size: 24,
          color: rgb(0, 0, 0),
      });
      const pdfBytes = await pdfDoc.save();
      return pdfBytes;
   }


   const pdfBytes = await generatePDF();
   resp.setHeader('Content-Disposition', 'attachment; filename="generated.pdf"');
   resp.contentType('application/pdf');
   resp.send(pdfBytes);
}

