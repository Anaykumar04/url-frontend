const fs = require('fs');
let c = fs.readFileSync('server.ts', 'utf8');
c = c.replace(/\\`/g, '`').replace(/\\\$/g, '$');
fs.writeFileSync('server.ts', c);
