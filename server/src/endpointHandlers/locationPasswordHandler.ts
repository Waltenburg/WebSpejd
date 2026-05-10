import { Context } from "../context.js";
import { Request } from "../request.js";
import { Response } from "../response.js";
import * as validation from "@webspejd/core/validation.js";

interface PasswordRow {
    id: number;
    password: string;
}

export async function getLocationPasswords(context: Context, request: Request): Promise<Response> {
    const { locationId } = validation.parseForm(validation.LocationId, request.body);
    const location = context.location.locationInfo(locationId);
    if (!location) {
        return Response.notFound("Location not found");
    }

    const passwords = context.admin.passwordsForLocation(locationId);
    return Response.json({
        locationId,
        locationName: location.name,
        team: location.team,
        passwords
    });
};

const AddLocationPasswordParams = validation.zod.object({
    locationId: validation.AnyNumber,
    password: validation.zod.string().refine(password => password.length !== 0),
});

export async function addLocationPassword(context: Context, request: Request): Promise<Response> {
    const { locationId, password } = validation.parseUrlParams(AddLocationPasswordParams, request.url);
    const userId = context.admin.addUser(locationId, password);
    const entry: PasswordRow = { id: userId, password };
    return Response.json(entry);
};


export async function deleteLocationPassword(context: Context, request: Request): Promise<Response> {
    const { userId } = validation.parseForm(validation.UserId, request.body);

    const deleted = context.admin.deleteUser(userId);
    if (!deleted) {
        return Response.notFound("Password not found");
    }

    return Response.json({ success: true });
};
