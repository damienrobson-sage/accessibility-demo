import {
  FlatTable,
  FlatTableBody,
  FlatTableCell,
  FlatTableHead,
  FlatTableHeader,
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
    <FlatTable caption={caption} colorTheme="transparent-white">
      <FlatTableHead>
        <FlatTableRow>
          <FlatTableHeader>Date</FlatTableHeader>
          <FlatTableHeader>Type</FlatTableHeader>
          <FlatTableHeader>Summary</FlatTableHeader>
        </FlatTableRow>
      </FlatTableHead>
      <FlatTableBody>
        {activities.map((activity) => (
          <FlatTableRow key={activity.id}>
            <FlatTableCell>{formatDateTime(activity.occurredAt)}</FlatTableCell>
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
  );
}

export default ActivityTimeline;
