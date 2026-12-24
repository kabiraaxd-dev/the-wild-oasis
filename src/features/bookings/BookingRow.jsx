import styled from "styled-components";
import { format, isToday } from "date-fns";
import PropTypes from "prop-types";

import Tag from "../../ui/Tag";
// import Table from "../../ui/Table";
// import TableRow from "../../ui/TableRow";
import { formatCurrency } from "../../utils/helpers";
import { formatDistanceFromNow } from "../../utils/helpers";
import Menus from "../../ui/Menus";
import { HiEye } from "react-icons/hi";
import { useNavigate } from "react-router-dom";

const TableRow = styled.div`
  display: grid;
  column-gap: 2.4rem;
  align-items: center;
  padding: 1.4rem 2.4rem;
  border-bottom: 1px solid var(--color-grey-200);
  position: relative;
`;

const Stacked = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;

  & span:first-child {
    font-weight: 500;
  }

  & span:last-child {
    color: var(--color-grey-500);
    font-size: 1.2rem;
  }
`;

const Booking = styled.span`
  position: absolute;
  background-color: darkgrey;
  min-width: 1.5rem;
  border-radius: 0 0 1rem 0;
  padding: 3px 6px;
  color: white;
  transform: translateY(-1rem);
  top: 1rem;
  font-size: 1rem;
`

const Cabin = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`

const Amount = styled.div`
  font-family: "Sono";
  font-weight: 500;
`;

function BookingRow({
  booking: {
    id,
    startDate,
    endDate,
    numNights,
    numGuests,
    totalPrice,
    status,
    guests,
    cabins,
  },
  columns
}) {
  const navigate = useNavigate();
  const statusToTagName = {
    unconfirmed: "blue",
    "checked-in": "green",
    "checked-out": "silver",
  };

  return (
    <TableRow style={{ gridTemplateColumns: columns }}>
      <Cabin>
        <span>{cabins.name}</span>
        <Amount>{formatCurrency(cabins.regularPrice)}</Amount>
        <span>{cabins.discount}</span>
      </Cabin>
      <Booking>{id}</Booking>

      <Stacked>
        <span>{guests.fullName}</span>
        <span>{guests.email}</span>
        <span>{guests.nationality}</span>
      </Stacked>

      <Stacked>
        <span>
          {isToday(new Date(startDate))
            ? "Today"
            : formatDistanceFromNow(startDate)}{" "}
          &rarr; {numNights} night stay &middot; {numGuests} guests
        </span>
        <span>
          {format(new Date(startDate), "MMM dd yyyy")} &mdash;{" "}
          {format(new Date(endDate), "MMM dd yyyy")}
        </span>
      </Stacked>

      <Tag type={statusToTagName[status]}>{status.replace("-", " ")}</Tag>

      <Amount>{formatCurrency(totalPrice)}</Amount>
      <Menus.Menu>
        <Menus.Toggle id="{booking.id}"
          aria-label="Booking Actions" />
          <Menus.List id="{booking.id}">
            <Menus.Button icon={<HiEye />} onClick={() => navigate(`/booking/${id}`)}>
              Details
            </Menus.Button>
          </Menus.List>
      </Menus.Menu>
    </TableRow>
  );
}

BookingRow.propTypes = {
  booking: PropTypes.shape({
    id: PropTypes.number.isRequired,
    created_at: PropTypes.string.isRequired,
    startDate: PropTypes.string.isRequired,
    endDate: PropTypes.string.isRequired,
    guestId: PropTypes.number.isRequired,
    numNights: PropTypes.number.isRequired,
    numGuests: PropTypes.number.isRequired,
    totalPrice: PropTypes.number.isRequired,
    status: PropTypes.string.isRequired,
    guests: PropTypes.shape({
      id: PropTypes.number.isRequired,
      fullName: PropTypes.string.isRequired,
      email: PropTypes.string.isRequired,
      nationality: PropTypes.string,
    }).isRequired,
    cabins: PropTypes.shape({
      id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      maxCapacity: PropTypes.number,
      regularPrice: PropTypes.number.isRequired,
      discount: PropTypes.number,
    }).isRequired,
  }).isRequired,
  columns: PropTypes.string.isRequired
};

export default BookingRow;
