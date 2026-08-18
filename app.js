// Root entry point for AWS Elastic Beanstalk
// This delegates to the backend server

require('child_process').spawn('npm', ['start'], {
  cwd: __dirname + '/backend',
  stdio: 'inherit',
  shell: true
});
