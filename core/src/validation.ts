import * as zod from "zod";
export { zod }

/**
 * Generic number validation.
 *
 * Supports:
 * - numbers
*  - strings parsed as numbers
 */
export const AnyNumber = zod.number()
    .or(zod.string().pipe(zod.transform(input => Number.parseInt(input))));

/**
 * Generic boolean validation.
 *
 * Supports:
 * - booleans
*  - strings ("on" or "true" or true)
*  - numbers (>= 1 is true)
 */
export const Boolean = zod.boolean()
    .or(zod.string().pipe(zod.transform(input => input === "on" || input === "true")))
    .or(zod.number().pipe(zod.transform(input => input >= 1)))


export function optional(z: zod.core.SomeType) {
    return zod.optional(z)
        .or(zod.nullable(z).pipe(zod.transform(input => input === null ? undefined : input)));
}


/** Validation of a location id. */
export const LocationId = zod.object({
    locationId: AnyNumber
});


/** Validation of a patrol id. */
export const PatrolId = zod.object({
    patrolId: AnyNumber
});


/** Validation of a patrol id. */
export const RouteId = zod.object({
    routeId: AnyNumber
});


/** Validation of a patrol update id. */
export const PatrolUpdateId = zod.object({
    patrolUpdateId: AnyNumber
});

/** Validation of a user id. */
export const UserId = zod.object({
    userId: AnyNumber
});


/**
 * Parse url parameters.
 *
 * @param the zod parser that validates the object.
 * @param url the url parameters.
 * @returns the parameters as a parsed object.
 */
export function parseParams<T extends zod.ZodObject>(parser: T, params: URLSearchParams): zod.infer<T> {
    return parser.parse(Object.fromEntries(params.entries()))
}


/**
 * Parse url parameters.
 *
 * @param the zod parser that validates the object.
 * @param url the url containing parameters.
 * @returns the parameters as a parsed object.
 */
export function parseUrlParams<T extends zod.ZodObject>(parser: T, url: URL): zod.infer<T> {
    return parseParams(parser, url.searchParams);
}


/**
 * Parse multipart/form-data into an object.
 *
 * @param parser the zod parser than validates the object.
 * @param body the multipart/form-data as a string
 * @returns the parsed object
 */
export function parseForm<T extends zod.ZodObject>(parser: T, body?: string): zod.infer<T> {
    if(body === undefined) {
        body = "";
    }

    const object = body.split("&").reduce((acc: Record<string, string>, pair) => {
        const [key, value] = pair.split("=");
        if (key) {
            acc[decodeURIComponent(key)] = decodeURIComponent(value ?? "");
        }
        return acc;
    }, {});

    return parser.parse(object);
}
