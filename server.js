// Root entry point for AWS Elastic Beanstalk
// Delegate to backend server with proper paths

const path = require('path');
const backendDir = path.join(__dirname, 'backend');

// Set environment variable for backend to know where root is
process.env.ROOT_DIR = __dirname;

// Change to backend directory
process.chdir(backendDir);

// Load backend server
require(path.join(backendDir, 'server.js'));
