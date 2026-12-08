const parcelEvents = require('../events/parcelEvents');

function timestamp() {
  return new Date().toISOString();
}

module.exports = function registerNotificationListener() {
  parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, customerEmail }) => {
    console.log(`[NOTIFY] start ${timestamp()} ${trackingId} ${customerEmail}`);
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      console.log(`[NOTIFY] done ${timestamp()} ${trackingId} to ${destinationCity}`);
    } catch (error) {
      console.error(`[NOTIFY] error ${timestamp()}`, error.message);
    }
  });
};
