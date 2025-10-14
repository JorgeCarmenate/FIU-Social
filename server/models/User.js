import mongoose from "mongoose";

//user scheme for data storage
const userSchema = new mongoose.Schema({
  _id: {type: String, required: true},
  email: {type: String, required: true, unique: true},
  full_name: {type: String, required: true},
  user_name: {type: String, unique: true},
  panther_ID: {type: Number, unique: true},
  password: {type: String, required: true},
  verified: {type: Boolean, default: false},
  verificationToken: {type: String},
  bio: {type: String, default: 'Hey there fellow Panthers! I'},
  profile_pic: {type: String, default: ''},
  cover_photo: {type: String, default: ''},
  followers: [{type: String, ref: 'User'}],
  following: [{type: String, ref: 'User'}],
  connections: [{type: String, ref: 'User'}],
},{timestamps: true, minimize: false})

const User = mongoose.model('User', userSchema)

export default User