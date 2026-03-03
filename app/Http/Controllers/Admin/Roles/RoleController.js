const db = require('../../../../../models');
const { validationResult } = require('express-validator');
const Role = db.role;
const util = require('util');
const { MongoClient, ObjectId } = require('mongodb');

exports.index = async (req, resp, next) => {
    // await db.role.distinct('name')

    await db.role.aggregate([
        {
            $group: {
            _id: '$name',
            role_id: { $first: '$_id' },
            name: { $first: '$name' },

            }
        },
        {
            $project: {
            _id: 0,
            name: '$_id',
            role_id: 1,
            // cityname: 1,
            }
        }
    ]).sort({"createdAt": +1})
    .then((result) => {
        // console.log('result: '+util.inspect(result));
        resp.render('dashboard/admin/role/index',{
            roleList: result,
            pageTitle: 'Roles'
        });        
    })
    .catch(error => {
        throw new Error(error);
    });
} 

exports.create = async (req, resp, next) =>{
    var permissions = await db.permission.find().exec();
    console.log('abcd: '+util.inspect(permissions));
    resp.render('dashboard/admin/role/create',{
        pageTitle: 'Roles',
        permissions: permissions
        
    });
}

exports.edit = async (req, resp, next) =>{
    let roles = await db.role.find()
                .then( (roles) =>{
                    return roles;
                });
    await db.role.findOne({ _id: req.params.id})
    .then(async (result) => {
        resp.render('dashboard/admin/role/edit',{
            role: result,
            roleList: roles,
            pageTitle: 'Roles',
            permissions: await db.permission.find().exec()

        });  
    })
    .catch(() => {
        throw new Error(error);
    });
}

exports.store = (req, resp, next) =>{
        req.body.permission_id = req.body.permissions.join(',');
        new Role(req.body).save()
        .then(() => {
            req.flash('success', `New Role added ${ req.body.name } successfully!`);
            resp.status(200).redirect('/roles');
        })
        .catch(() => {
            throw new Error(error);
        });


    // for(var i=0;i<req.body.permissions.length;i++)
    // {
        
    //     req.body.permission_id = req.body.permissions[i];
    //     new Role(req.body).save();
    //     // .then(() => {
    //     //     req.flash('success', `New Role added ${ req.body.name } successfully!`);
    //     //     resp.status(200).redirect('/roles');
    //     // })
    //     // .catch(() => {
    //     //     throw new Error(error);
    //     // });
    // }
    // req.flash('success', `New Role added ${ req.body.name } successfully!`);
    // resp.status(200).redirect('/roles');



    // // for(var i=0;i<req.body.permissions.length;i++)
    // // {
        
    //     new Role({name: req.body.name}).save()
    //     .then(() => {
    //         new RoleHasPermission({name: req.body.name}).save()
    //         .then(() => {
    //             new Role({name: req.body.name}).save()
    //             req.flash('success', `New Role added ${ req.body.name } successfully!`);
    //             resp.status(200).redirect('/roles');
    //         })
    //         .catch(() => {
    //             throw new Error(error);
    //         });
    //         // req.flash('success', `New Role added ${ req.body.name } successfully!`);
    //         // resp.status(200).redirect('/roles');
    //     })
    //     .catch(() => {
    //         throw new Error(error);
    //     });
    // // }
}

exports.update =async (req, resp, next) =>{
    // console.log('length:'+req.body.permissions.length);
    // console.log('array:'+req.body.permissions);


    if(Array.isArray(req.body.permissions))
    {
        req.body.permission_id = req.body.permissions.join(',');
    }
    else
    {
        req.body.permission_id = req.body.permissions;
    }

    await db.role.findByIdAndUpdate(req.params.id, req.body)
    .then( () => {      
        // // for(var i=0;i<req.body.permissions.length;i++)
        // // {
        //     // req.body.permission_id = req.body.permissions;
        //     req.body.permission_id = req.body.permissions.join(',')
        //     req.body.name = req.body.name;
        //     // req.body.user_id = userData._id;


        //     new Role(req.body).save();
        // }
        req.flash('success', `Role updated ${ req.body.name } successfully!`);
        resp.status(200).redirect('/roles');
    })





    // var userData = await db.user.findOne({email: 'admin@admin.com'}).exec();
    // var roleData = await db.role.findById(req.params.id).exec();

    // await db.role.find({ name: roleData.name }).remove()
    // .then( () => {      
    //     for(var i=0;i<req.body.permissions.length;i++)
    //     {
    //         req.body.permission_id = req.body.permissions[i];
    //         req.body.name = req.body.name;
    //         req.body.user_id = userData._id;


    //         new Role(req.body).save();
    //     }
    //     req.flash('success', `Role updated ${ req.body.name } successfully!`);
    //     resp.status(200).redirect('/roles');
    // })

    

    // console.log(req.body)
    // await Role.findByIdAndUpdate(req.params.id,{
    //     name:req.body.description
    // })
    // .then( result => {        
    //     req.flash('warning', `Role updated ${ req.body.description } successfully!`)
    //     resp.status(200).redirect('/roles');
    // })
    // .catch(error => {
    //     throw new Error(error);
    // })
}

exports.delete = async (req, resp, next) =>{
    // await db.role.findByIdAndRemove(req.params.id)
    await db.role.find({ name: req.params.name }).remove()
    .then( () => {      
        req.flash('warning', `Role deleted successfully!`);        
        resp.status(200).redirect('/roles');
    })
    .catch(error => {
        throw new Error(error);
    })
}