import * as elements from 'typed-html';
import { Endpoints } from '@webspejd/core/endpoints.js';
import { Context } from "@webspejd/server/context.js";
import { SortType } from '../database/locationService';
import { Route } from '@webspejd/core/types';
import * as validation from "@webspejd/core/validation.js";


export const RouteConfigTableParams = validation.zod.object({
    showFrom: validation.Boolean,
    showTo: validation.Boolean,
    toLocationId: validation.zod.optional(validation.AnyNumber),
    fromLocationId: validation.zod.optional(validation.AnyNumber),
    locationId: validation.zod.optional(validation.AnyNumber),
});


export type RouteConfigTableParams = validation.zod.infer<typeof RouteConfigTableParams>;


/**
 * Create table for configuring tables.
 */
export function routeConfigTable(context: Context, params: RouteConfigTableParams): string {
    let { showFrom, showTo, toLocationId, fromLocationId, locationId } = params;

    if (!showFrom && !showTo) {
        showFrom = true;
        showTo = true;
    }

    let routes: Route[] = [];
    if(locationId === undefined) {
        routes = context.location.allRoutes();
    } else {
        if(showFrom) {
            routes = routes.concat(context.location.allRoutesToLocation(locationId));
        }
        if(showTo) {
            routes = routes.concat(context.location.allRoutesFromLocation(locationId));
        }
    }

    return table(context, routes, locationId, !showFrom, !showTo, toLocationId, fromLocationId);
}


/**
 * Ids of generated elements.
 */
enum ids {
    addRouteRow = "addRouteRow",
}


export const row = (context: Context, route: Route, skipFrom?: boolean, skipTo?: boolean): string => {
    const hxVals = JSON.stringify({
        routeId: route.id,
        showFrom: !skipFrom,
        showTo: !skipTo,
        open: !route.is_open
    });

    return <tr>
        {skipFrom ? null :
            <td><a href={`${Endpoints.MasterLocationPage}?locationId=${route.fromLocationId}`}>
                {context.location.locationInfo(route.fromLocationId)?.name}
            </a></td>}

        {skipTo ? null :
            <td><a href={`${Endpoints.MasterLocationPage}?locationId=${route.toLocationId}`}>
                {context.location.locationInfo(route.toLocationId)?.name}
            </a></td>}
        <td>{route.is_open ? "Åben" : "Lukket"}</td>
        <td>
            <button
                hx-post={`${Endpoints.ChangeRouteStatus}`}
                hx-on--after-request="htmx.trigger(this.nextElementSibling, 'fetchRouteRow')"
                hx-swap="none"
                hx-vals={hxVals}>
                {route.is_open ? "Luk" : "Åbn"}
            </button>
            <span
                hx-trigger="fetchRouteRow"
                hx-target="closest tr"
                hx-swap="outerHTML"
                hx-vals={hxVals}
                hx-post={`${Endpoints.GetRouteTableRow}`}>
            </span>

            <button hx-post={`${Endpoints.DeleteRoute}`} hx-target="closest tr" hx-swap="outerHTML" hx-vals={JSON.stringify({ routeId: route.id })}>
                Slet rute
            </button>
        </td>
    </tr>
}

const addRow = (context: Context, locationId?: number, skipFrom?: boolean, skipTo?: boolean, selectedFrom?: number, selectedTo?: number): string => {
    let locationsTemp = context.location.allLocations(SortType.TOPOLOGICAL);
    if (locationId) {
        locationsTemp = locationsTemp.filter(locationsTemp => locationsTemp.id !== locationId);
    }
    const locations = locationsTemp;

    let locationIdObj: { fromLocationId?: string, toLocationId?: string } = {};

    if (skipFrom && skipTo)
        return "Can't skip both from and to";
    if ((skipFrom || skipTo) && locationId == null)
        return "LocationId must be provided when skipping from or to";

    if (skipFrom)
        locationIdObj.fromLocationId = locationId!.toString();
    if (skipTo)
        locationIdObj.toLocationId = locationId!.toString();

    const fromLocationsOptions = locations.map(location => {
        if (selectedFrom && selectedFrom === location.id) {
            // @ts-expect-error
            return <option value={location.id.toString()} selected>{location.name}</option>
        }
        return <option value={location.id.toString()}>{location.name}</option>
    });

    const toLocationsOptions = locations.map(location => {
        if (selectedTo && selectedTo === location.id) {
            // @ts-expect-error
            return <option value={location.id.toString()} selected>{location.name}</option>
        }
        return <option value={location.id.toString()}>{location.name}</option>
    });


    return <tr id={ids.addRouteRow}>
        {skipFrom ? null :
            <td>
                <select required='true' name="fromLocationId">
                    <option value="" disabled='true' selected='true'>Vælg post</option>
                    {fromLocationsOptions}
                </select>
            </td>}

        {skipTo ? null :
            <td>
                <select required='true' name="toLocationId">
                    <option value="" disabled='true' selected='true'>Vælg post</option>
                    {toLocationsOptions}
                </select>
            </td>}
        <td>
            <select required='true' name="isOpen">
                <option value="true">Åben</option>
                <option value="false">Lukket</option>
            </select>
        </td>
        <td>
            <button type="button"
                hx-post={`${Endpoints.AddRoute}`}
                hx-include="closest tr"
                hx-vals={JSON.stringify(locationIdObj)}
                hx-on--after-request="htmx.trigger(this.nextElementSibling, 'fetchRouteTable')"
                // hx-target="closest table"
                // hx-swap="outerHTML"
                hx-swap="none"
            >

                Tilføj rute
            </button>
            <span
                hx-trigger="fetchRouteTable"
                hx-target="closest table"
                hx-swap="outerHTML"
                hx-vals={JSON.stringify({
                    locationId: locationId,
                    showFrom: !skipFrom,
                    showTo: !skipTo
                })}
                hx-post={`${Endpoints.GetRoutesTable}`}>
            </span>
        </td>
    </tr>;

}

function table(context: Context, routes: Route[], locationId?: number, skipFrom?: boolean, skipTo?: boolean, selectedFrom?: number, selectedTo?: number): string {
    const hxVals = JSON.stringify({
        locationId: locationId,
        showFrom: !skipFrom,
        showTo: !skipTo
    });

    return <table
        hx-post={Endpoints.GetRoutesTable}
        hx-trigger="every 30s"
        hx-vals={hxVals}
        hx-include={`#${ids.addRouteRow}`}
        hx-swap="outerHTML">
        <thead>
            {skipFrom ? null : <th>Fra</th>}
            {skipTo ? null : <th>Til</th>}
            <th>Status</th>
            <th>Handling</th>
        </thead>
        <tbody>
            {routes.length === 0 ?
                <tr><td colspan={skipFrom || skipTo ? 3 : 4}>Ingen ruter</td></tr>
                : null}
            {routes.map(route => row(context, route, skipFrom, skipTo))}
            {addRow(context, locationId, skipFrom, skipTo, selectedFrom, selectedTo)}
        </tbody>
    </table>
}
