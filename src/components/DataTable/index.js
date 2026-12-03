import React, { memo, useMemo } from 'react';
import ReactTable from 'react-table';
import Styled from 'styled-components';

import 'react-table/react-table.css';

const TableWrapper = Styled.div`
  position: relative;
  background: transparent;

  .ReactTable {
    font-family: ${(props) => props.theme.fonts.mono};
    height: 200px;
  }

  .ReactTable .rt-tbody {
    overflow: unset;
  }

  .ReactTable .rt-thead .rt-th, .ReactTable .rt-thead .rt-td,
  .ReactTable .rt-thead.-header {
    box-shadow: none;
    border-bottom: 1px solid #eee;
    font-family: ${(props) => props.theme.fonts.sans};
    font-weight: 700;
  }

  .ReactTable .rt-noData {
    font-family: ${(props) => props.theme.fonts.sans};
    text-align: center;
    color: ${(props) => props.theme.colors.black};
    background: transparent;
    font-weight: 700;
  }
`;

// rows without a value for the column (e.g. base rows without a matching merge row) get an empty cell
const renderCell = (cell) => (cell.value === undefined ? '' : JSON.stringify(cell.value));
const NO_FIELDS = [];

const DataTable = ({ data, excludeFields = NO_FIELDS }) => {
  const columns = useMemo(
    () => data.columns
      .filter((column) => !excludeFields.includes(column))
      .map((column) => ({
        Header: column,
        // an accessor function, because react-table reads string accessors as paths ("a.b")
        id: column,
        accessor: (row) => row[column],
        Cell: renderCell
      })),
    [data.columns, excludeFields]
  );

  return (
    <TableWrapper>
      <ReactTable
        className="-striped"
        data={data.rows}
        columns={columns}
        showPagination={false}
        sortable={false}
        minRows={0}
        noDataText="↑ ファイルを選択すると結果が表示されます"
        loadingText="読み込み中..."
      />
    </TableWrapper>
  );
};

export default memo(DataTable);
