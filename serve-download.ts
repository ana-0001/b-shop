const server = Bun.serve({
  port: 3000,
  fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === '/b-shop-project.zip') {
      const file = Bun.file('/home/z/my-project/download/b-shop-project.zip');
      return new Response(file, {
        headers: {
          'Content-Type': 'application/zip',
          'Content-Disposition': 'attachment; filename="b-shop-project.zip"',
        },
      });
    }
    if (url.pathname === '/' || url.pathname === '/index.html') {
      return new Response(Bun.file('/home/z/my-project/public/bshop-logo.png'));
    }
    return new Response('Not found', { status: 404 });
  },
});
console.log('File server running on http://localhost:3000');
console.log('Download: http://localhost:3000/b-shop-project.zip');
