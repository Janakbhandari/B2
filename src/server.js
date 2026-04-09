const { createApp } = require('./app');

const PORT = process.env.PORT || 3000;

createApp().then((app) => {
  app.listen(PORT, () => {
    console.log(`
  ╔══════════════════════════════════════════════════╗
  ║   💪 Gym Equipment Management API                ║
  ║   🌐 Running on: http://localhost:${PORT}             ║
  ║   📚 API Docs:   See ../apidoc/index.html        ║
  ╚══════════════════════════════════════════════════╝
    `);
  });
}).catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
