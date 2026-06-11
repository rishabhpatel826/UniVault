import mongoose from 'mongoose';

export const connectDB = async (): Promise<void> => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/univault';
    
    // Set connection listener event hooks
    mongoose.connection.on('connected', () => {
      console.log('✅ MongoDB connection successfully established');
    });

    mongoose.connection.on('error', (err) => {
      console.error(`❌ MongoDB connection error event: ${err.message}`);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ MongoDB connection disconnected');
    });

    await mongoose.connect(mongoUri);
  } catch (error: any) {
    console.error(`❌ Initial MongoDB connection attempt failed: ${error.message}`);
    process.exit(1);
  }
};
