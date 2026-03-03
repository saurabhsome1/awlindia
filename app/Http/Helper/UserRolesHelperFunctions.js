const db = require("../../../models");

exports.usersByRoles = async function (id) {
  const users = await db.user.find().exec();
  var updated_users = [];
  for (var i = 0; i < users.length; i++) {
    var role_new = await db.UserHasRole.findOne({
      UserId: users[i]._id,
    }).exec();

    const role = await db.role.findOne({ _id: role_new.RoleId }).exec();
    updated_users.push({
      id: users[i].id,
      name: users[i].name,
      email: users[i].email,
      roles: role.name,
      status: users[i].status,
    });
  }
  return updated_users;
};
