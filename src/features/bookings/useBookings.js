import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { getBookings } from "../../services/apiBookings.js";

export function useBookings() {
    const [searchParams] = useSearchParams();
    // filter
    const filterValue = searchParams.get("status");
    const filter = filterValue == 'all' ? null : { status: filterValue };
    // sort
    const sortByRaw = searchParams.get("sortBy") || 'startDate-desc';
    const [field, direction] = sortByRaw.split("-");
    const sortBy = {field, direction};

    const { data, isLoading, isError } = useQuery({
        queryKey: ["bookings", filter, sortBy],
        queryFn: () => getBookings({ filter, sortBy }),
    });
    return { data, isLoading, isError };
}