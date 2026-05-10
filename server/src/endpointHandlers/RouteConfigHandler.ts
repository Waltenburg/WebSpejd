import { Response } from '../response.js';
import { parseForm } from '../request.js';
import { Request } from '../request.js';
import * as validation from "@webspejd/core/validation.js";
import { Context } from '../context.js';
import * as routeConfigView from "../view/routeConfig.js";

const AddRouteParams = validation.zod.object({
    fromLocationId: validation.AnyNumber,
    toLocationId: validation.AnyNumber,
    isOpen: validation.Boolean,
});

export async function addRoute(context: Context, request: Request): Promise<Response> {
    const { fromLocationId, toLocationId, isOpen } = validation.parseForm(AddRouteParams, request.body);
    if (fromLocationId === toLocationId) {
        return Response.badRequest();
    }

    const success = context.location.addRoute(fromLocationId, toLocationId, isOpen);
    if (!success) {
        return Response.badRequest();
    }
    return Response.ok();
}


export async function changeRouteStatus(context: Context, request: Request): Promise<Response> {
    if(request.body === undefined) {
        return Response.badRequest();
    }
    const form = parseForm(request.body);
    const routeId = Number.parseInt(form["routeId"] ?? request.url.searchParams.get("id"));
    const open = (form["open"] ?? request.url.searchParams.get("open")) === "true";

    if(Number.isNaN(routeId)) {
        return Response.badRequest();
    }

    const result = context.location.changeRouteStatus(routeId, open);
    if (!result) {
        return Response.badRequest();
    }

    return Response.ok();
}


export async function deleteRoute(context: Context, request: Request): Promise<Response> {
    const { routeId } = validation.parseForm(validation.RouteId, request.body);
    context.location.deleteRoute(routeId);
    return Response.ok();
}


const GetRouteConfigTableRowParams = validation.zod.object({
    routeId: validation.AnyNumber,
    showFrom: validation.zod.optional(validation.Boolean),
    showTo: validation.zod.optional(validation.Boolean),
});


export async function getRouteConfigTableRow(context: Context, request: Request): Promise<Response> {
    const { routeId, showFrom, showTo } = validation.parseForm(GetRouteConfigTableRowParams, request.body);
    const route = context.location.routeInfo(routeId);
    if (!route) {
        return Response.badRequest();
    }

    return Response.ok(routeConfigView.row(context, route, !showFrom, !showTo));
}


export async function getRouteConfigTable(context: Context, request: Request): Promise<Response> {
    const params = validation.parseForm(routeConfigView.RouteConfigTableParams, request.body);
    const html = routeConfigView.routeConfigTable(context, params);
    return Response.ok(html);
}
