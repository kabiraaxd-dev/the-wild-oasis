import { useQuery } from "@tanstack/react-query";
import { getBooking } from "../../services/apiBookings.js";
import { useParams } from "react-router-dom";

export function useBooking(bid) {
    const {id} = useParams();
  const { isLoading, data, error } = useQuery({
    queryKey: ["booking", bid],
    queryFn: () => getBooking(id),
    // enabled: !!id,
    retry: false,
  });
  return { isLoading, data, error };
}