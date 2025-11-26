/* eslint-disable no-unused-expressions */
const fs = require('fs');
const path = require('path');
const request = require('supertest');
const { expect } = require('chai');

// Make sure test API key is present before requiring the server
process.env.API_KEY = process.env.API_KEY || 'testkey';

const app = require('../server');

const dataPath = path.join(__dirname, '..', 'data', 'reviews.json');

describe('Reviews routes', () => {
  let originalData = null;

  before(() => {
    if (fs.existsSync(dataPath)) originalData = fs.readFileSync(dataPath, 'utf8');
  });

  after(() => {
    // restore data to original
    if (originalData !== null) fs.writeFileSync(dataPath, originalData, 'utf8');
  });

  it('GET /api/reviews should return an array', async () => {
    const res = await request(app).get('/api/reviews').set('x-api-key', process.env.API_KEY);
    expect(res.status).to.equal(200);
    expect(res.body).to.be.an('array');
  });

  it('POST /api/reviews should create a new review', async () => {
    const payload = { title: 'Test review', content: 'Testing from mocha', rating: 5 };
    const res = await request(app).post('/api/reviews').set('x-api-key', process.env.API_KEY).send(payload);
    expect(res.status).to.equal(201);
    expect(res.body).to.include({ title: payload.title, content: payload.content, rating: payload.rating });
    expect(res.body).to.have.property('id');
  });

  it('GET /api/reviews/:id should fetch created review', async () => {
    const list = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    const last = list[list.length - 1];
    const res = await request(app).get(`/api/reviews/${last.id}`).set('x-api-key', process.env.API_KEY);
    expect(res.status).to.equal(200);
    expect(res.body).to.deep.equal(last);
  });

  it('DELETE /api/reviews/:id should remove an existing review', async () => {
    const list = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    const last = list[list.length - 1];
    const res = await request(app).delete(`/api/reviews/${last.id}`).set('x-api-key', process.env.API_KEY);
    expect(res.status).to.equal(204);
    const updated = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    expect(updated.find(r => String(r.id) === String(last.id))).to.be.undefined;
  });
});
