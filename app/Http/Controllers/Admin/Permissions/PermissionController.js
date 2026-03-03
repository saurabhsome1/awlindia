const db = require('../../../../../models');
const { validationResult } = require('express-validator');
const Permission = db.permission;


exports.index = async (req, resp, next) => {

    await db.permission.find()
    .then((result) => {
        resp.render('dashboard/admin/permission/index',{
            permissionList: result,
            pageTitle: 'Permissions'
        });        
    })
    .catch(error => {
        throw new Error(error);
    });
} 

exports.create = (req, resp, next) =>{
    resp.render('dashboard/admin/permission/create',{
        pageTitle: 'Permissions'
        
    });
}

exports.edit = async (req, resp, next) =>{
    let permissions = await db.permission.find()
                .then( (permissions) =>{
                    return permissions;
                });
    await db.permission.findById(req.params.id)
    .then((result) => {
        resp.render('dashboard/admin/permission/edit',{
            permission: result,
            permissionList: permissions,
            pageTitle: 'Permissions'
        });  
    })
    .catch(() => {
        throw new Error(error);
    });
}

exports.store = (req, resp, next) =>{
    new Permission(req.body).save()
    .then(() => {
        req.flash('success', `New Permission added ${ req.body.name } successfully!`);
        resp.status(200).redirect('/permissions');
    })
    .catch(() => {
        throw new Error(error);
    });
}

exports.update =async (req, resp, next) =>{
    console.log(req.body)
    await Permission.findByIdAndUpdate(req.params.id,{
        name:req.body.description
    })
    .then( result => {        
        req.flash('warning', `Permission updated ${ req.body.description } successfully!`)
        resp.status(200).redirect('/permissions');
    })
    .catch(error => {
        throw new Error(error);
    })
}

exports.delete = async (req, resp, next) =>{
    await db.permission.findByIdAndRemove(req.params.id)
    .then( () => {      
        req.flash('warning', `Permission deleted successfully!`);        
        resp.status(200).redirect('/permissions');
    })
    .catch(error => {
        throw new Error(error);
    })
}