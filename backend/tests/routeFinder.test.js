import test from 'node:test';
import assert from 'node:assert/strict';
import { findBusRoutes } from '../src/services/routeFinder.js';

const sampleRoutes = [
  {
    id: 1,
    route_number: '203D/1-UP',
    route_name: 'SSIT Main Gate - Town Hall - Tumakuru KSRTC Bus Stand',
    frequency_note: 'Verify live schedule at KSRTC Tumakuru',
    sample_fare_range: 'Verify fare on board',
    route_source: 'KSRTC Tumakuru City Bus Network',
    verification_status: 'Needs Verification',
    is_active: 1,
    is_sample: 0,
    stops: [
      { stop_id: 12, stop_name: 'Maralur Dinne', lat: 13.3175, lng: 77.0985, stop_order: 1, approx_minutes_from_start: null },
      { stop_id: 11, stop_name: 'SSIT Main Gate', lat: 13.3206, lng: 77.0927, stop_order: 2, approx_minutes_from_start: null },
      { stop_id: 3, stop_name: 'Town Hall', lat: 13.3388, lng: 77.1135, stop_order: 3, approx_minutes_from_start: null },
      { stop_id: 10, stop_name: 'Caltex Circle', lat: 13.3396, lng: 77.1088, stop_order: 4, approx_minutes_from_start: null },
      { stop_id: 1, stop_name: 'Tumakuru KSRTC Bus Stand', lat: 13.3409, lng: 77.1010, stop_order: 5, approx_minutes_from_start: null },
    ],
  },
  {
    id: 2,
    route_number: '202-UP',
    route_name: 'Shettihalli - KSRTC Bus Stand - Yellapura',
    frequency_note: 'Verify live schedule at KSRTC Tumakuru',
    sample_fare_range: 'Verify fare on board',
    verification_status: 'Needs Verification',
    is_active: 1,
    is_sample: 0,
    stops: [
      { stop_id: 15, stop_name: 'Shettihalli', lat: 13.3310, lng: 77.0890, stop_order: 1, approx_minutes_from_start: null },
      { stop_id: 1, stop_name: 'Tumakuru KSRTC Bus Stand', lat: 13.3409, lng: 77.1010, stop_order: 2, approx_minutes_from_start: null },
      { stop_id: 16, stop_name: 'Yellapura', lat: 13.3560, lng: 77.1350, stop_order: 3, approx_minutes_from_start: null },
    ],
  },
];

test('finds direct bus route with exact stop ordering, count, and null unverified duration', () => {
  const res = findBusRoutes(sampleRoutes, 11, 1);
  assert.equal(res.availabilityStatus, 'routes_found');
  assert.equal(res.direct.length, 1);
  assert.equal(res.direct[0].routeNumber, '203D/1-UP');
  assert.equal(res.direct[0].stopsCount, 4);
  assert.equal(res.direct[0].approxMinutes, null);
  assert.deepEqual(
    res.direct[0].segmentStops.map((s) => s.stop_name),
    ['SSIT Main Gate', 'Town Hall', 'Caltex Circle', 'Tumakuru KSRTC Bus Stand']
  );
  assert.ok(res.direct[0].estimatedDistanceKm > 0);
});

test('does not match direct route in reverse stop order', () => {
  const res = findBusRoutes(sampleRoutes, 1, 11);
  assert.equal(res.direct.length, 0);
  assert.equal(res.availabilityStatus, 'no_verified_route');
});

test('finds one-transfer route from SSIT Main Gate (11) to Yellapura (16) via KSRTC Bus Stand (1)', () => {
  const res = findBusRoutes(sampleRoutes, 11, 16);
  assert.equal(res.direct.length, 0);
  assert.equal(res.oneTransfer.length, 1);
  assert.equal(res.oneTransfer[0].transferStop.stop_id, 1);
  assert.equal(res.oneTransfer[0].legs[0].routeNumber, '203D/1-UP');
  assert.equal(res.oneTransfer[0].legs[1].routeNumber, '202-UP');
  assert.equal(res.oneTransfer[0].totalStopsCount, 5);
});

test('reports no_bus_service when a stop has no active routes', () => {
  const res = findBusRoutes(sampleRoutes, 11, 999);
  assert.equal(res.availabilityStatus, 'no_bus_service');
});
