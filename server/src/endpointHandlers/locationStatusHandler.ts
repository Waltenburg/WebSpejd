import { Location } from '@webspejd/core/types.js';
import { Response } from '../response.js';
import { Request } from '../request.js';
import { SortType } from '../database/locationService.js';
import { Context } from '../context.js';
import * as view from "../view.js";

// ========================== Endpoint Handler for Location Status ==========================
export const getLocationStatusTable = async (context: Context, request: Request): Promise<Response> => {
    const locationId = Number.parseInt(request.url.searchParams.get("locationId") ?? "");

    let locationIds: number[];
    if (!Number.isNaN(locationId)) {
        locationIds = [locationId];
    } else {
        locationIds = context.location.allLocationIds(SortType.TOPOLOGICAL);
    }

    const searchParamStr = request.url.searchParams.toString();
    const locations = locationsWithPatrolCount(context, locationIds);
    const tableHTML = view.locationTable(locations, searchParamStr);
    return Response.ok(tableHTML);
};

// Helper function to get location with patrol counts
function locationWithPatrolCounts(context: Context, location: Location) {
    return {
        ...location,
        patrolsOnTheirWay: context.location.patrolsTowardsLocation(location.id).length,
        patrolsOnLocation: context.location.patrolsOnLocation(location.id).length,
        patrolsLeftLocation: context.location.patrolsCheckedOutFromLocation(location.id).length
    };
};

export function locationsWithPatrolCount(context: Context, locationIds?: number[]) {
    if(locationIds === undefined) {
        locationIds = context.location.allLocationIds();
    }
    return locationIds
        .map(locationId => context.location.locationInfo(locationId))
        .filter(location => location !== undefined)
        .map(location => locationWithPatrolCounts(context, location));
}
