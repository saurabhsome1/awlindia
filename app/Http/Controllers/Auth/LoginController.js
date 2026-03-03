const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require("../../../../models");

exports.index = (req, resp, next) =>{
    return resp.render('front-end/auth/login',{
        errorMessage: []
    });
}




exports.loginApi = async (req,resp,next) => {  
    await db.user.findOne({
            email: req.body.email,
            status: 1,
    })
    .then(async(user) =>{         
        if(!user){
            resp.status(200).json({message: 'User not found. Please sign up!', error: true});
        }
        else
        {


            console.log('user: '+user);
            let user_has_role = await db.UserHasRole.findOne({ UserId: user.id }).exec();


            if(user_has_role)
            {
                var role='';
                var role_permission = '';
                var rolePermissionArray = [];

                let roleData = await db.role.findOne({ _id: user_has_role.RoleId }).exec();
                role = roleData.name;
                role_permission = roleData.permission_id;

            }
            


            bcrypt.compare(req.body.password, user.password)
            .then(async result =>{
                if(!result){
                    resp.status(200).json({message: 'Invalid Credentials!', error: true});
                }
                else
                {

                    //HANDLE FCM TOKEN START
                    if(req.body.fcm_token)
                    {
                        await db.user.findByIdAndUpdate(user._id,{
                            fcm_token:req.body.fcm_token
                        }).exec();
                    }
                    //HANDLE FCM TOKEN END
                    

                    let payload = {
                        auth: true,
                        name: user.name,
                        email: user.email

                    };
                
                    let accessToken = jwt.sign(payload, 'longest secreate key node admin', {
                        algorithm: "HS256",
                        expiresIn: '60d' // Set expiry time to two months
                    });
                    
                    resp.cookie("jwt", accessToken, { httpOnly: true/*, samesite:"lax"*/});
                    resp.status(200).json({message: 'Logged In Successfully!', error: false, accessToken: accessToken, username: user.name, email: user.email, role:role});
                }
                
                
                
            })
        
    }
        
    })
    .catch(error => {
        throw new Error(error);
    });    
}

