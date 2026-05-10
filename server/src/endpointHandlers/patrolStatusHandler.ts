import type { DetailedPatrol, } from "@webspejd/core/types.js";
import { Response } from '../response.js';
import { Request } from '../request.js';
import * as validation from "@webspejd/core/validation.js";
import { Context } from '../context.js';
import * as view from "../view.js";

const PatrolStatusTableParams = validation.zod.object({
    includeInactivePatrols: validation.Boolean.default(false),
});


export async function getPatrolStatusTable(context: Context, request: Request): Promise<Response> {
    const { includeInactivePatrols } = validation.parseForm(PatrolStatusTableParams, request.body);
    const patrols = getDetailedPatrols(context, includeInactivePatrols);

    const html = view.patrolTable(patrols, includeInactivePatrols);
    return Response.ok(html);
};


export function getDetailedPatrol(context: Context, patrolId: number) {
    const patrol = context.patrol.patrolInfo(patrolId);
    const lastUpdate = context.update.latestUpdateOfPatrol(patrolId);
    const currentLocation = lastUpdate ? context.location.locationInfo(lastUpdate.currentLocationId) : undefined;
    const targetLocation = lastUpdate ? context.location.locationInfo(lastUpdate.targetLocationId) : undefined;
    return {
        ...patrol,
        lastChange: lastUpdate?.time,
        currentLocation: currentLocation,
        targetLocation: targetLocation
    };
}

export function getDetailedPatrols(context: Context, includeInactive: boolean = false, patrolIds?: number[]): DetailedPatrol[] {
    if(patrolIds === undefined) {
        patrolIds = context.patrol.allPatrolIds();
    }
    return patrolIds.map(patrolId => getDetailedPatrol(context, patrolId))
        .filter(patrol => includeInactive ? true : patrol.udgået === false);
}
