import { pathDistanceKm } from '../utils/geo.js';

/**
 * Finds direct and one-transfer bus routes between two bus stops.
 * Never fabricates timings; returns null duration when approx_minutes_from_start is unavailable.
 */
export function findBusRoutes(routes, fromStopId, toStopId) {
  const fromId = Number(fromStopId);
  const toId = Number(toStopId);

  if (!fromId || !toId || fromId === toId) {
    return {
      direct: [],
      oneTransfer: [],
      availabilityStatus: 'invalid_query',
      statusMessage: 'Please select two different bus stops.',
    };
  }

  const activeRoutes = routes.filter((r) => r.is_active !== 0 && r.is_active !== false);
  const fromServed = activeRoutes.some((r) =>
    (r.stops || []).some((s) => Number(s.stop_id) === fromId)
  );
  const toServed = activeRoutes.some((r) =>
    (r.stops || []).some((s) => Number(s.stop_id) === toId)
  );

  const direct = [];
  const oneTransfer = [];
  const seenTransfers = new Set();

  // 1. Direct routes (fromIndex < toIndex)
  for (const route of activeRoutes) {
    const stops = route.stops || [];
    const fromIdx = stops.findIndex((s) => Number(s.stop_id) === fromId);
    const toIdx = stops.findIndex((s) => Number(s.stop_id) === toId);

    if (fromIdx !== -1 && toIdx !== -1 && fromIdx < toIdx) {
      const fromStop = stops[fromIdx];
      const toStop = stops[toIdx];
      const segmentStops = stops.slice(fromIdx, toIdx + 1);
      const hasTiming =
        fromStop.approx_minutes_from_start !== null &&
        fromStop.approx_minutes_from_start !== undefined &&
        toStop.approx_minutes_from_start !== null &&
        toStop.approx_minutes_from_start !== undefined;

      direct.push({
        type: 'direct',
        routeId: route.id,
        routeNumber: route.route_number,
        routeName: route.route_name,
        frequencyNote: route.frequency_note,
        sampleFareRange: route.sample_fare_range,
        routeSource: route.route_source || null,
        verificationStatus: route.verification_status || 'Needs Verification',
        lastVerifiedDate: route.last_verified_date || null,
        isSample: Boolean(route.is_sample),
        fromStop,
        toStop,
        stopsCount: segmentStops.length,
        intermediateStopsCount: Math.max(0, segmentStops.length - 2),
        estimatedDistanceKm: pathDistanceKm(segmentStops),
        approxMinutes: hasTiming
          ? Math.max(0, toStop.approx_minutes_from_start - fromStop.approx_minutes_from_start)
          : null,
        estimatedDurationNote: route.estimated_duration_note || null,
        segmentStops,
      });
    }
  }

  // 2. One-transfer routes (Route A: from -> transferStop, Route B: transferStop -> to)
  for (const r1 of activeRoutes) {
    const s1 = r1.stops || [];
    const fromIdx = s1.findIndex((s) => Number(s.stop_id) === fromId);
    if (fromIdx === -1) continue;

    for (const r2 of activeRoutes) {
      if (r2.id === r1.id) continue;
      const s2 = r2.stops || [];
      const toIdx = s2.findIndex((s) => Number(s.stop_id) === toId);
      if (toIdx === -1) continue;

      for (let i = fromIdx + 1; i < s1.length; i++) {
        const transferCandidate = s1[i];
        const tIdxInR2 = s2.findIndex(
          (s) => Number(s.stop_id) === Number(transferCandidate.stop_id)
        );
        if (tIdxInR2 !== -1 && tIdxInR2 < toIdx) {
          const key = `${r1.id}-${transferCandidate.stop_id}-${r2.id}`;
          if (seenTransfers.has(key)) continue;
          seenTransfers.add(key);

          const leg1Stops = s1.slice(fromIdx, i + 1);
          const leg2Stops = s2.slice(tIdxInR2, toIdx + 1);

          const leg1HasTiming =
            s1[fromIdx].approx_minutes_from_start != null &&
            transferCandidate.approx_minutes_from_start != null;
          const leg2HasTiming =
            s2[tIdxInR2].approx_minutes_from_start != null &&
            s2[toIdx].approx_minutes_from_start != null;

          const leg1Minutes = leg1HasTiming
            ? Math.max(0, transferCandidate.approx_minutes_from_start - s1[fromIdx].approx_minutes_from_start)
            : null;
          const leg2Minutes = leg2HasTiming
            ? Math.max(0, s2[toIdx].approx_minutes_from_start - s2[tIdxInR2].approx_minutes_from_start)
            : null;

          const leg1Dist = pathDistanceKm(leg1Stops);
          const leg2Dist = pathDistanceKm(leg2Stops);

          oneTransfer.push({
            type: 'one-transfer',
            transferStop: transferCandidate,
            totalStopsCount: leg1Stops.length + leg2Stops.length - 1,
            estimatedDistanceKm:
              leg1Dist !== null && leg2Dist !== null
                ? Number((leg1Dist + leg2Dist).toFixed(2))
                : null,
            approxMinutes:
              leg1Minutes !== null && leg2Minutes !== null
                ? leg1Minutes + leg2Minutes
                : null,
            legs: [
              {
                routeId: r1.id,
                routeNumber: r1.route_number,
                routeName: r1.route_name,
                frequencyNote: r1.frequency_note,
                verificationStatus: r1.verification_status || 'Needs Verification',
                fromStop: s1[fromIdx],
                toStop: transferCandidate,
                stopsCount: leg1Stops.length,
                estimatedDistanceKm: leg1Dist,
                approxMinutes: leg1Minutes,
                segmentStops: leg1Stops,
              },
              {
                routeId: r2.id,
                routeNumber: r2.route_number,
                routeName: r2.route_name,
                frequencyNote: r2.frequency_note,
                verificationStatus: r2.verification_status || 'Needs Verification',
                fromStop: s2[tIdxInR2],
                toStop: s2[toIdx],
                stopsCount: leg2Stops.length,
                estimatedDistanceKm: leg2Dist,
                approxMinutes: leg2Minutes,
                segmentStops: leg2Stops,
              },
            ],
          });
        }
      }
    }
  }

  direct.sort((a, b) => a.stopsCount - b.stopsCount);
  oneTransfer.sort((a, b) => a.totalStopsCount - b.totalStopsCount);

  let availabilityStatus = 'routes_found';
  let statusMessage = '';
  if (direct.length === 0 && oneTransfer.length === 0) {
    if (!fromServed || !toServed) {
      availabilityStatus = 'no_bus_service';
      statusMessage =
        'No bus service available in the current network for one or both selected stops.';
    } else {
      availabilityStatus = 'no_verified_route';
      statusMessage =
        'No verified route found connecting these stops directly or with one transfer.';
    }
  }

  return {
    direct,
    oneTransfer: oneTransfer.slice(0, 6),
    availabilityStatus,
    statusMessage,
  };
}
