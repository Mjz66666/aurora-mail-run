// Optional loopback preview. Restrict the server to the flight deck's two file types.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const port = Number(process.env.PORT || 8080);
createServer(async (request, response) => {
  const path = request.url?.split('?')[0] || '/';
  const file = path === '/' ? '/index.html' : path;
  try {
    if (!/^\/(index\.html|src\/[\w-]+\.js)$/.test(file)) throw Error();
    const data = await readFile(new URL('./game' + file, import.meta.url));
    const type = file.endsWith('.js') ? 'text/javascript' : 'text/html';
    response.writeHead(200, {'Content-Type': type + '; charset=utf-8'});
    response.end(data);
  } catch {
    response.writeHead(404).end();
  }
}).listen(port, '127.0.0.1', () => console.log(`Flight deck at http://127.0.0.1:${port}`));
