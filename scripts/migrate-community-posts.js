/**
 * Migration script to add userId to existing community posts
 * This script should be run once to update existing posts that don't have userId
 * 
 * Run with: node scripts/migrate-community-posts.js
 */

const { resourcesDb } = require('../src/lib/firebase');
const { collection, getDocs, updateDoc, doc } = require('firebase/firestore');

async function migrateCommunityPosts() {
    console.log('Starting community posts migration...');
    
    try {
        // Get all community posts
        const querySnapshot = await getDocs(collection(resourcesDb, "communityPosts"));
        let updatedCount = 0;
        let totalPosts = querySnapshot.docs.length;
        
        console.log(`Found ${totalPosts} posts to check`);
        
        for (const docSnap of querySnapshot.docs) {
            const postData = docSnap.data();
            
            // Skip if already has userId
            if (postData.userId) {
                console.log(`Post ${docSnap.id} already has userId, skipping`);
                continue;
            }
            
            console.log(`Post ${docSnap.id} missing userId. User: ${postData.user}, Email: ${postData.userEmail}`);
            
            // For posts without userId, we'll need to manually map them
            // This is a limitation since we can't reverse-lookup the Firebase Auth UID from display name/email
            // In a real migration, you'd need to:
            // 1. Get all users from Firebase Auth
            // 2. Match them by email/displayName to posts
            // 3. Update posts with correct userId
            
            // For now, we'll add a placeholder userId that indicates this needs manual attention
            const updateData = {
                userId: 'MIGRATION_NEEDED', // Placeholder - needs manual mapping
                migrationNote: `Original user: ${postData.user}, email: ${postData.userEmail || 'not provided'}`,
                migratedAt: new Date().toISOString()
            };
            
            // Also migrate replies if they exist
            if (postData.replies && Array.isArray(postData.replies)) {
                const migratedReplies = postData.replies.map(reply => {
                    if (!reply.userId) {
                        return {
                            ...reply,
                            userId: 'MIGRATION_NEEDED',
                            migrationNote: `Original user: ${reply.user}, email: ${reply.userEmail || 'not provided'}`
                        };
                    }
                    return reply;
                });
                updateData.replies = migratedReplies;
            }
            
            await updateDoc(doc(resourcesDb, "communityPosts", docSnap.id), updateData);
            updatedCount++;
            console.log(`Updated post ${docSnap.id}`);
        }
        
        console.log(`Migration completed! Updated ${updatedCount} posts out of ${totalPosts} total.`);
        console.log(`Posts with userId='MIGRATION_NEEDED' require manual mapping to Firebase Auth UIDs.`);
        
    } catch (error) {
        console.error('Migration failed:', error);
    }
}

// Run the migration
migrateCommunityPosts();
