import React from 'react';
import { Heading, Load, useLoad, Table, date } from '../../components/UI';

export default function Audit() {
  const auditData = useLoad('/admin/audit');

  return (
    <>
      <Heading 
        tag="AUDIT" 
        title="Administrative activity" 
        description="Recent master project, title-set and batch-assignment changes."
      />
      
      <Load state={auditData}>
        {data => (
          <Table 
            headers={['Event', 'Actor', 'Record', 'Time', 'Details']}
            rows={data.map(item => [
              item.eventType,
              item.actorId,
              item.entityId,
              date(item.createdAt),
              JSON.stringify(item.details || {})
            ])}
          />
        )}
      </Load>
    </>
  );
}
