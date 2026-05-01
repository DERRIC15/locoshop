function info(message, meta) {
  console.log(JSON.stringify({ level: 'info', message, meta, time: new Date().toISOString() }));
}

function error(err) {
  const payload = err instanceof Error ? { message: err.message, stack: err.stack } : err;
  console.error(JSON.stringify({ level: 'error', error: payload, time: new Date().toISOString() }));
}

module.exports = { info, error };
