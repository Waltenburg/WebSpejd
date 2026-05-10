import * as elements from 'typed-html';
import { Endpoints } from '@webspejd/core/endpoints.js';
import { Response } from '../response.js';
import type { Request } from '../request.js';
import { PatrolService } from '../databaseBarrel.js';
import { Patrol } from '@webspejd/core/types.js';
import { getElementById, addClassToElement, removeClassFromElement, isClassOnElement, hxTrigger } from './HTMLGeneral.js';
import * as validation from "@webspejd/core/validation.js";
import { Context } from '../context.js';

// ========================== Endpoint Handlers for Patrols CRUD operations  ==========================

const AddPatrolParams = validation.zod.object({
    number: validation.zod.string(),
    name: validation.zod.string(),
});

export async function addPatrol(context: Context, request: Request): Promise<Response> {
    const { number, name } = validation.parseForm(AddPatrolParams, request.body);
    const patrolId = context.patrol.addPatrol(number, name);
    if (patrolId === null) {
        return Response.badRequest();
    }
    return Response.ok();
}


const ChangePatrolStatusParams = validation.zod.object({
    patrolId: validation.AnyNumber,
    udgået: validation.Boolean,
});

export async function changePatrolStatus(context: Context, request: Request): Promise<Response> {
    const { patrolId, udgået } = validation.parseForm(ChangePatrolStatusParams, request.body);
    context.patrol.changePatrolStatus(patrolId, udgået);
    return Response.ok();
}

export async function deletePatrol(context: Context, request: Request): Promise<Response> {
    const { patrolId } = validation.parseForm(validation.PatrolId, request.body);
    const success = context.patrol.deletePatrol(patrolId);
    if (!success) {
        return Response.badRequest();
    }
    return Response.ok();
}


export const AlterPatrolParams = validation.zod.object({
    patrolId: validation.AnyNumber,
    number: validation.zod.string(),
    name: validation.zod.string(),
});

export async function alterPatrolNumberAndName(context: Context, request: Request): Promise<Response> {
    const { patrolId, number, name } = validation.parseForm(AlterPatrolParams, request.body);
    const success = context.patrol.alterPatrolNumberAndName(patrolId, number, name);
    if (!success) {
        return Response.badRequest();
    }
    return Response.ok();
}

// ========================== Getting HTML for Patrols ==========================

export async function getPatrolConfigTableRow(context: Context, request: Request): Promise<Response> {
    const { patrolId } = validation.parseForm(validation.PatrolId, request.body);
    const patrol = context.patrol.patrolInfo(patrolId);
    if (!patrol) {
        return Response.badRequest();
    }

    const tableHTML = row(patrol);
    return Response.ok(tableHTML);
}

export async function getPatrolConfigTableBody(context: Context, _request: Request): Promise<Response> {
    const patrols = context.patrol.allPatrols();
    const tableHTML = tableBody(context.patrol, patrols);
    return Response.ok(tableHTML);
}

export async function getPatrolConfigTable(context: Context, _request: Request): Promise<Response> {
    const patrols = context.patrol.allPatrols();
    const tableHTML = table(context.patrol, patrols);
    return Response.ok(tableHTML);
}

export async function getRenamePatrolRow(context: Context, request: Request): Promise<Response> {
    const { patrolId } = validation.parseForm(validation.PatrolId, request.body);
    const tableHTML = html_renamePatrolRow(context.patrol, patrolId);
    return Response.ok(tableHTML);
}

// ========================== HTML Generators for Patrols ==========================
enum ids {
    table = "patrol-config-table",
    tableBody = "patrol-config-table-body",
}

enum classes {
    renaming = "renaming",
    deleting = "deleting"
}

enum hxTriggers {
    fetchPatrolRow = "fetchPatrolRow",
    fetchPatrolTable = "fetchPatrolTable"
}

/**
 * Columns:
 * - Patruljenummer
 * - Patruljenavn
 * - Status (Aktiv/ Udgået)
 * - Handlinger (Ændr navn/nummer, Slet patrulje, Skift status)
 */
const row = (patrol: Patrol): string => {
    const hxVals = JSON.stringify({
        patrolId: patrol.id,
        udgået: !patrol.udgået
    });

    return <tr id={`patrol-row-${patrol.id}`}>
        <td>{patrol.number}</td>
        <td>{patrol.name}</td>
        <td>{patrol.udgået ? "Udgået" : "Aktiv"}</td>
        <td>
            <button
                hx-post={`${Endpoints.ChangePatrolStatus}`}
                hx-on--after-request={`htmx.trigger(this.nextElementSibling, '${hxTriggers.fetchPatrolRow}')`}
                hx-swap="none"
                hx-vals={hxVals}>
                {patrol.udgået ? "Aktivér" : "Udgå"}
            </button>
            <span
                hx-trigger={hxTriggers.fetchPatrolRow}
                hx-target="closest tr"
                hx-swap="outerHTML"
                hx-vals={hxVals}
                hx-post={`${Endpoints.GetPatrolConfigTableRow}`}>
            </span>

            <button hx-post={`${Endpoints.DeletePatrol}`} hx-target="closest tr"
                hx-swap="outerHTML" hx-vals={JSON.stringify({ patrolId: patrol.id })}
                // hx-on:click={addClassToElement(getElementById(ids.table), classes.deleting)}
                // hx-on--htmx:afterRequest={removeClassFromElement(getElementById(ids.table), classes.deleting)}
                hx-confirm={`Er du sikker på, at du vil slette patruljen "${patrol.name}"? Dette kan ikke fortrydes.`}>
                Slet patrulje
            </button>

            <button hx-post={`${Endpoints.GetPatrolConfigTableRenameRow}`} hx-target="closest tr"
                hx-swap="outerHTML" hx-vals={JSON.stringify({ patrolId: patrol.id })}
                hx-on--before-request={addClassToElement(getElementById(ids.table), classes.renaming)}>
                Ændr navn/nummer
            </button>
        </td>
    </tr>;
}

const addRow = (): string => {
    return <tr id="add-patrol-row">
        <td><input required='true' type="text" name="number" placeholder="Nummer" /></td>
        <td><input required='true' type="text" name="name" placeholder="Navn" /></td>
        <td>N/A</td>
        <td>
            <button type="button"
                hx-post={`${Endpoints.AddPatrol}`}
                hx-include="closest tr"
                hx-on--after-request={`htmx.trigger(this.nextElementSibling, '${hxTriggers.fetchPatrolTable}')`}
                hx-swap="none"
            >
                Tilføj patrulje
            </button>
            <span
                hx-trigger={hxTriggers.fetchPatrolTable}
                hx-target="closest table"
                hx-swap="outerHTML"
                hx-post={`${Endpoints.GetPatrolConfigTable}`}>
            </span>
        </td>
    </tr>;
}

const html_renamePatrolRow = (patrolService: PatrolService, patrolId: number): string => {
    const patrol = patrolService.patrolInfo(patrolId);
    if (!patrol)
        return <tr><td colspan={4}>Patrulje ikke fundet</td></tr>;

    const removeRenamingClassScript = removeClassFromElement(getElementById(ids.table), classes.renaming);

    return <tr id={`rename-patrol-row-${patrolId}`}>
        <td><input required='true' type="text" name="number" value={patrol.number} /></td>
        <td><input required='true' type="text" name="name" value={patrol.name} /></td>
        <td>N/A</td>
        <td>
            <button type="button"
                hx-post={`${Endpoints.AlterPatrol}`}
                hx-include="closest tr"
                hx-on--before-request={removeRenamingClassScript}
                hx-on--after-request={hxTrigger("this.nextElementSibling", hxTriggers.fetchPatrolRow)}
                hx-vals={JSON.stringify({ patrolId: patrol.id })}
                hx-swap="none"
            >
                Ændr patrulje
            </button>
            <span
                hx-trigger={hxTriggers.fetchPatrolRow}
                hx-target="closest tr"
                hx-swap="outerHTML"
                hx-vals={JSON.stringify({ patrolId: patrol.id })}
                hx-post={`${Endpoints.GetPatrolConfigTableRow}`}>
            </span>

            <button type='button'
                hx-post={`${Endpoints.GetPatrolConfigTableRow}`}
                hx-vals={JSON.stringify({ patrolId: patrol.id })}
                hx-target="closest tr"
                hx-swap="outerHTML"
                hx-on--before-request={removeRenamingClassScript}
                >
                Annuller
            </button>
        </td>
    </tr>;
}

const tableBody = (patrolService: PatrolService, patrols: Patrol[]): string => {
    const cancelCondition = `if (event.detail.elt.id === this.id && (isErrorDialogOpen() || ${isClassOnElement(getElementById(ids.table), classes.deleting)})) {console.log("cancelled request"); event.preventDefault(); }`;
    
    return <tbody id={ids.tableBody}
            hx-ext="idiomorph"
            hx-get={`${Endpoints.GetPatrolConfigTableBody}`}
            hx-target="this"
            hx-swap="outerHTML"
            hx-trigger="every 30s"
            hx-on--before-request={cancelCondition}>
            {patrols.length === 0 ?
                <tr><td colspan={4}>Ingen patruljer</td></tr>
                : null}
            {patrols.map(patrol => row(patrol))}
        </tbody>
}

const table = (patrolService: PatrolService, patrols: Patrol[]): string => {
    return <div class="table-wrapper">
        <table id={ids.table}>
            <thead>
                <th>Patruljenummer</th>
                <th>Patruljenavn</th>
                <th>Status</th>
                <th>Handling</th>
            </thead>
            {tableBody(patrolService, patrols)}
            <tfoot>
                {addRow()}
            </tfoot>
        </table>
    </div>
}
