const User = require("../model/user.model");
const ApiError = require("../../../utils/ApiError");

async function createUser(data) {
  return User.create(data);
}

async function getUserById(id) {
  const user = await User.findByPk(id);
  if (!user) throw new ApiError(404, "User not found");
  return user;
}

module.exports = { createUser, getUserById };
