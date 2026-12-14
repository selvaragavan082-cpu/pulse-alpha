const cron = require('node-cron');
const Document = require('../models/Document');
const ImportantDate = require('../models/ImportantDate');
const { getStatusLight } = require('./colorStatus');

const startCronJobs = () => {
  // Daily morning 8:00 AM alert check
  cron.schedule('0 8 * * *', async () => {
    try {
      const [docs, dates] = await Promise.all([Document.find({}), ImportantDate.find({})]);

      docs.forEach((doc) => {
        const status = getStatusLight(doc.expiryDate);
        if (['green', 'yellow', 'red'].includes(status.color)) {
          console.log(`[ALERT - ${status.color.toUpperCase()}] Document "${doc.title}" expires on ${doc.expiryDate}`);
        }
      });

      dates.forEach((item) => {
        const status = getStatusLight(item.date);
        if (['green', 'yellow', 'red'].includes(status.color)) {
          console.log(`[ALERT - ${status.color.toUpperCase()}] Event "${item.title}" on ${item.date}`);
        }
      });
    } catch (err) {
      console.error('Cron check error:', err.message);
    }
  });
};

module.exports = { startCronJobs };