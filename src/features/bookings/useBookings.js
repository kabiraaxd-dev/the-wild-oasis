import { useQuery, useQueryClient} from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { getBookings } from "../../services/apiBookings.js";
import { PAGE_SIZE } from "../../utils/constants.js";

export function useBookings() {
    const queryclient = useQueryClient();
    const [searchParams] = useSearchParams();
    // filter
    const filterValue = searchParams.get("status");
    const filter = filterValue == 'all' ? null : { status: filterValue };
    // sort
    const sortByRaw = searchParams.get("sortBy") || 'startDate-desc';
    const [field, direction] = sortByRaw.split("-");
    const sortBy = {field, direction};
    //pagination
    const page = !searchParams.get("page") ? "1" : Number(searchParams.get("page"));
    // const limit = parseInt(searchParams.get("limit") || "10");
    
    // query
    const {
        isLoading,
        data: queryData,
        isError,
        error,
    } = useQuery({
        queryKey: ["bookings", filter, sortBy, page],
        queryFn: () => getBookings({ filter, sortBy, page }),
    });
    const { data = [], count = 0 } = queryData ?? {};

    // pre-fetching the next page of bookings if there is a next page
    const pageCount = Math.ceil(count / PAGE_SIZE);
    if (page < pageCount) {
        queryclient.prefetchQuery({
            queryKey: ["bookings", filter, sortBy, page + 1],
            queryFn: () => getBookings({ filter, sortBy, page: page + 1 }),
        });
    }
    if (page > 1) {
        queryclient.prefetchQuery({
            queryKey: ["bookings", filter, sortBy, page - 1],
            queryFn: () => getBookings({ filter, sortBy, page: page - 1 }),
        });
    }

    return { data, count, isLoading, isError, error };
}