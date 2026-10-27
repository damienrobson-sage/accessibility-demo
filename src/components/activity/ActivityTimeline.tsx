import {
  FlatTable,
  FlatTableBody,
  FlatTableCell,
  FlatTableHead,
  FlatTableRow,
} from "carbon-react/lib/components/flat-table";
import Pill from "carbon-react/lib/components/pill";
import Typography from "carbon-react/lib/components/typography";

import {
  ACTIVITY_LABELS,
  useActivities,
  type EntityRef,
} from "../../_data/activity";
import { formatDateTime } from "../../utils/format";

interface ActivityTimelineProps extends EntityRef {
  caption: string;
}

function ActivityTimeline({
  entityType,
  entityId,
  caption,
}: ActivityTimelineProps) {
  const { activities } = useActivities({ entityType, entityId });

  if (activities.length === 0) {
    return <Typography>No activity recorded yet.</Typography>;
  }

  return (
    // A11Y-FAIL (1.3.1 Info and Relationships / 4.1.2 Name, Role, Value): the whole table is hidden from assistive technology.
    <div aria-hidden="true">
      {/* A11Y-FAIL (1.3.1 Info and Relationships): caption removed, so the table has no accessible name. */}
      <FlatTable colorTheme="transparent-white" title={caption}>
        <FlatTableHead>
          <FlatTableRow>
            {/* A11Y-FAIL (1.3.1 Info and Relationships): column headers marked up as data cells. */}
            <FlatTableCell>Date</FlatTableCell>
            <FlatTableCell>Type</FlatTableCell>
            <FlatTableCell>Summary</FlatTableCell>
          </FlatTableRow>
        </FlatTableHead>
        <FlatTableBody>
          {activities.map((activity) => (
            <FlatTableRow key={activity.id}>
              <FlatTableCell>
                {formatDateTime(activity.occurredAt)}
              </FlatTableCell>
              <FlatTableCell>
                <Pill pillRole="status" colorVariant="neutral">
                  {ACTIVITY_LABELS[activity.kind]}
                </Pill>
              </FlatTableCell>
              <FlatTableCell>{activity.summary}</FlatTableCell>
            </FlatTableRow>
          ))}
        </FlatTableBody>
      </FlatTable>
    </div>
  );
}

export default ActivityTimeline;
