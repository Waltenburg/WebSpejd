import type { PatrolUpdate } from "@webspejd/core/types.js"
import { Request } from "../request.js";
import { Response } from '../response.js';
import * as zod from "zod";
import * as validation from "@webspejd/core/validation.js";
import { Context } from "../context.js";
import { DetailedUpdate, UpdateTableSelection, updateTable } from "../view/update.js";

const PatrolUpdatesTableParams = zod.object({
    locationId: zod.optional(validation.AnyNumber),
    patrolId: zod.optional(validation.AnyNumber),
});

// =================================== Endpoint handler for Patrol Updates Table =======================================
export async function getPatrolUpdatesTable(context: Context, request: Request): Promise<Response> {
    const { locationId, patrolId } = validation.parseUrlParams(PatrolUpdatesTableParams, request.url);
    const searchParamStr = request.url.searchParams.toString();

    let updates: PatrolUpdate[];
    let selection: UpdateTableSelection;
    if (locationId !== undefined) {
        updates = context.update.updatesAtLocation(locationId);
        selection = UpdateTableSelection.SkipLocation;
    } else if (patrolId !== undefined) {
        updates = context.update.updatesOfPatrol(patrolId);
        selection = UpdateTableSelection.SkipPatrol;
    } else {
        updates = context.update.lastUpdates(20);
        selection = UpdateTableSelection.Everything;
    }

    const detailedUpdates = getDetailedUpdates(context, updates, selection);
    const html = updateTable(detailedUpdates, selection, searchParamStr);
    return Response.ok(html);
}


export function getDetailedUpdate(context: Context, update: PatrolUpdate, selection: UpdateTableSelection): DetailedUpdate {
    let patrol = undefined;
    if(selection !== UpdateTableSelection.SkipPatrol) {
        patrol = context.patrol.patrolInfo(update.patrolId)
    }

    let location = undefined;
    if(selection !== UpdateTableSelection.SkipLocation) {
        location = context.location.locationInfo(update.currentLocationId)
    }

    return {
        updateId: update.id,
        patrol: patrol,
        location: location,
        time: update.time,
    };
}


export function getDetailedUpdates(
    context: Context,
    updates: PatrolUpdate[],
    selection: UpdateTableSelection
): DetailedUpdate[] {
    return updates.map(update => getDetailedUpdate(context, update, selection));
}
