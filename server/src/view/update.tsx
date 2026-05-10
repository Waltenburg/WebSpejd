import * as elements from "typed-html"
import { Patrol, Location } from "@webspejd/core/types";
import { Endpoints } from "@webspejd/core/endpoints";
import { formatPatrol } from "./patrol.js";
import { formatLocation } from "./location.js";
import * as general from "./general.js";


export interface DetailedUpdate {
    patrol?: Patrol,
    location?: Location,
    time: Date,
    updateId: number,
}


export enum UpdateTableSelection {
    Everything,
    SkipLocation,
    SkipPatrol
}

enum ids {
    table = "patrol-updates-table",
    tableBody = "patrol-updates-table-body"
}


export function updateTable(updates: DetailedUpdate[], selection: UpdateTableSelection, searchParamStr: string = ""): string {
    const cancelCondition = `if (event.detail.elt.id === this.id && isErrorDialogOpen()) {console.log("cancelled request"); event.preventDefault(); }`;
    return <table
        class="table-wrapper"
        id={ids.table}
        hx-post={Endpoints.GetPatrolUpdatesTable + "?" + searchParamStr}
        hx-trigger="every 10s"
        hx-swap="outerHTML"
        hx-on--before-request={cancelCondition}>
        <thead >
            { selection !== UpdateTableSelection.SkipPatrol ? <th>Patrulje</th> : null }
            { selection !== UpdateTableSelection.SkipLocation ? <th>Location</th> : null }
            <th>Tidspunkt</th>
            <th>Handling</th>
        </thead>
        <tbody>
            { updates.map(updateTableRow) }
        </tbody>
    </table>
}


function updateTableRow(update: DetailedUpdate) {
    return <tr class="hover-grey">
        { update.patrol !== undefined ? <td>{formatPatrol(update.patrol)}</td> : null }
        { update.location !== undefined ? <td>{formatLocation(update.location)}</td> : null }
        <td>{general.time(update.time)}</td>
        <td>
            <button class="button button-danger small-button"
                hx-post={Endpoints.DeletePatrolUpdate}
                hx-vals={`{"patrolUpdateId": ${update.updateId}}`}
                hx-confirm="Er du sikker på, at du vil slette denne patruljeopdatering?"
                hx-on--after-request="console.log('Patrol update deleted');"
                hx-target="closest tr"
                // hx-on--before-request={addClassToElement(getElementById(ids.table), classes.deletingRow)}
                hx-swap="delete">
                Slet
            </button>
        </td>
    </tr>;
}
