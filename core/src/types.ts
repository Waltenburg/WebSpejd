import * as validation from "./validation.js";

export const Location = validation.zod.object({
    id: validation.zod.number(),
    name: validation.zod.string(),
    team: validation.zod.string(),
    open: validation.Boolean,
    // TODO: use date
    // lastUpdate: validation.AnyNumber,
});

/** Information about a location. */
export type Location = validation.zod.infer<typeof Location>;

export const Route = validation.zod.object({
    id: validation.zod.number(),
    fromLocationId: validation.zod.number(),
    toLocationId: validation.zod.number(),
    is_open: validation.Boolean,
    distance: validation.optional(validation.zod.number()),
});



export type Route = validation.zod.infer<typeof Route>;


export interface FullRouteInfo extends Omit<Route, 'fromLocationId' | 'toLocationId'> {
    from: Location;
    to: Location;
}

export enum PatrolLocationType {
    OnLocation, GoingToLocation, NoLocationUpdates
}

// export interface PatrolLocation {
//     /** Is the patrol on a location or going to a location. */
//     type: PatrolLocationType,
//     /** Id of the location the patrol is going to or on */
//     locationId: number,
// }

/** Full information about a patrol, including its location.\
 *  Union of `Patrol` and some fields of `PatrolUpdate`. */
export interface FullPatrolInfo extends Patrol, Pick<PatrolUpdateWithNoId, "currentLocationId" | "targetLocationId" | "time"> {}


/** Information about a patrol. */
export const Patrol = validation.zod.object({
    /** ID of the patrol. This is a unique identifier for the patrol. */
    id: validation.AnyNumber,
    /** Number of the patrol. This is the number that will be displayed to users. Does not have to be unique. */
    number: validation.zod.string(),
    /** Name of the patrol */
    name: validation.zod.string(),
    /** Whether the patrol is udgået. `true` if the patrol is udgået, `false` otherwise. */
    udgået: validation.Boolean,
});

/** Information about a patrol. */
export type Patrol = validation.zod.infer<typeof Patrol>;

/** Patrol with more details including last last update and location. */
export interface DetailedPatrol extends Patrol {
    /** The location the patrol is at. */
    currentLocation?: Location;
    /** The location the patrol is going to. */
    targetLocation?: Location;
    /** The time of the last update. */
    lastChange?: Date;
}

export interface PatrolUpdateWithNoId {
    /** The id of the patrol that checked in. */
    patrolId: number;
    /** The id of the post the patrol is currently at. */
    currentLocationId: number;
    /** The id of the post the patrol is moving towards or checking into. */
    targetLocationId: number;
    /** Time of Patrol Update. */
    time: Date;
}

/** Information about a patrol checkin or checkout. */
export interface PatrolUpdate extends PatrolUpdateWithNoId {
    /** Id of the checkin. */
    id: number;
}

export const User = validation.zod.object({
    locationId: validation.AnyNumber,
});

/** Information about a user as it is stored in the database */
export interface User{
    id: number;
    locationId: number;
    password: string;
}
