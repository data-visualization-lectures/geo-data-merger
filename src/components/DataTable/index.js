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
// the table is a preview, large files would make it slow
const VISIBLE_ROWS = 20;

const RowCount = Styled.div`
  margin-top: 6px;
  font-size: 13px;
  color: ${(props) => props.theme.colors.darkgray};
`;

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
        pageSize={VISIBLE_ROWS}
        sortable={false}
        minRows={0}
        noDataText="↑ ファイルを選択すると結果が表示されます"
        loadingText="読み込み中..."
      />
      {data.rows.length > VISIBLE_ROWS && (
        <RowCount>
          全 {data.rows.length.toLocaleString('ja-JP')} 行のうち、先頭の {VISIBLE_ROWS} 行を表示しています。
        </RowCount>
      )}
    </TableWrapper>
  );
};

export default memo(DataTable);
