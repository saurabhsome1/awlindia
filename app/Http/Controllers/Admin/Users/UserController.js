const db = require('../../../../../models');
const roles = require('../../../Helper/UserRolesHelperFunctions');
const { validationResult } = require('express-validator');

exports.index = async (req,res,next) => {  
    // console.log('hello...............',await roles.usersByRoles());
    try {
        res.render('dashboard/admin/user/index',{
            users:  await roles.usersByRoles(),
            pageTitle: "Home Page"
        });
    } catch (error) {
        return next(error);
    } 
}

exports.create = async (req, res, next) => {
    //res.sendFile(path.join(__dirname,'../','views','user','create.html'));   
    await db.role.find()
        .then( (roles) =>{
            return roles;
        })
        .then( (roles) =>{
            res.render('dashboard/admin/user/create',{
            pageTitle: "Add User",
            errorMessage: null,
            roleList: roles
        });    
    });
}

exports.edit = async (req, res, next) => {
    let roles = await db.role.find()
                .then( (roles) =>{
                    return roles;
                });
    await db.user.findById(req.params.id)
        .then( async(result) => {   
            var role_new = await db.UserHasRole.findOne({ UserId: result._id })
                .then(async (has_role) => {
                    const role = await db.role.findOne({ _id: has_role.RoleId });
                    return role;
                })
                .then(async (final) => {
                    return final.name;
                });
            // .then( (roles,result) =>{
                res.render('dashboard/admin/user/edit',{
                pageTitle: "Add User",
                errorMessage: null,
                user: result,
                role: role_new,
                roleList: roles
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

exports.store = async (req,res,next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        console.log(errors.array())
        console.log(req.body)
        return res.status(422).render('dashboard/admin/user/create',{
            pageTitle: "Add User",
            errorMessage: errors.array(),
            roleList:  await db.role.find()
        });
    }
    req.body.status = 0;
    await new db.user(req.body).save()
    .then((user) => {
        new db.UserHasRole({
            UserId: user.id,
            RoleId: req.body.role
        }).save();

        req.flash('success', `New User added ${ req.body.name } successfully!`);
        res.status(200).redirect('/users');

    })
    .catch((err) => {
        throw new Error(err);
        const error = new Error(err);
        error.httpStatusCode = 500;
        return next(error);
    });
}

exports.update = (req,res,next) => {
    db.user.findByIdAndUpdate(req.params.id,
        req.body
    )
    .then(async(result) => {
        await db.UserHasRole.updateOne({UserId:req.params.id},{
            RoleId: req.body.role
        });
        req.flash('success', `User update ${ req.body.name } successfully!`);
        res.status(200).redirect('/users');
    })
    .catch(err =>{
        throw new Error(err);
        const error = new Error(err);
        error.httpStatusCode = 500;
        return next(error);
    });    
}

exports.delete = (req,res,next) => {
    db.user.findByIdAndRemove(req.params.id)
    .then(() => {
        req.flash('success', `User deleted successfully!`);
        res.status(200).redirect('/users');
    })
    .catch(err => {
        throw new Error(err);
        const error = new Error(err);
        error.httpStatusCode = 500;
        return next(error);
    }); 
}


exports.statusChangeActive = (req,res,next) => {
    db.user.findByIdAndUpdate(req.params.id,
        {status: 1}
    )
    .then(() => {
        req.flash('success', `Status updated successfully!`);
        res.status(200).redirect('/users');
    })
    .catch(err => {
        throw new Error(err);
        const error = new Error(err);
        error.httpStatusCode = 500;
        return next(error);
    }); 
}

exports.statusChangeInactive = (req,res,next) => {
    db.user.findByIdAndUpdate(req.params.id,
        {status: 0}
    )
    .then(() => {
        req.flash('success', `Status updated successfully!`);
        res.status(200).redirect('/users');
    })
    .catch(err => {
        throw new Error(err);
        const error = new Error(err);
        error.httpStatusCode = 500;
        return next(error);
    }); 
}