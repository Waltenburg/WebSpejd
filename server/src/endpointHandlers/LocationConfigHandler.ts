import { Response } from '../response.js';
import { Request } from '../request.js';
import { SortType } from '../database/locationService.js';
import * as validation from "@webspejd/core/validation.js";
import { Context } from '../context.js';
import * as view from "../view/locationConfig.js";

// ========================== Endpoint Handlers for Locations CRUD operations  ==========================

const AddLocationParams = validation.zod.object({
    name: validation.zod.string(),
    team: validation.zod.string(),
    open: validation.Boolean,
});

export const addLocation = async (context: Context, request: Request): Promise<Response> => {
    const { name, team, open } = validation.parseForm(AddLocationParams, request.body);
    const locationId = context.location.addLocation(name, team, open);
    if (locationId === null) {
        return Response.badRequest();
    }
    return Response.ok();
}


const ChangeLocationStatusParams = validation.zod.object({
    locationId: validation.AnyNumber,
    open: validation.Boolean,
});

export const changeLocationStatus = async(context: Context, request: Request): Promise<Response> => {
    const { locationId, open } = validation.parseForm(ChangeLocationStatusParams, request.body);
    const success = context.location.changeLocationStatus(locationId, open);
    if(!success) {
        return Response.badRequest();
    }

    return Response.ok();
}


const RenameLocationParams = validation.zod.object({
    locationId: validation.AnyNumber,
    name: validation.zod.optional(validation.zod.string()),
    team: validation.zod.optional(validation.zod.string()),
});

export const renameLocation = async (context: Context, request: Request): Promise<Response> => {
    const { locationId, name, team } = validation.parseForm(RenameLocationParams, request.body);
    const success = context.location.changeLocation(locationId, name, team);
    if (!success) {
        return Response.badRequest();
    }
    return Response.ok();
}


export const deleteLocation = async (context: Context, request: Request): Promise<Response> => {
    const { locationId } = validation.parseForm(validation.LocationId, request.body);
    const success = context.location.deleteLocation(locationId);
    if (!success) {
        return Response.badRequest();
    }

    return Response.ok();
}


export const makeLocationFirstLocation = async (context: Context, request: Request): Promise<Response> => {
    const { locationId } = validation.parseForm(validation.LocationId, request.body);
    context.location.setFirstLocationId(locationId);
    return Response.ok();
}


const MandskabInfoPageParams = validation.zod.object({
    info: validation.zod.string()
});

export const setInfoOnMandskabPage = async (context: Context, request: Request): Promise<Response> => {
    const { info } = validation.parseForm(MandskabInfoPageParams, request.body);
    context.location.setMandskabPageInfo(info);
    return Response.ok();
}

export const getLocationConfigTableRow = async (context: Context, request: Request): Promise<Response> => {
    const { locationId } = validation.parseForm(validation.LocationId, request.body);
    const location = context.location.locationInfo(locationId);
    if(location === undefined) {
        return Response.badRequest();
    }
    return Response.ok(view.row(location));
}

export const getLocationConfigTable = async (context: Context, _request: Request): Promise<Response> => {
    const locations = context.location.allLocations(SortType.TOPOLOGICAL);
    return Response.ok(view.table(locations));
}

export const getLocationConfigTableBody = async (context: Context, _request: Request): Promise<Response> => {
    const locations = context.location.allLocations(SortType.TOPOLOGICAL);
    return Response.ok(view.tableBody(locations));
}

export const getRenameLocationRow = async (context: Context, request: Request): Promise<Response> => {
    const { locationId } = validation.parseForm(validation.LocationId, request.body);
    const location = context.location.locationInfo(locationId);
    if(location === undefined) {
        return Response.badRequest();
    }
    return Response.ok(view.renameLocationRow(location));
}
