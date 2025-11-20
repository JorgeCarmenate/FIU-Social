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
  bio: {type: String, default: 'Hey there fellow Panthers! 🐾'},
  profile_pic: {type: String, default: 'https://ui-avatars.com/api/?name=User&background=B6862C&color=fff'},
  cover_photo: {type: String, default: 'https://images.unsplash.com/photo-1557682250-33bd709cbe85?w=1200&h=400&fit=crop'},
  followers: [{type: String, ref: 'User'}],
  following: [{type: String, ref: 'User'}],
  organizations: [{type: String, ref: 'Org'}],
},{timestamps: true, minimize: false})

const User = mongoose.model('User', userSchema)

export default User