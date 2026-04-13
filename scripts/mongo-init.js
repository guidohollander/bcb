// CHG-0001: Mongo init script for local dev
/* eslint-disable */
db = db.getSiblingDB('coagulation-buddy');
db.createCollection('cases');
db.createCollection('config');
db.createCollection('audit');
