import mongoose from 'mongoose';
import 'dotenv/config';
import User from '../models/User.js';
import Org from '../models/Org.js';

const seedConnections = async () => {
  try {
    console.log('🌱 Starting connection seeding...');
    
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URL);
    console.log('✅ Connected to database');

    // Get all users
    const users = await User.find({});
    console.log(`📊 Found ${users.length} users`);

    if (users.length < 2) {
      console.log('❌ Need at least 2 users to create connections');
      process.exit(1);
    }

    // Get all organizations
    const orgs = await Org.find({});
    console.log(`📊 Found ${orgs.length} organizations`);

    // Clear existing connections
    console.log('🧹 Clearing existing connections...');
    await User.updateMany({}, { 
      $set: { followers: [], following: [], connections: [] } 
    });
    await Org.updateMany({}, { 
      $set: { followers: [], followerCount: 0 } 
    });

    // Create user-to-user connections
    console.log('👥 Creating user-to-user connections...');
    
    for (let i = 0; i < users.length; i++) {
      const currentUser = users[i];
      
      // Each user follows 2-5 random other users
      const followCount = Math.floor(Math.random() * 4) + 2; // 2-5 follows
      const potentialFollows = users.filter(u => u._id.toString() !== currentUser._id.toString());
      
      // Shuffle and pick random users to follow
      const shuffled = potentialFollows.sort(() => 0.5 - Math.random());
      const usersToFollow = shuffled.slice(0, Math.min(followCount, potentialFollows.length));
      
      for (const userToFollow of usersToFollow) {
        // Add to current user's following list
        if (!currentUser.following.includes(userToFollow._id)) {
          currentUser.following.push(userToFollow._id);
          
          // Add to other user's followers list
          const otherUser = await User.findById(userToFollow._id);
          if (otherUser && !otherUser.followers.includes(currentUser._id)) {
            otherUser.followers.push(currentUser._id);
            await otherUser.save();
          }
        }
      }
      
      await currentUser.save();
      console.log(`  ✓ ${currentUser.full_name} now follows ${usersToFollow.length} users`);
    }

    // Create user-to-org connections
    if (orgs.length > 0) {
      console.log('🏢 Creating user-to-organization connections...');
      
      for (const user of users) {
        // Each user joins 1-3 random organizations
        const joinCount = Math.floor(Math.random() * 3) + 1; // 1-3 orgs
        const shuffledOrgs = orgs.sort(() => 0.5 - Math.random());
        const orgsToJoin = shuffledOrgs.slice(0, Math.min(joinCount, orgs.length));
        
        for (const org of orgsToJoin) {
          // Add org to user's connections
          if (!user.connections.includes(org._id)) {
            user.connections.push(org._id);
            
            // Add user to org's followers
            const orgDoc = await Org.findById(org._id);
            if (orgDoc && !orgDoc.followers.includes(user._id)) {
              orgDoc.followers.push(user._id);
              orgDoc.followerCount = orgDoc.followers.length;
              await orgDoc.save();
            }
          }
        }
        
        await user.save();
        console.log(`  ✓ ${user.full_name} joined ${orgsToJoin.length} organizations`);
      }
    }

    // Print summary statistics
    console.log('\n📊 Connection Summary:');
    console.log('═══════════════════════════════════════');
    
    for (const user of users) {
      const updated = await User.findById(user._id);
      console.log(`\n👤 ${updated.full_name} (@${updated.user_name})`);
      console.log(`   Followers: ${updated.followers.length}`);
      console.log(`   Following: ${updated.following.length}`);
      console.log(`   Organizations: ${updated.connections.length}`);
    }

    if (orgs.length > 0) {
      console.log('\n🏢 Organization Membership:');
      console.log('═══════════════════════════════════════');
      for (const org of orgs) {
        const updated = await Org.findById(org._id);
        console.log(`\n${updated.name}`);
        console.log(`   Members: ${updated.followerCount}`);
      }
    }

    console.log('\n✅ Connection seeding completed successfully!');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error seeding connections:', error);
    process.exit(1);
  }
};

seedConnections();