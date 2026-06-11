import app from './app';

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(`🚀 UniVault Server listening on port ${PORT}`);
  console.log(`🔌 Mode: TypeScript-compiled Node/Express`);
  console.log(`=========================================`);
});
