import BookingRow from "./BookingRow";
import Table from "../../ui/Table";
import Menus from "../../ui/Menus";
import Spinner from "../../ui/Spinner";
import Empty from "../../ui/Empty";
import { useBookings } from "./useBookings";
import Pagination from "../../ui/Pagination";

function BookingTable() {
  const { data, isLoading, isError } = useBookings();

  if (isLoading) {
    return <Spinner />;
  }

  if (isError) {
    return <p>Error: {isError.message}</p>;
  }

  if (data.length === 0) {
    return (
      <Empty resource="data" />
    );
  }

  return (
    <Menus>
      <Table columns="0.6fr 2fr 2.4fr 1.4fr 1fr 3.2rem">
        <Table.Header>
          <div>Cabin</div>
          <div>Guest</div>
          <div>Dates</div>
          <div>Status</div>
          <div>Amount</div>
          <div></div>
        </Table.Header>

        <Table.Body
          data={data}
          render={(booking) => (
            <BookingRow
              key={booking.id}
              columns="0.6fr 2fr 2.4fr 1.4fr 1fr 3.2rem"
               booking={booking}
            />
          )}
        />
        <Table.Footer>
          {/* <div>Total Bookings: {data.length}</div> */}
          <Pagination
            currentPage={1}
            totalPages={5}
            onPageChange={() => {}}
          />
        </Table.Footer>
      </Table>
    </Menus>
  );
}

export default BookingTable;
