// CHG-0051: Mongo replica-set init for local Prisma transactions
/* eslint-disable */
rs.initiate({
  _id: 'rs0',
  members: [{ _id: 0, host: 'localhost:27017' }],
});
