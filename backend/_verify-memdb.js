const { MongoMemoryServer } = require("mongodb-memory-server");

(async () => {
  const mongod = await MongoMemoryServer.create({ instance: { port: 27017, ip: "127.0.0.1" } });
  console.log("MEMDB_URI=" + mongod.getUri());
  setInterval(() => {}, 1000 * 60 * 60);
})();
