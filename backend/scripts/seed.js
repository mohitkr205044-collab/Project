const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const User = require('../models/User');
const Lead = require('../models/Lead');
const Customer = require('../models/Customer');
const Activity = require('../models/Activity');
const Deal = require('../models/Deal');
const Task = require('../models/Task');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

dotenv.config({ path: path.join(__dirname, '../.env') });

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/crm_enterprise');
    console.log('Connected to database for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Lead.deleteMany({});
    await Customer.deleteMany({});
    await Activity.deleteMany({});
    await Deal.deleteMany({});
    await Task.deleteMany({});
    await Notification.deleteMany({});
    await AuditLog.deleteMany({});

    console.log('Database cleared.');

    // 1. Create Users
    const users = await User.create([
      {
        name: 'Admin User',
        email: 'admin@crm.com',
        password: 'password123',
        role: 'Admin',
        status: 'Active'
      },
      {
        name: 'Jane Manager',
        email: 'manager@crm.com',
        password: 'password123',
        role: 'Sales Manager',
        status: 'Active'
      },
      {
        name: 'Alex Executive',
        email: 'alex@crm.com',
        password: 'password123',
        role: 'Sales Executive',
        status: 'Active'
      },
      {
        name: 'Sarah Executive',
        email: 'sarah@crm.com',
        password: 'password123',
        role: 'Sales Executive',
        status: 'Active'
      }
    ]);

    const admin = users[0];
    const manager = users[1];
    const alex = users[2];
    const sarah = users[3];

    console.log('Users seeded successfully.');

    // 2. Create Leads
    const leads = await Lead.create([
      {
        name: 'John Doe',
        email: 'johndoe@acmecorp.com',
        phone: '+1-555-0199',
        company: 'Acme Corp',
        status: 'New',
        source: 'Website',
        value: 12000,
        assignedTo: alex._id,
        expectedCloseDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days later
        notes: [{ text: 'Expressed interest in cloud services via web form.', author: 'System' }]
      },
      {
        name: 'David Smith',
        email: 'dsmith@globex.com',
        phone: '+1-555-0144',
        company: 'Globex Inc',
        status: 'Contacted',
        source: 'Cold Call',
        value: 25000,
        assignedTo: alex._id,
        expectedCloseDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
        notes: [
          { text: 'Initial call completed. Requested a pitch deck.', author: 'Alex Executive' },
          { text: 'Sent deck. Scheduled demo for next Tuesday.', author: 'Alex Executive' }
        ]
      },
      {
        name: 'Michael Miller',
        email: 'mmiller@initech.com',
        phone: '+1-555-0177',
        company: 'Initech',
        status: 'Proposal Sent',
        source: 'Referral',
        value: 48000,
        assignedTo: sarah._id,
        expectedCloseDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        notes: [{ text: 'Sent custom quote. Michael is reviewing with VP.', author: 'Sarah Executive' }]
      },
      {
        name: 'Robert Davis',
        email: 'rdavis@umbrella.com',
        phone: '+1-555-0121',
        company: 'Umbrella Corp',
        status: 'Negotiation',
        source: 'Social Media',
        value: 85000,
        assignedTo: sarah._id,
        expectedCloseDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        notes: [{ text: 'Price negotiations in progress. Demanding 10% discount.', author: 'Sarah Executive' }]
      },
      {
        name: 'Emily Watson',
        email: 'emily@hooli.xyz',
        phone: '+1-555-0130',
        company: 'Hooli XYZ',
        status: 'Won',
        source: 'Email Campaign',
        value: 60000,
        assignedTo: alex._id,
        expectedCloseDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        notes: [{ text: 'Contract signed. Automatically converting to customer.', author: 'System' }]
      },
      {
        name: 'James Wilson',
        email: 'jwilson@stark.com',
        phone: '+1-555-0188',
        company: 'Stark Industries',
        status: 'Lost',
        source: 'Website',
        value: 150000,
        assignedTo: alex._id,
        expectedCloseDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        notes: [{ text: 'Lost to competitor (Salesforce). Price was too high.', author: 'Alex Executive' }]
      }
    ]);

    console.log('Leads seeded successfully.');

    // 3. Create Customers
    // Ensure we seed historical purchase logs to draw the revenue charts
    const customers = await Customer.create([
      {
        leadId: leads[4]._id, // Emily Watson (Won)
        name: 'Emily Watson',
        email: 'emily@hooli.xyz',
        phone: '+1-555-0130',
        company: 'Hooli XYZ',
        industry: 'Technology',
        address: '100 Silicon Valley Way, San Jose, CA',
        assignedTo: alex._id,
        purchaseHistory: [
          { item: 'SaaS Enterprise Subscription - Tier 1', amount: 35000, date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000) },
          { item: 'Consulting Setup & Integration Pack', amount: 15000, date: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000) },
          { item: 'Add-on Licenses (x10)', amount: 10000, date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) }
        ],
        notes: [
          { text: 'Customer onboarding successfully done.', author: 'Alex Executive' }
        ]
      },
      {
        name: 'Bruce Wayne',
        email: 'bruce@waynecorp.com',
        phone: '+1-555-0012',
        company: 'Wayne Enterprises',
        industry: 'Manufacturing',
        address: '1007 Mountain Drive, Gotham City',
        assignedTo: sarah._id,
        purchaseHistory: [
          { item: 'Infrastructure Support System', amount: 120000, date: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000) },
          { item: 'Hardware Upgrades Suite', amount: 80000, date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
        ],
        notes: [{ text: 'High-value customer. Responds quickly via private channels.', author: 'Sarah Executive' }]
      },
      {
        name: 'Tony Stark',
        email: 'tony@starkindustries.com',
        phone: '+1-555-4687',
        company: 'Stark Industries',
        industry: 'Aerospace',
        address: '10880 El Rocko Way, Malibu, CA',
        assignedTo: alex._id,
        purchaseHistory: [
          { item: 'Clean Energy Software Licensing', amount: 250000, date: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) },
          { item: 'AI Assistant Core Package', amount: 150000, date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000) }
        ],
        notes: [{ text: 'Interested in upgrading to custom quantum servers next quarter.', author: 'Alex Executive' }]
      }
    ]);

    console.log('Customers seeded successfully.');

    // 4. Create Deals
    await Deal.create([
      {
        name: 'Acme Cloud Setup Deal',
        leadId: leads[0]._id,
        value: 12000,
        status: 'Pipeline',
        stage: 'Qualification',
        closingProbability: 10,
        expectedCloseDate: leads[0].expectedCloseDate,
        assignedTo: alex._id
      },
      {
        name: 'Globex Software CRM Deal',
        leadId: leads[1]._id,
        value: 25000,
        status: 'Pipeline',
        stage: 'Proposal',
        closingProbability: 50,
        expectedCloseDate: leads[1].expectedCloseDate,
        assignedTo: alex._id
      },
      {
        name: 'Initech Office Suite Licensing',
        leadId: leads[2]._id,
        value: 48000,
        status: 'Pipeline',
        stage: 'Proposal',
        closingProbability: 70,
        expectedCloseDate: leads[2].expectedCloseDate,
        assignedTo: sarah._id
      },
      {
        name: 'Umbrella Lab Systems Deal',
        leadId: leads[3]._id,
        value: 85000,
        status: 'Pipeline',
        stage: 'Negotiation',
        closingProbability: 85,
        expectedCloseDate: leads[3].expectedCloseDate,
        assignedTo: sarah._id
      },
      {
        name: 'Hooli Systems Licensing (Won)',
        customerId: customers[0]._id,
        value: 60000,
        status: 'Won',
        stage: 'Closed Won',
        closingProbability: 100,
        expectedCloseDate: leads[4].expectedCloseDate,
        assignedTo: alex._id
      },
      {
        name: 'Stark Industries Security Framework',
        customerId: customers[2]._id,
        value: 400000,
        status: 'Won',
        stage: 'Closed Won',
        closingProbability: 100,
        expectedCloseDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        assignedTo: alex._id
      }
    ]);

    console.log('Deals seeded successfully.');

    // 5. Create Activities
    await Activity.create([
      {
        type: 'Call',
        subject: 'Introductory Discovery Call',
        description: 'Discussed Acme current licensing pain points. They are looking to move away from spreadsheets.',
        outcome: 'Completed - Interested in custom demo.',
        relatedTo: leads[0]._id,
        relatedModel: 'Lead',
        assignedTo: alex._id,
        date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000)
      },
      {
        type: 'Meeting',
        subject: 'Pitch Presentation & Live Demo',
        description: 'Conducted live system demo for Globex managers. David expressed major interest in security features.',
        outcome: 'Demo succeeded. Requested custom pricing sheets.',
        relatedTo: leads[1]._id,
        relatedModel: 'Lead',
        assignedTo: alex._id,
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        type: 'Email',
        subject: 'Follow-up on custom proposal document',
        description: 'Sent custom quote sheet with 10% manager discount code details.',
        outcome: 'Awaiting signature.',
        relatedTo: leads[2]._id,
        relatedModel: 'Lead',
        assignedTo: sarah._id,
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        type: 'Call',
        subject: 'Onboarding Check-in Call',
        description: 'Called Emily Watson to check integration status. Tech team confirmed API sync looks perfect.',
        outcome: 'Customer satisfied.',
        relatedTo: customers[0]._id,
        relatedModel: 'Customer',
        assignedTo: alex._id,
        date: new Date(Date.now() - 12 * 60 * 60 * 1000)
      }
    ]);

    console.log('Activities seeded successfully.');

    // 6. Create Tasks
    await Task.create([
      {
        title: 'Review Acme Demo slides',
        description: 'Double check CRM slides matching Acme logo and industry specifications.',
        status: 'Pending',
        priority: 'High',
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        assignedTo: alex._id,
        assignedBy: manager._id,
        relatedTo: leads[0]._id,
        relatedModel: 'Lead'
      },
      {
        title: 'Send Globex pricing sheet',
        description: 'Draft Globex custom proposal document including hardware cost details.',
        status: 'Completed',
        priority: 'Medium',
        dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        assignedTo: alex._id,
        assignedBy: alex._id,
        relatedTo: leads[1]._id,
        relatedModel: 'Lead'
      },
      {
        title: 'Call Michael at Initech for proposal signature',
        description: 'Acknowledge proposal receipt and schedule onboarding kickoff.',
        status: 'Pending',
        priority: 'High',
        dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
        assignedTo: sarah._id,
        assignedBy: manager._id,
        relatedTo: leads[2]._id,
        relatedModel: 'Lead'
      },
      {
        title: 'Quarterly review with Wayne Enterprises',
        description: 'Schedule account health review call with Bruce Wayne.',
        status: 'Pending',
        priority: 'Low',
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        assignedTo: sarah._id,
        assignedBy: admin._id,
        relatedTo: customers[1]._id,
        relatedModel: 'Customer'
      }
    ]);

    console.log('Tasks seeded successfully.');

    // 7. Create Notifications
    await Notification.create([
      {
        userId: alex._id,
        message: 'Lead "John Doe" has been assigned to you',
        type: 'Lead',
        isRead: false
      },
      {
        userId: alex._id,
        message: 'Task assigned: "Review Acme Demo slides" by Jane Manager',
        type: 'Task',
        isRead: true
      },
      {
        userId: sarah._id,
        message: 'Lead "Michael Miller" has been assigned to you',
        type: 'Lead',
        isRead: false
      }
    ]);

    console.log('Notifications seeded successfully.');

    // 8. Create AuditLogs
    await AuditLog.create([
      {
        userId: admin._id,
        userName: 'Admin User',
        action: 'USER_REGISTER',
        description: 'Admin created manager account for Jane Manager (manager@crm.com)'
      },
      {
        userId: manager._id,
        userName: 'Jane Manager',
        action: 'LEAD_CREATE',
        description: 'Created lead David Smith for Globex Inc'
      },
      {
        userId: alex._id,
        userName: 'Alex Executive',
        action: 'LEAD_CONVERT',
        description: 'Converted Won Lead Emily Watson into Customer Hooli XYZ'
      }
    ]);

    console.log('Audit logs seeded successfully.');
    console.log('Seeding completed successfully!');
    mongoose.connection.close();
  } catch (error) {
    console.error('Seeding error: ', error);
    process.exit(1);
  }
};

seedData();
