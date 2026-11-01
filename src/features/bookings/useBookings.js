import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { getBookings } from "../../services/apiBookings.js";

export function useBookings() {
    const [searchParams] = useSearchParams();
    const filterValue = searchParams.get("status");
    const filter = filterValue == 'all' ? null : { status: filterValue };
    const sortBy = searchParams.get("sortBy") || "created_at";

    const { data, isLoading, isError } = useQuery({
        queryKey: ["bookings", filter, sortBy],
        queryFn: () => getBookings({ filter, sortBy }),
    });
    return { data, isLoading, isError };
}