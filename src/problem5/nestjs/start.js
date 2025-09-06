const { spawn } = require('child_process');

console.log('🚀 Starting NestJS CRUD Server...\n');

const child = spawn('npm', ['run', 'start:dev'], {
    stdio: 'inherit',
    shell: true
});

child.on('error', (error) => {
    console.error('Error starting server:', error);
});

child.on('close', (code) => {
    console.log(`Server process exited with code ${code}`);
});

// Handle process termination
process.on('SIGINT', () => {
    console.log('\n🛑 Stopping server...');
    child.kill('SIGINT');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n🛑 Stopping server...');
    child.kill('SIGTERM');
    process.exit(0);
});
