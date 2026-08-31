const admin = require('firebase-admin');

// Initialize without parameters, it will try to use GOOGLE_APPLICATION_CREDENTIALS or Firebase CLI auth
try {
  admin.initializeApp();
  console.log("Admin SDK initialized successfully!");
  
  // Test if we can list users
  admin.auth().listUsers(10).then((listUsersResult) => {
    console.log("Successfully fetched users:", listUsersResult.users.length);
    process.exit(0);
  }).catch((error) => {
    console.log("Error listing users:", error.message);
    process.exit(1);
  });
} catch (e) {
  console.log("Failed to initialize:", e.message);
  process.exit(1);
}
