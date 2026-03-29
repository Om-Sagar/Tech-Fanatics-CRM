import mongoose from 'mongoose';
import Lead from './src/models/Lead.js';
import Dealer from './src/models/Dealer.js';

const testCreateLead = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/dealer_crm');
    console.log('Connected to DB');

    let dealer = await Dealer.findOne();
    if (!dealer) throw new Error('No dealer');

    const leadCode = await Lead.generateLeadCode();
    
    let firstName = 'Test';
    let lastName = 'User_xyz';
    let fullName = 'Test User_xyz';
    
    console.log('Trying to create lead with:', {
      leadCode,
      firstName,
      lastName,
      fullName,
      phone: '1234567891', // changed phone number to avoid unique index conflict
      area: 'Downtown',
      city: 'Metropolis',
      source: 'direct',
      requirement: 'Tests requirement',
      dealerId: dealer._id,
    });

    const lead = await Lead.create({
      leadCode,
      firstName,
      lastName,
      fullName,
      phone: '1234567891',
      area: 'Downtown',
      city: 'Metropolis',
      source: 'direct',
      requirement: 'Tests requirement',
      dealerId: dealer._id,
    });
    console.log('Lead created:', lead);

  } catch (error) {
    console.error('Error creating Lead:', error);
  } finally {
    mongoose.connection.close();
  }
};

testCreateLead();
