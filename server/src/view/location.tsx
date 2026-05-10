import * as elements from 'typed-html';
import { Location } from "@webspejd/core/types.js";
import { Endpoints } from '@webspejd/core/endpoints';

export interface LocationAndPatrolCount extends Location {
    patrolsOnTheirWay: number,
    patrolsOnLocation: number,
    patrolsLeftLocation: number,
}

/**
 * Format {@link Location} as a string.
 *
 * @param location the location to format.
 * @returns the location as a string.
 */
export function formatLocation(location: Location): string {
    return <a href={`${Endpoints.MasterLocationPage}?locationId=${location.id}`}
              class="hover-underline">
              {location.name}
    </a>
}

/**
 * Create an html table of locations.
 *
 * @param locations the locations to create table for.
 * @returns the table.
 **/
export function locationTable(locations: LocationAndPatrolCount[], searchParamsStr: string = ""): string {
    return <table
        hx-post={Endpoints.GetLocationStatusTable + "?" + searchParamsStr}
        hx-trigger="every 10s"
        hx-swap="outerHTML"
        hx-target="this"
        >
        <thead>
            <th>Post</th>
            <th>På vej</th>
            <th>På post</th>
            <th>Forladt post</th>
        </thead>
        <tbody>
            {locations.map(locationRow)}
        </tbody>
    </table>
}

/**
 * Create a row for {@link locationTable}.
 *
 * @param location the location to be displayed in the row.
 * @returns the row.
 */
function locationRow(location: LocationAndPatrolCount): string {
    return <tr class="hover-grey">
        <td>{formatLocation(location)}</td>
        <td>{location.patrolsOnTheirWay}</td>
        <td>{location.patrolsOnLocation}</td>
        <td>{location.patrolsLeftLocation}</td>
    </tr>
}
