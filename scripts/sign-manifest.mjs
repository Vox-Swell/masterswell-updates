#!/usr/bin/env node
// Offline RSA-SHA256 signer & verifier for MasterSwell's update manifest (latest.json -> latest.json.sig).
// Usage:
//   node scripts/sign-manifest.mjs --key /path/to/update-private.pem [--manifest latest.json]
//   node scripts/sign-manifest.mjs --keygen   (prints a new RSA-2048 keypair + hex modulus for cmake/LicenseConfig.cmake)
import crypto from 'node:crypto';
import fs from 'node:fs';

const args = process.argv.slice(2);
const flag = (name) => {
  const idx = args.indexOf(name);
  return idx >= 0 && idx + 1 < args.length ? args[idx + 1] : null;
};

if (args.includes('--keygen')) {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const jwk = publicKey.export({ format: 'jwk' });
  const modHex = Buffer.from(jwk.n, 'base64url').toString('hex');
  console.log('=== PUBLIC MODULUS HEX (paste into MasterSwell/cmake/LicenseConfig.cmake -> MASTERSWELL_UPDATE_SIGNING_MODULUS_HEX) ===');
  console.log(modHex);
  console.log('\n=== PRIVATE KEY PEM (save offline in ~/Documents/SwellAudio-Secrets/, NEVER commit!) ===');
  console.log(privateKey.export({ type: 'pkcs8', format: 'pem' }));
  process.exit(0);
}

const keyPath = flag('--key');
const manifestPath = flag('--manifest') || 'latest.json';
if (!keyPath) {
  console.error('Usage: node scripts/sign-manifest.mjs --key <private.pem> [--manifest latest.json]');
  process.exit(1);
}

const manifestBytes = fs.readFileSync(manifestPath);
const privatePem = fs.readFileSync(keyPath, 'utf8');
const signature = crypto.sign('sha256', manifestBytes, privatePem);
const sigPath = `${manifestPath}.sig`;
fs.writeFileSync(sigPath, `${signature.toString('base64')}\n`, 'utf8');

const pubKey = crypto.createPublicKey(privatePem);
const ok = crypto.verify('sha256', manifestBytes, pubKey, signature);
if (!ok) {
  console.error('Signature self-verification failed!');
  process.exit(1);
}
console.log(`Signed ${manifestPath} -> ${sigPath} (verified OK)`);
