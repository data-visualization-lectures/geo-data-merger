import React from 'react';
import { connect } from 'unistore/react';
import Styled from 'styled-components';

import config from '~/config';
import Actions from '~/state/Actions';
import Select from '~/components/Select';
import Section from '~/components/Section';
import Row from '~/components/Row';
import Column from '~/components/Column';
import DataTable from '~/components/DataTable';
import { mergedDataSelector } from '~/state/Selectors';

const SelectWrapper = Styled.div`
  display: flex;
  justify-content: center;
  background: ${(props) => props.theme.colors.section};
  padding: 16px;
`;

const step = 1;

const KeySelectSection = ({
  base, merge, mergedData, excludeFields, setKey
}) => {
  const files = { base, merge };
  const isActive = base.data.rows.length > 0;

  return (
    <Section
      step={step}
      title={config.sections[step].title}
      subtitle={config.sections[step].subtitle}
      isActive={isActive}
    >
      <Row>
        {['base', 'merge'].map((slot) => (
          <Column key={slot}>
            <SelectWrapper>
              <Select
                options={files[slot].data.columns}
                onChange={(key) => setKey(slot, key)}
                placeholder="Select key..."
                disabled={files[slot].data.rows.length === 0}
                value={files[slot].key || 'default'}
              />
            </SelectWrapper>
          </Column>
        ))}
      </Row>
      {isActive && <DataTable data={mergedData} excludeFields={excludeFields} />}
    </Section>
  );
};

export default connect((state) => ({
  base: state.base,
  merge: state.merge,
  mergedData: mergedDataSelector(state),
  excludeFields: state.excludeFields
}), Actions)(KeySelectSection);
