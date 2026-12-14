const { spawn } = require('child_process');
const qrcode = require('qrcode-terminal');

console.log('1. Starting PulseAlpha Frontend...');
const vite = spawn('npm', ['run', 'dev'], { shell: true });

let tunnelStarted = false;

vite.stdout.on('data', (data) => {
  const text = data.toString();
  if (text.includes('5173') && !tunnelStarted) {
    tunnelStarted = true;
    console.log('2. Frontend Ready! Creating Mobile Tunnel...\n');
    startCloudflareTunnel();
  }
});

vite.stderr.on('data', (data) => {
  const err = data.toString();
  if (err.toLowerCase().includes('error')) {
    console.error('Vite Error:', err);
  }
});

function startCloudflareTunnel() {
  const tunnel = spawn(
    'npx',
    ['cloudflared', 'tunnel', '--url', 'http://127.0.0.1:5173'],
    { shell: true }
  );

  let qrPrinted = false;
  const checkUrl = (chunk) => {
    const str = chunk.toString();
    const match = str.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i);
    if (match && !qrPrinted) {
      qrPrinted = true;
      console.log('\n=============================================');
      console.log('PUDHU PHONE LINK:', match[0]);
      console.log('=============================================\n');
      qrcode.generate(match[0], { small: true });
      console.log('\nIndha PUDHU QR code-a mattum phone-la scan pannu!\n');
    }
  };

  tunnel.stdout.on('data', checkUrl);
  tunnel.stderr.on('data', checkUrl);
}