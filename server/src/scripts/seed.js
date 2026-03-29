import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Dealer from '../models/Dealer.js';
import Lead from '../models/Lead.js';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import Ticket from '../models/Ticket.js';

dotenv.config();

const areas = [
  'Downtown', 'Uptown', 'Suburbs', 'Industrial Area', 'Commercial District',
  'West Side', 'East Side', 'North District', 'South Hills', 'Riverside'
];

const cities = [
  'Metropolis', 'Gotham', 'Star City', 'Central City', 'Coastal City',
  'Mountaintop', 'Valleyview', 'Laketown', 'Beachside', 'Forest Hills'
];

const requirements = [
  'Office furniture for 20 employees',
  'Warehouse equipment and storage racks',
  'Retail display units and shelving',
  'Industrial machinery and tools',
  'IT hardware and computer equipment',
  'Office supplies and stationery bulk order',
  'Filing cabinets and desk organizers',
  'Conference room furniture set',
  'Warehouse safety equipment',
  'Commercial refrigeration units'
];

const dealerCompanies = [
  'Techfanatics Equipment Ltd',
  'Metro Office Solutions',
  'Industrial Supplies Co',
  'City Equipment Distributors',
  'Prime Office Furniture',
  'Global Equipment Group',
  'Premier Dealer Network',
  'Apex Business Solutions',
  'Summit Equipment Co',
  'Legacy Dealer Group'
];

const leadNames = [
  'John Smith', 'Sarah Johnson', 'Michael Brown', 'Emily Davis',
  'Robert Wilson', 'Jennifer Lee', 'David Martinez', 'Lisa Anderson',
  'James Taylor', 'Maria Garcia', 'William Thomas', 'Patricia Jackson',
  'Richard White', 'Linda Harris', 'Thomas Martin', 'Elizabeth Thompson'
];

const paymentMethods = ['cash', 'card', 'online', 'bank_transfer', 'upi', 'emi'];
const orderStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
const ticketTypes = ['technical', 'billing', 'order', 'dealer', 'general', 'complaint', 'inquiry'];
const ticketPriorities = ['low', 'medium', 'high', 'urgent'];
const ticketStatuses = ['open', 'in_progress', 'resolved', 'closed'];

const generatePhone = () => {
  return `+1-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`;
};

const generatePassword = () => 'password';

const createUsers = async () => {
  const users = [
    {
      username: 'admin',
      email: 'admin@example.com',
      name: 'Admin User',
      phone: '+1-555-0100',
      role: 'admin',
      isActive: true
    },
    {
      username: 'dealer1',
      email: 'dealer@example.com',
      name: 'Dealer User',
      phone: '+1-555-0101',
      role: 'dealer',
      isActive: true
    },
    {
      username: 'sales1',
      email: 'sales@example.com',
      name: 'Sales User',
      phone: '+1-555-0102',
      role: 'sales',
      isActive: true
    }
  ];

  const createdUsers = [];
  for (const userData of users) {
    const existingUser = await User.findOne({ email: userData.email });
    if (!existingUser) {
      const user = new User(userData);
      user.password = generatePassword();
      await user.save();
      createdUsers.push(user);
      console.log(`Created user: ${userData.email}`);
    } else {
      // Reset password for existing demo users to ensure credentials match
      existingUser.password = generatePassword();
      await existingUser.save();
      createdUsers.push(existingUser);
      console.log(`Reset password for existing user: ${userData.email}`);
    }
  }

  return createdUsers;
};

const createDealers = async (adminUser) => {
  const dealers = [];
  for (let i = 0; i < 5; i++) {
    const area = areas[i % areas.length];
    const city = cities[i % cities.length];
    const dealerData = {
      dealerCode: `DLR-${String(i + 1).padStart(4, '0')}`,
      companyName: dealerCompanies[i],
      address: `${Math.floor(Math.random() * 999) + 100} ${area} Street, ${city}`,
      area: area,
      city: city,
      phone: generatePhone(),
      email: `contact@${dealerCompanies[i].toLowerCase().replace(/\s+/g, '')}.com`,
      isVerified: i > 0,
      userId: adminUser._id
    };

    const existingDealer = await Dealer.findOne({ dealerCode: dealerData.dealerCode });
    if (!existingDealer) {
      const dealer = new Dealer(dealerData);
      await dealer.save();
      dealers.push(dealer);
      console.log(`Created dealer: ${dealerData.companyName}`);
    } else {
      dealers.push(existingDealer);
    }
  }
  return dealers;
};

const createLeads = async (dealers) => {
  const leads = [];
  for (let i = 0; i < 20; i++) {
    const dealer = dealers[i % dealers.length];
    const dealerArea = dealer.area || areas[i % areas.length];
    const dealerCity = dealer.city || cities[i % cities.length];
    const leadName = leadNames[i];
    const firstName = leadName ? leadName.split(' ')[0] : 'Unknown';
    const lastName = leadName ? leadName.split(' ')[1] : 'User';
    const leadData = {
      leadCode: `LD-2024-${String(i + 1).padStart(6, '0')}`,
      firstName: firstName,
      lastName: lastName,
      fullName: leadName || 'Unknown User',
      phone: generatePhone(),
      email: `${(leadName || 'user').toLowerCase().replace(/\s+/g, '')}@example.com`,
      area: dealerArea,
      city: dealerCity,
      requirement: requirements[i % requirements.length],
      source: ['website', 'referral', 'social_media', 'event'][i % 4],
      status: ['new', 'contacted', 'converted', 'lost'][i % 4],
      priority: ['low', 'medium', 'high', 'urgent'][i % 4],
      dealerId: dealer._id,
      valueEstimate: Math.floor(Math.random() * 50000) + 5000
    };

    const existingLead = await Lead.findOne({ leadCode: leadData.leadCode });
    if (!existingLead) {
      const lead = new Lead(leadData);
      await lead.save();
      leads.push(lead);
      console.log(`Created lead: ${leadData.fullName}`);
    } else {
      leads.push(existingLead);
    }
  }
  return leads;
};

const createOrders = async (leads, dealers) => {
  const orders = [];
  for (let i = 0; i < 10; i++) {
    const lead = leads[i];
    const dealer = dealers[i % dealers.length];

    const items = [
      {
        productName: 'Office Desk Set',
        quantity: Math.floor(Math.random() * 10) + 1,
        unitPrice: 500,
        totalPrice: 0
      },
      {
        productName: 'Office Chair',
        quantity: Math.floor(Math.random() * 20) + 1,
        unitPrice: 200,
        totalPrice: 0
      },
      {
        productName: 'Filing Cabinet',
        quantity: Math.floor(Math.random() * 5) + 1,
        unitPrice: 150,
        totalPrice: 0
      }
    ];

    items.forEach(item => {
      item.totalPrice = item.unitPrice * item.quantity;
    });

    const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const discount = Math.floor(Math.random() * 1000);
    const tax = Math.floor(subtotal * 0.08);
    const shipping = 100;
    const grandTotal = subtotal - discount + tax + shipping;

    const orderData = {
      orderCode: `ORD-2024-${String(i + 1).padStart(6, '0')}`,
      leadId: lead._id,
      dealerId: dealer._id,
      orderDate: new Date(),
      deliveryDate: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000),
      items: items,
      subtotal,
      discount,
      tax,
      shipping,
      grandTotal,
      deliveryAddress: dealer.address,
      status: orderStatuses[i % orderStatuses.length],
      paymentStatus: i % 3 === 0 ? 'paid' : i % 3 === 1 ? 'partial' : 'unpaid',
      paymentMethod: paymentMethods[i % paymentMethods.length]
    };

    const existingOrder = await Order.findOne({ orderCode: orderData.orderCode });
    if (!existingOrder) {
      const order = new Order(orderData);
      await order.save();
      orders.push(order);
      console.log(`Created order: ${orderData.orderCode}`);
    } else {
      orders.push(existingOrder);
    }
  }
  return orders;
};

const createPayments = async (orders, dealers, users) => {
  const payments = [];
  for (let i = 0; i < 8; i++) {
    const order = orders[i];
    const dealer = dealers[i % dealers.length];
    const adminUser = users[0]; // Use admin user for addedBy

    // Calculate payment amount based on payment status
    let amount;
    if (order.paymentStatus === 'paid') {
      amount = order.grandTotal;
    } else if (order.paymentStatus === 'partial') {
      amount = Math.floor(order.grandTotal * 0.5);
    } else {
      amount = Math.floor(Math.random() * (order.grandTotal * 0.3)) + 100;
    }

    const paymentData = {
      paymentCode: `PAY-2024-${String(i + 1).padStart(6, '0')}`,
      orderId: order._id,
      dealerId: dealer._id,
      leadId: order.leadId,
      amount,
      paymentDate: new Date(),
      paymentMethod: order.paymentMethod,
      transactionId: `TXN${Date.now()}${Math.floor(Math.random() * 10000)}`,
      status: order.paymentStatus === 'unpaid' ? 'pending' : 'completed',
      referenceNumber: `REF${Math.floor(Math.random() * 1000000000)}`,
      addedBy: adminUser._id
    };

    const existingPayment = await Payment.findOne({ paymentCode: paymentData.paymentCode });
    if (!existingPayment) {
      const payment = new Payment(paymentData);
      await payment.save();
      payments.push(payment);
      console.log(`Created payment: ${paymentData.paymentCode}`);
    } else {
      payments.push(existingPayment);
    }
  }
  return payments;
};

const createTickets = async (leads, users) => {
  const tickets = [];
  for (let i = 0; i < 5; i++) {
    const lead = leads[i];
    const user = users[i % users.length];

    const ticketData = {
      ticketCode: `TKT-2024-${String(i + 1).padStart(6, '0')}`,
      subject: `${ticketTypes[i % ticketTypes.length]} Issue - ${lead.fullName}`,
      description: `Customer ${lead.fullName} from ${lead.area} has reported an issue with their order. Please follow up.`,
      type: ticketTypes[i % ticketTypes.length],
      priority: ticketPriorities[i % ticketPriorities.length],
      status: ticketStatuses[i % ticketStatuses.length],
      requesterId: user._id,
      relatedTo: lead._id,
      relatedModel: 'Lead'
    };

    const existingTicket = await Ticket.findOne({ ticketCode: ticketData.ticketCode });
    if (!existingTicket) {
      const ticket = new Ticket(ticketData);
      await ticket.save();
      tickets.push(ticket);
      console.log(`Created ticket: ${ticketData.ticketCode}`);
    } else {
      tickets.push(existingTicket);
    }
  }
  return tickets;
};

const seedDatabase = async () => {
  try {
    console.log('Connecting to database...');
    await connectDB();

    console.log('\n--- Seeding Database ---\n');

    console.log('Creating users...');
    const users = await createUsers();

    console.log('\nCreating dealers...');
    const dealers = await createDealers(users[0]);

    console.log('\nCreating leads...');
    const leads = await createLeads(dealers);

    console.log('\nCreating orders...');
    const orders = await createOrders(leads, dealers);

    console.log('\nCreating payments...');
    const payments = await createPayments(orders, dealers, users);

    console.log('\nCreating tickets...');
    const tickets = await createTickets(leads, users);

    console.log('\n--- Seeding Complete ---');
    console.log(`\nSummary:`);
    console.log(`  Users: ${users.length}`);
    console.log(`  Dealers: ${dealers.length}`);
    console.log(`  Leads: ${leads.length}`);
    console.log(`  Orders: ${orders.length}`);
    console.log(`  Payments: ${payments.length}`);
    console.log(`  Tickets: ${tickets.length}`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/dealer_crm');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();
