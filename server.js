// Root entry point for AWS Elastic Beanstalk
// Start the backend server

const { spawn } = require('child_process');
const path = require('path');

const backendDir = path.join(__dirname, 'backend');
const backendProcess = spawn('node', ['server.js'], {
  cwd: backendDir,
  stdio: 'inherit',
  shell: true
});

// Keep this process running
process.on('SIGTERM', () => {
  backendProcess.kill();
  process.exit(0);
});
