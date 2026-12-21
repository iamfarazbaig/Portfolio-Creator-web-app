const Profile = require("../models/Profile");
const User = require("../models/User");
const Post = require("../models/Post");

const { validationResult } = require("express-validator");
//get current user profile
exports.currentUser = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user.id }).populate(
      "user",
      ["name", "avatar"]
    );
    if (!profile) {
      return res
        .status(400)
        .json({ msg: `No profile exists for user ${req.user.name}` });
    }
    res.json(profile);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
};

//create or update user profile
exports.createUpdateUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  const { company, location, bio, status, skills, linkedin, github } = req.body;
  //Build profile object
  const profileFields = {};
  profileFields.user = req.user.id;
  if (company) profileFields.company = company;
  if (location) profileFields.location = location;
  if (bio) profileFields.bio = bio;
  if (status) profileFields.status = status;
  if (skills) {
    profileFields.skills = skills.split(",").map(skill => skill.trim()); //turning comma separated values to array
  }

  //Build social object
  profileFields.social = {};
  if (linkedin) profileFields.linkedin = linkedin;
  if (github) profileFields.github = github;

  try {
    let profile = await Profile.findOne({ user: req.user.id }); //find profile by user which comes from token id. use await in front of every mongoose method
    if (profile) {
      //Update profile
      profile = await Profile.findOneAndUpdate(
        { user: req.user.id },
        { $set: profileFields },
        { returnNewDocument: true } //new
      );
      return res.json(profile);
    }
    //if profile not found,create it
    profile = new Profile(profileFields);
    await profile.save();
    res.json(profile);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
  // console.log(profileFields.skills);
};

//get all profiles
exports.getAllProfiles = async (req, res) => {
  try {
    const profiles = await Profile.find().populate("user", ["name", "avatar"]);
    res.json(profiles);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
};

//get profile by user id
exports.getUserById = async (req, res) => {
  try {
    const profile = await Profile.findOne({
      user: req.params.user_id
    }).populate("user", ["name", "avatar"]);

    if (!profile) return res.status(400).json({ msg: "Profile not found" });
    res.json(profile);
  } catch (err) {
    console.error(err.message);
    if (err.kind === "ObjectId") {
      return res.status(400).json({ msg: "Profile not found" });
    }
    res.status(500).send("Server Error");
  }
};

//delete profile
exports.deleteProfile = async (req, res) => {
  try {
    await Profile.findOneAndDelete({ user: req.user.id }); //remove profile
    await User.findOneAndDelete({ _id: req.user.id }); //remove user
    await Post.deleteMany({ user: req.user.id }); //remove post
    res.json({ msg: "User deleted" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
};

//adding experience
exports.addExperience = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  const { title, company, location, from, to } = req.body;
  const newExp = {
    title,
    company,
    location,
    from,
    to
  };
  // newExp.user = req.user.id;
  try {
    const profile = await Profile.findOne({ user: req.user.id });
    profile.experience.unshift(newExp);
    await profile.save();
    res.json(profile);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
};

//delete experience
exports.deleteExperience = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user.id });
    //get remove index
    const removeIndex = profile.experience
      .map(item => item.id)
      .indexOf(req.params.exp_id);
    profile.experience.splice(removeIndex, 1);
    await profile.save();
    res.status(200).json(profile);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
};

//add education
exports.addEducation = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  const { school, degree, fieldofstudy, from, to } = req.body;
  const newEdu = {
    school,
    degree,
    fieldofstudy,
    from,
    to
  };
  try {
    const profile = await Profile.findOne({ user: req.user.id });
    profile.education.unshift(newEdu);
    await profile.save();
    res.json(profile);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
};

//delete education
exports.deleteEducation = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user.id });
    //get remove index
    const removeIndex = profile.education
      .map(item => item.id)
      .indexOf(req.params.edu_id);
    profile.education.splice(removeIndex, 1);
    await profile.save();
    res.status(200).json(profile);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
};

//get github repo
exports.getGithub = async (req, res) => {
  const username = req.params.username;
  if (typeof username !== "string" || !/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/.test(username)) {
    return res.status(400).json({ msg: "Invalid GitHub username" });
  }
  const headers = { "user-agent": "node-js", accept: "application/vnd.github+json" };
  if (process.env.GITHUB_API_TOKEN) headers.authorization = "Bearer " + process.env.GITHUB_API_TOKEN;
  try {
    const response = await fetch("https://api.github.com/users/" + encodeURIComponent(username) + "/repos?per_page=5&sort=created:asc", {
      headers, redirect: "error", signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) return res.status(response.status === 404 ? 404 : 502).json({ msg: "GitHub API unavailable" });
    const body = await response.json();
    if (!Array.isArray(body)) return res.status(502).json({ msg: "GitHub API unavailable" });
    return res.json(body);
  } catch {
    return res.status(502).json({ msg: "GitHub API unavailable" });
  }
};
