import { useQuery } from "@tanstack/react-query";
// import styled from "styled-components";
import { getCabins } from "../../services/apiCabins.js";
// import Row from "../../ui/Row.jsx";
import Table from "../../ui/Table.jsx";
import CabinRow from "./CabinRow.jsx";
import Spinner from "../../ui/Spinner.jsx";
import Empty from "../../ui/Empty.jsx";
import { useSearchParams } from "react-router-dom";
import Pagination from "../../ui/Pagination.jsx";
/* const Table = styled.div`
  border: 1px solid var(--color-grey-200);
  font-size: 1.4rem;
  background-color: var(--color-grey-0);
  border-radius: 7px;
  overflow: hidden;
`; */
/* 
const TableHeader = styled.header`
  display: grid;
  grid-template-columns: 0.6fr 0.8fr 1.8fr 1fr 1fr 1fr;
  column-gap: 2.4rem;
  align-items: center;

  background-color: var(--color-grey-50);
  border-bottom: 1px solid var(--color-grey-200);
  text-transform: uppercase;
  letter-spacing: 0.4px;
  font-weight: 600;
  color: var(--color-grey-600);
  padding: 1.6rem 2.4rem;
`; */

function CabinTable() {
  const { isLoading, isError, error, isSuccess, data } = useQuery({
    queryKey: ["cabins"],
    queryFn: getCabins,
  });
  const [searchParams] = useSearchParams();
  
  if (isLoading) {
    return <Spinner />;
  }
  if (!data.length) {
    return <Empty resource="cabins" />;
  }
  
  const discountFilter = searchParams.get("discount") || "all";
  // console.log("CabinTable: discountFilter =", discountFilter);
  const filteredData = data?.filter((cabin) => {
    if (discountFilter === "with-discount") {
      return cabin.discount > 0;
    } 
    if (discountFilter === "no-discount") {
      return cabin.discount === 0;
    }
    return true; // Show all cabins if no filter is applied
  });

  const sortBy = searchParams.get("sortBy") || "startDate-asc";
  const [field, direction] = sortBy.split("-");
  const modifier = direction === "asc" ? 1 : -1;
  const sortedData = filteredData?.slice().sort((a, b) => {
    if (field === "startDate") {
      const dateA = new Date(a.startDate);
      const dateB = new Date(b.startDate);
      return direction === "asc" ? dateA - dateB : dateB - dateA;
    }
    
      // return direction === "asc" ? a.regularPrice - b.regularPrice : b.regularPrice - a.regularPrice;
    return a[field] > b[field] ? modifier : -modifier;
    
  });

  return (
    <div>
      {isSuccess && 
      <Table columns="0.6fr 0.8fr 1.8fr 1fr 1fr 1fr">
      <Table.Header>
        <div>Image</div>
        <div>Name</div>
        {/* <div>Description</div> */}
        <div>Capacity</div>
        <div>Price</div>
        <div>Discount</div>
        <div>Actions</div>
      </Table.Header>
      
        <Table.Body
          data={sortedData}
          render={(cabin) => <CabinRow key={cabin.id} cabin={cabin} />}
          />
        <Table.Footer>
          <Pagination count={sortedData.length} />
        </Table.Footer>
      
      </Table>
        } 
      {isLoading && <Spinner/>}
      {isError && <p>Error: {error.message}</p>}
    </div>
  );
}

export default CabinTable;