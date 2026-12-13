import app from './src/app.js';

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.listen(PORT, HOST, () => {
  console.log(`Snack Quest listening on http://localhost:${PORT}`);
});
