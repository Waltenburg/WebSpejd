import * as elements from 'typed-html';
import { Endpoints } from '@webspejd/core/endpoints';
import { Patrol, DetailedPatrol, Location } from '@webspejd/core/types';
import { getElementById } from '../endpointHandlers/HTMLGeneral.js';
import { formatLocation } from "./location.js";
import * as general from "./general.js";

enum ids {
    table = "patrol-status-table",
    tableBody = "patrol-status-table-body",
    tableContainer = "patrol-status-table-container",
    includeInactivePatrolsCheckbox = "include-inactive-patrols-checkbox"
}

enum triggers {
    fetchPatrolsTable = "fetchPatrolStatusTable"
}

export function formatPatrol(patrol: Patrol) {
    return <a href={`${Endpoints.MasterPatrolPage}?patrolId=${patrol.id}`} class="hover-underline">
        {`${patrol.number}. ${patrol.name}`}
    </a>
}

export function patrolTable(patrols: DetailedPatrol[], includeInactivePatrols: boolean) {
    if (patrols.length === 0) {
        return <div>Ingen patruljer</div>;
    }

    return <div id={ids.tableContainer}
                hx-post={Endpoints.GetPatrolStatusTable}
                hx-trigger={`every 10s, ${triggers.fetchPatrolsTable}`}
                hx-swap="outerHTML"
                hx-include={`#${ids.includeInactivePatrolsCheckbox}`}>
        <div class="filter-bar">
            <label for={ids.includeInactivePatrolsCheckbox}>Inkluder udgåede patruljer</label>
            <input type="checkbox"
                   id={ids.includeInactivePatrolsCheckbox}
                   checked={includeInactivePatrols ? true : false}
                   name="includeInactivePatrols"
                   hx-on:change={`htmx.trigger(${getElementById(ids.tableContainer)}, '${triggers.fetchPatrolsTable}')`}/>
        </div>
        <div class="table-wrapper">
            <table>
                <thead>
                    <th>Patrulje</th>
                    <th>Lokation</th>
                    {includeInactivePatrols ? <th>Status</th> : null}
                    <th>Sidste ændring</th>
                </thead>
                {patrols.map(patrol => patrolRow(patrol, includeInactivePatrols))}
            </table>
        </div>
    </div>;
}




function formatPatrolLocation(currentLocation?: Location, targetLocation?: Location): string {
    if(currentLocation === undefined) {
        return "Ukendt lokation";
    }

    if(targetLocation === undefined || targetLocation.id === currentLocation.id) {
        return `På ${formatLocation(currentLocation)}`;
    }

    return `Mellem ${formatLocation(currentLocation)} og ${formatLocation(targetLocation)}`;
}


/**
 * Row in patrol table.
 *
 * @param patrol the patrol to create a row for.
 * @param inactiveColumn true if it should show a column indicating if patrols are active; false otherwise.
 * @returns the row with information about the patrol
 */
function patrolRow(patrol: DetailedPatrol, inactiveColumn: boolean) {
    return <tr class="hover-grey">
        <td>{formatPatrol(patrol)}</td>
        <td>{formatPatrolLocation(patrol.currentLocation, patrol.targetLocation)}</td>
        { inactiveColumn ? <td>{patrol.udgået ? "Udgået" : "Aktiv"}</td> : null}
        <td>{general.time(patrol.lastChange)}</td>
    </tr>;
}
