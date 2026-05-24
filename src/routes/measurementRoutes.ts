import {CONFIG} from "@config";
import {Router} from "express";
import * as measurementController from "@controllers/measurementController";
import {getNetworkOutliers, getNetworkStats, getSensorOutliers} from "@controllers/measurementController";
import {authenticateUser} from "@middlewares/authMiddleware";
import {UserType} from "@models/UserType";
import {BadRequestError} from "@errors/BadRequestError";
import {ConflictError} from "@errors/ConflictError";
import AppError from "@errors/AppError";

const router = Router();

function validateUrlParams(requiredParams: string[]) {
    return (req, res, next) => {
        const missingParams: string[] = [];
        for (const paramName of requiredParams) {
            const paramValue = req.params[paramName];
            if (
                !paramValue ||
                (typeof paramValue === 'string' && (
                    paramValue.trim() === '' ||
                    paramValue === 'null' ||
                    paramValue === 'undefined'
                ))
            ) {
                missingParams.push(paramName);
            }
        }
        if (missingParams.length > 0) {
            return res.status(400).json({
                error: `The following URL parameters are required: ${missingParams.join(', ')}`
            });
        }
        next();
    };
}

function wrapAsync(handler: Function, roles: UserType[] = []) {
    const middlewares = roles.length
        ? [authenticateUser(roles)]
        : [authenticateUser(Object.values(UserType))];
    return [
        ...middlewares,
        async (req, res, next) => {
            try {
                await handler(req, res, next);
            } catch (error) {
                if (error instanceof BadRequestError) {
                    res.status(400).json({
                        code: 400,
                        name: error.name,
                        error: error.message
                    });
                } else if (error instanceof ConflictError) {
                    res.status(409).json({
                        code: 409,
                        name: error.name,
                        error: error.message
                    });
                } else if (error instanceof AppError) {
                    res.status(error.status).json({
                        code: error.status,
                        name: error.name,
                        error: error.message
                    });
                } else {
                    next(error);
                }
            }
        },
    ];
}

function validateDateRange(startDate?: string, endDate?: string) {
    if (startDate) {
        const start = new Date(startDate);
        if (isNaN(start.getTime())) {
            throw new BadRequestError("startDate must be a valid ISO 8601 date string");
        }
    }
    if (endDate) {
        const end = new Date(endDate);
        if (isNaN(end.getTime())) {
            throw new BadRequestError("endDate must be a valid ISO 8601 date string");
        }
    }
}

router.post(
    CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/measurements",
    validateUrlParams(['sensorMac']),
    ...wrapAsync(
        async (req, res) => {
            if (!Array.isArray(req.body)) {
                throw new BadRequestError("Payload must be an array of measurements");
            }
            for (let i = 0; i < req.body.length; i++) {
                const m = req.body[i];
                if (typeof m !== 'object' || m === null) {
                    throw new BadRequestError(`Measurement at index ${i} must be an object`);
                }
                if (m.createdAt == null || m.createdAt === '') {
                    throw new BadRequestError("createdAt field cannot be empty");
                }
                if (m.value == null || m.value === '') {
                    throw new BadRequestError("value field cannot be empty");
                }
                if (typeof m.value !== 'number' || isNaN(m.value)) {
                    throw new BadRequestError("value field must be a valid number");
                }
                const iso8601WithTimezoneRegex = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(\.\d{3})?(Z|[+-]\d{2}:\d{2})$/;
                if (!iso8601WithTimezoneRegex.test(m.createdAt)) {
                    throw new BadRequestError('createdAt field must be in ISO 8601 format with timezone (e.g., "2025-02-18T15:30:00+01:00" or "2025-02-18T14:30:00Z")');
                }
                const dateTest = new Date(m.createdAt);
                if (isNaN(dateTest.getTime())) {
                    throw new BadRequestError("createdAt field contains an invalid date");
                }
            }
            const {networkCode, gatewayMac} = req.params;
            await measurementController.addMeasurements(req.params.sensorMac, req.body, networkCode, gatewayMac);
            res.status(201).end();
        },
        [UserType.Admin, UserType.Operator]
    )
);

router.get(
    CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/measurements",
    validateUrlParams(['sensorMac']),
    ...wrapAsync(async (req, res) => {
        validateDateRange(req.query.startDate as string, req.query.endDate as string);
        const {networkCode, gatewayMac} = req.params;
        const data = await measurementController.getMeasurementsForSensor(
            req.params.sensorMac,
            req.query.startDate as string,
            req.query.endDate as string,
            networkCode,
            gatewayMac
        );
        res.json(data);
    })
);

router.get(
    CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/stats",
    validateUrlParams(['sensorMac']),
    ...wrapAsync(async (req, res) => {
        validateDateRange(req.query.startDate as string, req.query.endDate as string);
        const {networkCode, gatewayMac} = req.params;
        const stats = await measurementController.getSensorStats(
            req.params.sensorMac,
            req.query.startDate as string,
            req.query.endDate as string,
            networkCode,
            gatewayMac
        );
        res.json(stats);
    })
);

router.get(
    CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/outliers",
    validateUrlParams(['sensorMac']),
    ...wrapAsync(async (req, res) => {
        validateDateRange(req.query.startDate as string, req.query.endDate as string);
        const {networkCode, gatewayMac} = req.params;
        const out = await getSensorOutliers(
            req.params.sensorMac,
            req.query.startDate as string,
            req.query.endDate as string,
            networkCode,
            gatewayMac
        );
        res.json(out);
    })
);

router.get(
    CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/measurements",
    validateUrlParams(['networkCode']),
    ...wrapAsync(async (req, res) => {
        validateDateRange(req.query.startDate as string, req.query.endDate as string);
        let sensorMacs: string[] = [];
        if (req.query.sensorMacs) {
            if (Array.isArray(req.query.sensorMacs)) {
                sensorMacs = req.query.sensorMacs as string[];
            } else {
                sensorMacs = (req.query.sensorMacs as string).split(",").map(s => s.trim()).filter(Boolean);
            }
        }
        const {networkCode} = req.params;
        const data = await measurementController.getMeasurementsForNetwork(
            sensorMacs,
            req.query.startDate as string,
            req.query.endDate as string,
            networkCode
        );
        res.json(data);
    })
);

router.get(
    CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/stats",
    validateUrlParams(['networkCode']),
    ...wrapAsync(async (req, res) => {
        validateDateRange(req.query.startDate as string, req.query.endDate as string);
        let sensorMacs: string[] = [];
        if (req.query.sensorMacs) {
            if (Array.isArray(req.query.sensorMacs)) {
                sensorMacs = req.query.sensorMacs as string[];
            } else {
                sensorMacs = (req.query.sensorMacs as string).split(",").map(s => s.trim()).filter(Boolean);
            }
        }
        const stats = await getNetworkStats(
            req.params.networkCode,
            req.query.startDate as string,
            req.query.endDate as string,
            sensorMacs.length > 0 ? sensorMacs : undefined
        );
        res.json(stats);
    })
);

router.get(
    CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/outliers",
    validateUrlParams(['networkCode']),
    ...wrapAsync(async (req, res) => {
        validateDateRange(req.query.startDate as string, req.query.endDate as string);
        let sensorMacs: string[] = [];
        if (req.query.sensorMacs) {
            if (Array.isArray(req.query.sensorMacs)) {
                sensorMacs = req.query.sensorMacs as string[];
            } else {
                sensorMacs = (req.query.sensorMacs as string).split(",").map(s => s.trim()).filter(Boolean);
            }
        }
        const out = await getNetworkOutliers(
            req.params.networkCode,
            req.query.startDate as string,
            req.query.endDate as string,
            sensorMacs.length > 0 ? sensorMacs : undefined
        );
        res.json(out);
    })
);

export default router;


