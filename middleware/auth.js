const jwt = require("jsonwebtoken");
const keys = require("../config/keys");

module.exports = function(req, res, next) {
  //Get token from header
  const token = req.header("x-auth-token");
  //Check for token
  if (!token) {
    return res.status(401).json({ msg: "No token, authorization denied" });
  }
  //Verify token
  try {
    const decoded = jwt.verify(token, keys.secretOrKey, { algorithms: ["HS256"] });
    if (!decoded || !decoded.user || typeof decoded.user.id !== "string" || !/^[a-fA-F0-9]{24}$/.test(decoded.user.id)) {
      return res.status(401).json({ msg: "Token is not valid" });
    }
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ msg: "Token is not valid" });
  }
};
