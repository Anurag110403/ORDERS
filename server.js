// Root entry point for AWS Elastic Beanstalk
// Change to backend directory and start the server

const path = require('path');
process.chdir(path.join(__dirname, 'backend'));

// Now load and start the backend server
require('./server.js');
