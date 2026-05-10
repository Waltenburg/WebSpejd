import * as elements from 'typed-html';
import * as locationHtml from "./location.js";
import { Location } from "@webspejd/core/types.js";
import { Endpoints } from '@webspejd/core/endpoints.js';
import { addClassToElement, getElementById, hxTrigger, removeClassFromElement } from '../endpointHandlers/HTMLGeneral.js';

const enum ids {
    configTable = "location-config-table",
    configTableBody = "location-config-table-body",
}
const enum classes {
    renaming = "renaming"
}
const enum hxTriggers {
    fetchLocationsRow = "fetchLocationsRow",
    fetchLocationTable = "fetchLocationTable"
}

export function row(location: Location): string {
    const hxVals = JSON.stringify({
        locationId: location.id,
        open: !location.open
    });

    return <tr>
        <td>{locationHtml.formatLocation(location)}</td>
        <td>{location.team}</td>
        <td>{location.open ? "Åben" : "Lukket"}</td>
        <td>
            <button
                hx-post={`${Endpoints.ChangeLocationStatus}`}
                hx-on--after-request={`htmx.trigger(this.nextElementSibling, '${hxTriggers.fetchLocationsRow}')`}
                hx-swap="none"
                hx-vals={hxVals}>
                {location.open ? "Luk" : "Åbn"}
            </button>
            <button
                type="button"
                class="button location-passwords-button"
                data-location-id={location.id}
                data-location-name={location.name}
                data-location-team={location.team}>
                Kodeord
            </button>
            <span
                hx-trigger={hxTriggers.fetchLocationsRow}
                hx-target="closest tr"
                hx-swap="outerHTML"
                hx-vals={hxVals}
                hx-post={`${Endpoints.GetLocationConfigTableRow}`}>
            </span>

            <button hx-post={`${Endpoints.DeleteLocation}`} hx-target="closest tr"
                hx-swap="outerHTML" hx-vals={JSON.stringify({ locationId: location.id })}
                hx-confirm={`Er du sikker på, at du vil slette lokationen "${location.name}"? Dette kan ikke fortrydes.\nHvis der er ruter til/fra denne lokation, eller patruljer der er checket imod/ind/ud fra denne lokation, kan lokationen ikke slettes.`}>
                Slet
            </button>

            <button hx-post={`${Endpoints.GetRenameLocationRow}`} hx-target="closest tr"
                hx-swap="outerHTML" hx-vals={JSON.stringify({ locationId: location.id })}
                hx-on--before-request={addClassToElement(getElementById(ids.configTable), classes.renaming)}>
                {/* hx-on--before-request="console.log('Got clicked!');"> */}
                Omdøb
            </button>

        </td>
    </tr>;
}

export function renameLocationRow(location: Location): string {
    const removeRenamingClassScript = removeClassFromElement(getElementById(ids.configTable), classes.renaming);

    return <tr id={`rename-location-row-${location.id}`}>
        <td><input required='true' type="text" name="name" value={location.name} /></td>
        <td><input required='true' type="text" name="team" value={location.team} /></td>
        <td> N/A </td>
        <td>
            <button type="button"
                hx-post={`${Endpoints.RenameLocation}`}
                hx-include="closest tr"
                hx-on--before-request={removeRenamingClassScript}
                hx-on--after-request={hxTrigger("this.nextElementSibling", hxTriggers.fetchLocationsRow)}
                hx-vals={JSON.stringify({ locationId: location.id })}
                hx-swap="none"
            >
                Omdøb lokation
            </button>
            <span
                hx-trigger="fetchLocationsRow"
                hx-target="closest tr"
                hx-swap="outerHTML"
                hx-vals={JSON.stringify({ locationId: location.id })}
                hx-post={`${Endpoints.GetLocationConfigTableRow}`}>
            </span>

            <button type='button'
                hx-post={`${Endpoints.GetLocationConfigTableRow}`}
                hx-vals={JSON.stringify({ locationId: location.id })}
                hx-target="closest tr"
                hx-swap="outerHTML"
                hx-on--before-request={removeRenamingClassScript}
                >
                Annuller
            </button>
        </td>
    </tr>;
}

export function addLocationRow(): string {
    return <tr id="add-location-row">
        <td><input required='true' type="text" name="name" placeholder="Navn" /></td>
        <td><input required='true' type="text" name="team" placeholder="Team" /></td>
        <td>
            <select required='true' name="open">
                <option value="true">Åben</option>
                <option value="false">Lukket</option>
            </select>
        </td>
        <td>
            <button type="button"
                hx-post={`${Endpoints.AddLocation}`}
                hx-include="closest tr"
                hx-on--after-request={`htmx.trigger(this.nextElementSibling, '${hxTriggers.fetchLocationTable}')`}
                hx-swap="none"
            >
                Tilføj lokation
            </button>
            <span
                hx-trigger={hxTriggers.fetchLocationTable}
                hx-target="closest table"
                hx-swap="outerHTML"
                hx-post={`${Endpoints.GetLocationConfigTable}`}>
            </span>
        </td>
    </tr>;
}

export function tableBody(locations: Location[]): string {
    return <tbody>
        {locations.map(row)}
    </tbody>;
}


export function table(locations: Location[]): string {
    return <table>
        <thead>
            <th>Navn</th>
            <th>Team</th>
            <th>Status</th>
            <th>Handling</th>
        </thead>
        <tbody>
            {locations.map(row)}
        </tbody>
        <tfoot>
            {addLocationRow()}
        </tfoot>
    </table>
}
