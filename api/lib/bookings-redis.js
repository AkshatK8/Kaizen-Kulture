"use strict";

const { createClient } = require("redis");

var client;
var connectPromise;

/**
 * Vercel Redis provides REDIS_URL (redis:// or rediss://).
 * Reuse one client per warm serverless instance.
 */
function getClient() {
  if (!process.env.REDIS_URL) {
    var err = new Error("REDIS_URL is not set");
    err.code = "MISSING_REDIS";
    return Promise.reject(err);
  }

  if (client && client.isOpen) {
    return Promise.resolve(client);
  }

  if (connectPromise) {
    return connectPromise;
  }

  var c = createClient({ url: process.env.REDIS_URL });
  c.on("error", function (e) {
    console.error("[bookings-redis]", e && e.message ? e.message : e);
  });

  connectPromise = c
    .connect()
    .then(function () {
      client = c;
      connectPromise = null;
      return client;
    })
    .catch(function (e) {
      connectPromise = null;
      client = undefined;
      throw e;
    });

  return connectPromise;
}

function lRange(key, start, stop) {
  return getClient().then(function (c) {
    return c.lRange(key, start, stop);
  });
}

function rPush(key, element) {
  return getClient().then(function (c) {
    return c.rPush(key, element);
  });
}

module.exports = {
  getClient,
  lRange,
  rPush,
};
