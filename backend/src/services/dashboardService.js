import {

    getDashboardStatistics

} from "../models/dashboardModel.js";

export const dashboardService = async () => {

    const data = await getDashboardStatistics();

    return {

        success: true,

        status: 200,

        data

    };

};