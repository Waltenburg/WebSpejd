import { LogService } from './database/logService.js';
import { AdminService, LocationService, PatrolService, UpdateService } from './databaseBarrel.js';

/**
 * Collection of types.
 */
export interface Context {
    location: LocationService,
    patrol: PatrolService,
    admin: AdminService,
    update: UpdateService,
    log: LogService,
}
