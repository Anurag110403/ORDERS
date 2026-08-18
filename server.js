// Root entry point for AWS Elastic Beanstalk
// This file delegates to backend/server.js with proper setup

const path = require('path');
const rootDir = __dirname;
const backendDir = path.join(rootDir, 'backend');
const frontendBuildDir = path.join(rootDir, 'frontend', 'build');

// Set environment variables so backend modules know the root context
process.env.ROOT_DIR = rootDir;
process.env.FRONTEND_BUILD_PATH = frontendBuildDir;

// Add backend to Node's module search paths
module.paths.push(path.join(backendDir, 'node_modules'));
module.paths.push(path.join(backendDir));

// Change working directory to backend for relative path operations
process.chdir(backendDir);

// Start the backend server
try {
  console.log(`[Root] Starting from directory: ${process.cwd()}`);
  console.log(`[Root] Frontend build path: ${frontendBuildDir}`);
  require(path.join(backendDir, 'server.js'));
} catch (error) {
  console.error('[Root] Failed to start server:', error);
  process.exit(1);
}
