import User from '../models/User.js';
import Org from '../models/Org.js';

// Follow/Unfollow User
export const followUser = async (req, res) => {
  try {
    const { userId } = req.params; // User to follow
    const currentUserId = req.user.userId; // Current user from token

    if (userId === currentUserId) {
      return res.status(400).json({ error: "You cannot follow yourself" });
    }

    const userToFollow = await User.findById(userId);
    const currentUser = await User.findById(currentUserId);

    if (!userToFollow || !currentUser) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check if already following
    const isFollowing = currentUser.following.includes(userId);

    if (isFollowing) {
      // Unfollow
      currentUser.following = currentUser.following.filter(
        id => id.toString() !== userId
      );
      userToFollow.followers = userToFollow.followers.filter(
        id => id.toString() !== currentUserId
      );

      await currentUser.save();
      await userToFollow.save();

      return res.json({ 
        message: "Unfollowed successfully", 
        isFollowing: false,
        followersCount: userToFollow.followers.length
      });
    } else {
      // Follow
      currentUser.following.push(userId);
      userToFollow.followers.push(currentUserId);

      await currentUser.save();
      await userToFollow.save();

      return res.json({ 
        message: "Followed successfully", 
        isFollowing: true,
        followersCount: userToFollow.followers.length
      });
    }
  } catch (error) {
    console.error('Follow/Unfollow error:', error);
    res.status(500).json({ error: "Server error" });
  }
};

// Get User Followers
export const getUserFollowers = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId)
      .populate('followers', 'full_name user_name profile_pic bio')
      .select('followers');

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ followers: user.followers });
  } catch (error) {
    console.error('Get followers error:', error);
    res.status(500).json({ error: "Server error" });
  }
};

// Get User Following
export const getUserFollowing = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId)
      .populate('following', 'full_name user_name profile_pic bio')
      .select('following');

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ following: user.following });
  } catch (error) {
    console.error('Get following error:', error);
    res.status(500).json({ error: "Server error" });
  }
};

// Join/Leave Organization
export const joinOrganization = async (req, res) => {
  try {
    const { orgId } = req.params;
    const userId = req.user.userId;

    const org = await Org.findById(orgId);
    const user = await User.findById(userId);

    if (!org || !user) {
      return res.status(404).json({ error: "Organization or user not found" });
    }

    // Check if already a member
    const isMember = org.followers.includes(userId);

    if (isMember) {
      // Leave organization
      org.followers = org.followers.filter(
        id => id.toString() !== userId
      );
      org.followerCount = org.followers.length;

      user.connections = user.connections.filter(
        id => id.toString() !== orgId
      );

      await org.save();
      await user.save();

      return res.json({ 
        message: "Left organization successfully", 
        isMember: false,
        memberCount: org.followerCount
      });
    } else {
      // Join organization
      org.followers.push(userId);
      org.followerCount = org.followers.length;
      
      user.connections.push(orgId);

      await org.save();
      await user.save();

      return res.json({ 
        message: "Joined organization successfully", 
        isMember: true,
        memberCount: org.followerCount
      });
    }
  } catch (error) {
    console.error('Join/Leave organization error:', error);
    res.status(500).json({ error: "Server error" });
  }
};

// Get Organization Members
export const getOrgMembers = async (req, res) => {
  try {
    const { orgId } = req.params;

    const org = await Org.findById(orgId)
      .populate('followers', 'full_name user_name profile_pic bio')
      .select('followers followerCount');

    if (!org) {
      return res.status(404).json({ error: "Organization not found" });
    }

    res.json({ 
      members: org.followers,
      memberCount: org.followerCount
    });
  } catch (error) {
    console.error('Get org members error:', error);
    res.status(500).json({ error: "Server error" });
  }
};

// Get User Organizations
export const getUserOrganizations = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId)
      .populate('connections')
      .select('connections');

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ organizations: user.connections });
  } catch (error) {
    console.error('Get user organizations error:', error);
    res.status(500).json({ error: "Server error" });
  }
};

// Check Connection Status
export const checkConnectionStatus = async (req, res) => {
  try {
    const { targetId, type } = req.params; // type: 'user' or 'org'
    const userId = req.user.userId;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    let isConnected = false;

    if (type === 'user') {
      isConnected = user.following.includes(targetId);
    } else if (type === 'org') {
      isConnected = user.connections.includes(targetId);
    }

    res.json({ isConnected });
  } catch (error) {
    console.error('Check connection status error:', error);
    res.status(500).json({ error: "Server error" });
  }
};

// Get Connection Suggestions (Users you might want to follow)
export const getConnectionSuggestions = async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Find users not already followed, excluding self
    const suggestions = await User.find({
      _id: { 
        $nin: [...user.following, userId] 
      },
      verified: true
    })
      .select('full_name user_name profile_pic bio followers')
      .limit(10)
      .sort({ 'followers.length': -1 }); // Sort by popularity

    res.json({ suggestions });
  } catch (error) {
    console.error('Get connection suggestions error:', error);
    res.status(500).json({ error: "Server error" });
  }
};