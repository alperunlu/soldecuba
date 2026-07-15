const { spawn } = require('child_process');
const path = require('path');

const child = spawn('npx', ['eas', 'build', '--platform', 'ios', '--profile', 'production', '--non-interactive'], {
  stdio: ['pipe', 'pipe', 'pipe'],
  cwd: __dirname,
  shell: true,
  env: { ...process.env, CI: 'true', EXPO_DEBUG: '1' }
});

child.stdout.on('data', d => process.stdout.write(d));
child.stderr.on('data', d => process.stderr.write(d));

child.on('close', code => {
  console.log('\n[BUILD EXIT CODE:', code, ']');
  process.exit(code || 0);
});

// Auto-yes to all prompts
function sendYes() {
  try { child.stdin.write('y\n'); } catch(e) {}
}
setTimeout(sendYes, 3000);
setTimeout(sendYes, 6000);

setTimeout(() => process.exit(1), 180000);
