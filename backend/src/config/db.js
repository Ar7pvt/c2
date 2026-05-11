const dns = require('dns');
const mongoose = require('mongoose');

dns.setDefaultResultOrder('ipv4first');

function isSrvLookupRefused(err) {
  return (
    err?.code === 'ECONNREFUSED' && String(err?.syscall || '').toLowerCase().includes('querysrv')
  );
}

async function connectDB() {
  const raw = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/c6';
  const uri = raw.trim();
  const options = {
    serverSelectionTimeoutMS: 25_000,
    family: 4
  };

  if (process.env.MONGO_DNS_SERVERS) {
    dns.setServers(
      process.env.MONGO_DNS_SERVERS.split(',').map((s) => s.trim()).filter(Boolean)
    );
  }

  try {
    await mongoose.connect(uri, options);
  } catch (err) {
    const canRetryWithPublicDns =
      uri.startsWith('mongodb+srv://') &&
      isSrvLookupRefused(err) &&
      !process.env.MONGO_DNS_SERVERS &&
      process.env.MONGO_SKIP_PUBLIC_DNS_RETRY !== '1';

    if (!canRetryWithPublicDns) {
      throw err;
    }

    console.warn(
      '[MongoDB] SRV DNS lookup was refused by your system resolver. Retrying with 8.8.8.8 and 1.1.1.1.'
    );
    dns.setServers(['8.8.8.8', '1.1.1.1']);
    await mongoose.disconnect().catch(() => {});
    await mongoose.connect(uri, options);
  }

  console.log('MongoDB connected');
}

module.exports = { connectDB };
