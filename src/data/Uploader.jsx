import { useState } from "react";
import { isFuture, isPast, isToday } from "date-fns";
import { supabase } from "../services/supabase";
import Button from "../ui/Button";
import { subtractDates } from "../utils/helpers";

import { bookings } from "./data-bookings";
import { cabins } from "./data-cabins";
import { guests } from "./data-guests";

// const originalSettings = {
//   minBookingLength: 3,
//   maxBookingLength: 30,
//   maxGuestsPerBooking: 10,
//   breakfastPrice: 15,
// };

async function deleteGuests() {
  const { error } = await supabase.from("guests").delete().gt("id", 0);
  if (error) throw new Error(`Guests could not be deleted: ${error.message}`);
}

async function deleteCabins() {
  const { error } = await supabase.from("cabins").delete().gt("id", 0);
  if (error) throw new Error(`Cabins could not be deleted: ${error.message}`);
}

async function deleteBookings() {
  const { error } = await supabase.from("bookings").delete().gt("id", 0);
  if (error)
    throw new Error(`Bookings could not be deleted: ${error.message}`);
}

async function createGuests() {
  const guestRows = guests.map(({ nationalID, ...guest }) => ({
    ...guest,
    nationalId: nationalID,
  }));
  const { error } = await supabase.from("guests").insert(guestRows);
  if (error) throw new Error(`Guests could not be created: ${error.message}`);
}

async function createCabins() {
  const { error } = await supabase.from("cabins").insert(cabins);
  if (error) throw new Error(`Cabins could not be created: ${error.message}`);
}

async function createBookings() {
  // Bookings need a guestId and a cabinId. We can't tell Supabase IDs for each object, it will calculate them on its own. So it might be different for different people, especially after multiple uploads. Therefore, we need to first get all guestIds and cabinIds, and then replace the original IDs in the booking data with the actual ones from the DB
  const { data: guestsIds, error: guestsError } = await supabase
    .from("guests")
    .select("id")
    .order("id");
  if (guestsError)
    throw new Error(`Guest IDs could not be loaded: ${guestsError.message}`);

  const allGuestIds = guestsIds.map((guest) => guest.id);
  const { data: cabinsIds, error: cabinsError } = await supabase
    .from("cabins")
    .select("id")
    .order("id");
  if (cabinsError)
    throw new Error(`Cabin IDs could not be loaded: ${cabinsError.message}`);

  const allCabinIds = cabinsIds.map((cabin) => cabin.id);

  if (allGuestIds.length < guests.length)
    throw new Error("Not enough guests exist to create the sample bookings.");
  if (allCabinIds.length < cabins.length)
    throw new Error("Not enough cabins exist to create the sample bookings.");

  const finalBookings = bookings.map((booking) => {
    // Here relying on the order of cabins, as they don't have and ID yet
    const cabin = cabins.at(booking.cabinId - 1);
    if (!cabin)
      throw new Error(`Cabin ${booking.cabinId} is missing from sample data.`);

    const numNights = subtractDates(booking.endDate, booking.startDate);
    const cabinPrice = numNights * (cabin.regularPrice - cabin.discount);
    const extrasPrice = booking.hasBreakfast
      ? numNights * 15 * booking.numGuests
      : 0; // hardcoded breakfast price
    const totalPrice = cabinPrice + extrasPrice;

    let status;
    if (
      isPast(new Date(booking.endDate)) &&
      !isToday(new Date(booking.endDate))
    )
      status = "checked-out";
    if (
      isFuture(new Date(booking.startDate)) ||
      isToday(new Date(booking.startDate))
    )
      status = "unconfirmed";
    if (
      (isFuture(new Date(booking.endDate)) ||
        isToday(new Date(booking.endDate))) &&
      isPast(new Date(booking.startDate)) &&
      !isToday(new Date(booking.startDate))
    )
      status = "checked-in";

    return {
      ...booking,
      numNights,
      cabinPrice,
      extrasPrice,
      totalPrice,
      guestId: allGuestIds.at(booking.guestId - 1),
      cabinId: allCabinIds.at(booking.cabinId - 1),
      status,
    };
  });

  const { error } = await supabase.from("bookings").insert(finalBookings);
  if (error)
    throw new Error(`Bookings could not be created: ${error.message}`);
}

function Uploader() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function runUpload(upload) {
    setIsLoading(true);
    setError("");

    try {
      await upload();
    } catch (uploadError) {
      console.error(uploadError);
      setError(uploadError.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function uploadAll() {
    await runUpload(async () => {
      // Bookings need to be deleted FIRST
      await deleteBookings();
      await deleteGuests();
      await deleteCabins();

      // Bookings need to be created LAST
      await createGuests();
      await createCabins();
      await createBookings();
    });
  }

  async function uploadBookings() {
    await runUpload(async () => {
      await deleteBookings();
      await createBookings();
    });
  }

  return (
    <div
      style={{
        marginTop: "auto",
        backgroundColor: "#e0e7ff",
        padding: "8px",
        borderRadius: "5px",
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
      }}
    >
      <h3>SAMPLE DATA</h3>
      {error && <p role="alert">{error}</p>}

      <Button onClick={uploadAll} disabled={isLoading}>
        Upload ALL
      </Button>

      <Button onClick={uploadBookings} disabled={isLoading}>
        Upload bookings ONLY
      </Button>
    </div>
  );
}

export default Uploader;
